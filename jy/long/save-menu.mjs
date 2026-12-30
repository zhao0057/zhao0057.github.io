// Enter the original world-map Save picker, never a slot. Keep the game's
// ordinary Frame clock running, but suspend user input (including pads) until
// this promise resolves. Invoke on click after restoring api.Active(true).
let opening=false;
export function saveMenuHint(snapshot,traditional=false){
    if(snapshot?.kind==='scene')return traditional?
        '請先離開場景，回到大地圖再存檔。':'请先离开场景，回到大地图再存档。';
    if(snapshot?.kind!=='world'||!snapshot.free||snapshot.page!=='Play')return traditional?
        '請在大地圖停穩，結束對話或選單後再存檔。':'请在大地图停稳，结束对话或菜单后再存档。';
    return '';
}

const systems=['系统','系統'];
const mains=[['医疗','醫療'],['解毒'],['物品'],['状态','狀態'],['离队','離隊'],systems];
const actions=[['读档','讀檔'],['存档','存檔'],['离开','離開']];
function cursor(view,names){
    const rows=view.rows,selected=rows.findIndex(row=>row.selected);
    if(selected<0||rows.length!==names.length||!rows.every((r,i)=>
        r.key==='menuChoice'&&r.index===selected*16+i&&r.selected===(selected===i)&&names[i].includes(r.label)))return -1;
    return selected;
}
function picker(view){
    return view.mode==='record'&&['保存进度','保存進度'].includes(view.title)&&view.rows?.length===3&&
        view.rows.filter(r=>r.selected).length===1&&
        view.rows.every((r,i)=>r.index%16===i&&r.key===(r.selected?'menuChoice':'menuMove'));
}

// A second tap can land on the newly exposed "overwrite" button. Capture the
// entire gesture, including compatibility clicks and key repeats. No synthetic
// browser events or record clicks are sent to the game.
function shield(cancel){
    const layer=document.createElement('div');
    layer.setAttribute('aria-hidden','true');
    layer.style.cssText='position:fixed;inset:0;z-index:2147483647;touch-action:none;pointer-events:auto;cursor:progress';
    document.body.append(layer);
    const events='pointerdown pointerup pointercancel touchstart touchend mousedown mouseup click dblclick wheel contextmenu keydown keyup'.split(' ');
    const block=e=>{
        if(e.cancelable)e.preventDefault();
        e.stopImmediatePropagation();
        if(e.type==='keydown'&&e.key==='Escape')cancel();
    };
    const capture={capture:true,passive:false};
    for(const event of events)window.addEventListener(event,block,capture);
    window.addEventListener('blur',cancel);
    window.addEventListener('pagehide',cancel);
    document.addEventListener('visibilitychange',cancel);
    return ()=>{
        for(const event of events)window.removeEventListener(event,block,capture);
        window.removeEventListener('blur',cancel);
        window.removeEventListener('pagehide',cancel);
        document.removeEventListener('visibilitychange',cancel);
        layer.remove();
    };
}

export async function openSaveMenu(api,{signal,active=()=>true,traditional=false}={}){
    const say=(cn,tw)=>traditional?tw:cn;
    const stop=(reason='interrupted',message=say('已停止打开存档菜单，请按当前画面操作。','已停止開啟存檔選單，請按目前畫面操作。'))=>({ok:false,reason,message});
    if(opening)return stop('busy',say('正在打开存档菜单。','正在開啟存檔選單。'));
    if(new URL(location.href).searchParams.get('mode')!=='extended')return stop('classic');
    opening=true;
    let release,cancelled=false;
    const allowed=()=>!cancelled&&!signal?.aborted&&!document.hidden&&!document.body.hidden&&active();
    const snapshot=()=>JSON.parse(api.LongSnapshot());
    const reader=()=>JSON.parse(api.MenuRead(-1)||'null');
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    const limit=performance.now()+4000;
    try{
        if(!allowed())return stop();
        const start=snapshot(),hint=saveMenuHint(start,traditional);
        if(hint)return stop(start.kind==='scene'?'scene':'unavailable',hint);
        const same=s=>s.kind==='world'&&s.slot===start.slot&&s.run===start.run&&
            s.x===start.x&&s.y===start.y&&s.page==='Panel'&&!s.notifyFailed;
        if(start.notifyFailed||start.run<1||reader()?.mode!=='')return stop('unavailable');
        release=shield(()=>{cancelled=true;});
        const press=key=>{api.Key(key,true,false);api.Key(key,false,false);};
        let want='team',prior='',move=null;
        press(27);
        while(allowed()&&performance.now()<limit){
            await wait(34);
            if(!allowed()||performance.now()>=limit)break;
            const view=reader();
            if(!view)return stop();
            if(view.mode===prior)continue; // A submitted confirm is never sent twice.
            if(view.mode!==want||!same(snapshot()))return stop('unexpected');
            if(want==='record'){
                if(!picker(view))return stop('unexpected');
                await wait(260);
                if(!allowed()||!same(snapshot())||!picker(reader()))return stop();
                return {ok:true,reason:'picker',message:say('请选择存档栏位，再确认保存。','請選擇存檔欄位，再確認保存。')};
            }
            const team=want==='team',names=team?mains:actions,target=team?5:1;
            const at=cursor(view,names);
            if(at<0||(!team&&!systems.includes(view.title)))return stop('unexpected');
            if(move&&move.from===at)continue;
            if(move&&move.to!==at)return stop('unexpected');
            move=null;
            if(at===target){
                prior=want;
                want=team?'system':'record';
                press(13);
            }else{
                const n=names.length,delta=(target-at+n)%n<=n/2?1:-1;
                move={from:at,to:(n+at+delta)%n};
                press(delta===1?152:158);
            }
        }
        return stop(allowed()?'timeout':'interrupted');
    }catch{return stop('unavailable');}
    finally{release?.();opening=false;}
}

// The caller entered from a town. Only close the two exact parent panels
// that this shortcut opened. Selection, confirmation and overwrite are
// exclusively the player's input. Any other menu or game cancels the trip.
export function returnFromTownPicker(api,origin){
    let phase='record',check=0,blank=0,stepped=0;
    return now=>{
        if(now<check)return true;
        check=now+46;
        try{
            const view=JSON.parse(api.MenuRead(-1)||'null');
            if(!view)return false;
            // Saving spans a short native Panel with no selectable rows.
            // Never inject a key on that frame. Stop on any different game.
            if(!view.mode){
                const s=JSON.parse(api.LongSnapshot());
                if(!blank)blank=now;
                return now-blank<1500&&s.page==='Panel'&&s.kind==='world'&&s.run===origin.run&&s.x===origin.x&&s.y===origin.y;
            }
            blank=0;
            if(view.mode==='record')return phase==='record'&&picker(view);
            if(view.mode===phase)return now-stepped<700;
            const system=view.mode==='system'&&phase==='record'&&systems.includes(view.title)&&cursor(view,actions)===1;
            const team=view.mode==='team'&&(phase==='system'||phase==='record')&&cursor(view,mains)===5;
            if(!system&&!team)return false;
            const s=JSON.parse(api.LongSnapshot());
            if(s.page!=='Panel'||s.run!==origin.run||s.kind!=='world'||s.x!==origin.x||s.y!==origin.y)return false;
            phase=view.mode;stepped=now;
            api.Key(27,true,false);api.Key(27,false,false);
            return true;
        }catch{return false}
    };
}

