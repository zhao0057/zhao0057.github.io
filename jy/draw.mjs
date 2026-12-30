import { context, create } from './canvas.mjs';

// Canvas state (including transforms and clipping) is shared with Graphics.
const degree = Math.PI / 180;
const colors = new Map();
const paths = new Map();

function color(rgb, alpha = 255) {
    alpha = Math.min(255, Math.max(0, alpha));
    const key = (rgb & 0xffffff) | (alpha << 24);
    let css = colors.get(key);
    if (css === undefined) {
        css = '#' + (rgb & 0xffffff).toString(16).padStart(6, '0');
        if (alpha < 255) css += alpha.toString(16).padStart(2, '0');
        if (colors.size >= 4096) colors.clear();
        colors.set(key, css);
    }
    return css;
}
function geometry(data) {
    let item = paths.get(data);
    if (!item) {
        // All authored M/L/Q/C/Z shapes use absolute SVG coordinates. Parse
        // them once here, avoiding intermediate token arrays in the Wasm heap.
        item = { shape: new Path2D(data), bounds: null };
        if (paths.size >= 2048) {
            const keys = paths.keys();
            for (let i = 0; i < 512; ++i) paths.delete(keys.next().value);
        }
        paths.set(data, item);
    }
    return item;
}
function setPen(ctx, rgb, width, opacity) {
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color(rgb, opacity);
}
export function path(id, data, fill, outline, weight, opacity, alternate) {
    if (opacity <= 0 || !data) return;
    const ctx = context(id), { shape } = geometry(data);
    if (fill >= 0) {
        ctx.fillStyle = color(fill, opacity);
        ctx.fill(shape, alternate ? 'evenodd' : 'nonzero');
    }
    if (outline >= 0 && weight > 0) {
        setPen(ctx, outline, weight, opacity);
        ctx.stroke(shape);
    }
}

function gradientBounds(data) {
    const values = data.match(/[MLQCZ]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g);
    if (!values || values.length < 3) return [0, 0, 2, 2];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    let op = 'M', px = 0, py = 0;
    function include(x,y) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    for (let i = 0; i < values.length - 1;) {
        if (values[i].charCodeAt(0) >= 65) {
            op = values[i++];
            continue;
        }
        let x = +values[i++], y = +values[i++];
        if (op === 'Q') {
            // Match the cubic control box used by Draw.Shape on Windows.
            const ex = +values[i++], ey = +values[i++];
            include((px + 2*x)/3, (py + 2*y)/3);
            include((ex + 2*x)/3, (ey + 2*y)/3);
            x = ex; y = ey;
        }
        include(x, y);
        px = x; py = y;
    }
    // Include curve controls and the original two-unit overrun at each edge.
    return [(x0 + x1) * .5, (y0 + y1) * .5, (x1 - x0) * .5 + 2, (y1 - y0) * .5 + 2];
}
export function gradient(id, data, a, b, degrees, outline, weight) {
    if (!data) return;
    const ctx = context(id), item = geometry(data);
    const [cx, cy, hw, hh] = item.bounds ??= gradientBounds(data);
    const dx = Math.cos(degrees * degree), dy = Math.sin(degrees * degree);
    const half = hw * Math.abs(dx) + hh * Math.abs(dy);
    const paint = ctx.createLinearGradient(cx - dx*half, cy - dy*half, cx + dx*half, cy + dy*half);
    paint.addColorStop(0, color(a));
    paint.addColorStop(1, color(b));
    ctx.fillStyle = paint;
    ctx.fill(item.shape);
    if (outline >= 0 && weight > 0) {
        setPen(ctx, outline, weight, 255);
        ctx.stroke(item.shape);
    }
}
export function line(id, x, y, x2, y2, rgb, width, opacity) {
    if (width <= 0 || opacity <= 0) return;
    const ctx = context(id);
    setPen(ctx, rgb, width, opacity);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x2, y2);
    ctx.stroke();
}
export function oval(id, x, y, rx, ry, rgb, opacity, roll) {
    if (rx <= 0 || ry <= 0 || opacity <= 0) return;
    const ctx = context(id);
    ctx.fillStyle = color(rgb, opacity);
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, roll * degree, 0, 2 * Math.PI);
    ctx.fill();
}
export function rect(id, x, y, w, h, rgb, opacity) {
    if (opacity <= 0) return;
    const ctx = context(id);
    ctx.fillStyle = color(rgb, opacity);
    ctx.fillRect(x, y, w, h);
}
export function quad(id, rgb, opacity, x0, y0, x1, y1, x2, y2, x3, y3) {
    if (opacity <= 0) return;
    const ctx = context(id);
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1); ctx.lineTo(x2, y2);
    if (x2 !== x3 || y2 !== y3) ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fillStyle = color(rgb, opacity);
    ctx.fill('evenodd');
}
export function polygon(id, rgb, opacity, xy) {
    if (xy.length < 6 || opacity <= 0) return;
    const ctx = context(id);
    ctx.beginPath(); ctx.moveTo(xy[0], xy[1]);
    for (let i = 2; i < xy.length; i += 2) ctx.lineTo(xy[i], xy[i+1]);
    ctx.closePath();
    ctx.fillStyle = color(rgb, opacity);
    ctx.fill('evenodd');
}
export function arc(id, x, y, rx, ry, start, sweep, rgb, width, opacity) {
    if (rx <= 0 || ry <= 0 || !sweep || width <= 0 || opacity <= 0) return;
    const ctx = context(id);
    setPen(ctx, rgb, width, opacity);
    ctx.beginPath();
    // GDI+ uses a polar ray through the ellipse. Canvas uses the parametric
    // angle of its unscaled circle. They differ at every non-cardinal point.
    const a = start * degree, b = (start + sweep) * degree;
    const from = Math.atan2(rx * Math.sin(a), ry * Math.cos(a));
    const to = Math.abs(sweep) >= 360 ? from + Math.sign(sweep) * 2 * Math.PI
        : Math.atan2(rx * Math.sin(b), ry * Math.cos(b));
    ctx.ellipse(x, y, rx, ry, 0, from, to, sweep < 0);
    ctx.stroke();
}

// Only five integers cross back into .NET. Copying into a new cropped surface
// lets Graphics dispose of the generally much larger original immediately.
export function bake(id, ox, oy, crop, grain, seed) {
    const ctx = context(id);
    const { width: w, height: h } = ctx.canvas;
    const image = ctx.getImageData(0, 0, w, h);
    const rgba = image.data;
    let left = w, right = -1, top = h, bottom = -1;
    let rng = seed | 0;
    const spread = (2 * grain + 1) / 4294967296;
    // Trees and effects have very wide empty margins. Skip each transparent
    // outer run in words, then inspect alpha bytes only inside the footprint.
    const pixels = new Uint32Array(rgba.buffer, rgba.byteOffset, w*h);
    for (let y = 0, row = 0; y < h; ++y, row += w) {
        let first = 0, last = w-1;
        while (first <= last && !pixels[row + first]) ++first;
        if (first > last) continue;
        while (!pixels[row + last]) --last;
        let edge0 = w, edge1 = -1;
        for (let x = first, j = (row+first)*4; x <= last; ++x, j += 4) {
            const alpha = rgba[j+3];
            if (alpha < 8) {
                if (alpha) pixels[row + x] = 0;
                continue;
            }
            if (edge0 === w) edge0 = x;
            edge1 = x;
            let noise;
            if (grain > 0) {
                rng = (Math.imul(rng, 1664525) + 1013904223) | 0;
                noise = Math.floor((rng >>> 0) * spread) - grain;
            } else if (grain === -1 && alpha >= 252) {
                // Same foot-relative paper grain as Swordsmen.Reenact. No
                // temporal noise when the body moves or its crop changes.
                let n = (Math.imul(x-ox, 6749237) + Math.imul(y-oy, 41325167)) | 0;
                n ^= n >>> 13;
                n = Math.imul(n, 0x7feb352d);
                n ^= n >>> 16;
                noise = (n & 7) - ((n >>> 8) & 7);
            } else continue;
            // Uint8ClampedArray saturates each colour channel.
            rgba[j] += noise; rgba[j+1] += noise; rgba[j+2] += noise;
        }
        if (edge1 >= 0) {
            if (y < top) top = y;
            bottom = y;
            if (edge0 < left) left = edge0;
            if (edge1 > right) right = edge1;
        }
    }
    if (!crop || right < left) {
        left = top = 0; right = w - 1; bottom = h - 1;
    }
    const width = right - left + 1, height = bottom - top + 1;
    const output = create(width, height, true);
    context(output).putImageData(image, -left, -top, left, top, width, height);
    return [width, height, ox-left, oy-top, output];
}