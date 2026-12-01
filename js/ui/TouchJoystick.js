(function (global) {
"use strict";

// ==============================================================================
// REUSABLE VIRTUAL TOUCH JOYSTICK FOR FULLSCREEN ARENAS (v77)
// Works cleanly with touch & mouse on:
// - BlessedLandExplorer (Bên Trong Phúc Địa)
// - BlessedLandDefenseArena (Phòng Thủ Phúc Địa)
// - ReverseFlowArena (Nghịch Lưu Hà Vô Tận)
// - DreamRealmEngine (Mộng Cảnh Sinh Tồn & Hồng Liên)
// ==============================================================================

class TouchJoystick {
constructor(parentEl,opts={}) {
this.parentEl=parentEl;
this.dx=0;
this.dy=0;
this.active=false;
this._pointerId=null;
this._cx=0;
this._cy=0;
this._maxR=40;
this._root=null;
this._base=null;
this._knob=null;
this._mount(opts);
}

_mount(opts) {
if (!this.parentEl) return;
const root=document.createElement("div");
root.className="vjoy-zone";
root.style.touchAction="none";
if (opts.id) root.id=opts.id;
root.innerHTML=`
<div class="vjoy-base">
<span class="vjoy-arr vjoy-up">▲</span>
<span class="vjoy-arr vjoy-dn">▼</span>
<span class="vjoy-arr vjoy-lt">◀</span>
<span class="vjoy-arr vjoy-rt">▶</span>
<div class="vjoy-knob"></div>
</div>
<span class="vjoy-lbl">${opts.label||"Di chuyển"}</span>
`;
this.parentEl.appendChild(root);
this._root=root;
this._base=root.querySelector(".vjoy-base");
this._knob=root.querySelector(".vjoy-knob");

const updateFromClient=(clientX,clientY)=>{
const dx=clientX - this._cx;
const dy=clientY - this._cy;
const dist=Math.hypot(dx,dy);
const maxR=this._maxR;
let cx=dx;let cy=dy;
if (dist>maxR&&dist>0.01) {
cx=(dx / dist)*maxR;
cy=(dy / dist)*maxR;
}
if (this._knob) {
this._knob.style.transform=`translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
}
if (dist<5) {
this.dx=0;this.dy=0;
} else {
this.dx=cx / maxR;
this.dy=cy / maxR;
}
};

const reset=()=>{
this._pointerId=null;
this.active=false;
this.dx=0;this.dy=0;
if (this._knob) this._knob.style.transform="translate3d(0,0,0)";
if (this._base) this._base.classList.remove("vjoy-active");
};

root.addEventListener("pointerdown",(e)=>{
if (this._pointerId!==null) return;
e.preventDefault();
e.stopPropagation();
this._pointerId=e.pointerId;
this.active=true;
const rect=this._base.getBoundingClientRect();
this._cx=rect.left + rect.width*0.5;
this._cy=rect.top + rect.height*0.5;
this._maxR=Math.max(30,rect.width*0.42);
if (this._base) this._base.classList.add("vjoy-active");
try {root.setPointerCapture(e.pointerId);} catch (err) {}
updateFromClient(e.clientX,e.clientY);
});

root.addEventListener("pointermove",(e)=>{
if (e.pointerId!==this._pointerId) return;
e.preventDefault();
e.stopPropagation();
updateFromClient(e.clientX,e.clientY);
});

const endFn=(e)=>{
if (e&&e.pointerId!==this._pointerId) return;
reset();
};
root.addEventListener("pointerup",endFn);
root.addEventListener("pointercancel",endFn);
root.addEventListener("lostpointercapture",reset);
this.reset=reset;
}

setVisible(visible) {
if (!this._root) return;
this._root.classList.toggle("hidden",!visible);
if (!visible&&this.reset) this.reset();
}
}

TouchJoystick.bindInstantTap=function(el,handler,opts={}) {
if (!el||typeof handler!=="function") return;
if (el.dataset&&el.dataset.vancoTapBound==="1") return;
if (el.dataset) el.dataset.vancoTapBound="1";
el.style.touchAction="none";
let lastTapAt=0;
el.addEventListener("pointerdown",(e)=>{
if (e.pointerType==="mouse"&&e.button!==0) return;
if (el.disabled) return;
e.preventDefault();
e.stopPropagation();
lastTapAt=performance.now();
el.classList.add("is-pressed");
setTimeout(()=>el.classList.remove("is-pressed"),110);
try {handler(e);} finally {
if (typeof el.blur==="function") el.blur();
}
},{passive:false});
el.addEventListener("click",(e)=>{
if (el.disabled) return;
if (performance.now() - lastTapAt<420) {
e.preventDefault();
e.stopPropagation();
return;
}
e.stopPropagation();
handler(e);
if (typeof el.blur==="function") el.blur();
});
};
global.vanCoBindInstantTap=TouchJoystick.bindInstantTap;
global.TouchJoystick=TouchJoystick;
})(window);
