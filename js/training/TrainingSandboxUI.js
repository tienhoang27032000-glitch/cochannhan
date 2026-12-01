(function (global) {
"use strict";

function _esc(s) {
return String(s==null?"" :s)
.replace(/&/g,"&amp;")
.replace(/</g,"&lt;")
.replace(/>/g,"&gt;")
.replace(/"/g,"&quot;");
}

class TrainingSandboxUI {
constructor(game) {
this.game=game;
this.activeTab="monster"; // "terrain" | "monster" | "loadout" | "spawn"
this.guSearch="";
this._bar=null;
this._brushBar=null;
this._modal=null;
this._dpsTimer=null;
this._isPainting=false;
this._boundCanvas=false;
}

getSys() {
return this.game&&this.game.trainingSandbox;
}

_ensureFloatingBar() {
if (this._bar) return this._bar;
let bar=document.getElementById("training-floating-bar");
if (!bar) {
bar=document.createElement("div");
bar.id="training-floating-bar";
bar.className="training-floating-bar hidden";
bar.innerHTML=`
<div class="tsb-row">
<button id="tsb-btn-studio" class="btn-primary tsb-btn">🛠️ Studio Luyện Tập</button>
<button id="tsb-btn-brush" class="btn-secondary tsb-btn">🖌️ Vẽ Map: TẮT</button>
<button id="tsb-btn-tapspawn" class="btn-secondary tsb-btn">📍 Chạm Spawn: TẮT</button>
<button id="tsb-btn-qspawn" class="btn-accent tsb-btn">⚡ Spawn</button>
<button id="tsb-btn-heal" class="btn-secondary tsb-btn">💚 Hồi Đầy</button>
<button id="tsb-btn-clear" class="btn-danger tsb-btn">🧹 Xóa Quái</button>
<span id="tsb-dps-pill" class="tsb-dps-pill">📊 DPS: 0 • Tổng: 0</span>
</div>
<div id="tsb-brush-strip" class="tsb-brush-strip hidden"></div>
`;
const bScr=document.getElementById("battle-screen")||document.body;
bScr.appendChild(bar);
}
this._bar=bar;
this._brushBar=bar.querySelector("#tsb-brush-strip");

const tap=(sel,fn)=>{
const el=bar.querySelector(sel);
if (!el) return;
if (global.vanCoBindInstantTap) global.vanCoBindInstantTap(el,fn);
else el.addEventListener("click",fn);
};
tap("#tsb-btn-studio",()=>this.openStudio());
tap("#tsb-btn-brush",()=>{
const sys=this.getSys();if (!sys) return;
sys.brushActive= !sys.brushActive;
if (sys.brushActive) sys.spawnTapMode=false;
this.syncFloatingBar();
});
tap("#tsb-btn-tapspawn",()=>{
const sys=this.getSys();if (!sys) return;
sys.spawnTapMode= !sys.spawnTapMode;
if (sys.spawnTapMode) sys.brushActive=false;
this.syncFloatingBar();
});
tap("#tsb-btn-qspawn",()=>{
const sys=this.getSys();if (!sys) return;
sys.spawnMonsters(sys.draft,sys.spawnCount,sys.spawnPattern);
this.syncFloatingBar();
});
tap("#tsb-btn-heal",()=>{
const sys=this.getSys();if (!sys) return;
sys.healPlayerFull();
});
tap("#tsb-btn-clear",()=>{
const sys=this.getSys();if (!sys) return;
sys.clearAllMonsters();
sys.resetDps();
this.syncFloatingBar();
});

this._bindCanvasInteractivePainting();
return bar;
}

_bindCanvasInteractivePainting() {
if (this._boundCanvas) return;
const cv=document.getElementById("gameCanvas");
if (!cv) return;
this._boundCanvas=true;

const worldFromEvt=(e)=>{
if (!this.game|| !this.game.map) return null;
return this.game.map.screenToWorld(e.clientX,e.clientY);
};

cv.addEventListener("pointerdown",(e)=>{
const sys=this.getSys();
if (!sys|| !sys.active||this.game.currentScreen!=="battle") return;
if (this.isStudioOpen()) return;
if (sys.brushActive) {
e.preventDefault();
e.stopPropagation();
this._isPainting=true;
const pt=worldFromEvt(e);
if (pt) sys.paintAtWorld(pt.x,pt.y);
return;
}
if (sys.spawnTapMode) {
e.preventDefault();
e.stopPropagation();
const pt=worldFromEvt(e);
if (pt) sys.spawnMonsters(sys.draft,sys.spawnCount,sys.spawnPattern,pt);
this.syncFloatingBar();
}
},{passive:false});

cv.addEventListener("pointermove",(e)=>{
if (!this._isPainting) return;
const sys=this.getSys();
if (!sys|| !sys.active|| !sys.brushActive||this.game.currentScreen!=="battle") {
this._isPainting=false;
return;
}
const pt=worldFromEvt(e);
if (pt) sys.paintAtWorld(pt.x,pt.y);
});

const stopPaint=()=>{this._isPainting=false;};
window.addEventListener("pointerup",stopPaint);
window.addEventListener("pointercancel",stopPaint);
}

onEnterTraining() {
const bar=this._ensureFloatingBar();
bar.classList.remove("hidden");
this.syncFloatingBar();
if (this._dpsTimer) clearInterval(this._dpsTimer);
this._dpsTimer=setInterval(()=>this._updateDpsBadge(),320);
}

onExitTraining() {
if (this._bar) this._bar.classList.add("hidden");
if (this._modal) this._modal.classList.add("hidden");
this._isPainting=false;
if (this._dpsTimer) {clearInterval(this._dpsTimer);this._dpsTimer=null;}
}

_updateDpsBadge() {
const sys=this.getSys();
if (!sys|| !sys.active|| !this._bar) return;
const pill=this._bar.querySelector("#tsb-dps-pill");
if (!pill) return;
const alive=(this.game&&this.game.enemies&&this.game.enemies.beasts)?this.game.enemies.beasts.filter(b=> !b.isDead).length :0;
const dps=sys.getLiveDps();
pill.textContent=`📊 DPS: ${dps.toLocaleString("vi-VN")} • Tổng: ${sys.dps.total.toLocaleString("vi-VN")} • Quái: ${alive}`;
}

syncFloatingBar() {
const sys=this.getSys();
if (!sys|| !this._bar) return;
const bBrush=this._bar.querySelector("#tsb-btn-brush");
const bTap=this._bar.querySelector("#tsb-btn-tapspawn");
const bQ=this._bar.querySelector("#tsb-btn-qspawn");
if (bBrush) {
bBrush.textContent=sys.brushActive?"🖌️ Vẽ Map: BẬT" :"🖌️ Vẽ Map: TẮT";
bBrush.classList.toggle("btn-accent",sys.brushActive);
bBrush.classList.toggle("btn-secondary",!sys.brushActive);
}
if (bTap) {
bTap.textContent=sys.spawnTapMode?"📍 Chạm Spawn: BẬT" :"📍 Chạm Spawn: TẮT";
bTap.classList.toggle("btn-accent",sys.spawnTapMode);
bTap.classList.toggle("btn-secondary",!sys.spawnTapMode);
}
if (bQ) {
bQ.textContent=`⚡ Spawn x${sys.spawnCount}`;
}
if (this._brushBar) {
this._brushBar.classList.toggle("hidden",!sys.brushActive);
if (sys.brushActive) {
const tools=global.TrainingSandboxSystem.BRUSH_TOOLS||[];
const szBtns=[1,2,3].map(sz=>`<button class="btn-mini tsb-sz-btn ${sys.brushSize===sz?"btn-primary" :"btn-secondary"}" data-bsz="${sz}">Cỡ ${sz*2 - 1}×${sz*2 - 1}</button>`).join("");
const tBtns=tools.map(t=>`<button class="btn-mini tsb-tool-btn ${sys.brushTool===t.id?"active" :""}" data-btool="${t.id}" style="border-color:${t.color};">${t.label}</button>`).join("");
this._brushBar.innerHTML=`<div class="tsb-brush-inner">${szBtns}<span class="tsb-sep"></span>${tBtns}</div>`;
this._brushBar.querySelectorAll(".tsb-sz-btn").forEach(btn=>{
btn.addEventListener("click",()=>{
sys.brushSize=parseInt(btn.getAttribute("data-bsz"),10)||1;
this.syncFloatingBar();
});
});
this._brushBar.querySelectorAll(".tsb-tool-btn").forEach(btn=>{
btn.addEventListener("click",()=>{
sys.brushTool=btn.getAttribute("data-btool")||"cliff_wall";
this.syncFloatingBar();
});
});
}
}
this._updateDpsBadge();
}

isStudioOpen() {
return Boolean(this._modal&& !this._modal.classList.contains("hidden"));
}

openStudio(tab=null) {
if (tab) this.activeTab=tab;
const modal=this._ensureStudioModal();
modal.classList.remove("hidden");
this.renderStudioBody();
}

closeStudio() {
if (this._modal) this._modal.classList.add("hidden");
this.syncFloatingBar();
}

_ensureStudioModal() {
if (this._modal) return this._modal;
let modal=document.getElementById("training-studio-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="training-studio-modal";
modal.className="modal-backdrop hidden";
modal.style.zIndex="310";
modal.innerHTML=`
<div class="modal-window training-studio-window" style="max-width:880px;width:96vw;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
<div>
<h2 style="margin:0;color:#ffd700;font-size:16px;">🥋 Studio Map Luyện Tập Tự Do</h2>
<span class="sub-text" style="color:#7ef7c4;font-size:11px;">Vẽ địa hình • Chỉnh mọi thông số &amp; Ảnh quái • Gán Cổ Trùng, Sát Chiêu, Tiên Cổ Ốc • Spawn không giới hạn</span>
</div>
<button id="tsb-studio-close" class="btn-mini btn-danger">✕ Đóng</button>
</div>
<div class="tsb-studio-tabs" id="tsb-studio-tabs">
<button class="tab-btn active" data-ttab="monster">👹 Tạo Quái &amp; Ảnh</button>
<button class="tab-btn" data-ttab="loadout">🪲 Cổ / Sát Chiêu / Cổ Ốc</button>
<button class="tab-btn" data-ttab="spawn">⚡ Spawn &amp; Mẫu Quái</button>
<button class="tab-btn" data-ttab="terrain">🗺️ Địa Hình Map</button>
</div>
<div id="tsb-studio-body" class="modal-body" style="padding:12px 14px;"></div>
</div>
`;
document.body.appendChild(modal);
modal.querySelector("#tsb-studio-close").addEventListener("click",()=>this.closeStudio());
modal.addEventListener("click",(e)=>{if (e.target===modal) this.closeStudio();});
modal.querySelectorAll("#tsb-studio-tabs .tab-btn").forEach(btn=>{
btn.addEventListener("click",()=>{
this.activeTab=btn.getAttribute("data-ttab")||"monster";
this.renderStudioBody();
});
});
}
this._modal=modal;
return modal;
}

renderStudioBody() {
const sys=this.getSys();
if (!sys|| !this._modal) return;
this._modal.querySelectorAll("#tsb-studio-tabs .tab-btn").forEach(btn=>{
btn.classList.toggle("active",btn.getAttribute("data-ttab")===this.activeTab);
});
const body=this._modal.querySelector("#tsb-studio-body");
if (!body) return;

if (this.activeTab==="terrain") {
this._renderTerrainTab(body,sys);
} else if (this.activeTab==="monster") {
this._renderMonsterTab(body,sys);
} else if (this.activeTab==="loadout") {
this._renderLoadoutTab(body,sys);
} else {
this._renderSpawnTab(body,sys);
}
}

// ============================================================================
// TAB 1: TERRAIN BUILDER & PRESET MAPS
// ============================================================================
_renderTerrainTab(body,sys) {
const themes=(global.VanCoMapData&&global.VanCoMapData.STAGE_THEMES)||{};
const mapOptions=[
`<option value="flat_arena" ${sys.baseMapId==="flat_arena"?"selected" :""}>🏟️ Bãi Phẳng Trống (100% Phẳng — Không Vật Cản)</option>`,
...Object.entries(themes).map(([id,th])=>`<option value="${_esc(id)}" ${sys.baseMapId===id?"selected" :""}>🗺️ ${_esc(th.name||id)} (${_esc(id)})</option>`)
].join("");
const tools=global.TrainingSandboxSystem.BRUSH_TOOLS||[];
const toolBtns=tools.map(t=>`
<button class="tsb-pick-tool ${sys.brushTool===t.id?"active" :""}" data-btool="${_esc(t.id)}" style="border-color:${t.color};">
<strong>${t.label}</strong>
</button>
`).join("");

body.innerHTML=`
<div class="split-2">
<div class="card-box">
<h3>🗺️ Chọn Bản Đồ Có Sẵn</h3>
<p class="sub-text">Chuyển nhanh sang bất kỳ bối cảnh nào từ 24 ải Lịch Luyện hoặc Bãi Phẳng Trống để luyện tập.</p>
<div class="form-group mt-10">
<label for="tsb-map-select">Bản đồ nền:</label>
<select id="tsb-map-select">${mapOptions}</select>
</div>
<div class="action-row mt-10">
<button id="tsb-btn-apply-map" class="btn-primary">🗺️ Nạp Bản Đồ Này</button>
<button id="tsb-btn-flatten" class="btn-secondary">🏟️ Làm Phẳng Trống</button>
</div>
<hr style="border-color:rgba(184,151,88,0.22);margin:12px 0;">
<h3>💾 Lưu &amp; Tải Bản Đồ Tự Xây</h3>
<p class="sub-text">Đã vẽ: <strong>${sys.customTerrainStrokes.length}</strong> nét địa hình tùy chỉnh.</p>
<div class="action-row mt-5">
<button id="tsb-btn-save-map" class="btn-accent">💾 Lưu Địa Hình</button>
<button id="tsb-btn-load-map" class="btn-secondary">📂 Tải Địa Hình Đã Lưu</button>
</div>
</div>
<div class="card-box">
<h3>🖌️ Công Cụ Xây Dựng Địa Hình Trực Tiếp</h3>
<p class="sub-text">Chọn loại địa hình/vật thể &amp; kích thước cọ, sau đó bật Chế Độ Vẽ để chạm/kéo trực tiếp trên bản đồ!</p>
<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0;">
${[1,2,3].map(sz=>`<button class="btn-mini tsb-st-sz ${sys.brushSize===sz?"btn-primary" :"btn-secondary"}" data-bsz="${sz}">Cỡ Cọ ${sz*2 - 1}×${sz*2 - 1}</button>`).join("")}
</div>
<div class="tsb-tool-grid">${toolBtns}</div>
<div class="action-row mt-10">
<button id="tsb-btn-start-paint" class="btn-primary" style="width:100%;">🖌️ Bắt Đầu Vẽ Trực Tiếp Trên Map (Đóng Bảng)</button>
</div>
</div>
</div>
`;

body.querySelector("#tsb-btn-apply-map").addEventListener("click",()=>{
const mid=body.querySelector("#tsb-map-select").value;
sys.loadPresetMap(mid);
this.renderStudioBody();
});
body.querySelector("#tsb-btn-flatten").addEventListener("click",()=>{
sys.flattenArena();
this.renderStudioBody();
});
body.querySelector("#tsb-btn-save-map").addEventListener("click",()=>{
const r=sys.saveCustomTerrain();
if (this.game&&this.game.ui) this.game.ui.addLog(r.message,r.success?"loot" :"warning");
});
body.querySelector("#tsb-btn-load-map").addEventListener("click",()=>{
const r=sys.loadCustomTerrain();
if (this.game&&this.game.ui) this.game.ui.addLog(r.message,r.success?"loot" :"warning");
this.renderStudioBody();
});
body.querySelectorAll(".tsb-st-sz").forEach(btn=>{
btn.addEventListener("click",()=>{
sys.brushSize=parseInt(btn.getAttribute("data-bsz"),10)||1;
this.renderStudioBody();
});
});
body.querySelectorAll(".tsb-pick-tool").forEach(btn=>{
btn.addEventListener("click",()=>{
sys.brushTool=btn.getAttribute("data-btool")||"cliff_wall";
this.renderStudioBody();
});
});
body.querySelector("#tsb-btn-start-paint").addEventListener("click",()=>{
sys.brushActive=true;
sys.spawnTapMode=false;
this.closeStudio();
});
}

// ============================================================================
// TAB 2: CUSTOM MONSTER STATS, SKIN & IMAGE IMPORT
// ============================================================================
_renderMonsterTab(body,sys) {
const d=sys.draft;
const daoPaths=Object.keys((global.PlayerManager&&global.PlayerManager.DAO_PATHS)||{});
const skins=(global.PlayerManager&&global.PlayerManager.CHARACTER_SKINS)||{};
const beasts=(global.EnemyManager&&global.EnemyManager.BEAST_TEMPLATES)||{};

const pathOpts=daoPaths.map(p=>`<option value="${_esc(p)}" ${d.daoPath===p?"selected" :""}>${_esc(p)}</option>`).join("");
const skinOpts=Object.values(skins).map(s=>`<option value="${_esc(s.id)}" ${d.skinKey===s.id?"selected" :""}>${_esc(s.name)} — ${_esc(s.title||"")}</option>`).join("");
const beastOpts=Object.values(beasts).map(b=>`<option value="${_esc(b.typeId)}" ${d.beastTypeId===b.typeId?"selected" :""}>${_esc(b.icon||"🐺")} ${_esc(b.name)} (${b.rank||1}C)</option>`).join("");

body.innerHTML=`
<div class="split-2">
<div class="card-box">
<h3>⚙️ Thông Số Chiến Đấu Quái</h3>
<div class="tsb-form-grid">
<div class="form-group" style="grid-column:1/-1;">
<label>Tên Quái:</label>
<input type="text" id="tsb-in-name" maxlength="36" value="${_esc(d.name)}">
</div>
<div class="form-group">
<label>Cấp Chuyển (1–9):</label>
<div style="display:flex;gap:4px;">
<select id="tsb-in-rank" style="flex:1;">
${[1,2,3,4,5,6,7,8,9].map(r=>`<option value="${r}" ${Number(d.rank)===r?"selected" :""}>${r} Chuyển${r>=9?" (Tôn Giả)" :(r>=6?" (Cổ Tiên)" :"")}</option>`).join("")}
</select>
<button id="tsb-btn-rank-fill" class="btn-mini btn-accent" title="Điền nhanh chỉ số chuẩn theo Chuyển">⚡ Chuẩn</button>
</div>
</div>
<div class="form-group">
<label>Phân Loại:</label>
<select id="tsb-in-tier">
<option value="normal" ${d.tier==="normal"?"selected" :""}>Quái Thường</option>
<option value="elite" ${d.tier==="elite"?"selected" :""}>Tinh Anh</option>
<option value="boss" ${d.tier==="boss"?"selected" :""}>Thủ Lĩnh (Boss)</option>
<option value="venerable" ${d.tier==="venerable"?"selected" :""}>Cửu Chuyển Tôn Giả</option>
</select>
</div>
<div class="form-group">
<label>Lưu Phái (Đạo):</label>
<select id="tsb-in-path">${pathOpts}</select>
</div>
<div class="form-group">
<label>Hành Vi AI:</label>
<select id="tsb-in-ai">
<option value="dummy" ${d.aiMode==="dummy"?"selected" :""}>🎯 Bù Nhìn Đứng Yên</option>
<option value="retaliate" ${d.aiMode==="retaliate"?"selected" :""}>🛡️ Phản Công Khi Bị Đánh</option>
<option value="aggressive" ${d.aiMode==="aggressive"?"selected" :""}>⚔️ Chủ Động Tấn Công</option>
</select>
</div>
<div class="form-group"><label>❤️ Máu (HP):</label><input type="number" id="tsb-in-hp" min="1" max="999999999" value="${Math.round(d.hp)}"></div>
<div class="form-group"><label>🛡️ Hộ Thuẫn:</label><input type="number" id="tsb-in-sh" min="0" max="999999999" value="${Math.round(d.shield||0)}"></div>
<div class="form-group"><label>⚔️ Tấn Công (ATK):</label><input type="number" id="tsb-in-atk" min="0" max="99999999" value="${Math.round(d.atk)}"></div>
<div class="form-group"><label>🧱 Phòng Thủ (DEF):</label><input type="number" id="tsb-in-def" min="0" max="99999999" value="${Math.round(d.def)}"></div>
<div class="form-group"><label>💨 Tốc Độ (SPD):</label><input type="number" id="tsb-in-spd" min="0" max="600" value="${Math.round(d.spd)}"></div>
<div class="form-group"><label>📏 Bán Kính (12–90):</label><input type="number" id="tsb-in-rad" min="12" max="90" value="${Math.round(d.radius||20)}"></div>
<div class="form-group" style="grid-column:1/-1;"><label>🎯 Tầm Đánh (40–900):</label><input type="number" id="tsb-in-rng" min="40" max="900" value="${Math.round(d.attackRange||420)}"></div>
</div>
<label style="display:flex;align-items:center;gap:6px;margin-top:6px;font-size:12px;color:#7ef7c4;cursor:pointer;">
<input type="checkbox" id="tsb-in-immortal" ${d.immortalDummy?"checked" :""}> ♾️ Bất Tử &amp; Tự Hồi Đầy Máu Sau 2.5s (Chuyên Test Sát Thương)
</label>
</div>

<div class="card-box">
<h3>🎨 Ngoại Hình, Skin &amp; Nhập Ảnh Quái</h3>
<div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
<canvas id="tsb-preview-canvas" width="110" height="110" style="border:1.5px solid #d4af37;border-radius:8px;background:#091018;flex-shrink:0;"></canvas>
<div style="flex:1;min-width:0;">
<div class="form-group" style="margin-bottom:6px;">
<label>Loại Ngoại Hình:</label>
<select id="tsb-in-vtype">
<option value="human" ${d.visualType==="human"?"selected" :""}>☯️ Nhân Hình (Cổ Sư / Cổ Tiên)</option>
<option value="beast" ${d.visualType==="beast"?"selected" :""}>🐺 Dị Thú / Yêu Thú</option>
<option value="custom_image" ${d.visualType==="custom_image"?"selected" :""}>🖼️ Ảnh Tùy Chỉnh (Nhập Từ Máy)</option>
</select>
</div>
<div class="sub-text" style="font-size:11px;">
Đang gắn: <strong>${(d.guIds||[]).length} Cổ Trùng</strong> • <strong>${(d.killerMoveIds||[]).length} Sát Chiêu</strong> • <strong>${d.guHouseId?"1 Cổ Ốc" :"0 Cổ Ốc"}</strong>
</div>
</div>
</div>

${d.visualType==="human"?`
<div class="form-group">
<label>Chọn Skin Nhân Vật:</label>
<select id="tsb-in-skin">${skinOpts}</select>
</div>
<div class="form-group mt-5">
<label>Màu Đạn / Hào Quang:</label>
<input type="color" id="tsb-in-rcol" value="${_esc(d.robeColor||"#ff5733")}" style="height:32px;padding:2px;">
</div>
` :(d.visualType==="beast"?`
<div class="form-group">
<label>Chọn Loài Dị Thú:</label>
<select id="tsb-in-beast">${beastOpts}</select>
</div>
<div class="form-group mt-5">
<label>Màu Sắc Dị Thú:</label>
<input type="color" id="tsb-in-bcol" value="${_esc(d.beastColor||"#3b6e52")}" style="height:32px;padding:2px;">
</div>
` :`
<div class="sim-box" style="border-color:#7ef7f0;padding:8px;">
<label style="font-size:12px;color:#ffd700;display:block;margin-bottom:6px;">🖼️ Nhập Ảnh Từ Máy (PNG trong suốt / JPG / WEBP):</label>
<input type="file" id="tsb-in-imgfile" accept="image/*" style="width:100%;font-size:11.5px;">
<div class="tsb-form-grid mt-5">
<div class="form-group">
<label>Khung Ảnh:</label>
<select id="tsb-in-imgshape">
<option value="raw" ${d.customImageShape==="raw"?"selected" :""}>Giữ Nguyên (PNG trong suốt)</option>
<option value="circle" ${d.customImageShape==="circle"?"selected" :""}>Cắt Tròn + Viền Cảnh Giới</option>
<option value="rounded" ${d.customImageShape==="rounded"?"selected" :""}>Vuông Bo Góc</option>
</select>
</div>
<div class="form-group">
<label>Tỷ Lệ Ảnh (${Number(d.customImageScale||1.25).toFixed(2)}x):</label>
<input type="range" id="tsb-in-imgscale" min="0.5" max="3.0" step="0.05" value="${Number(d.customImageScale||1.25)}">
</div>
</div>
<label style="display:flex;align-items:center;gap:6px;margin-top:4px;font-size:11.5px;cursor:pointer;">
<input type="checkbox" id="tsb-in-imgflip" ${d.customImageFlip!==false?"checked" :""}> Tự lật ảnh theo hướng nhìn người chơi
</label>
${d.customImageDataUrl?`<button id="tsb-btn-clear-img" class="btn-mini btn-danger mt-5">🗑️ Xóa Ảnh Đã Nhập</button>` :`<p class="sub-text mt-5" style="color:#ff9f43;">Chưa chọn ảnh — hãy bấm chọn tệp ảnh từ máy của bạn!</p>`}
</div>
`)}

<div class="action-row mt-10" style="flex-wrap:wrap;">
<button id="tsb-btn-go-loadout" class="btn-secondary">🪲 Gán Cổ / Sát Chiêu / Cổ Ốc →</button>
<button id="tsb-btn-save-preset" class="btn-accent">💾 Lưu Thành Mẫu</button>
<button id="tsb-btn-spawn-now" class="btn-primary">⚡ Spawn Ngay (x${sys.spawnCount})</button>
</div>
</div>
</div>
`;

const syncInputs=()=>{
d.name=body.querySelector("#tsb-in-name").value.trim()||"Quái Luyện Tập";
d.rank=Math.max(1,Math.min(9,parseInt(body.querySelector("#tsb-in-rank").value,10)||1));
d.tier=body.querySelector("#tsb-in-tier").value||"normal";
d.daoPath=body.querySelector("#tsb-in-path").value||"Kiếm Đạo";
d.aiMode=body.querySelector("#tsb-in-ai").value||"retaliate";
d.hp=Math.max(1,parseInt(body.querySelector("#tsb-in-hp").value,10)||100);
d.shield=Math.max(0,parseInt(body.querySelector("#tsb-in-sh").value,10)||0);
d.atk=Math.max(0,parseInt(body.querySelector("#tsb-in-atk").value,10)||0);
d.def=Math.max(0,parseInt(body.querySelector("#tsb-in-def").value,10)||0);
d.spd=Math.max(0,Math.min(600,parseInt(body.querySelector("#tsb-in-spd").value,10)||0));
d.radius=Math.max(12,Math.min(90,parseInt(body.querySelector("#tsb-in-rad").value,10)||20));
d.attackRange=Math.max(40,Math.min(900,parseInt(body.querySelector("#tsb-in-rng").value,10)||420));
d.immortalDummy=Boolean(body.querySelector("#tsb-in-immortal").checked);
const sk=body.querySelector("#tsb-in-skin");if (sk) d.skinKey=sk.value;
const rc=body.querySelector("#tsb-in-rcol");if (rc) d.robeColor=rc.value;
const bt=body.querySelector("#tsb-in-beast");if (bt) d.beastTypeId=bt.value;
const bc=body.querySelector("#tsb-in-bcol");if (bc) d.beastColor=bc.value;
const ishp=body.querySelector("#tsb-in-imgshape");if (ishp) d.customImageShape=ishp.value;
const isc=body.querySelector("#tsb-in-imgscale");if (isc) d.customImageScale=Number(isc.value)||1.25;
const ifl=body.querySelector("#tsb-in-imgflip");if (ifl) d.customImageFlip=Boolean(ifl.checked);
this._drawMonsterPreview(body.querySelector("#tsb-preview-canvas"),d);
};

body.querySelectorAll("input,select").forEach(el=>{
if (el.id==="tsb-in-imgfile"||el.id==="tsb-in-vtype") return;
el.addEventListener("change",syncInputs);
el.addEventListener("input",syncInputs);
});
body.querySelector("#tsb-in-vtype").addEventListener("change",(e)=>{
syncInputs();
d.visualType=e.target.value;
this.renderStudioBody();
});
body.querySelector("#tsb-btn-rank-fill").addEventListener("click",()=>{
syncInputs();
sys.applyRankDefaultsToDraft(d.rank);
this.renderStudioBody();
});
const imgInput=body.querySelector("#tsb-in-imgfile");
if (imgInput) {
imgInput.addEventListener("change",async (e)=>{
const file=e.target.files&&e.target.files[0];
if (!file) return;
try {
const dataUrl=await sys.processImageFile(file);
d.customImageDataUrl=dataUrl;
d.visualType="custom_image";
this.renderStudioBody();
if (this.game&&this.game.ui) this.game.ui.addLog(`🖼️ Đã nhập ảnh tùy chỉnh cho quái 【${d.name}】!`,"loot");
} catch (err) {
if (this.game&&this.game.ui) this.game.ui.addLog(`⚠️ Lỗi nhập ảnh: ${err.message}`,"warning");
}
});
}
const clrImg=body.querySelector("#tsb-btn-clear-img");
if (clrImg) clrImg.addEventListener("click",()=>{d.customImageDataUrl="";this.renderStudioBody();});

body.querySelector("#tsb-btn-go-loadout").addEventListener("click",()=>{
syncInputs();
this.activeTab="loadout";
this.renderStudioBody();
});
body.querySelector("#tsb-btn-save-preset").addEventListener("click",()=>{
syncInputs();
const saved=sys.saveDraftAsPreset();
if (this.game&&this.game.ui) this.game.ui.addLog(`💾 Đã lưu mẫu quái 【${saved.name}】 vào thư viện Luyện Tập!`,"loot");
});
body.querySelector("#tsb-btn-spawn-now").addEventListener("click",()=>{
syncInputs();
sys.spawnMonsters(d,sys.spawnCount,sys.spawnPattern);
this.closeStudio();
});

this._drawMonsterPreview(body.querySelector("#tsb-preview-canvas"),d);
}

_drawMonsterPreview(cv,d) {
if (!cv) return;
const ctx=cv.getContext("2d");
const w=cv.width;const h=cv.height;
ctx.clearRect(0,0,w,h);
ctx.fillStyle="#09111b";ctx.fillRect(0,0,w,h);
ctx.save();
ctx.translate(w*0.5,h*0.56);

if (d.guHouseId&&global.GuHouseRenderer&&typeof global.GuHouseRenderer.getFortressSprite==="function") {
const spr=global.GuHouseRenderer.getFortressSprite(d.guHouseId);
if (spr) {
ctx.save();ctx.globalAlpha=0.85;ctx.drawImage(spr,-48,-52,96,96);ctx.restore();
}
}
if (d.visualType==="custom_image"&&d.customImageDataUrl) {
const entry=global.TrainingSandboxSystem.getOrLoadCustomImage(d.customImageDataUrl);
if (entry&&entry.loaded) {
const sz=Math.round(58*Math.min(1.6,Math.max(0.6,Number(d.customImageScale)||1.1)));
ctx.save();
if (d.customImageShape==="circle") {
ctx.beginPath();ctx.arc(0,-4,sz*0.5,0,Math.PI*2);ctx.clip();
}
ctx.drawImage(entry.img,-sz*0.5,-sz*0.5 - 4,sz,sz);
ctx.restore();
if (d.customImageShape==="circle") {
ctx.strokeStyle="#ffd700";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,-4,sz*0.5,0,Math.PI*2);ctx.stroke();
}
} else if (entry&& !entry.failed) {
entry.img.addEventListener("load",()=>this._drawMonsterPreview(cv,d),{once:true});
}
} else if (d.visualType==="human"&&global.PlayerManager&&typeof global.PlayerManager.drawSkinPixelSprite==="function") {
const skins=global.PlayerManager.CHARACTER_SKINS||{};
const sk=skins[d.skinKey]||skins.phuong_nguyen;
ctx.scale(1.25,1.25);
global.PlayerManager.drawSkinPixelSprite(ctx,sk,{facing:"down",isMoving:false,allowCache:false});
} else if (this.game&&this.game.enemies&&typeof this.game.enemies._drawBeastArtDirect==="function") {
this.game.enemies._drawBeastArtDirect(ctx,{typeId:d.beastTypeId||"green_wolf",color:d.beastColor||"#3b6e52",radius:18,name:d.name},0.2,1);
}
ctx.restore();
}

// ============================================================================
// TAB 3: ASSIGN GU WORMS, KILLER MOVES & IMMORTAL GU HOUSES TO MONSTER
// ============================================================================
_renderLoadoutTab(body,sys) {
const d=sys.draft;
if (!Array.isArray(d.guIds)) d.guIds=[];
if (!Array.isArray(d.killerMoveIds)) d.killerMoveIds=[];

const guDb=(global.GuSystem&&global.GuSystem.GU_DATABASE)||{};
const allGus=Object.values(guDb);
const houses=(global.VanCoGuHouseData&&global.VanCoGuHouseData.GU_HOUSES)||[];
const allKms=sys.getAllAvailableKillerMoves();

const q=(this.guSearch||"").trim().toLowerCase();
const filteredGus=allGus.filter(g=>{
if (!q) return true;
return (g.name||"").toLowerCase().includes(q)||(g.path||"").toLowerCase().includes(q)||(g.id||"").toLowerCase().includes(q);
}).slice(0,48);

const houseOpts=[
`<option value="" ${!d.guHouseId?"selected" :""}>— Không dùng Tiên Cổ Ốc —</option>`,
...houses.map(h=>`<option value="${_esc(h.id)}" ${d.guHouseId===h.id?"selected" :""}>${_esc(h.icon||"🏛️")} ${_esc(h.name)} (${h.rank}C • ${h.path} • Khiên +${h.baseShield})</option>`)
].join("");

const selectedGuChips=d.guIds.map(gid=>{
const g=guDb[gid];
if (!g) return "";
return `<button class="btn-mini btn-accent tsb-rm-gu" data-gid="${_esc(gid)}" title="Bấm để gỡ">${_esc(g.icon||"🪲")} ${_esc(g.name)} ✕</button>`;
}).join("")||`<span class="sub-text">Chưa gắn Cổ Trùng nào (quái sẽ đánh thường).</span>`;

const kmCards=allKms.map(km=>{
const checked=d.killerMoveIds.includes(km.id);
return `<label class="tsb-check-card ${checked?"checked" :""}" style="border-color:${checked?km.color :"#3a352c"};">
<input type="checkbox" class="tsb-km-chk" value="${_esc(km.id)}" ${checked?"checked" :""}>
<span><strong style="color:${km.color};">${_esc(km.name)}</strong><br><small style="color:#b8b0a2;">${_esc(km.path)} • ${_esc(km.source)}</small></span>
</label>`;
}).join("");

const guCards=filteredGus.map(g=>{
const checked=d.guIds.includes(g.id);
return `<button class="tsb-gu-pick ${checked?"checked" :""}" data-gid="${_esc(g.id)}">
<span>${_esc(g.icon||"🪲")} <strong>${_esc(g.name)}</strong> <small>(${g.defaultRank||1}C • ${_esc(g.path)})</small></span>
<span style="color:${checked?"#7ef7c4" :"#9e988c"};">${checked?"✅ Đã Gắn" :"+ Gắn"}</span>
</button>`;
}).join("");

body.innerHTML=`
<div class="card-box mb-10" style="border-color:#ffd700;">
<h3>🏛️ Tiên Cổ Ốc Cho Quái (Vẽ 2.5D + Khiên + Tháp Pháo + Tuyệt Kỹ)</h3>
<div class="form-group">
<select id="tsb-house-sel">${houseOpts}</select>
</div>
</div>

<div class="card-box mb-10" style="border-color:#ff9f43;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
<h3 style="margin:0;">⚡ Sát Chiêu Cho Quái (Đã chọn: ${d.killerMoveIds.length})</h3>
<button id="tsb-btn-clr-km" class="btn-mini btn-secondary">Bỏ chọn hết</button>
</div>
<div class="tsb-km-grid mt-5">${kmCards}</div>
</div>

<div class="card-box" style="border-color:#7ef7c4;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
<h3 style="margin:0;">🪲 Cổ Trùng Cho Quái (Đã gắn: ${d.guIds.length} con)</h3>
<button id="tsb-btn-clr-gu" class="btn-mini btn-secondary">Gỡ hết Cổ</button>
</div>
<div style="display:flex;flex-wrap:wrap;gap:5px;margin:6px 0;">${selectedGuChips}</div>
<input type="text" id="tsb-gu-search" placeholder="🔍 Tìm Cổ Trùng theo tên hoặc lưu phái (VD: Kiếm, Lôi, Xuân Thu, Định Tiên Du...)" value="${_esc(this.guSearch)}" style="width:100%;margin-bottom:6px;">
<div class="tsb-gu-list">${guCards}</div>
</div>

<div class="action-row mt-10">
<button id="tsb-ld-save" class="btn-accent">💾 Lưu Thành Mẫu</button>
<button id="tsb-ld-spawn" class="btn-primary">⚡ Spawn Quái Với Bộ Chiêu Này (x${sys.spawnCount})</button>
</div>
`;

body.querySelector("#tsb-house-sel").addEventListener("change",(e)=>{
d.guHouseId=e.target.value||"";
});
body.querySelector("#tsb-btn-clr-km").addEventListener("click",()=>{d.killerMoveIds=[];this.renderStudioBody();});
body.querySelectorAll(".tsb-km-chk").forEach(chk=>{
chk.addEventListener("change",()=>{
const id=chk.value;
if (chk.checked) {if (!d.killerMoveIds.includes(id)) d.killerMoveIds.push(id);}
else {d.killerMoveIds=d.killerMoveIds.filter(x=>x!==id);}
this.renderStudioBody();
});
});
body.querySelector("#tsb-btn-clr-gu").addEventListener("click",()=>{d.guIds=[];this.renderStudioBody();});
body.querySelectorAll(".tsb-rm-gu").forEach(btn=>{
btn.addEventListener("click",()=>{
const gid=btn.getAttribute("data-gid");
d.guIds=d.guIds.filter(x=>x!==gid);
this.renderStudioBody();
});
});
body.querySelectorAll(".tsb-gu-pick").forEach(btn=>{
btn.addEventListener("click",()=>{
const gid=btn.getAttribute("data-gid");
if (d.guIds.includes(gid)) d.guIds=d.guIds.filter(x=>x!==gid);
else d.guIds.push(gid);
this.renderStudioBody();
});
});
const srch=body.querySelector("#tsb-gu-search");
srch.addEventListener("input",(e)=>{
this.guSearch=e.target.value;
const pos=srch.selectionStart;
this.renderStudioBody();
const newS=this._modal&&this._modal.querySelector("#tsb-gu-search");
if (newS) {newS.focus();try {newS.setSelectionRange(pos,pos);} catch (err) {}}
});
body.querySelector("#tsb-ld-save").addEventListener("click",()=>{
const saved=sys.saveDraftAsPreset();
if (this.game&&this.game.ui) this.game.ui.addLog(`💾 Đã lưu mẫu quái 【${saved.name}】!`,"loot");
});
body.querySelector("#tsb-ld-spawn").addEventListener("click",()=>{
sys.spawnMonsters(d,sys.spawnCount,sys.spawnPattern);
this.closeStudio();
});
}

// ============================================================================
// TAB 4: UNLIMITED SPAWN, PRESET LIBRARY & SANDBOX UTILITIES
// ============================================================================
_renderSpawnTab(body,sys) {
const aliveCnt=(this.game&&this.game.enemies&&this.game.enemies.beasts)?this.game.enemies.beasts.filter(b=> !b.isDead).length :0;
const presetCards=sys.customPresets.map(p=>`
<div class="sim-box" style="border-color:#b89758;padding:7px 9px;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
<div>
<strong style="color:#ffd700;font-size:12.5px;">${p.visualType==="custom_image"?"🖼️" :(p.visualType==="human"?"☯️" :"🐺")} ${_esc(p.name)}</strong>
<div class="sub-text" style="font-size:10.5px;">${p.rank}C • ❤️${Number(p.hp||0).toLocaleString("vi-VN")} • ⚔️${Number(p.atk||0).toLocaleString("vi-VN")} • 🪲${(p.guIds||[]).length} Cổ • ⚡${(p.killerMoveIds||[]).length} Sát Chiêu${p.guHouseId?" • 🏛️Cổ Ốc" :""}</div>
</div>
<div style="display:flex;gap:4px;flex-wrap:wrap;">
<button class="btn-mini btn-primary tsb-pr-spawn" data-pid="${_esc(p.id)}">⚡ Spawn x${sys.spawnCount}</button>
<button class="btn-mini btn-secondary tsb-pr-load" data-pid="${_esc(p.id)}">✏️ Chỉnh</button>
<button class="btn-mini btn-danger tsb-pr-del" data-pid="${_esc(p.id)}">🗑️</button>
</div>
</div>
</div>
`).join("");

body.innerHTML=`
<div class="split-2">
<div class="card-box">
<h3>⚡ Thiết Lập Spawn (Số Lượng Tùy Thích)</h3>
<div class="form-group">
<label>Số lượng quái mỗi lần Spawn (1 – 200):</label>
<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
<input type="number" id="tsb-sp-count" min="1" max="200" value="${sys.spawnCount}" style="width:82px;">
${[1,5,10,25,50].map(n=>`<button class="btn-mini ${sys.spawnCount===n?"btn-primary" :"btn-secondary"} tsb-sp-qnum" data-num="${n}">x${n}</button>`).join("")}
</div>
</div>
<div class="form-group mt-10">
<label>Đội hình khi Spawn:</label>
<select id="tsb-sp-pat">
<option value="around_player" ${sys.spawnPattern==="around_player"?"selected" :""}>🌀 Tản Quanh Người Chơi</option>
<option value="ring" ${sys.spawnPattern==="ring"?"selected" :""}>⭕ Vòng Tròn Bao Vây</option>
<option value="line" ${sys.spawnPattern==="line"?"selected" :""}>➖ Xếp Hàng Ngang (Dễ Test AoE)</option>
</select>
</div>
<div class="action-row mt-10">
<button id="tsb-sp-go" class="btn-primary">⚡ Spawn Mẫu Đang Chỉnh (x${sys.spawnCount})</button>
<button id="tsb-sp-tap" class="btn-accent">📍 Bật Chạm Map Để Spawn</button>
</div>
<hr style="border-color:rgba(184,151,88,0.22);margin:10px 0;">
<h3>🛠️ Tiện Ích Đấu Trường (Đang có: ${aliveCnt} quái)</h3>
<label style="display:flex;align-items:center;gap:6px;margin:5px 0;font-size:12px;cursor:pointer;">
<input type="checkbox" id="tsb-chk-god" ${sys.playerGodMode?"checked" :""}> 🛡️ Bất Tử Người Chơi (Hết máu tự hồi 100%, không chết)
</label>
<label style="display:flex;align-items:center;gap:6px;margin:5px 0;font-size:12px;cursor:pointer;">
<input type="checkbox" id="tsb-chk-freeze" ${sys.freezeAI?"checked" :""}> ❄️ Đóng Băng AI Toàn Bộ Quái (Đứng yên cho đánh)
</label>
<div class="sim-box mt-5" style="border-color:#4ce6ff;padding:7px 9px;font-size:12px;">
📊 <strong>Thống Kê Sát Thương:</strong> DPS: <strong style="color:#ffd700;">${sys.getLiveDps().toLocaleString("vi-VN")}</strong> • Tổng: <strong style="color:#7ef7c4;">${sys.dps.total.toLocaleString("vi-VN")}</strong> • Đòn mạnh nhất: <strong style="color:#ff8a8a;">${sys.dps.maxHit.toLocaleString("vi-VN")}</strong>
</div>
<div class="action-row mt-10" style="flex-wrap:wrap;">
<button id="tsb-ut-heal" class="btn-primary">💚 Hồi Đầy &amp; Reset CD</button>
<button id="tsb-ut-rdps" class="btn-secondary">🔄 Reset DPS</button>
<button id="tsb-ut-clr" class="btn-danger">🧹 Xóa Hết Quái</button>
</div>
</div>

<div class="card-box">
<h3>📚 Thư Viện Mẫu Quái (${sys.customPresets.length} mẫu)</h3>
<p class="sub-text">Bấm Spawn ngay để triệu hồi kết hợp nhiều loại quái khác nhau cùng lúc trên sân!</p>
<div style="display:flex;flex-direction:column;gap:7px;margin-top:8px;">${presetCards}</div>
</div>
</div>
`;

const updCnt=(val)=>{
sys.spawnCount=Math.max(1,Math.min(200,parseInt(val,10)||1));
this.syncFloatingBar();
this.renderStudioBody();
};
body.querySelector("#tsb-sp-count").addEventListener("change",(e)=>updCnt(e.target.value));
body.querySelectorAll(".tsb-sp-qnum").forEach(b=>b.addEventListener("click",()=>updCnt(b.getAttribute("data-num"))));
body.querySelector("#tsb-sp-pat").addEventListener("change",(e)=>{sys.spawnPattern=e.target.value;});
body.querySelector("#tsb-sp-go").addEventListener("click",()=>{sys.spawnMonsters(sys.draft,sys.spawnCount,sys.spawnPattern);this.closeStudio();});
body.querySelector("#tsb-sp-tap").addEventListener("click",()=>{sys.spawnTapMode=true;sys.brushActive=false;this.closeStudio();});
body.querySelector("#tsb-chk-god").addEventListener("change",(e)=>{sys.playerGodMode=e.target.checked;});
body.querySelector("#tsb-chk-freeze").addEventListener("change",(e)=>{sys.freezeAI=e.target.checked;});
body.querySelector("#tsb-ut-heal").addEventListener("click",()=>sys.healPlayerFull());
body.querySelector("#tsb-ut-rdps").addEventListener("click",()=>{sys.resetDps();this.renderStudioBody();});
body.querySelector("#tsb-ut-clr").addEventListener("click",()=>{sys.clearAllMonsters();sys.resetDps();this.renderStudioBody();});

body.querySelectorAll(".tsb-pr-spawn").forEach(btn=>{
btn.addEventListener("click",()=>{
const pr=sys.customPresets.find(x=>x.id===btn.getAttribute("data-pid"));
if (pr) {sys.spawnMonsters(pr,sys.spawnCount,sys.spawnPattern);this.closeStudio();}
});
});
body.querySelectorAll(".tsb-pr-load").forEach(btn=>{
btn.addEventListener("click",()=>{
const pr=sys.customPresets.find(x=>x.id===btn.getAttribute("data-pid"));
if (pr) {
sys.draft=JSON.parse(JSON.stringify(pr));
this.activeTab="monster";
this.renderStudioBody();
}
});
});
body.querySelectorAll(".tsb-pr-del").forEach(btn=>{
btn.addEventListener("click",()=>{
sys.deletePreset(btn.getAttribute("data-pid"));
this.renderStudioBody();
});
});
}
}

global.TrainingSandboxUI=TrainingSandboxUI;
})(window);
