(function (global) {
"use strict";
const {_esc,IMMORTAL_POEM_LINES,SECOND_APERTURE_STEPS}=global.ThreeKingsStory._shared;
Object.assign(global.ThreeKingsStory.prototype,{
_enterStep15FrozenHall() {
const pr=this.progress;
if (!pr) return;
pr.stageStep=15;
pr.hallFrozen=true;
if (this.scene&&this.scene.id==="bronze_hall") {
this.scene.hallFrostLevel=1.0;
this.scene.refStageIdx=4;
}
this.player.x=1300;this.player.y=975;this.player.facing="down";
this.camera.mode="focus";this.camera.focusX=1300;this.camera.focusY=1060;
this._setMovementLock("Băng Sương Lan Tới — Bắn Dương Cổ Phản Kích! [K]",false);
this._setTicker("❄️ Bạch Ngưng Băng giả tự bạo Bắc Minh Băng Phách Thể đóng băng đại điện — Bấm [K] bắn Dương Cổ nửa đường thu ngược!");
this._updateQuestHUD();
this._renderCauldronPanel();
},
_fireYangGuExpose() {
if (!this.progress||this.progress.stageStep!==15||this.fx.yangGuFlight) return;
this._playSfx("enslave");
const bnb=this.scene&&this.scene.entities.find(e=>e.id==="bach_ngung_bang");
const tx=bnb?bnb.x :1300;
const ty=bnb?bnb.y :1115;
this.fx.yangGuFlight={
sx:this.player.x + 12,sy:this.player.y,
mx:(this.player.x + tx)/2,my:(this.player.y + ty)/2,
progress:0
};
this._setMovementLock("Cắt Cảnh: Bắn Dương Cổ Thu Ngược Về Tay Phải!",true);
this._renderCauldronPanel();
this._spawnFloatText(this.player.x,this.player.y - 36,"☀️ Bắn Dương Cổ Nửa Đường...","#ffd700");
},
_finishYangGuExpose() {
const pr=this.progress;
if (!pr) return;
this._playSfx("shatter");
pr.hallFrozen=false;
pr.standoffExposed=true;
pr.stageStep=16;
this.fx.shake=11;this.fx.flashAlpha=0.58;
this._loadWorldImmediate("bronze_hall",1300,985);
this.player.facing="down";
this._spawnBurst(1300,1115,"#74eaff",45);

const setB=(id,x,y,f,bub)=>{
const e=this.scene&&this.scene.entities.find(item=>item.id===id);
if (!e) return;
e.x=x;e.y=y;if (f) e.facing=f;
if (bub) {e.bubble=bub;e.bubbleTimer=5.0;}
};
setB("bach_ngung_bang",1240,1120,"up","Ngươi... tại sao ngươi phát hiện ra mọi thứ?!");
setB("thiet_nhuoc_nam",1365,1155,"up","Phương Nguyên! Hôm nay ngươi có mọc cánh cũng khó thoát!");
setB("viem_quan",1505,985,"left","Luyện chế Tiên cổ? Không nghĩ tới lại náo nhiệt như vậy!");
const bq=this.scene&&this.scene.entities.find(e=>e.id==="ba_quy");
if (bq) {bq.bubble="Huhu... Chàng thanh niên, chúng ta luyện chế Tiên cổ thất bại rồi!";bq.bubbleTimer=6.5;}

this._clearMovementLock();
this._setTicker("⚔️ ĐỐI ĐẦU NỘI ĐIỆN: Bạch Ngưng Băng, Thiết Nhược Nam, bốn vị Trưởng Lão Thiết Gia và Viêm Quân đang vây kín! Lại gần Địa Linh Bá Quy [E]!");
this._updateQuestHUD();
this._renderCauldronPanel();

this._openDialogue(
"😏 \"Bạch Ngưng Băng, Ngươi Diễn Đủ Chưa?\"",
"Bóc Trần Màn Phản Bội Tại Thanh Đồng Đại Điện",
"<strong>Dương Cổ</strong> bay được một nửa đột nhiên vòng ngược rơi về tay phải ngươi! Tay trái ngươi nâng <strong>🌺 Bán Thành Phẩm Cổ Không Khiếu Thứ Hai</strong> chống cự hàn khí rồi ngửa đầu cười dài:<br><br><em>\"Bạch Ngưng Băng, ngươi diễn đủ chưa? Hợp tác với Thiết gia, vui quá nhỉ? Trong thành Thương Gia, ngươi cố ý bại trước Viêm Đột, nhờ Tố Thủ Y Sư thoát Cổ Thề Độc rồi lén liên lạc Thiết Nhược Nam; trên núi Tam Xoa lại cùng bốn vị trưởng lão Thiết gia giăng bẫy gieo Cổ Định Tinh — ngươi cho rằng ta không biết sao?\"</em><br><br>Băng sương lập tức ngừng tan! <strong>Bạch Ngưng Băng</strong> chết lặng! <strong>Thiết Nhược Nam</strong> cùng 4 vị Trưởng Lão Thiết Gia phá băng lao ra, còn <strong>Viêm Quân</strong> cũng thản nhiên bước vào điện! Lúc này <strong>Địa Linh Bá Quy</strong> đang nước mắt giàn giụa bên Cửu Long Thanh Đồng Đỉnh — hãy đi lại đối đáp với họ rồi truyền âm thuyết phục <strong>Địa Linh Bá Quy [E]</strong>!",
[{label:"🐢 Mở Di Chuyển Nội Điện — Đối Đáp & Thuyết Phục Địa Linh Bá Quy!",primary:true}]
);
},
_startBaGuiPersuasionDialogue() {
this._openDialogue(
"🐢 Địa Linh Bá Quy (Khóc Lóc Tuyệt Vọng)",
"Truyền Âm Bí Mật Trong Đầu",
"<strong>Địa Linh Bá Quy nước mắt rơi đầy mặt:</strong> \"Sẽ vô dụng thôi... Giết bọn họ sẽ tốn hết tiên nguyên, phúc địa có quá nhiều lỗ thủng, không bao lâu nữa sẽ sụp đổ hoàn toàn. Chàng thanh niên, chúng ta luyện chế Cổ Không Khiếu Thứ Hai thất bại rồi!\"<br><br><strong>Ngươi bình tĩnh truyền âm:</strong> \"Bá Quy, luyện cổ lần này quả thực thất bại — nhưng chỉ là thất bại tạm thời! Sau khi ngươi chết, chỉ một mình ta biết rõ bí phương, lại đang cầm bán thành phẩm Cổ Không Khiếu Thứ Hai trong tay. Cho nên ngươi nhất định phải bảo vệ ta!\"",
[
{
label:"📖 \"Bá Quy, Ngươi Còn Nhớ Điển Tích Thái Nhật Dương Mãng Trong Nhân Tổ Truyện Không?!\"",
primary:true,
onClick:()=>{
this._openDialogue(
"🐢 Địa Linh Bá Quy (Sửng Sốt)",
"Lật Quân Bài Nghịch Thiên!",
"<strong>Địa Linh Bá Quy đoán ra ý ngươi, giọng lưỡng lự:</strong> \"Ngươi muốn nói là luyện chế con Tiên Cổ Không Gian Đạo kia sao?! Không, không được! Còn thiếu điều kiện quan trọng nhất không thể thỏa mãn — đầu tiên ngươi cần có <strong>Ánh Sáng Vinh Quang của Thái Cổ</strong>!\"<br><br>Ngươi âm thầm cộng hưởng tầm nhìn với Bá Quy nhìn thấu tình hình bên ngoài điện — đúng khoảnh khắc <strong>Tiêu Mang</strong> đang bị <strong>Khuyển Hoàng Anh Minh</strong> quấn lấy mất hết kiên nhẫn bay thẳng lên bầu trời!<br><br><strong>Ngươi ngửa mặt cười to, chỉ thẳng lên đỉnh Thanh Đồng Đại Điện:</strong> <em>\"Ha ha ha! Ngươi nhìn đi — ÁNH SÁNG ĐẾN RỒI!!\"</em>",
[{label:"🌊 Chuyển Cảnh Cộng Hưởng — Xem Tiêu Mang Tung THIÊN BỘC QUANG HÀ!!",primary:true,onClick:()=>this._playThienBocQuangHaCutscene()}]
);
}
}
]
);
},
_playThienBocQuangHaCutscene() {
const enterMidAirRefinement=()=>{
this.progress.hallRoofShattered=true;
this.resonanceView=false;
this.fx.flashAlpha=0.95;
this.fx.shake=12;
// Nhân vật ĐÃ bay vút lên giữa lòng Thiên Bộc Quang Hà trong đoạn phim rồi -> vào thẳng màn phá Vô Cực Sưu Tỏa & luyện Định Tiên Du!
this._initSkyLightRiverState();
};
if (this.cinema) {
this.cinema.play("thien_boc_quang_ha",enterMidAirRefinement);
return;
}
enterMidAirRefinement();
},
_transitionToSkyLightRiver() {
const W=global.ThreeKingsWorlds;
const meta=W.WORLD_META.sky_light_river;
if (!meta|| !this._screen) return;
this.resonanceView=false;
this._playSfx("teleport");
this._setMovementLock("Đang Khởi Động Không Gian Trên Cao: Thiên Bộc Quang Hà...",true);
const curtain=this._screen.querySelector("#tk-world-curtain");
const titleEl=this._screen.querySelector("#tk-curtain-title");
const subEl=this._screen.querySelector("#tk-curtain-sub");
const fillEl=this._screen.querySelector("#tk-curtain-fill");
if (titleEl) titleEl.textContent=meta.name;
if (subEl) subEl.textContent=meta.lore;
if (fillEl) fillEl.style.width="0%";
if (curtain) curtain.classList.remove("hidden");
this.transition={
worldId:"sky_light_river",isSkyWorld:true,
t:0,duration:1.15,swapped:false,
onArrived:()=>this._initSkyLightRiverState()
};
},
_initSkyLightRiverState() {
const pr=this.progress;
if (!pr) return;
this._playSfx("shatter");
pr.stageStep=17;
pr.skyMode=true;
pr.hallRoofShattered=true;
this.resonanceView=false;
this._clearMovementLock();

const vh=window.innerHeight||720;
pr.sky={
stage:2, // Bắt đầu thẳng ở giữa lòng Thiên Bộc Quang Hà: 2: Phá Vô Cực Sưu Tỏa -> 3: Giữ Kén hấp thu & 2x Cổ Tam Canh -> 4: Cổ Trăm Trận Trăm Thắng -> 5: Định Tiên Du ra đời!
px:0,
py:vh*0.46,
altitude:100,
armor:100,
kimHaCd:0,
kimHaTimer:0,
surges:[],
surgeSpawnTimer:0.65,
chainsTimer:9.5,
chainsMax:9.5,
cocoonAbsorb:0,
riverCut:false,
cutCountdown:9.0,
riverTopY:0,
instability:0,
stoneArc:null,
hatchedTimer:0,
crowdBubbles:[
{speaker:"Thiết Nhược Nam",text:"TỨ LÃO!! Không thể để hắn đạt được — mau thi triển Vô Cực Sưu Tỏa!!",color:"#ffd700",life:4.6,maxLife:4.6},
{speaker:"Thiết Gia Tam Lão",text:"Đã rõ! Bốn phương Đông Tây Nam Bắc — VÔ CỰC SƯU TỎA!!",color:"#e2bf75",life:4.6,maxLife:4.6}
],
crowdTimer:1.4,
t:0
};

const zLbl=this._screen&&this._screen.querySelector("#tk-zone-name");
const mLbl=this._screen&&this._screen.querySelector("#tk-minimap-lbl");
if (zLbl) zLbl.textContent="Lòng Thiên Bộc Quang Hà (Luyện Tiên Cổ)";
if (mLbl) mLbl.textContent="Luyện Định Tiên Du";
this._setTicker("⛓️ NGUY HIỂM! Cổ Thần Du và Cổ Bích Không đã ở trong tay, nhưng Thiết Gia Tứ Lão vừa tung 【Vô Cực Sưu Tỏa】 khóa Cổ Định Tinh trên cẳng tay trái! Bấm [J] NGAY!!");
this._updateQuestHUD();
this._renderCauldronPanel();
},
_renderSkyPanelHTML(panel) {
const sk=this.progress.sky;
if (!sk) return;
const armCol=sk.armor>45?"#ffd700" :(sk.armor>20?"#ff9f43" :"#ff3b30");
let rightBar="";
let actionBtnHtml="";
if (sk.stage===1) {
rightBar=`<div class="tk-gauge-item"><div class="bar-label"><span>🦅 Độ Cao Bay Ngược Thiên Bộc Quang Hà</span><strong id="tk-sky-m-lbl" style="color:#7ef7c4">${Math.round(sk.altitude)}%</strong></div><div class="progress-track"><div id="tk-sky-m-fill" class="progress-fill" style="width:${Math.round(sk.altitude)}%;background:linear-gradient(90deg,#3b8beb,#7ef7f0);"></div></div></div>`;
actionBtnHtml=`<div class="action-grid-2"><button id="tk-sky-boost" class="btn-primary" ${sk.kimHaCd>0?"disabled" :""}>✨ Thúc Cổ Kim Hà Vọt Lên & Bất Bại${sk.kimHaCd>0?` (${sk.kimHaCd.toFixed(1)}s)` :" [K]"}</button><div class="sub-text" style="display:flex;align-items:center;justify-content:center;color:#ffeaa7;">🎮 WASD / Joystick / Kéo màn hình né Quang Lưu & hứng Tia Sáng!</div></div>`;
} else if (sk.stage===2) {
const cPct=Math.max(0,Math.min(100,(sk.chainsTimer/sk.chainsMax)*100));
rightBar=`<div class="tk-gauge-item"><div class="bar-label"><span>⛓️ Vô Cực Sưu Tỏa Đang Siết Chặt Cẳng Tay Trái!</span><strong id="tk-sky-m-lbl" style="color:#ff5252">${sk.chainsTimer.toFixed(1)}s</strong></div><div class="progress-track"><div id="tk-sky-m-fill" class="progress-fill" style="width:${cPct}%;background:#ff5252;"></div></div></div>`;
actionBtnHtml=`<button id="tk-sky-act" class="btn-primary momentum-btn-ready" style="width:100%;padding:11px;font-size:13.5px;border-color:#38e8a8;color:#7ef7c4;">🦋 PHÓNG CỔ THẦN DU ĐÂM CẲNG TAY TRÁI NUỐT CỔ ĐỊNH TINH → NHẬP CỔ BÍCH KHÔNG KẾT KÉN TẰM! [J]</button>`;
} else if (sk.stage===3&& !sk.riverCut) {
rightBar=`<div class="tk-gauge-item"><div class="bar-label"><span>🟢 Kén Tằm Hấp Thu Ánh Sáng Vinh Quang Thái Cổ</span><strong id="tk-sky-m-lbl" style="color:#38e8a8">${Math.round(sk.cocoonAbsorb)}%</strong></div><div class="progress-track"><div id="tk-sky-m-fill" class="progress-fill" style="width:${Math.round(sk.cocoonAbsorb)}%;background:linear-gradient(90deg,#1d8348,#38e8a8);"></div></div></div>`;
actionBtnHtml=`<div class="action-grid-2"><button id="tk-sky-boost" class="btn-primary" ${sk.kimHaCd>0?"disabled" :""}>✨ Thúc Cổ Kim Hà Ổn Định Vị Trí${sk.kimHaCd>0?` (${sk.kimHaCd.toFixed(1)}s)` :" [K]"}</button><div class="sub-text" style="display:flex;align-items:center;justify-content:center;color:#7ef7c4;">☀️ Giữ thân ở giữa dòng Thiên Bộc Quang Hà để Kén Tằm hấp thu nhanh!</div></div>`;
} else if (sk.stage===3&&sk.riverCut) {
const tPct=Math.max(0,Math.min(100,(sk.cutCountdown/9.0)*100));
rightBar=`<div class="tk-gauge-item"><div class="bar-label"><span>⚠️ TIÊU MANG ĐÃ CẮT THIÊN BỘC QUANG HÀ! (3 Nhịp Thở!)</span><strong id="tk-sky-m-lbl" style="color:#ff5252">${sk.cutCountdown.toFixed(1)}s</strong></div><div class="progress-track"><div id="tk-sky-m-fill" class="progress-fill" style="width:${tPct}%;background:#ff5252;"></div></div></div>`;
actionBtnHtml=`<button id="tk-sky-act" class="btn-primary momentum-btn-ready" style="width:100%;padding:11px;font-size:14px;border-color:#ffd700;">⏳ "CỔ TAM CANH! CỔ TAM CANH!" — THỨC TỈNH KÉN TẰM TĂNG TỐC THỜI GIAN GẤP 9 LẦN! [J]</button>`;
} else if (sk.stage===4) {
rightBar=`<div class="tk-gauge-item"><div class="bar-label"><span>☢️ Áp Lực Kén Tiên Cổ Tăng Tốc x9 Sắp Tự Nổ!</span><strong id="tk-sky-m-lbl" style="color:#ff5252">${Math.round(sk.instability)}%</strong></div><div class="progress-track"><div id="tk-sky-m-fill" class="progress-fill" style="width:${Math.min(100,Math.round(sk.instability))}%;background:linear-gradient(90deg,#ff9f43,#ff3b30);"></div></div></div>`;
actionBtnHtml=`<button id="tk-sky-act" class="btn-primary momentum-btn-ready" style="width:100%;padding:12px;font-size:14.5px;border-color:#38e8a8;color:#7ef7c4;">🪨 NÉM CỔ TRĂM TRẬN TRĂM THẮNG VÀO KÉN TẰM — MỘT LẦN TẤT THÀNH ĐỊNH TIÊN DU!! [J]</button>`;
} else {
rightBar=`<div class="tk-gauge-item"><div class="bar-label"><span>🦋 Lục Chuyển Tiên Cổ ĐỊNH TIÊN DU</span><strong style="color:#7ef7c4">ĐÃ THÀNH HÌNH!</strong></div><div class="progress-track"><div class="progress-fill" style="width:100%;background:#38e8a8;"></div></div></div>`;
actionBtnHtml=`<p class="sub-text" style="text-align:center;color:#7ef7c4;margin:4px 0;">✨ Kén tằm vỡ ra — Hồ Điệp Ngọc Bích Định Tiên Du đang bay lượn quanh thân ngươi...</p>`;
}

panel.innerHTML=`
<div class="tk-gauges-grid" style="margin-bottom:7px;">
<div class="tk-gauge-item">
<div class="bar-label"><span>🛡️ Cổ Kim Thang (Hoàng Kim Hộ Thể)</span><strong id="tk-sky-arm-lbl" style="color:${armCol}">${Math.ceil(sk.armor)}%</strong></div>
<div class="progress-track"><div id="tk-sky-arm-fill" class="progress-fill" style="width:${Math.max(0,Math.min(100,sk.armor))}%;background:${armCol};"></div></div>
</div>
${rightBar}
</div>
${actionBtnHtml}
`;
const bBoost=panel.querySelector("#tk-sky-boost");
if (bBoost) bBoost.addEventListener("click",()=>this._triggerSkyKimHaBoost());
const bAct=panel.querySelector("#tk-sky-act");
if (bAct) bAct.addEventListener("click",()=>this._triggerSkyAction());
},
_triggerSkyKimHaBoost() {
const pr=this.progress;
if (!pr|| !pr.skyMode|| !pr.sky) return;
const sk=pr.sky;
if (sk.kimHaCd>0||sk.stage>=5) return;
this._playSfx("dash");
sk.kimHaCd=2.4;sk.kimHaTimer=1.15;
if (sk.stage===1) sk.altitude=Math.min(100,sk.altitude + 11);
else if (sk.stage===3&& !sk.riverCut) sk.cocoonAbsorb=Math.min(70,sk.cocoonAbsorb + 8);
const vw=window.innerWidth;
this._spawnBurst(vw/2 + sk.px,sk.py,"#ffd700",20);
this._spawnFloatText(vw/2 + sk.px,sk.py - 36,"✨ CỔ KIM HÀ — GIỮ VỮNG LÒNG THÁC & TĂNG HẤP THU!","#ffd700");
this._renderCauldronPanel();
},
_triggerSkyAction() {
const pr=this.progress;
if (!pr|| !pr.skyMode|| !pr.sky) return;
const sk=pr.sky;
const vw=window.innerWidth;
const cx=vw/2 + sk.px;

if (sk.stage===2) {
this._playSfx("victory");
sk.stage=3;sk.cocoonAbsorb=14;
this.fx.flashAlpha=0.72;this.fx.shake=12;
this._spawnBurst(cx,sk.py - 20,"#38e8a8",44);
this._spawnFloatText(cx,sk.py - 48,"🦋 THẦN DU NUỐT CỔ ĐỊNH TINH → NHẬP CỔ BÍCH KHÔNG KẾT KÉN TẰM!","#7ef7c4");
this._pushSkyCrowdBubble("Thiết Gia Đại Lão","PHỤT!! Mất liên hệ Cổ Định Tinh rồi!!","#ff6b6b");
this._pushSkyCrowdBubble("Thiết Gia Nhị Lão","Phụt! Xiềng xích bị thác ánh sáng ăn mòn mất rồi!","#ff8a8a");
this._pushSkyCrowdBubble("Phong Thiên Ngữ","Không thể nào... Hắn đang luyện cổ ngay trong sát chiêu!!","#7ef7f0");
this._setTicker("🟢 KÉN TẰM ĐÃ THÀNH HÌNH! Giữ thân ở giữa dòng Thiên Bộc Quang Hà để Kén Tằm hấp thu Ánh Sáng Vinh Quang Thái Cổ!");
this._renderCauldronPanel();
return;
}

if (sk.stage===3&&sk.riverCut) {
this._playSfx("enslave");
sk.stage=4;sk.instability=26;
this.fx.flashAlpha=0.65;this.fx.shake=10;
this._spawnBurst(cx,sk.py - 50,"#fff2a6",42);
this._spawnFloatText(cx,sk.py - 72,"⏳ \"CỔ TAM CANH! CỔ TAM CANH!\" — THỜI GIAN TĂNG GẤP 9 LẦN!!","#ffd700");
this._pushSkyCrowdBubble("Phong Thiên Ngữ","Uống rượu độc giải khát!! Kén Tiên Cổ phát triển quá nhanh sắp TỰ NỔ TUNG RỒI!!","#ff6b6b");
this._setTicker("☢️ KÉN TIÊN CỔ TĂNG TỐC 9 LẦN SẮP TỰ NỔ TUNG! Ném ngay 🪨 Cổ Trăm Trận Trăm Thắng [J] để một lần tất thành!!");
this._renderCauldronPanel();
return;
}

if (sk.stage===4&& !sk.stoneArc) {
this._playSfx("victory");
sk.stoneArc={sx:cx + 26,sy:sk.py + 12,tx:cx,ty:sk.py - 56,p:0};
this._spawnFloatText(cx,sk.py - 30,"🪨 NÉM CỔ TRĂM TRẬN TRĂM THẮNG!!","#7ef7c4");
return;
}

this._triggerSkyKimHaBoost();
},
_pushSkyCrowdBubble(speaker,text,color="#ffeaa7") {
if (!this.progress|| !this.progress.sky) return;
const list=this.progress.sky.crowdBubbles;
list.push({speaker,text,color,life:4.2,maxLife:4.2});
if (list.length>3) list.shift();
},
_failSkyFlight(reason) {
this._playSfx("warning");
this.fx.shake=14;this.fx.flashAlpha=0.65;
this._openDialogue(
"💥 Thất Bại Khi Luyện Định Tiên Du — Kích Hoạt Xuân Thu Thiền?",
"Thử Lại Ngay Khoảnh Khắc Phá Vô Cực Sưu Tỏa",
`<span style="color:#ffb3b3;">${_esc(reason)}</span><br><br>Trong khoảnh khắc sinh tử, <strong>Xuân Thu Thiền</strong> khẽ rung cánh đưa ngươi quay lại đúng khoảnh khắc vừa bay vào lòng <strong>Thiên Bộc Quang Hà</strong> với <strong>Cổ Thần Du</strong> & <strong>Cổ Bích Không</strong> trong tay!`,
[
{label:"🦗 Thử Lại Ngay (Phá Vô Cực Sưu Tỏa & Luyện Định Tiên Du)!",primary:true,onClick:()=>this._initSkyLightRiverState()},
{label:"🎬 Xem Lại Đoạn Phim Thiên Bộc Quang Hà",primary:false,onClick:()=>this._playThienBocQuangHaCutscene()},
{label:"🏯 Rút Lui Về Đại Bản Doanh",primary:false,onClick:()=>this.close(true)}
]
);
},
_updateSkyFlight(dt) {
const pr=this.progress;
const sk=pr.sky;
const fx=this.fx;
if (!sk) return;
sk.t +=dt;
if (this.dialogueOpen) return;

const vw=window.innerWidth;const vh=window.innerHeight;
const riverHalf=Math.min(185,vw*0.26);

if (sk.kimHaCd>0) sk.kimHaCd=Math.max(0,sk.kimHaCd - dt);
if (sk.kimHaTimer>0) sk.kimHaTimer=Math.max(0,sk.kimHaTimer - dt);

// Steering (WASD / Arrows / Joystick / Pointer Drag — locked once Stage 5 hatched!)
let mx=0;let my=0;
if (sk.stage<5) {
const _skm=(act,def)=>global.vanCoSettings?global.vanCoSettings.getKeybind(act) :def;
if (this._keys[_skm("moveLeft","KeyA")]||this._keys["ArrowLeft"]) mx -=1;
if (this._keys[_skm("moveRight","KeyD")]||this._keys["ArrowRight"]) mx +=1;
if (this._keys[_skm("moveUp","KeyW")]||this._keys["ArrowUp"]) my -=1;
if (this._keys[_skm("moveDown","KeyS")]||this._keys["ArrowDown"]) my +=1;
if (this._joy.active&&(Math.abs(this._joy.dx)>0.08||Math.abs(this._joy.dy)>0.08)) {mx=this._joy.dx;my=this._joy.dy;}
else if (this._skyPointer&&this._skyPointer.active) {
const dx=(this._skyPointer.x - vw/2) - sk.px;const dy=this._skyPointer.y - sk.py;
if (Math.abs(dx)>8) mx=Math.max(-1,Math.min(1,dx/55));
if (Math.abs(dy)>8) my=Math.max(-1,Math.min(1,dy/55));
}
const steerSpd=sk.kimHaTimer>0?430 :310;
sk.px=Math.max(-riverHalf + 26,Math.min(riverHalf - 26,sk.px + mx*steerSpd*dt));
const pushDown=(sk.stage===3&& !sk.riverCut&&sk.kimHaTimer<=0)?38 :0;
sk.py=Math.max(vh*0.26,Math.min(vh*0.72,sk.py + (my*240 + pushDown)*dt));
}

// Falling waterfall surges & uplift orbs (Stage 1 & pre-cut Stage 3)
if (sk.stage===1||(sk.stage===3&& !sk.riverCut)) {
sk.surgeSpawnTimer -=dt;
if (sk.surgeSpawnTimer<=0) {
sk.surgeSpawnTimer=sk.stage===1?0.58 :0.64;
const isBonus=Math.random()<0.35;
sk.surges.push({x:(Math.random()*2 - 1)*(riverHalf - 28),y:-24,vy:isBonus?(205 + Math.random()*70) :(265 + Math.random()*110),r:isBonus?15 :(18 + Math.random()*8),isBonus});
}
const playerScreenX=vw/2 + sk.px;
for (let i=sk.surges.length - 1;i>=0;i--) {
const s=sk.surges[i];s.y +=s.vy*dt;
const sx=vw/2 + s.x;
if (Math.hypot(sx - playerScreenX,s.y - sk.py)<=s.r + 22) {
if (s.isBonus) {
this._playSfx("loot");sk.armor=Math.min(100,sk.armor + 6);
if (sk.stage===1) sk.altitude=Math.min(100,sk.altitude + 10);
else if (sk.stage===3) sk.cocoonAbsorb=Math.min(70,sk.cocoonAbsorb + 9);
this._spawnBurst(sx,s.y,"#7ef7c4",12);this._spawnFloatText(sx,s.y - 16,sk.stage===1?"+10% Độ Cao!" :"+9% Hấp Thu!","#7ef7c4");
} else if (sk.kimHaTimer<=0) {
this._playSfx("punch");sk.armor=Math.max(0,sk.armor - 12);fx.shake=8;
this._spawnBurst(sx,s.y,"#ff9f43",14);this._spawnFloatText(sx,s.y - 16,"💥 Quang Lưu Va Đập! -12% Kim Thang","#ff8a8a");
}
sk.surges.splice(i,1);continue;
}
if (s.y>vh + 40) sk.surges.splice(i,1);
}
} else {
sk.surges=[];
}

if (sk.stage<=3&& !sk.riverCut) {
sk.armor=Math.max(0,sk.armor - (sk.kimHaTimer>0?0.6 :2.4)*dt);
if (sk.armor<=0) {this._failSkyFlight("Lớp hoàng kim Cổ Kim Thang đã bị sát chiêu Ngũ Chuyển Thiên Bộc Quang Hà rửa sạch hoàn toàn!");return;}
}

if (sk.stage===1) {
sk.altitude=Math.min(100,sk.altitude + ((my< -0.2)?6.5 :2.9)*dt);
sk.crowdTimer -=dt;
if (sk.crowdTimer<=0) {
sk.crowdTimer=2.7;
const lines=[
["Thiết Nhược Nam","Rốt cuộc hắn muốn làm gì? Sao lại bay thẳng nghênh đón sát chiêu?!","#ffd700"],
["Viêm Quân","Tiểu Thú Vương nghĩ quẩn muốn tìm cái chết sao?!","#ff9f43"],
["Tiêu Mang","Hả? Sao lại có tên quái nhân bay lên đỡ lấy sát chiêu của ta?!","#fff2a6"],
["Dịch Hỏa","Chiến sĩ Hoàng Kim Kiêu Trúc?! Hắn là thần thánh phương nào?!","#ff6b35"],
["Ma Vô Thiên","Có thể luyện cổ ngay bên trong sát chiêu, thật sự gan to bằng trời!","#c56cf0"],
["Bạch Ngưng Băng","Không đúng! Ta hiểu rõ hắn — tuyệt đối không thể để hắn đạt được!!","#74eaff"]
];
const pick=lines[Math.floor(Math.random()*lines.length)];
this._pushSkyCrowdBubble(pick[0],pick[1],pick[2]);
}
if (sk.altitude>=100) {
sk.stage=2;sk.chainsTimer=sk.chainsMax;this._playSfx("shatter");fx.shake=11;
this._pushSkyCrowdBubble("Thiết Nhược Nam","TỨ LÃO!! Mau thi triển Vô Cực Sưu Tỏa!!","#ffd700");
this._pushSkyCrowdBubble("Thiết Gia Tam Lão","Đã rõ! Bốn phương Đông Tây Nam Bắc — VÔ CỰC SƯU TỎA!!","#e2bf75");
this._setTicker("⛓️ NGUY HIỂM! Cổ Thần Du và Cổ Bích Không đã ở trong tay, nhưng Thiết Gia Tứ Lão vừa tung 【Vô Cực Sưu Tỏa】 khóa Cổ Định Tinh trên cẳng tay trái! Bấm [J] NGAY!!");
this._renderCauldronPanel();
}
} else if (sk.stage===2) {
sk.chainsTimer=Math.max(0,sk.chainsTimer - dt);
if (sk.chainsTimer<=0) {this._failSkyFlight("Bốn sợi xiềng xích Vô Cực Sưu Tỏa đã siết chặt Cổ Định Tinh trên cẳng tay trái kéo ngươi rơi khỏi Thiên Bộc Quang Hà!");return;}
} else if (sk.stage===3) {
if (!sk.riverCut) {
const inCore=Math.abs(sk.px)<riverHalf*0.55;
sk.cocoonAbsorb=Math.min(70,sk.cocoonAbsorb + (inCore?7.2 :3.2)*dt);
sk.crowdTimer -=dt;
if (sk.crowdTimer<=0) {
sk.crowdTimer=2.5;
const lines=[
["Lý Nhàn","Đợi một chút! Tình cảnh này đã được ghi chép trong Nhân Tổ Truyện!!","#85c1e9"],
["Dực Trùng","Thái Nhật Dương Mãng!! Chẳng lẽ hắn đang luyện Tiên Cổ Định Tiên Du?!","#4ce6ff"],
["Phong Thiên Ngữ","Định Tiên Du! Không thể ngờ đời này ta được tận mắt thấy luyện chế Tiên Cổ!!","#7ef7f0"],
["Hồ Mị Nhi","Người lông xung quanh đều quỳ rạp sùng bái hết rồi kìa!!","#ff85a2"]
];
const pick=lines[Math.floor(Math.random()*lines.length)];
this._pushSkyCrowdBubble(pick[0],pick[1],pick[2]);
}
if (sk.cocoonAbsorb>=70) {
sk.riverCut=true;sk.cutCountdown=9.0;this._playSfx("shatter");fx.shake=12;
this._pushSkyCrowdBubble("Tiêu Mang","Muốn mượn sức mạnh của ta luyện thành Tiên Cổ à? Hừ! CẮT DÒNG!!","#fff2a6");
this._pushSkyCrowdBubble("Phong Thiên Ngữ","KHÔNG!! Chỉ còn ba nhịp thở, tuyệt đối không kịp luyện thành Tiên Cổ!!","#ff6b6b");
this._setTicker("⚠️ TIÊU MANG ĐÃ CẮT ĐỨT THIÊN BỘC QUANG HÀ! Chỉ còn 3 nhịp thở — bấm [J] tung 【2x Cổ Tam Canh】 tăng tốc thời gian gấp 9 lần ngay!!");
this._renderCauldronPanel();
}
} else {
sk.cutCountdown=Math.max(0,sk.cutCountdown - dt);
sk.riverTopY=Math.min(vh*0.65,(1 - sk.cutCountdown/9.0)*vh*0.65);
if (sk.cutCountdown<=0) {this._failSkyFlight("Quá 3 nhịp thở! Thác ánh sáng Thiên Bộc Quang Hà đã tắt lịm mà ngươi chưa kịp tung 2 con Cổ Tam Canh!");return;}
}
} else if (sk.stage===4) {
if (sk.stoneArc) {
sk.stoneArc.p +=dt*2.4;
if (sk.stoneArc.p>=1) {
sk.stoneArc=null;sk.stage=5;sk.hatchedTimer=0;sk.armor=0;
pr.hasDinhTienDu=true;this._playSfx("victory");fx.flashAlpha=1.0;fx.shake=14;
const cx=vw/2 + sk.px;
this._spawnBurst(cx,sk.py - 56,"#38e8a8",70);this._spawnBurst(cx,sk.py - 56,"#ffd700",40);
this._setMovementLock("Cắt Cảnh: Lục Chuyển Tiên Cổ ĐỊNH TIÊN DU Ra Đời!",true);
this._pushSkyCrowdBubble("Phong Thiên Ngữ","KHÔNG THỂ NÀO!! Khí tức Tiên Cổ kỳ tích ổn định rồi — ĐỊNH TIÊN DU RA ĐỜI!!","#7ef7c4");
this._pushSkyCrowdBubble("Ma Vô Thiên","Hắn... là Tiểu Thú Vương!!","#c56cf0");
this._pushSkyCrowdBubble("Hồ Mị Nhi","Thần thoại đang tái diễn trước mắt sao?!","#ff85a2");
this._pushSkyCrowdBubble("Bạch Ngưng Băng","Phương Nguyên...!!","#74eaff");
this._renderCauldronPanel();this._updateQuestHUD();
}
} else {
sk.instability=Math.min(100,sk.instability + 11.2*dt);fx.shake=Math.max(fx.shake,3.2);
if (sk.instability>=100) {this._failSkyFlight("Kén Tiên Cổ tăng tốc 9 lần quá bất ổn đã TỰ NỔ TUNG ngay trước mắt Phong Thiên Ngữ! Hãy ném Cổ Trăm Trận Trăm Thắng nhanh hơn!");return;}
}
} else if (sk.stage===5) {
sk.hatchedTimer +=dt;
if (sk.hatchedTimer>=3.0&&pr.stageStep===17) {
this._completePart4ImmortalGuBorn();
}
}

for (let i=sk.crowdBubbles.length - 1;i>=0;i--) {sk.crowdBubbles[i].life -=dt;if (sk.crowdBubbles[i].life<=0) sk.crowdBubbles.splice(i,1);}
for (let i=fx.particles.length - 1;i>=0;i--) {const pt=fx.particles[i];pt.x +=pt.vx*dt;pt.y +=pt.vy*dt;pt.life -=dt;if (pt.life<=0) fx.particles.splice(i,1);}
for (let i=fx.floatingTexts.length - 1;i>=0;i--) {const ft=fx.floatingTexts[i];ft.y -=30*dt;ft.life -=dt;if (ft.life<=0) fx.floatingTexts.splice(i,1);}

// Fast DOM sync
const aLbl=this._screen&&this._screen.querySelector("#tk-sky-arm-lbl");
const aFill=this._screen&&this._screen.querySelector("#tk-sky-arm-fill");
const mLbl=this._screen&&this._screen.querySelector("#tk-sky-m-lbl");
const mFill=this._screen&&this._screen.querySelector("#tk-sky-m-fill");
const bBoost=this._screen&&this._screen.querySelector("#tk-sky-boost");
if (aLbl) aLbl.textContent=`${Math.ceil(sk.armor)}%`;
if (aFill) aFill.style.width=`${Math.max(0,Math.min(100,sk.armor))}%`;
if (bBoost) {bBoost.disabled=sk.kimHaCd>0;bBoost.textContent=`✨ Thúc Cổ Kim Hà${sk.kimHaCd>0?` (${sk.kimHaCd.toFixed(1)}s)` :" [K]"}`;}
if (mLbl&&mFill) {
if (sk.stage===1) {mLbl.textContent=`${Math.round(sk.altitude)}%`;mFill.style.width=`${Math.round(sk.altitude)}%`;}
else if (sk.stage===2) {mLbl.textContent=`${sk.chainsTimer.toFixed(1)}s`;mFill.style.width=`${Math.max(0,(sk.chainsTimer/sk.chainsMax)*100)}%`;}
else if (sk.stage===3&& !sk.riverCut) {mLbl.textContent=`${Math.round(sk.cocoonAbsorb)}%`;mFill.style.width=`${Math.round(sk.cocoonAbsorb)}%`;}
else if (sk.stage===3&&sk.riverCut) {mLbl.textContent=`${sk.cutCountdown.toFixed(1)}s`;mFill.style.width=`${Math.max(0,(sk.cutCountdown/9.0)*100)}%`;}
else if (sk.stage===4) {mLbl.textContent=`${Math.round(sk.instability)}%`;mFill.style.width=`${Math.min(100,Math.round(sk.instability))}%`;}
}
},
_completePart4ImmortalGuBorn() {
const pr=this.progress;
pr.stageStep=18;
this._awardPart4Rewards();
this._renderCauldronPanel();
this._updateQuestHUD();
this._setTicker("🦋 LỤC CHUYỂN TIÊN CỔ ĐỊNH TIÊN DU ĐÃ RA ĐỜI! Toàn bộ chiến trường chết lặng ngước nhìn Tiểu Thú Vương lơ lửng trên đôi cánh đen tan nát!");

this._openDialogue(
"🦋 LỤC CHUYỂN TIÊN CỔ — ĐỊNH TIÊN DU RA ĐỜI!",
"Hoàn Tất Phần 4 • Sẵn Sàng Cho Phần 5 (Đại Kết Cục)",
"Kén tằm vỡ tan! Một con <strong>Hồ Điệp trong suốt ánh màu xanh lục ngọc bích — Lục Chuyển Tiên Cổ ĐỊNH TIÊN DU</strong> — bay ra lượn vòng quanh thân ngươi, mỗi lần vỗ cánh đều tỏa lục quang dịu nhẹ đẹp không sao tả xiết!<br><br>Lớp hoàng kim <strong>Cổ Kim Thang</strong> tiêu tán hết, đôi cánh đen <strong>Cổ Cốt Dực</strong> sau lưng tan nát để lộ chân thân <strong>Tiểu Thú Vương Phương Nguyên</strong>! Bên dưới, <strong>Tiêu Mang</strong> trợn tròn mắt, <strong>Ma Vô Thiên</strong> ngớ người, <strong>Hồ Mị Nhi</strong>, <strong>Lý Nhàn</strong>, <strong>Dịch Hỏa</strong>, <strong>Bạch Ngưng Băng</strong> và <strong>Thiết Nhược Nam</strong> đều chết lặng như tượng đá!<br><br><strong>Địa Linh Bá Quy truyền âm thán phục:</strong> <em>\"Ngươi thật sự luyện thành Cổ Định Tiên Du, khá lắm! Bên trong đỉnh đồng còn lại chút Thanh Đề Tiên Nguyên cuối cùng để thức tỉnh nó. Trước khi ly biệt, ngươi muốn đi nơi nào và còn lời gì muốn nói với ta không?\"</em><br><br><strong style='color:#7ef7c4;'>🏆 ĐÃ HOÀN THÀNH PHẦN 4!</strong> (+160💎 Nguyên Thạch, +85 Nhân Khí, +120 EXP Luyện Cổ — Checkpoint đã lưu! Bấm tiếp tục để bước ngay vào <strong>Phần 5 (Đại Kết Cục): Ngâm 4 Câu Thơ Bất Hủ & Giáng Lâm Thế Giới 7: Đỉnh Núi Đãng Hồn!</strong>)",
[
{label:"📜 Tiếp Tục Phần 5 — Ly Biệt Địa Linh Bá Quy & Khắc Họa Đỉnh Đãng Hồn Sơn!",primary:true,onClick:()=>this._enterPart5FarewellInSky()},
{label:"🏯 Lưu Checkpoint & Về Đại Bản Doanh",primary:false,onClick:()=>this.close(true)}
]
);
},
_awardPart4Rewards() {
if (!this.progress||this.progress.part4Rewarded|| !this.game) return;
this.progress.part4Rewarded=true;const g=this.game;const key="story_tam_vuong_p4";
const prev=g.stageClears[key]||0;g.stageClears[key]=prev + 1;
if (prev===0) {
g.player.primevalStones +=160;g.aperture.humanQi +=85;
if (g.guSystem) g.guSystem.refinementExp=(g.guSystem.refinementExp||0) + 120;
if (g.ui) g.ui.addLog("🦋 [Tam Vương Truyền Thừa — Phần 4 Hoàn Thành] Đã bóc trần Bạch Ngưng Băng & bay ngược Thiên Bộc Quang Hà luyện thành Lục Chuyển Tiên Cổ ĐỊNH TIÊN DU (+160💎, +85 Nhân Khí, +120 EXP Luyện Cổ)!","loot");
g.autoSaveNow("tk_part4_clear");
}
}
});

})(window);
