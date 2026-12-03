(function (global) {
"use strict";
const {_esc,IMMORTAL_POEM_LINES,SECOND_APERTURE_STEPS}=global.ThreeKingsStory._shared;
Object.assign(global.ThreeKingsStory.prototype,{
// ==============================================================================
// PART 5 (GRAND FINALE): FAREWELL BA GUI, 4-LINE POEM, WINDS OF ASSIMILATION & WORLD 7!
// ==============================================================================
_enterPart5FarewellInSky() {
const pr=this.progress;
if (!pr) return;
pr.stageStep=18;
pr.skyMode=true;
pr.hasDinhTienDu=true;
pr.part5SubStep=1;
pr.poemLineIdx=0;
this.resonanceView=false;
const vh=window.innerHeight||720;
if (!pr.sky||pr.sky.stage!==5) {
pr.sky={
stage:5,px:0,py:vh*0.44,altitude:100,armor:0,kimHaCd:0,kimHaTimer:0,
surges:[],surgeSpawnTimer:99,chainsTimer:0,chainsMax:8.5,
cocoonAbsorb:100,riverCut:true,cutCountdown:0,riverTopY:vh,
instability:0,stoneArc:null,hatchedTimer:4.0,
crowdBubbles:[
{speaker:"Địa Linh Bá Quy",text:"Bên trong đỉnh đồng còn chút Tiên Nguyên cuối — ngươi muốn đi nơi nào?",color:"#ffeaa7",life:99,maxLife:99}
],
crowdTimer:99,t:0
};
}
this._setMovementLock("Hồi Kết Trên Không: Ly Biệt Địa Linh Bá Quy",true);
const zLbl=this._screen&&this._screen.querySelector("#tk-zone-name");
const mLbl=this._screen&&this._screen.querySelector("#tk-minimap-lbl");
if (zLbl) zLbl.textContent="Bầu Trời Tam Vương Phúc Địa";
if (mLbl) mLbl.textContent="Hồi Kết • Định Tiên Du";
this._setTicker("🦋 Địa Linh Bá Quy: \"Bên trong đỉnh đồng còn lại chút Thanh Đề Tiên Nguyên cuối cùng để thức tỉnh Định Tiên Du — ngươi muốn đi nơi nào?\"");
this._updateQuestHUD();
this._renderCauldronPanel();
},
_renderPart5FarewellPanel(panel) {
const pr=this.progress;
if (!panel|| !pr) return;

if (pr.part5SubStep===1) {
panel.innerHTML=`
<div class="tk-cauldron-head">
<strong style="color:#7ef7c4;">🦋 PHẦN 5 (1/2) — Lời Dặn Của Địa Linh Bá Quy: Khắc Họa Địa Điểm Truyền Tống</strong>
<span class="sub-text" style="color:#ffd700;">🔒 Khóa Di Chuyển • Thanh Đề Tiên Nguyên Cuối Cùng</span>
</div>
<p class="sub-text" style="margin:5px 0 8px 0;color:#ffeaa7;"><strong>Địa Linh Bá Quy:</strong> <em>"Ngươi tốt nhất nên chọn nơi nào đó an toàn, hơn nữa phải chú ý: hình ảnh hồi tưởng trong đầu ngươi phải gần giống với địa điểm ở hiện thực, không thể chênh lệch quá nhiều!"</em></p>
<div class="action-grid-2">
<button class="btn-secondary tk-p5-dest" data-dest="thanh_mao">⛰️ Núi Thanh Mao (Nam Cương — Đã thành núi băng)</button>
<button class="btn-secondary tk-p5-dest" data-dest="thuong_gia">🏮 Thành Thương Gia (Thương Yến Phi tọa trấn)</button>
<button class="btn-primary tk-p5-dest momentum-btn-ready" data-dest="dang_hon" style="border-color:#ff85d5;color:#ffd1f2;">🦊 Đỉnh Núi Đãng Hồn — Phúc Địa Hồ Tiên (Núi Thiên Thê, Trung Châu)</button>
<button class="btn-secondary tk-p5-dest" data-dest="thien_dinh">⚡ Thiên Đình Trung Châu (Chưa từng tận mắt nhìn thấy)</button>
</div>
`;
panel.querySelectorAll(".tk-p5-dest").forEach(btn=>{
btn.addEventListener("click",()=>{
const d=btn.getAttribute("data-dest");
if (d==="dang_hon") {
this._playSfx("victory");
pr.part5SubStep=2;
pr.poemLineIdx=0;
this.fx.flashAlpha=0.55;
this._pushSkyCrowdBubble("Địa Linh Bá Quy","Chỉ mong ngươi sau này luyện thành Cổ Không Khiếu Thứ Hai! Trước khi ly biệt, còn lời gì muốn nói không?","#ffeaa7");
this._setTicker("📜 Đỉnh Đãng Hồn Sơn đã khắc rõ trong tâm trí! Cất giọng ngâm trọn 4 câu thơ bất hủ trước quần hùng Nam Cương!");
this._renderCauldronPanel();
} else {
this._playSfx("warning");
const tips={
thanh_mao:"Núi Thanh Mao đã thành băng nguyên hoang phế, vừa hiện thân liền rơi vào ổ phục kích của Thiết Gia!",
thuong_gia:"Thành Thương Gia có Ngũ Chuyển Thương Yến Phi tọa trấn — tự chui đầu vào lưới!",
thien_dinh:"Bá Quy đã dặn hình ảnh hồi tưởng phải khớp hiện thực! Ngươi chưa từng thấy Thiên Đình nên không thể truyền tống!"
};
this._spawnFloatText(window.innerWidth/2,window.innerHeight*0.35,`⚠️ ${tips[d]||"Sai địa điểm!"}`,"#ff8a8a");
}
});
});
} else {
const idx=pr.poemLineIdx||0;
const recited=IMMORTAL_POEM_LINES.slice(0,idx).map(l=>`<div style="color:#ffd700;font-style:italic;font-size:12px;">❝ ${l} ❞</div>`).join("");
const nextLine=IMMORTAL_POEM_LINES[idx]||"";
panel.innerHTML=`
<div class="tk-cauldron-head">
<strong style="color:#ffd700;">📜 PHẦN 5 (2/2) — Đôi Cánh Đen Tan Nát & Bài Thơ Tuyệt Thế (${idx}/4)</strong>
<span class="sub-text" style="color:#7ef7c4;">Tạm biệt Bạch Ngưng Băng. Tạm biệt Thiết Nhược Nam. Tạm biệt Nam Cương.</span>
</div>
<div style="margin:5px 0 7px 0;padding:6px 10px;background:rgba(10,18,16,0.86);border-left:3px solid #38e8a8;min-height:24px;">
${recited||`<span class="sub-text" style="font-style:italic;">Nam nhi phải có chí lớn, không phụ trời sinh tám thước thân thể! Nhấn nút bên dưới (hoặc phím [Space]) để cất giọng ngâm từng câu thơ...</span>`}
</div>
<button id="tk-p5-poem" class="btn-primary momentum-btn-ready" style="width:100%;padding:11px;font-size:13px;border-color:#38e8a8;color:#7ef7c4;">
📜 ${idx<3?`Ngâm Câu ${idx + 1}/4:` :"🔥 NGÂM CÂU KẾT & PHÁT ĐỘNG ĐỊNH TIÊN DU:"} "${_esc(nextLine)}" [Space]
</button>
`;
panel.querySelector("#tk-p5-poem").addEventListener("click",()=>this._reciteNextPoemLine());
}
},
_reciteNextPoemLine() {
const pr=this.progress;
if (!pr||pr.stageStep!==18||pr.part5SubStep!==2) return;
const idx=pr.poemLineIdx||0;
if (idx>=4) return;
const line=IMMORTAL_POEM_LINES[idx];
pr.poemLineIdx=idx + 1;
this._playSfx(pr.poemLineIdx===4?"victory" :"enslave");
this.fx.flashAlpha=0.45;
this.fx.shake=pr.poemLineIdx===4?12 :5;
const vw=window.innerWidth;const vh=window.innerHeight;
this._spawnBurst(vw/2,vh*0.44,"#38e8a8",pr.poemLineIdx===4?58 :22);
this._spawnFloatText(vw/2,vh*0.32,`❝ ${line} ❞`,"#ffd700");

if (pr.poemLineIdx<4) {
this._renderCauldronPanel();
} else {
this._pushSkyCrowdBubble("Địa Linh Bá Quy","CHÍ HƯỚNG TỐT!! Ta lập tức tiễn các hạ một đoạn đường!!","#ffd700");
this._setTicker("✨ Địa Linh Bá Quy truyền nốt Thanh Đề Tiên Nguyên vào Cổ Định Tiên Du — Lục quang bùng nổ xé toạc không gian!!");
this._renderCauldronPanel();
setTimeout(()=>{
if (!this.progress||this.progress.stageStep!==18) return;
this._startGrandTeleportCinema();
},950);
}
},
_startGrandTeleportCinema() {
const pr=this.progress;
if (!pr) return;
this._playSfx("shatter");
pr.stageStep=19;
pr.skyMode=false;
pr.teleportCinema={
t:0,
fleeingCrowd:[
{x:0.18,y:0.78,vx:-95,name:"Bạch Ngưng Băng",col:"#74eaff",skinKey:"bach_ngung_bang"},
{x:0.32,y:0.80,vx:-75,name:"Thiết Nhược Nam",col:"#ffd700",skinKey:"thiet_nhuoc_nam"},
{x:0.68,y:0.80,vx:85,name:"Tiêu Mang",col:"#fff2a6",skinKey:"tieu_mang"},
{x:0.82,y:0.78,vx:105,name:"Ma Vô Thiên",col:"#c56cf0",skinKey:"ma_vo_thien"}
]
};
this.fx.flashAlpha=1.0;this.fx.shake=14;
this._setMovementLock("Cắt Cảnh: Ánh Sáng Xanh Ngọc Lóe Tan & Gió Đại Đồng!",true);
this._renderCauldronPanel();
this._updateQuestHUD();
},
_updateGrandTeleportCinema(dt) {
const pr=this.progress;
const tc=pr&&pr.teleportCinema;
if (!tc) return;
tc.t +=dt;
const vw=window.innerWidth;
for (const fc of tc.fleeingCrowd) {
fc.x +=(fc.vx*dt)/Math.max(300,vw);
}
if (tc.t>=5.5) {
pr.teleportCinema=null;
this._enterDangHunWorld();
}
},
_renderGrandTeleportCinema() {
const ctx=this._ctx;
const pr=this.progress;
const tc=pr&&pr.teleportCinema;
const W=global.ThreeKingsWorlds;
if (!ctx|| !tc|| !W) return;
const vw=window.innerWidth;const vh=window.innerHeight;
const cx=vw/2;const cy=vh/2;const t=tc.t;

if (t<3.3) {
// Scene 1: Jade Flash Vanishing — ONLY BLACK ROBE FALLS LIKE A CUT KITE! Winds of Assimilation destroy Three Kings Blessed Land!
const sky=ctx.createLinearGradient(0,0,0,vh);
sky.addColorStop(0,"#102e26");sky.addColorStop(0.55,"#1a1321");sky.addColorStop(1,"#09080f");
ctx.fillStyle=sky;ctx.fillRect(0,0,vw,vh);

// Green-black Winds of Assimilation (Gió Đại Đồng) gusts!
ctx.strokeStyle="rgba(46,232,148,0.45)";ctx.lineWidth=3.5;
for (let i=0;i<9;i++) {
const wy=45 + i*(vh/10);
const ox=((t*280 + i*140) % (vw + 220)) - 110;
ctx.beginPath();ctx.moveTo(ox,wy);ctx.quadraticCurveTo(ox + 60,wy - 18,ox + 120,wy);ctx.stroke();
}

const fl=Math.max(0,1 - t*0.55);
if (fl>0) {
const jg=ctx.createRadialGradient(cx,vh*0.36,5,cx,vh*0.36,165*fl);
jg.addColorStop(0,"rgba(210,255,235,0.98)");jg.addColorStop(0.5,"rgba(56,232,168,0.5)");jg.addColorStop(1,"rgba(56,232,168,0)");
ctx.fillStyle=jg;ctx.beginPath();ctx.arc(cx,vh*0.36,165*fl,0,Math.PI*2);ctx.fill();
}

// Empty Black Clothes Falling Like a Cut Kite!
const clothY=vh*0.36 + t*76;
const clothX=cx + Math.sin(t*3.8)*32;
ctx.save();ctx.translate(clothX,clothY);ctx.rotate(Math.sin(t*2.8)*0.42);
ctx.fillStyle="#161922";ctx.strokeStyle="#8a1c1c";ctx.lineWidth=1.8;
ctx.beginPath();ctx.moveTo(-18,-10);ctx.lineTo(18,-10);ctx.lineTo(24,16);ctx.lineTo(-24,16);ctx.closePath();ctx.fill();ctx.stroke();
ctx.restore();

// Panicked Crowd Fleeing Winds of Assimilation below!
ctx.fillStyle="#241a12";ctx.fillRect(0,vh*0.74,vw,vh*0.26);
const pSkins=(global.PlayerManager&&global.PlayerManager.CHARACTER_SKINS)||{};
if (global.PlayerManager&&typeof global.PlayerManager.drawSkinPixelSprite==="function") {
for (const fc of tc.fleeingCrowd) {
const fx0=fc.x*vw;const fy0=fc.y*vh;
const sk=pSkins[fc.skinKey]||W.TK_SKINS[fc.skinKey]||pSkins.phuong_nguyen;
ctx.save();ctx.translate(fx0,fy0);ctx.scale(1.05,1.05);
global.PlayerManager.drawSkinPixelSprite(ctx,sk,{bobY:Math.sin(t*14)*2,legOffset:Math.sin(t*16)*3,facing:fc.vx<0?"left" :"right",isMoving:true});
ctx.restore();
ctx.font="bold 10.5px Georgia";ctx.textAlign="center";ctx.fillStyle=fc.col;
ctx.fillText(fc.name,fx0,fy0 - 26);
}
}
ctx.font="bold 15.5px Georgia";ctx.textAlign="center";ctx.fillStyle="#7ef7c4";
ctx.fillText("✨ ÁNH SÁNG XANH NGỌC LÓE TAN — CHỈ CÒN QUẦN ÁO RƠI NHƯ DIỀU ĐỨT DÂY!",cx,vh*0.18);
ctx.font="italic 13px Georgia";ctx.fillStyle="#ffd700";
ctx.fillText("Gió Đại Đồng nổi lên hủy diệt Tam Vương Phúc Địa — Quần hùng núi Tam Xoa tán loạn bỏ chạy!",cx,vh*0.92);
} else {
// Scene 2: Crossing the Space Path Warp Tunnel to Central Continent — Tian Ti Mountain!
const lt=t - 3.3;
ctx.fillStyle="#040b12";ctx.fillRect(0,0,vw,vh);
for (let r=0;r<14;r++) {
const rad=((r*48 + lt*340) % (Math.max(vw,vh)*0.65)) + 16;
ctx.strokeStyle=r%2===0?"rgba(56,232,168,0.58)" :"rgba(255,155,224,0.38)";
ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,rad,0,Math.PI*2);ctx.stroke();
}
W.Arch.drawJadeButterfly(ctx,cx,cy,1.9,t);
ctx.font="bold 16px Georgia";ctx.textAlign="center";ctx.fillStyle="#7ef7c4";
ctx.fillText("🌀 VƯỢT GIỚI BÍCH NAM CƯƠNG → TRUNG CHÂU • NÚI THIÊN THÊ!",cx,vh*0.2);
ctx.font="italic 13px Georgia";ctx.fillStyle="#ffb8e6";
ctx.fillText("Đang nạp Thế Giới 7: Đỉnh Núi Đãng Hồn — Phúc Địa Hồ Tiên...",cx,vh*0.82);
}

if (this.fx.flashAlpha>0.01) {
ctx.fillStyle=`rgba(180,255,220,${this.fx.flashAlpha*0.62})`;
ctx.fillRect(0,0,vw,vh);
}
},
_enterDangHunWorld() {
const pr=this.progress;
if (!pr) return;
this._playSfx("victory");
pr.stageStep=20;
pr.unlockedWorlds.dang_hun_mountain=true;
pr.skyMode=false;
this.resonanceView=false;
this._loadWorldImmediate("dang_hun_mountain",1300,990);
this.player.facing="down";
this.fx.flashAlpha=0.95;this.fx.shake=10;
this._spawnBurst(1300,990,"#38e8a8",65);
this._spawnRing(1300,990,"#ff85d5",210);
this._clearMovementLock();
this._setTicker("🦊 TRUNG CHÂU • NÚI THIÊN THÊ — ĐỈNH NÚI ĐÃNG HỒN! Ngươi đã giáng lâm ngay trên đỉnh núi trước mắt Phượng Kim Hoàng và Cổ Nguyệt Phương Chính! Tiến lên gặp Tiểu Hồ Tiên [E]!");
this._updateQuestHUD();
this._renderCauldronPanel();

this._openDialogue(
"🦊 GIÁNG LÂM THẾ GIỚI 7: ĐỈNH NÚI ĐÃNG HỒN — PHÚC ĐỊA HỒ TIÊN!",
"Trung Châu • Núi Thiên Thê",
"Lục quang ngọc bích lóe lên giữa bầu trời Trung Châu — ngươi nhanh tay khoác bộ hắc bào dự phòng từ Không Khiếu, sừng sững đứng giữa <strong>Đỉnh Đãng Hồn Sơn</strong> kết tinh bằng pha lê hồng tím ngay trước <strong>Đãng Hồn Cung</strong>!<br><br>Nhìn xuống triền núi dốc đứng ngay dưới chân: <strong>Cổ Nguyệt Phương Chính</strong> tay chân máu me đầm đìa đang được <strong>Thiên Hạc Thượng Nhân</strong> cổ vũ liều mạng leo lên đỉnh; phía triền Đông Nam, <strong>Phượng Kim Hoàng</strong> vừa bung đôi cánh <strong>Mộng Dực</strong> ngũ sắc rực rỡ — cả hai cùng <strong>Ứng Sinh Cơ</strong> và <strong>Tiêu Thất Tinh</strong> đều chết sững khi thấy ngươi từ trên trời giáng xuống cướp đỉnh núi!<br><br>Hãy tự do dạo quanh Đỉnh Đãng Hồn Sơn đối thoại với 6 nhân vật Trung Châu, đọc cổ bia rồi lại gần <strong>🦊 Tiểu Hồ Tiên nhấn [E]</strong> để chính thức tiếp quản <strong>Phúc Địa Hồ Tiên</strong> và nhận vĩnh viễn <strong>🦋 Lục Chuyển Định Tiên Du Tiên Cổ</strong>!",
[{label:"🦊 Khám Phá Thế Giới 7: Đỉnh Núi Đãng Hồn & Đãng Hồn Cung!",primary:true}]
);
},
_startClaimHuImmortalCutscene(tht) {
this._playSfx("victory");
this._setMovementLock("Cắt Cảnh: Tiểu Hồ Tiên Nhận Chủ — Tiếp Quản Phúc Địa Hồ Tiên!",true);
this.camera.mode="focus";this.camera.focusX=1300;this.camera.focusY=820;
this.fx.flashAlpha=0.92;this.fx.shake=10;
this._spawnBurst(1300,820,"#ffb8e6",70);
this._spawnBurst(1300,820,"#38e8a8",55);
this._spawnRing(1300,820,"#ffd700",220);
tht.bubble="Tiểu Hồ Tiên bái kiến chủ nhân mới của Phúc Địa Hồ Tiên!!";
tht.bubbleTimer=6.0;
this.cutscene={
type:"claim_hu_immortal",t:0,duration:1.55,
onDone:()=>{
this.cutscene=null;
this._grantFinalImmortalGuRewards();
}
};
},
_grantFinalImmortalGuRewards() {
const pr=this.progress;
const g=this.game;
if (!pr|| !g) return;
pr.huImmortalClaimed=true;
pr.stageStep=21;
// Unlock all 7 worlds for free sightseeing!
for (const k of Object.keys(pr.unlockedWorlds)) pr.unlockedWorlds[k]=true;

const prevClears=g.getStageClearCount("story_tam_vuong_dinh_tien_du");
const isFirst=prevClears===0;
g.stageClears["story_tam_vuong_dinh_tien_du"]=prevClears + 1;

let guText="";
let resText="";
let daoText="";

if (isFirst) {
const alreadyHas=g.guSystem&&typeof g.guSystem.hasImmortalGu==="function"&&g.guSystem.hasImmortalGu("dinh_tien_du_gu");
if (!alreadyHas&&g.guSystem) {
const added=g.guSystem.addGuToStorage("dinh_tien_du_gu",{
rank:6,isRefined:true,refinementProgress:100,isVital:false,hunger:100
});
guText=added?"🦋 Định Tiên Du Tiên Cổ Lục Chuyển (Đã Luyện Hóa 100% — Đã đưa vào Kho Cổ!)" :"🌟 +15 Tiên Nguyên Thạch";
} else {
g.player.addItem("immortal_stone",15);
guText="🌟 +15 Tiên Nguyên Thạch (vì Định Tiên Du là Tiên Cổ duy nhất và ngươi đã sở hữu!)";
}
g.player.primevalStones +=350;
g.player.meritPoints=(g.player.meritPoints||0) + 220;
g.aperture.humanQi +=180;
g.player.addItem("remnant_recipe",2);
g.player.addPathAttainmentExp("Không Gian Đạo",60);
g.player.addPathAttainmentExp("Luyện Đạo",60);
const isImm=typeof g.player.isImmortalCultivator==="function"&&g.player.isImmortalCultivator();
if (isImm) {
g.player.addDaoMarks("Không Gian Đạo",60);
g.player.addDaoMarks("Luyện Đạo",60);
}
if (g.guSystem) g.guSystem.refinementExp=(g.guSystem.refinementExp||0) + 200;
if (g.questManager) {
g.questManager.addReputation("nam_cuong",100);
g.questManager.addReputation("trung_chau",100);
g.questManager.recordEvent("clear_stage","story_tam_vuong_dinh_tien_du",1);
}
resText="💎 +350 Nguyên Thạch | 🏅 +220 Cống Hiến | ☯ +180 Nhân Khí | 📜 +2 Tàn Phương";
daoText=isImm?"+60 Đạo Ngân Không Gian Đạo & Luyện Đạo | +200 EXP Luyện Cổ" :"+60 Lĩnh Ngộ Không Gian Đạo & Luyện Đạo | +200 EXP Luyện Cổ";
if (g.ui) g.ui.addLog("🦋 [ĐẠI KẾT CỤC TAM VƯƠNG TRUYỀN THỪA] Hoàn thành trọn bộ 7 Thế Giới, luyện thành Lục Chuyển Tiên Cổ 【Định Tiên Du】 và tiếp quản Phúc Địa Hồ Tiên trên đỉnh Đãng Hồn Sơn!","loot");
} else {
g.player.primevalStones +=90;
g.aperture.humanQi +=15;
if (g.guSystem) g.guSystem.refinementExp=(g.guSystem.refinementExp||0) + 50;
guText="(Đã sở hữu Lục Chuyển Tiên Cổ Định Tiên Du — Tái hiện Đại Kết Cục viên mãn!)";
resText="💎 +90 Nguyên Thạch | ☯ +15 Nhân Khí";
daoText="+50 EXP Luyện Cổ";
if (g.ui) g.ui.addLog("🦋 Tái hiện viên mãn Đại Kết Cục 【Tam Vương Truyền Thừa — Đỉnh Núi Đãng Hồn】 (+90💎, +50 EXP Luyện Cổ)!","cultivation");
}

g.autoSaveNow("story_tam_vuong_final_clear");
if (g.ui) g.ui.updateHubTopbar();
this.camera.mode="player";
this._clearMovementLock();
this._updateQuestHUD();

this._openDialogue(
"🏆 ĐẠI KẾT CỤC VIÊN MÃN — THU PHỤC HỒ TIÊN PHÚC ĐỊA & ĐỊNH TIÊN DU!",
"Chủ Nhân Mới Của Đỉnh Núi Đãng Hồn (Trung Châu)",
"<strong>Tiểu Hồ Tiên</strong> mừng rỡ cúi lạy trước bậc thang Đãng Hồn Cung: <em>\"Tiểu Hồ Tiên bái kiến chủ nhân! Từ giờ phút này, toàn bộ Phúc Địa Hồ Tiên và Đãng Hồn Sơn đều thuộc quyền định đoạt của ngài!\"</em><br><br>Màn lật kèo kinh thiên từ Nam Cương sang Trung Châu đã khép lại trọn vẹn — một mình phàm thân Tứ Chuyển nghịch lưu Thiên Bộc Quang Hà luyện thành Lục Chuyển Tiên Cổ, đoạt lấy Phúc Địa Hồ Tiên ngay trước mắt Phượng Kim Hoàng và Thập Đại Cổ Phái Trung Châu!<br><br><div class='info-list'><div class='info-row'><span>🦋 Chí Bảo Vĩnh Viễn:</span> <strong style='color:#38e8a8;'>"+_esc(guText)+"</strong></div><div class='info-row'><span>💎 Phần Thưởng:</span> <strong class='highlight-gold'>"+_esc(resText)+"</strong></div><div class='info-row'><span>🌌 Cảm Ngộ Đại Đạo:</span> <strong style='color:#7ef7f0;'>"+_esc(daoText)+"</strong></div></div>",
[
{label:"🏯 Mang Định Tiên Du Trở Về Đại Bản Doanh",primary:true,onClick:()=>this.close(true)},
{label:"🗺️ Ở Lại Tự Do Tham Quan Cả 7 Thế Giới (Phím [T])",primary:false}
]
);
},
_renderSkyFlight() {
const ctx=this._ctx;
const pr=this.progress;
const sk=pr.sky;
const fx=this.fx;
const W=global.ThreeKingsWorlds;
if (!ctx|| !sk|| !W) return;
const vw=window.innerWidth;const vh=window.innerHeight;
const t=sk.t;const cx=vw/2;
const riverHalf=Math.min(185,vw*0.26);

const _shOn=global.vanCoSettings?global.vanCoSettings.get("screenShakeEnabled") :true;
const sx=(_shOn&&fx.shake>0)?(Math.random() - 0.5)*fx.shake :0;
const sy=(_shOn&&fx.shake>0)?(Math.random() - 0.5)*fx.shake :0;

ctx.save();
ctx.translate(sx,sy);

// 1. High-Craft Twilight Sky of Collapsing Three Kings Blessed Land
const skyGrad=ctx.createLinearGradient(0,0,0,vh);
skyGrad.addColorStop(0,sk.stage===5?"#0b262f" :"#12192e");
skyGrad.addColorStop(0.55,"#1b1426");
skyGrad.addColorStop(1,"#0d0910");
ctx.fillStyle=skyGrad;ctx.fillRect(-16,-16,vw + 32,vh + 32);

// Layered Distant Cloud Bands & Cracked Sky Veins
ctx.strokeStyle="rgba(255,215,120,0.22)";ctx.lineWidth=1.8;
for (let i=0;i<6;i++) {
const ry=55 + ((i*105 + t*28) % (vh*0.68));
ctx.beginPath();ctx.moveTo(0,ry);ctx.quadraticCurveTo(vw*0.25,ry - 15,vw*0.5,ry);ctx.quadraticCurveTo(vw*0.75,ry + 15,vw,ry);ctx.stroke();
}

// 2. Receding Ground Silhouette: Shattered Bronze Hall Roof & Onlookers below!
const groundY=vh - 60;
ctx.fillStyle="#241b13";ctx.fillRect(0,groundY,vw,vh - groundY + 24);
// Shattered Ornate Bronze Roof Eaves flanking the waterfall crater!
ctx.fillStyle="#3d2f1c";ctx.strokeStyle="#d4af37";ctx.lineWidth=2;
ctx.beginPath();ctx.moveTo(cx - riverHalf - 160,groundY + 12);ctx.lineTo(cx - riverHalf - 130,groundY - 18);ctx.lineTo(cx - riverHalf + 4,groundY - 10);ctx.lineTo(cx - riverHalf - 6,groundY + 22);ctx.closePath();ctx.fill();ctx.stroke();
ctx.beginPath();ctx.moveTo(cx + riverHalf + 160,groundY + 12);ctx.lineTo(cx + riverHalf + 130,groundY - 18);ctx.lineTo(cx + riverHalf - 4,groundY - 10);ctx.lineTo(cx + riverHalf + 6,groundY + 22);ctx.closePath();ctx.fill();ctx.stroke();

const pSkins=(global.PlayerManager&&global.PlayerManager.CHARACTER_SKINS)||{};
const mcSkin=(this.game&&this.game.player&&this.game.player.getSkinConfig)?this.game.player.getSkinConfig() :pSkins.phuong_nguyen;
const crowdLayout=[
{x:cx - riverHalf - 95,name:"Bạch Ngưng Băng",col:"#74eaff",skin:pSkins.bach_ngung_bang||W.TK_SKINS.bach_ngung_bang},
{x:cx - riverHalf - 30,name:"Thiết Nhược Nam",col:"#ffd700",skin:W.TK_SKINS.thiet_nhuoc_nam},
{x:cx + riverHalf + 30,name:"Phong Thiên Ngữ",col:"#7ef7f0",skin:W.TK_SKINS.phong_thien_ngu},
{x:cx + riverHalf + 98,name:"Ma Vô Thiên",col:"#c56cf0",skin:W.TK_SKINS.ma_vo_thien}
];
if (global.PlayerManager&&typeof global.PlayerManager.drawSkinPixelSprite==="function") {
for (const c of crowdLayout) {
if (c.x<20||c.x>vw - 20) continue;
ctx.save();ctx.translate(c.x,groundY + 12);ctx.scale(0.88,0.88);
global.PlayerManager.drawSkinPixelSprite(ctx,c.skin||mcSkin,{bobY:0,facing:"up"});
ctx.restore();
ctx.font="bold 10px Georgia";ctx.textAlign="center";ctx.fillStyle=c.col;
ctx.fillText(c.name,c.x,groundY + 34);
}
}

// 3. THE COLOSSAL THIÊN BỘC QUANG HÀ (HEAVENLY WATERFALL LIGHT RIVER!)
if (sk.stage<5) {
const topY=sk.riverCut?sk.riverTopY :0;
const rGrad=ctx.createLinearGradient(cx - riverHalf,0,cx + riverHalf,0);
rGrad.addColorStop(0,"rgba(255,245,190,0)");
rGrad.addColorStop(0.18,"rgba(255,235,140,0.34)");
rGrad.addColorStop(0.5,"rgba(255,255,235,0.88)");
rGrad.addColorStop(0.82,"rgba(255,235,140,0.34)");
rGrad.addColorStop(1,"rgba(255,245,190,0)");
ctx.fillStyle=rGrad;ctx.fillRect(cx - riverHalf,topY,riverHalf*2,vh - topY);

ctx.strokeStyle="rgba(255,255,255,0.58)";ctx.lineWidth=2.2;
for (let i=0;i<16;i++) {
const lx=cx - riverHalf*0.8 + (i/15)*riverHalf*1.6;
const ly=topY + ((t*420 + i*73) % Math.max(40,vh - topY));
ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(lx,Math.min(vh,ly + 44));ctx.stroke();
}
if (sk.riverCut&&topY>4) {
ctx.strokeStyle="#ff9f43";ctx.lineWidth=4;
ctx.beginPath();ctx.moveTo(cx - riverHalf*0.85,topY);ctx.quadraticCurveTo(cx,topY + 18,cx + riverHalf*0.85,topY);ctx.stroke();
}
}

// 4. Falling Surges & Uplift Orbs
for (const s of sk.surges) {
const ox=cx + s.x;
const g=ctx.createRadialGradient(ox,s.y,2,ox,s.y,s.r*1.5);
if (s.isBonus) {g.addColorStop(0,"#ffffff");g.addColorStop(0.45,"#7ef7c4");g.addColorStop(1,"rgba(56,232,168,0)");}
else {g.addColorStop(0,"#ffffff");g.addColorStop(0.45,"#ff6b35");g.addColorStop(1,"rgba(255,87,51,0)");}
ctx.fillStyle=g;ctx.beginPath();ctx.arc(ox,s.y,s.r*1.5,0,Math.PI*2);ctx.fill();
}

// 5. Phương Nguyên with Cổ Cốt Dực (Black Bone Wings) & Cổ Kim Thang (Molten Gold Armor)
const px=cx + sk.px;const py=sk.py;
const armRatio=sk.armor / 100;
const wingFlap=Math.sin(t*13)*0.26;
ctx.save();ctx.translate(px,py - 4);
for (const side of [-1,1]) {
ctx.save();ctx.scale(side,1);ctx.rotate(-0.18 + wingFlap);
ctx.fillStyle=armRatio>0.35?"rgba(255,215,0,0.88)" :"#14161c";
ctx.strokeStyle=armRatio>0.2?"#fff2a6" :"#484f5c";ctx.lineWidth=2.2;
ctx.beginPath();ctx.moveTo(5,-5);ctx.quadraticCurveTo(32,-28,56,-12);
if (sk.stage===5||armRatio<0.35) {ctx.lineTo(46,0);ctx.lineTo(39,-5);ctx.lineTo(30,6);ctx.lineTo(20,-2);}
else {ctx.quadraticCurveTo(44,5,25,10);}
ctx.lineTo(5,5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}
ctx.restore();

if (sk.kimHaTimer>0) {
const jg=ctx.createRadialGradient(px,py + 22,3,px,py + 22,42);
jg.addColorStop(0,"#ffffff");jg.addColorStop(0.45,"#ffd700");jg.addColorStop(1,"rgba(255,215,0,0)");
ctx.fillStyle=jg;ctx.beginPath();ctx.arc(px,py + 22,42,0,Math.PI*2);ctx.fill();
}
if (global.PlayerManager&&typeof global.PlayerManager.drawSkinPixelSprite==="function") {
ctx.save();ctx.translate(px,py);ctx.scale(1.42,1.42);
global.PlayerManager.drawSkinPixelSprite(ctx,mcSkin,{bobY:Math.sin(t*5)*1.5,facing:"down"});
ctx.restore();
}
if (armRatio>0.06) {
ctx.save();ctx.globalAlpha=armRatio*0.42;
const ag=ctx.createRadialGradient(px,py - 4,4,px,py - 4,36);
ag.addColorStop(0,"#fff7c2");ag.addColorStop(0.6,"#ffd700");ag.addColorStop(1,"rgba(255,215,0,0)");
ctx.fillStyle=ag;ctx.beginPath();ctx.arc(px,py - 4,36,0,Math.PI*2);ctx.fill();ctx.restore();
}

// 6. Stage 2: Vô Cực Sưu Tỏa Chains + Cổ Định Tinh + Cổ Bích Không
if (sk.stage===2) {
const closeRatio=1 - (sk.chainsTimer / sk.chainsMax);
const corners=[[0,0],[vw,0],[0,vh],[vw,vh]];
const armX=px - 20;const armY=py - 4;
ctx.save();ctx.strokeStyle="#4ce6ff";ctx.lineWidth=4;ctx.setLineDash([9,5]);
for (const [bx,by] of corners) {
const ex=bx + (armX - bx)*(0.35 + closeRatio*0.62);const ey=by + (armY - by)*(0.35 + closeRatio*0.62);
ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(ex,ey);ctx.stroke();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(ex,ey,6,0,Math.PI*2);ctx.fill();
}
ctx.setLineDash([]);
ctx.fillStyle="#7ef7f0";ctx.beginPath();ctx.arc(armX,armY,8 + Math.sin(t*14)*2.5,0,Math.PI*2);ctx.fill();
ctx.font="bold 11.5px Georgia";ctx.textAlign="center";ctx.fillStyle="#7ef7f0";
ctx.fillText("💎 Cổ Định Tinh (Kim Cương Bát Giác)",armX - 18,armY - 16);
ctx.fillStyle="#1e9c68";ctx.strokeStyle="#7ef7c4";ctx.lineWidth=1.5;
ctx.fillRect(px + 20,py - 16,10,24);ctx.strokeRect(px + 20,py - 16,10,24);
ctx.restore();
}

// 7. Stage 3 & 4: Emerald Cocoon + Time Acceleration Rings + Flying Cổ Trăm Trận Trăm Thắng!
if (sk.stage===3||sk.stage===4) {
const cY=py - 56;
const pulse=Math.sin(t*(sk.stage===4?24 :7))*(sk.stage===4?5 :2);
if (sk.stage===4) {
ctx.save();ctx.translate(px,cY);ctx.rotate(t*4.5);
ctx.strokeStyle="#ffd700";ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.beginPath();ctx.arc(0,0,34 + pulse,0,Math.PI*2);ctx.stroke();
ctx.rotate(-t*7);ctx.strokeStyle="#ff5252";ctx.beginPath();ctx.arc(0,0,44,0,Math.PI*2);ctx.stroke();ctx.restore();
}
const cg=ctx.createRadialGradient(px,cY,4,px,cY,28 + pulse);
cg.addColorStop(0,"#ffffff");cg.addColorStop(0.45,sk.stage===4?"#ff7675" :"#38e8a8");cg.addColorStop(1,"rgba(56,232,168,0)");
ctx.fillStyle=cg;ctx.beginPath();ctx.arc(px,cY,28 + pulse,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#2ecc71";ctx.strokeStyle="#eafff5";ctx.lineWidth=1.8;
ctx.beginPath();ctx.ellipse(px,cY,13 + pulse*0.4,20 + pulse*0.4,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.font="bold 11.5px Georgia";ctx.textAlign="center";ctx.fillStyle=sk.stage===4?"#ff6b6b" :"#7ef7c4";
ctx.fillText(sk.stage===4?"☢️ Kén Tiên Cổ Tăng Tốc x9 Sắp Nổ!" :`🟢 Kén Tằm (${Math.round(sk.cocoonAbsorb)}%)`,px,cY - 28);
if (sk.stoneArc) {
const stA=sk.stoneArc;const stx=stA.sx + (stA.tx - stA.sx)*stA.p;const sty=stA.sy + (stA.ty - stA.sy)*stA.p;
ctx.fillStyle="#90a4ae";ctx.strokeStyle="#ffd700";ctx.lineWidth=2;ctx.beginPath();ctx.arc(stx,sty,10,0,Math.PI*2);ctx.fill();ctx.stroke();
}
}

// 8. Stage 5: HATCHED RANK 6 IMMORTAL GU — ĐỊNH TIÊN DU JADE BUTTERFLY!
if (sk.stage===5) {
W.Arch.drawJadeButterfly(ctx,px + Math.cos(t*2.8)*58,py - 28 + Math.sin(t*3.2)*16,1.55,t);
ctx.font="bold 15.5px Georgia";ctx.textAlign="center";
ctx.fillStyle="#000";ctx.fillText("🦋 LỤC CHUYỂN TIÊN CỔ — ĐỊNH TIÊN DU RA ĐỜI! 🦋",cx + 1,vh*0.20 + 1);
ctx.fillStyle="#7ef7c4";ctx.fillText("🦋 LỤC CHUYỂN TIÊN CỔ — ĐỊNH TIÊN DU RA ĐỜI! 🦋",cx,vh*0.18);
if (pr.stageStep===18&&pr.poemLineIdx>0) {
for (let li=0;li<pr.poemLineIdx;li++) {
const ly=vh*0.23 + li*22;
ctx.font="italic bold 13px Georgia";ctx.textAlign="center";
ctx.fillStyle="rgba(0,0,0,0.88)";ctx.fillText(IMMORTAL_POEM_LINES[li],cx + 1,ly + 1);
ctx.fillStyle="#ffd700";ctx.fillText(IMMORTAL_POEM_LINES[li],cx,ly);
}
}
}

// 9. Live Crowd Reaction Feed on right
sk.crowdBubbles.forEach((cb,idx)=>{
ctx.save();ctx.globalAlpha=Math.min(1,cb.life/1.2);
const bw=Math.min(310,vw*0.40);const bx=vw - bw - 14;const by=vh*0.36 + idx*44;
ctx.fillStyle="rgba(10,13,20,0.90)";ctx.strokeStyle=cb.color;ctx.lineWidth=1.4;
ctx.fillRect(bx,by,bw,36);ctx.strokeRect(bx,by,bw,36);
ctx.font="bold 10.5px Georgia";ctx.textAlign="left";ctx.fillStyle=cb.color;ctx.fillText(cb.speaker + ":",bx + 8,by + 14);
ctx.font="10.5px Georgia";ctx.fillStyle="#f0ebe1";ctx.fillText(cb.text.slice(0,48),bx + 8,by + 28);
ctx.restore();
});

for (const pt of fx.particles) {ctx.save();ctx.globalAlpha=Math.max(0,pt.life/pt.maxLife);ctx.fillStyle=pt.color;ctx.beginPath();ctx.arc(pt.x,pt.y,pt.size,0,Math.PI*2);ctx.fill();ctx.restore();}
for (const ft of fx.floatingTexts) {ctx.save();ctx.globalAlpha=Math.max(0,ft.life/ft.maxLife);ctx.font="bold 13.5px Georgia";ctx.textAlign="center";ctx.fillStyle="#000";ctx.fillText(ft.text,ft.x + 1,ft.y + 1);ctx.fillStyle=ft.color;ctx.fillText(ft.text,ft.x,ft.y);ctx.restore();}

ctx.restore();

if (fx.flashAlpha>0.01) {
ctx.fillStyle=`rgba(180,255,220,${fx.flashAlpha*0.62})`;
ctx.fillRect(0,0,vw,vh);
}
}

// ==============================================================================
// PART 1 & PART 2 CUTSCENES (PRESERVED INTACT)
// ==============================================================================
});

})(window);
