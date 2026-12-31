// The novels do not treat every conversation as a hunt for three objects.
// A spoken recollection, a duel already in motion, and a trail of footprints
// have different entrances. The facts themselves always come from the node.
// Preserve the original a/b/c IDs so an older position partway through a
// search can continue without losing discoveries or granting an extra visit.
const spoken=new Map();
function through(count,keys){
    for(const k of keys.trim().split(/\s+/)){
        if(spoken.has(k))throw Error('重叠的叙事位置 '+k);
        spoken.set(k,count);
    }
}

// A person telling a story or an event unfolding in front of us. Do not
// leave their side to search a second copy of the room.
through(3,`
    144.4 144.5 144.s1.3
    145.2 145.3 145.5 145.s1.2 145.s2.1
    146.4 146.s1.1 146.s2.2
    147.1 147.6 147.8 147.s2.1
    148.4 148.s1.1 148.s3.2
    149.s2.1
    150.2 150.s1.2 150.s2.2
    151.1 151.4 151.7 151.s1.2
    152.3 152.s1.1 152.s1.2 152.s2.2 152.s5.2 152.s5.3
    153.1 153.4 153.s1.1 153.s3.3 153.s4.2
    154.3 154.4 154.s1.2 154.s2.2
    155.3 155.s1.1 155.s2.2 155.s3.2
    156.3 156.s2.1
    157.2 157.4 157.s2.1
`);
// The account leads to one physical clue or person. For example only the
// scabbard requires a closer look after the cups and the flowers are seen.
through(2,`
    144.s1.1 144.s2.2 145.4
    146.1 146.6 146.s2.1
    147.3 147.5 148.2 148.3 148.s1.2
    149.2 149.s1.1
    150.1 150.3 150.s2.1
    151.2 151.s2.1
    152.s2.3 152.s3.1 152.s4.1
    153.3 153.5 153.s3.1
    154.5 154.s2.1
    155.1 155.7 155.s3.1
    156.4 156.s1.1 157.s1.3
`);
// Listen, then look around. The player may investigate the other two in
// any order where both are visible, or follow their causal order on a trail.
through(1,`
    144.2 144.6 144.s2.3
    145.1 145.s1.1
    146.2 146.s3.2 147.4
    148.6 148.7 148.s3.1
    149.1 149.6 149.s1.2
    150.5 150.6
    151.s1.1
    152.1 152.6 152.s5.1
    153.s2.2 153.s5.2
    154.2 154.s1.1
    155.4 155.s1.2 155.s2.1
    156.2 156.5 156.s1.2
    157.1 157.s1.1 157.s1.2
`);
export const heardAtDoor=key=>spoken.get(key)||0;
export const cueId=i=>String.fromCharCode(97+i);
export function requiredAtSite(key,c){return c.need-heardAtDoor(key)}
export function seenAtSite(key,c,found){
    return c.facts.slice(heardAtDoor(key)).filter((_,i)=>found.includes(cueId(i+heardAtDoor(key)))).length;
}

// These paired replies recount sequential details of one event. There is
// nothing for the player to decide here. Preserve a saved second perspective
// if it was already chosen, including its line numbers.
const accounts=new Map([
    ['145.s2.1',''], // Why the swordsman could not clear his name
    ['150.s1.2',''],
    ['151.7',''],
    ['152.s2.2','event'],['152.s5.2','event'],
    ['154.s2.2',''],
    ['155.s1.1','event'],
    ['146.s1.1',''],['150.s2.1','event'],['150.s2.2',''],
    ['153.s1.1','event'],['153.s4.1','event'],['153.s4.3','event'],['153.s5.3','event'],
    ['154.4','event'],['155.s3.1',''],['156.s1.3','event'],['156.s2.1','event']
]);
export const uninterrupted=key=>accounts.has(key);
export const observation=([,text,speaker])=>[speaker||'_',text];
export function accountMiddle(key,c){
    return c.middle+(accounts.get(key)==='event'?'\n_|'+c.ask:'');
}
export function accountReply(key,c,choice){
    const text=c.options[choice][2];
    if(choice!==0||!uninterrupted(key))return text;
    const tail=c.options[1][2].split(/\r?\n/);
    if(key==='155.s1.1')tail.shift(); // the promise to return was just given
    return [text,...tail].join('\n');
}

// A change of actor, location or time of day is always a page break. Reading
// position remains the source line number even when two short lines fit.
const breaks={
 '144.5':{after:[1]},
 '144.s2.3':{start:[2,4],after:[4,5]},
 '145.3':{investigate:[2,3,4],after:[4,5]},
 '148.1':{investigate:[3]},
 '152.s2.1':{start:[2],after:[2,4]},
 '153.s4.1':{investigate:[4,5]}
};
export function dialoguePages(key,phase,rows){
    const stops=breaks[key]?.[phase];
    const pages=[];
    for(let i=0;i<rows.length;){
        pages.push(i);
        const [name,text]=rows[i],q=rows[i+1];
        const same=q&&name==='_'&&q[0]===name;
        const fits=same&&text.length+q[1].length<=56;
        if(fits&&!stops?.includes(i+1)&&!/[？？！：…]$/.test(text))i+=2;
        else i++;
    }
    return pages;
}

