import song from './canon/street-song.mjs';
import north from './canon/street-capital.mjs';
import river from './canon/street-river.mjs';
import exchanges from './conversations/streets.mjs';

// The reader and notebook must see the same words, including on resume.
// Keep the canonical labels, references and place metadata untouched.
const visits={...song,...north,...river};
for(const [key,q] of Object.entries(visits)){
    const {replies,...prose}=exchanges[key]||{};
    visits[key]={...q,...prose,options:q.options.map(([label,text],i)=>[label,replies?.[i]??text])};
}
export const encounters=Object.freeze(visits);

export const visitText=(q,choice,coda=false)=>coda?q.coda:
    [q.before,choice===-1?'':q.options[choice][1],choice===-1?'':q.after].filter(Boolean).join('\n');
export const countLines=block=>block.trim().split(/\r?\n/).length;
export const hasVisit=k=>typeof k==='string'&&Object.hasOwn(encounters,k);

