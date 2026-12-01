(function (global) {
"use strict";

const ROLE_DEFINITIONS=[
{
id:"flight",
icon:"🪽",
name:"Cổ Bay (Phi Hành)",
shortLabel:"Bay",
color:"#7ef7f0",
strictOnly:true,
desc:"Gán Cổ hỗ trợ bay (Bạch Vũ Dực, Ngự Vân, Ngự Kiếm, Lôi Dực, Chu Tước Phượng Dực, Cân Đẩu Vân, Định Tiên Du...) để bay ở Ngũ Vực & Phúc Địa/Động Thiên với hiệu ứng riêng + tăng né tốc độ chiến đấu.",
matchFn:(gu,G)=>Boolean(G&&typeof G.getGuFlightSpec==="function"&&G.getGuFlightSpec(gu)),
computeBonus:(gu,G,isIdeal)=>{
if (!isIdeal) return null;
const mult=(G&&typeof G.computeGuFlightMult==="function")?G.computeGuFlightMult(gu) :3.0;
const r=Math.max(1,Math.min(9,Number(gu.rank)||1));
const combatSpdPct=Number((0.03 + r*0.01).toFixed(3));
const spec=G&&typeof G.getGuFlightSpec==="function"?G.getGuFlightSpec(gu) :null;
const styleLabel=(spec&&global.VanCoFlightVfx&&global.VanCoFlightVfx.getFlightStyleLabel)?global.VanCoFlightVfx.getFlightStyleLabel(spec.style) :"Phi Hành";
return {
flightMult:mult,
spdPct:combatSpdPct,
summary:`🪽 Tốc bay x${mult} (${styleLabel}) • +${Math.round(combatSpdPct*100)}% Tốc chiến đấu`,
score:mult*100 + r*20
};
}
},
{
id:"speed",
icon:"💨",
name:"Cổ Di Chuyển Nhanh (Thân Pháp)",
shortLabel:"Di Chuyển",
color:"#4ce6ff",
strictOnly:false,
desc:"Gán Cổ Thân Pháp / Phong Đạo / Lôi Đạo / Không Gian Đạo để tăng mạnh tốc độ chạy trên mọi bản đồ & giảm hồi chiêu Lướt [G].",
matchFn:(gu)=>Boolean(gu.type==="movement"||(gu.speedBoost&&gu.speedBoost>0)||["Phong Đạo","Lôi Đạo","Không Gian Đạo"].includes(gu.path)),
computeBonus:(gu,G,isIdeal)=>{
const r=Math.max(1,Math.min(9,Number(gu.rank)||1));
const eff=isIdeal?1.0 :0.55;
const spdBoostBonus=(gu.speedBoost&&gu.speedBoost>1)?Math.min(0.12,(gu.speedBoost - 1)*0.10) :0;
const spdPct=Number(((0.10 + r*0.045 + spdBoostBonus)*eff).toFixed(3));
const dashCdRed=Number(((0.08 + r*0.03)*eff).toFixed(3));
return {
spdPct:spdPct,
explorerSpdMult:Number((1 + spdPct).toFixed(3)),
dashCdReducePct:Math.min(0.45,dashCdRed),
summary:`💨 +${Math.round(spdPct*100)}% Tốc độ di chuyển • -${Math.round(Math.min(0.45,dashCdRed)*100)}% CD Lướt [G]`,
score:spdPct*500 + dashCdRed*200 + (isIdeal?80 :0)
};
}
},
{
id:"power",
icon:"⚔️",
name:"Cổ Cường Hóa Sát Lực (Mạnh Hơn)",
shortLabel:"Mạnh Hơn",
color:"#ff6b6b",
strictOnly:false,
desc:"Gán Cổ Công Kích / Lực Đạo / Kiếm Đạo / Viêm Đạo / Huyết Đạo để tăng trực tiếp Tấn Công, Sát Thương Cổ Thuật & Tỷ Lệ Bạo Kích.",
matchFn:(gu)=>Boolean(gu.type==="offensive"||["Lực Đạo","Kiếm Đạo","Viêm Đạo","Huyết Đạo","Lôi Đạo","Ám Đạo"].includes(gu.path)),
computeBonus:(gu,G,isIdeal)=>{
const r=Math.max(1,Math.min(9,Number(gu.rank)||1));
const eff=isIdeal?1.0 :0.60;
const atkPct=Number(((0.08 + r*0.052)*eff).toFixed(3));
const skillDmgPct=Number(((0.06 + r*0.042)*eff).toFixed(3));
const critAdd=Number(((0.02 + r*0.014)*eff).toFixed(3));
return {
atkPct:atkPct,
skillDmgPct:skillDmgPct,
critAdd:critAdd,
summary:`⚔️ +${Math.round(atkPct*100)}% ATK • +${Math.round(skillDmgPct*100)}% Sát thương Chiêu • +${Math.round(critAdd*100)}% Bạo kích`,
score:atkPct*400 + skillDmgPct*350 + (gu.power||0)*0.02 + (isIdeal?80 :0)
};
}
},
{
id:"defense",
icon:"🛡️",
name:"Cổ Hộ Thể (Trâu Hơn)",
shortLabel:"Hộ Thể",
color:"#ffd700",
strictOnly:false,
desc:"Gán Cổ Phòng Ngự / Kim Đạo / Thổ Đạo / Băng Đạo / Thủy Đạo để tăng mạnh Sinh Mệnh tối đa & Phòng Thủ.",
matchFn:(gu)=>Boolean(gu.type==="defensive"||(gu.shieldAmount&&gu.shieldAmount>0)||["Kim Đạo","Thổ Đạo","Băng Đạo","Thủy Đạo"].includes(gu.path)),
computeBonus:(gu,G,isIdeal)=>{
const r=Math.max(1,Math.min(9,Number(gu.rank)||1));
const eff=isIdeal?1.0 :0.60;
const hpPct=Number(((0.09 + r*0.048)*eff).toFixed(3));
const defPct=Number(((0.10 + r*0.055)*eff).toFixed(3));
return {
hpPct:hpPct,
defPct:defPct,
summary:`🛡️ +${Math.round(hpPct*100)}% Máu Tối Đa • +${Math.round(defPct*100)}% Phòng Thủ (DEF)`,
score:hpPct*400 + defPct*350 + (isIdeal?80 :0)
};
}
},
{
id:"vitality",
icon:"💚",
name:"Cổ Dưỡng Sinh (Hồi Máu & Hút Máu)",
shortLabel:"Dưỡng Sinh",
color:"#5cc995",
strictOnly:false,
desc:"Gán Cổ Trị Liệu / Mộc Đạo / Huyết Đạo để tự động hồi Sinh Mệnh mỗi giây ngay trong chiến đấu & cộng thêm Hút Máu toàn bộ đòn đánh.",
matchFn:(gu)=>Boolean(gu.castType==="heal"||(gu.lifesteal&&gu.lifesteal>0)||["Mộc Đạo","Huyết Đạo","Thủy Đạo"].includes(gu.path)),
computeBonus:(gu,G,isIdeal)=>{
const r=Math.max(1,Math.min(9,Number(gu.rank)||1));
const eff=isIdeal?1.0 :0.55;
const hpRegenPctPerSec=Number(((0.0012 + r*0.0009)*eff).toFixed(4));
const lifestealAdd=Number(((0.01 + r*0.005)*eff).toFixed(3));
return {
hpRegenPctPerSec:hpRegenPctPerSec,
lifestealAdd:lifestealAdd,
summary:`💚 Hồi +${(hpRegenPctPerSec*100).toFixed(1)}% HP/giây • +${Math.round(lifestealAdd*100)}% Hút Máu`,
score:hpRegenPctPerSec*12000 + lifestealAdd*500 + (isIdeal?80 :0)
};
}
},
{
id:"cultivation",
icon:"☯️",
name:"Cổ Phụ Trợ Tu Luyện & Hồi Chiêu",
shortLabel:"Tu Luyện",
color:"#c278ff",
strictOnly:false,
desc:"Gán Tửu Trùng, Cổ Hỗ Trợ / Luyện Đạo / Trí Đạo / Thời Gian Đạo để tăng tốc độ Tu Luyện Khiếu Bích, hồi Chân/Tiên Nguyên & giảm Hồi Chiêu.",
matchFn:(gu)=>Boolean(gu.type==="support"||gu.id==="tuu_trung_gu"||["Luyện Đạo","Trí Đạo","Thời Gian Đạo","Vận Đạo"].includes(gu.path)),
computeBonus:(gu,G,isIdeal)=>{
const r=Math.max(1,Math.min(9,Number(gu.rank)||1));
const eff=isIdeal?1.0 :0.55;
const liquorExtra=(gu.id==="tuu_trung_gu")?0.20 :0;
const cultivateSpeedPct=Number(((0.12 + r*0.07 + liquorExtra)*eff).toFixed(3));
const essenceRegenPct=Number(((0.12 + r*0.06)*eff).toFixed(3));
const cdReducePct=Number(Math.min(0.26,(0.04 + r*0.022)*eff).toFixed(3));
return {
cultivateSpeedPct:cultivateSpeedPct,
essenceRegenPct:essenceRegenPct,
cdReducePct:cdReducePct,
summary:`☯️ +${Math.round(cultivateSpeedPct*100)}% Tốc Tu Luyện • +${Math.round(essenceRegenPct*100)}% Hồi Nguyên • -${Math.round(cdReducePct*100)}% Hồi Chiêu`,
score:cultivateSpeedPct*300 + cdReducePct*600 + (isIdeal?80 :0)
};
}
},
{
id:"recon",
icon:"👁️",
name:"Cổ Trinh Sát & Khí Vận (Săn Bảo)",
shortLabel:"Trinh Sát",
color:"#f7c948",
strictOnly:false,
desc:"Gán Cổ Trinh Sát / Quang Đạo / Âm Đạo / Vận Đạo / Trí Đạo để mở rộng tầm nhìn, tăng Bạo Kích & tăng Nguyên Thạch thưởng khi chinh phạt.",
matchFn:(gu)=>Boolean(gu.id==="trinh_sat_gu"||gu.id==="thien_ly_nhan_gu"||["Vận Đạo","Quang Đạo","Âm Đạo","Trí Đạo","Hồn Đạo"].includes(gu.path)),
computeBonus:(gu,G,isIdeal)=>{
const r=Math.max(1,Math.min(9,Number(gu.rank)||1));
const eff=isIdeal?1.0 :0.55;
const visionAdd=Math.round((35 + r*24)*eff);
const critAdd=Number(((0.02 + r*0.013)*eff).toFixed(3));
const stoneDropPct=Number(((0.08 + r*0.042)*eff).toFixed(3));
return {
visionAdd:visionAdd,
critAdd:critAdd,
stoneDropPct:stoneDropPct,
summary:`👁️ +${visionAdd} Tầm nhìn • +${Math.round(critAdd*100)}% Bạo kích • +${Math.round(stoneDropPct*100)}% Nguyên Thạch rơi`,
score:stoneDropPct*500 + critAdd*500 + (isIdeal?80 :0)
};
}
},
{
id:"efficiency",
icon:"💎",
name:"Cổ Tiết Kiệm Nguyên & Trợ Thú",
shortLabel:"Tiết Kiệm",
color:"#7ef7c4",
strictOnly:false,
desc:"Gán Cổ Nô Đạo / Luyện Đạo / Thời Gian Đạo để giảm tiêu hao Chân/Tiên Nguyên khi tung chiêu & cường hóa toàn đội Thú Triều.",
matchFn:(gu)=>Boolean(["Nô Đạo","Luyện Đạo","Thời Gian Đạo","Vận Đạo"].includes(gu.path)||gu.type==="support"),
computeBonus:(gu,G,isIdeal)=>{
const r=Math.max(1,Math.min(9,Number(gu.rank)||1));
const eff=isIdeal?1.0 :0.55;
const essenceCostReducePct=Number(Math.min(0.35,(0.06 + r*0.029)*eff).toFixed(3));
const beastPowerPct=Number(((0.12 + r*0.055)*eff).toFixed(3));
return {
essenceCostReducePct:essenceCostReducePct,
beastPowerPct:beastPowerPct,
summary:`💎 -${Math.round(essenceCostReducePct*100)}% Tiêu hao Nguyên • +${Math.round(beastPowerPct*100)}% Sức mạnh Thú Triều`,
score:essenceCostReducePct*600 + beastPowerPct*250 + (isIdeal?80 :0)
};
}
}
];

function createEmptyRoleSlots() {
const out={};
for (const def of ROLE_DEFINITIONS) out[def.id]=null;
return out;
}

class GuRoleSystem {
constructor(guSystem) {
this.guSystem=guSystem;
}

static getDefinitions() {
return ROLE_DEFINITIONS;
}

static getRoleDef(roleId) {
return ROLE_DEFINITIONS.find(d=>d.id===roleId)||null;
}

static createEmptyRoleSlots() {
return createEmptyRoleSlots();
}

_ensureSlots() {
if (!this.guSystem.roleSlots||typeof this.guSystem.roleSlots!=="object") {
this.guSystem.roleSlots=createEmptyRoleSlots();
}
for (const def of ROLE_DEFINITIONS) {
if (!(def.id in this.guSystem.roleSlots)) this.guSystem.roleSlots[def.id]=null;
}
return this.guSystem.roleSlots;
}

getAssignedGu(roleId) {
const slots=this._ensureSlots();
const instId=slots[roleId];
if (!instId) return null;
const gu=this.guSystem.getGuByInstanceId(instId);
if (!gu|| !gu.isRefined) {
slots[roleId]=null;
return null;
}
return gu;
}

getRoleOfGu(instanceId) {
if (!instanceId) return null;
const slots=this._ensureSlots();
for (const def of ROLE_DEFINITIONS) {
if (slots[def.id]===instanceId) return def;
}
return null;
}

isGuFedForRole(gu) {
if (!gu|| !gu.isRefined) return false;
const G=global.GuSystem;
if (G&&typeof G.isNoFoodGu==="function"&&G.isNoFoodGu(gu)) return true;
if (gu.noFoodNeeded||gu.id==="xuan_thu_thien_gu") return true;
return gu.hunger===undefined||gu.hunger>0;
}

evaluateGuForRole(gu,roleId) {
const def=GuRoleSystem.getRoleDef(roleId);
if (!def|| !gu|| !gu.isRefined) return null;
const G=global.GuSystem;
const isIdeal=Boolean(def.matchFn(gu,G));
if (def.strictOnly&& !isIdeal) return null;
const bonus=def.computeBonus(gu,G,isIdeal);
if (!bonus) return null;
return {
roleDef:def,
isIdeal:isIdeal,
isFed:this.isGuFedForRole(gu),
bonus:bonus
};
}

assignGuToRole(roleId,instanceId,player=null) {
const def=GuRoleSystem.getRoleDef(roleId);
if (!def) return {success:false,message:"Vị trí gán Cổ không tồn tại."};
const gu=this.guSystem.getGuByInstanceId(instanceId);
if (!gu) return {success:false,message:"Không tìm thấy Cổ Trùng này."};
if (!gu.isRefined) return {success:false,message:`[${gu.name}] chưa luyện hóa, không thể phân công!`};

const G=global.GuSystem;
const evalRes=this.evaluateGuForRole(gu,roleId);
if (!evalRes) {
return {success:false,message:`[${G?G.formatGuNameWithRank(gu) :gu.name}] không thể gán vào ô 【${def.name}】!`};
}

const slots=this._ensureSlots();
// Remove from any other role slot so 1 Gu instance cannot double-stack across roles
for (const d of ROLE_DEFINITIONS) {
if (slots[d.id]===gu.instanceId&&d.id!==roleId) slots[d.id]=null;
}
slots[roleId]=gu.instanceId;
if (roleId==="flight") {
this.guSystem.preferredFlightGuInstanceId=gu.instanceId;
}
const plRef=player||(global.vanCoTienDoGame&&global.vanCoTienDoGame.player);
if (plRef&&typeof plRef.recalculateStats==="function") plRef.recalculateStats();
const gName=G?G.formatGuNameWithRank(gu) :gu.name;
return {
success:true,
message:`${def.icon} Đã gán 【${gName}】 vào ô 【${def.name}】 (${evalRes.bonus.summary})!`
};
}

unassignRole(roleId,player=null) {
const def=GuRoleSystem.getRoleDef(roleId);
if (!def) return {success:false,message:"Vị trí gán Cổ không tồn tại."};
const slots=this._ensureSlots();
if (!slots[roleId]) return {success:false,message:`Ô 【${def.name}】 đang trống.`};
slots[roleId]=null;
if (roleId==="flight") {
this.guSystem.preferredFlightGuInstanceId=null;
}
const plRef=player||(global.vanCoTienDoGame&&global.vanCoTienDoGame.player);
if (plRef&&typeof plRef.recalculateStats==="function") plRef.recalculateStats();
return {success:true,message:`Đã gỡ Cổ khỏi ô 【${def.name}】.`};
}

onGuRemoved(instanceId) {
const slots=this._ensureSlots();
for (const def of ROLE_DEFINITIONS) {
if (slots[def.id]===instanceId) {
slots[def.id]=null;
if (def.id==="flight"&&this.guSystem.preferredFlightGuInstanceId===instanceId) {
this.guSystem.preferredFlightGuInstanceId=null;
}
}
}
}

getEligibleCandidatesForRole(roleId) {
const def=GuRoleSystem.getRoleDef(roleId);
if (!def) return [];
const slots=this._ensureSlots();
const out=[];
for (const gu of (this.guSystem.ownedGuList||[])) {
if (!gu|| !gu.isRefined) continue;
this.guSystem._syncGuInstanceStats(gu);
const ev=this.evaluateGuForRole(gu,roleId);
if (!ev) continue;
const curRole=this.getRoleOfGu(gu.instanceId);
out.push({
gu:gu,
isIdeal:ev.isIdeal,
isFed:ev.isFed,
bonus:ev.bonus,
isAssignedHere:slots[roleId]===gu.instanceId,
assignedOtherRole:(curRole&&curRole.id!==roleId)?curRole :null
});
}
out.sort((a,b)=>{
if (a.isAssignedHere!==b.isAssignedHere) return a.isAssignedHere? -1 :1;
if (a.isIdeal!==b.isIdeal) return a.isIdeal? -1 :1;
if (a.isFed!==b.isFed) return a.isFed? -1 :1;
return (b.bonus.score||0) - (a.bonus.score||0)||(b.gu.rank - a.gu.rank);
});
return out;
}

autoAssignBestRoles(player=null) {
const slots=this._ensureSlots();
const usedIds=new Set();
let assignedCount=0;
// Prioritize strict/specialized roles first (flight -> speed -> power -> defense -> vitality -> cultivation -> recon -> efficiency)
for (const def of ROLE_DEFINITIONS) {
slots[def.id]=null;
}
for (const def of ROLE_DEFINITIONS) {
const cands=this.getEligibleCandidatesForRole(def.id).filter(c=> !usedIds.has(c.gu.instanceId)&&c.isFed);
const pick=cands.find(c=>c.isIdeal)||cands[0];
if (pick) {
slots[def.id]=pick.gu.instanceId;
usedIds.add(pick.gu.instanceId);
assignedCount +=1;
if (def.id==="flight") this.guSystem.preferredFlightGuInstanceId=pick.gu.instanceId;
} else if (def.id==="flight") {
this.guSystem.preferredFlightGuInstanceId=null;
}
}
const plRef=player||(global.vanCoTienDoGame&&global.vanCoTienDoGame.player);
if (plRef&&typeof plRef.recalculateStats==="function") plRef.recalculateStats();
if (assignedCount===0) {
return {success:false,message:"Chưa có Cổ Trùng nào đã luyện hóa và đủ no để tự động phân công!"};
}
return {
success:true,
assignedCount:assignedCount,
message:`⚡ Đã tự động phân công tối ưu ${assignedCount}/${ROLE_DEFINITIONS.length} ô Cổ Chuyên Dụng!`
};
}

clearAllRoles(player=null) {
const slots=this._ensureSlots();
for (const def of ROLE_DEFINITIONS) slots[def.id]=null;
this.guSystem.preferredFlightGuInstanceId=null;
const plRef=player||(global.vanCoTienDoGame&&global.vanCoTienDoGame.player);
if (plRef&&typeof plRef.recalculateStats==="function") plRef.recalculateStats();
return {success:true,message:"🧹 Đã gỡ toàn bộ Cổ Trùng khỏi các ô phân công chuyên dụng."};
}

getBonuses() {
const slots=this._ensureSlots();
const tot={
atkPct:0,
skillDmgPct:0,
hpPct:0,
defPct:0,
spdPct:0,
explorerSpdMult:1.0,
dashCdReducePct:0,
critAdd:0,
lifestealAdd:0,
hpRegenPctPerSec:0,
cdReducePct:0,
essenceCostReducePct:0,
cultivateSpeedPct:0,
essenceRegenPct:0,
visionAdd:0,
stoneDropPct:0,
beastPowerPct:0,
flightGu:null,
flightMult:1.0,
activeCount:0,
starvingCount:0
};
for (const def of ROLE_DEFINITIONS) {
const gu=this.getAssignedGu(def.id);
if (!gu) continue;
if (!this.isGuFedForRole(gu)) {
tot.starvingCount +=1;
continue;
}
const ev=this.evaluateGuForRole(gu,def.id);
if (!ev|| !ev.bonus) continue;
const b=ev.bonus;
tot.activeCount +=1;
if (def.id==="flight") {
tot.flightGu=gu;
tot.flightMult=b.flightMult||1.0;
}
if (b.atkPct) tot.atkPct +=b.atkPct;
if (b.skillDmgPct) tot.skillDmgPct +=b.skillDmgPct;
if (b.hpPct) tot.hpPct +=b.hpPct;
if (b.defPct) tot.defPct +=b.defPct;
if (b.spdPct) tot.spdPct +=b.spdPct;
if (b.explorerSpdMult&&b.explorerSpdMult>1) tot.explorerSpdMult=Number((tot.explorerSpdMult*b.explorerSpdMult).toFixed(3));
if (b.dashCdReducePct) tot.dashCdReducePct=Math.min(0.45,tot.dashCdReducePct + b.dashCdReducePct);
if (b.critAdd) tot.critAdd=Math.min(0.32,tot.critAdd + b.critAdd);
if (b.lifestealAdd) tot.lifestealAdd=Math.min(0.08,tot.lifestealAdd + b.lifestealAdd);
if (b.hpRegenPctPerSec) tot.hpRegenPctPerSec +=b.hpRegenPctPerSec;
if (b.cdReducePct) tot.cdReducePct=Math.min(0.30,tot.cdReducePct + b.cdReducePct);
if (b.essenceCostReducePct) tot.essenceCostReducePct=Math.min(0.40,tot.essenceCostReducePct + b.essenceCostReducePct);
if (b.cultivateSpeedPct) tot.cultivateSpeedPct +=b.cultivateSpeedPct;
if (b.essenceRegenPct) tot.essenceRegenPct +=b.essenceRegenPct;
if (b.visionAdd) tot.visionAdd +=b.visionAdd;
if (b.stoneDropPct) tot.stoneDropPct +=b.stoneDropPct;
if (b.beastPowerPct) tot.beastPowerPct +=b.beastPowerPct;
}
return tot;
}
}

global.GuRoleSystem=GuRoleSystem;
})(window);
