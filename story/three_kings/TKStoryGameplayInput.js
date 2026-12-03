(function (global) {
"use strict";
const {_esc,IMMORTAL_POEM_LINES,SECOND_APERTURE_STEPS}=global.ThreeKingsStory._shared;
Object.assign(global.ThreeKingsStory.prototype,{
_openDialogue(speaker,role,text,choices) {
if (!this._screen) return;
this._playSfx("talk");this.dialogueOpen=true;
if (this.player) this.player.moveTarget=null;
const box=this._screen.querySelector("#tk-dialogue-box");
box.querySelector("#tk-dlg-speaker").textContent=speaker;
box.querySelector("#tk-dlg-role").textContent=role;
box.querySelector("#tk-dlg-text").innerHTML=text;
const chWrap=box.querySelector("#tk-dlg-choices");chWrap.innerHTML="";
choices.forEach(c=>{
const btn=document.createElement("button");
btn.className=c.primary?"btn-primary" :"btn-secondary";
btn.innerHTML=c.label;
btn.addEventListener("click",()=>{this._closeDialogue();if (typeof c.onClick==="function") c.onClick();});
chWrap.appendChild(btn);
});
box.classList.remove("hidden");
this._syncLockUI(false);
},
_closeDialogue() {
if (!this._screen) return;
this.dialogueOpen=false;
this._screen.querySelector("#tk-dialogue-box").classList.add("hidden");
this._syncLockUI(false);
},
_bindEvents() {
this._keys={};
this._keydownFn=(e)=>{
const _st=global.vanCoSettings;
if (_st&&(_st.isListeningKey()||_st.isOpen())) return;
if (global.vanCoQuickBag&&global.vanCoQuickBag.isOpen()) return;
const code=e.code;this._keys[code]=true;
const isK=(act,def)=>_st?_st.isActionKey(act,code) :(code===def);
if (this.cinema&&this.cinema.isActive()) {
if (code==="Escape") {e.preventDefault();this.cinema.stop(true);}
return;
}
if (!this.scene) return;
if (this.dialogueOpen) {if (code==="Escape") this._closeDialogue();return;}
if (this.progress&&this.progress.isSeatedAtCauldron&&this.progress.stageStep===14&& !this.cutscene) {
if (code==="Digit1") this._switchResonanceView("hall");
else if (code==="Digit2") this._switchResonanceView("righteous");
else if (code==="Digit3") this._switchResonanceView("demon");
else if (code==="Digit4") this._switchResonanceView("frontline");
return;
}
if (this.progress&&this.progress.teleportCinema) return;
if (this.progress&&this.progress.skyMode&& !this.transition&& !this.cutscene) {
if (this.progress.stageStep===18) {
if (this.progress.part5SubStep===2&&(isK("tkAttack","KeyJ")||code==="Space")) {e.preventDefault();this._reciteNextPoemLine();}
return;
}
if (isK("tkAttack","KeyJ")||code==="Space") {e.preventDefault();this._triggerSkyAction();}
else if (isK("tkSpecial","KeyK")) {e.preventDefault();this._triggerSkyKimHaBoost();}
return;
}
if (this.progress&&this.progress.stageStep===15&& !this.transition&& !this.cutscene&&(isK("tkSpecial","KeyK")||isK("tkAttack","KeyJ")||code==="Space")) {
e.preventDefault();
this._fireYangGuExpose();
return;
}
if (this._isMovementLocked()) return;
if (isK("jump","Space")) {e.preventDefault();this._performJump();return;}
if (isK("tkAttack","KeyJ")) {e.preventDefault();this._performAttack();}
else if (isK("tkSpecial","KeyK")) {e.preventDefault();this._performSpecial();}
else if (isK("interact","KeyE")) {e.preventDefault();this._performInteract();}
else if (isK("tkTeleport","KeyT")) {e.preventDefault();this._openTeleportMenu();}
};
this._keyupFn=(e)=>{this._keys[e.code]=false;};
this._resizeFn=()=>this._handleResize();
window.addEventListener("keydown",this._keydownFn);
window.addEventListener("keyup",this._keyupFn);
window.addEventListener("resize",this._resizeFn);
},
_unbindEvents() {
if (this._keydownFn) window.removeEventListener("keydown",this._keydownFn);
if (this._keyupFn) window.removeEventListener("keyup",this._keyupFn);
if (this._resizeFn) window.removeEventListener("resize",this._resizeFn);
this._keys={};
},
_handleResize() {
if (!this._canvas|| !this._screen) return;
const dpr=global.vanCoSettings&&typeof global.vanCoSettings.getRenderDpr==="function"
?global.vanCoSettings.getRenderDpr()
:Math.min(2.5,window.devicePixelRatio||1);
const w=window.innerWidth;const h=window.innerHeight;
this._dpr=dpr;
this._canvas.width=Math.round(w*dpr);this._canvas.height=Math.round(h*dpr);
this._canvas.style.width=`${w}px`;this._canvas.style.height=`${h}px`;
if (this._ctx) {
this._ctx.setTransform(dpr,0,0,dpr,0,0);
this._ctx.imageSmoothingEnabled=true;
}
},
_spawnBurst(x,y,color,count=18) {
if (!this.fx) return;
for (let i=0;i<count;i++) {
const a=Math.random()*Math.PI*2;const s=45 + Math.random()*165;
this.fx.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,size:2 + Math.random()*3.5,color,life:0.35 + Math.random()*0.4,maxLife:0.75});
}
},
_spawnFloatText(x,y,text,color="#ffd700") {if (this.fx) this.fx.floatingTexts.push({x,y,text,color,life:1.45,maxLife:1.45});},
_spawnRing(x,y,color,maxR=48) {if (this.fx) this.fx.rings.push({x,y,r:6,maxR,color,life:0.42,maxLife:0.42});},
_performJump() {
if (!this.scene|| !this.player||this._isMovementLocked()) return;
const p=this.player;
if (p.isSwimming) return;
if ((p.jumpCount||0)>=1||(p.z||0)>2) return;
p.vz=350;
p.z=Math.max(p.z||0,2);
p.jumpCount=1;
p.isJumping=true;
this._playSfx("dash");
this._spawnRing(p.x,p.y + 10,"#ffd700",26);
},
_performAttack() {
if (this.progress&&this.progress.skyMode&& !this.dialogueOpen&& !this.transition&& !this.cutscene) {this._triggerSkyAction();return;}
if (this.progress&&this.progress.stageStep===15&& !this.dialogueOpen) {this._fireYangGuExpose();return;}
if (!this.scene|| !this.player||this._isMovementLocked()) return;
const p=this.player;if (p.attackCd>0) return;
p.attackCd=0.34;p.attackAnim=0.22;this._playSfx("punch");
this._spawnRing(p.x + Math.cos(p.aimAngle)*44,p.y + Math.sin(p.aimAngle)*44,"#ffd700",38);

for (const ent of this.scene.entities) {
if (ent.dead) continue;
if (Math.hypot(ent.x - p.x,ent.y - p.y)>102) continue;
if (ent.id==="long_thanh_thien"&&ent.activeCombat) {
ent.hp=Math.max(0,ent.hp - 24);ent.poisonCharge=Math.max(0,ent.poisonCharge - 10);
const ang=Math.atan2(ent.y - p.y,ent.x - p.x);
ent.x=Math.max(1155,Math.min(1445,ent.x + Math.cos(ang)*22));ent.y=Math.max(495,Math.min(685,ent.y + Math.sin(ang)*22));
this.fx.shake=7;this._spawnBurst(ent.x,ent.y,"#38e8a8",16);this._spawnFloatText(ent.x,ent.y - 32,"-24 Lực Đạo! (-10% Giải Ấn)","#ffd700");
if (ent.hp<=0) {
ent.dead=true;this.progress.longThanhThienDead=true;this.progress.stageStep=3;this._playSfx("victory");
this.scene.loots.push({id:"bich_khong_gu",name:"Cổ Bích Không (Ngũ Chuyển)",icon:"🎋",x:ent.x,y:ent.y,color:"#38e8a8"});
this._spawnBurst(ent.x,ent.y,"#38e8a8",44);this._updateQuestHUD();
}
return;
}
if (ent.id==="chuong_tam_tam"&&ent.activeCombat) {
ent.hp=Math.max(0,ent.hp - 28);
const ang=Math.atan2(ent.y - p.y,ent.x - p.x);
ent.x=Math.max(760,Math.min(1840,ent.x + Math.cos(ang)*32));ent.y=Math.max(440,Math.min(1560,ent.y + Math.sin(ang)*32));
this.fx.shake=7;this._spawnBurst(ent.x,ent.y,"#5aa9e6",18);this._spawnFloatText(ent.x,ent.y - 32,"-28 Toàn Lực Dĩ Phó!","#ffd700");
if (ent.hp<=0) {
ent.dead=true;this.progress.chuongTamTamDead=true;this.progress.stageStep=6;this._playSfx("victory");
this.scene.loots.push({id:"no_le_gu",name:"Cổ Nô Lệ Ngũ Chuyển",icon:"⛓️",x:ent.x,y:ent.y,color:"#ffd700"});
this._spawnBurst(ent.x,ent.y,"#ffd700",44);this._updateQuestHUD();
}
return;
}
if (ent.id==="cuu_cuu"&&ent.enslaveActive) {
const ang=Math.atan2(ent.y - p.y,ent.x - p.x);
ent.x=Math.max(1080,Math.min(1520,ent.x + Math.cos(ang)*46));ent.y=Math.max(460,Math.min(760,ent.y + Math.sin(ang)*46));
ent.bruisedLevel=Math.min(5,ent.bruisedLevel + 1);ent.soulProgress=Math.min(88,ent.soulProgress + 14);
this.fx.shake=8;this._spawnBurst(ent.x,ent.y,"#ffd700",20);this._spawnFloatText(ent.x,ent.y - 34,"BỐP! +14% Quang Ảnh Vàng!","#ffd700");
const cries=["Dừng tay, ngươi dám đánh ta?!","Ngươi lại đạp vào mặt của ta, ta nổi nóng rồi đấy!","Mẹ nó, ngươi còn đạp, ta liều mạng với ngươi!","Đừng đánh nữa, đừng đánh nữa... Không, không thích...","Á! Quang ảnh vàng bám chặt trên trán ta rồi!"];
ent.bubble=cries[Math.min(cries.length - 1,ent.bruisedLevel - 1)];ent.bubbleTimer=2.5;
this._updateQuestHUD();
return;
}
}
},
_performSpecial() {
if (this.progress&&this.progress.skyMode&& !this.dialogueOpen&& !this.transition&& !this.cutscene) {this._triggerSkyKimHaBoost();return;}
if (this.progress&&this.progress.stageStep===15&& !this.dialogueOpen) {this._fireYangGuExpose();return;}
if (!this.scene|| !this.player||this._isMovementLocked()) return;
const p=this.player;
if (this.scene.id==="bao_wasteland"&&this.progress.stageStep===8) {
const cuu=this.scene.entities.find(e=>e.id==="cuu_cuu"&&e.enslaveActive);
if (cuu&&cuu.soulProgress>=75) {
if (Math.hypot(cuu.x - p.x,cuu.y - p.y)<=250) {this._startCuuCuuMentalBreakCutscene(cuu);return;}
else this._spawnFloatText(p.x,p.y - 34,"Tiến gần Cừu Cửu để tung đòn tâm lý!","#ffd700");
}
}
if (p.dashCd>0) return;
p.dashCd=1.35;p.dashTimer=0.22;p.dashVx=Math.cos(p.aimAngle)*700;p.dashVy=Math.sin(p.aimAngle)*700;
this._playSfx("dash");this._spawnBurst(p.x,p.y,"#f7c948",14);
},
_performInteract() {
if (!this.scene|| !this.player||this._isMovementLocked()) return;
const p=this.player;
for (let i=this.scene.loots.length - 1;i>=0;i--) {
if (Math.hypot(this.scene.loots[i].x - p.x,this.scene.loots[i].y - p.y)<=92) {this._pickupLoot(this.scene.loots[i],i);return;}
}
if (this.scene.id==="bronze_hall"&&this.progress.stageStep===12&&Math.hypot(1300 - p.x,860 - p.y)<=185) {
this._sitAtCauldron();
return;
}
let bestEnt=null;let bestD=135;
for (const ent of this.scene.entities) {if (!ent.dead) {const d=Math.hypot(ent.x - p.x,ent.y - p.y);if (d<bestD) {bestD=d;bestEnt=ent;}}}
if (bestEnt) {this._interactWithEntity(bestEnt);return;}
let bestProp=null;let bestPD=115;
for (const pr of this.scene.props) {const d=Math.hypot(pr.x - p.x,pr.y - p.y);if (d<bestPD) {bestPD=d;bestProp=pr;}}
if (bestProp) {this._interactWithProp(bestProp);return;}
this._spawnFloatText(p.x,p.y - 30,"Không có nhân vật hay công trình tương tác nào ở gần!","#c8c2b6");
},
_pickupLoot(lt,idx) {
this._playSfx("loot");this.scene.loots.splice(idx,1);this._spawnBurst(lt.x,lt.y,lt.color,32);
if (lt.id==="bich_khong_gu") this._startApertureDevourCutscene("long_thanh_thien");
else if (lt.id==="no_le_gu") this._startApertureDevourCutscene("chuong_tam_tam");
},
_interactWithProp(pr) {
this._openDialogue(pr.title||pr.label,"Khảo Cổ Tam Vương Phúc Địa",pr.text,[{label:"Đóng",primary:true}]);
},
_interactWithEntity(ent) {
if (ent.id==="ba_quy") {
if (!this.progress.unlockedWorlds.poison_grove) {
this._openDialogue(
"🐢 Địa Linh Bá Quy",
"Địa Linh Tam Vương Phúc Địa",
"\"Chàng thanh niên, hiện tại sức mạnh Phúc Địa của ta vẫn đang áp chế toàn bộ phàm cổ của những cổ sư xông vào. Long Thanh Thiên đang ẩn thân trong <strong>Thế Giới Độc Mù Trúc Lâm</strong> — ngươi có muốn ta truyền tống sang đó ngay không?\"",
[
{label:"🎋 \"Bá Quy, truyền tống ta sang Thế Giới Độc Mù Trúc Lâm ngay!\"",primary:true,onClick:()=>{
this.progress.unlockedWorlds.poison_grove=true;this.progress.stageStep=1;
this._transitionToWorld("poison_grove",1300,1760,()=>{
this._spawnBurst(1300,1760,"#38e8a8",32);this._spawnFloatText(1300,1720,"🎋 Đã Tới Độc Mù Trúc Lâm! Tiến Về Đình Độc Trúc Phía Bắc!","#7ef7c4");
});
}},
{label:"🏯 \"Mở quyền Truyền Tống [T] trước, ta muốn tham quan thêm Thanh Đồng Đại Điện\"",primary:false,onClick:()=>{this.progress.unlockedWorlds.poison_grove=true;this.progress.stageStep=1;this._updateQuestHUD();}}
]
);
} else if (this.progress.stageStep===16) {
this._startBaGuiPersuasionDialogue();
} else {
this._openTeleportMenu();
}
return;
}

if (this.progress.stageStep===16&&ent.id==="thiet_nhuoc_nam") {
this._openDialogue(
"⛓️ Thiết Nhược Nam",
"Đối Đầu Trong Thanh Đồng Đại Điện",
"<strong>Thiết Nhược Nam chỉ tay quát lớn:</strong> \"Phương Nguyên! Đàn chó bên ngoài không cản nổi quần hùng đâu. Không bao lâu nữa Tiêu Mang, Cừu Cửu, Ma Vô Thiên, Dịch Hỏa, Dực Trùng đều xông vào đây! Đường ra duy nhất của ngươi chính là đầu hàng gia nhập Thiết gia, nộp Tiên Cổ và vào Tháp Trấn Ma cải tạo!\"<br><br><strong>Ngươi cười ha hả, thản nhiên giơ cẳng tay trái lên:</strong> <em>\"Ngươi chỉ Cổ Định Tinh sao? Nếu ta chặt đứt cánh tay trái này của mình thì thế nào?\"</em><br><br>Bốn vị Trưởng Lão Thiết Gia lập tức chau mày — với tâm tính tàn nhẫn của Phương Nguyên, chặt một cánh tay chẳng đáng kể chút nào!",
[{label:"🐢 Quay Sang Truyền Âm Thuyết Phục Địa Linh Bá Quy [E]",primary:true}]
);
return;
}

if (ent.id==="bach_ngung_bang"&&this.progress.stageStep===11) {
this._openDialogue(
"❄️ Bạch Ngưng Băng",
"Trước Cổng Tam Quan Thanh Đồng Đại Điện (Gần 10 Vạn Khuyển Thú)",
"<strong>Ngươi thản nhiên cười:</strong> \"Bạch Ngưng Băng, mau đưa cổ trùng chỉ huy đàn chó trong tay ngươi cho địa linh Bá Quy đi!\"<br><br><strong>Bạch Ngưng Băng kinh hãi:</strong> \"Cái gì?! Không phải do ta chỉ huy đàn chó này sao?\"<br><br><strong>Địa Linh Bá Quy lo lắng hiện ra:</strong> \"Chàng thanh niên, ta đã điều động tiên nguyên phụ trợ ngươi luyện cổ, giờ phân tâm chỉ huy đàn chó chỉ sợ không đủ lực!\"<br><br><strong>Ngươi tự tin đáp:</strong> \"Không sao! Bên trong quần địch ta đã có quân cờ (Cừu Cửu), lại có đủ nguyên thạch cho ngươi khống chế đàn chó. Còn ngươi, Bạch Ngưng Băng, đi theo ta vào trong điện — lúc ta luyện cổ cần người đáng tin cậy ở bên phòng vệ!\"",
[
{label:"🏯 Tước Quyền Chỉ Huy Giao Bá Quy → Dẫn Bạch Ngưng Băng Vào Trong Điện & Mở Thế Giới 6!",primary:true,onClick:()=>{
this._playSfx("loot");
this.progress.bnbStripped=true;
this.progress.unlockedWorlds.outer_battlefield=true;
this.progress.stageStep=12;
ent.x=1300;ent.y=1115;ent.facing="up";
ent.bubble="Hừ, tùy ngươi vậy... (Hắn bảo ta vào điện, hẳn vẫn còn tin tưởng ta!)";ent.bubbleTimer=4.5;
if (this.scene) this.scene.cauldronPrompt="[E] Ngồi Xếp Bằng Trước Đỉnh Đồng";
this._spawnFloatText(1300,1040,"🔥 Đã tước quyền 10 vạn khuyển thú & mở Thế Giới 6 (Chiến Trường Ngoại Vi)!","#ffd700");
this._updateQuestHUD();
}}
]
);
return;
}

if (ent.id==="cuu_cuu") {
if (this.scene.id==="bao_wasteland"&&this.progress.stageStep===9&&ent.enslaved) {
this._openDialogue(
"🙇 Quỷ Sát Nhân Y — Cừu Cửu",
"Thuộc Hạ Ngũ Chuyển (Đang Quỳ Rạp)",
"<strong>Ngươi nheo mắt hỏi:</strong> \"Cừu Cửu, năm đó ngươi từng dùng Cổ Thề Độc với Tố Thủ Y Sư Trần Cửu. Ngươi có biết ả ta đã làm cách nào thoát khỏi sự trói buộc của thề độc không?\"<br><br><strong>Cừu Cửu mặt mũi sưng vù đáp:</strong> \"Trần Cửu không có khả năng hóa giải thề độc! Ả ta vì tên tiểu bạch kiểm Thương Yến Phi mà liều mạng để thề độc phát tác giết chết chính mình, sau đó dùng thủ đoạn trị liệu khởi tử hồi sinh!\"",
[
{label:"🦶 Đạp Cừu Cửu Ngã Lăn: \"Cái này là lỗi của ngươi đó!\" → Sai Lão Sang Cổ Tự Tín Vương Đoạt Cổ Trăm Trận Trăm Thắng!",primary:true,onClick:()=>{
this._playSfx("punch");this.fx.shake=8;ent.x +=42;
this.progress.cuuCuuSentToXin=true;this.progress.unlockedWorlds.xin_temple=true;this.progress.stageStep=10;
this._spawnBurst(ent.x,ent.y,"#ffd700",22);
this._openDialogue(
"🟡 Mở Khóa Thế Giới 5: Cổ Tự Tín Vương!",
"Cừu Cửu Lĩnh Mệnh Khởi Hành",
"Cừu Cửu cung kính lĩnh mệnh tiến sang <strong>Thế Giới 5: Cổ Tự Tín Vương</strong>!",
[
{label:"🐢 Truyền Tống Ngay Sang Thế Giới 5: Cổ Tự Tín Vương!",primary:true,onClick:()=>{
this._transitionToWorld("xin_temple",1300,1760,()=>{
this._spawnBurst(1300,1760,"#ffd700",34);this._spawnFloatText(1300,1720,"🟡 Đã Tới Cổ Tự Tín Vương! Tiến Lên Chính Điện Gặp Cừu Cửu!","#ffd700");
});
}},
{label:"🗺️ Ở Lại Hoang Nguyên Bạo Vương",primary:false,onClick:()=>this._updateQuestHUD()}
]
);
}}
]
);
return;
}
if (this.scene.id==="xin_temple"&&this.progress.stageStep===10) {
this._startXinTempleBreakCutscene(ent);
return;
}
}

if (ent.id==="tieu_ho_tien"&&this.scene&&this.scene.id==="dang_hun_mountain") {
if (!this.progress.huImmortalClaimed) {
this._startClaimHuImmortalCutscene(ent);
} else {
this._openDialogue(
"🦊 Tiểu Hồ Tiên",
"Địa Linh Phúc Địa Hồ Tiên (Đã Nhận Chủ)",
"<em>\"Chủ nhân ơi! Đỉnh Đãng Hồn Sơn và Đãng Hồn Cung đã hoàn toàn thuộc về ngài! Tiểu Hồ Tiên sẽ trông coi Đảm Thức Cổ và chờ ngài trở lại bất cứ lúc nào!\"</em>",
[
{label:"🏯 Mang Định Tiên Du Trở Về Đại Bản Doanh",primary:true,onClick:()=>this.close(true)},
{label:"🗺️ Ở Lại Dạo Quanh Đỉnh Đãng Hồn Sơn",primary:false}
]
);
}
return;
}
this._openDialogue(ent.name,ent.title||"Cổ Sư Tam Vương Phúc Địa",`<em>"${_esc(ent.idleQuote||"...")}"</em>`,[{label:"Đóng",primary:true}]);
},
_updateQuestHUD() {
if (!this._screen|| !this.progress) return;
const pr=this.progress;
const badgeEl=this._screen.querySelector("#tk-act-badge");
const titleEl=this._screen.querySelector("#tk-obj-title");
const subEl=this._screen.querySelector("#tk-obj-sub");
const beltEl=this._screen.querySelector("#tk-relic-belt");
const spLbl=this._screen.querySelector("#tk-special-lbl");

if (badgeEl) {
const pLbl=pr.stageStep<=3?"PHẦN 1" :(pr.stageStep<=10?"PHẦN 2" :(pr.stageStep<=14?"PHẦN 3" :(pr.stageStep<=17?"PHẦN 4" :"PHẦN 5 • ĐẠI KẾT CỤC")));
badgeEl.textContent=`🦋 TAM VƯƠNG TRUYỀN THỪA • ${pLbl}`;
}

const texts={
0:["Gặp Địa Linh Bá Quy bên Cửu Long Thanh Đồng Đỉnh","Nhấn [E] nói chuyện Địa Linh Bá Quy để mở truyền tống sang Thế Giới 2: Độc Mù Trúc Lâm."],
1:["Truyền Tống Sang Thế Giới 2: Độc Mù Trúc Lâm","Nhấn [T] nạp Độc Mù Trúc Lâm! Vượt Cầu Gỗ Cổ qua Đầm Độc Bích Thủy tiến lên Đình Độc Trúc Bát Giác!"],
2:["Hạ Gục Long Thanh Thiên Tại Đình Độc Trúc Bát Giác!","Dùng Lực Đạo [J] đánh hạ Long Thanh Thiên & gián đoạn tiến độ giải ấn Cổ Bích Không!"],
3:["Nhặt Cổ Bích Không (Ngũ Chuyển)","Lại gần đoạn trúc xanh ngọc trên bệ Đình Độc Trúc nhấn [E] đoạt Cổ Bích Không!"],
4:["Truyền Tống Sang Thế Giới 3: Rừng Đá Khuyển Vương","Nhấn [T] nạp Rừng Đá Khuyển Vương! Tiến lên Đấu Trường Thạch Trụ chạm trán Chương Tam Tam!"],
5:["Truy Sát Ngự Thú Đại Sư Chương Tam Tam!","Dùng Xung Phong [K] né bẫy Khuyển Cốt và Lực Đạo [J] đánh hạ Chương Tam Tam!"],
6:["Nhặt Cổ Nô Lệ Ngũ Chuyển","Chạy lại nhặt Cổ Nô Lệ Ngũ Chuyển trên mặt đất & nuốt Không Khiếu!"],
7:["Truyền Tống Sang Thế Giới 4: Hoang Nguyên Bạo Vương","Nhấn [T] nạp Hoang Nguyên Bạo Vương! Băng qua Cầu Hắc Diện Thạch lên Đài Hỏa Trì gặp Cừu Cửu!"],
8:["Đọ Hồn & Quyền Đấm Cước Đá Thu Phục Cừu Cửu!","Đấm [J] bầm mặt Cừu Cửu đẩy Quang Ảnh Vàng ≥ 75%, rồi bấm [K] gọi tên 'Tăng A Ngưu'!"],
9:["Tra Hỏi Cừu Cửu Về Cổ Thề Độc & Giao Nhiệm Vụ","Lại gần Cừu Cửu đang quỳ rạp nhấn [E] tra hỏi bí mật Tố Thủ Y Sư rồi sai lão sang Cổ Tự Tín Vương!"],
10:["Truyền Tống Sang Thế Giới 5: Cổ Tự Tín Vương","Nhấn [T] nạp Cổ Tự Tín Vương! Tiến lên Chính Điện gặp Cừu Cửu nhận Cổ Trăm Trận Trăm Thắng!"],
11:["Về Thanh Đồng Đại Điện — Tước Quyền Chỉ Huy Bạch Ngưng Băng","Đi tới trước Cổng Tam Quan Thanh Đồng nói chuyện [E] với Bạch Ngưng Băng để tước cổ trùng chỉ huy gần 10 vạn khuyển thú giao cho Địa Linh Bá Quy!"],
12:["Ngồi Xếp Bằng Trước Cửu Long Thanh Đồng Đỉnh","Có thể nhấn [T] sang Thế Giới 6 (Chiến Trường Ngoại Vi) dạo xem 17 nhân vật trước, sau đó đi tới trước Cửu Long Thanh Đồng Đỉnh nhấn [E] ngồi tọa thiền!"],
13:["Tọa Thiền Chờ Đợt Chấn Động Thứ Nhất (Thái Cổ Quang Quyền)!","Ngươi đang ngồi khóa di chuyển trước Đỉnh Đồng — hãy trì hoãn mặc Bạch Ngưng Băng và Bá Quy thúc giục chờ Tiêu Mang đấm thủng màng thai Phúc Địa!"],
14:["Luyện Bán Thành Phẩm Cổ Không Khiếu Thứ Hai & Cộng Hưởng Tầm Nhìn!","Điều hòa Hỏa Hầu qua 4 bước (Cỏ Dại Phương Hoa → Huyết Khí Như Biển → Cổ Thọ 300 Năm → Cổ Thọ 500 Năm)! Bấm phím [1]–[4] chuyển thẳng sang Thế Giới 6 xem đại chiến ngoại điện!"],
15:["❄️ PHẦN 4: Bạch Ngưng Băng Giả Tự Bạo Đóng Băng Thanh Đồng Đại Điện!","Băng sương Bắc Minh Băng Phách Thể đang lan tới! Bấm nút bên dưới (hoặc phím [K]) bắn Dương Cổ nửa đường thu ngược về tay phải bóc trần màn diễn!"],
16:["🐢 PHẦN 4: Đối Đầu Thanh Đồng Đại Điện & Thuyết Phục Địa Linh Bá Quy","Bạch Ngưng Băng, Thiết Nhược Nam, bốn vị Trưởng Lão Thiết Gia và Viêm Quân đang vây kín nội điện! Đối đáp với họ rồi lại gần Địa Linh Bá Quy [E] thuyết phục luyện Tiên Cổ!"],
17:["🦋 PHẦN 4: GIỮA LÒNG THIÊN BỘC QUANG HÀ — LUYỆN LỤC CHUYỂN ĐỊNH TIÊN DU!","Ngươi đã bay vọt vào giữa thác ánh sáng! Phá Vô Cực Sưu Tỏa [J], giữ Kén Tằm hấp thu Ánh Sáng Thái Cổ (né Quang Lưu & dùng [K] Cổ Kim Hà ổn định), rồi tung 2x Cổ Tam Canh + Cổ Trăm Trận Trăm Thắng!"],
18:["📜 PHẦN 5: Ly Biệt Địa Linh Bá Quy — Khắc Họa Địa Điểm & Ngâm 4 Câu Thơ Bất Hủ!","Cổ Định Tiên Du đang lượn quanh thân! Chọn chuẩn Đỉnh Núi Đãng Hồn rồi cất giọng ngâm từng câu trong 4 câu thơ trước quần hùng Nam Cương!"],
19:["✨ ĐỊNH TIÊN DU PHÁT ĐỘNG — BỎ LẠI QUẦN ÁO GIỮA GIÓ ĐẠI ĐỒNG!","Ánh sáng xanh ngọc lóe tan vượt Giới Bích từ Nam Cương sang Trung Châu — Núi Thiên Thê!"],
20:["🦊 THẾ GIỚI 7: ĐỈNH NÚI ĐÃNG HỒN & ĐÃNG HỒN CUNG — THU PHỤC PHÚC ĐỊA HỒ TIÊN!","Tự do dạo quanh nói chuyện [E] với Phượng Kim Hoàng, Cổ Nguyệt Phương Chính, Thiên Hạc Thượng Nhân, Ứng Sinh Cơ, Tiêu Thất Tinh rồi gặp Tiểu Hồ Tiên [E] nhận chủ & nhận Lục Chuyển Định Tiên Du!"],
21:["🏆 ĐẠI KẾT CỤC VIÊN MÃN — CHỦ NHÂN PHÚC ĐỊA HỒ TIÊN & LỤC CHUYỂN ĐỊNH TIÊN DU!","Đã mở khóa tự do truyền tống [T] cả 7 Thế Giới Độc Lập! Nhấn 'Rời Phúc Địa' bất cứ lúc nào để mang Định Tiên Du về Đại Bản Doanh!"]
};
const pair=texts[pr.stageStep]||texts[21];
titleEl.textContent=pair[0];
subEl.textContent=pair[1];

beltEl.innerHTML=`
<span class="tk-relic-pill ${pr.hasBichKhong?"got" :""}">🎋 Cổ Bích Không ${pr.hasBichKhong?"✓" :""}</span>
<span class="tk-relic-pill ${pr.hasNoLeGu?"got" :""}">⛓️ Cổ Nô Lệ 5C ${pr.hasNoLeGu?"✓" :""}</span>
<span class="tk-relic-pill ${pr.hasTramTran?"got" :""}">🪨 Trăm Trận Trăm Thắng ${pr.hasTramTran?"✓" :""}</span>
<span class="tk-relic-pill ${pr.hasSecondApertureSemi?"got" :""}">🌺 Không Khiếu Thứ 2 ${pr.hasSecondApertureSemi?"✓" :""}</span>
<span class="tk-relic-pill ${pr.hasDinhTienDu?"got" :""}">🦋 Định Tiên Du 6C ${pr.hasDinhTienDu?"✓" :""}</span>
`;

const _kl=(act,def)=>global.vanCoSettings?global.vanCoSettings.getKeyLabel(act) :def;
const kAtk=_kl("tkAttack","J");
const kSp=_kl("tkSpecial","K");
const kInt=_kl("interact","E");
const kTp=_kl("tkTeleport","T");
const intLbl=this._screen.querySelector("#tk-act-interact small");
const tpBtn=this._screen.querySelector("#tk-btn-tp");
if (intLbl) intLbl.textContent=`Tương Tác [${kInt}]`;
if (tpBtn) tpBtn.textContent=`🐢 Truyền Tống [${kTp}]`;
const atkLbl=this._screen.querySelector("#tk-act-attack small");
if (pr.skyMode) {
if (spLbl) spLbl.textContent=`Cổ Kim Hà [${kSp}]`;
if (atkLbl) atkLbl.textContent=`Hành Động [${kAtk}]`;
} else {
if (atkLbl) atkLbl.textContent=`Lực Đạo [${kAtk}]`;
if (spLbl) {
const cuu=this.scene&&this.scene.entities.find(e=>e.id==="cuu_cuu"&&e.enslaveActive);
if (pr.stageStep===8&&cuu&&cuu.soulProgress>=75) spLbl.textContent=`Tăng A Ngưu! [${kSp}]`;
else spLbl.textContent=`Xung Phong [${kSp}]`;
}
}
}
});

})(window);
