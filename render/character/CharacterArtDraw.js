(function (global) {
"use strict";
const {OCTANT_FACINGS,FACING_ANGLES,facingFromVector,angleFromFacing,_resolvePose,_hexToRgb,_shade,_roundRect,_inferArchetype,_drawBackArtifacts,_drawForegroundArtifacts,_drawBootLeg,_drawCrownOrHelm,_drawFlowingHairSheet,_drawSleeveArt,_drawFlightBackFX,_drawFlightUnderFX,_drawSwimWaterBack,_drawSwimWaterFront}=global.CharacterArtRenderer._INTERNAL;
function drawCharacter(ctx,skinCfg,state={}) {
const skin=skinCfg||{};
const facing=state.facing||"down";
const poseInfo=_resolvePose(facing);
const {pose,mirror,isBack,isSide}=poseInfo;
const legOffset=state.legOffset||0;
const armSwing=state.armSwing||0;
const isFlying=Boolean(state.isFlying);
const isSwimming=Boolean(state.isSwimming)&& !isFlying;
const waterColor=state.waterColor||"rgba(24, 128, 168, 0.48)";
const waterFoam=state.waterFoam||"rgba(220, 252, 255, 0.88)";
const flyStyle=state.flyStyle||"cloud";
const flyColor=state.flyColor||"#7ef7f0";
const isMoving=Boolean(state.isMoving||Math.abs(legOffset)>0.15);
const nowMs=performance.now();
const t=nowMs*0.0036;

const phase=(typeof state.walkPhase==="number"&&isMoving)
?state.walkPhase
:(isMoving?(nowMs*0.0115) :0);
const swimPhase=isMoving?(phase*0.85) :(nowMs*0.0042);
const s=(isMoving&& !isFlying&& !isSwimming)?Math.sin(phase) :0;
const c=(isMoving&& !isFlying&& !isSwimming)?Math.cos(phase) :0;
const hemLag=isFlying?Math.sin(t*3.8)*(isMoving?1.6 :0.8) :(isSwimming?Math.sin(swimPhase)*(isMoving?2.4 :1.0) :(isMoving?Math.sin(phase - 0.55) :0));
const liftA=(isMoving&& !isFlying&& !isSwimming)?Math.max(0,c) :0;
const liftB=(isMoving&& !isFlying&& !isSwimming)?Math.max(0,-c) :0;
const walkBob=isFlying
?(Math.sin(t*2.8)*(isMoving?2.0 :2.6) - 1.4)
:(isSwimming?(Math.sin(swimPhase)*(isMoving?1.5 :1.2) + 4.4) :(isMoving?(-Math.abs(s)*2.05) :0));
const rawBob=typeof state.bobY==="number"?state.bobY :0;
const effectiveBob=(isFlying||isSwimming||typeof state.walkPhase==="number"||Math.abs(rawBob)<0.05)?walkBob :(rawBob*0.45 + walkBob*0.55);
const breath=Math.sin(t*1.5)*0.55;
const by=effectiveBob + breath;
const sway=Math.sin(t*(isFlying?3.2 :(isSwimming?2.8 :1.9)))*(isFlying?(isMoving?3.8 :2.1) :(isSwimming?3.2 :(isMoving?2.2 :1.05))) + hemLag*(isMoving?1.4 :0);
const atkSwing=(Math.abs(armSwing)>3.5)?armSwing :0;

const robeMain=skin.robeColor||"#14171f";
const robeSub=skin.robeSecondary||_shade(robeMain,22);
const robeDark=_shade(robeMain,-24);
const trimCol=skin.trimColor||"#8a1c1c";
const beltCol=skin.beltColor||"#d4af37";
const hairCol=skin.hairColor||"#0c0e14";
const hairHi=_shade(hairCol,48);
const hairDark=_shade(hairCol,-22);
const skinCol=skin.skinTone||"#efd4b8";
const eyeCol=skin.eyeColor||"#121620";
const crownCol=skin.crownColor||"#d4af37";
const auraCol=skin.auraColor||"rgba(224,62,62,0.22)";
const partCol=skin.particleColor||trimCol;
const innerCollar=skin.innerCollarColor||"#f5efe6";
const feat=skin.specialFeature||"";
const hs=skin.hairStyle||"long_flowing";
const arch=_inferArchetype(skin);

// Base Heroic Proportions modulated smoothly by viewing angle
const baseShW=arch.isFemale?5.8 :(arch.isArmored?7.6 :6.8);
const baseWaistW=arch.isFemale?3.6 :(arch.isArmored?5.1 :4.4);
const baseHemW=arch.isFemale?8.8 :(arch.isArmored?8.4 :8.2);
const wFactor=pose==="side90"?0.62 :(pose==="front45"||pose==="back135"?0.86 :1.0);
const shW=baseShW*wFactor;
const waistW=baseWaistW*wFactor;
const hemW=baseHemW*(pose==="side90"?0.76 :(pose==="front45"||pose==="back135"?0.92 :1.0));
const shY=-8.6 + by;
const waistY=isSwimming?(1.6 + by*0.55) :(-0.8 + by);
const hemY=isSwimming?(6.8 + by*0.25) :(12.4 + by);
const headCY=-15.4 + by;
const hairBot=(arch.isFemale||hs==="long_flowing"||hs==="demonic_wild"||hs==="immortal_lotus")?(5.8 + by) :(1.2 + by);

ctx.save();

// ============================================================================
// 1. SYMMETRIC SPIRIT AURA, GROUND SHADOW & BACK ARTIFACTS (UNMIRRORED)
// ============================================================================
const _fxLvl=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :3;
if (_fxLvl>=2) {
const auraRad=(_fxLvl>=4?27 :23) + Math.sin(t*1.6)*2.2;
const auraGrad=ctx.createRadialGradient(0,-4 + by,2,0,-4 + by,auraRad);
auraGrad.addColorStop(0,auraCol);
auraGrad.addColorStop(0.58,auraCol);
auraGrad.addColorStop(1,"rgba(0,0,0,0)");
ctx.fillStyle=auraGrad;
ctx.beginPath();ctx.ellipse(0,-3.5 + by,_fxLvl>=4?22 :19,_fxLvl>=4?27 :24,0,0,Math.PI*2);ctx.fill();
if (_fxLvl>=4) {
// Ultra rising spiritual motes around character silhouette
ctx.save();
ctx.fillStyle=crownCol||"#ffd700";
for (let m=0;m<4;m++) {
const phase=(t*1.2 + m*0.25) % 1;
const mx=Math.sin(t*2.4 + m*2.1)*12;
const my=10 - phase*30 + by;
ctx.globalAlpha=(1 - phase)*0.65;
ctx.beginPath();ctx.arc(mx,my,1.25,0,Math.PI*2);ctx.fill();
}
ctx.restore();
}
} else if (_fxLvl===1) {
ctx.fillStyle=auraCol;ctx.globalAlpha=0.52;
ctx.beginPath();ctx.ellipse(0,-3.5 + by,15,20,0,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=1;
}

if (!isSwimming) {
const shRx=(isSide?8.6 :9.8) + Math.abs(s)*1.9;
ctx.fillStyle="rgba(0,0,0,0.45)";
ctx.beginPath();ctx.ellipse(0,15.2,shRx,3.7,0,0,Math.PI*2);ctx.fill();
}

if (arch.isVenerable||feat==="light_sun_halo"||feat==="phoenix_halo") {
ctx.save();
ctx.translate(0,15.0);ctx.scale(1,0.36);ctx.rotate(t*0.55);
ctx.strokeStyle=crownCol;ctx.globalAlpha=0.45;ctx.lineWidth=1.3;
ctx.beginPath();ctx.arc(0,0,13.5,0,Math.PI*2);ctx.stroke();
ctx.restore();
}

_drawBackArtifacts(ctx,feat,headCY,by,t,crownCol);

// ============================================================================
// 2. MIRRORED CHARACTER BODY SPACE (Right poses at +X; Left poses mirrored!)
// ============================================================================
ctx.save();
if (mirror!==1) ctx.scale(mirror,1);
if (isSwimming) {
_drawSwimWaterBack(ctx,pose,isMoving,swimPhase,t,waterColor,waterFoam);
}
// Aerodynamic forward flight pitch vs swimming lean vs natural walk lean
const leanAngle=isFlying
?(isMoving?(pose==="side90"?0.22 :(pose==="front45"?0.11 :(pose==="back135"?0.10 :0))) :(pose==="side90"?0.07 :0.03))
:(isSwimming
?(isMoving?(pose==="side90"?0.28 :(pose==="front45"?0.14 :(pose==="back135"?0.14 :0))) :0)
:(isMoving?(pose==="side90"?0.065 :(pose==="front45"?0.032 :(pose==="back135"?0.028 :0))) :0));
if (leanAngle!==0) ctx.rotate(leanAngle);

// Dedicated Xianxia Flight Visuals (28 Bespoke Per-Gu Flight Animations!)
if (isFlying) {
const FV=global.VanCoFlightVfx;
if (FV&&typeof FV.drawFlightUnderFX==="function") {
FV.drawFlightUnderFX(ctx,flyStyle,flyColor,pose,isMoving,by,t);
FV.drawFlightBackFX(ctx,flyStyle,flyColor,pose,isMoving,shY,by,t,s);
} else {
_drawFlightUnderFX(ctx,flyStyle,flyColor,pose,isMoving,by,t);
_drawFlightBackFX(ctx,flyStyle,flyColor,pose,isMoving,shY,by,t,s);
}
}

// Lightweight celestial silk ribbons
if (arch.isFemale||arch.isVenerable||feat==="destiny_song_notes") {
ctx.save();
ctx.strokeStyle=trimCol;ctx.globalAlpha=0.68;ctx.lineWidth=1.6;ctx.lineCap="round";
const ribTrail=isSide?(isMoving? -4.5 : -2.0) :0;
ctx.beginPath();
ctx.moveTo(-(shW + 1.0),shY + 0.8);
ctx.bezierCurveTo(-(shW + 6.8) + ribTrail,shY - 2.2 + sway*0.4,-(shW + 7.5) + ribTrail,2.0 + by - sway*0.35,-(hemW + 2.8) + ribTrail,10.5 + by + sway*0.5);
if (!isSide) {
ctx.moveTo(shW + 1.0,shY + 0.8);
ctx.bezierCurveTo(shW + 6.8,shY - 2.2 - sway*0.4,shW + 7.5,2.0 + by + sway*0.35,hemW + 2.8,10.5 + by - sway*0.5);
}
ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.globalAlpha=0.3;ctx.lineWidth=0.6;ctx.stroke();
ctx.restore();
}

// ============================================================================
// 3. BACK-LAYER HAIR (ONLY FOR FRONT / 45° / 90°; FOR BACK / 135° HAIR IS DRAWN ON TOP!)
// ============================================================================
if (!isBack&&(hs!=="war_helm"||arch.isFemale)) {
const hShift=pose==="side90"?(isSwimming? -4.2 : -2.8) :(pose==="front45"?(isSwimming? -2.6 : -1.5) :0);
const hHalfW=pose==="side90"?3.6 :(pose==="front45"?4.3 :4.8);
const hTrail=isSwimming
?(pose==="side90"?(isMoving? -9.5 : -4.2) :(pose==="front45"?(isMoving? -5.2 : -2.2) :0))
:(isMoving?(pose==="side90"? -3.4 :(pose==="front45"? -1.8 :0)) :0);
const effHairBot=isSwimming?Math.min(hairBot,4.8 + by*0.3) :hairBot;
_drawFlowingHairSheet(ctx,hShift,headCY - 1.2,effHairBot,hHalfW,sway,hairCol,hairHi,hairDark,hs,hTrail);
}

// ============================================================================
// 4. FAR-SIDE ARM & SLEEVE (BEHIND TORSO FOR 45° / 90° / 135°)
// ============================================================================
const swingDist=isMoving?(s*5.2) :0;
if (isSwimming) {
// Far-side swimming stroke behind torso (freestyle / diagonal reach!)
const swS=Math.sin(swimPhase + Math.PI);
const swC=Math.cos(swimPhase + Math.PI);
if (pose==="side90") {
const fx=isMoving?(3.5 + swC*9.5) :(2.0 + Math.sin(t*2.8)*2.5);
const fy=isMoving?(-1.5 + by - swS*5.8) :(2.5 + by + Math.cos(t*2.8)*1.5);
_drawSleeveArt(ctx,1.2,shY + 1.0,fx,fy,3.6,true,robeMain,robeSub,trimCol,skinCol,-1.5);
} else if (pose==="front45") {
const fx=isMoving?(shW + 2.2 + swC*5.8) :(shW + 2.6 + Math.sin(t*2.6)*1.8);
const fy=isMoving?(0.5 + by - swS*4.6) :(2.4 + by + Math.cos(t*2.6)*1.4);
_drawSleeveArt(ctx,shW - 0.6,shY + 1.0,fx,fy,3.5,true,robeMain,robeSub,trimCol,skinCol,hemLag*0.8);
} else if (pose==="back135") {
const fx=isMoving?(shW + 1.8 + swC*6.0) :(shW + 2.4 + Math.sin(t*2.6)*1.8);
const fy=isMoving?(-1.5 + by - swS*5.2) :(2.0 + by);
_drawSleeveArt(ctx,shW - 0.6,shY + 1.0,fx,fy,3.5,true,robeMain,robeSub,trimCol,skinCol,hemLag*0.8);
}
} else if (pose==="front45") {
// Far arm is on +X (right/leading) or -X? Facing +X 45° means +X shoulder is far/leading-edge, -X is near!
// Wait: viewer sees front-right (+X) -> character's LEFT shoulder is on +X (slightly further), RIGHT shoulder is on -X (closer)!
const farSwing=-swingDist*0.75 + atkSwing*0.5;
_drawSleeveArt(ctx,shW - 0.8,shY + 0.8,shW + 1.4 + farSwing*0.45,3.2 + by + farSwing*0.35,3.6,true,robeMain,robeSub,trimCol,skinCol,hemLag*1.2);
} else if (pose==="side90") {
// Far arm swings forward/back behind chest along +X/-X
const farArmX=1.2 - swingDist*1.05 + atkSwing*0.7;
const farArmY=3.2 + by - Math.abs(swingDist)*0.18;
_drawSleeveArt(ctx,0.8,shY + 0.8,farArmX,farArmY,3.8,true,robeMain,robeSub,trimCol,skinCol,-1.6 + hemLag*1.4);
} else if (pose==="back135") {
// Back-right 135°: +X shoulder is turned forward/away (far side)
const farArmX=shW + 1.0 + swingDist*0.65;
const farArmY=3.0 + by - swingDist*0.35;
_drawSleeveArt(ctx,shW - 0.6,shY + 0.8,farArmX,farArmY,3.5,true,robeMain,robeSub,trimCol,skinCol,hemLag*1.1);
}

// ============================================================================
// 5. ANIMATED LEGS & BOOTS (SWIMMING SUBMERGED KICK VS FLIGHT GLIDE VS WALK!)
// ============================================================================
if (isSwimming) {
// Translucent submerged kicking legs behind/under water (NO walking boots on water!)
if (isMoving) {
const kickA=Math.sin(swimPhase*2.0);
const kickB=-kickA;
ctx.save();
ctx.globalAlpha=0.42;
ctx.strokeStyle=robeDark;ctx.lineWidth=3.0;ctx.lineCap="round";
if (pose==="side90") {
ctx.beginPath();
ctx.moveTo(-4,3.5 + by*0.4);ctx.lineTo(-14.5,3.2 + kickA*3.2);
ctx.moveTo(-4,5.5 + by*0.4);ctx.lineTo(-15.5,6.2 + kickB*3.2);
ctx.stroke();
} else if (pose==="front45") {
ctx.beginPath();
ctx.moveTo(-2,2.5 + by*0.4);ctx.lineTo(-10.5,-1.2 + kickA*2.6);
ctx.moveTo(-4,4.5 + by*0.4);ctx.lineTo(-12.5,2.0 + kickB*2.6);
ctx.stroke();
} else if (pose==="back135") {
ctx.beginPath();
ctx.moveTo(-2,4.0 + by*0.4);ctx.lineTo(-10.5,9.5 + kickA*2.6);
ctx.moveTo(-4,5.5 + by*0.4);ctx.lineTo(-12.5,11.8 + kickB*2.6);
ctx.stroke();
} else if (pose==="back") {
ctx.beginPath();
ctx.moveTo(-2.8,4.0 + by*0.4);ctx.lineTo(-4.2,13.5 + kickA*2.8);
ctx.moveTo(2.8,4.0 + by*0.4);ctx.lineTo(4.2,13.5 + kickB*2.8);
ctx.stroke();
}
ctx.restore();
}
} else if (isFlying) {
const floatKick=Math.sin(t*3.0)*0.9;
if (pose==="side90") {
_drawBootLeg(ctx,-2.8 - (isMoving?2.2 :0),12.5 + by + floatKick*0.5,-0.5,waistY + 5,1,-0.42,true,robeDark,beltCol);
_drawBootLeg(ctx,1.4 - (isMoving?1.2 :0),12.8 + by - floatKick*0.4,0.4,waistY + 5,1,-0.22,false,robeDark,beltCol);
} else if (pose==="front45"||pose==="back135") {
_drawBootLeg(ctx,1.4 - (isMoving?1.2 :0),12.5 + by + floatKick*0.4,0.8,waistY + 5,1,-0.25,true,robeDark,beltCol);
_drawBootLeg(ctx,-1.6 - (isMoving?1.4 :0),13.1 + by - floatKick*0.4,-0.8,waistY + 5,1,-0.18,false,robeDark,beltCol);
} else {
_drawBootLeg(ctx,-2.4,12.6 + by + floatKick*0.5,-2.0,waistY + 5,0,0.06,false,robeDark,beltCol);
_drawBootLeg(ctx,2.4,13.0 + by - floatKick*0.5,2.0,waistY + 5,0,-0.06,false,robeDark,beltCol);
}
} else if (pose==="front") {
// Front 0°: alternating forward/back stepping boots with vertical lift
const lY=13.5 + by + s*1.85 - liftA*2.2;
const rY=13.5 + by - s*1.85 - liftB*2.2;
_drawBootLeg(ctx,-2.9,lY,-2.4,waistY + 5,0,s*0.08,s<0,robeDark,beltCol);
_drawBootLeg(ctx,2.9,rY,2.4,waistY + 5,0,-s*0.08,s>0,robeDark,beltCol);
} else if (pose==="back") {
// Back 180°: alternating heel-kick boots stepping away
const lY=13.4 + by - s*1.8 - liftA*2.5;
const rY=13.4 + by + s*1.8 - liftB*2.5;
_drawBootLeg(ctx,-2.9,lY,-2.4,waistY + 5,0,-s*0.08,s>0,robeDark,beltCol);
_drawBootLeg(ctx,2.9,rY,2.4,waistY + 5,0,s*0.08,s<0,robeDark,beltCol);
} else if (pose==="front45") {
// Diagonal front-right 45° stride: legs swing both diagonally (+X/+Y) and lift cleanly!
const farX=1.9 - s*3.6;
const farY=13.1 + by - s*1.25 - liftB*2.4;
const nearX=-1.6 + s*3.8;
const nearY=13.8 + by + s*1.35 - liftA*2.4;
_drawBootLeg(ctx,farX,farY,1.2,waistY + 5,1,-s*0.24,true,robeDark,beltCol);
_drawBootLeg(ctx,nearX,nearY,-1.0,waistY + 5,1,s*0.24,false,robeDark,beltCol);
} else if (pose==="side90") {
// True 90° profile scissor stride!
const farX=-s*5.5;
const farY=13.3 + by - liftB*2.7;
const nearX=s*5.5;
const nearY=13.7 + by - liftA*2.7;
_drawBootLeg(ctx,farX,farY,0.2,waistY + 5,1,-s*0.32,true,robeDark,beltCol);
_drawBootLeg(ctx,nearX,nearY,-0.2,waistY + 5,1,s*0.32,false,robeDark,beltCol);
} else {
// back135: diagonal back-right 135° stride (legs move up-right)
const farX=1.8 + s*3.6;
const farY=12.9 + by - s*1.3 - liftA*2.5;
const nearX=-1.6 - s*3.6;
const nearY=13.7 + by + s*1.3 - liftB*2.5;
_drawBootLeg(ctx,farX,farY,1.0,waistY + 5,1,s*0.22,true,robeDark,beltCol);
_drawBootLeg(ctx,nearX,nearY,-1.0,waistY + 5,1,-s*0.22,false,robeDark,beltCol);
}

// ============================================================================
// 6. SCULPTED HANFU ROBE / WAR ARMOR (ADAPTED TO FRONT / 45° / 90° / 135° / BACK!)
// ============================================================================
const strideFlare=Math.abs(s)*(isSide?3.4 :(pose==="front45"||pose==="back135"?2.1 :0.9));
const hemTrail=isMoving?(pose==="side90"? -2.4 :(pose==="front45"||pose==="back135"? -1.2 :0)) :0;

// 6a. Inner Under-Skirt (Thường)
ctx.fillStyle=robeSub;
ctx.beginPath();
ctx.moveTo(-waistW,waistY);
ctx.lineTo(waistW,waistY);
ctx.quadraticCurveTo(hemW*0.90 + strideFlare*0.45,5.5 + by,hemW + strideFlare*0.55 + sway*0.2 + hemTrail*0.4,hemY);
ctx.quadraticCurveTo(hemTrail*0.5,hemY + 1.9,-hemW - strideFlare*0.55 + sway*0.2 + hemTrail,hemY);
ctx.quadraticCurveTo(-hemW*0.90 - strideFlare*0.45 + hemTrail*0.5,5.5 + by,-waistW,waistY);
ctx.closePath();ctx.fill();

ctx.strokeStyle="rgba(0,0,0,0.22)";ctx.lineWidth=0.62;
const pleatXs=isSide?[-2.2,0.4,2.6] :[-4.0,-1.8,1.8,4.0];
for (const px of pleatXs) {
ctx.beginPath();ctx.moveTo(px*0.55,waistY + 2);ctx.lineTo(px*1.25 + sway*0.18 + hemTrail*0.6,hemY);ctx.stroke();
}

// 6b. Sculpted Outer Coat (Đại Tụ Sam)
const coatGrad=ctx.createLinearGradient(-shW,shY,shW,hemY);
coatGrad.addColorStop(0,robeSub);
coatGrad.addColorStop(0.48,robeMain);
coatGrad.addColorStop(1,robeDark);
ctx.fillStyle=coatGrad;
ctx.beginPath();
if (isSide) {
// Side-profile coat with chest curve (+X) and trailing split hem (-X)
ctx.moveTo(-shW,shY);
ctx.lineTo(shW*0.95,shY + 0.2);
ctx.quadraticCurveTo(shW*1.15,(shY + waistY)*0.5,waistW,waistY);
ctx.quadraticCurveTo(hemW*0.9 + strideFlare*0.5,5.0 + by,(hemW - 0.5) + strideFlare*0.55 + sway*0.18,hemY - 0.5);
ctx.lineTo(1.2 + strideFlare*0.2,hemY + 0.3);
ctx.lineTo(0.2,waistY + 2.8);
ctx.lineTo(-1.8 - strideFlare*0.2 + hemTrail,hemY + 0.3);
ctx.lineTo(-(hemW - 0.3) - strideFlare*0.5 + hemTrail + sway*0.22,hemY - 0.6);
ctx.quadraticCurveTo(-hemW*0.85 + hemTrail*0.6,5.2 + by,-(waistW + 0.3),waistY);
ctx.quadraticCurveTo(-shW*0.98,(shY + waistY)*0.5,-shW,shY);
} else {
const splitOff=pose==="front45"?1.7 :(pose==="back135"? -1.4 :0);
ctx.moveTo(-shW,shY);
ctx.lineTo(shW,shY);
ctx.quadraticCurveTo(shW*0.92,(shY + waistY)*0.5,waistW + 0.35,waistY);
ctx.quadraticCurveTo(hemW*0.86 + strideFlare*0.35,5.2 + by,(hemW - 0.4) + strideFlare*0.4 + sway*0.22 + hemTrail*0.3,hemY - 0.5);
if (!isBack) {
ctx.lineTo(2.2 + splitOff + sway*0.15,hemY + 0.4);
ctx.lineTo(1.6 + splitOff*0.8,waistY + 2.2);
ctx.lineTo(-1.6 + splitOff*0.8,waistY + 2.2);
ctx.lineTo(-2.2 + splitOff + sway*0.15,hemY + 0.4);
} else {
ctx.quadraticCurveTo(sway*0.18 + hemTrail*0.5,hemY + 1.1,-(hemW - 0.4) - strideFlare*0.4 + sway*0.22 + hemTrail,hemY - 0.5);
}
if (!isBack) {
ctx.lineTo(-(hemW - 0.4) - strideFlare*0.4 + sway*0.22 + hemTrail,hemY - 0.5);
}
ctx.quadraticCurveTo(-hemW*0.86 - strideFlare*0.35 + hemTrail*0.4,5.2 + by,-(waistW + 0.35),waistY);
ctx.quadraticCurveTo(-shW*0.92,(shY + waistY)*0.5,-shW,shY);
}
ctx.closePath();ctx.fill();
ctx.strokeStyle="rgba(255,245,220,0.16)";ctx.lineWidth=0.72;ctx.stroke();

// Embroidered Hem Trim
ctx.strokeStyle=trimCol;ctx.lineWidth=1.3;
ctx.beginPath();
ctx.moveTo(-(hemW - 0.7) - strideFlare*0.38 + sway*0.2 + hemTrail,hemY - 1.0);
ctx.quadraticCurveTo(hemTrail*0.4,hemY + 1.05,(hemW - 0.7) + strideFlare*0.38 + sway*0.2 + hemTrail*0.3,hemY - 1.0);
ctx.stroke();

// 6c. Collar / Lapel (Front Giao Lĩnh vs Side Collar vs Back Collar Seam!)
if (pose==="front"||pose==="front45") {
const cx=pose==="front45"?1.75 :0;
const cW=pose==="front45"?0.84 :1.0;
ctx.fillStyle=innerCollar;
ctx.beginPath();
ctx.moveTo(cx - 3.6*cW,shY);ctx.lineTo(cx,shY + 4.8);ctx.lineTo(cx + 3.6*cW,shY);
ctx.lineTo(cx + 2.1*cW,shY);ctx.lineTo(cx,shY + 2.8);ctx.lineTo(cx - 2.1*cW,shY);
ctx.closePath();ctx.fill();

ctx.fillStyle=trimCol;
ctx.beginPath();
ctx.moveTo(cx - 4.7*cW,shY);ctx.lineTo(cx + 0.8*cW,waistY - 1.0);ctx.lineTo(cx - 0.7*cW,waistY - 0.4);ctx.lineTo(cx - 5.8*cW,shY);ctx.closePath();
ctx.moveTo(cx + 4.7*cW,shY);ctx.lineTo(cx + 0.2*cW,waistY - 2.3);ctx.lineTo(cx + 1.5*cW,waistY - 1.6);ctx.lineTo(cx + 5.8*cW,shY);ctx.closePath();
ctx.fill();
} else if (pose==="side90") {
ctx.fillStyle=innerCollar;
ctx.beginPath();ctx.moveTo(0.8,shY);ctx.lineTo(shW*0.95,shY + 0.3);ctx.lineTo(shW*0.7,shY + 4.2);ctx.closePath();ctx.fill();
ctx.fillStyle=trimCol;
ctx.beginPath();ctx.moveTo(0.4,shY);ctx.lineTo(shW*0.9,waistY - 1.2);ctx.lineTo(shW*0.45,waistY - 0.8);ctx.lineTo(-0.8,shY);ctx.closePath();ctx.fill();
} else {
// Back 180° & Back-3/4 135°: clean rear collar rim + center-back robe seam!
const bx=pose==="back135"? -1.2 :0;
ctx.strokeStyle=innerCollar;ctx.lineWidth=1.45;
ctx.beginPath();ctx.moveTo(-3.2 + bx*0.4,shY + 0.4);ctx.quadraticCurveTo(bx,shY + 2.1,3.2 + bx*0.4,shY + 0.4);ctx.stroke();
ctx.strokeStyle=trimCol;ctx.lineWidth=1.1;
ctx.beginPath();ctx.moveTo(-4.0 + bx*0.4,shY + 1.0);ctx.quadraticCurveTo(bx,shY + 2.9,4.0 + bx*0.4,shY + 1.0);ctx.stroke();
ctx.strokeStyle="rgba(0,0,0,0.28)";ctx.lineWidth=0.75;
ctx.beginPath();ctx.moveTo(bx,shY + 2.8);ctx.lineTo(bx + sway*0.12,hemY - 1.5);ctx.stroke();
}

// 6d. Armored Pauldrons OR Female Cloud Shawl (Vân Kiên)
if (arch.isArmored) {
const pGrad=ctx.createLinearGradient(-shW - 2.0,shY - 1,shW + 2.0,shY + 4.2);
pGrad.addColorStop(0,crownCol);pGrad.addColorStop(0.5,robeSub);pGrad.addColorStop(1,crownCol);
ctx.fillStyle=pGrad;ctx.strokeStyle="#1a120a";ctx.lineWidth=0.72;
if (isSide) {
ctx.beginPath();
ctx.ellipse(-0.4,shY + 1.2,4.4,2.8,0.1,0,Math.PI*2);ctx.fill();ctx.stroke();
} else {
for (const side of [-1,1]) {
ctx.beginPath();
ctx.moveTo(side*3.2,shY - 0.8);
ctx.quadraticCurveTo(side*(shW + 2.0),shY - 1.3,side*(shW + 2.3),shY + 3.4);
ctx.quadraticCurveTo(side*(shW - 0.5),shY + 4.0,side*3.4,shY + 2.4);
ctx.closePath();ctx.fill();ctx.stroke();
}
if (!isBack) {
const cx=pose==="front45"?1.5 :0;
ctx.fillStyle=crownCol;ctx.beginPath();ctx.arc(cx,shY + 4.5,1.95,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#fff5cc";ctx.lineWidth=0.55;ctx.stroke();
}
}
} else if (arch.isFemale) {
ctx.fillStyle=trimCol;ctx.globalAlpha=0.72;
ctx.beginPath();
ctx.moveTo(-(shW + 1.0),shY + 0.8);ctx.quadraticCurveTo(-shW*0.55,shY + 3.5,-shW*0.25,shY + 1.9);
ctx.quadraticCurveTo(0,shY + 4.1,shW*0.25,shY + 1.9);
ctx.quadraticCurveTo(shW*0.55,shY + 3.5,(shW + 1.0),shY + 0.8);
ctx.lineTo(shW,shY - 0.3);ctx.lineTo(-shW,shY - 0.3);ctx.closePath();ctx.fill();
ctx.globalAlpha=1;
}

// 6e. Apron (Front/45°) OR Back Sash Knot (Back/135°) + Waistband
if (pose==="front"||pose==="front45") {
const cx=pose==="front45"?1.65 :0;
ctx.fillStyle=robeSub;
ctx.beginPath();
ctx.moveTo(cx - 1.75,waistY + 1.5);ctx.lineTo(cx + 1.75,waistY + 1.5);
ctx.lineTo(cx + 2.55 + sway*0.16,hemY - 0.2);ctx.lineTo(cx - 2.55 + sway*0.16,hemY - 0.2);
ctx.closePath();ctx.fill();
ctx.strokeStyle=beltCol;ctx.lineWidth=0.7;ctx.stroke();
ctx.fillStyle=trimCol;
ctx.beginPath();ctx.moveTo(cx + sway*0.1,waistY + 5.0);ctx.lineTo(cx + 1.25 + sway*0.1,waistY + 6.8);ctx.lineTo(cx + sway*0.1,waistY + 8.6);ctx.lineTo(cx - 1.25 + sway*0.1,waistY + 6.8);ctx.closePath();ctx.fill();
}

const bGrad=ctx.createLinearGradient(-waistW - 0.7,waistY - 1.1,waistW + 0.7,waistY + 1.4);
bGrad.addColorStop(0,_shade(beltCol,-22));bGrad.addColorStop(0.5,beltCol);bGrad.addColorStop(1,_shade(beltCol,-22));
ctx.fillStyle=bGrad;
_roundRect(ctx,-(waistW + 0.7),waistY - 1.1,(waistW + 0.7)*2,2.4,1.1);
ctx.fill();

if (!isBack) {
const clX=pose==="side90"?(waistW*0.72) :(pose==="front45"?1.65 :0);
ctx.fillStyle=trimCol;ctx.beginPath();ctx.arc(clX,waistY + 0.1,1.65,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#fff5d6";ctx.lineWidth=0.58;ctx.stroke();
} else {
// Ornate rear sash knot + fluttering twin ribbons!
const kX=pose==="back135"? -1.2 :0;
ctx.fillStyle=trimCol;
ctx.beginPath();ctx.ellipse(kX - 1.4,waistY + 0.3,1.7,1.2,-0.3,0,Math.PI*2);ctx.ellipse(kX + 1.4,waistY + 0.3,1.7,1.2,0.3,0,Math.PI*2);ctx.fill();
ctx.fillStyle=beltCol;ctx.beginPath();ctx.arc(kX,waistY + 0.1,1.3,0,Math.PI*2);ctx.fill();
}

// Waist hanging jade cords / sash tails
ctx.strokeStyle=partCol;ctx.lineWidth=1.0;ctx.lineCap="round";
const cordX=pose==="side90"?0.4 :(pose==="front45"?1.4 :(pose==="back135"? -1.2 :0));
ctx.beginPath();
ctx.moveTo(cordX + 1.8,waistY + 1.3);ctx.quadraticCurveTo(cordX + 2.6 + sway*0.24 + hemTrail*0.5,waistY + 5.8,cordX + 2.2 + sway*0.38 + hemTrail,waistY + 9.8);
if (!isSide) {
ctx.moveTo(cordX - 1.8,waistY + 1.3);ctx.quadraticCurveTo(cordX - 2.6 + sway*0.18 + hemTrail*0.5,waistY + 4.8,cordX - 2.2 + sway*0.32 + hemTrail,waistY + 8.4);
}
ctx.stroke();

// ============================================================================
// 7. NEAR-SIDE / BOTH ARMS & GRACEFUL XIANXIA SLEEVES (SWIM / FLY / WALK!)
// ============================================================================
if (isSwimming) {
// Draw front translucent waterline & foam across submerged torso BEFORE raised swimming arms!
_drawSwimWaterFront(ctx,pose,isMoving,swimPhase,t,waterColor,waterFoam);
const swS=Math.sin(swimPhase);
const swC=Math.cos(swimPhase);
if (pose==="front") {
// Front 0°: Breaststroke / alternating wide-sweep swim strokes pushing water back!
if (isMoving) {
const reach=Math.max(0,swC);
const sweep=Math.sin(swimPhase);
const lX=-(shW + 1.8 + Math.abs(sweep)*5.2);
const lY=2.4 + by - reach*4.2 + sweep*2.2;
const rX=(shW + 1.8 + Math.abs(sweep)*5.2);
const rY=2.4 + by - reach*4.2 - sweep*2.2;
_drawSleeveArt(ctx,-(shW - 0.3),shY + 0.8,lX,lY,3.7,false,robeMain,robeSub,trimCol,skinCol,-1.4);
_drawSleeveArt(ctx,shW - 0.3,shY + 0.8,rX,rY,3.7,false,robeMain,robeSub,trimCol,skinCol,1.4);
} else {
// Treading water calmly: gentle sculling hands at chest level
const scull=Math.sin(t*3.2)*2.4;
_drawSleeveArt(ctx,-(shW - 0.3),shY + 0.8,-(shW + 3.4 + scull*0.5),2.8 + by + scull*0.4,3.6,false,robeMain,robeSub,trimCol,skinCol,-0.6);
_drawSleeveArt(ctx,shW - 0.3,shY + 0.8,shW + 3.4 - scull*0.5,2.8 + by - scull*0.4,3.6,false,robeMain,robeSub,trimCol,skinCol,0.6);
}
} else if (pose==="back") {
// Back 180°: Alternating overhead freestyle reach forward (-Y) & pull back!
if (isMoving) {
const lReach=Math.sin(swimPhase);
const rReach=Math.sin(swimPhase + Math.PI);
_drawSleeveArt(ctx,-(shW - 0.3),shY + 0.8,-(shW + 2.8 + Math.abs(lReach)*2.4),shY + 2.5 - lReach*8.2,3.7,false,robeMain,robeSub,trimCol,skinCol,-1.2);
_drawSleeveArt(ctx,shW - 0.3,shY + 0.8,shW + 2.8 + Math.abs(rReach)*2.4,shY + 2.5 - rReach*8.2,3.7,false,robeMain,robeSub,trimCol,skinCol,1.2);
} else {
const scull=Math.sin(t*3.2)*2.2;
_drawSleeveArt(ctx,-(shW - 0.3),shY + 0.8,-(shW + 3.4 + scull*0.5),2.6 + by,3.6,false,robeMain,robeSub,trimCol,skinCol,-0.5);
_drawSleeveArt(ctx,shW - 0.3,shY + 0.8,shW + 3.4 - scull*0.5,2.6 + by,3.6,false,robeMain,robeSub,trimCol,skinCol,0.5);
}
} else if (pose==="side90") {
// Side 90°: Full circular freestyle crawl arm breaking water surface!
const nx=isMoving?(1.8 + swC*10.2) :(0.5 + Math.sin(t*3.0)*3.2);
const ny=isMoving?(-1.8 + by - swS*6.8) :(2.4 + by + Math.cos(t*3.0)*1.6);
_drawSleeveArt(ctx,-0.8,shY + 0.9,nx,ny,4.0,false,robeMain,robeSub,trimCol,skinCol,-2.2);
} else if (pose==="front45") {
// Diagonal Front 45°: Near arm sweeps high over water then pulls diagonally back!
const nx=isMoving?(-(shW*0.3) + swC*7.8) :(-(shW + 1.8) + Math.sin(t*3.0)*2.0);
const ny=isMoving?(-0.6 + by - swS*5.8) :(2.6 + by + Math.cos(t*3.0)*1.4);
_drawSleeveArt(ctx,-(shW - 0.4),shY + 0.8,nx,ny,3.8,false,robeMain,robeSub,trimCol,skinCol,-1.6);
} else {
// Diagonal Back 135°: Near arm reaches up-forward over shoulder & pulls down-back!
const nx=isMoving?(-(shW*0.4) + swC*7.4) :(-(shW + 1.8) + Math.sin(t*3.0)*2.0);
const ny=isMoving?(-2.0 + by - swS*6.2) :(2.2 + by + Math.cos(t*3.0)*1.4);
_drawSleeveArt(ctx,-(shW - 0.5),shY + 0.8,nx,ny,3.8,false,robeMain,robeSub,trimCol,skinCol,-1.5);
}
} else if (isFlying) {
const glideWave=Math.sin(t*3.4)*1.1;
if (pose==="front"||pose==="back") {
// Outstretched immortal gliding sleeves riding the wind!
_drawSleeveArt(ctx,-(shW - 0.3),shY + 0.6,-(shW + 4.4),1.4 + by + glideWave,3.9,false,robeMain,robeSub,trimCol,skinCol,-1.2 + hemLag);
_drawSleeveArt(ctx,shW - 0.3,shY + 0.6,shW + 4.4,1.4 + by - glideWave,3.9,false,robeMain,robeSub,trimCol,skinCol,1.2 - hemLag);
} else if (pose==="side90") {
// Swept-back aerodynamic sleeve + forward sword-seal hand!
_drawSleeveArt(ctx,-0.8,shY + 0.7,-4.6 - (isMoving?2.4 :0),2.2 + by + glideWave*0.7,4.2,false,robeMain,robeSub,trimCol,skinCol,-3.2 + hemLag);
} else {
_drawSleeveArt(ctx,-(shW - 0.4),shY + 0.7,-(shW + 2.8) - (isMoving?1.4 :0),1.8 + by + glideWave*0.8,4.0,false,robeMain,robeSub,trimCol,skinCol,-2.2 + hemLag);
}
} else if (pose==="front"||pose==="back") {
// Left & Right sleeves swing in counter-phase to Left & Right legs!
const lSw=(pose==="front"? -swingDist :swingDist)*0.72 + atkSwing*0.65;
const rSw=(pose==="front"?swingDist :-swingDist)*0.72 - atkSwing*0.65;
_drawSleeveArt(ctx,-(shW - 0.3),shY + 0.6,-(shW + 2.0),3.2 + by + lSw*0.55,3.7,false,robeMain,robeSub,trimCol,skinCol,hemLag*0.9);
_drawSleeveArt(ctx,shW - 0.3,shY + 0.6,shW + 2.0,3.2 + by + rSw*0.55,3.7,false,robeMain,robeSub,trimCol,skinCol,-hemLag*0.9);
} else if (pose==="front45") {
// Near arm (-X) swings prominently in front of waist
const nearSw=swingDist*0.88 - atkSwing*0.6;
_drawSleeveArt(ctx,-(shW - 0.4),shY + 0.7,-(shW*0.55) + nearSw*0.72,3.4 + by - Math.abs(nearSw)*0.16,3.9,false,robeMain,robeSub,trimCol,skinCol,-0.8 + hemLag*1.3);
} else if (pose==="side90") {
// Profile near arm centered on side shoulder swings widely forward & back!
const nearArmX=-0.8 + swingDist*1.12 - atkSwing*0.75;
const nearArmY=3.4 + by - Math.abs(swingDist)*0.22;
_drawSleeveArt(ctx,-0.8,shY + 0.7,nearArmX,nearArmY,4.1,false,robeMain,robeSub,trimCol,skinCol,-1.8 + hemLag*1.5);
} else {
// back135: near arm (-X) swings cleanly in front of the back robe
const nearSw=-swingDist*0.85;
_drawSleeveArt(ctx,-(shW - 0.5),shY + 0.7,-(shW*0.7) + nearSw*0.65,3.3 + by - Math.abs(nearSw)*0.16,3.8,false,robeMain,robeSub,trimCol,skinCol,-0.7 + hemLag*1.2);
}

// ============================================================================
// 8. NECK, HEAD SILHOUETTE & ANGLE-AUTHENTIC FACE / PROFILE / BACK HAIR!
// ============================================================================
ctx.fillStyle=_shade(skinCol,-16);
ctx.fillRect(-1.45,shY - 2.4,2.9,2.8);
ctx.fillStyle=skinCol;
ctx.fillRect(-1.2,shY - 2.2,2.4,2.3);

// Ears (visibility depends on exact angle)
ctx.fillStyle=_shade(skinCol,-8);
if (pose==="front"||pose==="back") {
ctx.beginPath();ctx.ellipse(-5.1,headCY + 0.2,0.95,1.55,0,0,Math.PI*2);ctx.ellipse(5.1,headCY + 0.2,0.95,1.55,0,0,Math.PI*2);ctx.fill();
} else if (pose==="front45") {
ctx.beginPath();ctx.ellipse(-4.6,headCY + 0.3,1.0,1.55,0,0,Math.PI*2);ctx.fill();
} else if (pose==="side90") {
ctx.beginPath();ctx.ellipse(-1.4,headCY + 0.5,1.05,1.55,0,0,Math.PI*2);ctx.fill();
} else {
// back135: near ear visible on -X side
ctx.beginPath();ctx.ellipse(-3.6,headCY + 0.3,1.0,1.5,0,0,Math.PI*2);ctx.fill();
}

// Head Cranium / Face Shape
const faceGrad=ctx.createRadialGradient(-1.1,headCY - 1.6,1.2,0,headCY,6.6);
faceGrad.addColorStop(0,"#fff5eb");
faceGrad.addColorStop(0.58,skinCol);
faceGrad.addColorStop(1,_shade(skinCol,-23));
ctx.fillStyle=faceGrad;

ctx.beginPath();
if (pose==="side90") {
// Sculpted Anime Side Profile (facing +X): smooth cranium back, brow, nose bridge, lips, chin!
ctx.moveTo(3.8,headCY - 3.6);
ctx.quadraticCurveTo(4.4,headCY - 1.8,4.1,headCY - 0.6);
ctx.lineTo(5.15,headCY + 1.15); // delicate profile nose tip
ctx.lineTo(4.25,headCY + 1.65);
ctx.quadraticCurveTo(4.45,headCY + 2.8,3.95,headCY + 3.8);
ctx.quadraticCurveTo(3.1,headCY + 5.1,1.1,headCY + 5.15);
ctx.quadraticCurveTo(-3.4,headCY + 4.8,-4.55,headCY + 0.2);
ctx.quadraticCurveTo(-4.85,headCY - 5.4,0.0,headCY - 5.65);
ctx.quadraticCurveTo(3.2,headCY - 5.5,3.8,headCY - 3.6);
} else if (pose==="front45") {
// Graceful 3/4 Manhua jaw turned toward +X
ctx.moveTo(-4.8,headCY - 1.7);
ctx.quadraticCurveTo(-4.95,headCY + 2.7,-2.1,headCY + 4.65);
ctx.quadraticCurveTo(0.8,headCY + 5.65,3.3,headCY + 4.35);
ctx.quadraticCurveTo(5.05,headCY + 2.3,4.85,headCY - 1.8);
ctx.quadraticCurveTo(4.5,headCY - 5.65,0,headCY - 5.65);
ctx.quadraticCurveTo(-4.65,headCY - 5.65,-4.8,headCY - 1.7);
} else if (pose==="back135") {
// Back-3/4 head silhouette (cheek peeking slightly on +X)
ctx.moveTo(-4.9,headCY - 1.5);
ctx.quadraticCurveTo(-5.0,headCY + 3.0,-2.0,headCY + 4.8);
ctx.quadraticCurveTo(1.2,headCY + 5.4,3.4,headCY + 4.1);
ctx.quadraticCurveTo(4.95,headCY + 2.1,4.7,headCY - 1.7);
ctx.quadraticCurveTo(4.4,headCY - 5.65,0,headCY - 5.65);
ctx.quadraticCurveTo(-4.7,headCY - 5.65,-4.9,headCY - 1.5);
} else {
// Symmetrical Front / Back head
ctx.moveTo(-5.0,headCY - 1.7);
ctx.quadraticCurveTo(-5.15,headCY + 2.6,-2.9,headCY + 4.5);
ctx.quadraticCurveTo(0,headCY + 5.7,2.9,headCY + 4.5);
ctx.quadraticCurveTo(5.15,headCY + 2.6,5.0,headCY - 1.7);
ctx.quadraticCurveTo(4.75,headCY - 5.7,0,headCY - 5.7);
ctx.quadraticCurveTo(-4.75,headCY - 5.7,-5.0,headCY - 1.7);
}
ctx.closePath();ctx.fill();
ctx.strokeStyle="rgba(75,45,28,0.30)";ctx.lineWidth=0.58;ctx.stroke();

// ============================================================================
// 8b. EXPRESSIVE FACIAL FEATURES (FRONT / 45° / 90° PROFILE / 135° CHEEK PEEK)
// ============================================================================
const ey=headCY + 0.5;
if (pose==="front"||pose==="front45") {
const eyeShift=pose==="front45"?1.75 :0;
const farEyeScale=pose==="front45"?0.76 :1.0;

if (arch.isFemale||skin.isFoxSpirit) {
ctx.fillStyle="rgba(255,130,155,0.22)";
ctx.beginPath();
ctx.ellipse(-2.9 + eyeShift,ey + 1.75,1.4,0.72,0,0,Math.PI*2);
ctx.ellipse(2.6 + eyeShift*0.75,ey + 1.75,1.25*farEyeScale,0.72,0,0,Math.PI*2);
ctx.fill();
}

// Eyebrows
ctx.strokeStyle=arch.isElder?"#e8eef5" :hairCol;
ctx.lineWidth=arch.isFemale?0.78 :1.0;ctx.lineCap="round";
ctx.beginPath();
if (arch.isDemonic||arch.isArmored) {
ctx.moveTo(-3.8 + eyeShift,ey - 2.3);ctx.lineTo(-0.95 + eyeShift,ey - 1.55);
ctx.moveTo(3.5*farEyeScale + eyeShift,ey - 2.3);ctx.lineTo(0.85 + eyeShift,ey - 1.55);
} else {
ctx.moveTo(-3.7 + eyeShift,ey - 1.9);ctx.quadraticCurveTo(-2.2 + eyeShift,ey - 2.65,-0.95 + eyeShift,ey - 1.9);
ctx.moveTo(0.85 + eyeShift,ey - 1.9);ctx.quadraticCurveTo(2.0 + eyeShift,ey - 2.6,3.4*farEyeScale + eyeShift,ey - 1.9);
}
ctx.stroke();

// Eyes
const eyeSpecs=pose==="front45"
?[[-1,-2.1 + eyeShift,1.0],[1,2.05 + eyeShift,farEyeScale]]
:[[-1,-2.32,1.0],[1,2.32,1.0]];
for (const [side,ex,sx] of eyeSpecs) {
ctx.fillStyle="#ffffff";
ctx.beginPath();ctx.ellipse(ex,ey,1.5*sx,arch.isFemale?1.24 :1.02,0,0,Math.PI*2);ctx.fill();
const iGrad=ctx.createRadialGradient(ex,ey + 0.3,0.18,ex,ey,1.16);
iGrad.addColorStop(0,_shade(eyeCol,45));iGrad.addColorStop(0.65,eyeCol);iGrad.addColorStop(1,_shade(eyeCol,-35));
ctx.fillStyle=iGrad;
ctx.beginPath();ctx.ellipse(ex + (pose==="front45"?0.25 :0),ey,(arch.isFemale?1.0 :0.88)*sx,arch.isFemale?1.0 :0.88,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#090a0e";ctx.beginPath();ctx.arc(ex + (pose==="front45"?0.28 :0),ey,0.4,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffffff";
ctx.beginPath();ctx.arc(ex - 0.32*sx,ey - 0.34,0.38,0,Math.PI*2);ctx.arc(ex + 0.34*sx,ey + 0.3,0.18,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#12141a";ctx.lineWidth=arch.isFemale?0.95 :0.8;
ctx.beginPath();
ctx.moveTo(ex - side*1.35*sx,ey - 0.6);
ctx.quadraticCurveTo(ex,ey - (arch.isFemale?1.4 :1.14),ex + side*(arch.isFemale?1.85 :1.52)*sx,ey - (arch.isFemale?0.68 :0.45));
ctx.stroke();
}

// Nose & mouth
const noseX=pose==="front45"?1.95 :0;
ctx.fillStyle="rgba(120,75,55,0.44)";
ctx.beginPath();ctx.arc(noseX,ey + 1.65,0.38,0,Math.PI*2);ctx.fill();
ctx.strokeStyle=arch.isFemale?"#d46a7e" :"rgba(115,65,50,0.72)";ctx.lineWidth=0.75;
ctx.beginPath();
if (arch.isFemale) {
ctx.moveTo(noseX - 0.95,ey + 2.95);ctx.quadraticCurveTo(noseX,ey + 3.55,noseX + 0.95,ey + 2.95);
} else {
ctx.moveTo(noseX - 1.05,ey + 3.05);ctx.quadraticCurveTo(noseX,ey + 3.3,noseX + 1.15,ey + 2.8);
}
ctx.stroke();

if (arch.isElder) {
ctx.fillStyle="#e2e8f0";ctx.strokeStyle="#94a3b8";ctx.lineWidth=0.5;
ctx.beginPath();
ctx.moveTo(noseX - 2.4,ey + 3.0);
ctx.quadraticCurveTo(noseX,ey + 1.9,noseX + 2.3,ey + 3.0);
ctx.quadraticCurveTo(noseX + 1.8,ey + 8.0,noseX + sway*0.16,ey + 10.0);
ctx.quadraticCurveTo(noseX - 1.8,ey + 8.0,noseX - 2.4,ey + 3.0);
ctx.closePath();ctx.fill();ctx.stroke();
}

const mkX=pose==="front45"?1.7 :0;
if (skin.hasThirdEye) {
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.ellipse(mkX,headCY - 2.3,1.65,0.88,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(mkX,headCY - 2.3,0.72,0,Math.PI*2);ctx.fill();
} else if (feat==="red_lotus_halo"||skin.foreheadMark==="lotus") {
ctx.fillStyle="#ff2a2a";
ctx.beginPath();ctx.moveTo(mkX,headCY - 3.4);ctx.lineTo(mkX + 1.0,headCY - 2.0);ctx.lineTo(mkX,headCY - 1.0);ctx.lineTo(mkX - 1.0,headCY - 2.0);ctx.closePath();ctx.fill();
} else if (feat==="orbiting_stars"||skin.foreheadMark==="star") {
ctx.fillStyle="#7ef7f0";ctx.beginPath();ctx.arc(mkX,headCY - 2.2,0.9,0,Math.PI*2);ctx.fill();
} else if (skin.foreheadMark==="phoenix") {
ctx.fillStyle="#ffd700";
ctx.beginPath();ctx.moveTo(mkX,headCY - 3.2);ctx.lineTo(mkX + 1.2,headCY - 1.8);ctx.lineTo(mkX,headCY - 1.1);ctx.lineTo(mkX - 1.2,headCY - 1.8);ctx.closePath();ctx.fill();
}
} else if (pose==="side90") {
// Side Profile 90° Facial Features (single profile eye, brow, cheek blush, profile lip)
if (arch.isFemale||skin.isFoxSpirit) {
ctx.fillStyle="rgba(255,130,155,0.22)";
ctx.beginPath();ctx.ellipse(2.0,ey + 1.7,1.35,0.7,0,0,Math.PI*2);ctx.fill();
}
ctx.strokeStyle=arch.isElder?"#e8eef5" :hairCol;ctx.lineWidth=arch.isFemale?0.8 :1.0;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(1.2,ey - 2.0);ctx.quadraticCurveTo(2.7,ey - 2.55,3.85,ey - 1.7);ctx.stroke();

// Profile Eye
ctx.fillStyle="#ffffff";
ctx.beginPath();ctx.ellipse(2.65,ey,1.15,arch.isFemale?1.22 :1.0,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle=eyeCol;
ctx.beginPath();ctx.ellipse(3.0,ey,0.72,arch.isFemale?1.02 :0.86,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#090a0e";ctx.beginPath();ctx.arc(3.15,ey,0.35,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(2.7,ey - 0.34,0.34,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#12141a";ctx.lineWidth=0.9;
ctx.beginPath();ctx.moveTo(1.5,ey - 0.65);ctx.quadraticCurveTo(2.7,ey - 1.35,3.8,ey - 0.55);ctx.stroke();

// Profile Mouth
ctx.strokeStyle=arch.isFemale?"#d46a7e" :"rgba(115,65,50,0.75)";ctx.lineWidth=0.75;
ctx.beginPath();ctx.moveTo(3.1,ey + 2.75);ctx.lineTo(4.2,ey + 2.65);ctx.stroke();

if (arch.isElder) {
ctx.fillStyle="#e2e8f0";ctx.strokeStyle="#94a3b8";ctx.lineWidth=0.5;
ctx.beginPath();ctx.moveTo(2.6,ey + 2.6);ctx.lineTo(4.3,ey + 3.0);ctx.quadraticCurveTo(4.2,ey + 7.5,2.2 + sway*0.18,ey + 9.6);ctx.quadraticCurveTo(1.5,ey + 6.5,2.6,ey + 2.6);ctx.closePath();ctx.fill();ctx.stroke();
}
} else if (pose==="back135") {
// Back-3/4 135°: subtle turned eye-edge / eyelash peeking on +X cheek contour!
ctx.strokeStyle="#12141a";ctx.lineWidth=0.8;
ctx.beginPath();ctx.moveTo(3.2,ey - 0.45);ctx.lineTo(4.25,ey - 0.25);ctx.stroke();
ctx.fillStyle=eyeCol;ctx.beginPath();ctx.arc(3.9,ey + 0.1,0.45,0,Math.PI*2);ctx.fill();
}

// ============================================================================
// 9. HAIR CROWN, BANGS, SIDE LOCKS OR FULL BACK HAIR DRAPE!
// ============================================================================
const hairGrad=ctx.createLinearGradient(0,headCY - 6.8,0,headCY + 3.5);
hairGrad.addColorStop(0,hairHi);hairGrad.addColorStop(0.45,hairCol);hairGrad.addColorStop(1,hairDark);
ctx.fillStyle=hairGrad;

if (pose==="back") {
// FULL BACK VIEW (180°): Rich hair dome + flowing hair cape draped OVER the back shoulders!
ctx.beginPath();ctx.arc(0,headCY - 0.6,5.75,0,Math.PI*2);ctx.fill();
if (hs!=="war_helm"||arch.isFemale) {
_drawFlowingHairSheet(ctx,0,headCY - 0.8,isSwimming?Math.min(hairBot,4.8 + by*0.3) :(hairBot + 0.8),5.55,sway*1.15,hairCol,hairHi,hairDark,hs,0);
}
} else if (pose==="back135") {
// BACK-3/4 VIEW (135°): Hair covers ~75% of cranium & drapes down the back shoulder (-X)!
ctx.beginPath();
ctx.arc(-0.3,headCY - 0.9,5.65,Math.PI*0.38,Math.PI*1.92);
ctx.quadraticCurveTo(3.2,headCY - 1.2,2.1,headCY + 2.4);
ctx.quadraticCurveTo(0.8,headCY + 4.4,-2.4,headCY + 4.2);
ctx.closePath();ctx.fill();
if (hs!=="war_helm"||arch.isFemale) {
_drawFlowingHairSheet(ctx,-1.1,headCY - 0.4,isSwimming?Math.min(hairBot,4.6 + by*0.3) :(hairBot + 0.4),4.9,sway,hairCol,hairHi,hairDark,hs,isSwimming?(isMoving? -6.5 : -2.6) :(isMoving? -1.6 : -0.6));
}
} else if (pose==="side90") {
// SIDE PROFILE HAIR (90°): Flowing cap + forward forehead bangs + wind-swept side lock
ctx.beginPath();
ctx.arc(-0.4,headCY - 1.4,5.6,Math.PI*0.72,Math.PI*1.94);
ctx.lineTo(4.75,headCY - 1.2);
ctx.quadraticCurveTo(3.0,headCY - 2.3,1.8,headCY + 0.1);
ctx.quadraticCurveTo(0.4,headCY - 1.6,-0.9,headCY + 3.2);
ctx.quadraticCurveTo(-3.4,headCY + 4.0,-4.9,headCY + 1.6);
ctx.closePath();ctx.fill();
// Side lock sweeping past the ear
ctx.beginPath();
ctx.moveTo(-1.0,headCY - 1.4);
ctx.quadraticCurveTo(-2.6,headCY + 3.2,-2.2 + sway*0.2,headCY + 8.2);
ctx.quadraticCurveTo(-0.3,headCY + 4.2,0.4,headCY + 0.5);ctx.closePath();ctx.fill();
} else {
// FRONT (0°) & FRONT-45° BANGS & CHEEK LOCKS
const bShift=pose==="front45"?0.8 :0;
ctx.beginPath();
ctx.arc(0,headCY - 1.7,5.7,Math.PI*1.02,Math.PI*1.98);
ctx.lineTo(5.75,headCY + 1.1);
ctx.quadraticCurveTo(3.7 + bShift*0.4,headCY - 1.6,2.5 + bShift*0.5,headCY + 0.3);
ctx.quadraticCurveTo(1.3 + bShift*0.5,headCY - 2.1,0.3 + bShift*0.5,headCY + 0.6);
ctx.quadraticCurveTo(-1.2 + bShift*0.4,headCY - 2.2,-2.5 + bShift*0.3,headCY + 0.15);
ctx.quadraticCurveTo(-4.0,headCY - 1.7,-5.75,headCY + 1.1);
ctx.closePath();ctx.fill();

ctx.beginPath();
ctx.moveTo(-5.3,headCY - 1.4);
ctx.quadraticCurveTo(-6.7,headCY + 3.2,-5.2 + sway*0.16,headCY + 8.4);
ctx.quadraticCurveTo(-4.1,headCY + 4.2,-3.8,headCY + 0.7);ctx.closePath();
if (pose==="front") {
ctx.moveTo(5.3,headCY - 1.4);
ctx.quadraticCurveTo(6.7,headCY + 3.2,5.2 + sway*0.16,headCY + 8.4);
ctx.quadraticCurveTo(4.1,headCY + 4.2,3.8,headCY + 0.7);ctx.closePath();
} else {
ctx.moveTo(4.8,headCY - 1.6);
ctx.quadraticCurveTo(5.8,headCY + 2.4,4.7 + sway*0.12,headCY + 6.8);
ctx.quadraticCurveTo(4.1,headCY + 3.2,3.9,headCY + 0.4);ctx.closePath();
}
ctx.fill();
}

// Hair Topknot / Fairy Buns
ctx.fillStyle=hairGrad;
if (hs==="fairy_buns") {
if (isSide) {
ctx.beginPath();ctx.arc(-2.6,headCY - 5.9,2.45,0,Math.PI*2);ctx.fill();
} else {
ctx.beginPath();ctx.arc(-4.3,headCY - 6.0,2.4,0,Math.PI*2);ctx.arc(4.3,headCY - 6.0,2.4,0,Math.PI*2);ctx.fill();
}
ctx.strokeStyle="#ff85c2";ctx.lineWidth=0.9;ctx.stroke();
} else {
const bunX=pose==="side90"? -1.0 :(pose==="front45"? -0.4 :(pose==="back135"?0.4 :0));
ctx.beginPath();ctx.ellipse(bunX,headCY - 6.9,2.85,2.35,0,0,Math.PI*2);ctx.fill();
}

// Glossy Anime Hair Sheen Arc
ctx.strokeStyle="rgba(255,255,255,0.34)";ctx.lineWidth=1.02;ctx.lineCap="round";
ctx.beginPath();ctx.arc(pose==="side90"? -0.4 :0,headCY - 2.0,4.1,Math.PI*1.16,Math.PI*1.46);ctx.stroke();
ctx.beginPath();ctx.arc(pose==="side90"? -0.4 :0,headCY - 2.0,4.1,Math.PI*1.58,Math.PI*1.74);ctx.stroke();

// ============================================================================
// 10. BESPOKE CROWNS, HAIRPINS & WAR HELMS
// ============================================================================
_drawCrownOrHelm(ctx,hs,headCY - 6.0,crownCol,trimCol,sway,pose);
if (isFlying&&global.VanCoFlightVfx&&typeof global.VanCoFlightVfx.drawFlightFrontFX==="function") {
global.VanCoFlightVfx.drawFlightFrontFX(ctx,flyStyle,flyColor,pose,isMoving,shY,by,t);
}

ctx.restore(); // End mirrored character body space

// ============================================================================
// 11. SIGNATURE FOREGROUND FLOATING ARTIFACTS & MOTES (UNMIRRORED)
// ============================================================================
_drawForegroundArtifacts(ctx,feat,by,t);

ctx.restore();
}

function renderPortraitPreview(ctx,skinCfg,opts={}) {
if (!ctx) return;
const w=ctx.canvas.width;
const h=ctx.canvas.height;
const skin=skinCfg||{};
const facing=opts.facing||"down";
const isMoving=Boolean(opts.isMoving);
const isFlying=Boolean(opts.isFlying);
const isSwimming=Boolean(opts.isSwimming)&& !isFlying;
const flyStyle=opts.flyStyle||"wings";
const flyColor=opts.flyColor||"#7ef7c4";
const walkPhase=typeof opts.walkPhase==="number"?opts.walkPhase :0;
ctx.clearRect(0,0,w,h);

const bg=ctx.createRadialGradient(w/2,h*0.44,4,w/2,h/2,w*0.62);
bg.addColorStop(0,skin.auraColor||"rgba(226,191,117,0.34)");
bg.addColorStop(0.55,"rgba(18,24,36,0.82)");
bg.addColorStop(1,"rgba(5,7,12,0.98)");
ctx.fillStyle=bg;
ctx.fillRect(0,0,w,h);

ctx.fillStyle="rgba(255,255,255,0.04)";
ctx.beginPath();
ctx.moveTo(0,h);ctx.lineTo(w*0.24,h*0.68);ctx.lineTo(w*0.52,h*0.82);ctx.lineTo(w*0.78,h*0.64);ctx.lineTo(w,h);
ctx.closePath();ctx.fill();

ctx.save();
ctx.strokeStyle=skin.beltColor||"#d4af37";
ctx.globalAlpha=0.42;ctx.lineWidth=1.3;
ctx.beginPath();ctx.arc(w/2,h*0.50,w*0.41,0,Math.PI*2);ctx.stroke();
ctx.globalAlpha=0.25;
ctx.beginPath();ctx.arc(w/2,h*0.50,w*0.45,0,Math.PI*2);ctx.stroke();
ctx.restore();

const scale=w<=56?1.04 :1.72;
ctx.save();
ctx.translate(w/2,h/2 + (w<=56?5.5 :10));
ctx.scale(scale,scale);
drawCharacter(ctx,skin,{bobY:0,legOffset:0,armSwing:0,facing,isMoving,isFlying,isSwimming,flyStyle,flyColor,walkPhase});
ctx.restore();
}

const _CHAR_SPRITE_CACHE=new Map();
function clearCharSpriteCache() {
for (const c of _CHAR_SPRITE_CACHE.values()) {if (c) {c.width=0;c.height=0;}}
_CHAR_SPRITE_CACHE.clear();
}
function drawCharacterCached(ctx,skinCfg,state={}) {
const skin=skinCfg||{};
const st=global.vanCoSettings;
const cScale=(st&&typeof st.getSpriteCacheScale==="function")?st.getSpriteCacheScale() :2;
const lowEnd=(st&&typeof st.isLowEndMobile==="function")?st.isLowEndMobile() :false;
const facing=state.facing||"down";
const isFlying=Boolean(state.isFlying);
const isSwimming=Boolean(state.isSwimming)&& !isFlying;
const flyStyle=state.flyStyle||"cloud";
const isMoving=Boolean(state.isMoving||Math.abs(state.legOffset||0)>0.15);
const fMod=lowEnd?2 :4;
const frame=(isMoving||isFlying||isSwimming)?(Math.floor(performance.now()*(lowEnd?0.007 :0.010)) % fMod) :0;
const modeKey=isFlying?flyStyle :(isSwimming?(isMoving?"swm" :"swi") :"g");
const key=`${cScale}_${skin.id||skin.robeColor||"c"}_${skin.hairStyle||"h"}_${facing}_${modeKey}_${frame}`;
let spr=_CHAR_SPRITE_CACHE.get(key);
if (!spr) {
spr=document.createElement("canvas");
spr.width=72*cScale;
spr.height=84*cScale;
const sctx=spr.getContext("2d");
if (cScale!==1) sctx.scale(cScale,cScale);
sctx.translate(36,48);
drawCharacter(sctx,skin,{
facing,
isMoving,
isFlying,
isSwimming,
waterColor:state.waterColor,
waterFoam:state.waterFoam,
flyStyle,
flyColor:state.flyColor||"#7ef7f0",
walkPhase:frame*(Math.PI*(lowEnd?1.0 :0.5))
});
const cap=(st&&typeof st.getSpriteCacheCap==="function")?st.getSpriteCacheCap(160) :160;
while (_CHAR_SPRITE_CACHE.size>=cap) {
const oldK=_CHAR_SPRITE_CACHE.keys().next().value;
const oldC=_CHAR_SPRITE_CACHE.get(oldK);
if (oldC) {oldC.width=0;oldC.height=0;}
_CHAR_SPRITE_CACHE.delete(oldK);
}
_CHAR_SPRITE_CACHE.set(key,spr);
} else {
_CHAR_SPRITE_CACHE.delete(key);
_CHAR_SPRITE_CACHE.set(key,spr);
}
ctx.drawImage(spr,-36,-48,72,84);
}
Object.assign(global.CharacterArtRenderer,{
drawCharacter,
drawCharacterCached,
clearCache:clearCharSpriteCache,
renderPortraitPreview
});
})(window);
