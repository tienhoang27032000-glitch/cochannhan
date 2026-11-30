(function (global) {
"use strict";

// ==============================================================================
// TELEPORT MAP UI — Bản đồ chọn nơi đến của Định Tiên Du Cổ
// Dùng chung cho Ngũ Vực (thế giới vô hạn) và Phúc Địa (thế giới có biên).
// - Chạm vào bản đồ để chọn điểm; chạm gần địa danh sẽ tự bám vào địa danh.
// - Danh sách "Nơi gần nhất" giúp chọn chính xác trên điện thoại.
// - Chỉ dịch chuyển khi bấm [Dịch Chuyển]; hủy thì không tốn Chân Nguyên.
// ==============================================================================

const PX_PER_METER=16;

class TeleportMapUI {
constructor() {
this._open=false;
this._el=null;
this._cfg=null;
this._ctx=null;
this._cv=null;
this._base=null;
this._baseKey="";
this._markers=[];
this._sel=null;
this._range=0;
this._rangeIdx=0;
this._raf=null;
this._t=0;
this._sizeCss=320;
this._onKey=null;
this._ptrs=new Map();
this._drag=null;
this._pinch=null;
this._rebakeTimer=null;
this._baseView=null;
}

isOpen() {return this._open;}

_build() {
if (this._el) return;
const el=document.createElement("div");
el.id="vanco-teleport-map-modal";
el.className="modal-backdrop hidden";
el.style.position="fixed";
el.style.zIndex="340";
el.innerHTML=`
<div class="modal-window" id="tpm-window" style="max-width:560px;width:96vw;max-height:96dvh;display:flex;flex-direction:column;overflow:hidden;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-shrink:0;padding:10px 14px;">
<div style="min-width:0;">
<h2 id="tpm-title" style="margin:0;font-size:15.5px;color:#7ef7c4;">🦋 Định Tiên Du</h2>
<div id="tpm-sub" class="sub-text" style="font-size:11px;margin-top:1px;"></div>
</div>
<button id="tpm-close" class="btn-mini btn-danger" style="flex-shrink:0;">✕</button>
</div>
<div class="modal-body" style="padding:10px 12px;overflow-y:auto;-webkit-overflow-scrolling:touch;flex:1;min-height:0;">
<div id="tpm-ranges" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin-bottom:8px;"></div>
<div style="display:flex;justify-content:center;">
<canvas id="tpm-canvas" style="border:2px solid #7ef7c4;border-radius:4px;touch-action:none;cursor:crosshair;background:#05080c;"></canvas>
</div>
<div id="tpm-legend" class="sub-text" style="font-size:10.5px;text-align:center;margin-top:5px;"></div>
<div id="tpm-coord-box" class="sim-box" style="margin-top:7px;padding:7px 9px;border-color:#4ce6ff;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:5px;">
<strong style="font-size:12px;color:#7ef7f0;">🧭 Nhập Tọa Độ Dịch Chuyển (mét)</strong>
<span id="tpm-coord-limit" class="sub-text" style="font-size:10.5px;color:#ffd700;"></span>
</div>
<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
<label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;color:#e6dfd5;flex:1 1 95px;min-width:90px;">
<span style="color:#7ef7c4;font-weight:bold;">X:</span>
<input id="tpm-inp-x" type="text" inputmode="text" autocomplete="off" spellcheck="false" placeholder="0" style="width:100%;min-width:0;padding:4px 7px;font-size:12.5px;background:#0a1018;color:#ffffff;border:1px solid #4a5a6a;border-radius:5px;">
</label>
<label style="display:inline-flex;align-items:center;gap:4px;font-size:12px;color:#e6dfd5;flex:1 1 95px;min-width:90px;">
<span style="color:#7ef7c4;font-weight:bold;">Y:</span>
<input id="tpm-inp-y" type="text" inputmode="text" autocomplete="off" spellcheck="false" placeholder="0" style="width:100%;min-width:0;padding:4px 7px;font-size:12.5px;background:#0a1018;color:#ffffff;border:1px solid #4a5a6a;border-radius:5px;">
</label>
<button id="tpm-btn-locate" class="btn-mini btn-primary" style="padding:5px 9px;font-size:11.5px;white-space:nowrap;" title="Xem điểm này trên bản đồ">🎯 Định Vị</button>
<button id="tpm-btn-go-coord" class="btn-mini btn-accent" style="padding:5px 9px;font-size:11.5px;white-space:nowrap;" title="Dịch chuyển thẳng tới tọa độ vừa nhập">🦋 Bay Ngay</button>
</div>
<div id="tpm-coord-msg" class="sub-text" style="font-size:11px;margin-top:4px;display:none;"></div>
</div>
<div id="tpm-selbox" class="sim-box" style="margin-top:7px;padding:8px 10px;border-color:#7ef7c4;">
<div id="tpm-seltext" style="font-size:12.5px;color:#e6dfd5;">Chạm vào bản đồ để chọn nơi đến.</div>
</div>
<div id="tpm-list" style="display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;max-height:104px;overflow-y:auto;"></div>
</div>
<div style="display:flex;gap:8px;justify-content:flex-end;flex-shrink:0;padding:8px 12px;border-top:1px solid var(--border-bronze);">
<button id="tpm-cancel" class="btn-secondary">Hủy</button>
<button id="tpm-go" class="btn-accent" disabled>🦋 Dịch Chuyển</button>
</div>
</div>`;
document.body.appendChild(el);
this._el=el;
this._cv=el.querySelector("#tpm-canvas");
this._ctx=this._cv.getContext("2d");

const closeIt=()=>this.close(true);
el.querySelector("#tpm-close").addEventListener("click",closeIt);
el.querySelector("#tpm-cancel").addEventListener("click",closeIt);
el.addEventListener("pointerdown",(e)=>{if (e.target===el) closeIt();});
el.querySelector("#tpm-go").addEventListener("click",()=>this._confirm());
this._inpX=el.querySelector("#tpm-inp-x");
this._inpY=el.querySelector("#tpm-inp-y");
this._coordMsg=el.querySelector("#tpm-coord-msg");
el.querySelector("#tpm-btn-locate").addEventListener("click",()=>this._applyCoordInput(false));
el.querySelector("#tpm-btn-go-coord").addEventListener("click",()=>this._applyCoordInput(true));

this._cv.addEventListener("pointerdown",(e)=>this._onPtrDown(e));
this._cv.addEventListener("pointermove",(e)=>this._onPtrMove(e));
const up=(e)=>this._onPtrUp(e);
this._cv.addEventListener("pointerup",up);
this._cv.addEventListener("pointercancel",up);
this._cv.addEventListener("wheel",(e)=>{
if (!this._open||!this._zoomable()) return;
e.preventDefault();
const p=this._localXY(e);
this._zoomAt(Math.exp(-e.deltaY*0.0016),p.x,p.y);
},{passive:false});
}

_zoomable() {return !!(this._cfg&&this._cfg.zoomable);}

_localXY(e) {
const rect=this._cv.getBoundingClientRect();
const k=this._sizeCss/(rect.width||this._sizeCss);
return {x:(e.clientX - rect.left)*k,y:(e.clientY - rect.top)*k};
}

_onPtrDown(e) {
if (!this._open||!this._cfg) return;
e.preventDefault();
if (!this._zoomable()) {this._pickAt(e);return;}
try {this._cv.setPointerCapture(e.pointerId);} catch (err) {}
const p=this._localXY(e);
this._ptrs.set(e.pointerId,p);
if (this._ptrs.size===1) {
this._drag={lx:p.x,ly:p.y,sx:p.x,sy:p.y,moved:false};
} else if (this._ptrs.size===2) {
const a=[...this._ptrs.values()];
this._pinch={d:Math.max(8,Math.hypot(a[0].x - a[1].x,a[0].y - a[1].y))};
if (this._drag) this._drag.moved=true;
}
}

_onPtrMove(e) {
if (!this._open||!this._cfg) return;
if (!this._zoomable()) {if (e.buttons&1) this._pickAt(e);return;}
if (!this._ptrs.has(e.pointerId)) return;
const p=this._localXY(e);
this._ptrs.set(e.pointerId,p);
if (this._ptrs.size>=2&&this._pinch) {
const a=[...this._ptrs.values()];
const d=Math.max(8,Math.hypot(a[0].x - a[1].x,a[0].y - a[1].y));
const mid={x:(a[0].x + a[1].x)/2,y:(a[0].y + a[1].y)/2};
this._zoomAt(d/this._pinch.d,mid.x,mid.y);
this._pinch.d=d;
return;
}
const dr=this._drag;
if (!dr) return;
if (!dr.moved&&Math.hypot(p.x - dr.sx,p.y - dr.sy)>7) dr.moved=true;
if (dr.moved) {
const S=this._sizeCss;
this._cx -=(p.x - dr.lx)*(this._range*2/S);
this._cy -=(p.y - dr.ly)*(this._range*2/S);
if (this._cfg&&this._cfg.bounds) {
const maxOff=Math.max(0,this._cfg.bounds - this._range*0.5);
this._cx=Math.max(-maxOff,Math.min(maxOff,this._cx));
this._cy=Math.max(-maxOff,Math.min(maxOff,this._cy));
}
this._scheduleRefresh();
}
dr.lx=p.x;dr.ly=p.y;
}

_onPtrUp(e) {
if (!this._zoomable()) return;
const had=this._ptrs.has(e.pointerId);
this._ptrs.delete(e.pointerId);
if (!had) return;
const dr=this._drag;
if (this._ptrs.size===0) {
this._pinch=null;
this._drag=null;
if (dr&&!dr.moved&&e.type==="pointerup") this._pickAt(e);
} else if (this._ptrs.size===1) {
this._pinch=null;
const only=[...this._ptrs.values()][0];
this._drag={lx:only.x,ly:only.y,sx:only.x,sy:only.y,moved:true};
}
}

// Thu phóng quanh một điểm trên màn hình (giữ nguyên điểm thế giới dưới con trỏ)
_zoomAt(factor,sx,sy) {
if (!this._zoomable()||!isFinite(factor)||factor<=0) return;
const S=this._sizeCss;
if (sx==null) {sx=S/2;sy=S/2;}
const w=this._toWorld(sx,sy);
const r2=this._clampRange(this._range/factor);
this._range=r2;
this._cx=w.x - (sx/S - 0.5)*2*r2;
this._cy=w.y - (sy/S - 0.5)*2*r2;
this._syncZoomUI();
this._scheduleRefresh();
}

_clampRange(r) {
const lo=this._cfg.minRange||120;
const hi=this._cfg.maxRange||1e9;
return Math.max(lo,Math.min(hi,r));
}

_scheduleRefresh() {
if (this._rebakeTimer) clearTimeout(this._rebakeTimer);
this._rebakeTimer=setTimeout(()=>{this._rebakeTimer=null;if (this._open) this._refreshView();},130);
}

open(cfg) {
if (!cfg) return false;
this._build();
this._cfg=cfg;
this._open=true;
this._sel=null;
this._baseKey="";
this._base=null;
this._t=0;
this._ptrs.clear();this._drag=null;this._pinch=null;
if (this._rebakeTimer) {clearTimeout(this._rebakeTimer);this._rebakeTimer=null;}
this._el.classList.remove("hidden");

const accent=cfg.accent||"#7ef7c4";
this._el.querySelector("#tpm-title").textContent=cfg.title||"🦋 Định Tiên Du";
this._el.querySelector("#tpm-title").style.color=accent;
this._el.querySelector("#tpm-sub").textContent=cfg.subtitle||"";
this._cv.style.borderColor=accent;
this._el.querySelector("#tpm-window").style.borderColor=accent;
this._el.querySelector("#tpm-selbox").style.borderColor=accent;

this._buildRangeButtons();
this._initCoordBox();
this._resize();
this._initView();

this._onKey=(e)=>{
if (!this._open) return;
if (e.code==="Escape") {e.preventDefault();e.stopPropagation();this.close(true);}
else if (e.code==="Enter"||e.code==="NumpadEnter") {
e.preventDefault();e.stopPropagation();
const ae=document.activeElement;
if (ae&&(ae===this._inpX||ae===this._inpY)) {
const pxM=this._parseCoordValue(this._inpX.value);
const pyM=this._parseCoordValue(this._inpY.value);
const matchesSel=Boolean(this._sel&&Number.isFinite(pxM)&&Number.isFinite(pyM)
&&Math.abs(Math.round(this._sel.x/PX_PER_METER) - Math.round(pxM))<=1
&&Math.abs(Math.round(this._sel.y/PX_PER_METER) - Math.round(pyM))<=1);
if (matchesSel) this._confirm();
else this._applyCoordInput(false);
return;
}
this._confirm();
}
};
window.addEventListener("keydown",this._onKey,true);
this._onResize=()=>this._resize();
window.addEventListener("resize",this._onResize);

const tick=()=>{
if (!this._open) {this._raf=null;return;}
this._t+=0.016;
this._draw();
this._raf=requestAnimationFrame(tick);
};
if (this._raf) cancelAnimationFrame(this._raf);
this._raf=requestAnimationFrame(tick);
return true;
}

close(cancelled) {
if (!this._open) return;
this._open=false;
if (this._el) this._el.classList.add("hidden");
if (this._raf) {cancelAnimationFrame(this._raf);this._raf=null;}
if (this._onKey) {window.removeEventListener("keydown",this._onKey,true);this._onKey=null;}
if (this._onResize) {window.removeEventListener("resize",this._onResize);this._onResize=null;}
const cfg=this._cfg;
this._cfg=null;
this._base=null;
if (this._rebakeTimer) {clearTimeout(this._rebakeTimer);this._rebakeTimer=null;}
this._ptrs.clear();this._drag=null;this._pinch=null;
if (cancelled&&cfg&&typeof cfg.onCancel==="function") {
try {cfg.onCancel();} catch (err) {console.error("[TeleportMap] onCancel:",err);}
}
}

_getCoordBounds() {
const cfg=this._cfg;
if (cfg&&cfg.bounds) {
const limPx=Math.max(0,cfg.bounds - 26);
const maxM=Math.floor(limPx / PX_PER_METER);
return {bounded:true,minM:-maxM,maxM:maxM,limPx:limPx};
}
return {bounded:false,minM:-Infinity,maxM:Infinity,limPx:Infinity};
}

_setCoordMsg(text,color="#7ef7c4") {
if (!this._coordMsg) return;
if (!text) {
this._coordMsg.textContent="";
this._coordMsg.style.display="none";
return;
}
this._coordMsg.textContent=text;
this._coordMsg.style.color=color;
this._coordMsg.style.display="block";
}

_initCoordBox() {
const cfg=this._cfg;
if (!cfg||!this._el) return;
const b=this._getCoordBounds();
const limEl=this._el.querySelector("#tpm-coord-limit");
if (limEl) {
limEl.textContent=b.bounded
?`Biên giới ${(global.vanCoTienDoGame&&global.vanCoTienDoGame.aperture&&global.vanCoTienDoGame.aperture.rank>=8)?"Động Thiên" :"Phúc Địa"}: ±${b.maxM.toLocaleString("vi-VN")}m`
:"Ngũ Vực: Không giới hạn tọa độ (đơn vị: mét)";
}
const cBox=this._el.querySelector("#tpm-coord-box");
if (cBox) cBox.style.borderColor=cfg.accent||"#4ce6ff";
if (this._inpX) this._inpX.value=String(Math.round((cfg.player.x||0)/PX_PER_METER));
if (this._inpY) this._inpY.value=String(Math.round((cfg.player.y||0)/PX_PER_METER));
this._setCoordMsg("");
}

_parseCoordValue(raw) {
if (raw===null||raw===undefined) return NaN;
let s=String(raw).trim().replace(/[\s_]+/g,"").replace(/m$/i,"");
if (!s) return NaN;
if (/^[+-]?\d{1,3}(\.\d{3})+$/.test(s)) {
s=s.replace(/\./g,"");
} else if (/^[+-]?\d{1,3}(,\d{3})+$/.test(s)) {
s=s.replace(/,/g,"");
} else {
s=s.replace(/,(?=\d{3}(?:\D|$))/g,"").replace(/,/g,".");
}
const v=Number(s);
return Number.isFinite(v)?v :NaN;
}

_applyCoordInput(andTeleport=false) {
if (!this._open||!this._cfg||!this._inpX||!this._inpY) return false;
const rawX=this._parseCoordValue(this._inpX.value);
const rawY=this._parseCoordValue(this._inpY.value);
if (!Number.isFinite(rawX)||!Number.isFinite(rawY)||!Number.isFinite(rawX*PX_PER_METER)||!Number.isFinite(rawY*PX_PER_METER)) {
this._setCoordMsg("❌ Vui lòng nhập số tọa độ X và Y hợp lệ (ví dụ: -500 hoặc 50000000000).","#ff6b6b");
return false;
}
const b=this._getCoordBounds();
let xm=rawX;let ym=rawY;
let wasClamped=false;
if (b.bounded&&(xm<b.minM||xm>b.maxM||ym<b.minM||ym>b.maxM)) {
xm=Math.max(b.minM,Math.min(b.maxM,xm));
ym=Math.max(b.minM,Math.min(b.maxM,ym));
wasClamped=true;
}
const wx=xm*PX_PER_METER;
const wy=ym*PX_PER_METER;
if (!b.bounded||this._zoomable()) {
this._cx=wx;
this._cy=wy;
this._syncZoomUI();
this._refreshView();
}
this._select(wx,wy,null,true);
const finalXm=Math.round(this._sel.x / PX_PER_METER);
const finalYm=Math.round(this._sel.y / PX_PER_METER);
this._inpX.value=String(finalXm);
this._inpY.value=String(finalYm);

if (wasClamped&&b.bounded) {
this._setCoordMsg(
`⚠️ Tọa độ vượt ngoài Khiếu Bích ${(global.vanCoTienDoGame&&global.vanCoTienDoGame.aperture&&global.vanCoTienDoGame.aperture.rank>=8)?"Động Thiên" :"Phúc Địa"} (±${b.maxM.toLocaleString("vi-VN")}m) — đã tự giới hạn vào sát biên (${finalXm.toLocaleString("vi-VN")}m, ${finalYm.toLocaleString("vi-VN")}m).${andTeleport?" Bấm [🦋 Dịch Chuyển] nếu muốn tới điểm này." :""}`,
"#ff9f43"
);
return true;
}
if (Math.abs(finalXm - Math.round(xm))>1||Math.abs(finalYm - Math.round(ym))>1) {
this._setCoordMsg(`✅ Đã định vị đất liền gần nhất: (${finalXm.toLocaleString("vi-VN")}m, ${finalYm.toLocaleString("vi-VN")}m).`,"#7ef7c4");
} else {
this._setCoordMsg(`✅ Đã định vị tọa độ (${finalXm.toLocaleString("vi-VN")}m, ${finalYm.toLocaleString("vi-VN")}m).`,"#7ef7c4");
}
if (andTeleport) {
this._confirm();
}
return true;
}

_buildRangeButtons() {
const box=this._el.querySelector("#tpm-ranges");
box.innerHTML="";
const cfg=this._cfg;
if (!cfg.zoomable) {box.style.display="none";return;}
box.style.display="flex";
box.style.alignItems="center";
box.innerHTML=`
<button id="tpm-zout" class="btn-mini" title="Thu nhỏ" style="font-size:15px;padding:3px 11px;">➖</button>
<input id="tpm-zslider" type="range" min="0" max="1000" step="1" style="flex:1 1 120px;min-width:90px;max-width:260px;accent-color:#7ef7c4;">
<button id="tpm-zin" class="btn-mini" title="Phóng to" style="font-size:15px;padding:3px 11px;">➕</button>
<button id="tpm-zme" class="btn-mini" title="Về chỗ nhân vật">⌖ Về chỗ tôi</button>
<span id="tpm-zlabel" class="sub-text" style="width:100%;text-align:center;font-size:11px;margin-top:-2px;"></span>`;
box.style.flexWrap="wrap";
box.querySelector("#tpm-zout").addEventListener("click",()=>this._zoomAt(1/1.8));
box.querySelector("#tpm-zin").addEventListener("click",()=>this._zoomAt(1.8));
box.querySelector("#tpm-zme").addEventListener("click",()=>{
this._cx=this._cfg.player.x;this._cy=this._cfg.player.y;
this._syncZoomUI();this._scheduleRefresh();
});
box.querySelector("#tpm-zslider").addEventListener("input",(ev)=>{
const lo=Math.log(this._cfg.minRange||120);
const hi=Math.log(this._cfg.maxRange||1e9);
const t=1 - (parseInt(ev.target.value,10)/1000);
const S=this._sizeCss;
const r2=this._clampRange(Math.exp(lo + (hi - lo)*t));
const f=this._range/r2;
this._zoomAt(f,S/2,S/2);
});
}

_syncZoomUI() {
if (!this._zoomable()||!this._el) return;
const lo=Math.log(this._cfg.minRange||120);
const hi=Math.log(this._cfg.maxRange||1e9);
const t=1 - ((Math.log(this._range) - lo)/Math.max(1e-6,hi - lo));
const sl=this._el.querySelector("#tpm-zslider");
if (sl&&document.activeElement!==sl) sl.value=String(Math.round(Math.max(0,Math.min(1,t))*1000));
const lb=this._el.querySelector("#tpm-zlabel");
const m=this._range/PX_PER_METER;
const txt=m>=1000?`${(m/1000).toLocaleString("vi-VN",{maximumFractionDigits:m>=100000?0 :1})} km` :`${Math.round(m).toLocaleString("vi-VN")} m`;
if (lb) lb.textContent=`🔍 Tầm nhìn ±${txt} • Lăn chuột / chụm hai ngón để thu phóng • Kéo để di chuyển bản đồ`;
}

_resize() {
if (!this._cv) return;
const vw=window.innerWidth||360;
const vh=window.innerHeight||640;
const s=Math.max(220,Math.min(520,Math.floor(Math.min(vw*0.88,vh*0.52))));
this._sizeCss=s;
const dpr=Math.min(2.5,window.devicePixelRatio||1);
this._cv.style.width=`${s}px`;
this._cv.style.height=`${s}px`;
this._cv.width=Math.round(s*dpr);
this._cv.height=Math.round(s*dpr);
this._dpr=dpr;
}

_initView() {
const cfg=this._cfg;
if (cfg.bounds) {
this._range=cfg.zoomable?this._clampRange(cfg.initialRange||cfg.bounds) :cfg.bounds;
this._cx=0;this._cy=0;
} else {
this._range=this._clampRange(cfg.initialRange||25000);
this._cx=cfg.player.x;this._cy=cfg.player.y;
}
this._syncZoomUI();
this._refreshView();
}

// Dựng lại nền + địa danh cho vùng đang xem (có lề 25% để kéo bản đồ không lộ viền)
_refreshView() {
const cfg=this._cfg;
if (!cfg) return;
let bcx=this._cx,bcy=this._cy,br=this._range;
if (cfg.bounds) {bcx=0;bcy=0;br=cfg.bounds;} else {br=this._range*1.25;}
const key=`${Math.round(bcx)}_${Math.round(bcy)}_${Math.round(br)}`;
if (this._baseKey!==key) {
this._baseKey=key;
this._base=this._bakeBase(bcx,bcy,br);
this._baseView={cx:bcx,cy:bcy,r:br};
}
let list=[];
const cap=cfg.markerMaxRange||Infinity;
if (br<=cap) {
try {
list=(cfg.markers?cfg.markers(bcx - br,bcy - br,bcx + br,bcy + br) :[])||[];
} catch (err) {console.error("[TeleportMap] markers:",err);}
}
this._markers=list.filter(m=>Math.abs(m.x - bcx)<=br&&Math.abs(m.y - bcy)<=br);
this._markersHidden=br>cap;
this._buildList();
this._updateSelText();
this._buildLegend();
}

_bakeBase(cx,cy,r) {
const cfg=this._cfg;
if (cfg.baseCanvas&&cfg.bounds) return cfg.baseCanvas;
const N=cfg.gridN||56;
const c=document.createElement("canvas");
c.width=N;c.height=N;
const g=c.getContext("2d");
const img=g.createImageData(N,N);
const d=img.data;
for (let py=0;py<N;py++) {
const wy=cy + ((py + 0.5)/N - 0.5)*r*2;
for (let px=0;px<N;px++) {
const wx=cx + ((px + 0.5)/N - 0.5)*r*2;
let rgb=[34,96,62];
try {const s=cfg.sample(wx,wy);if (s&&s.rgb) rgb=s.rgb;} catch (err) {}
const i=(py*N + px)*4;
d[i]=rgb[0];d[i + 1]=rgb[1];d[i + 2]=rgb[2];d[i + 3]=255;
}
}
g.putImageData(img,0,0);
return c;
}

_toScreen(wx,wy) {
const s=this._sizeCss;
return {x:((wx - this._cx)/(this._range*2) + 0.5)*s,y:((wy - this._cy)/(this._range*2) + 0.5)*s};
}

_toWorld(sx,sy) {
const s=this._sizeCss;
return {x:this._cx + (sx/s - 0.5)*this._range*2,y:this._cy + (sy/s - 0.5)*this._range*2};
}

_pickAt(e) {
if (!this._open||!this._cfg) return;
const lp=this._localXY(e);
const sx=lp.x;const sy=lp.y;

// Ưu tiên bám vào địa danh gần nhất trong 16px
let best=null;let bestD=16;
for (const m of this._markers) {
const p=this._toScreen(m.x,m.y);
const dd=Math.hypot(p.x - sx,p.y - sy);
if (dd<bestD) {bestD=dd;best=m;}
}
if (best) {
this._select(best.x + (best.landOffX||0),best.y + (best.landOffY||0),best);
return;
}
const w=this._toWorld(sx,sy);
this._select(w.x,w.y,null);
}

_select(wx,wy,marker,fromCoordInput=false) {
const cfg=this._cfg;
let tx=wx;let ty=wy;
if (cfg.bounds) {
const lim=cfg.bounds - 26;
tx=Math.max(-lim,Math.min(lim,tx));
ty=Math.max(-lim,Math.min(lim,ty));
}
if (!marker&&typeof cfg.resolveTarget==="function") {
try {
const r=cfg.resolveTarget(tx,ty);
if (r&&Number.isFinite(r.x)&&Number.isFinite(r.y)) {tx=r.x;ty=r.y;}
} catch (err) {}
}
let info=null;
if (typeof cfg.sample==="function") {
try {info=cfg.sample(tx,ty);} catch (err) {}
}
this._sel={x:tx,y:ty,marker,info};
if (!fromCoordInput) {
if (this._inpX) this._inpX.value=String(Math.round(tx / PX_PER_METER));
if (this._inpY) this._inpY.value=String(Math.round(ty / PX_PER_METER));
this._setCoordMsg("");
}
this._updateSelText();
}

_dist(x,y) {
const p=this._cfg.player;
return Math.hypot(x - p.x,y - p.y);
}

_fmtDist(px) {
const m=px/PX_PER_METER;
return m>=1000?`${(m/1000).toLocaleString("vi-VN",{maximumFractionDigits:1})} km` :`${Math.round(m).toLocaleString("vi-VN")} m`;
}

_updateSelText() {
const el=this._el;if (!el||!this._cfg) return;
const txt=el.querySelector("#tpm-seltext");
const go=el.querySelector("#tpm-go");
if (!this._sel) {
txt.innerHTML="Chạm vào bản đồ hoặc nhập tọa độ X, Y ở trên để chọn nơi đến.";
go.disabled=true;
return;
}
const s=this._sel;
const xm=Math.round(s.x/PX_PER_METER);const ym=Math.round(s.y/PX_PER_METER);
const where=s.marker?`<strong style="color:#ffd700;">${s.marker.icon||"📍"} ${s.marker.name}</strong>` :`<strong style="color:#7ef7c4;">📍 Điểm tự chọn</strong>`;
const biome=(!s.marker&&s.info&&s.info.name)?` • ${s.info.name}` :"";
const note=(s.info&&s.info.water&&!s.marker)?`<div style="color:#ff9f43;font-size:11px;margin-top:2px;">⚠️ Điểm này là mặt nước.</div>` :"";
txt.innerHTML=`${where}${biome}<div class="sub-text" style="margin-top:2px;">Tọa độ (${xm.toLocaleString("vi-VN")}m, ${ym.toLocaleString("vi-VN")}m) • Cách bạn ${this._fmtDist(this._dist(s.x,s.y))}</div>${note}`;
go.disabled=false;
}

_buildLegend() {
const el=this._el.querySelector("#tpm-legend");
const parts=(this._cfg.legend||[]);
let h=parts.join(" &nbsp;•&nbsp; ");
if (this._markersHidden) h+=(h?"<br>" :"")+"<span style=\"color:#ff9f43\">Thu nhỏ quá xa — đã ẩn địa danh, hãy phóng to hoặc chạm để chọn điểm tự do.</span>";
el.innerHTML=h;
}

_buildList() {
const box=this._el.querySelector("#tpm-list");
box.innerHTML="";
const arr=this._markers.slice().sort((a,b)=>this._dist(a.x,a.y) - this._dist(b.x,b.y)).slice(0,14);
if (!arr.length) {
box.innerHTML=`<div class="sub-text" style="width:100%;text-align:center;">Không có địa danh nào trong tầm nhìn — hãy chạm thẳng lên bản đồ hoặc mở rộng tầm nhìn.</div>`;
return;
}
for (const m of arr) {
const b=document.createElement("button");
b.className="picker-chip";
b.textContent=`${m.icon||"📍"} ${m.name} • ${this._fmtDist(this._dist(m.x,m.y))}`;
b.addEventListener("click",()=>this._select(m.x + (m.landOffX||0),m.y + (m.landOffY||0),m));
box.appendChild(b);
}
}

_draw() {
const ctx=this._ctx;if (!ctx||!this._cfg) return;
const cfg=this._cfg;
const dpr=this._dpr||1;
const S=this._sizeCss;
ctx.setTransform(dpr,0,0,dpr,0,0);
ctx.clearRect(0,0,S,S);
ctx.fillStyle="#05080c";ctx.fillRect(0,0,S,S);
if (this._base&&this._baseView) {
const bv=this._baseView;
const tl=this._toScreen(bv.cx - bv.r,bv.cy - bv.r);
const sz=(bv.r/this._range)*S;
ctx.imageSmoothingEnabled=true;
ctx.drawImage(this._base,tl.x,tl.y,sz,sz);
}
// Lưới mờ
ctx.strokeStyle="rgba(255,255,255,0.07)";ctx.lineWidth=1;
for (let i=1;i<4;i++) {
const p=(S/4)*i;
ctx.beginPath();ctx.moveTo(p,0);ctx.lineTo(p,S);ctx.stroke();
ctx.beginPath();ctx.moveTo(0,p);ctx.lineTo(S,p);ctx.stroke();
}
if (typeof cfg.extraDraw==="function") {
try {cfg.extraDraw(ctx,(wx,wy)=>this._toScreen(wx,wy),S);} catch (err) {}
}

// Địa danh
ctx.textAlign="center";
const showLabels=this._markers.length<=26;
for (const m of this._markers) {
const p=this._toScreen(m.x,m.y);
const col=m.color||"#7ef7c4";
ctx.save();
ctx.fillStyle=col;ctx.strokeStyle="#000";ctx.lineWidth=1.4;
const sz=m.size||5;
if (m.shape==="diamond") {
ctx.beginPath();ctx.moveTo(p.x,p.y - sz);ctx.lineTo(p.x + sz,p.y);ctx.lineTo(p.x,p.y + sz);ctx.lineTo(p.x - sz,p.y);ctx.closePath();ctx.fill();ctx.stroke();
} else if (m.shape==="star") {
ctx.beginPath();
for (let k=0;k<10;k++) {
const rr=(k%2===0)?sz + 2 :(sz + 2)*0.45;
const a=-Math.PI/2 + k*Math.PI/5;
const px=p.x + Math.cos(a)*rr;const py=p.y + Math.sin(a)*rr;
if (k===0) ctx.moveTo(px,py);else ctx.lineTo(px,py);
}
ctx.closePath();ctx.fill();ctx.stroke();
} else {
ctx.fillRect(p.x - sz,p.y - sz,sz*2,sz*2);ctx.strokeRect(p.x - sz,p.y - sz,sz*2,sz*2);
}
if (showLabels&&m.label!==false&&(m.labelAlways||m.shape!=="diamond")) {
ctx.font="bold 10px Georgia";
ctx.lineWidth=3;ctx.strokeStyle="rgba(0,0,0,0.85)";
const label=String(m.name).replace(/^[^\p{L}\p{N}]+/u,"");
ctx.strokeText(label,p.x,p.y - sz - 4);
ctx.fillStyle="#ffffff";ctx.fillText(label,p.x,p.y - sz - 4);
}
ctx.restore();
}

// Người chơi
const pp=this._toScreen(cfg.player.x,cfg.player.y);
ctx.save();
ctx.fillStyle="#ffffff";ctx.strokeStyle="#000";ctx.lineWidth=1.6;
ctx.beginPath();ctx.arc(pp.x,pp.y,4.6,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.strokeStyle="rgba(255,255,255,0.65)";ctx.lineWidth=1.4;
ctx.beginPath();ctx.arc(pp.x,pp.y,8 + Math.sin(this._t*4)*1.5,0,Math.PI*2);ctx.stroke();
ctx.font="bold 9.5px Georgia";ctx.lineWidth=3;ctx.strokeStyle="rgba(0,0,0,0.85)";
ctx.strokeText("Bạn",pp.x,pp.y + 20);ctx.fillStyle="#fff";ctx.fillText("Bạn",pp.x,pp.y + 20);
ctx.restore();

// Điểm đã chọn
if (this._sel) {
const sp=this._toScreen(this._sel.x,this._sel.y);
const pulse=1 + Math.sin(this._t*6)*0.18;
ctx.save();
ctx.strokeStyle="#ffd700";ctx.lineWidth=2;
ctx.setLineDash([5,4]);
ctx.beginPath();ctx.moveTo(pp.x,pp.y);ctx.lineTo(sp.x,sp.y);ctx.stroke();
ctx.setLineDash([]);
ctx.beginPath();ctx.arc(sp.x,sp.y,11*pulse,0,Math.PI*2);ctx.stroke();
ctx.beginPath();
ctx.moveTo(sp.x - 16,sp.y);ctx.lineTo(sp.x - 6,sp.y);
ctx.moveTo(sp.x + 6,sp.y);ctx.lineTo(sp.x + 16,sp.y);
ctx.moveTo(sp.x,sp.y - 16);ctx.lineTo(sp.x,sp.y - 6);
ctx.moveTo(sp.x,sp.y + 6);ctx.lineTo(sp.x,sp.y + 16);
ctx.stroke();
ctx.restore();
}
}

_confirm() {
if (!this._open||!this._sel||!this._cfg) return;
const cfg=this._cfg;
const sel=this._sel;
this.close(false);
try {
if (typeof cfg.onConfirm==="function") cfg.onConfirm({x:sel.x,y:sel.y,marker:sel.marker});
} catch (err) {
console.error("[TeleportMap] onConfirm:",err);
}
}
}

global.TeleportMapUI=TeleportMapUI;
global.vanCoTeleportMap=new TeleportMapUI();
})(window);
