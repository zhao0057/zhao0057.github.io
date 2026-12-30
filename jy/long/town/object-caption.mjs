// Use the object actually drawn. A chapter title, internal address, speaker
// or the object found later in a conversation would give away the encounter.
const surface=Object.freeze({
    incense:'香炉',rock:'山石',boulder:'岩石',stone:'石块',inscription:'石碑',
    teapot:'茶桌',tea:'茶桌',board:'酒桌',writing:'书案',desk:'桌案',inkcase:'书案',
    qin:'琴案',kettle:'茶炉',lampDesk:'书桌',welcome:'红烛案',jadePair:'白玉瓶',bookChair:'椅上书册',strawBed:'草铺',
    plum:'树下',rice:'米桶',prayerMat:'蒲团',gate:'门前',gatehouse:'门楼',
    dock:'渡口',tree:'树下',docket:'公案',cushion:'坐垫',counter:'柜台',
    kiosk:'亭子',stool:'木凳',arch:'门前',well:'水井',oblation:'供桌',
    cart:'车厢',pine:'松树',blind:'帘子',tray:'托盘',brazier:'火盆',
    maskrack:'面具架',kitchen:'菜案',screen:'屏风',silkcase:'绸缎',
    marker:'石碑',sign:'路牌',
    bannerstand:'旗杆',pagoda:'塔下',pavilion:'亭子',platform:'高台',camp:'营帐',stall:'摊位'
});
// The interior renderer replaces this furniture while retaining the walk
// and interaction anchor. Name only what can be seen from the doorway.
const carved=Object.freeze({
    '144.1':'凳上刀','144.5':'酒席','145.4':'床帐','146.5':'书桌','146.s3.2':'椅上书册',
    '148.1':'火锅','148.s2.1':'卧榻','150.2':'点心桌','150.s1.2':'香案','152.3':'食盘','152.s1.1':'石桌','153.4':'酒席',
    '153.s1.1':'床帐','154.3':'书桌','155.6':'酒葫芦','156.3':'木椅','156.s2.1':'药盏','157.3':'锦盒'
});
export function objectCaption(q,verb){
    if(!q.stop||q.person||q.kind==='speaker'||q.house||!['查看','调查'].includes(verb))return verb;
    const noun=q.wildLabel||(q.furnitureArt&&carved[q.key])||surface[q.arch||q.kind];
    return noun?verb+noun:verb;
}

