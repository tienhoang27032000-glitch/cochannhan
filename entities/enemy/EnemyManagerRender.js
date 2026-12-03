(function (global) {
"use strict";
const EnemyManager=global.EnemyManager;
const {VENERABLE_MAX_SINGLE_HIT_DAMAGE,VENERABLE_MAX_KILLER_MOVE_DAMAGE,VENERABLE_MAX_REFLECT_DAMAGE,BEAST_TEMPLATES,INITIAL_FACTIONS,INITIAL_NPCS}=EnemyManager._INTERNAL;
Object.assign(EnemyManager.prototype,{
getNearestInteractableNpc(x,y,maxDist=56) {
let best=null;
let bestDist=maxDist;
for (const npc of this.npcs) {
if (npc.isDead||npc.isHostile) continue;
const d=Math.hypot(npc.x - x,npc.y - y);
if (d<=bestDist) {
bestDist=d;
best=npc;
}
}
return best;
},
buyFromNpc(npc,itemIdx,player,guSystem) {
if (!npc|| !Array.isArray(npc.shopInventory)|| !npc.shopInventory[itemIdx]) {
return {success:false,message:"Mặt hàng không tồn tại."};
}
const entry=npc.shopInventory[itemIdx];
if (entry.stock<=0) {
return {success:false,message:`${entry.name} đã bán hết! Hãy chờ thương nhân nhập đợt hàng mới.`};
}
const discount=player?(player.tradeDiscount||0) :0;
const finalPrice=Math.max(1,Math.round(entry.price*(1 - discount)));
if (player.primevalStones<finalPrice) {
return {
success:false,
message:`Không đủ Nguyên Thạch! Cần 💎 ${finalPrice} Nguyên Thạch để mua ${entry.name}.`
};
}
player.primevalStones -=finalPrice;
npc.primevalStones +=finalPrice;
entry.stock -=1;
if (entry.guId&&guSystem) {
const newGu=guSystem.addGuToStorage(entry.guId,{
rank:entry.guRank||1,
isRefined:false,
refinementProgress:0,
isVital:false
});
if (!newGu) {
return {success:false,message:"Tiên Cổ là duy nhất! Ngươi đã sở hữu con Tiên Cổ này rồi."};
}
const fullGuName=global.GuSystem.formatGuNameWithRank
?global.GuSystem.formatGuNameWithRank(newGu)
:newGu.name;
return {
success:true,
message:`Giao dịch thành công! Đã mua [${fullGuName}] (Chưa luyện hóa) với giá 💎 ${finalPrice}. Hãy dùng Nguyên Thạch & Tinh Thần để Luyện Hóa tại Kho Cổ!`
};
} else if (entry.itemId) {
player.addItem(entry.itemId,1);
return {
success:true,
message:`Đã mua 1x [${entry.name}] với giá 💎 ${finalPrice} Nguyên Thạch.`
};
}
return {success:false,message:"Lỗi giao dịch."};
},
assignDynamicQuestFromNpc(npc) {
const newQuestId=`q_npc_${npc.id}_${Date.now()}`;
const isDemonic=npc.factionId==="huyet_ma_cult";
const newQuest={
id:newQuestId,
title:isDemonic
?`Ủy Thác Của ${npc.name}: Thu Thập Huyết Thực`
:`Ủy Thác Của ${npc.name}: Tuần Tra Tiễu Thú`,
category:isDemonic?"Ma Đạo" :"Chính Đạo",
type:"kill_beast",
progress:0,
target:3,
completed:false,
rewardStones:45,
rewardHumanQi:10,
rewardText:"45 Nguyên Thạch + 10 Nhân Khí",
description:`${npc.name} nhờ ngươi tiêu diệt 3 con quái thú quanh chiến trường để thu thập nguyên liệu luyện cổ.`
};
this.quests.push(newQuest);
return {
success:true,
quest:newQuest,
message:`Đã nhận nhiệm vụ mới: [${newQuest.title}]! Mở bảng Thế Lực để theo dõi.`
};
},
notifyQuestProgress(questType,amount=1) {
for (const q of this.quests) {
if (q.completed||q.type!==questType) continue;
q.progress=Math.min(q.target,q.progress + amount);
if (q.progress>=q.target) {
q.completed=true;
if (this.player) {
this.player.primevalStones +=q.rewardStones||30;
if (q.type==="harvest_node") {
this.player.addItem("moon_orchid",1);
} else if (q.type==="kill_boss") {
this.player.addItem("soul_crystal",1);
}
}
if (this.player&&this.player.aperture) {
this.player.aperture.humanQi +=q.rewardHumanQi||8;
}
if (this.ui) {
this.ui.addLog(
`🎉 Hoàn thành nhiệm vụ [${q.title}]! Nhận thưởng: ${q.rewardText}.`,
"loot"
);
}
}
}
},
getActiveQuests() {
return this.quests;
},
getFactions() {
return this.factions;
},
getLivingNpcs() {
return this.npcs.filter(n=> !n.isDead);
},
render(ctx,camera) {
if (!ctx) return;
const camX=camera?camera.x :0;
const camY=camera?camera.y :0;
const w=camera?camera.width :1280;
const h=camera?camera.height :720;
const zoom=(camera&&camera.zoom)?camera.zoom :1.0;
const isMobUI=Boolean(document.body&&document.body.classList.contains("mobile-ui"));
const _detRank=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :3;
const useCharCache=(zoom<0.95||isMobUI||_detRank<=2||this.beasts.length>3);
const compactLabels=(zoom<0.72||isMobUI);
const t=performance.now()*0.005;

// Twin-Venerable Resonance Energy Tether
const livingVenerables=this.beasts.filter(b=>Boolean(b.isVenerable)&& !b.isDead);
if (livingVenerables.length>=2) {
const v1=livingVenerables[0];
const v2=livingVenerables[1];
const x1=v1.x - camX;
const y1=v1.y - camY;
const x2=v2.x - camX;
const y2=v2.y - camY;
ctx.save();
const tGrad=ctx.createLinearGradient(x1,y1,x2,y2);
tGrad.addColorStop(0,"#4ce6ff");
tGrad.addColorStop(0.5,"#ffffff");
tGrad.addColorStop(1,"#ffd700");
ctx.strokeStyle=tGrad;
ctx.lineWidth=4 + Math.sin(t*3.5)*1.4;
ctx.globalAlpha=0.72;
ctx.beginPath();
ctx.moveTo(x1,y1);
const mx=(x1 + x2)/2 + Math.sin(t*6)*14;
const my=(y1 + y2)/2 + Math.cos(t*6)*14;
ctx.quadraticCurveTo(mx,my,x2,y2);
ctx.stroke();
ctx.restore();
}

// Boss Telegraph Danger Zones (Upgraded with Dao Rune Ring)
for (const b of this.beasts) {
if (b.isDead|| !b.telegraphState) continue;
const ts=b.telegraphState;
const tx=Math.round(ts.x - camX);
const ty=Math.round(ts.y - camY);
const chargePct=Math.max(0,Math.min(1,1 - ts.timer / ts.maxTimer));
ctx.save();
const tRad=ctx.createRadialGradient(tx,ty,4,tx,ty,ts.radius);
tRad.addColorStop(0,b.isVenerable?"rgba(255,215,0,0.28)" :"rgba(255,60,60,0.22)");
tRad.addColorStop(1,b.isVenerable?"rgba(183,92,255,0.14)" :"rgba(224,52,52,0.08)");
ctx.fillStyle=tRad;
ctx.beginPath();
ctx.arc(tx,ty,ts.radius,0,Math.PI*2);
ctx.fill();
ctx.lineWidth=b.isVenerable?3.2 :2.2;
ctx.strokeStyle=ts.color||"#ff4d4d";

ctx.stroke();

ctx.beginPath();
ctx.arc(tx,ty,ts.radius*chargePct,0,Math.PI*2);
ctx.fillStyle=b.isVenerable?"rgba(255,215,0,0.34)" :"rgba(255,90,90,0.30)";
ctx.fill();
ctx.strokeStyle="#ffffff";
ctx.lineWidth=1.2;
ctx.stroke();
ctx.font="bold 13px Georgia";
ctx.textAlign="center";
ctx.fillStyle="#000000";
ctx.fillText(`⚠️ ${ts.name}!`,tx + 1,ty - 5);
ctx.fillStyle="#ffdf6b";
ctx.fillText(`⚠️ ${ts.name}!`,tx,ty - 6);
ctx.restore();
}

// Render All Beasts & Bosses
for (const b of this.beasts) {
if (b.isDead) continue;
const sx=Math.round(b.x - camX);
const sy=Math.round(b.y - camY);
if (sx< -120||sy< -120||sx>w + 120||sy>h + 120) continue;
ctx.save();
ctx.translate(sx,sy);

// Venerable / Boss Supreme Dao Formation Array
if (b.isVenerable) {
const vCol=b.enraged?"#ff3b30" :(b.projectileColor||"#ffd700");
ctx.save();
ctx.rotate(t*(b.enraged?1.4 :0.75));
ctx.strokeStyle=vCol;
ctx.lineWidth=b.enraged?3.2 :2.2;

ctx.beginPath();
ctx.arc(0,0,b.radius + 26,0,Math.PI*2);
ctx.stroke();

ctx.restore();
ctx.save();
ctx.rotate(-t*(b.enraged?1.1 :0.55));
ctx.strokeStyle="rgba(255,255,255,0.45)";
ctx.lineWidth=1.4;
ctx.beginPath();
for (let i=0;i<8;i++) {
const a=(i*Math.PI)/4;
const rx=Math.cos(a)*(b.radius + 22);
const ry=Math.sin(a)*(b.radius + 22);
if (i===0) ctx.moveTo(rx,ry);
else ctx.lineTo(rx,ry);
}
ctx.closePath();
ctx.stroke();
ctx.restore();
const starCount=b.enraged?8 :6;
for (let orbIdx=0;orbIdx<starCount;orbIdx++) {
const orbAng=t*1.6 + (orbIdx*Math.PI*2)/starCount;
const ox=Math.cos(orbAng)*(b.radius + 26);
const oy=Math.sin(orbAng)*(b.radius + 26);
const oGrad=ctx.createRadialGradient(ox,oy,0.5,ox,oy,5.5);
oGrad.addColorStop(0,"#ffffff");
oGrad.addColorStop(0.5,vCol);
oGrad.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=oGrad;
ctx.beginPath();
ctx.arc(ox,oy,5.5,0,Math.PI*2);
ctx.fill();
}
} else if (b.isBoss&&b.isHuman) {
ctx.save();
ctx.translate(0,16);
ctx.scale(1,0.45);
ctx.rotate(t*0.7);
ctx.strokeStyle=b.enraged?"#ff3b30" :"#ffd700";
ctx.lineWidth=2.2;

ctx.beginPath();
ctx.arc(0,0,b.radius + 12,0,Math.PI*2);
ctx.stroke();
ctx.restore();
}

// Shield Barrier Dome
if (b.shieldHp&&b.shieldHp>0) {
const shCol=b.isVenerable?"#7ef7f0" :"#ffd700";
const shR=b.radius + 14 + Math.sin(t*2)*2;
ctx.fillStyle=b.isVenerable?"rgba(126,247,240,0.16)" :"rgba(255,215,0,0.12)";
ctx.beginPath();
ctx.arc(0,0,shR,0,Math.PI*2);
ctx.fill();
ctx.lineWidth=2.2;
ctx.strokeStyle=shCol;
ctx.stroke();
}

// Training Custom Monster: Render Mounted Immortal Gu House (Back Layer!)
if (b.guHouseId&&global.GuHouseRenderer&&typeof global.GuHouseRenderer.getFortressSprite==="function") {
const hSpr=global.GuHouseRenderer.getFortressSprite(b.guHouseId);
if (hSpr) {
const hHover=Math.sin(t*2.4 + (b.x||0)*0.02)*3.5;
ctx.save();
ctx.globalAlpha=0.92;
ctx.drawImage(hSpr,-76,-82 + hHover,152,152);
ctx.restore();
}
}
// Custom Uploaded Image Monster OR Human Cultivator OR Beast Art
if (b.visualType==="custom_image"&&b.customImageDataUrl&&global.TrainingSandboxSystem) {
const imgEntry=global.TrainingSandboxSystem.getOrLoadCustomImage(b.customImageDataUrl);
const drawSize=Math.max(32,Math.round((b.radius||20)*2.8*(Number(b.customImageScale)||1.25)));
const flipDir=(b.customImageFlip!==false&&this.player&&this.player.x<b.x)? -1 :1;
ctx.save();
ctx.fillStyle="rgba(0,0,0,0.36)";
ctx.beginPath();ctx.ellipse(0,drawSize*0.36,drawSize*0.34,drawSize*0.12,0,0,Math.PI*2);ctx.fill();
if (imgEntry&&imgEntry.loaded) {
const halfS=drawSize*0.5;
const cyOff=-drawSize*0.10;
ctx.save();
if (b.customImageShape==="circle") {
ctx.beginPath();ctx.arc(0,cyOff,halfS,0,Math.PI*2);ctx.clip();
} else if (b.customImageShape==="rounded") {
const rx=-halfS;const ry=cyOff - halfS;const cr=Math.min(14,drawSize*0.2);
ctx.beginPath();
ctx.moveTo(rx + cr,ry);ctx.lineTo(rx + drawSize - cr,ry);ctx.quadraticCurveTo(rx + drawSize,ry,rx + drawSize,ry + cr);
ctx.lineTo(rx + drawSize,ry + drawSize - cr);ctx.quadraticCurveTo(rx + drawSize,ry + drawSize,rx + drawSize - cr,ry + drawSize);
ctx.lineTo(rx + cr,ry + drawSize);ctx.quadraticCurveTo(rx,ry + drawSize,rx,ry + drawSize - cr);
ctx.lineTo(rx,ry + cr);ctx.quadraticCurveTo(rx,ry,rx + cr,ry);ctx.closePath();ctx.clip();
}
ctx.scale(flipDir,1);
ctx.drawImage(imgEntry.img,-halfS,cyOff - halfS,drawSize,drawSize);
ctx.restore();
if (b.customImageShape==="circle") {
ctx.strokeStyle=b.isVenerable?"#00e5ff" :(b.isBoss?"#ffd700" :"#7ef7c4");
ctx.lineWidth=2.2;
ctx.beginPath();ctx.arc(0,cyOff,halfS,0,Math.PI*2);ctx.stroke();
}
} else {
ctx.fillStyle="#243040";ctx.beginPath();ctx.arc(0,-6,b.radius||20,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffd700";ctx.lineWidth=2;ctx.stroke();
}
ctx.restore();
} else if (b.isHuman&&global.PlayerManager&&typeof global.PlayerManager.drawSkinPixelSprite==="function") {
const skinCfg=this._getHumanEnemyVisualSkin(b);
const scale=b.isVenerable?(b.enraged?1.72 :1.58) :(b.isBoss?1.38 :(b.isElite?1.18 :1.05));
ctx.save();
ctx.scale(scale,scale);
const faceH=(this.player&&global.CharacterArtRenderer)
?global.CharacterArtRenderer.facingFromVector(this.player.x - b.x,this.player.y - b.y,"down")
:"down";
global.PlayerManager.drawSkinPixelSprite(ctx,skinCfg,{
bobY:Math.sin(t*2 + (b.x||0)*0.02)*1.6,
legOffset:Math.sin(t*3)*1.8,
armSwing:b.telegraphState? -5 :Math.sin(t*2.4)*1.5,
facing:faceH,
isMoving:true,
allowCache:_detRank<=1?true :(useCharCache&& !b.isVenerable&& !b.isBoss)
});
ctx.restore();
} else {
this._drawBeastArt(ctx,b,t);
}

const barColor=b.isVenerable
?(b.enraged?"#ff2a2a" :"#00e5ff")
:(b.isBoss?"#ff3b30" :(b.isElite?"#c278ff" :"#e05252"));
const displayName=b.enraged?`🔥 [Cuồng Bạo] ${b.name}` :b.name;
const hideLabel=compactLabels&& !b.isBoss&& !b.isElite&& !b.isVenerable&&(b.hp>=b.maxHp);
this._renderEntityHealthBar(
ctx,
displayName,
b.rank,
b.hp,
b.maxHp,
b.guHouseId? -86 :(b.visualType==="custom_image"? -Math.max(46,Math.round((b.radius||20)*1.65*(Number(b.customImageScale)||1.25))) :(b.isVenerable? -58 :(b.isHuman? -44 : -b.radius - 20))),
barColor,
b.shieldHp||0,
b.isBoss,
b.rankBadge||null,
b.maxPoise?(b.poise / b.maxPoise) :null,
Boolean(b.staggeredTimer&&b.staggeredTimer>0),
hideLabel
);
ctx.restore();
}

// Render All 5 NPCs with Full Xianxia Character Art
for (const npc of this.npcs) {
if (npc.isDead) continue;
const sx=Math.round(npc.x - camX);
const sy=Math.round(npc.y - camY);
if (sx< -60||sy< -60||sx>w + 60||sy>h + 60) continue;
ctx.save();
ctx.translate(sx,sy);
if (npc.aiState==="cultivate"&& !npc.isHostile) {
ctx.save();
ctx.translate(0,13);
ctx.scale(1,0.45);
ctx.rotate(t*0.8);
ctx.strokeStyle="rgba(126,247,240,0.6)";
ctx.lineWidth=1.6;

ctx.beginPath();
ctx.arc(0,0,22,0,Math.PI*2);
ctx.stroke();
ctx.restore();
}
if (global.PlayerManager&&typeof global.PlayerManager.drawSkinPixelSprite==="function") {
const npcSkin=this._getNpcVisualSkin(npc);
ctx.save();
ctx.scale(1.06,1.06);
global.PlayerManager.drawSkinPixelSprite(ctx,npcSkin,{
bobY:Math.sin(t*1.8 + sx)*1.0,
legOffset:npc.aiState==="patrol"||npc.aiState==="gather"?Math.sin(t*3)*2 :0,
armSwing:npc.isHostile? -3 :0,
facing:"down",
isMoving:npc.aiState==="patrol"||npc.aiState==="gather",
allowCache:useCharCache
});
ctx.restore();
}
const barColor=npc.isHostile?"#ff4d4d" :"#5aa9e6";
this._renderEntityHealthBar(ctx,npc.name,npc.rank,npc.hp,npc.maxHp,-40,barColor,0,false);
ctx.restore();
}
},
_renderEntityHealthBar(ctx,name,rank,hp,maxHp,offsetY,barColor,shieldHp=0,isBoss=false,rankBadge=null,poiseRatio=null,isStaggered=false,hideLabel=false) {
const barW=isBoss?122 :56;
const barH=isBoss?8.5 :5.5;
const pct=Math.max(0,Math.min(1,hp / Math.max(1,maxHp)));
if (!hideLabel) {
const badgeText=rankBadge||`${rank} Chuyển`;
const label=`${name} [${badgeText}]`;
ctx.font=isBoss?"bold 12px Georgia" :"11px Georgia";
ctx.textAlign="center";
const textY=offsetY - (shieldHp>0?11 :6);
if (isBoss) {
ctx.fillStyle="rgba(0,0,0,0.85)";
ctx.fillText(label,1,textY + 1);
}
ctx.fillStyle=isBoss?"#ffd700" :"#f0ebe1";
ctx.fillText(label,0,textY);
}
ctx.fillStyle="rgba(7,9,14,0.92)";
ctx.fillRect(-barW/2 - 1,offsetY - 1,barW + 2,barH + 2);
if (isBoss) {
const hpGrad=ctx.createLinearGradient(-barW/2,offsetY,barW/2,offsetY);
hpGrad.addColorStop(0,barColor);
hpGrad.addColorStop(1,"#ff9a76");
ctx.fillStyle=hpGrad;
} else {
ctx.fillStyle=barColor;
}
ctx.fillRect(-barW/2,offsetY,barW*pct,barH);
ctx.fillStyle="rgba(255,255,255,0.22)";
ctx.fillRect(-barW/2,offsetY,barW*pct,barH*0.38);
ctx.strokeStyle=isBoss?"#d4af37" :"#453c2e";
ctx.lineWidth=1;
ctx.strokeRect(-barW/2,offsetY,barW,barH);
if (shieldHp>0) {
const sPct=Math.min(1,shieldHp / Math.max(1,maxHp*0.40));
ctx.fillStyle="#07131a";
ctx.fillRect(-barW/2,offsetY - 5,barW,3.8);
ctx.fillStyle="#4ce6ff";
ctx.fillRect(-barW/2,offsetY - 5,barW*sPct,3.8);
}
if (isBoss&&poiseRatio!==null) {
ctx.fillStyle="#181410";
ctx.fillRect(-barW/2,offsetY + barH + 1.5,barW,3.2);
ctx.fillStyle=isStaggered?"#ff3b30" :"#ffd700";
ctx.fillRect(-barW/2,offsetY + barH + 1.5,barW*Math.max(0,Math.min(1,poiseRatio)),3.2);
}
},
toSaveData() {
return {
factions:this.factions,
quests:this.quests,
npcs:this.npcs.map(n=>({
id:n.id,
name:n.name,
title:n.title,
age:n.age,
aptitude:n.aptitude,
rank:n.rank,
factionId:n.factionId,
factionName:n.factionName,
personality:n.personality,
goal:n.goal,
x:Math.round(n.x),
y:Math.round(n.y),
homeX:n.homeX,
homeY:n.homeY,
hp:n.hp,
maxHp:n.maxHp,
atk:n.atk,
def:n.def,
spd:n.spd,
primevalStones:n.primevalStones,
relation:n.relation,
color:n.color,
equippedGu:n.equippedGu,
equippedGuRank:n.equippedGuRank||n.rank||1,
shopInventory:n.shopInventory,
isDead:n.isDead,
respawnTimer:n.respawnTimer
}))
};
},
fromSaveData(data) {
if (!data||typeof data!=="object") return;
if (Array.isArray(data.factions)) {
const validF=data.factions.filter(f=>f&&typeof f==="object"&&typeof f.name==="string");
if (validF.length>0) this.factions=validF;
}
if (Array.isArray(data.quests)) {
const validQ=data.quests.filter(q=>q&&typeof q==="object"&&typeof q.title==="string");
if (validQ.length>0) this.quests=validQ;
}
if (Array.isArray(data.npcs)) {
const validN=data.npcs.filter(n=>n&&typeof n==="object"&&typeof n.name==="string");
if (validN.length>0) this.npcs=validN.map(nData=>this._hydrateNpcObject(nData));
}
}
});

})(window);
