// Three stops in chapter 40. They belong to the early siege in 射雕, not the later one in 神雕.
const T='射雕英雄传（四）.md';
const chapter='《射雕英雄传》第四十回 华山论剑';
const city=(d)=>({at:'xiang',source:chapter,inside:false,...d});
export const activities=[
 city({key:'xy-city',district:'市街',landmark:'shop',room:'#room-0',inside:true,title:'襄阳市集',label:'一两黄金',
   detail:'市集上买卖照常。当年郭靖连客店都顾不上找，先急着去见一个人。',
   clue:'弦高犒师',refs:[[T,3111,3119,['商市繁盛','吕文德','一两黄金','半月','金兵','蒙古兵']],
           [T,3123,3129,['两日','弦高犒师','十二头牛','金珠','官服','小红马']],
           [T,3131,3135,['北门','驻兵不进','先锋大将']]]}),
 city({key:'xy-door',requires:'xy-city',district:'城门',landmark:'gate',title:'襄阳北门',label:'两山号炮',
   detail:'那晚北门外哭声震天。逃难的人到了，守城的箭头却齐齐转向了城下。',
   clue:'两山的伏兵',refs:[[T,3139,3149,['难民','北门大开','甲胄','假传圣旨']],
       [T,3151,3157,['六七千','东边','西山','号炮','厮杀','四门大开']],
       [T,3159,3169,['吊桥','拖雷','安答','呐喊','空城计']]]}),
 city({key:'xy-camp',requires:'xy-door',district:'城外',landmark:'camp',title:'北郊大帐',label:'帐前一骑',
   detail:'两山号炮响过的那天，郭靖和黄蓉为何又乘小红马往北去了？',
   clue:'帐前重逢',refs:[[T,3169,3177,['刺杀','黄蓉','夜行衣','巡逻','安答']],
       [T,3179,3187,['黄衣使者','班师','赦免','匕首','相抱','同去同归']],[T,3191,3191,['退军','红马']]]})
];

