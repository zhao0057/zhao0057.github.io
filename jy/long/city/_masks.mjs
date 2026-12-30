// Painted festival masks. The red beard and indigo eyes belong to the witness's account.
const types=[
 ['判官','#e2bb79','#8d341f','#bc4525','#324b80','#5b4233',0],
 ['钟馗','#b44227','#631f1c','#272126','#332022','#342626',1],
 ['灶君','#f5c895','#b3613b','#472524','#1a2428','#d2943d',2],
 ['土地','#e7bd85','#aa5c36','#e9e1b9','#392921','#46574b',3],
 ['神兵','#496d65','#223a39','#222b2d','#4e1d21','#ac5935',4],
 ['鬼使','#8e9ba5','#34434a','#474149','#23262b','#2c454c',5]
];
export const names=types.map(v=>v[0]);
const gold='#e6b15d',ink='#231a1d',ivory='#ffedc0';
const path=(d,fill,width=1.45,stroke=ink)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const circle=(x,y,r,fill,w=1.3,stroke=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const mirror=s=>s+`<g transform="translate(128 0)scale(-1 1)">${s}</g>`;
const crown=(id,cap)=>{
 if(id<2)return mirror(
   path('M44 33L38 17L18 14L15 18L20 29L44 31',cap)+path('M40 25L24 19L21 21L25 26Z',gold,.7)+
   path('M64 9Q40 9 39 23L30 32L31 48L64 48Z',cap)+
   path('M64 28L49 37L31 33L30 39L51 45L64 37',gold)+path('M61 15L48 20L47 24L55 24Z',gold,.8))+
   path('M64 10L74 24L64 35L54 24Z',gold)+circle(64,24,5,id?'#bf3e1f':'#3c8071')+circle(62,22,1.4,ivory,0);
 if(id===2)return mirror(path('M64 12Q44 12 38 26L29 38L33 46L64 49Z',cap)+path('M64 19L47 23L41 30L64 28',gold,.9)+
   path('M64 34Q42 31 32 39L30 45L64 44Z','#942f23')+circle(43,39,2.4,ivory,.8))+circle(64,36,6,gold)+circle(64,35,3,'#a92e20',.8);
 if(id===3)return mirror(path('M64 14C35 12 41 26 25 34L24 40L64 48',cap)+path('M64 19C54 17 44 24 45 29', 'none',1.65,'#98ad8a')+
   path('M64 31Q43 32 25 38L26 43L64 41Z',gold)+circle(37,37,2.2,'#ac5131',.9))+path('M64 26L73 35L64 43L55 35Z','#60918a');
 if(id===4)return mirror(path('M28 43Q5 33 11 12L27 24L30 14L47 35',cap)+path('M16 21L33 36L25 34Z',gold,.7)+
   path('M64 8Q37 15 32 40L52 46L64 40Z',cap)+path('M64 26Q47 27 31 40L44 43L64 37Z',gold)+circle(40,26,3.5,ivory))+
   path('M64 0L72 21L64 35L56 21Z',gold)+circle(64,22,4,'#247571');
 return mirror(path('M37 42Q14 31 26 6Q25 27 44 22L51 40',ivory)+path('M64 29L55 15L50 21L41 10L43 38L21 29L31 51L64 42Z',cap)+
   path('M31 37L45 43L39 44Z',gold,.7))+path('M64 12L73 31L64 45L55 31Z','#982925');
};
export function mask(id,side=false){
 const [title,skin,shadow,hair,eye,hat]=types[id];
 const calm=id===2||id===3;
 const bear=id===5||id===4;
 const fringe=mirror(path('M33 61Q20 45 16 61Q15 78 35 84L38 61Z',skin)+
   path('M28 70Q18 54 21 67Q24 74 29 74',shadow,.8)+circle(24,78,4.3,gold,1.2))+
   path('M64 26Q101 23 100 54L96 85L79 103L64 110L49 103L32 85L28 54Q27 23 64 26Z',skin,2.2)+
   path('M91 43Q105 65 85 81L68 98L57 106L76 104L95 87L100 49Z',shadow,0)+
   path('M36 54Q39 36 56 38L46 44L40 59Z',ivory,0);
 const pattern=mirror(
   path(calm?'M41 71Q35 73 34 80L41 85Q49 80 52 77Z':'M28 54L37 62L41 71L53 74L44 84L33 79L28 72Z',shadow,1)+
   path(calm?'M38 79Q44 76 49 77':'M31 65L35 74L43 78', 'none',1.5,gold)+
   (calm?'':path('M31 50C43 45 50 65 60 56L54 67L32 61L38 54Z',hair,1.5))+
   (calm?path('M35 57Q39 52 49 54L59 59C53 49 38 45 35 57Z',hair,1.12):path('M31 42L46 49L38 39Q53 42 60 60Q51 54 46 56Q36 53 31 42Z',id===0?'#a33520':ink,1.1))+
   path(calm?'M37 65Q44 57 55 65L50 68L42 68Z':'M33 58Q46 60 56 65Q40 77 33 58Z',ivory,1.2)+
   circle(45,64,calm?3.5:5,eye,1.1)+circle(46.6,62.8,1.2,ivory,0)+
   (id===0?path('M32 54Q41 51 54 62Q45 56 36 59Z','#3c5697',0):''));
 const nose=path('M64 54L55 70Q47 81 60 78L64 81L69 78Q83 81 73 69L70 57L67 65Z',shadow,1.45)+
   path('M61 57L55 74L61 72L66 74L68 73L65 64Z',skin,0)+path('M62 61L59 70M58 75L62 75','none',1.9,ivory);
 const mouth=path(calm?'M47 87Q64 99 81 87Q73 103 64 102Q53 100 47 87Z':'M42 94Q64 77 86 94L75 103L54 103Z',ink,1)+
   path(calm?'M53 91Q64 94 76 91L67 95Z':'M49 91Q63 83 79 91L77 94L50 94Z',ivory,.6)+
   path('M56 99Q63 95 72 99L65 102Z','#cf422d',.7)+
   (bear?mirror(path('M40 82L56 94L49 99Z',ivory)):'');
 const beard=bear?mirror(path('M38 82L39 103L45 101L49 112L64 120L64 105L51 100Z',hair,1.5))+
   path('M64 100L74 105L64 122L54 105Z',gold,1):mirror(
   path(id===2?'M49 99L54 117L57 111L64 126L64 102Z':id===3?'M39 90Q43 120 64 129L64 102L53 98L47 86Z':
     'M31 76Q26 94 32 109L36 103L45 121L48 108L64 129L64 100L50 98L40 81Z',hair,1.55)+
   path(calm?'M52 100L60 115':'M38 95Q39 102 44 108M50 102L59 117','none',1.1,id===3?'#968262':'#d89a64')+
   path('M64 83C55 78 48 88 37 85L30 78C32 94 46 96 53 89L64 85Z',hair,1.25));
 const face=side?path('M64 26Q101 23 100 54L96 85L79 103L64 110L49 103L32 85L28 54Q27 23 64 26Z','#8c5d3a',2.2)+
   mirror(path('M59 36L44 35Q27 52 40 83L59 97Z','#6b422c',1.1,'#c39259')+path('M36 60L56 64L45 69Z',ink))+
   path('M64 40L64 95','none',2,'#bc8055')+circle(64,50,2,gold):
   fringe+pattern+nose+mouth+beard+crown(id,hat);
 return `<svg viewBox="0 0 128 133" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${face}</svg>`;
}

