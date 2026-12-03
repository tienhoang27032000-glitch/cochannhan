(function (global) {
"use strict";
const SettingsManager=global.SettingsManager;
const {STORAGE_KEY,DEFAULT_KEYBINDS,KEYBIND_GROUPS,DEFAULT_SETTINGS,_formatKeyCode}=SettingsManager._INTERNAL;
Object.assign(SettingsManager.prototype,{
_syncFpsCounter() {
if (this.settings.showFps) {
if (!this._fpsBadge) {
const el=document.createElement("div");
el.id="vanco-fps-badge";
el.className="ext-fps-badge";
el.textContent="FPS: --";
document.body.appendChild(el);
this._fpsBadge=el;
}
this._fpsBadge.classList.remove("hidden");
if (!this._fpsRafId) {
this._fpsFrames=0;
this._fpsLastTs=performance.now();
const tick=(ts)=>{
if (!this.settings.showFps) {this._fpsRafId=null;return;}
this._fpsFrames +=1;
const diff=ts - this._fpsLastTs;
if (diff>=500) {
const fps=Math.round((this._fpsFrames*1000)/diff);
if (this._fpsBadge) {
this._fpsBadge.textContent=`FPS: ${fps}`;
this._fpsBadge.style.color=fps>=50?"#5cc995" :(fps>=30?"#ffd700" :"#ff5252");
}
this._fpsFrames=0;
this._fpsLastTs=ts;
}
this._fpsRafId=requestAnimationFrame(tick);
};
this._fpsRafId=requestAnimationFrame(tick);
}
} else {
if (this._fpsBadge) this._fpsBadge.classList.add("hidden");
if (this._fpsRafId) {cancelAnimationFrame(this._fpsRafId);this._fpsRafId=null;}
}
},
_ensureModal() {
if (this._modal) return this._modal;
let modal=document.getElementById("external-settings-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="external-settings-modal";
modal.className="modal-backdrop hidden ext-settings-backdrop";
modal.innerHTML=`
<div class="modal-window ext-settings-window">
<div class="modal-header ext-settings-header">
<div>
<h2 style="margin:0;font-size:17.5px;color:#ffd700;">⚙️ Cài Đặt Hệ Thống — Vạn Cổ Tiên Đồ</h2>
<span class="sub-text" style="color:#7ef7f0;">Tùy chỉnh đồ họa, nhạc nền, gán phím, điều khiển & lưu trữ (tự động lưu tức thì)</span>
</div>
<button id="ext-set-close" class="btn-mini">✕ Đóng [Esc]</button>
</div>
<div class="ext-settings-tabs" id="ext-set-tabs">
<button class="ext-set-tab active" data-stab="graphics">🎨 Đồ Họa</button>
<button class="ext-set-tab" data-stab="audio">🎵 Âm Thanh & Nhạc Nền</button>
<button class="ext-set-tab" data-stab="keybinds">⌨️ Gán Phím</button>
<button class="ext-set-tab" data-stab="controls">🎮 Giao Diện</button>
<button class="ext-set-tab" data-stab="gameplay">💾 Bảo Hộ & Lưu Trữ</button>
</div>
<div class="modal-body ext-settings-body" id="ext-set-body"></div>
<div class="ext-settings-footer">
<button id="ext-set-reset" class="btn-danger" style="padding:7px 12px;font-size:12px;">↺ Khôi Phục Mặc Định</button>
<div style="display:flex;gap:8px;align-items:center;">
<span class="sub-text" style="color:#5cc995;">✓ Tự động lưu vào trình duyệt</span>
<button id="ext-set-done" class="btn-primary" style="padding:7px 16px;">Hoàn Tất</button>
</div>
</div>
</div>
`;
document.body.appendChild(modal);

modal.addEventListener("click",(e)=>{if (e.target===modal) this.close();});
modal.querySelector("#ext-set-close").addEventListener("click",()=>this.close());
modal.querySelector("#ext-set-done").addEventListener("click",()=>this.close());
modal.querySelector("#ext-set-reset").addEventListener("click",()=>{
if (confirm("Khôi phục toàn bộ cài đặt đồ họa, nhạc nền, phím bấm & lưu trữ về mặc định?\n(Không ảnh hưởng đến nhân vật và file lưu game!)")) {
this.resetDefaults();
}
});
modal.querySelectorAll(".ext-set-tab").forEach(btn=>{
btn.addEventListener("click",()=>{
this._listeningAction=null;
this._rebindNotice="";
this.activeTab=btn.getAttribute("data-stab")||"graphics";
if (this.settings.uiClickSfx) this.playUiSfx("click");
this._renderTabsChrome();
this._renderActiveTabBody();
});
});
}
this._modal=modal;
return modal;
},
isOpen() {
return Boolean(this._modal&& !this._modal.classList.contains("hidden"));
},
open(initialTab=null) {
if (initialTab) this.activeTab=initialTab;
this._listeningAction=null;
this._rebindNotice="";
this._ensureModal();
const g=global.vanCoTienDoGame;
if (g&&g.ui&&g.ui.keybindMode) this.settings.keybindMode=g.ui.keybindMode;
const mc=global.vanCoMobileControls;
if (mc&&mc.modePreference) this.settings.mobileMode=mc.modePreference;

this._renderTabsChrome();
this._renderActiveTabBody();
this._modal.classList.remove("hidden");
if (this.settings.uiClickSfx) this.playUiSfx("click");
},
close() {
this._listeningAction=null;
if (this._modal) this._modal.classList.add("hidden");
if (this.settings.uiClickSfx) this.playUiSfx("click");
},
_renderTabsChrome() {
if (!this._modal) return;
this._modal.querySelectorAll(".ext-set-tab").forEach(btn=>{
btn.classList.toggle("active",btn.getAttribute("data-stab")===this.activeTab);
});
},
_renderActiveTabBody() {
if (!this._modal) return;
const body=this._modal.querySelector("#ext-set-body");
const s=this.settings;

// ==================== TAB 1: GRAPHICS ====================
if (this.activeTab==="graphics") {
body.innerHTML=`
<div class="ext-set-list">
<div class="ext-set-row">
<div class="ext-set-info">
<strong>⚡ Cấu Hình Nhanh Đồ Họa (Preset)</strong>
<small>Chọn "Thấp Nhất" để cắt sạch cây cỏ, hoa lá, đất đá &amp; đưa chiêu thức về dạng thô sơ siêu nhẹ (FPS cao nhất).</small>
</div>
<select id="set-graphics-quality" class="ext-set-select">
<option value="ultra_lite" ${s.graphicsQuality==="ultra_lite"?"selected" :""}>📱 Siêu Mượt Máy Yếu (30 FPS • Giảm 75% RAM/VRAM • Tắt bóng)</option>
<option value="lowest" ${s.graphicsQuality==="lowest"?"selected" :""}>Thấp Nhất (Cắt cây cỏ, đất đá &amp; chiêu thức tối giản)</option>
<option value="low" ${s.graphicsQuality==="low"?"selected" :""}>Thấp (Giảm cảnh quan &amp; hiệu ứng nhẹ)</option>
<option value="medium" ${s.graphicsQuality==="medium"?"selected" :""}>Trung Bình (Chuẩn PC — Ổn định 60–144 FPS)</option>
<option value="high" ${s.graphicsQuality==="high"?"selected" :""}>Cao (Đầy đủ cây cỏ, nước chảy &amp; Bloom điện ảnh)</option>
<option value="ultra" ${s.graphicsQuality==="ultra"?"selected" :""}>✨ Cực Hạn / Siêu Cao (2.0x Siêu Nét • Nước 3 Lớp • Linh Khí &amp; Tia Nắng Điện Ảnh)</option>
</select>
</div>

<div class="ext-set-row" style="border-color:rgba(126,247,196,0.45);background:rgba(14,32,28,0.55);">
<div class="ext-set-info">
<strong style="color:#7ef7c4;">📱 Chế Độ Tối Ưu Máy Điện Thoại Yếu (Giảm 75% RAM/GPU)</strong>
<small>Dùng sprite 1x thay vì 2x, tắt bóng đổ CSS/filter, tự xả bộ nhớ khi đổi bản đồ &amp; giảm số khối tải mỗi khung hình (${this.isLowEndMobile()?"ĐANG BẬT" :"ĐANG TẮT"}).</small>
</div>
<select id="set-low-end-mobile" class="ext-set-select">
<option value="auto" ${s.lowEndMobileMode==="auto"?"selected" :""}>Tự Động (Nhận diện máy RAM ≤4GB / ≤4 nhân)</option>
<option value="on" ${s.lowEndMobileMode==="on"?"selected" :""}>Luôn Bật (Khuyên dùng cho điện thoại yếu)</option>
<option value="off" ${s.lowEndMobileMode==="off"?"selected" :""}>Tắt (Dành cho máy mạnh / PC)</option>
</select>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>⏱️ Giới Hạn Khung Hình (FPS Cap — Chống Nóng &amp; Hao Pin)</strong>
<small>Khóa 30 FPS giúp điện thoại yếu chạy ổn định, không giật tụt xung do quá nhiệt màn hình 90Hz/120Hz.</small>
</div>
<select id="set-fps-cap" class="ext-set-select">
<option value="0" ${Number(s.fpsCap)===0?"selected" :""}>Tự Động (30 FPS máy yếu • 60 FPS di động • Không khóa PC)</option>
<option value="30" ${Number(s.fpsCap)===30?"selected" :""}>30 FPS (Mát máy &amp; Siêu ổn định cho máy yếu)</option>
<option value="45" ${Number(s.fpsCap)===45?"selected" :""}>45 FPS (Cân bằng mượt &amp; mát máy)</option>
<option value="60" ${Number(s.fpsCap)===60?"selected" :""}>60 FPS (Mượt chuẩn)</option>
<option value="-1" ${Number(s.fpsCap)===-1?"selected" :""}>Không Giới Hạn (Tối đa tần số quét)</option>
</select>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🎚️ Tự Động Hạ Độ Phân Giải Khi Tụt FPS</strong>
<small>Nếu FPS tụt dưới 23 FPS trên di động, game tự hạ nhẹ độ phân giải Canvas để giữ mượt ngay lập tức.</small>
</div>
<label class="ext-switch"><input type="checkbox" id="set-auto-dyn-scale" ${s.autoDynamicScale?"checked" :""}><span></span></label>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🧹 Giải Phóng Bộ Nhớ Đệm (RAM / VRAM)</strong>
<small>Xóa sạch bản đồ &amp; sprite cũ trong bộ nhớ ngay lập tức nếu chơi lâu cảm thấy máy hơi ấm hoặc chậm.</small>
</div>
<button id="btn-flush-gpu-cache" class="btn-mini btn-accent" style="padding:6px 12px;">🧹 Dọn RAM Ngay</button>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🔍 Độ Nét (Độ Phân Giải Render)</strong>
<small>Hạ độ phân giải Canvas giúp giảm tải GPU/CPU trực tiếp (Trung bình = 1.0x gốc).</small>
</div>
<select id="set-sharpness-level" class="ext-set-select">
<option value="lowest" ${s.sharpnessLevel==="lowest"?"selected" :""}>Thấp nhất (0.55x — Siêu nhẹ, FPS cao nhất)</option>
<option value="low" ${s.sharpnessLevel==="low"?"selected" :""}>Thấp (0.75x — Rất mượt)</option>
<option value="medium" ${s.sharpnessLevel==="medium"?"selected" :""}>Trung bình (1.0x — Chuẩn sắc nét)</option>
<option value="high" ${s.sharpnessLevel==="high"?"selected" :""}>Cao (Tới 1.35x — Nét cao)</option>
<option value="ultra" ${s.sharpnessLevel==="ultra"?"selected" :""}>✨ Cực hạn (Tới 2.0x DPR • Chunk 1.65x • Sprite 3x • Khử răng cưa High)</option>
</select>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🌿 Độ Chi Tiết (Cây Cỏ, Hoa Lá, Đất Đá &amp; Nước)</strong>
<small>Mức Thấp Nhất cắt toàn bộ cây cỏ, hoa lá, đất đá trang trí, mặt nước động &amp; dùng sprite đệm cho toàn bộ nhân vật.</small>
</div>
<select id="set-detail-level" class="ext-set-select">
<option value="lowest" ${s.detailLevel==="lowest"?"selected" :""}>Thấp nhất (Cắt sạch cây cỏ, hoa lá, đất đá &amp; nước động)</option>
<option value="low" ${s.detailLevel==="low"?"selected" :""}>Thấp (Giảm 50% cây đá, bỏ hoa lá &amp; nước động)</option>
<option value="medium" ${s.detailLevel==="medium"?"selected" :""}>Trung bình (Đủ cảnh quan + Cache nhanh)</option>
<option value="high" ${s.detailLevel==="high"?"selected" :""}>Cao (Toàn bộ cây cỏ, hoa lá, đất đá &amp; nước chảy)</option>
<option value="ultra" ${s.detailLevel==="ultra"?"selected" :""}>✨ Cực hạn (Địa hình siêu mật độ • Nước 3 lớp lấp lánh • Vector sống động • Linh khí)</option>
</select>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>✨ Hiệu Ứng Chiêu Thức (Cổ Trùng, Sát Chiêu &amp; Cổ Ốc)</strong>
<small>Mức Thấp Nhất cắt giảm chiêu thức về hình khối thô sơ nhất (không vệt, không hào quang, không mandala/cut-in).</small>
</div>
<select id="set-effects-level" class="ext-set-select">
<option value="lowest" ${s.effectsLevel==="lowest"?"selected" :""}>Thấp nhất (Thô sơ tối đa — Cắt giảm mọi hiệu ứng chiêu)</option>
<option value="low" ${s.effectsLevel==="low"?"selected" :""}>Thấp (Đơn giản, tắt vệt &amp; hào quang)</option>
<option value="medium" ${s.effectsLevel==="medium"?"selected" :""}>Trung bình (Đầy đủ hình dạng — Tắt Bloom nặng)</option>
<option value="high" ${s.effectsLevel==="high"?"selected" :""}>Cao (Đầy đủ đa tầng + Bloom điện ảnh)</option>
<option value="ultra" ${s.effectsLevel==="ultra"?"selected" :""}>✨ Cực hạn (Hạt x1.55 • Hào quang kép • Tia nắng &amp; Ánh sáng động điện ảnh)</option>
</select>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🌧️ Hiệu Ứng Thời Tiết & Sắc Thái Bản Đồ</strong>
<small>Hiển thị mưa linh vũ, lôi bão, gió lốc và màu sắc thời tiết trên chiến trường.</small>
</div>
<label class="ext-switch"><input type="checkbox" id="set-weather" ${s.weatherEffects?"checked" :""}><span></span></label>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🌗 Ánh Sáng Ngày/Đêm & Viền Tối (Vignette)</strong>
<small>Bật lớp tối dần theo giờ Tý–Hợi và khung viền điện ảnh khi chiến đấu.</small>
</div>
<label class="ext-switch"><input type="checkbox" id="set-vignette" ${s.vignetteEnabled?"checked" :""}><span></span></label>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>💥 Hiện Số Sát Thương & Chữ Bay</strong>
<small>Hiển thị con số sát thương, bạo kích, né tránh và chữ nhận tài nguyên bay lên.</small>
</div>
<label class="ext-switch"><input type="checkbox" id="set-floating-text" ${s.floatingTextEnabled?"checked" :""}><span></span></label>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>📳 Rung Màn Hình Khi Đánh & Cắt Cảnh</strong>
<small>Tạo cảm giác chấn động khi tung sát chiêu lớn hoặc xem đoạn phim Tam Vương.</small>
</div>
<label class="ext-switch"><input type="checkbox" id="set-screen-shake" ${s.screenShakeEnabled?"checked" :""}><span></span></label>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>📊 Hiển Thị Bộ Đếm FPS</strong>
<small>Hiện tốc độ khung hình (FPS) thời gian thực ở góc trên bên trái màn hình.</small>
</div>
<label class="ext-switch"><input type="checkbox" id="set-show-fps" ${s.showFps?"checked" :""}><span></span></label>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🔤 Cỡ Chữ Giao Diện</strong>
<small>Phóng to hoặc thu gọn cỡ chữ hiển thị trên toàn bộ bảng điều khiển.</small>
</div>
<select id="set-font-scale" class="ext-set-select">
<option value="90" ${Number(s.uiFontScale)===90?"selected" :""}>90% (Nhỏ gọn)</option>
<option value="100" ${Number(s.uiFontScale)===100?"selected" :""}>100% (Chuẩn)</option>
<option value="110" ${Number(s.uiFontScale)===110?"selected" :""}>110% (Lớn rõ)</option>
<option value="120" ${Number(s.uiFontScale)===120?"selected" :""}>120% (Rất lớn)</option>
</select>
</div>
</div>
`;
body.querySelector("#set-graphics-quality").addEventListener("change",(e)=>{
const v=e.target.value;
this.settings.graphicsQuality=v;
if (v==="ultra_lite") {
this.settings.sharpnessLevel="lowest";
this.settings.detailLevel="lowest";
this.settings.effectsLevel="lowest";
this.settings.lowEndMobileMode="on";
this.settings.fpsCap=30;
this.settings.autoDynamicScale=true;
this.settings.weatherEffects=false;
this.settings.vignetteEnabled=false;
this.settings.screenShakeEnabled=false;
} else {
this.settings.sharpnessLevel=v;
this.settings.detailLevel=v;
this.settings.effectsLevel=v;
if (v==="lowest"||v==="low") {
this.settings.weatherEffects=false;
this.settings.vignetteEnabled=false;
} else {
this.settings.weatherEffects=true;
this.settings.vignetteEnabled=true;
if (v==="high"||v==="ultra") this.settings.lowEndMobileMode="off";
if (v==="ultra") {
this.settings.screenShakeEnabled=true;
this.settings.autoDynamicScale=false;
}
}
}
this._dynResMult=1.0;
this.save();this.applyAll();this._renderActiveTabBody();
});
body.querySelector("#set-low-end-mobile").addEventListener("change",(e)=>{this._dynResMult=1.0;this.set("lowEndMobileMode",e.target.value);this._renderActiveTabBody();});
body.querySelector("#set-fps-cap").addEventListener("change",(e)=>this.set("fpsCap",parseInt(e.target.value,10)||0));
body.querySelector("#set-auto-dyn-scale").addEventListener("change",(e)=>{this._dynResMult=1.0;this.set("autoDynamicScale",e.target.checked);});
body.querySelector("#btn-flush-gpu-cache").addEventListener("click",()=>{
this.flushAllGpuCaches(false);
const btn=body.querySelector("#btn-flush-gpu-cache");
if (btn) {btn.textContent="✅ Đã Dọn Sạch RAM!";setTimeout(()=>{btn.textContent="🧹 Dọn RAM Ngay";},1600);}
});
body.querySelector("#set-sharpness-level").addEventListener("change",(e)=>this.set("sharpnessLevel",e.target.value));
body.querySelector("#set-detail-level").addEventListener("change",(e)=>this.set("detailLevel",e.target.value));
body.querySelector("#set-effects-level").addEventListener("change",(e)=>this.set("effectsLevel",e.target.value));
body.querySelector("#set-weather").addEventListener("change",(e)=>this.set("weatherEffects",e.target.checked));
body.querySelector("#set-vignette").addEventListener("change",(e)=>this.set("vignetteEnabled",e.target.checked));
body.querySelector("#set-floating-text").addEventListener("change",(e)=>this.set("floatingTextEnabled",e.target.checked));
body.querySelector("#set-screen-shake").addEventListener("change",(e)=>this.set("screenShakeEnabled",e.target.checked));
body.querySelector("#set-show-fps").addEventListener("change",(e)=>this.set("showFps",e.target.checked));
body.querySelector("#set-font-scale").addEventListener("change",(e)=>this.set("uiFontScale",parseInt(e.target.value,10)||100));
return;
}

// ==================== TAB 2: AUDIO & BGM CUSTOMIZATION ====================
if (this.activeTab==="audio") {
const bgm=global.vanCoBgm;
const statusTxt=bgm?bgm.getStatusText() :"Chưa khởi tạo";
const hasCustom=bgm&&bgm.hasCustomFile();
const customName=hasCustom?bgm.getCustomFileName() :"";
const playing=Boolean(bgm&&bgm.isPlaying);

body.innerHTML=`
<div class="ext-set-list">
<div class="ext-bgm-card">
<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
<div>
<strong style="color:#ffd700;font-size:13.5px;">🎵 Trình Tùy Chỉnh Nhạc Nền Cổ Phong (BGM)</strong>
<div id="set-bgm-status" class="sub-text" style="color:#7ef7c4;margin-top:2px;">${statusTxt}</div>
</div>
<div style="display:flex;gap:6px;align-items:center;">
<button id="set-bgm-toggle-play" class="btn-primary" style="padding:5px 11px;font-size:12px;">${playing?"⏸ Tạm Dừng" :"▶ Phát Nhạc"}</button>
</div>
</div>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🎶 Bật / Tắt Nhạc Nền (BGM)</strong>
<small>Phát nhạc nền xuyên suốt Đại Bản Doanh, Chiến Trường và màn Tam Vương Truyền Thừa.</small>
</div>
<label class="ext-switch"><input type="checkbox" id="set-bgm-on" ${s.bgmEnabled?"checked" :""}><span></span></label>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🎚️ Âm Lượng Nhạc Nền (BGM)</strong>
<small>Chỉnh độ lớn nhạc nền độc lập với hiệu ứng chiêu thức (SFX).</small>
</div>
<div class="ext-slider-wrap">
<input type="range" id="set-bgm-vol" min="0" max="100" step="5" value="${s.bgmVolume}">
<strong id="set-bgm-vol-lbl" style="color:#7ef7c4;min-width:40px;text-align:right;">${s.bgmVolume}%</strong>
</div>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🎼 Chọn Chủ Đề Nhạc Nền</strong>
<small>Chọn phát tự động đổi theo bản đồ, chọn cố định một giai điệu Cổ Phong, hoặc dùng file nhạc riêng của bạn.</small>
</div>
<select id="set-bgm-track" class="ext-set-select">
<option value="auto" ${s.bgmTrack==="auto"?"selected" :""}>✨ Tự Động Đổi Theo Bối Cảnh</option>
<option value="guqin_zen" ${s.bgmTrack==="guqin_zen"?"selected" :""}>🪕 Cổ Cầm U Tĩnh (Thanh Mao Sơn)</option>
<option value="battle_drums" ${s.bgmTrack==="battle_drums"?"selected" :""}>🥁 Chiến Cổ Hào Hùng (Chiến Trường)</option>
<option value="immortal_wind" ${s.bgmTrack==="immortal_wind"?"selected" :""}>🎐 Tiên Phong Đạo Cốt (Phúc Địa)</option>
<option value="custom" ${s.bgmTrack==="custom"?"selected" :""} ${hasCustom?"" :"disabled"}>📂 Nhạc Tự Chọn Từ Máy${hasCustom?` (${customName.slice(0,18)})` :" (Chưa tải)"}</option>
</select>
</div>

${(()=>{
const savedTracks=(bgm&&typeof bgm.listSavedTracks==="function")?bgm.listSavedTracks() :[];
const scrMap=(bgm&&typeof bgm.getScreenTrackAssignments==="function")?bgm.getScreenTrackAssignments() :{hub:"",battle:"",tk_story:""};
const activeId=(bgm&&typeof bgm.getActiveCustomTrackId==="function")?bgm.getActiveCustomTrackId() :"";
const stgInfo=(global.VanCoSaveStorage&&typeof global.VanCoSaveStorage.getUsageInfo==="function")?global.VanCoSaveStorage.getUsageInfo() :{audioKB:0,audioCount:0,maxAudioTracks:24,backend:"indexeddb"};
const fmtSz=(b)=>{const kb=Math.round((b||0)/1024);return kb>=1024?`${(kb/1024).toFixed(1)} MB` :`${kb} KB`;};
const escT=(t)=>String(t||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const trackRows=savedTracks.length===0
?`<div class="sub-text" style="font-size:11.5px;padding:6px 2px;color:#9eb0c0;">Chưa có file nhạc nào trong kho lưu IndexedDB. Bấm <strong>📁 Tải &amp; Lưu Nhạc</strong> để lưu vĩnh viễn (.mp3, .wav, .ogg, .m4a — tối đa 40 MB/bài, lưu tới ${stgInfo.maxAudioTracks||24} bài)!</div>`
:savedTracks.map(tr=>{
const isAct=(tr.id===activeId&&s.bgmTrack==="custom");
const isHub=(scrMap.hub===tr.id);
const isBat=(scrMap.battle===tr.id);
const badges=[];
if (isAct) badges.push(`<span class="badge" style="border-color:#7ef7c4;color:#7ef7c4;font-size:9.5px;">▶ Đang Chọn</span>`);
if (isHub) badges.push(`<span class="badge" style="border-color:#ffd700;color:#ffd700;font-size:9.5px;">🏠 Hub</span>`);
if (isBat) badges.push(`<span class="badge" style="border-color:#ff6b6b;color:#ff8a8a;font-size:9.5px;">⚔️ Trận</span>`);
return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 8px;border:1px solid ${isAct?"#7ef7c4" :"rgba(184,151,88,0.28)"};border-radius:7px;background:rgba(10,16,24,0.72);">
<div style="flex:1;min-width:160px;">
<div style="font-size:12px;color:${isAct?"#ffd700" :"#e6dfd5"};font-weight:700;word-break:break-word;">🎵 ${escT(tr.name)}</div>
<div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;margin-top:2px;">
<span class="sub-text" style="font-size:10.5px;">${fmtSz(tr.size)}</span>
${badges.join("")}
</div>
</div>
<div style="display:flex;gap:4px;flex-wrap:wrap;">
<button class="btn-mini btn-primary set-bgm-play-saved" data-tid="${escT(tr.id)}" title="Phát bản nhạc này ngay">▶ Phát</button>
<button class="btn-mini ${isHub?"btn-accent" :"btn-secondary"} set-bgm-assign-hub" data-tid="${escT(tr.id)}" title="Gán làm nhạc nền riêng cho Đại Bản Doanh">🏠 Hub</button>
<button class="btn-mini ${isBat?"btn-accent" :"btn-secondary"} set-bgm-assign-bat" data-tid="${escT(tr.id)}" title="Gán làm nhạc nền riêng cho Chiến Trường">⚔️ Trận</button>
<button class="btn-mini btn-danger set-bgm-del-saved" data-tid="${escT(tr.id)}" title="Xóa khỏi IndexedDB">🗑️</button>
</div>
</div>`;
}).join("");
return `
<div class="ext-set-row" style="flex-direction:column;align-items:stretch;gap:8px;border-color:rgba(126,247,240,0.4);background:rgba(12,24,34,0.62);">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
<div class="ext-set-info">
<strong style="color:#7ef7f0;">🗄️ Kho File Nhạc Lưu Trữ (IndexedDB — Giữ Vĩnh Viễn Qua Các Phiên)</strong>
<small>Đã lưu: <strong style="color:#ffd700;">${savedTracks.length}/${stgInfo.maxAudioTracks||24} bài</strong> (${fmtSz((stgInfo.audioKB||0)*1024)}) • Tải lại trang KHÔNG bị mất file nhạc! Có thể gán riêng từng bài cho 🏠 Đại Bản Doanh hoặc ⚔️ Chiến Trường.</small>
</div>
<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
<input type="file" id="set-bgm-file-input" accept="audio/*" multiple style="display:none;">
<button id="set-bgm-upload" class="btn-accent" style="padding:6px 11px;font-size:12px;">📁 Tải &amp; Lưu Nhạc</button>
${savedTracks.length>0?`<button id="set-bgm-clear-all" class="btn-danger" style="padding:6px 10px;font-size:12px;">🗑️ Xóa Hết Nhạc</button>` :""}
</div>
</div>
<div style="display:flex;flex-direction:column;gap:6px;max-height:210px;overflow-y:auto;">${trackRows}</div>
</div>`;
})()}

<hr style="border:none;border-top:1px solid rgba(184,151,88,0.28);margin:2px 0;">

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🔊 Bật / Tắt Âm Thanh Hiệu Ứng (SFX)</strong>
<small>Kiểm soát tiếng chiêu thức, truyền tống, chuông đồng & đoạn phim điện ảnh.</small>
</div>
<label class="ext-switch"><input type="checkbox" id="set-sound-on" ${s.soundEnabled?"checked" :""}><span></span></label>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🎚️ Âm Lượng Hiệu Ứng (SFX)</strong>
<small>Điều chỉnh độ lớn âm thanh hành động & đoạn phim.</small>
</div>
<div class="ext-slider-wrap">
<input type="range" id="set-sfx-vol" min="0" max="100" step="5" value="${s.sfxVolume}">
<strong id="set-sfx-vol-lbl" style="color:#ffd700;min-width:40px;text-align:right;">${s.sfxVolume}%</strong>
</div>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🔔 Âm Thanh Khi Bấm Nút & Kiểm Tra</strong>
<small>Phát tiếng chuông nhẹ khi thao tác cài đặt.</small>
</div>
<div style="display:flex;gap:10px;align-items:center;">
<label class="ext-switch"><input type="checkbox" id="set-ui-sfx" ${s.uiClickSfx?"checked" :""}><span></span></label>
<button id="set-test-sfx" class="btn-secondary" style="padding:5px 10px;font-size:12px;">🔊 Thử SFX</button>
</div>
</div>
</div>
`;

const refreshBgmStatus=()=>{
const stEl=body.querySelector("#set-bgm-status");
const pBtn=body.querySelector("#set-bgm-toggle-play");
if (stEl&&bgm) stEl.textContent=bgm.getStatusText();
if (pBtn&&bgm) pBtn.textContent=bgm.isPlaying?"⏸ Tạm Dừng" :"▶ Phát Nhạc";
};

body.querySelector("#set-bgm-on").addEventListener("change",(e)=>{
this.set("bgmEnabled",e.target.checked);
if (e.target.checked&&bgm) {bgm._userUnlocked=true;bgm.start();}
refreshBgmStatus();
});
const bgmVol=body.querySelector("#set-bgm-vol");
const bgmVolLbl=body.querySelector("#set-bgm-vol-lbl");
bgmVol.addEventListener("input",(e)=>{
const v=parseInt(e.target.value,10)||0;
if (bgmVolLbl) bgmVolLbl.textContent=`${v}%`;
this.set("bgmVolume",v,true);
});
body.querySelector("#set-bgm-track").addEventListener("change",(e)=>{
this.set("bgmTrack",e.target.value);
if (bgm&&this.settings.bgmEnabled) {bgm._userUnlocked=true;bgm.restart();}
refreshBgmStatus();
});
body.querySelector("#set-bgm-toggle-play").addEventListener("click",()=>{
if (!bgm) return;
const nowPlaying=bgm.togglePlayPause();
this.settings.bgmEnabled=nowPlaying;
this.save();
const sw=body.querySelector("#set-bgm-on");
if (sw) sw.checked=nowPlaying;
refreshBgmStatus();
});
const fileInput=body.querySelector("#set-bgm-file-input");
const upBtn=body.querySelector("#set-bgm-upload");
if (upBtn&&fileInput) upBtn.addEventListener("click",()=>fileInput.click());
if (fileInput) {
fileInput.addEventListener("change",async (e)=>{
const files=Array.from(e.target.files||[]);
if (!files.length|| !bgm) return;
if (upBtn) {upBtn.disabled=true;upBtn.textContent="⏳ Đang lưu...";}
let lastErr="";
let savedCnt=0;
for (let i=0;i<files.length;i++) {
const r=await bgm.saveAndLoadCustomFile(files[i],{playNow:i===0});
if (r&&r.ok) savedCnt +=1;
else if (r&&r.reason) lastErr=r.reason;
}
fileInput.value="";
if (savedCnt>0) {
this.settings.bgmEnabled=true;
this.settings.bgmTrack="custom";
this.settings.customBgmTrackId=bgm.getActiveCustomTrackId();
this.save();
this.applyAll();
const gRef=global.vanCoTienDoGame;
if (gRef&&gRef.ui&&typeof gRef.ui.addLog==="function") {
gRef.ui.addLog(`🎵 Đã lưu ${savedCnt} tệp nhạc nền vào Kho IndexedDB (giữ vĩnh viễn khi tải lại trang)!`,"system");
}
}
if (lastErr) alert(`⚠️ ${lastErr}`);
this._renderActiveTabBody();
});
}
const clearAllBtn=body.querySelector("#set-bgm-clear-all");
if (clearAllBtn) {
clearAllBtn.addEventListener("click",async ()=>{
if (!confirm("Xóa toàn bộ file nhạc đã lưu trong IndexedDB?")) return;
if (bgm&&typeof bgm.clearAllSavedTracks==="function") await bgm.clearAllSavedTracks();
this.settings.bgmTrack="auto";
this.settings.customBgmTrackId="";
this.settings.customScreenTracks={hub:"",battle:"",tk_story:""};
this.save();
this.applyAll();
this._renderActiveTabBody();
});
}
body.querySelectorAll(".set-bgm-play-saved").forEach(btn=>{
btn.addEventListener("click",async ()=>{
const tid=btn.getAttribute("data-tid");
if (bgm&&tid) {
await bgm.selectSavedTrack(tid,{autoPlay:true});
this.settings.bgmEnabled=true;
this.settings.bgmTrack="custom";
this.settings.customBgmTrackId=tid;
this.save();
this._renderActiveTabBody();
}
});
});
body.querySelectorAll(".set-bgm-assign-hub").forEach(btn=>{
btn.addEventListener("click",()=>{
const tid=btn.getAttribute("data-tid");
if (bgm&&tid) {bgm.setScreenCustomTrack("hub",tid);this._renderActiveTabBody();}
});
});
body.querySelectorAll(".set-bgm-assign-bat").forEach(btn=>{
btn.addEventListener("click",()=>{
const tid=btn.getAttribute("data-tid");
if (bgm&&tid) {bgm.setScreenCustomTrack("battle",tid);this._renderActiveTabBody();}
});
});
body.querySelectorAll(".set-bgm-del-saved").forEach(btn=>{
btn.addEventListener("click",async ()=>{
const tid=btn.getAttribute("data-tid");
if (bgm&&tid) {await bgm.deleteSavedTrack(tid);this._renderActiveTabBody();}
});
});

body.querySelector("#set-sound-on").addEventListener("change",(e)=>this.set("soundEnabled",e.target.checked));
const volSlider=body.querySelector("#set-sfx-vol");
const volLbl=body.querySelector("#set-sfx-vol-lbl");
volSlider.addEventListener("input",(e)=>{
const v=parseInt(e.target.value,10)||0;
if (volLbl) volLbl.textContent=`${v}%`;
this.set("sfxVolume",v,true);
});
volSlider.addEventListener("change",()=>this.playUiSfx("test"));
body.querySelector("#set-ui-sfx").addEventListener("change",(e)=>this.set("uiClickSfx",e.target.checked));
body.querySelector("#set-test-sfx").addEventListener("click",()=>this.playUiSfx("test"));
return;
}

// ==================== TAB 3: INTERACTIVE KEYBIND REMAPPING ====================
if (this.activeTab==="keybinds") {
const groupsHtml=KEYBIND_GROUPS.map(grp=>`
<div class="ext-kb-group">
<div class="ext-kb-group-title">${grp.title}</div>
<div class="ext-kb-grid">
${grp.items.map(it=>{
const isListening=(this._listeningAction===it.id);
const curLabel=this.getKeyLabel(it.id);
return `
<div class="ext-kb-item">
<span class="ext-kb-label">${it.label}</span>
<button class="ext-kb-btn ${isListening?"listening" :""}" data-action="${it.id}">
${isListening?"⌨️ Nhấn phím... (Esc hủy)" :`[${curLabel}]`}
</button>
</div>`;
}).join("")}
</div>
</div>
`).join("");

body.innerHTML=`
<div class="ext-kb-toolbar">
<div>
<strong style="color:#ffd700;font-size:13px;">⌨️ Tùy Chỉnh Gán Phím Bất Kỳ</strong>
<div class="sub-text" style="color:${this._rebindNotice?"#7ef7c4" :"#b3aa9c"};margin-top:2px;">
${this._rebindNotice||"Bấm vào ô phím muốn đổi rồi nhấn phím mới trên bàn phím. Nếu trùng phím, hệ thống tự động hoán đổi!"}
</div>
</div>
<button id="set-kb-reset" class="btn-secondary" style="padding:6px 11px;font-size:11.5px;white-space:nowrap;">↺ Phím Mặc Định</button>
</div>
<div class="ext-set-row" style="margin-bottom:10px;">
<div class="ext-set-info">
<strong>⚡ Phím Phụ Hỗ Trợ Ô Cổ Trùng (Q, R, T, F)</strong>
<small>Ngoài phím tự gán bên dưới, cho phép dùng thêm Q (Ô 1), R (Ô 3), T (Ô 4), F (Ô 8) trên chiến trường.</small>
</div>
<select id="set-keybind-mode-kb" class="ext-set-select">
<option value="hybrid" ${s.keybindMode==="hybrid"?"selected" :""}>Bật phím phụ (Q, R, T, F)</option>
<option value="numbers" ${s.keybindMode==="numbers"?"selected" :""}>Tắt (Chỉ dùng phím đã gán)</option>
</select>
</div>
${groupsHtml}
`;

body.querySelector("#set-kb-reset").addEventListener("click",()=>this.resetKeybindsOnly());
body.querySelector("#set-keybind-mode-kb").addEventListener("change",(e)=>this.set("keybindMode",e.target.value));
body.querySelectorAll(".ext-kb-btn").forEach(btn=>{
btn.addEventListener("click",()=>{
const act=btn.getAttribute("data-action");
this._listeningAction=(this._listeningAction===act)?null :act;
this._rebindNotice=this._listeningAction?"⌨️ Đang chờ nhận phím mới... (Nhấn Esc để hủy)" :"";
if (this.settings.uiClickSfx) this.playUiSfx("click");
this._renderActiveTabBody();
});
});
return;
}

// ==================== TAB 4: CONTROLS & UI ====================
if (this.activeTab==="controls") {
const zoomPct=Math.round((Number(s.defaultBattleZoom)||1.0)*100);
body.innerHTML=`
<div class="ext-set-list">
<div class="ext-set-row">
<div class="ext-set-info">
<strong>📱 Chế Độ Giao Diện Thiết Bị (Mobile / PC)</strong>
<small>Chuyển đổi giữa giao diện phím cảm ứng Mobile (Joystick + Nút chiêu) và giao diện PC.</small>
</div>
<select id="set-mobile-mode" class="ext-set-select">
<option value="auto" ${s.mobileMode==="auto"?"selected" :""}>Tự động nhận diện thiết bị</option>
<option value="on" ${s.mobileMode==="on"?"selected" :""}>Luôn bật giao diện Mobile (Cảm ứng)</option>
<option value="off" ${s.mobileMode==="off"?"selected" :""}>Luôn dùng giao diện PC (Chuột & Phím)</option>
</select>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🔍 Tầm Nhìn Camera Chiến Đấu Mặc Định</strong>
<small>Mức phóng to / thu nhỏ bản đồ khi bước vào chiến trường (thu nhỏ giúp nhìn bao quát rộng hơn).</small>
</div>
<div class="ext-slider-wrap" style="flex-wrap:wrap;justify-content:flex-end;">
<input type="range" id="set-default-zoom" min="15" max="2000" step="5" value="${zoomPct}">
<strong id="set-default-zoom-lbl" style="color:#7ef7f0;min-width:54px;text-align:right;">${zoomPct}%</strong>
<div style="display:flex;gap:4px;width:100%;justify-content:flex-end;margin-top:4px;">
<button class="btn-mini set-zoom-preset" data-zpct="25">25%</button>
<button class="btn-mini set-zoom-preset" data-zpct="100">100%</button>
<button class="btn-mini set-zoom-preset" data-zpct="500">500%</button>
<button class="btn-mini set-zoom-preset" data-zpct="2000">2000%</button>
</div>
</div>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>🗺️ Hiển Thị Bản Đồ Nhỏ (Minimap)</strong>
<small>Bật hoặc ẩn khung Minimap ở góc phải màn hình chiến đấu và cốt truyện Tam Vương.</small>
</div>
<label class="ext-switch"><input type="checkbox" id="set-show-minimap" ${s.showMinimap?"checked" :""}><span></span></label>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>💬 Hiển Thị Thông Báo Nổi (Toast)</strong>
<small>Hiện pop-up báo nhặt đồ, đột phá và sự kiện ở góc trên phải màn hình.</small>
</div>
<label class="ext-switch"><input type="checkbox" id="set-show-toasts" ${s.showToasts?"checked" :""}><span></span></label>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>⛶ Chế Độ Toàn Màn Hình Trình Duyệt</strong>
<small>Mở rộng trò chơi toàn màn hình để tăng không gian quan sát (khuyên dùng trên điện thoại).</small>
</div>
<button id="set-toggle-fs" class="btn-primary" style="padding:6px 12px;font-size:12px;">⛶ Bật / Tắt Toàn Màn Hình</button>
</div>
</div>
`;
body.querySelector("#set-mobile-mode").addEventListener("change",(e)=>this.set("mobileMode",e.target.value));
const zSlider=body.querySelector("#set-default-zoom");
const zLbl=body.querySelector("#set-default-zoom-lbl");
const applyZoomPct=(pct)=>{
const clampedPct=Math.max(15,Math.min(2000,parseInt(pct,10)||100));
if (zSlider) zSlider.value=String(clampedPct);
if (zLbl) zLbl.textContent=`${clampedPct}%`;
const zVal=Number((clampedPct / 100).toFixed(2));
this.settings.defaultBattleZoom=zVal;
this.save();
const g=global.vanCoTienDoGame;
if (g&&g.currentScreen==="battle"&&typeof g.setBattleZoom==="function") {
g.setBattleZoom(zVal,false);
}
};
zSlider.addEventListener("input",(e)=>applyZoomPct(e.target.value));
body.querySelectorAll(".set-zoom-preset").forEach(btn=>{
btn.addEventListener("click",()=>applyZoomPct(btn.getAttribute("data-zpct")));
});
body.querySelector("#set-show-minimap").addEventListener("change",(e)=>this.set("showMinimap",e.target.checked));
body.querySelector("#set-show-toasts").addEventListener("change",(e)=>this.set("showToasts",e.target.checked));
body.querySelector("#set-toggle-fs").addEventListener("click",()=>{
if (global.vanCoMobileControls&&typeof global.vanCoMobileControls.toggleFullscreen==="function") {
global.vanCoMobileControls.toggleFullscreen();
return;
}
try {
if (!document.fullscreenElement&&document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
else if (document.fullscreenElement&&document.exitFullscreen) document.exitFullscreen();
} catch (e) {}
});
return;
}

// ==================== TAB 5: PROTECTION & AUTO-SAVE (PURE CANONICAL — NO DIFFICULTY/REGEN!) ====================
if (this.activeTab==="gameplay") {
body.innerHTML=`
<div class="ext-set-list">
<div class="ext-set-row">
<div class="ext-set-info">
<strong>🛡️ Bảo Hộ Thập Tuyệt Thể (Chống Bạo Tạc Chết Hẳn)</strong>
<small>Nếu bật, áp lực Không Khiếu của Thập Tuyệt Thể tối đa chỉ dừng ở 99% thay vì tự bạo xóa nhân vật.</small>
</div>
<label class="ext-switch"><input type="checkbox" id="set-ten-safe" ${s.tenExtremeSafeMode?"checked" :""}><span></span></label>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>☁️ Tự Động Lưu Định Kỳ (Auto-Save)</strong>
<small>Tự động sao lưu vào vùng nhớ Auto-Save trình duyệt (không ghi đè 3 Ô Lưu Thủ Công).</small>
</div>
<label class="ext-switch"><input type="checkbox" id="set-autosave-on" ${s.autoSaveEnabled?"checked" :""}><span></span></label>
</div>

<div class="ext-set-row">
<div class="ext-set-info">
<strong>⏱️ Chu Kỳ Tự Động Lưu</strong>
<small>Khoảng thời gian giữa các lần Auto-Save tự động khi đang chơi.</small>
</div>
<select id="set-autosave-int" class="ext-set-select" ${s.autoSaveEnabled?"" :"disabled"}>
<option value="5" ${Number(s.autoSaveInterval)===5?"selected" :""}>Mỗi 5 giây</option>
<option value="8" ${Number(s.autoSaveInterval)===8?"selected" :""}>Mỗi 8 giây (Mặc định)</option>
<option value="15" ${Number(s.autoSaveInterval)===15?"selected" :""}>Mỗi 15 giây</option>
<option value="30" ${Number(s.autoSaveInterval)===30?"selected" :""}>Mỗi 30 giây</option>
<option value="60" ${Number(s.autoSaveInterval)===60?"selected" :""}>Mỗi 60 giây</option>
</select>
</div>
</div>
`;
body.querySelector("#set-ten-safe").addEventListener("change",(e)=>this.set("tenExtremeSafeMode",e.target.checked));
body.querySelector("#set-autosave-on").addEventListener("change",(e)=>{
this.set("autoSaveEnabled",e.target.checked);
const intSel=body.querySelector("#set-autosave-int");
if (intSel) intSel.disabled= !e.target.checked;
});
body.querySelector("#set-autosave-int").addEventListener("change",(e)=>{
const sec=parseInt(e.target.value,10)||8;
this.set("autoSaveInterval",sec);
const g=global.vanCoTienDoGame;
if (g) g.autoSaveTimer=sec;
});
}
}
});

})(window);
