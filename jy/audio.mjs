// The game owns the cue numbers. One unlocked context owns all playback.
// Fetch relative to the HTML document, even when packaged below a subpath.
const RATE = 48000, VOICES = 12, CACHE_BYTES = 8 * 1024 * 1024;
const volume = v => Math.min(1, Math.max(0, Number(v) / 100 || 0));
const two = n => String(n).padStart(2, "0");
const message = e => e?.message || String(e);
const getContext = () => globalThis.AudioContext || globalThis.webkitAudioContext;
const gains = new WeakMap();
let ctx, master, musicBus, fxBus, activeSong, previousSong, pendingSong;
let bookmark = null;
let limiter, speaker, capture, muted = false;
let wanted = -1, fm = false, rawEffects = false, musicVolume = .65, effectsVolume = .8;
let started = false, held = false, hidden = false, pageHidden = false, open = false;
let problem = "", preferAAC = false, bank = { from: 0, to: 0, start: 0, span: 0 };
const voices = new Set(), cache = new Map(), loads = new Map();
let footprint = 0, serial = Promise.resolve(), reconnectAt = 0;
const blocked = () => held || hidden || pageHidden;
const audible = () => ctx && open && !blocked() && ctx.state === "running";

function progress(line, time) {
    const t = line.span ? Math.max(0, Math.min(1, (time - line.start) / line.span)) : 1;
    return line.from + t * (line.to - line.from);
}
function ramp(param, target, seconds) {
    const now = ctx.currentTime, prior = gains.get(param);
    const value = prior ? progress(prior, now) : param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(seconds ? value : target, now);
    if (seconds) param.linearRampToValueAtTime(target, now + seconds);
    gains.set(param, { from: value, to: target, start: now, span: seconds });
}
function gain(value, destination) {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(destination);
    return node;
}
function makeGraph() {
    const Ctor = getContext();
    try { ctx = new Ctor({ sampleRate: RATE, latencyHint: "interactive" }); }
    catch { ctx = new Ctor(); }

    // Same soft knee as the desktop mixer. Scale the input down before
    // WaveShaper clamps it so a full group of voices is limited smoothly.
    const shaper = ctx.createWaveShaper(), curve = new Float32Array(32769);
    for (let i = 0; i < curve.length; i++) {
        const x = (i - 16384) / 1024, v = Math.abs(x);
        curve[i] = v < .83 ? x : Math.sign(x) * (.83 + .157 * Math.tanh((v - .83) * 6.25));
    }
    shaper.curve = curve;
    limiter = shaper;
    master = gain(0, shaper);
    musicBus = gain(musicVolume, master);
    fxBus = gain(effectsVolume, master);
    speaker = gain(muted ? 0 : 1, ctx.destination);
    limiter.connect(speaker);
    const graph = ctx;
    graph.onstatechange = () => {
        if (graph !== ctx) return;
        if (graph.state !== "running") {
            open = false;
            if (graph.state === "closed") cancelSong();
            cancelEffects();
            if (graph.state !== "closed") ramp(master.gain, 0, 0);
        } else if (!blocked()) begin(graph);
        else graph.suspend().catch(() => {});
    };
}
function begin(graph) {
    if (graph !== ctx || blocked() || graph.state !== "running") return;
    if (!open) {
        open = true;
        ramp(master.gain, 1 / 16, .048);
    }
    syncSong();
}
function wake() {
    const graph = ctx;
    if (!graph || blocked()) return;
    if (graph.state === "running" && open) return;
    // Calling resume in the gesture itself is required by mobile browsers.
    graph.resume().then(() => begin(graph), e => {
        if (graph === ctx && !blocked()) problem = message(e);
    });
    begin(graph);
}
function react() {
    if (!ctx) return;
    if (!blocked()) { wake(); return; }
    open = false;
    ramp(master.gain, 0, 0);
    // A temporary hold (including first-room artwork) pauses the music clock.
    // Keep the selected download; pagehide and cue changes cancel it explicitly.
    cancelEffects();
    // Freezing the context retains sample positions and scheduled stops.
    const graph = ctx;
    graph.suspend().then(() => {
        if (ctx === graph && !blocked()) wake();
    }, e => { if (ctx === graph) problem = message(e); });
}
function onOnline() {
    if (reconnectAt && audible()) syncSong();
}
function onVisibility() { visibility(document.hidden); }
function onHide() { pageHidden = true; cancelSong(); react(); }
function onShow() { pageHidden = false; hidden = document.hidden; react(); }
function touchUnlock() {
    // Some mobile browsers grant transient activation at the end of a touch.
    if (!open) unlock();
}

export function start() {
    if (!getContext()) { problem = "Web Audio unavailable"; return false; }
    if (started) return true;
    started = true;
    hidden = document.hidden;
    preferAAC = !document.createElement("audio").canPlayType('audio/ogg; codecs="vorbis"');
    document.addEventListener("visibilitychange", onVisibility);
    globalThis.addEventListener("online", onOnline);
    globalThis.addEventListener("pagehide", onHide);
    globalThis.addEventListener("pageshow", onShow);
    globalThis.addEventListener("touchend", touchUnlock, { capture: true, passive: true });
    return true;
}
export function unlock() {
    if (!start() || blocked()) return false;
    try {
        if (!ctx) {
            makeGraph();
            const empty = ctx.createBufferSource();
            empty.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
            empty.connect(master);
            empty.onended = () => empty.disconnect();
            empty.start();
        }
        wake();
        // A network outage may outlast the bounded retries. A later gesture
        // can recover the cue without polling an idle tab.
        if (reconnectAt && performance.now() >= reconnectAt) syncSong();
        return true;
    } catch (e) { problem = message(e); return false; }
}
export function visibility(value) {
    value = !!value;
    if (value !== hidden) { hidden = value; react(); }
}
export function hold(value) {
    value = !!value;
    if (value !== held) { held = value; react(); }
}
// The optional recorder taps the limited mix before the local speaker mute.
// No stream or track is allocated during normal play.
export function captureStream() {
    if (!ctx?.createMediaStreamDestination || ctx.state === "closed") return null;
    if (capture && !capture.stream.active) {
        limiter.disconnect(capture);
        capture = null;
    }
    if (!capture) {
        capture = ctx.createMediaStreamDestination();
        limiter.connect(capture);
    }
    return capture.stream;
}
export function mute(value) {
    muted = !!value;
    if (speaker) ramp(speaker.gain, muted ? 0 : 1, .032);
    return muted;
}
export function settings(classic, music, effects, originalEffects = classic) {
    const switched = fm !== !!classic, changedFx = rawEffects !== !!originalEffects;
    fm = !!classic;
    rawEffects = !!originalEffects;
    musicVolume = volume(music);
    effectsVolume = volume(effects);
    if (ctx) {
        ramp(musicBus.gain, musicVolume, .044);
        ramp(fxBus.gain, effectsVolume, .042);
    }
    if (changedFx) {
        cancelEffects();
        for (const voice of voices) {
            ramp(voice.level.gain, 0, .012);
            voice.source.stop(ctx.currentTime + .014);
        }
    }
    if (switched) syncSong();
}
// Called exclusively by the sound controls. Game cues remain unmodified.
let audition = 0;
export function previewEffect() {
    const graph = ctx, token = ++audition, bank = rawEffects;
    if (!graph || blocked() || muted || !effectsVolume) return;
    const play = () => {
        if (graph !== ctx || token !== audition || bank !== rawEffects || muted || blocked()) return;
        begin(graph);
        effect("ATK00");
    };
    if (graph.state === "running") play();
    else graph.resume().then(play, () => {});
}

function assertLive(signal, graph) {
    if (signal.aborted || graph !== ctx) throw new DOMException("Cancelled", "AbortError");
}
function decode(graph, bytes, signal) {
    assertLive(signal, graph);
    // Callback form also works in WebKit versions predating the Promise form.
    return new Promise((resolve, reject) => {
        const task = graph.decodeAudioData(bytes, resolve, reject);
        task?.catch(reject);
    });
}
function decodeSong(graph, bytes, signal) {
    // decodeAudioData cannot itself be aborted. Never inflate multiple cancelled
    // songs in parallel, and don't keep the resolved PCM in the queue.
    const task = serial.then(() => decode(graph, bytes, signal));
    serial = task.then(() => {}, () => {});
    return task;
}
function aacFrames(bytes) {
    // tools/web-audio.py writes a fast-start MP4 with a 48 kHz movie clock.
    // Read its presentation length before decodeAudioData detaches the input.
    const view = new DataView(bytes);
    const end = Math.min(view.byteLength - 24, 4096);
    for (let p = 4; p <= end; p++) {
        if (view.getUint32(p) === 0x6d766864 && view.getUint8(p + 4) === 0 &&
            view.getUint32(p + 16) === RATE) return view.getUint32(p + 20);
    }
    return 0;
}
// Let an in-flight response finish during a hold. Defer decoding, retries and
// playback until resume; cancelling the cue also releases a paused job.
async function waitForPlayback(job, graph) {
    while (!audible()) {
        assertLive(job.controller.signal, graph);
        await new Promise(resolve => { job.resume = resolve; });
    }
    assertLive(job.controller.signal, graph);
}

async function transfer(path, signal, song, graph) {
    const url = new URL(path, document.baseURI);
    for (let attempt = 0; ; attempt++) {
        if (song && !audible()) await waitForPlayback(song, graph);
        assertLive(signal, graph);
        let response;
        try {
            response = await fetch(url, { signal, cache: attempt ? "reload" : "default" });
            if (!response.ok) throw new Error("HTTP " + response.status);
            return await response.arrayBuffer();
        } catch (e) {
            assertLive(signal, graph);
            // A 200 followed by a broken body also reaches this branch.
            // Missing/unsupported formats use the ordinary codec fallback.
            if (globalThis.__jyEmbedded ||
                (response && !response.ok && ![408, 500, 502, 503, 504].includes(response.status))) throw e;
            if (attempt >= (song ? 2 : 1)) {
                if (song) song.transient = true;
                throw e;
            }
            await new Promise(resolve => setTimeout(resolve, song ? (attempt ? 600 : 180) : 90));
        }
    }
}

async function load(name, raw, song, signal) {
    const graph = ctx;
    const formats = raw ? ["WAV"] : ["m4a"];
    let failure;
    for (const ext of formats) {
        assertLive(signal, graph);
        const path = (raw ? "data/" : "assets/Audio/") + name + "." + ext;
        try {
            const bytes = await transfer(path, signal, song, graph);
            if (song && !audible()) await waitForPlayback(song, graph);
            assertLive(signal, graph);
            const frames = song && ext === "m4a" ? aacFrames(bytes) : 0;
            const buffer = await (song ? decodeSong : decode)(graph, bytes, signal);
            assertLive(signal, graph);
            if (!buffer.length || buffer.duration > (song ? 120 : 10)) throw new Error("Invalid duration");
            if (!raw && formats[0] !== ext) preferAAC = ext === "m4a";
            return song ? { buffer, frames } : buffer;
        } catch (e) {
            assertLive(signal, graph);
            failure = new Error(path + " " + message(e));
        }
    }
    throw failure;
}

function cancelSong() {
    const job = pendingSong;
    pendingSong = null;
    job?.controller.abort();
    job?.resume?.();
}
function offset(song, time) {
    return Math.max(0, time - song.origin) % song.duration;
}
function fadeSong(seconds) {
    if (previousSong) {
        ramp(previousSong.level.gain, 0, .012);
        previousSong.source.stop(ctx.currentTime + .014);
        previousSong = null;
    }
    if (!activeSong) return;
    const old = activeSong;
    previousSong = old;
    activeSong = null;
    ramp(old.level.gain, 0, seconds);
    old.source.stop(ctx.currentTime + seconds + .002);
}
function playSong(job, { buffer, frames }) {
    const same = activeSong?.id === job.id, now = ctx.currentTime;
    // Keep the field playing through a slow battle download. Remember only
    // its offset at the actual crossfade, never a second decoded buffer.
    if (bookmark && activeSong?.id === bookmark.id) bookmark.at = offset(activeSong, now);
    const resume = bookmark?.id === job.id;
    const at = same ? offset(activeSong, now) : resume ? bookmark.at : 0, span = same ? .24 : .21;
    const level = gain(0, musicBus), source = ctx.createBufferSource();
    // Most decoders already honour the edit list. On decoders returning raw
    // AAC frames, exclude the encoder delay and trailing packet padding.
    const extra = Math.round(buffer.duration * RATE) - frames;
    const begin = frames > 0 && extra >= 1024 && extra < 2048 ? 1024 / RATE : 0;
    const duration = frames > 0 && extra >= 0 && extra < 2048 ? frames / RATE : buffer.duration;
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = begin;
    source.loopEnd = begin + duration;
    source.connect(level);
    const song = { id: job.id, classic: job.classic, source, level,
        origin: now - at, duration };
    source.onended = () => {
        source.disconnect(); level.disconnect();
        if (previousSong === song) previousSong = null;
    };
    source.start(now, begin + at % duration);
    ramp(level.gain, 1, span);
    bank = { from: blend(), to: +job.classic, start: now, span: .24 };
    fadeSong(span);
    activeSong = song;
    if (resume) bookmark = null;
    problem = "";
}
function syncSong() {
    reconnectAt = 0;
    if (pendingSong && (pendingSong.id !== wanted || pendingSong.classic !== fm)) cancelSong();
    if (wanted < 0) {
        if (ctx && activeSong) fadeSong(.21);
        return;
    }
    if (!audible()) return;
    if (pendingSong) {
        pendingSong.resume?.();
        pendingSong.resume = null;
        return;
    }
    if (activeSong?.id === wanted && activeSong.classic === fm) return;
    const graph = ctx;
    const job = { id: wanted, classic: fm, controller: new AbortController() };
    pendingSong = job;
    load((fm ? "FM" : "HD") + two(wanted + 1), false, job, job.controller.signal).then(async buffer => {
        if (!audible()) await waitForPlayback(job, graph);
        if (pendingSong === job && audible()) playSong(job, buffer);
    }).catch(e => {
        if (pendingSong !== job || job.controller.signal.aborted) return;
        problem = message(e);
        if (job.transient) reconnectAt = performance.now() + 3000;
        if (activeSong && activeSong.id !== wanted && activeSong.id !== bookmark?.id) fadeSong(.21);
    }).finally(() => { if (pendingSong === job) pendingSong = null; });
}

function cancelEffects() {
    for (const job of loads.values()) job.controller.abort();
    loads.clear();
}
function store(key, buffer) {
    const bytes = buffer.length * buffer.numberOfChannels * 4;
    if (bytes > CACHE_BYTES) return;
    cache.set(key, { bytes, buffer });
    footprint += bytes;
    while (footprint > CACHE_BYTES || cache.size > 32) {
        const first = cache.keys().next().value;
        footprint -= cache.get(first).bytes;
        cache.delete(first);
    }
}
function playEffect(buffer) {
    if (!audible() || !effectsVolume) return;
    while (voices.size >= VOICES) {
        const first = voices.values().next().value;
        voices.delete(first);
        ramp(first.level.gain, 0, .005);
        first.source.stop(ctx.currentTime + .006);
    }
    const level = gain(1, fxBus), source = ctx.createBufferSource();
    const voice = { source, level };
    source.buffer = buffer;
    source.connect(level);
    source.onended = () => { voices.delete(voice); source.disconnect(); level.disconnect(); };
    voices.add(voice);
    source.start();
}
function effect(name) {
    if (!audible() || !effectsVolume) return;
    const key = (rawEffects ? "raw" : "hd") + name;
    const hit = cache.get(key);
    if (hit) {
        cache.delete(key); cache.set(key, hit);
        playEffect(hit.buffer);
        return;
    }
    // Collapse repeated cues while one sample is still in flight. Never dump
    // a backlog of old hits into the first user gesture or a returning tab.
    if (loads.has(key) || loads.size >= VOICES) return;
    const job = { controller: new AbortController(), time: performance.now() };
    loads.set(key, job);
    load(name, rawEffects, false, job.controller.signal).then(buffer => {
        if (loads.get(key) !== job) return;
        store(key, buffer);
        if (performance.now() - job.time < 750) playEffect(buffer);
    }).catch(e => {
        if (loads.get(key) === job && !job.controller.signal.aborted) problem = message(e);
    }).finally(() => { if (loads.get(key) === job) loads.delete(key); });
}
export function cue(type, n) {
    if (!Number.isInteger(n)) return;
    if (type === 0) {
        if (n < -1 || n >= 24) return;
        bookmark = null;
        wanted = n;
        syncSong();
        return;
    }
    if (type === 3) {
        // A journal battle may borrow a game track. An explicit game cue
        // (including silence) always supersedes this one-shot return.
        if (n < 0 || n >= 24 || wanted < 0 || n === wanted || (bookmark && wanted !== bookmark.id)) return;
        const prior = { id: wanted, at: bookmark?.at ?? 0 };
        bookmark = prior;
        wanted = n;
        syncSong();
        return () => {
            if (bookmark !== prior || wanted !== n) return;
            wanted = prior.id;
            if (activeSong?.id === wanted) bookmark = null;
            syncSong();
        };
    }
    if (type === 1 && n === 24) { type = 2; n = 0; }
    if (n < 0 || (type !== 1 && type !== 2) || n > (type === 1 ? 23 : 52)) return;
    effect((type === 1 ? "ATK" : "E") + two(n));
}

export function current() { return activeSong?.id ?? -1; }
export function position() { return activeSong ? Math.floor(offset(activeSong, ctx.currentTime) * RATE) : 0; }
export function blend() { return ctx ? progress(bank, ctx.currentTime) : +fm; }
export function active() { return voices.size; }
export function lastError() { return problem; }

export function dispose() {
    if (started) {
        document.removeEventListener("visibilitychange", onVisibility);
        globalThis.removeEventListener("online", onOnline);
        globalThis.removeEventListener("pagehide", onHide);
        globalThis.removeEventListener("pageshow", onShow);
        globalThis.removeEventListener("touchend", touchUnlock, true);
    }
    cancelSong(); cancelEffects();
    if (ctx) {
        ramp(master.gain, 0, 0);
        if (capture) for (const track of capture.stream.getTracks()) track.stop();
        ctx.onstatechange = null;
        ctx.close().catch(() => {});
    }
    voices.clear(); cache.clear(); footprint = reconnectAt = 0;
    bookmark = activeSong = previousSong = ctx = master = musicBus = fxBus = null;
    limiter = speaker = capture = null;
    muted = false;
    wanted = -1; fm = rawEffects = false; musicVolume = .65; effectsVolume = .8;
    started = held = hidden = pageHidden = open = false;
    problem = "";
    bank = { from: 0, to: 0, start: 0, span: 0 };
}
