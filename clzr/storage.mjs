import {SAVEKEY,validate} from './game.mjs';

export const recoverySlot='recovery.auto';
const writableSlots=new Set(['auto','1','2','3','4','5']);
const checkpointPrefix='pending.';
export const isCheckpoint=id=>typeof id==='string'&&/^pending\.[a-z0-9-]+$/i.test(id);
let coordination;

function accountActive(){
  const browser=globalThis.window;
  return !browser||!Object.hasOwn(browser,'clzrAccountActive')||browser.clzrAccountActive===true;
}
export function progressOf(state){
  const {saved,elapsed,...progress}=state;
  return JSON.stringify(progress);
}

export class SaveFault extends Error{
  constructor(code,cause){
    super(code,{cause});
    this.name='SaveFault';
    this.code=code;
  }
}

export function readSlot(db,id){
  if(!accountActive())return {kind:'unavailable',raw:undefined,state:null};
  let raw;
  try{raw=localStorage.getItem(SAVEKEY+id)}
  catch(error){return {kind:'unavailable',raw:undefined,state:null,error}}
  if(raw===null)return {kind:'empty',raw,state:null};
  try{return {kind:'ready',raw,state:validate(db,JSON.parse(raw))}}
  catch(error){return {kind:'corrupt',raw,state:null,error}}
}

// Each playing document owns a separate exit checkpoint. Writing it is
// synchronous and never replaces the shared autosave if a tab closes mid-lock.
export function writeCheckpoint(db,state,id){
  if(!isCheckpoint(id)||!accountActive())return null;
  try{
    const raw=JSON.stringify({...state,saved:Date.now()});
    validate(db,JSON.parse(raw));
    localStorage.setItem(SAVEKEY+id,raw);
    return raw;
  }catch{return null}
}

export function clearCheckpoint(id,raw){
  if(!isCheckpoint(id)||!accountActive())return;
  try{if(localStorage.getItem(SAVEKEY+id)===raw)localStorage.removeItem(SAVEKEY+id)}catch{}
}

export function availableCheckpoints(db){
  if(!accountActive())return [];
  const auto=readSlot(db,'auto');
  const savedProgress=auto.state?progressOf(auto.state):null;
  const records=[];
  try{
    const keys=new Set();
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(key?.startsWith(SAVEKEY+checkpointPrefix))keys.add(key.slice(SAVEKEY.length));
    }
    for(const id of keys){
      const record=readSlot(db,id);
      if(record.kind==='corrupt'||record.state&&progressOf(record.state)!==savedProgress)records.push({id,...record});
    }
  }catch{}
  return records.sort((a,b)=>(b.state?.saved??0)-(a.state?.saved??0));
}

function assertExpected(value){
  if(value!==null&&typeof value!=='string')throw new SaveFault('unavailable');
}

// A second Chrome renderer may briefly see a stale localStorage cache after
// a lock is passed. The tiny IndexedDB record gives the lock a shared version.
function openCoordination(){
  if(!coordination)coordination=new Promise(resolve=>{
    try{
      const request=indexedDB.open(SAVEKEY+'coordination',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('versions');
      request.onsuccess=()=>resolve(request.result);
      request.onerror=request.onblocked=()=>resolve(null);
    }catch{resolve(null)}
  });
  return coordination;
}
function versionRecord(db,id){
  return new Promise((resolve,reject)=>{
    const request=db.transaction('versions').objectStore('versions').get(id);
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
}
function recordVersion(db,id,value){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('versions','readwrite');
    tx.oncomplete=()=>resolve();
    tx.onabort=tx.onerror=()=>reject(tx.error);
    tx.objectStore('versions').put(value,id);
  });
}
async function digest(raw){
  if(raw===null)return null;
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
  return Array.from(new Uint8Array(bytes),byte=>byte.toString(16).padStart(2,'0')).join('');
}
function savedTime(raw){
  try{
    const value=JSON.parse(raw)?.saved;
    return Number.isFinite(value)&&value>0&&value<8.64e15?value:0;
  }catch{return 0}
}

// Keep the original key and JSON. An exact token rejects both a stale live game
// and a manual confirmation whose target changed while the dialog was open.
export async function writeSlot(db,state,id,{expected,backup=false,guard=()=>true}={}){
  if(!writableSlots.has(id))throw new SaveFault('unavailable');
  assertExpected(expected);
  const key=SAVEKEY+id,recovery=SAVEKEY+recoverySlot;
  const commit=async()=>{
    if(!guard()||!accountActive())throw new SaveFault('cancelled');
    let ledger=globalThis.crypto?.subtle?await openCoordination():null;
    let prior,token;
    if(ledger){
      try{[prior,token]=await Promise.all([versionRecord(ledger,id),digest(expected)])}
      catch{ledger=null}
      if(prior&&prior.token!==token){
        // A 0.9.0 build can still write the legacy key. A new frame it wrote is
        // eligible only when the timestamp is later and the bytes are not known stale.
        const expectedDate=savedTime(expected);
        if(expected===null||prior.previous.includes(token)||expectedDate>0&&expectedDate<=prior.date){
          throw new SaveFault('conflict');
        }
      }
    }
    const date=Math.max(Date.now(),savedTime(expected)+1,(prior?.date??0)+1);
    const raw=JSON.stringify({...state,saved:date});
    validate(db,JSON.parse(raw));
    if(!guard()||!accountActive())throw new SaveFault('cancelled');
    let storage;
    try{storage=localStorage;if(storage.getItem(key)!==expected)throw new SaveFault('conflict')}
    catch(error){if(error instanceof SaveFault)throw error;throw new SaveFault('unavailable',error)}

    let previousBackup,backedUp=false;
    try{
      if(backup&&id==='auto'&&expected!==null){
        previousBackup=storage.getItem(recovery);
        if(previousBackup!==expected){storage.setItem(recovery,expected);backedUp=true}
      }
      storage.setItem(key,raw);
    }catch(error){
      // An unsuccessful primary write leaves its original bytes in place.
      // Restore the earlier backup as well if this attempt staged a new one.
      try{
        if(backedUp&&storage.getItem(key)===expected){
          if(previousBackup===null)storage.removeItem(recovery);
          else storage.setItem(recovery,previousBackup);
        }
      }catch{}
      throw new SaveFault(error.name==='QuotaExceededError'?'quota':'unavailable',error);
    }
    try{if(storage.getItem(key)!==raw)throw new SaveFault('conflict')}
    catch(error){if(error instanceof SaveFault)throw error;throw new SaveFault('unavailable',error)}
    if(ledger){
      try{
        await recordVersion(ledger,id,{
          token:await digest(raw),date,previous:[...new Set([token,prior?.token,...(prior?.previous??[])])].slice(0,8),
        });
      }catch{coordination=Promise.resolve(null)}
    }else if(globalThis.navigator?.locks){
      // When IndexedDB is unavailable, give other renderers a turn to receive
      // the storage update before the next localStorage-only writer acquires.
      await new Promise(resolve=>setTimeout(resolve,16));
    }
    return {date,raw};
  };
  // A single origin lock also serializes quota-sensitive updates to the recovery key.
  if(globalThis.navigator?.locks){
    const wait=new AbortController();
    const timer=setTimeout(()=>wait.abort(),1800);
    try{
      return await navigator.locks.request(SAVEKEY+'write',{signal:wait.signal},()=>{
        clearTimeout(timer);
        return commit();
      });
    }catch(error){
      if(wait.signal.aborted)throw new SaveFault('busy',error);
      throw error;
    }finally{clearTimeout(timer)}
  }
  return commit();
}
