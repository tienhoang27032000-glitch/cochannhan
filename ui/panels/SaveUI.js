(function (global) {
"use strict";
function _renderSettings() {
const d=this.dom;
if (!this.game) return;
if (d.settingsAutoSaveInfo&&typeof this.game.getAutoSaveSummary==="function") {
const autoSum=this.game.getAutoSaveSummary();
const saveVer=global.GameEngine&&global.GameEngine.SAVE_VERSION?`v${global.GameEngine.SAVE_VERSION}` :"v4";
d.settingsAutoSaveInfo.textContent=autoSum
?`Bản Auto-Save riêng (Save ${saveVer}): ${autoSum.label}${autoSum.savedAt?" | Lúc: " + autoSum.savedAt :""} (Tự sao lưu dự phòng xoay vòng, không tự ghi đè các Ô Lưu bên dưới).`
:`Chưa có dữ liệu Auto-Save (Chuẩn Save ${saveVer} tách biệt hoàn toàn với các Ô Lưu Thủ Công).`;
d.settingsAutoSaveInfo.style.color="";
}
if (!d.saveSlotsContainer) return;
const cardsHtml=[];
if (typeof this.game.checkSaveConsistency==="function") {
const diag=this.game.checkSaveConsistency();
const stg=diag.storage||{usedKB:0,gameKB:0,estimatedMaxKB:204800,percent:0,backend:"indexeddb",backendLabel:"IndexedDB + Nén LZW"};
const fmtSize=(kb)=>kb>=1024?`${(kb / 1024).toFixed(kb>=10240?0 :1)} MB` :`${kb.toLocaleString("vi-VN")} KB`;
const barColor=stg.percent>=80?"#ff5252" :(stg.percent>=60?"#ff9f43" :"#5cc995");
const backendIcon=stg.backend==="indexeddb"?"🗄️" :"📦";
const issuesHtml=(diag.issues||[]).map(it=>{
const col=it.level==="danger"?"#ff8a8a" :(it.level==="warning"?"#ffd700" :"#85c1e9");
const icon=it.level==="danger"?"❌" :(it.level==="warning"?"⚠️" :"ℹ️");
return `<p style="font-size:11.5px;color:${col};margin:3px 0 0 0;">${icon} ${global.UIManager.escapeHtml(it.text)}</p>`;
}).join("");
const okBanner=diag.consistent&&(!diag.issues||diag.issues.length===0)
?`<p style="font-size:11.5px;color:#7ef7c4;margin:3px 0 0 0;">✅ Hệ thống lưu trữ ổn định (${backendIcon} ${global.UIManager.escapeHtml(stg.backendLabel||"IndexedDB + Nén LZW")} • Hỗ trợ tối đa 20 Ô Lưu &amp; file tới 50 MB).</p>`
:"";
const errBanner=this.game.lastSaveError
?`<p style="font-size:11.5px;color:#ff6b6b;margin:4px 0 0 0;">❌ Lỗi lưu gần nhất: ${global.UIManager.escapeHtml(this.game.lastSaveError.reason)}</p>`
:"";
cardsHtml.push(`
<div class="save-slot-card" style="flex-direction:column;align-items:stretch;border-color:${barColor};background:rgba(12,18,26,0.75);">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;">
<strong>🛡️ Sức Khỏe Lưu Trữ (Save v${global.GameEngine?global.GameEngine.SAVE_VERSION :5} • ${backendIcon} ${global.UIManager.escapeHtml(stg.backendLabel||"IndexedDB")})</strong>
<span style="color:${barColor};">${stg.unavailable?"Bộ nhớ trình duyệt bị chặn" :`Tổng: ${fmtSize(stg.gameKB)} (Save ${fmtSize(stg.saveKB!==undefined?stg.saveKB :stg.gameKB)} • 🎵 Nhạc ${fmtSize(stg.audioKB||0)} / ${stg.audioCount||0} bài) / ~${fmtSize(stg.estimatedMaxKB)} (${stg.percent}%)`}</span>
</div>
<div class="progress-bar" style="height:5px;margin-top:5px;">
<div class="progress-fill" style="width:${Math.max(2,stg.percent)}%;background:${barColor};"></div>
</div>
                        ${okBanner}${issuesHtml}${errBanner}
</div>
                `);
}
const totalSlots=typeof this.game.getSaveSlotCount==="function"?this.game.getSaveSlotCount() :3;
for (let slotNum=1;slotNum<=totalSlots;slotNum++) {
const summary=global.UIManager.escapeHtml(this.game.getSaveSlotSummary(slotNum));
const hasData=typeof this.game.hasSlotData==="function"?this.game.hasSlotData(slotNum) :false;
const backupLabelRaw=typeof this.game.hasSlotBackup==="function"?this.game.hasSlotBackup(slotNum) :null;
const backupLabel=backupLabelRaw?global.UIManager.escapeHtml(backupLabelRaw) :null;
const isActive=this.game.activeSaveSlot===slotNum;
const slotTag=slotNum>3?" (Mở rộng tự động)" :" (Độc lập)";
cardsHtml.push(`
<div class="save-slot-card" style="${isActive?"border-color:#5cc995;" :""}">
<div class="save-slot-meta">
<strong>🔒 Ô Lưu ${slotNum}${slotTag}${isActive?' <span class="badge" style="color:#7ef7c4">Đang chọn</span>' :""}</strong>
<p class="sub-text">${summary}</p>
</div>
<div class="save-actions">
<button class="btn-mini btn-save-style btn-save-slot" data-slot="${slotNum}">💾 Lưu</button>
<button class="btn-mini btn-load-style btn-load-slot" data-slot="${slotNum}" ${hasData?"" :"disabled"}>📂 Tải</button>
                            ${backupLabel?`<button class="btn-mini btn-restore-style btn-restore-slot" data-slot="${slotNum}" title="Khôi phục bản cũ: ${backupLabel}">↩️ Hoàn Tác</button>` :""}
                            ${hasData?`<button class="btn-mini btn-danger btn-delete-slot" data-slot="${slotNum}" title="Xóa Ô Lưu ${slotNum}">🗑️</button>` :""}
</div>
</div>
                `);
}
const bgm=global.vanCoBgm;
const savedTracks=(bgm&&typeof bgm.listSavedTracks==="function")?bgm.listSavedTracks() :[];
const scrMap=(bgm&&typeof bgm.getScreenTrackAssignments==="function")?bgm.getScreenTrackAssignments() :{hub:"",battle:"",tk_story:""};
const activeTid=(bgm&&typeof bgm.getActiveCustomTrackId==="function")?bgm.getActiveCustomTrackId() :"";
const stgAudio=(global.VanCoSaveStorage&&typeof global.VanCoSaveStorage.getUsageInfo==="function")?global.VanCoSaveStorage.getUsageInfo() :{audioKB:0,maxAudioTracks:24};
const fmtB=(b)=>{const kb=Math.round((b||0)/1024);return kb>=1024?`${(kb/1024).toFixed(1)} MB` :`${kb} KB`;};
const musicListHtml=savedTracks.length===0
?`<p class="sub-text" style="margin:6px 0 0 0;font-size:11.5px;">Chưa lưu file nhạc nào trong kho IndexedDB. Bấm <strong>📁 Tải &amp; Lưu File Nhạc</strong> để lưu vĩnh viễn (.mp3, .wav, .ogg, .m4a — tối đa 40 MB/bài, lưu chung bộ nhớ 200 MB+ với các Ô Lưu)!</p>`
:`<div style="display:flex;flex-direction:column;gap:5px;margin-top:8px;max-height:190px;overflow-y:auto;">${savedTracks.map(tr=>{
const isAct=(tr.id===activeTid&&bgm&&bgm.trackPref==="custom");
const isHub=(scrMap.hub===tr.id);
const isBat=(scrMap.battle===tr.id);
const tagStr=(isAct?" [▶ Đang phát]" :"") + (isHub?" [🏠 Hub]" :"") + (isBat?" [⚔️ Trận]" :"");
return `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;padding:5px 8px;border:1px solid ${isAct?"#7ef7c4" :"rgba(184,151,88,0.28)"};border-radius:6px;background:rgba(8,13,22,0.75);">
<div style="flex:1;min-width:140px;font-size:11.5px;">
<strong style="color:${isAct?"#ffd700" :"#e6dfd5"};">🎵 ${global.UIManager.escapeHtml(tr.name)}</strong>
<span class="sub-text" style="margin-left:5px;">(${fmtB(tr.size)}${global.UIManager.escapeHtml(tagStr)})</span>
</div>
<div style="display:flex;gap:4px;flex-wrap:wrap;">
<button class="btn-mini btn-primary btn-saveui-play-bgm" data-tid="${global.UIManager.escapeHtml(tr.id)}">▶ Phát</button>
<button class="btn-mini ${isHub?"btn-accent" :"btn-secondary"} btn-saveui-hub-bgm" data-tid="${global.UIManager.escapeHtml(tr.id)}">🏠 Hub</button>
<button class="btn-mini ${isBat?"btn-accent" :"btn-secondary"} btn-saveui-bat-bgm" data-tid="${global.UIManager.escapeHtml(tr.id)}">⚔️ Trận</button>
<button class="btn-mini btn-danger btn-saveui-del-bgm" data-tid="${global.UIManager.escapeHtml(tr.id)}">🗑️</button>
</div>
</div>`;
}).join("")}</div>`;

cardsHtml.push(`
<div class="save-slot-card" style="flex-direction:column;align-items:stretch;border-color:#4ce6ff;background:rgba(10,20,32,0.78);margin-top:4px;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
<div>
<strong style="color:#7ef7f0;font-size:12.5px;">🎵 Kho File Nhạc Nền Lưu Trong IndexedDB (${savedTracks.length}/${stgAudio.maxAudioTracks||24} bài • ${fmtB((stgAudio.audioKB||0)*1024)})</strong>
<div class="sub-text" style="font-size:11px;margin-top:2px;">Lưu trực tiếp file âm thanh trong bộ nhớ trình duyệt — tải lại trang không mất!</div>
</div>
<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
<input type="file" id="saveui-bgm-file-input" accept="audio/*" multiple style="display:none;">
<button id="btn-saveui-upload-bgm" class="btn-mini btn-accent">📁 Tải &amp; Lưu File Nhạc</button>
${savedTracks.length>0?`<button id="btn-saveui-clear-bgm" class="btn-mini btn-danger">🗑️ Xóa Hết Nhạc</button>` :""}
</div>
</div>
${musicListHtml}
</div>
`);
d.saveSlotsContainer.innerHTML=cardsHtml.join("");

const upBtn=d.saveSlotsContainer.querySelector("#btn-saveui-upload-bgm");
const upInp=d.saveSlotsContainer.querySelector("#saveui-bgm-file-input");
if (upBtn&&upInp) {
upBtn.addEventListener("click",()=>upInp.click());
upInp.addEventListener("change",async (e)=>{
const files=Array.from(e.target.files||[]);
if (!files.length|| !global.vanCoBgm) return;
upBtn.disabled=true;
upBtn.textContent="⏳ Đang lưu...";
let savedCnt=0;
let lastErr="";
for (let i=0;i<files.length;i++) {
const r=await global.vanCoBgm.saveAndLoadCustomFile(files[i],{playNow:i===0});
if (r&&r.ok) savedCnt +=1;
else if (r&&r.reason) lastErr=r.reason;
}
upInp.value="";
if (savedCnt>0&&typeof this.addLog==="function") {
this.addLog(`🎵 Đã lưu ${savedCnt} file nhạc nền vào kho IndexedDB (giữ vĩnh viễn khi tải lại trang)!`,"system");
}
if (lastErr) alert(`⚠️ ${lastErr}`);
this.renderSettingsTab();
});
}
const clrBgmBtn=d.saveSlotsContainer.querySelector("#btn-saveui-clear-bgm");
if (clrBgmBtn) {
clrBgmBtn.addEventListener("click",async ()=>{
if (!confirm("Xóa toàn bộ file nhạc đã lưu trong IndexedDB? (Các Ô Lưu game được giữ nguyên!)")) return;
if (global.vanCoBgm&&typeof global.vanCoBgm.clearAllSavedTracks==="function") {
await global.vanCoBgm.clearAllSavedTracks();
}
this.renderSettingsTab();
});
}
d.saveSlotsContainer.querySelectorAll(".btn-saveui-play-bgm").forEach(btn=>{
btn.addEventListener("click",async ()=>{
const tid=btn.getAttribute("data-tid");
if (global.vanCoBgm&&tid) {
await global.vanCoBgm.selectSavedTrack(tid,{autoPlay:true});
this.renderSettingsTab();
}
});
});
d.saveSlotsContainer.querySelectorAll(".btn-saveui-hub-bgm").forEach(btn=>{
btn.addEventListener("click",()=>{
const tid=btn.getAttribute("data-tid");
if (global.vanCoBgm&&tid) {
global.vanCoBgm.setScreenCustomTrack("hub",tid);
this.renderSettingsTab();
}
});
});
d.saveSlotsContainer.querySelectorAll(".btn-saveui-bat-bgm").forEach(btn=>{
btn.addEventListener("click",()=>{
const tid=btn.getAttribute("data-tid");
if (global.vanCoBgm&&tid) {
global.vanCoBgm.setScreenCustomTrack("battle",tid);
this.renderSettingsTab();
}
});
});
d.saveSlotsContainer.querySelectorAll(".btn-saveui-del-bgm").forEach(btn=>{
btn.addEventListener("click",async ()=>{
const tid=btn.getAttribute("data-tid");
if (global.vanCoBgm&&tid) {
await global.vanCoBgm.deleteSavedTrack(tid);
this.renderSettingsTab();
}
});
});
}
class SaveUI {
constructor(uiManager) {this.ui=uiManager||null;}
render() {if (this.ui) _renderSettings.call(this.ui);}
}
global.SaveUI=SaveUI;
})(window);
