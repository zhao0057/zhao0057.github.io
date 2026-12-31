import * as audio from './audio.mjs';
import * as drive from './drive.mjs';
import {gestures,screenAxes} from './gestures.mjs';
import {battlePicker,battleSquarePicker} from './battle.mjs';
const el=id=>document.getElementById(id);
const screen=el('game'),nameInput=el('hero-name'),panel=el('panel'),pad=el('pad');
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
let padOn=touch, muted=false,editSlot=-1,controller;
let ctx,hand,compose=false,editing=false,idle;
const map={PageDown:153,PageUp:159,Enter:13,NumpadEnter:13,Escape:27,Space:32,Backspace:8,Tab:9,
    ArrowUp:158,ArrowDown:152,ArrowLeft:154,ArrowRight:156,KeyW:158,KeyS:152,KeyA:154,KeyD:156,
    F1:-1,F2:-2,F3:-3,F4:-4,F11:-5,Ok:-10,Back:-11};
const code=k=>map[k]||(/^Key[A-Z]$/.test(k)?k.charCodeAt(3):/^Digit\d$/.test(k)?k.charCodeAt(5):0);
const pressed=new Map(),directions=new Set();
const walkingKeys=new Set();
// Direction input on the location title is handed to the screen-axis
// driver. Inventory, combat and ordinary dialogue keep their menu keys.
let atEntryName=false;
function sendAxes(restoring=false,keyboard=false){
    let h=0,v=0;
    for(const k of walkingKeys){
        if(k===154||k===156)h=k===154?-1:1;
        if(k===158||k===152)v=k===158?-1:1;
    }
    if(keyboard)ctx.api.WalkKeys(h,v,restoring,performance.now());
    else ctx.api.WalkAxes(h,v,restoring);
    ctx.mark();
}
// Direction aliases share one logical press until their last source leaves.
function releaseDirections(){
    for(const [source,c] of pressed)if(directions.has(c))up(source);
}
function wake(){
    document.body.classList.remove('idle');clearTimeout(idle);
    if(!touch)idle=setTimeout(()=>document.body.classList.add('idle'),2400);
}
function unlock(){if(ctx?.active)audio.unlock();}
function down(k,rep=false,source=k){
    const c=code(k);
    if(!c)return;
    if(pressed.has(source)&&!rep)return;
    if(!rep&&(c===27||c===-1||c===-11))releaseDirections();
    if(c===152||c===154||c===156||c===158){
        const current=[...directions].pop();
        if(rep){
            // A released source cannot reclaim control through OS repeat.
            const owner=[...pressed].reverse().find(([,v])=>v===c);
            if(current!==c||owner?.[0]!==source)return;
        }else{
            pressed.set(source,c);
            if(current===c)return;
            directions.delete(c);directions.add(c);
            if(ctx.walking||atEntryName){
                walkingKeys.delete(c);walkingKeys.add(c);
                sendAxes(false,source===k);return;
            }
        }
        if(walkingKeys.has(c))return;
    }else pressed.set(source,c);
    if(ctx.api?.ScreenBattleKey?.(c,true,rep)){
        // Do not let the periodic hover refresh relight the old mouse cell
        // after a keyboard or controller direction has moved the cursor.
        if(!rep&&directions.has(c))hand?.resetHover();
        ctx.mark();return;
    }
    ctx.key(c,true,rep);
}
function up(source){
    const c=pressed.get(source);pressed.delete(source);
    if(c&&!Array.from(pressed.values()).includes(c)){
        directions.delete(c);
        if(walkingKeys.delete(c)){
            if(ctx.walking||atEntryName)sendAxes(true,typeof source==='string'&&code(source)===c);
            return;
        }
        if(ctx.api?.ScreenBattleKey?.(c,false,false)){ctx.mark();return;}
        ctx.key(c,false);
    }
}
function clear(){
    hand?.cancel();
    for(const src of [...pressed.keys()])up(src);
    ctx?.api?.CancelWalk();
    for(const b of pad.querySelectorAll('button'))b.classList.remove('held');
    controller=null;
}
function press(k){const tag=Symbol(k);down(k,false,tag);up(tag);}
function padShow(){
    const phone=document.body.classList.contains('phone-mode');
    pad.hidden=!(phone||padOn);
    document.body.classList.toggle('pad-on',phone||padOn);
    el('toggle-pad').hidden=phone;
    el('toggle-pad').textContent=padOn?'隐藏屏幕按键':'显示屏幕按键';
}
let speedInBattle=false,speedOnWorld=false,townToolbar=false;
function readSpeed(){
    if(ctx.combat)return ctx.api.DoubleBattle()?2:1;
    if(speedOnWorld&&!townToolbar)return ctx.api.WorldPace();
    return ctx.api.DoubleWalk()?2:1;
}
function nextSpeed(n){return n===1?2:n===2&&speedOnWorld&&!townToolbar&&!ctx.combat?4:1;}
function showSpeed(){
    speedInBattle=ctx.combat;
    const b=el('move-speed'),n=readSpeed(),next=nextSpeed(n);
    const kind=speedInBattle?'战斗':speedOnWorld&&!townToolbar?'大地图':'移动';
    b.textContent=n+'×';
    b.title=kind+'速度 '+n+'×，点按'+(next===1?'恢复':'切换到')+' '+next+'×';
    b.setAttribute('aria-label',b.title);
    b.setAttribute('aria-pressed',String(n!==1));
}
function showSound(){
    const mode=ctx.api.SoundMode();
    for(const button of panel.querySelectorAll('[data-bank]')){
        const active=!!(mode&(button.dataset.bank==='music'?1:2));
        button.setAttribute('aria-pressed',String(active===(button.dataset.original==='1')));
    }
}
function mutedText(){el('audio-toggle').textContent=muted?'开启声音':'静音';}
function close(){
    panel.close();ctx.resetActive();ctx.mark();
    if(ctx.naming&&!touch&&!document.body.classList.contains('phone-mode')){nameInput.focus({preventScroll:true});}
    else screen.focus({preventScroll:true});
}
function showBattleGrid(){
    const b=el('battle-grid'),square=ctx.api.BattleSquare();
    b.textContent=square?'战场 · 正向方格':'战场 · 斜视菱格';
    b.setAttribute('aria-pressed',String(square));
    b.title=square?'切到斜视菱格':'切到正向方格，每键一格';
}
function populate(){
    showBattleGrid();
    el('full').textContent=ctx.full()?'退出全屏':'全屏';
    padShow();mutedText();showSound();
    const slots=el('slots');slots.replaceChildren();
    for(let n=1;n<=3;n++){
        const exists=drive.summary(n);
        const row=document.createElement('div'),title=document.createElement('span'),small=document.createElement('small');
        row.className='slot';
        title.textContent='第 '+n+' 档';
        small.textContent=exists||'暂无本机进度';
        const out=document.createElement('button'),input=document.createElement('button');
        out.textContent='导出';input.textContent='导入';out.disabled=!exists;
        out.onclick=()=>drive.download(n);
        input.onclick=()=>{
            editSlot=n;el('import-file').value='';el('import-file').click();
        };
        row.append(title,small,out,input);slots.append(row);
    }
    drive.showSync();
    const storage=drive.status();
    el('hint').textContent=storage.volatile.length?'第 '+storage.volatile.join('、')+' 档只在本页保留，请及时导出。':
        storage.persistent?'':'当前仅保留本次进度，退出前请导出。';
}
function open(){clear();populate();panel.showModal();ctx.resetActive();}
function keydown(e){
    if(!ctx.active||panel.open||e.isComposing||compose||e.keyCode===229)return;
    if((e.ctrlKey||e.metaKey)||e.altKey&&e.code!=='Enter')return;
    const k=e.altKey&&e.code==='Enter'?'F11':e.code;
    if(['Enter','NumpadEnter','Space'].includes(k)&&e.target===el('move-speed'))return;
    const sheet=el('reader');
    if(sheet&&!sheet.hidden&&['ask','name','roll','title','load'].includes(sheet.dataset.mode)){
        if(k==='Tab')return;
        if(['Enter','NumpadEnter','Space'].includes(k)&&e.target.closest?.('#reader button'))return;
    }
    if(ctx.naming&&e.target===nameInput&&!['Enter','Escape','NumpadEnter','F1','F2','F3','F4','F11'].includes(k))return;
    if(ctx.walking&&['KeyI','KeyB','KeyE'].includes(k)){
        e.preventDefault();
        if(!e.repeat)hand.hot(k==='KeyE'?3:1);
        return;
    }
    if(!code(k))return;
    e.preventDefault();
    if(k==='F11'&&!e.repeat){ctx.toggleFullscreen();return;}
    // Keyboard movement and actions take ownership from the old pointer.
    if(!e.repeat&&ctx.walking&&[13,27,32,-1,152,154,156,158].includes(code(k)))hand.cancel();
    down(k,e.repeat,e.code);
}
function edit(){
    if(compose||!ctx.naming||!ctx.api)return;
    const v=ctx.api.Edit(nameInput.value);
    if(v!==nameInput.value)nameInput.value=v;
    ctx.mark();
}
export function install(host){
    ctx=host;
    window.addEventListener('pointerdown',unlock,true);
    window.addEventListener('keydown',unlock,true);
    window.addEventListener('keydown',keydown);
    window.addEventListener('keyup',e=>up(e.code));
    window.addEventListener('blur',clear);
    window.addEventListener('jy:inspect',clear);
    window.addEventListener('pointermove',wake,{passive:true});
    window.addEventListener('pointerdown',wake,{passive:true});
    hand=gestures(host,releaseDirections);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
    nameInput.addEventListener('compositionstart',()=>{compose=true;});
    nameInput.addEventListener('compositionend',()=>{compose=false;edit();});
    nameInput.addEventListener('input',edit);
    nameInput.addEventListener('focus',()=>{if(!editing)nameInput.select();});
    nameInput.addEventListener('blur',()=>{editing=false;});
    for(const b of pad.querySelectorAll('button[data-key]')){
        b.addEventListener('contextmenu',e=>e.preventDefault());
        b.addEventListener('pointerdown',e=>{
            if(!ctx.active||panel.open)return;
            e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('held');
            if(ctx.walking&&b.dataset.key==='Ok')hand.hot(3);
            else if(ctx.walking&&b.dataset.key==='Back')hand.hot(2);
            else down(b.dataset.key,false,e.pointerId);
        });
        for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,e=>{
            up(e.pointerId);b.classList.remove('held');
        });
    }
    window.addEventListener('jy:town-tools',e=>{
        townToolbar=e.detail;
        if(ctx.api)showSpeed();
    });
    el('move-speed').onclick=()=>{
        if(!ctx.active||(!ctx.walking&&!ctx.combat)||panel.open)return;
        // This is a mode switch. Keep the current route and held keys.
        if(ctx.combat)ctx.api.SetDoubleBattle(!ctx.api.DoubleBattle());
        else if(speedOnWorld&&!townToolbar)ctx.api.SetWorldPace(nextSpeed(readSpeed()));
        else ctx.api.SetDoubleWalk(!ctx.api.DoubleWalk());
        showSpeed();ctx.mark();wake();screen.focus({preventScroll:true});
    };
    el('edition').onclick=()=>{clear();ctx.changeView();padShow();wake();screen.focus({preventScroll:true});};
    el('change-view').onclick=()=>{close();el('edition').click();};
    el('battle-grid').onclick=()=>{
        ctx.api.SetBattleSquare(!ctx.api.BattleSquare());
        showBattleGrid();ctx.mark();
    };
    window.addEventListener('jy:edition',padShow);
    el('open-tools').onclick=open;el('close-tools').onclick=close;
    panel.addEventListener('cancel',e=>{e.preventDefault();close();});
    panel.addEventListener('click',e=>{
        const r=panel.getBoundingClientRect();
        if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close();
    });
    for(const button of panel.querySelectorAll('[data-key]')){
        button.onclick=()=>{close();press(button.dataset.key);};
    }
    el('toggle-pad').onclick=()=>{padOn=!padOn;padShow();close();};
    el('audio-toggle').onclick=()=>{muted=audio.mute(!muted);mutedText();close();};
    for(const button of panel.querySelectorAll('[data-bank]')){
        button.onclick=()=>{
            const fx=button.dataset.bank==='fx';
            ctx.api.SetSound(fx,button.dataset.original==='1');
            showSound();
            ctx.mark();
            if(ctx.active&&!muted){
                audio.hold(false);
                audio.unlock();
                if(fx)audio.previewEffect();
            }
        };
    }
    el('import-file').onchange=async e=>{
        const file=e.target.files?.[0];
        if(!file)return;
        const n=editSlot;
        await drive.drain();
        const risk=drive.status().volatile.length?'本页有临时存档，请先导出。':'';
        const target=drive.extended?'加强版本机':'';
        if(!confirm(risk+'导入到'+target+'第 '+n+' 档并重新打开游戏？当前未存档的进度将丢失。'))return;
        try{await drive.importFile(n,file);ctx.stopArt?.();location.reload();}
        catch(err){el('hint').textContent=String(err.message||err);}
    };
    return {press,clear,finishInspection:hand.finishInspection,setWalkSpeed(value){
        if(value!==1&&value!==2||ctx.api.DoubleWalk()===(value===2))return;
        ctx.api.SetDoubleWalk(value===2);showSpeed();ctx.mark();
    },sync(flags,now){
        atEntryName=!!(flags&0x2000000);
        // The native frame encodes scene number + 1 in bits 16..23.
        // Only a freely traversable world frame has map zero and bit 4.
        const world=ctx.walking&&!(flags&0xff0000);
        if(speedInBattle!==ctx.combat||world!==speedOnWorld){speedOnWorld=world;showSpeed();}
        hand.sync(flags,now,padOn||document.body.classList.contains('phone-mode'));
    },start(){padShow();showSpeed();wake();screen.focus({preventScroll:true});}};
}

export function handlePad(now){
    if(!navigator.getGamepads||!ctx?.active||panel.open||!document.hasFocus())return;
    let p;
    try{p=Array.from(navigator.getGamepads()).find(g=>g&&g.connected&&g.mapping==='standard');}catch{return;}
    if(!p){
        if(controller){for(const src of controller.keys)up('gamepad'+src);controller=null;}
        return;
    }
    const inspection=el('battle-inspection');
    if(inspection?.open){
        if(p.buttons[1]?.pressed||p.buttons[8]?.pressed)inspection.querySelector('button').click();
        controller=null;return;
    }
    const active=new Set();
    const axis=p.axes||[],x=axis[0]||0,y=axis[1]||0;
    let sector='';
    if(Math.max(Math.abs(x),Math.abs(y))>(controller?.sector ? .38 : .47)){
        if(ctx.walking||battlePicker()){
            let [h,v,next]=screenAxes(x,y,controller?.sector);
            if(battleSquarePicker()&&h&&v){
                if(Math.abs(x)>Math.abs(y)){v=0;next='x';}
                else {h=0;next='y';}
            }
            sector=next;
            if(h)active.add(h>0?'ArrowRight':'ArrowLeft');
            if(v)active.add(v>0?'ArrowDown':'ArrowUp');
        }else active.add(Math.abs(x)>Math.abs(y)?x>0?'ArrowRight':'ArrowLeft':y>0?'ArrowDown':'ArrowUp');
    }
    const mapping={0:'Ok',1:'Back',2:'F2',3:'KeyY',4:'PageUp',5:'PageDown',8:'Back',9:'F1',
                   12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'};
    for(const [k,v] of Object.entries(mapping))if(p.buttons[k]?.pressed)active.add(v);
    if(!controller)controller={keys:new Set(),ready:false,repeat:0};
    if(!controller.ready){controller.ready=active.size===0;return;}
    for(const k of controller.keys)if(!active.has(k))up('gamepad'+k);
    for(const k of active){
        if(!controller.keys.has(k)){unlock();down(k,false,'gamepad'+k);controller.repeat=now+340;}
        else if(ctx.menu&&k.startsWith('Arrow')&&now>=controller.repeat){down(k,true,'gamepad'+k);controller.repeat=now+112;}
    }
    controller.keys=active;controller.sector=sector;
}
