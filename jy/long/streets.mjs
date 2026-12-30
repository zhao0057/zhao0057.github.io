import song from './canon/street-song.mjs';
import north from './canon/street-capital.mjs';
import river from './canon/street-river.mjs';
export const encounters=Object.freeze({...song,...north,...river});

export const visitText=(q,choice,coda=false)=>coda?q.coda:
    [q.before,choice===-1?'':q.options[choice][1],choice===-1?'':q.after].filter(Boolean).join('\n');
export const countLines=block=>block.trim().split(/\r?\n/).length;
export const hasVisit=k=>typeof k==='string'&&Object.hasOwn(encounters,k);

