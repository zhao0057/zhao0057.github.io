// Dialogue revisions are keyed to the existing scenes, not to new events.
// Only text and the speaker of each observation may differ from the source
// catalogue. Choice order, effects, encounters and saved cursors stay intact.
import v144 from './144.mjs';
import v145 from './145.mjs';
import v146 from './146.mjs';
import v147 from './147.mjs';
import v148 from './148.mjs';
import v149 from './149.mjs';
import v150 from './150.mjs';
import v151 from './151.mjs';
import v152 from './152.mjs';
import v153 from './153.mjs';
import v154 from './154.mjs';
import v155 from './155.mjs';
import v156 from './156.mjs';
import v157 from './157.mjs';

const exchanges={...v144,...v145,...v146,...v147,...v148,...v149,...v150,...v151,...v152,...v153,...v154,...v155,...v156,...v157};
export function conversation(key,node){
    const words=exchanges[key];
    if(!words)return node;
    const {before=node.before,middle=node.middle,ask=node.ask,after=node.after}=words;
    const facts=node.facts.map(([title,original],i)=>{
        const line=words.facts?.[i];
        if(!line)return [title,original];
        const bar=line.indexOf('|');
        return bar<0?[title,line]:[title,line.slice(bar+1).trim(),line.slice(0,bar).trim()];
    });
    const options=node.options.map(([label,effect,reply],i)=>
        [words.labels?.[i]??label,effect,words.replies?.[i]??reply]);
    return {...node,before,facts,middle,ask,options,after};
}
