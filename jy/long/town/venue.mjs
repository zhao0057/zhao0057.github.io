// Street and room labels refer to physical places. Keep the chapter titles
// on the stops themselves — they are also used by the reader and the layout.
const venues={
    // Northern passes, the villa and the inn
    '145.s1.1':'前厅','145.4':'东厢房','145.s1.2':'琴席','145.s2.1':'炉边','145.s2.2':'茶席',
    '145.2':'客店','145.3':'后门','147.4':'关外','147.8':'关前',
    // Jingzhou, the snowy valley and the country roads
    '146.1':'万宅','146.5':'书房','146.s3.2':'楼上','146.2':'大牢','146.s1.2':'山冈',
    '146.4':'雪谷','146.s2.1':'雪坟','146.s2.2':'山洞',
    '147.s1.1':'碾坊','147.s1.2':'天宁寺','147.3':'大厅','147.5':'青石桥',
    // Lin'an and the lake country. Shared entrances keep a single public name.
    '152.2':'提督府','152.s5.2':'提督府','152.s3.1':'上天竺','152.s4.1':'花艇',
    '152.s4.2':'湖心小舟','152.s5.1':'马宅','hz-mask':'面具铺','hz-tide':'海塘','hz-stove':'御厨',
    '148.1':'杨家','148.s2.2':'野店','148.s3.1':'野店','hz-ghost':'野店','148.s3.2':'后园',
    '148.2':'醉仙楼','154.s1.2':'土地庙',
    // Capital. An unnamed palace gate, the east wing and a private house
    // have no public sign identifying the other places visited in the story.
    '150.4':'子爵府','152.6':'礼拜寺','bj-sword':'双柳子胡同','150.2':'月洞门',
    '156.4':'乾清宫','156.s1.3':'宫门','156.s2.1':'东厢房',
    '144.5':'福府','144.s1.2':'水阁','147.7':'南院王府','150.s1.1':'康亲王府',
    '155.5':'万安寺','155.6':'宝相精舍','155.7':'宝塔','144.6':'药王庙',
    '144.s1.3':'陶然亭','150.s1.2':'大宅','156.s1.2':'石岗',
    // Xiangyang
    '153.s3.2':'里巷','155.s3.1':'客店','xy-city':'市集','153.s3.3':'吊桥',
    '155.s3.2':'南门','xy-door':'北门','xy-wall':'城头','153.s3.1':'客房',
    '153.s5.1':'绣房','153.s5.2':'天井','153.s5.3':'芍药亭','xy-stars':'大校场',
    '153.s1.2':'蒙古大营','153.s4.1':'羊太傅庙','153.s4.2':'羊太傅庙',
    '153.s4.3':'堕泪碑','xy-camp':'大帐',
    // Other towns and estates
    '151.1':'刘府','151.5':'绿竹巷','153.3':'客店','155.1':'水阁','156.2':'花亭',
    '156.3':'大厅','152.s1.1':'花园','152.s1.2':'后厅','156.s1.1':'金龙帮',
    '157.3':'萧府','157.s1.3':'后花园','148.3':'荒山','144.1':'铁厅','144.s1.1':'后园',
    '149.2':'小丘','149.3':'石洞','149.4':'茅屋','149.s1.1':'草场','149.s2.1':'帐前',
    '151.6':'山涧','154.3':'卧房','154.4':'总舵'
};

// A room may be reached from a named street or gate.
const rooms={
    'bj-sword':'宅院','150.2':'小屋','150.s1.1':'石屋','151.5':'竹舍',
    '153.s1.2':'大帐','157.3':'寿堂'
};

export function venueName(q){
    if(q.role==='scenery'||q.kind==='speaker'&&q.stop?.speaker===q.name)return q.name;
    if(q.indoor&&rooms[q.key])return rooms[q.key];
    return venues[q.key]||q.name;
}

export function roomName(door){
    return rooms[door.key]||venueName(door)||door.roomName||'内厅';
}

// The generic gate and tower painters used to pass through the stop's
// entire title. Only these named entrances carry an inscription.
const plaques={
    '147.4':'雁门关','152.3':'六和塔','152.s3.2':'巡抚衙门','153.s3.3':'北门','155.s3.2':'南门'
};

export function plaqueName(q,requested){
    if(q.role==='scenery')return requested;
    if(q.key==='xy-city')return '';
    if(q.stop&&requested===q.name&&['gate','gatehouse','pagoda','arch'].includes(q.arch||q.kind))
        return plaques[q.key]||'';
    return requested;
}
