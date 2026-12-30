import {byKey,encounter} from './stories.mjs';

// A chapter may lend the stage to a temporary DOS battle. The reader keeps
// its own stack and the original session stays paused for the entire loan.
function battleScope(){
    const q=new URLSearchParams(location.search);
    if(q.get('mode')!=='extended')return '';
    if(q.get('qa')==='1'){
        const trial=q.get('nativeBattle');
        if(trial==='off')return '';
        if(trial==='all'||trial==='defeat'||trial==='146.1')return trial;
    }
    return 'all';
}

// Keep Escape, right-click and the original battle controls unchanged. Only
// the player's explicit second click in the web menu can abandon a battle.
function retreatOption(onBack,api,ticket,field){
    const menu=document.getElementById('panel'),close=document.getElementById('close-tools');
    if(!menu||!close)throw Error('未找到网页菜单');
    const section=document.createElement('section');
    section.id='long-battle-exit';section.className='options';
    section.setAttribute('aria-label','交手目标');
    section.style.marginBottom='12px';
    const task=document.createElement('p');
    task.id='long-battle-objective';task.className='note';
    task.style.cssText='grid-column:1/-1;margin:0;white-space:pre-line';
    section.append(task);
    function button(name,id){
        const b=document.createElement('button');
        b.type='button';b.textContent=name;b.id='long-battle-'+id;
        section.append(b);return b;
    }
    const ask=button('退出这场交手','retreat');
    ask.style.gridColumn='1/-1';
    const info=document.createElement('p');
    info.className='note';info.setAttribute('role','status');
    info.style.cssText='grid-column:1/-1;margin:0';
    section.append(info);
    const play=button('继续交手','continue'),back=button('回到交手前','back');
    function available(){return api.LongBattleCanBack?.(ticket)??true}
    function reset(){
        ask.hidden=!available();info.hidden=play.hidden=back.hidden=true;
        const status=api.LongBattleObjective?.(ticket);
        const note=ask.hidden?'胜负已分，关闭手记后继续结算。':status;
        task.textContent=field.title+' · '+field.detail+(note?'\n'+note:'');
        ask.setAttribute('aria-expanded','false');
    }
    ask.onclick=()=>{
        if(!available()){reset();return}
        info.textContent='退出后不计胜负，回到交手前重新选择。';
        ask.hidden=true;info.hidden=play.hidden=back.hidden=false;
        ask.setAttribute('aria-expanded','true');play.focus();
    };
    play.onclick=()=>close.click();
    back.onclick=()=>{
        if(!menu.open||back.hidden)return;
        if(!available()){reset();return}
        if(onBack())close.click();
        else info.textContent='暂时无法退出，请继续交手。';
    };
    // The native clock stops before the next frame whenever the web menu
    // opens. Read the current objective once here, never poll from the stage.
    const watch=new MutationObserver(()=>{if(menu.open)reset()});
    reset();watch.observe(menu,{attributes:true,attributeFilter:['open']});
    menu.querySelector('header').after(section);
    return ()=>{watch.disconnect();section.remove()};
}

export function nativeBattles({api,pause,clear,cue}){
    const scope=battleScope();
    if(!scope)return null;
    let current=null;
    function forJournal(root,origin,trip){
        const same=()=>{
            const s=JSON.parse(api.LongSnapshot());
            return s.run===origin.run&&s.slot===origin.slot&&s.scriptSeq===origin.scriptSeq&&
                s.kind===origin.kind&&s.scene===origin.scene&&s.x===origin.x&&s.y===origin.y&&!s.notifyFailed;
        };
        const launch=async (key,choice,signal=trip,duelist=0)=>{
            const q=byKey.get(key),field=q&&encounter(q.id,q.n,q.node,choice);
            if(!field||scope!=='all'&&scope!==key&&scope!==field.objective)return {status:'unsupported'};
            if(current||trip.aborted||signal.aborted)return {status:'cancel'};
            let ticket;
            try{
                clear();
                if(!same()||!Number.isInteger(choice)||choice<0||choice>1||!api.LongBattleStart||
                   !api.LongBattleState||!api.LongBattleBack||!api.LongBattleMusic)return {status:'error'};
                // pause(true) is already in force from open(). The original
                // session has to accept the transfer before any UI changes.
                ticket=duelist>0?api.LongBattleWithCompanion(key,choice,origin.run,origin.scriptSeq,duelist):
                    api.LongBattleStart(key,choice,origin.run,origin.scriptSeq);
                if(ticket===0)return {status:'unsupported'};
                if(!Number.isInteger(ticket)||ticket<1)return {status:'error'};
            }catch(e){
                console.warn('交手未能开始',e);return {status:'error'};
            }
            return new Promise(resolve=>{
                let music,remove,leaving=false;
                const hidden=root.hidden,inert=root.inert;
                function finish(status){
                    if(current!==match)return;
                    current=null;
                    signal.removeEventListener('abort',abort);trip.removeEventListener('abort',abort);
                    remove?.();
                    try{
                        pause(true);clear();
                        if(!same())status='error';
                    }catch(e){console.warn('未能恢复原进度',e);status='error'}
                    // A device or track change must not strand the journal
                    // after the native session has already been restored.
                    try{if(typeof music==='function')music()}
                    catch(e){console.warn('未能恢复交手前的音乐',e)}
                    root.inert=inert;root.hidden=hidden;
                    if(!trip.aborted&&root.isConnected)root.focus({preventScroll:true});
                    resolve({status});
                }
                function back(){
                    if(current!==match||leaving)return false;
                    try{return leaving=api.LongBattleBack(ticket)===true}
                    catch(e){console.warn('交手尚未退出',e);return false}
                }
                function abort(){back();finish('cancel')}
                // Called after the ordinary Frame has drawn and synced its
                // HUD. The child hands the parent back already paused, even
                // on a retreat, so there is no intervening world step.
                const match=()=>{
                    try{
                        const result=api.LongBattleState(ticket);
                        if(result===1)return;
                        if(result===2&&!leaving)finish('won');
                        else if(result===3&&!leaving)finish('lost');
                        else if(result===4||leaving)finish('cancel');
                        else{back();finish('error')}
                    }catch(e){
                        console.warn('无法读取交手结果',e);back();finish('error');
                    }
                };
                current=match;
                try{
                    signal.addEventListener('abort',abort,{once:true});
                    if(signal!==trip)trip.addEventListener('abort',abort,{once:true});
                    remove=retreatOption(back,api,ticket,field);
                    music=cue?.(3,api.LongBattleMusic(ticket));
                    root.hidden=true;root.inert=true;
                    pause(false);
                }catch(e){
                    console.warn('未能切入交手',e);back();finish('error');
                }
            });
        };
        launch.companion=(key,choice)=>scope==='all'&&api.LongBattleWithCompanion?
            api.LongDuelCompanion?.(key,choice)||0:0;
        launch.caution=(key,choice,duelist=0)=>scope==='all'&&(duelist?
            api.LongCompanionCaution?.(key,choice,duelist):api.LongDuelCaution?.(key,choice))===true;
        launch.snapshot=()=>same()?JSON.parse(api.LongSnapshot()):null;
        return launch;
    }
    return {forJournal,tick(){if(!current)return false;current();return true}};
}

