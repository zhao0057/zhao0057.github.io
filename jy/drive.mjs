// Each slot is one atomic IndexedDB record with one retained, verified backup.
// The public and QA namespaces are intentionally separate.
const SIZE=5469442, valid=n=>Number.isInteger(n)&&n>=1&&n<=3;
const qa=new URL(location.href).searchParams.get('qa')==='1';
const database='jianghu-hd-v1'+(qa?'-qa':'');
export const extended=new URL(location.href).searchParams.get('mode')==='extended';
const longStore=extended?createLongStore(SIZE,qa,digest):null;
const activeDatabase=longStore?.database||database;
const prefix=activeDatabase+'.settings';
let liveRun=0;
// Only a live, complete main route can release the original book event.
// Keep messages outside the synchronous interpreter callback.
const unfinished=[
    '胡家刀法的来历尚有疑处，先别让胡大哥出这一刀。',
    '当年那场比武，几位证人的说法还没对上。',
    '这批宝物的来路，我还没弄明白。先别动它。',
    '乔帮主的身世尚有疑团，此时向他索书，未免草率。',
    '郭大侠当年的那桩冤案，还有些关节想不明白。',
    '白马带来的人，为何要到这里来？',
    '韦小宝和这几部经书的关系，还得再想一想。',
    '那一曲琴箫，究竟是谁传下来的？',
    '红花会与这部经书的旧事，我还没有听全。',
    '古墓外的岁月，杨大侠还有一段往事。',
    '两个石帮主的事，眼下还分不清楚。',
    '六大派下山之后的遭遇，我还没有弄清。',
    '金蛇郎君与温家的旧怨，尚有隐情。',
    '这两口刀如何聚散的，还得再打听打听。'
];
export function longPermitted(run,id){
    return !extended||(run===liveRun&&globalThis.jyLongState?.earned?.(id)===true);
}
let lastBlock=-Infinity,lastScript=-1;
export function longBlocked(run,id,k){
    if(!extended||liveRun!==run)return;
    const now=performance.now();
    if(lastScript===k&&now-lastBlock<2400)return;
    lastBlock=now;lastScript=k;
    queueMicrotask(()=>{if(liveRun===run)notify(unfinished[id-144]||'此事仍有未解之处。')});
}
export function longAct(run,action,subject,script,scene){
    if(extended&&liveRun===run)globalThis.jyLongState?.record?.(action,subject,script,scene);
}
export function longPage(run,talk,script,scene,pages){
    if(extended&&liveRun===run)globalThis.jyLongState?.hear?.(talk,script,scene,pages);
}
// Only complete native/story pairs admitted by init() or queue() are playable.
// A damaged primary with no valid backup is neither playable nor an empty slot.
export function longSlotStatus(slot){
    if(!longStore||!valid(slot))return -1;
    const row=session.get(slot);
    if(row)return row.format===longStore.format?1:-1;
    return recovery.has(slot)?-1:0;
}
export function longRun(slot,run){
    const restored=!!longStore?.run(slot,run,session.get(slot));
    if(restored)liveRun=run;
    return restored;
}
export async function longRescue(){
    return longStore?longStore.rescue():[];
}
let db, waiting=0, saves=Promise.resolve(), notify=()=>{};
const session=new Map(), stamped=new Map(), recovery=new Set(), volatile=new Set();
const errors=[];
let cloud=null;
export function showSync(){if(longStore)longStore.panel();else cloud?.show();}
export const slotBytes=SIZE;
export function status(){return {persistent:!!db,pending:waiting,volatile:[...volatile],errors:errors.slice(-4),slots:[...session.keys()]};}
export function settings(){
    try{return localStorage.getItem(prefix)||'{}';}catch{return '{}';}
}
export function saveSettings(json){
    try{localStorage.setItem(prefix,json);}
    catch{notify('浏览器未允许保存设置，本次修改仍有效');}
}
export async function digest(bytes){
    if(!globalThis.crypto?.subtle)return '';
    const raw=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    return Array.from(raw,x=>x.toString(16).padStart(2,'0')).join('');
}
const open=()=>new Promise((resolve,reject)=>{
    const req=indexedDB.open(activeDatabase,1);
    req.onupgradeneeded=()=>req.result.createObjectStore('slots');
    req.onblocked=()=>reject(new Error('存档库被另一窗口占用'));
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>resolve(req.result);
});
const read=k=>new Promise((resolve,reject)=>{
    const req=db.transaction('slots','readonly').objectStore('slots').get(k);
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
});
async function check(record){
    if(longStore)return longStore.check(record);
    if(!(record?.data instanceof Uint8Array)||record.data.length!==SIZE)return false;
    if(!record.hash)return true;
    const actual=await digest(record.data);
    return !actual||actual===record.hash;
}
export async function init(api,onMessage) {
    notify=onMessage;
    longStore?.init();
    try{
        db=await open();
        db.onversionchange=()=>{db.close();db=null;notify('进度库已更新，请导出进度后重新打开游戏');};
        for(let n=1;n<=3;n++){
            let row=await read(n);
            stamped.set(n,row?.stamp);
            if(!await check(row)){
                const old=await read(n+3);
                if(await check(old)){
                    row=old;recovery.add(n);notify('第 '+n+' 档已恢复上次备份');
                }else{
                    if(row||old){recovery.add(n);notify('第 '+n+' 档未通过校验，保留原文件');}
                    continue;
                }
            }
            session.set(n,row);
            api.Restore(n,row.data);
        }
    }catch(e){
        errors.push(String(e));db?.close();db=null;
        notify('浏览器未允许本地存档，离开前请导出进度');
    }
    // The lobby adds its account adapter directly below this guard.
    if(longStore)return;
    // Account storage is added by the authenticated lobby build only.
}
function publish(n,row){
    return new Promise((resolve,reject)=>{
        const tx=db.transaction('slots','readwrite');
        const store=tx.objectStore('slots');
        let conflict=false;
        const req=store.get(n);
        req.onsuccess=()=>{
            const old=req.result;
            if(old?.stamp!==stamped.get(n)){conflict=true;tx.abort();return;}
            if(old&&!recovery.has(n)&&old.data?.length===SIZE)store.put(old,n+3);
            store.put(row,n);
        };
        tx.onabort=()=>reject(conflict?new Error('另一标签页已更新此档，请先导出'):tx.error||new Error('写入进度被取消'));
        tx.oncomplete=()=>{stamped.set(n,row.stamp);recovery.delete(n);resolve();};
    });
}
function queue(n,bytes,importing=false,longText) {
    if(!valid(n)||bytes.length!==SIZE)throw new Error('进度尺寸或档位不正确');
    const record={data:bytes,time:Date.now(),stamp:Date.now()+'-'+Math.random().toString(36).slice(2)};
    if(longStore){
        if(!longStore.validHero(bytes))throw Error('加强版角色资料无效');
        record.format=longStore.format;
        record.long=importing?longText:longStore.capture();
        for(const row of session.values())record.time=Math.max(record.time,Math.min(row.time+1,8.64e15));
    }
    // Inherit the exact parent of the last local progress even when offline.
    // A later cloud transaction may only change that known parent.
    if(session.get(n)?.parent)record.parent=session.get(n).parent;
    if(!importing)session.set(n,record);
    waiting++;
    const task=saves.then(async()=>{
        // An unavailable database still leaves a complete exportable pair.
        if(longStore)record.hash=await longStore.seal(record);
        if(!db)throw new Error('浏览器存储不可用');
        if(!longStore)record.hash=await digest(bytes);
        await publish(n,record);
        const checkRow=await read(n);
        if(checkRow?.stamp!==record.stamp||!await check(checkRow))throw new Error('进度回读未通过');
        if(importing)session.set(n,record);
        volatile.delete(n);
        if(longStore&&!importing&&session.get(n)===record){
            window.dispatchEvent(new CustomEvent('jy:long-saved',{detail:record.long}));
        }
        notify('已存至第 '+n+' 档');
        if(!longStore&&cloud&&!importing)cloud.saved(n,record);
        return true;
    }).catch(e=>{
        errors.push(String(e));
        if(!importing)volatile.add(n);
        notify(String(e.message).includes('标签页')?e.message:
            importing?'导入失败，请先导出现有进度':'进度仅在本页保留，请从菜单导出');
        return false;
    }).finally(()=>{waiting--;});
    saves=task;
    return task;
}
export function commit(n,view){
    // A .NET marshalled memory view only lives for the duration of this call.
    queue(n,view.slice());
}
export function drain(){return saves;}
// Only validated player records enter session. Never suggest a bundled slot.
export function latest(){
    let slot=0,time=0;
    for(const [n,row] of session)
        if(valid(n)&&Number.isSafeInteger(row.time)&&row.time>time&&row.time<=8.64e15){
            slot=n;time=row.time;
        }
    return slot;
}
export function summary(n){
    const row=session.get(n);
    return row?new Date(row.time).toLocaleString('zh-CN',{hour12:false}):'';
}
export function download(n){
    const row=session.get(n);
    if(!valid(n)||!row)return false;
    if(longStore){
        const send=()=>longStore.download(n,row,recovery.has(n));
        if(row.hash)return send();
        drain().then(()=>{if(!send())notify('加强版档案暂时无法导出');});
        return true;
    }
    const a=document.createElement('a');
    a.download='江湖-第'+n+'档-'+new Date(row.time).toISOString().slice(0,10)+'.sav';
    a.href=URL.createObjectURL(new Blob([row.data],{type:'application/octet-stream'}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    return true;
}
export async function importFile(n,file){
    if(longStore){
        if(!valid(n)||!db)throw Error('请确认目标档位和本机存档权限');
        const {data,json}=await longStore.unpack(file);
        if(!await queue(n,data,true,json))throw Error('未导入加强版存档，请先导出现有进度');
        return;
    }
    if(!valid(n)||!file||file.size!==SIZE)throw new Error('请选择本作导出的完整 .sav 存档');
    if(!db)throw new Error('浏览器存储不可用');
    const data=new Uint8Array(await file.arrayBuffer());
    const fields=new DataView(data.buffer);
    const name=data.subarray(844,854), level=fields.getInt16(866,true);
    const life=fields.getInt16(870,true),maximum=fields.getInt16(872,true);
    if(!name[0]||!name.includes(0)||level<1||level>100||life<0||maximum<1||life>maximum)
        throw new Error('未找到有效的角色资料');
    if(!await queue(n,data,true))throw new Error('存档未导入，请先导出现有进度');
}
addEventListener('beforeunload',e=>{if(waiting){e.preventDefault();e.returnValue='';}});

// Inlined in drive.mjs by prepare.py. The classic and account builds keep
// their existing module graph, IndexedDB keys, wire format and cloud rules.
function createLongStore(size,qa,digest){
    const owner=globalThis.jyOwner,guest=!!globalThis.GuestBridge;
    const scope=[qa?'qa':'player',encodeURIComponent(location.origin),
        owner==null?'standalone':guest?'guest':'account',encodeURIComponent(owner??'')].join(':');
    const database='jy.extended.v2:'+scope,trialDatabase='jy.extended.v1:'+scope;
    const format='jylong:2',maximum=1024*1024;
    const utf8=new TextEncoder(),text=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
    const magic=utf8.encode('JYLONG2\n'),trialMagic=utf8.encode('JYLONG1\n'),header=16,tail=64;
    let lastRun=0;
    function current(){
        return owner===globalThis.jyOwner&&guest===!!globalThis.GuestBridge;
    }
    function bridge(){
        const hooks=globalThis.jyLongState;
        if(!current()||!hooks||['capture','restore','validate'].some(k=>typeof hooks[k]!=='function'))
            throw Error('加强版进度组件未就绪，请重新打开游戏');
        return hooks;
    }
    function panel(){
        const help=document.getElementById('save-help'),account=document.getElementById('account-saves');
        if(help){
            if(help.previousElementSibling?.tagName==='H3')
                help.previousElementSibling.textContent='加强版 · 本机存档';
            help.textContent='在游戏菜单「系统」里保存。进度只存本机，换设备前请导出 .jylong。只可导入新版存档，旧试玩档与原版 .sav 分开保留。';
        }
        if(account){account.hidden=true;account.replaceChildren();}
        const input=document.getElementById('import-file');
        if(input)input.accept='.jylong';
        trialPanel();
    }
    function trialPanel(){
        const slots=document.getElementById('slots');
        if(!slots||document.getElementById('long-trial'))return;
        const wrap=document.createElement('section'),list=document.createElement('div');
        const note=document.createElement('p'),toggle=document.createElement('button');
        wrap.id='long-trial';wrap.setAttribute('aria-label','旧试玩档导出');
        list.className='options';list.id='long-trial-list';
        toggle.type='button';toggle.setAttribute('aria-controls',list.id);
        const tools=document.createElement('div');tools.className='options';
        toggle.style.gridColumn='1 / -1';tools.append(toggle);
        note.className='note';note.setAttribute('role','status');
        wrap.append(tools,note,list);slots.after(wrap);
        let version=0;
        const reset=()=>{
            version++;
            list.replaceChildren();note.hidden=true;note.textContent='';
            toggle.textContent='查看旧试玩存档';toggle.setAttribute('aria-expanded','false');
        };
        // Release the old byte buffers and invalidate pending reads on close.
        document.getElementById('panel')?.addEventListener('close',reset);
        reset();
        toggle.onclick=async()=>{
            if(!note.hidden){reset();return}
            if(!current())return;
            const request=++version;
            const visible=()=>version===request&&wrap.isConnected&&current();
            toggle.textContent='收起旧试玩存档';toggle.setAttribute('aria-expanded','true');
            note.hidden=false;note.textContent='正在校验旧试玩存档…';
            try{
                const entries=await trialSaves();
                if(!visible())return;
                note.textContent=entries.length?'旧试玩档可原样导出留存，无法在新版中读取。':'未找到校验通过的旧试玩存档。';
                for(const {n,row,backup} of entries){
                    const b=document.createElement('button');b.type='button';
                    b.textContent='导出旧档 '+n+(backup?' · 备份':'');
                    if(Number.isSafeInteger(row.time)&&row.time>0&&row.time<=8.64e15)
                        b.title=new Date(row.time).toLocaleString('zh-CN',{hour12:false});
                    b.onclick=()=>{if(visible()&&b.isConnected)download(n,row,backup,true)};
                    list.append(b);
                }
            }catch{if(visible())note.textContent='读取旧试玩存档失败，请收起后重试。'}
        };
    }
    function validHero(bytes){
        if(!(bytes instanceof Uint8Array)||bytes.byteLength!==size)return false;
        const v=new DataView(bytes.buffer,bytes.byteOffset,size),name=bytes.subarray(844,854);
        const level=v.getInt16(866,true),life=v.getInt16(870,true),max=v.getInt16(872,true);
        return name.indexOf(0)>0&&level>=1&&level<=100&&life>=0&&max>=1&&life<=max;
    }
    // During a failed boot the guest may have no running story engine. A
    // read-only rescue may export an intact package without executing it.
    function parse(json,rescue=false){
        if(typeof json!=='string'||json.length<2||json.length>maximum||utf8.encode(json).length>maximum)
            throw Error('加强版进度大小不正确');
        const obj=JSON.parse(json);
        if(!obj||typeof obj!=='object'||Array.isArray(obj)||obj.schema!==3||
           (!rescue&&bridge().validate(obj)!==true))throw Error('加强版进度内容无效');
        return obj;
    }
    function capture(){
        if(!lastRun)throw Error('加强版尚未进入新游戏或读取存档');
        // Capture before yielding to the queue. Later game frames, reloads
        // and state mutations cannot change this native/JSON pair.
        const json=JSON.stringify(bridge().capture(),(_key,value)=>{
            if(typeof value==='number'&&!Number.isFinite(value)||
               ['undefined','bigint','symbol','function'].includes(typeof value))
                throw Error('加强版进度包含不可保存的内容');
            return value;
        });
        parse(json);
        return json;
    }
    function run(slot,run,row){
        if(slot===-1||!Number.isSafeInteger(run)||run<=lastRun)return false;
        if(!Number.isInteger(slot)||slot<0||slot>3||slot!==0&&row?.format!==format)
            throw Error('未找到与此档匹配的加强版进度');
        const state=slot===0?null:parse(row.long);
        bridge().restore(state);
        lastRun=run;
        return true;
    }
    function body(data,json,signature=magic){
        const extra=utf8.encode(json);
        const result=new Uint8Array(header+size+extra.length);
        const v=new DataView(result.buffer);
        result.set(signature);
        v.setUint32(8,size,true);v.setUint32(12,extra.length,true);
        result.set(data,header);result.set(extra,header+size);
        return result;
    }

    // Private-network HTTP previews often lack SubtleCrypto. Compute the
    // same SHA-256 on our bounded package body there, yielding between chunks.
    // This is a file-integrity checksum, never a proof of ownership.
    async function checksum(bytes){
        const native=await digest(bytes);
        if(native)return native;
        const k=new Uint32Array([
            0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
            0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
            0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
            0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
            0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
            0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
            0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
            0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2]);
        const state=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,
            0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
        const w=new Uint32Array(64),length=bytes.length;
        const padded=new Uint8Array((length+72)&~63),view=new DataView(padded.buffer);
        padded.set(bytes);padded[length]=128;
        view.setUint32(padded.length-4,length*8);
        const rr=(v,n)=>(v>>>n)|(v<<(32-n));
        for(let off=0;off<padded.length;off+=64){
            if(off&&off%524288===0)await new Promise(done=>setTimeout(done,0));
            for(let i=0;i<16;i++)w[i]=view.getUint32(off+i*4);
            for(let i=16;i<64;i++){
                const x=w[i-15],y=w[i-2];
                w[i]=w[i-16]+(rr(x,7)^rr(x,18)^x>>>3)+w[i-7]+(rr(y,17)^rr(y,19)^y>>>10);
            }
            let a=state[0],b=state[1],c=state[2],d=state[3],e=state[4],f=state[5],g=state[6],h=state[7];
            for(let i=0;i<64;i++){
                const t=h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+k[i]+w[i];
                const u=(rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c));
                h=g;g=f;f=e;e=(d+t)|0;d=c;c=b;b=a;a=(t+u)|0;
            }
            state[0]+=a;state[1]+=b;state[2]+=c;state[3]+=d;
            state[4]+=e;state[5]+=f;state[6]+=g;state[7]+=h;
        }
        return Array.from(state,v=>v.toString(16).padStart(8,'0')).join('');
    }
    async function seal(row){
        return checksum(body(row.data,row.long));
    }
    async function check(row,rescue=false){
        try{
            if(row?.format!==format||!validHero(row.data)||!Number.isSafeInteger(row.time)||
               row.time<1||row.time>8.64e15||typeof row.stamp!=='string'||!row.stamp||
               !/^[0-9a-f]{64}$/.test(row.hash))return false;
            parse(row.long,rescue);
            return row.hash===await seal(row);
        }catch{return false;}
    }
    async function unpack(file){
        const wrong='请选择加强版导出的完整 .jylong 存档';
        if(!file||!/\.jylong$/i.test(file.name)||file.size<header+size+2+tail||
           file.size>header+size+maximum+tail)throw Error(wrong);
        const bytes=new Uint8Array(await file.arrayBuffer()),v=new DataView(bytes.buffer);
        if(trialMagic.every((b,i)=>b===bytes[i]))
            throw Error('这是旧试玩存档，无法在新版中读取。请保留原文件。');
        if(bytes.length!==file.size||magic.some((b,i)=>b!==bytes[i])||
           v.getUint32(8,true)!==size||v.getUint32(12,true)!==bytes.length-header-size-tail)
            throw Error(wrong);
        const hash=await checksum(bytes.subarray(0,-tail));
        if(!hash||utf8.encode(hash).some((b,i)=>b!==bytes[bytes.length-tail+i]))
            throw Error('加强版存档校验失败，请重新导出');
        const data=bytes.slice(header,header+size);
        if(!validHero(data))throw Error('未找到有效的角色资料');
        let json;
        try{json=text.decode(bytes.subarray(header+size,-tail));parse(json);}
        catch{throw Error('此档的加强版进度损坏或与当前版本不兼容');}
        return {data,json};
    }
    function download(n,row,backup=false,trial=false){
        if(!current()||row?.format!==(trial?'jylong:1':format)||!/^[0-9a-f]{64}$/.test(row.hash))return false;
        const a=document.createElement('a');
        const date=Number.isSafeInteger(row.time)&&row.time>0&&row.time<=8.64e15?'-'+new Date(row.time).toISOString().slice(0,10):'';
        a.download='江湖-'+(trial?'旧试玩':'加强版')+'-第'+n+'档'+(backup?'-备份':'')+date+'.jylong';
        const bytes=body(row.data,row.long,trial?trialMagic:magic);
        a.href=URL.createObjectURL(new Blob([bytes,row.hash],{type:'application/octet-stream'}));
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
        return true;
    }
    // No database creation, slot promotion, cloud request or active save
    // mutation. Only a deliberate rescue click opens this owner's database.
    function readOnly(name=database){
        return new Promise((resolve,reject)=>{
            const req=indexedDB.open(name);
            let absent=false,blocked=false;
            req.onupgradeneeded=()=>{absent=true;req.transaction.abort();};
            req.onerror=()=>absent?resolve([]):reject(req.error);
            req.onblocked=()=>{blocked=true;reject(Error('本机进度库正被占用'));};
            req.onsuccess=()=>{
                const db=req.result;
                try{
                    if(blocked)return;
                    const tx=db.transaction('slots','readonly'),slots=tx.objectStore('slots'),rows=[];
                    for(let k=1;k<=6;k++){
                        const get=slots.get(k);
                        get.onsuccess=()=>{rows[k]=get.result;};
                    }
                    tx.oncomplete=()=>resolve(rows);
                    tx.onabort=()=>reject(tx.error);
                }catch(e){reject(e);}finally{db.close();}
            };
        });
    }
    // V1 is export-only. Keep the exact stored UTF-8 text, even for a
    // retired schema. Never pass it to the story engine or the save queue.
    async function trialSaves(){
        const rows=await readOnly(trialDatabase),list=[];
        for(let n=1;n<=3;n++)for(const backup of [false,true]){
            if(!current())return [];
            const row=rows[backup?n+3:n];
            if(row?.format!=='jylong:1'||!(row.data instanceof Uint8Array)||row.data.length!==size||
               typeof row.long!=='string'||row.long.length<2||row.long.length>maximum||
               !/^[0-9a-f]{64}$/.test(row.hash))continue;
            const bytes=body(row.data,row.long,trialMagic);
            if(bytes.length<=header+size+maximum&&row.hash===await checksum(bytes))list.push({n,backup,row});
        }
        return list;
    }
    async function rescue(){
        if(!current())return [];
        const rows=await readOnly(),list=[];
        for(let n=1;n<=3;n++){
            const backup=!await check(rows[n],true),row=rows[backup?n+3:n];
            if(backup&&!await check(row,true))continue;
            list.push({n,backup,save:()=>download(n,row,backup)});
        }
        return current()?list:[];
    }
    function init(){
        panel();
        bridge();
    }
    return {format,database,init,panel,validHero,capture,run,check,seal,unpack,download,rescue};
}
