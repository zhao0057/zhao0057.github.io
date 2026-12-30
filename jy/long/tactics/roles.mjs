// Body choices are independent of combat stats, AI and the string shown in the journal.
// A numbered figure always refers to the supplied cast. A costume plan has no portrait.
function opponent(g,u){
    const i=u.key-10,group=g.foe,name=u.name;
    if(u.face!=null&&u.face>0)return {id:u.face};
    // These labels conceal a name or cover a group. Preserve the original HUD wording.
    if(group==='被囚的高手'&&g.title==='湖底较剑')return {id:26}; // 151.s2.1, 任我行
    if(group==='雪山派三剑'&&g.title==='三剑刺青袍'&&i===0)return {id:43}; // 154.5, 白万剑
    if(group==='少林僧众'&&i===0)return {id:96};
    // The monk's standing illustration carries a staff. His actual combat sheet holds a sword.
    if(group==='持剑番僧'&&i===0)return {id:91,ready:true};

    const variant=[...name].reduce((a,c)=>(a*31+c.charCodeAt(0))%7,0);
    const actor=(kind,weapon='palm',flags={})=>({kind,weapon,variant:name.includes('·')?i:variant,...flags});
    // 152.s2.1: the four men put down their weapons when ordered to seize him.
    if(group==='清兵'&&g.title==='护住幼鹿')return actor('guard','palm');
    if(group==='蒙古骑兵'&&g.title==='土丘护阵')return actor('archer','bow');
    switch(group){
        case '商家母子':return i?actor('fighter','sabre'):actor('lady','sabre',{old:true});
        case '姜铁山夫妇':return i?actor('lady','palm',{old:true}):actor('fighter');
        case '石万嗔一伙':return i===0?actor('elder'):i===1?actor('fighter'):actor('lady','sabre',{old:true});
        case '温氏五老':return actor('elder',i===0?'staff':'palm');
        case '玄冥二老':return actor('elder',i?'palm':'staff');
        case '少林僧众':return actor('monk');
        case '持剑番僧':return actor('monk','sword',{tibet:true});
        case '聚贤庄群豪':return actor(['fighter','monk','elder','swordsman','fighter'][i]||'fighter',i===3?'sword':'palm');
        case '追来的蒙古高手':
            return [actor('fighter','fan'),actor('monk','staff',{tibet:true}),actor('elder','staff'),actor('fighter','staff')][i]||actor('fighter');
        case '黑衣拦路人':return actor('fighter','sabre');
        case '青衣汉子':return actor('fighter',i===0?'sword':i===1?'staff':'palm');
        case '围铺的刀枪好手':return actor('fighter',i===1?'staff':'sabre');
        case '太岳四侠':return actor('fighter',i%2?'staff':'sabre');
        case '周圻等人':return i===0?actor('swordsman','sword'):actor('fighter');
        case '白振与五名侍卫':return i?actor('guard','sabre'):actor('elder');
        case '赛总管等人':return i?actor('guard','sabre'):actor('fighter');
        case '蒙古射手':return actor('archer','bow');
        case '蒙古军士':case '蒙古骑兵':case '铁甲军':case '契丹武士':case '辽帝亲兵':case '西夏武士':
            return actor('armour',i%3===1?'staff':'sabre');
        case '福府武士':case '福府追骑':case '持械公人':case '逼宫锦衣卫':case '清宫侍卫':
            return actor('guard',i%3===2?'staff':'sabre');
        case '劫掠的宋兵':case '围村官兵':case '封路官兵':case '清兵':case '抢夺路费的闯军':
            return actor('soldier',i%2?'staff':'sabre');
        case '雪山派三剑':case '卜垣等人':return actor('swordsman','sword');
    }
    switch(name){
        case '袁紫衣':case '梅超风':return actor('lady');
        case '小玄子':return actor('fighter','palm',{young:true});
        case '宝树':case '方生大师':return actor('monk','palm',{old:true});
        case '血刀老祖':return actor('monk','sabre',{old:true,tibet:true});
        case '达尔巴':return actor('monk','staff',{tibet:true});
        case '霍都':case '鲜于通':return actor('fighter','fan');
        case '凤天南':return actor('elder','staff');
        case '卓天雄':return actor('elder','staff',{iron:g.title==='墨笔斗铁棒'});
        case '谢烟客':case '梁子翁':case '瓦耳拉齐':return actor('elder');
        case '尼摩星':return actor('fighter','staff');
        case '鳌拜':return actor('armour');
        case '史松':return actor('guard','staff');
        case '费彬':case '丁勉':case '陆柏':case '田归农':case '曹云奇':case '阮士中':case '汪啸风':
        case '方东白':case '闵子华':case '洞玄':return actor('swordsman','sword');
    }
    // Unlisted people use a generic costume only. Never send an absent id to drawActor
    // because the original character renderer intentionally defaults to the protagonist.
    if(/射手|弓兵|弓箭手/.test(name))return actor('archer','bow');
    if(/士兵|军士|官兵|兵丁|军卒/.test(name))return actor('soldier','sabre');
    if(/官差|衙役|护卫|侍卫/.test(name))return actor('guard','sabre');
    if(/剑客|剑手/.test(name))return actor('swordsman','sword');
    if(/僧人|和尚|喇嘛/.test(name))return actor('monk');
    if(/女侠|夫人|姑娘|师太|公主|郡主/.test(name))return actor('lady');
    return actor('fighter');
}
export function castPlan(g){
    const plan=new Map();
    for(const u of g.units){
        if(u.team===0)continue;
        plan.set(u.key,u.team===1?{id:u.face}:opponent(g,u));
    }
    return plan;
}
