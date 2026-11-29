(function (global) {
"use strict";

const PATH_COUNTER_RULES={
"Viêm Đạo":      {counters:["Băng Đạo","Mộc Đạo","Kim Đạo"],      reason:"Lửa thiêu tan băng giá, đốt rụi thảo mộc và nung chảy kim thiết"},
"Thủy Đạo":      {counters:["Viêm Đạo","Thổ Đạo"],                 reason:"Thủy khắc Hỏa, dòng nước cuốn trôi đất đá"},
"Băng Đạo":      {counters:["Thủy Đạo","Mộc Đạo","Phong Đạo"],     reason:"Hàn băng đóng cứng dòng nước, làm tê cóng thảo mộc và ngưng đọng cuồng phong"},
"Mộc Đạo":       {counters:["Thổ Đạo","Thủy Đạo"],                 reason:"Rễ cây xuyên phá đất đá và hút cạn nguồn nước"},
"Thổ Đạo":       {counters:["Lôi Đạo","Độc Đạo","Viêm Đạo"],       reason:"Đất dày dẫn tiêu lôi điện, chôn vùi độc khí và dập tắt ngọn lửa"},
"Kim Đạo":       {counters:["Mộc Đạo","Phong Đạo"],                reason:"Kim thiết sắc bén chặt đứt cây cối và chém tan luồng gió"},
"Kiếm Đạo":      {counters:["Kim Đạo","Lực Đạo","Nô Đạo"],         reason:"Kiếm khí vô song chém gãy binh giáp, phá tan man lực và trảm thủ bầy thú"},
"Phong Đạo":     {counters:["Mộc Đạo","Độc Đạo","Âm Đạo"],         reason:"Cuồng phong quét sạch chướng độc, bẻ gãy cành cây và xé tan sóng âm"},
"Lôi Đạo":       {counters:["Thủy Đạo","Kim Đạo","Hồn Đạo"],       reason:"Thiên lôi dẫn điện qua nước và kim loại, chấn tan âm hồn"},
"Quang Đạo":     {counters:["Ám Đạo","Hồn Đạo","Huyết Đạo"],       reason:"Thái dương quang minh xua tan bóng tối, tịnh hóa tà hồn và huyết khí"},
"Ám Đạo":        {counters:["Quang Đạo","Trí Đạo","Kiếm Đạo"],     reason:"U ám nuốt chửng ánh sáng, che mờ suy tính và ẩn giấu thân hình trước kiếm quang"},
"Hồn Đạo":       {counters:["Lực Đạo","Nô Đạo","Thổ Đạo"],         reason:"Công kích thẳng vào hồn phách, bỏ qua nhục thân hộ giáp"},
"Huyết Đạo":     {counters:["Mộc Đạo","Lực Đạo","Nô Đạo"],         reason:"Huyết độc ăn mòn sinh cơ thảo mộc, hút cạn tinh huyết man thú"},
"Độc Đạo":       {counters:["Huyết Đạo","Lực Đạo","Mộc Đạo"],       reason:"Kịch độc làm ô uế huyết mạch, tê liệt thể phách và héo úa cổ mộc"},
"Lực Đạo":       {counters:["Thổ Đạo","Kim Đạo","Kiếm Đạo"],       reason:"Nhất lực giáng thập hội — lấy sức mạnh tuyệt đối đập nát thạch giáp và kiếm trận"},
"Nô Đạo":        {counters:["Trí Đạo","Phong Đạo"],                reason:"Thú triều vô tận áp đảo mọi mưu kế đơn lẻ và bao vây thân pháp"},
"Trí Đạo":       {counters:["Nô Đạo","Âm Đạo","Huyết Đạo"],        reason:"Mưu trí nhìn thấu quỹ đạo bầy thú, hóa giải âm luật và khắc chế cuồng huyết"},
"Âm Đạo":        {counters:["Hồn Đạo","Trí Đạo"],                  reason:"Đạo âm chấn động tâm thần, làm rối loạn niệm đầu và hồn phách"},
"Thời Gian Đạo": {counters:["Không Gian Đạo","Vận Đạo","Luyện Đạo"],reason:"Trường hà quang âm cuốn trôi không gian, xoay chuyển khí vận và thúc ép luyện hóa"},
"Không Gian Đạo":{counters:["Thời Gian Đạo","Lực Đạo","Nô Đạo"],   reason:"Thuấn di xuyên không thoát khỏi trói buộc thời gian, vòng vây thú triều và trọng kích"},
"Vận Đạo":       {counters:["Ám Đạo","Độc Đạo","Luyện Đạo"],       reason:"Khí vận hộ thân hóa giải ám toán, độc kiếp và biến nguy thành an"},
"Luyện Đạo":     {counters:["Kim Đạo","Thổ Đạo","Vận Đạo"],        reason:"Luyện hóa vạn vật quy nguyên, biến tinh khoáng và khí vận thành cổ tài"}
};

const ALL_21_PATHS=Object.keys(PATH_COUNTER_RULES);

const COUNTERED_BY_MAP={};
for (const p of ALL_21_PATHS) COUNTERED_BY_MAP[p]=[];
for (const [attackerP,rule] of Object.entries(PATH_COUNTER_RULES)) {
for (const defP of rule.counters) {
if (!COUNTERED_BY_MAP[defP]) COUNTERED_BY_MAP[defP]=[];
if (!COUNTERED_BY_MAP[defP].includes(attackerP)) COUNTERED_BY_MAP[defP].push(attackerP);
}
}

function getCounterInfoForPath(pathName) {
const rule=PATH_COUNTER_RULES[pathName]||{counters:[],reason:""};
return {
path:pathName,
counters:rule.counters,
counteredBy:COUNTERED_BY_MAP[pathName]||[],
reason:rule.reason
};
}

function resolveTargetDaoPath(target) {
if (!target) return "Lực Đạo";
if (target.daoPath&&PATH_COUNTER_RULES[target.daoPath]) return target.daoPath;

const blob=[
target.attackGuName||"",
target.killerMoveName||"",
Array.isArray(target.guLoadout)?target.guLoadout.join(" ") :"",
target.name||"",
target.typeId||""
].join(" ").toLowerCase();

let resolved="Lực Đạo";
if (blob.includes("mệnh ca")||blob.includes("ngọc thanh")||blob.includes("âm")||blob.includes("phượng cửu ca")) resolved="Âm Đạo";
else if (blob.includes("băng")||blob.includes("tuyết")||blob.includes("hàn")||blob.includes("bạch ngưng băng")) resolved="Băng Đạo";
else if (blob.includes("viêm")||blob.includes("hỏa")||blob.includes("lửa")||blob.includes("xích long")||blob.includes("hồng liên")) resolved="Viêm Đạo";
else if (blob.includes("thủy")||blob.includes("hải")||blob.includes("sóng")||blob.includes("nghịch lưu")||blob.includes("giao")) resolved="Thủy Đạo";
else if (blob.includes("lôi")||blob.includes("điện")||blob.includes("sét")) resolved="Lôi Đạo";
else if (blob.includes("kiếm")||blob.includes("trảm")||blob.includes("phi kiếm")) resolved="Kiếm Đạo";
else if (blob.includes("hồn")||blob.includes("u hồn")||blob.includes("quỷ")||blob.includes("thi vương")||blob.includes("đãng hồn")) resolved="Hồn Đạo";
else if (blob.includes("huyết")||blob.includes("máu")) resolved="Huyết Đạo";
else if (blob.includes("độc")||blob.includes("hạt")||blob.includes("mãng")||blob.includes("rắn")) resolved="Độc Đạo";
else if (blob.includes("mộc")||blob.includes("thảo")||blob.includes("hoa")||blob.includes("bảo liên")||blob.includes("trúc")) resolved="Mộc Đạo";
else if (blob.includes("phong")||blob.includes("gió")||blob.includes("ưng")||blob.includes("đại bàng")) resolved="Phong Đạo";
else if (blob.includes("thổ")||blob.includes("thạch")||blob.includes("sơn")||blob.includes("đá")||blob.includes("cự tượng")) resolved="Thổ Đạo";
else if (blob.includes("kim")||blob.includes("thiết")||blob.includes("cốt")||blob.includes("giáp")||blob.includes("hoàng kim")) resolved="Kim Đạo";
else if (blob.includes("quang")||blob.includes("nhật")||blob.includes("thái dương")) resolved="Quang Đạo";
else if (blob.includes("ám")||blob.includes("ảnh")||blob.includes("bóng tối")) resolved="Ám Đạo";
else if (blob.includes("trí")||blob.includes("tinh tú")||blob.includes("kỳ hồn")||blob.includes("niệm")) resolved="Trí Đạo";
else if (blob.includes("quang âm")||blob.includes("thời gian")||blob.includes("xuân thu")) resolved="Thời Gian Đạo";
else if (blob.includes("không gian")||blob.includes("định tiên du")||blob.includes("hư không")) resolved="Không Gian Đạo";
else if (blob.includes("vận")||blob.includes("cự dương")||blob.includes("khí vận")) resolved="Vận Đạo";
else if (blob.includes("nô")||blob.includes("lang")||blob.includes("thú vương")||blob.includes("bầy")) resolved="Nô Đạo";

target.daoPath=resolved;
return resolved;
}

function evaluateCounterMatchup(attackerPath,target,attackerPlayer=null) {
if (!attackerPath|| !PATH_COUNTER_RULES[attackerPath]|| !target) {
return {relation:"neutral",multiplier:1.0,attackerPath:attackerPath||"",targetPath:""};
}
const targetPath=resolveTargetDaoPath(target);
if (!targetPath||attackerPath===targetPath) {
return {relation:"neutral",multiplier:1.0,attackerPath,targetPath};
}
const rule=PATH_COUNTER_RULES[attackerPath];
if (rule&&rule.counters.includes(targetPath)) {
return {
relation:"counter",
multiplier:1.35,
attackerPath,
targetPath,
label:`💥 PHÁ KHÍ (+35% • ${attackerPath} khắc ${targetPath})`
};
}
const targetRule=PATH_COUNTER_RULES[targetPath];
if (targetRule&&targetRule.counters.includes(attackerPath)) {
const attLvl=(attackerPlayer&&attackerPlayer.pathAttainment&&attackerPlayer.pathAttainment[attackerPath])||"Phàm Cấp";
const isGrandmaster=(attLvl==="Đại Sư"||attLvl==="Tông Sư"||attLvl==="Đại Tông Sư"||attLvl==="Vô Thượng Đại Tông Sư");
if (isGrandmaster) {
return {relation:"neutral",multiplier:1.0,attackerPath,targetPath};
}
return {
relation:"countered",
multiplier:0.85,
attackerPath,
targetPath,
label:`🛡️ Nghịch Khắc (-15% • Bị ${targetPath} khắc)`
};
}
return {relation:"neutral",multiplier:1.0,attackerPath,targetPath};
}

const MASTERY_TIERS=[
{
tier:1,minExp:0,maxExp:100,name:"Sơ Nhập",color:"#b8b0a2",
dmgMult:1.00,cdMult:1.00,costMult:1.00,backlashChance:0.18,
perk:"Cơ bản — Có 18% tỷ lệ Phản Phệ khi thúc giục gấp (8% nếu đạt Đại Sư)"
},
{
tier:2,minExp:100,maxExp:300,name:"Tiểu Thành",color:"#7ef7c4",
dmgMult:1.12,cdMult:0.90,costMult:0.92,backlashChance:0.06,
perk:"+12% Uy lực • -10% Hồi chiêu • -8% Hao nguyên • Phản Phệ giảm còn 6%"
},
{
tier:3,minExp:300,maxExp:700,name:"Đại Thành",color:"#4ce6ff",
dmgMult:1.25,cdMult:0.82,costMult:0.85,backlashChance:0.0,
perk:"+25% Uy lực • -18% Hồi chiêu • 0% Phản Phệ • Mở khóa 【Liên Hoàn Dư Chấn】"
},
{
tier:4,minExp:700,maxExp:700,name:"Xuất Thần Nhập Hóa",color:"#ffd700",
dmgMult:1.42,cdMult:0.74,costMult:0.78,backlashChance:0.0,
perk:"+42% Uy lực • -26% Hồi chiêu • 0% Phản Phệ • 【Đạo Vận Nhất Thể】 (+10🧠 & +8 Chiến Ý)"
}
];

function getKillerMoveMasteryInfo(exp=0) {
const e=Math.max(0,Math.floor(Number(exp)||0));
let cur=MASTERY_TIERS[0];
for (const t of MASTERY_TIERS) {
if (e>=t.minExp) cur=t;
}
const isMax=(cur.tier===4);
const span=Math.max(1,cur.maxExp - cur.minExp);
const pct=isMax?100 :Math.min(100,Math.round(((e - cur.minExp)/span)*100));
return {
...cur,
exp:e,
nextExp:cur.maxExp,
progressPct:pct,
isMax
};
}

global.VanCoDaoMatrix={
PATH_COUNTER_RULES,
COUNTERED_BY_MAP,
ALL_21_PATHS,
MASTERY_TIERS,
getCounterInfoForPath,
resolveTargetDaoPath,
evaluateCounterMatchup,
getKillerMoveMasteryInfo
};
})(window);
