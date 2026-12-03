(function (global) {
"use strict";
const MapManager=global.MapManager;
const {TILE_SIZE,GRID_COLS,GRID_ROWS,WORLD_WIDTH,WORLD_HEIGHT,ARENA_RADIUS,TILE_TYPES,STAGE_THEMES,BIOME_FLORA_PACKS,WORLD_REGIONS,TRADITIONAL_HOURS,WEATHER_TYPES}=MapManager._INTERNAL;
Object.assign(MapManager.prototype,{
isWalkable(x,y,radius=12,jumpZ=0) {
if (
x - radius<TILE_SIZE*3||
y - radius<TILE_SIZE*3||
x + radius>this.worldWidth - TILE_SIZE*3||
y + radius>this.worldHeight - TILE_SIZE*3
) {
return false;
}
const col=Math.floor(x / TILE_SIZE);
const row=Math.floor(y / TILE_SIZE);
if (row<0||row>=this.rows||col<0||col>=this.cols) return false;
if (this.grid[row][col]===TILE_TYPES.CLIFF_BORDER) {
const isWorldEdge=(row<=2||row>=this.rows - 3||col<=2||col>=this.cols - 3);
if (!isWorldEdge&&jumpZ>=2) {
return true;
}
return false;
}
// 2.5D Interactive Rock Collision: chỉ cần nhảy lên (jumpZ >= 2) hoặc lướt/bay là vượt qua mượt mà!
const _detWalk=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :2;
if (_detWalk>=1&&jumpZ<2&&radius>=10&&this._dynamicPropsByChunk&&this._dynamicPropsByChunk.size>0) {
const chunkPx=this._chunkSizeTiles*TILE_SIZE;
const rcx=Math.floor(x / chunkPx);
const rcy=Math.floor(y / chunkPx);
const dProps=this._dynamicPropsByChunk.get(`${rcx}_${rcy}`);
if (dProps) {
for (let i=0;i<dProps.length;i++) {
const pr=dProps[i];
if (pr.isRock&& !pr.broken&&Math.hypot(x - pr.x,y - pr.y)<(pr.radius + radius - 9)) {
return false;
}
}
}
}
return true;
},
damageRocksInRadius(x,y,radius,damage,player=null,combatSystem=null) {
if (!this._dynamicPropsByChunk||this._dynamicPropsByChunk.size===0) return 0;
const chunkPx=this._chunkSizeTiles*TILE_SIZE;
const c0x=Math.floor((x - radius - 24)/chunkPx);
const c1x=Math.floor((x + radius + 24)/chunkPx);
const c0y=Math.floor((y - radius - 24)/chunkPx);
const c1y=Math.floor((y + radius + 24)/chunkPx);
let brokenCount=0;
for (let cy=c0y;cy<=c1y;cy++) {
for (let cx=c0x;cx<=c1x;cx++) {
const dProps=this._dynamicPropsByChunk.get(`${cx}_${cy}`);
if (!dProps) continue;
for (let i=0;i<dProps.length;i++) {
const pr=dProps[i];
if (!pr.isRock||pr.broken) continue;
if (Math.hypot(pr.x - x,pr.y - y)<=radius + pr.radius) {
pr.hp -=Math.max(25,damage*0.35);
pr.cracked=true;pr.hitFlash=0.14;
if (this.rockDebris.length<40) {
for (let k=0;k<4;k++) {
const a=Math.random()*Math.PI*2;const s=50 + Math.random()*110;
this.rockDebris.push({x:pr.x,y:pr.y - 8,vx:Math.cos(a)*s,vy:Math.sin(a)*s - 35,sz:3 + Math.random()*3,col:"#838c88",life:0.5,maxLife:0.5});
}
}
if (pr.hp<=0) {
pr.broken=true;brokenCount +=1;
if (player) {
const bonus=3 + Math.floor(Math.random()*6);
player.primevalStones +=bonus;
if (combatSystem) combatSystem.spawnFloatingText(pr.x,pr.y - 22,`🪨 Vỡ Đá +${bonus}💎`,"#e2bf75");
}
}
}
}
}
}
return brokenCount;
},
getRegionAt(x,y) {
for (const reg of WORLD_REGIONS) {
if (x>=reg.x&&x<=reg.x + reg.width&&y>=reg.y&&y<=reg.y + reg.height) {
return reg;
}
}
return {
id:"stage_arena",
name:this.activeTheme?this.activeTheme.name :"Bí Cảnh Lịch Luyện",
category:"Chiến Trường",
dangerRank:1,
heavenQi:120,
earthQi:120
};
},
getEnvironmentQiAt(x,y) {
const reg=this.getRegionAt(x,y);
return {
regionName:reg.name,
heaven:reg.heavenQi||120,
earth:reg.earthQi||120
};
},
getNearestInteractableNode(x,y,maxDist=56) {
let best=null;
let bestDist=maxDist;
for (const node of this.resourceNodes) {
if (node.charges<=0) continue;
const d=Math.hypot(node.x - x,node.y - y);
if (d<=bestDist) {
bestDist=d;
best=node;
}
}
return best;
},
harvestNode(nodeId,player,guSystem) {
const node=this.resourceNodes.find(n=>n.id===nodeId);
if (!node||node.charges<=0) {
return {success:false,message:"Điểm tài nguyên này đã khai thác hết, đang hấp thu linh khí tái sinh."};
}
if (node.isWildGu) {
node.charges -=1;
if (node.charges<=0) node.respawnTimer=node.respawnTime;
if (guSystem&&typeof guSystem.attemptCaptureWildGu==="function") {
const res=guSystem.attemptCaptureWildGu(player,node.dangerRank||1);
res.floatingText="🪲 Bắt Cổ Hoang Dã!";
return res;
}
return {success:true,floatingText:"🪲 Bắt Cổ Hoang Dã!",message:"Đã bắt được một Cổ Trùng Hoang Dã!"};
}
if (node.isRelicChest) {
node.charges -=1;
if (node.charges<=0) node.respawnTimer=node.respawnTime;
const playerRank=(player&&player.aperture)?player.aperture.rank :1;
const relicByRank={
1:"bronze_relic_gu",
2:"red_iron_relic_gu",
3:"white_silver_relic_gu",
4:"yellow_gold_relic_gu",
5:"purple_crystal_relic_gu"
};
if (Math.random()<=0.05) {
const chosenRelicId=relicByRank[Math.min(5,Math.max(1,playerRank))]||"white_silver_relic_gu";
if (player&&typeof player.addItem==="function") player.addItem(chosenRelicId,1);
const rMeta=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE[chosenRelicId])||{name:"Xá Lợi Cổ",icon:"⚪"};
return {
success:true,
itemId:chosenRelicId,
amount:1,
floatingText:`${rMeta.icon} CỰC HIẾM +1 ${rMeta.name}!`,
message:`⚱️ Cơ duyên nghịch thiên (5%)! Khai quật [${node.name}] nhận được 1x 【${rMeta.name}】!`
};
} else {
const stones=2 + Math.floor(Math.random()*4);
const gotRecipe=Math.random()<=0.06;
if (player&&typeof player.addItem==="function") {
player.addItem("primeval_stone",stones);
if (gotRecipe) player.addItem("remnant_recipe",1);
}
return {
success:true,
itemId:gotRecipe?"remnant_recipe" :"primeval_stone",
amount:stones,
floatingText:gotRecipe?`📜 +1 Tàn Phương & +${stones}💎` :`💎 +${stones} Nguyên Thạch`,
message:`⚱️ Khai quật [${node.name}] thu được 💎 ${stones} Nguyên Thạch${gotRecipe?" và 1x [Cổ Phương Tàn Quyển]" :""}.`
};
}
}
if (node.isHumanQiNode) {
const _qRk=Math.max(1,Math.min(9,node.dangerRank||1));
const qiGain=({1:2,2:4,3:8,4:15,5:30,6:65,7:140,8:320,9:750}[_qRk]||2);
node.charges -=1;
if (node.charges<=0) node.respawnTimer=node.respawnTime;
if (player&&player.aperture) {
player.aperture.humanQi +=qiGain;
}
const gotSoul=Math.random()<=0.08;
if (gotSoul&&player&&typeof player.addItem==="function") {
player.addItem("soul_crystal",1);
}
return {
success:true,
amount:qiGain,
floatingText:`☯️ +${qiGain} Nhân Khí${gotSoul?" & +1🔮" :""}`,
message:`☯️ Hấp thu tinh hoa từ [${node.name}] nhận +${qiGain} Nhân Khí${gotSoul?" và 1x [Đãng Hồn Thạch Đan]" :""}!`
};
}
if (node.isImmortalVein) {
node.charges -=1;
if (node.charges<=0) node.respawnTimer=node.respawnTime;
const isSupreme=node.veinTier>=2;
const roll=Math.random();
const _vRk=Math.max(6,Math.min(9,node.dangerRank||6));
const hitChance=isSupreme?0.80 :0.55;
if (roll<=hitChance) {
const _immMin=isSupreme?({6:2,7:4,8:6,9:10}[_vRk]||2) :({6:1,7:2,8:3,9:5}[_vRk]||1);
const _immMax=isSupreme?({6:4,7:7,8:11,9:18}[_vRk]||4) :({6:3,7:5,8:7,9:12}[_vRk]||3);
const qty=_immMin + Math.floor(Math.random()*(_immMax - _immMin + 1));
if (player&&typeof player.addItem==="function") player.addItem("immortal_stone",qty);
return {
success:true,
itemId:"immortal_stone",
amount:qty,
floatingText:`🌟 +${qty} Tiên Thạch`,
message:`🌟 Khai thác [${node.name}] tách được ${qty} viên [Tiên Nguyên Thạch]!`
};
} else {
const _vBase=({6:800,7:2400,8:7200,9:22000}[_vRk]||800)*(isSupreme?1.8 :1.0);
const fallbackStones=Math.round(_vBase*(0.8 + Math.random()*0.6));
if (player&&typeof player.addItem==="function") player.addItem("primeval_stone",fallbackStones);
return {
success:true,
itemId:"primeval_stone",
amount:fallbackStones,
floatingText:`💎 +${fallbackStones} Nguyên Thạch`,
message:`💎 Mạch Tiên Thạch chỉ kết tinh được phần rìa: thu được ${fallbackStones} Nguyên Thạch.`
};
}
}
const amount=Math.floor(node.minYield + Math.random()*(node.maxYield - node.minYield + 1));
node.charges -=1;
if (node.charges<=0) {
node.respawnTimer=node.respawnTime;
}
if (player&&typeof player.addItem==="function") {
player.addItem(node.itemId,amount);
}
const itemMeta=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE[node.itemId])||{name:node.name,icon:node.icon||"📦"};
return {
success:true,
itemId:node.itemId,
amount:amount,
floatingText:`${itemMeta.icon||node.icon} +${amount} ${itemMeta.name}`,
message:`Thu thập thành công ${amount}x [${itemMeta.name}] từ ${node.name}!`
};
},
getCurrentHourInfo() {
const idx=Math.floor((this.worldTime.hourFloat / 24)*12) % 12;
return TRADITIONAL_HOURS[idx];
},
getCurrentWeather() {
return WEATHER_TYPES[this.worldTime.weatherIndex]||WEATHER_TYPES[0];
},
getWorldClockText() {
const hInfo=this.getCurrentHourInfo();
return `Năm ${this.worldTime.year} - Ngày ${this.worldTime.day} - ${hInfo.name}`;
},
clearChunkCache() {
if (!this._chunkCache) return;
for (const cv of this._chunkCache.values()) {if (cv) {cv.width=0;cv.height=0;}}
this._chunkCache.clear();
},
_getOrBuildTerrainChunk(cxIdx,cyIdx,allowBuild=true,maxCacheSize=160) {
const key=`${cxIdx}_${cyIdx}`;
const cached=this._chunkCache.get(key);
if (cached) {
// True LRU touch: keep recently visible chunks from ever being evicted!
this._chunkCache.delete(key);
this._chunkCache.set(key,cached);
return cached;
}
if (!allowBuild) return null;
const chunkTiles=this._chunkSizeTiles;
const chunkPx=chunkTiles*TILE_SIZE;
const cScale=(global.vanCoSettings&&typeof global.vanCoSettings.getChunkScale==="function")
?global.vanCoSettings.getChunkScale()
:2;
const off=document.createElement("canvas");
off.width=Math.round(chunkPx*cScale);
off.height=Math.round(chunkPx*cScale);
// Opaque HiDPI offscreen canvas skips alpha blending while keeping crisp Retina detail!
const octx=off.getContext("2d",{alpha:false})||off.getContext("2d");
if (cScale!==1) octx.scale(cScale,cScale);
const startCol=cxIdx*chunkTiles;
const startRow=cyIdx*chunkTiles;
if (global.MapArtRenderer&&typeof global.MapArtRenderer.renderTerrainChunk==="function") {
global.MapArtRenderer.renderTerrainChunk(octx,this,cxIdx,cyIdx,TILE_TYPES);
} else {
const th=this.activeTheme||STAGE_THEMES.stage_1;
octx.fillStyle=th.cPrimary;
octx.fillRect(0,0,chunkPx,chunkPx);
}
const _detR=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :2;
const decs=_detR>=1?this._decorByChunk.get(key) :null;
if (decs&&decs.length) {
if (!decs._sorted) {
decs.sort((a,b)=>a.y - b.y);
decs._sorted=true;
}
const ox=startCol*TILE_SIZE;
const oy=startRow*TILE_SIZE;
for (let i=0;i<decs.length;i++) {
const dec=decs[i];
this._renderDecorationProp(octx,dec.x - ox,dec.y - oy,dec.type,0);
}
}
const cap=Math.max(24,maxCacheSize||160);
while (this._chunkCache.size>=cap) {
const oldestKey=this._chunkCache.keys().next().value;
const oldCv=this._chunkCache.get(oldestKey);
if (oldCv) {oldCv.width=0;oldCv.height=0;}
this._chunkCache.delete(oldestKey);
}
this._chunkCache.set(key,off);
return off;
},
renderWorld(ctx) {
if (!ctx) return;
const activeStage=global.vanCoTienDoGame&&global.vanCoTienDoGame.activeStage;
if (activeStage&& !activeStage.isTrainingMap&&activeStage.id!==this.currentStageId) {
this.applyStageTheme(activeStage);
}
const camX=Math.floor(this.camera.x);
const camY=Math.floor(this.camera.y);
const chunkPx=this._chunkSizeTiles*TILE_SIZE;
const maxChunkX=Math.floor((this.cols - 1) / this._chunkSizeTiles);
const maxChunkY=Math.floor((this.rows - 1) / this._chunkSizeTiles);
const cStartX=Math.max(0,Math.floor(camX / chunkPx));
const cEndX=Math.min(maxChunkX,Math.floor((camX + this.camera.width) / chunkPx));
const cStartY=Math.max(0,Math.floor(camY / chunkPx));
const cEndY=Math.min(maxChunkY,Math.floor((camY + this.camera.height) / chunkPx));
const isMob=document.body&&document.body.classList.contains("mobile-ui");
const visibleCount=(cEndX - cStartX + 1)*(cEndY - cStartY + 1);
// Dynamic LRU cache capacity GUARANTEES visible chunks NEVER evict each other at ANY zoom!
const _stM=global.vanCoSettings;
const _lowM=Boolean(_stM&&typeof _stM.isLowEndMobile==="function"&&_stM.isLowEndMobile());
const dynamicCap=_lowM
?Math.min(52,Math.max(visibleCount + 14,28))
:Math.min(272,Math.max(visibleCount + 40,isMob?80 :220));
const wideZoom=(this.camera.zoom||1.0)<0.45;
const maxNewBuildsPerFrame=_lowM
?(this._chunkCache.size===0?2 :1)
:((this._chunkCache.size===0)?(isMob?4 :8) :(wideZoom?(isMob?3 :6) :(isMob?2 :4)));
const centerCX=(camX + this.camera.width*0.5) / chunkPx;
const centerCY=(camY + this.camera.height*0.5) / chunkPx;
const th=this.activeTheme||STAGE_THEMES.stage_1;
const missingList=[];

for (let cy=cStartY;cy<=cEndY;cy++) {
const drawY=cy*chunkPx - camY;
for (let cx=cStartX;cx<=cEndX;cx++) {
const chunkCanvas=this._getOrBuildTerrainChunk(cx,cy,false,dynamicCap);
if (chunkCanvas) {
ctx.drawImage(chunkCanvas,cx*chunkPx - camX,drawY,chunkPx + 0.6,chunkPx + 0.6);
} else {
missingList.push({cx,cy,drawX:cx*chunkPx - camX,drawY,d2:(cx + 0.5 - centerCX)*(cx + 0.5 - centerCX) + (cy + 0.5 - centerCY)*(cy + 0.5 - centerCY)});
}
}
}
if (missingList.length>0) {
if (missingList.length>maxNewBuildsPerFrame) {
missingList.sort((a,b)=>a.d2 - b.d2);
}
for (let i=0;i<missingList.length;i++) {
const m=missingList[i];
if (i<maxNewBuildsPerFrame) {
const built=this._getOrBuildTerrainChunk(m.cx,m.cy,true,dynamicCap);
if (built) ctx.drawImage(built,m.drawX,m.drawY,chunkPx + 0.6,chunkPx + 0.6);
} else {
// Instant biome base fill for 1–3 frames until progressive baker finishes this chunk
ctx.fillStyle=th.cPrimary||"#102118";
ctx.fillRect(m.drawX,m.drawY,chunkPx,chunkPx);
}
}
}

const t=performance.now()*0.004;
if (global.MapArtRenderer&&typeof global.MapArtRenderer.renderLiveWater==="function") {
global.MapArtRenderer.renderLiveWater(ctx,this,camX,camY,t,cStartX,cEndX,cStartY,cEndY);
}
const _detW=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :2;
if (_detW>=1&&global.MapArtRenderer&&typeof global.MapArtRenderer.renderStageLandmarks==="function") {
global.MapArtRenderer.renderStageLandmarks(ctx,this,camX,camY,t);
}
for (let i=0;i<this.resourceNodes.length;i++) {
const node=this.resourceNodes[i];
if (node.charges<=0) continue;
const nx=node.x - camX;
const ny=node.y - camY;
if (nx< -50||ny< -50||nx>this.camera.width + 50||ny>this.camera.height + 50) continue;
if (global.MapArtRenderer&&typeof global.MapArtRenderer.renderResourceNode==="function") {
global.MapArtRenderer.renderResourceNode(ctx,nx,ny,node,t);
}
}
},
renderDynamicPropsForeground(ctx,player) {
const _detF=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :2;
if (_detF===0) return;
if (!ctx|| !this._dynamicPropsByChunk||this._dynamicPropsByChunk.size===0) return;
if (!global.MapArtRenderer||typeof global.MapArtRenderer.drawDynamicProp!=="function") return;
const camX=Math.floor(this.camera.x);
const camY=Math.floor(this.camera.y);
const viewW=this.camera.width;
const viewH=this.camera.height;
const chunkPx=this._chunkSizeTiles*TILE_SIZE;
const maxChunkX=Math.floor((this.cols - 1) / this._chunkSizeTiles);
const maxChunkY=Math.floor((this.rows - 1) / this._chunkSizeTiles);
const cStartX=Math.max(0,Math.floor(camX / chunkPx));
const cEndX=Math.min(maxChunkX,Math.floor((camX + viewW) / chunkPx));
const cStartY=Math.max(0,Math.floor(camY / chunkPx));
const cEndY=Math.min(maxChunkY,Math.floor((camY + viewH) / chunkPx));
const t=performance.now()*0.004;
const curZoom=(this.camera&&this.camera.zoom)?this.camera.zoom :1.0;
const fastStaticLod=(curZoom<0.45);
const stride=(_detF===1||curZoom<0.32)?2 :1;
const drawFast=global.MapArtRenderer.drawCachedProp;

for (let cy=cStartY;cy<=cEndY;cy++) {
for (let cx=cStartX;cx<=cEndX;cx++) {
const list=this._dynamicPropsByChunk.get(`${cx}_${cy}`);
if (!list||list.length===0) continue;
if (!list._sorted) {list.sort((a,b)=>a.y - b.y);list._sorted=true;}
for (let i=0;i<list.length;i+=stride) {
const dec=list[i];
if (dec.broken) continue;
const sx=dec.x - camX;const sy=dec.y - camY;
if (sx< -64||sy< -74||sx>viewW + 64||sy>viewH + 64) continue;
if (fastStaticLod&&drawFast&& !dec.cracked) {
drawFast(ctx,sx,sy,dec.type);
} else {
global.MapArtRenderer.drawDynamicProp(ctx,dec,camX,camY,t,player,curZoom);
}
}
}
}
// Draw falling leaves & shattered stone debris!
if (_detF>=2&&this.fallingLeaves&&this.fallingLeaves.length>0) {
ctx.save();
for (let i=0;i<this.fallingLeaves.length;i++) {
const lf=this.fallingLeaves[i];
const lx=lf.x - camX;const ly=lf.y - camY;
if (lx< -20||ly< -20||lx>viewW + 20||ly>viewH + 20) continue;
ctx.globalAlpha=Math.max(0,lf.life / lf.maxLife);
ctx.fillStyle=lf.col;
ctx.beginPath();ctx.ellipse(lx,ly,3.5,2,t*4 + i,0,Math.PI*2);ctx.fill();
}
ctx.restore();
}
if (_detF>=2&&this.rockDebris&&this.rockDebris.length>0) {
ctx.save();
for (let i=0;i<this.rockDebris.length;i++) {
const rd=this.rockDebris[i];
const rx=rd.x - camX;const ry=rd.y - camY;
if (rx< -20||ry< -20||rx>viewW + 20||ry>viewH + 20) continue;
ctx.globalAlpha=Math.max(0,rd.life / rd.maxLife);
ctx.fillStyle=rd.col;
ctx.fillRect(rx,ry,rd.sz,rd.sz);
}
ctx.restore();
}
},
_renderDecorationProp(ctx,dx,dy,type,t) {
if (global.MapArtRenderer&&typeof global.MapArtRenderer.renderProp==="function") {
global.MapArtRenderer.renderProp(ctx,dx,dy,type,t);
}
},
renderLightingAndWeather(ctx,player) {
if (!ctx) return;
// Runs in 1:1 SCREEN SPACE (outside ctx.scale(zoom,zoom)) so zoom-out has ZERO extra fillrate!
const w=this.camera.screenWidth||ctx.canvas.width||1280;
const h=this.camera.screenHeight||ctx.canvas.height||720;
const hourInfo=this.getCurrentHourInfo();
const weather=this.getCurrentWeather();
const _detLW=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :2;
const _fxLW=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :2;
if (_detLW===0||_fxLW===0) return;
const _weatherOn=global.vanCoSettings?global.vanCoSettings.get("weatherEffects") :true;
const _vigOn=global.vanCoSettings?global.vanCoSettings.get("vignetteEnabled") :true;
const _gQual=global.vanCoSettings?global.vanCoSettings.get("graphicsQuality") :"medium";
if (_weatherOn&&(weather.id==="spirit_rain"||weather.id==="thunder_storm"||weather.id==="gale")) {
ctx.save();
ctx.strokeStyle=weather.id==="gale"
?"rgba(180, 235, 210, 0.28)"
:"rgba(120, 195, 255, 0.35)";
ctx.lineWidth=1.2;
const isMob=document.body&&document.body.classList.contains("mobile-ui");
const _qScale=_gQual==="low"?0.3 :(_gQual==="medium"?0.65 :(_gQual==="ultra"?1.45 :1.0));
const pLimit=Math.max(12,Math.round((isMob?Math.min(36,this.weatherParticles.length) :this.weatherParticles.length)*_qScale));
const isGale=weather.id==="gale";
ctx.beginPath();
for (let i=0;i<pLimit;i++) {
const p=this.weatherParticles[i];
p.x +=isGale? -7 :p.speedX;
p.y +=isGale?2 :p.speedY;
if (p.y>h) p.y=0;
if (p.x<0) p.x=w;
else if (p.x>w) p.x=p.x % Math.max(1,w);
ctx.moveTo(p.x,p.y);
ctx.lineTo(p.x + (isGale? -14 :-3),p.y + p.len);
}
ctx.stroke();
ctx.restore();
}
if (_weatherOn&&weather.tint!=="rgba(0, 0, 0, 0)") {
ctx.fillStyle=weather.tint;
ctx.fillRect(0,0,w,h);
}
const darknessAlpha=Number((1.0 - hourInfo.lightLevel).toFixed(2));
if (_vigOn&&darknessAlpha>0.05&&player) {
// Fixed ultra-fast 256x144 vignette texture — NEVER rebuilds on zoom & 100x lighter fillrate!
const vw=256;
const vh=144;
const alphaKey=Math.min(0.46,darknessAlpha).toFixed(2);
if (this._vignetteKey!==alphaKey) {
this._vignetteKey=alphaKey;
if (!this._vignetteCanvas) {
this._vignetteCanvas=document.createElement("canvas");
this._vignetteCanvas.width=vw;
this._vignetteCanvas.height=vh;
}
const vctx=this._vignetteCanvas.getContext("2d");
const vGrad=vctx.createRadialGradient(vw / 2,vh / 2,vh*0.30,vw / 2,vh / 2,vw*0.58);
vGrad.addColorStop(0,"rgba(4, 6, 12, 0)");
vGrad.addColorStop(1,`rgba(4, 6, 14, ${alphaKey})`);
vctx.clearRect(0,0,vw,vh);
vctx.fillStyle=vGrad;
vctx.fillRect(0,0,vw,vh);
}
if (this._vignetteCanvas) {
ctx.drawImage(this._vignetteCanvas,0,0,w,h);
}
}
// Ultra Cinematic Atmosphere (Rank 4): Volumetric sun/moon shafts + drifting ambient spirit motes + soft player aura light!
if (_detLW>=4&&_fxLW>=4) {
const nowT=performance.now()*0.001;
const isNight=darknessAlpha>=0.28;
const thA=this.activeTheme||{cSpirit:"#7ef7c4"};
ctx.save();
ctx.globalCompositeOperation="lighter";
// 1. Subtle diagonal volumetric sun/moon shafts across top-left sky
if (_weatherOn) {
for (let rIdx=0;rIdx<3;rIdx++) {
const rx=w*(0.14 + rIdx*0.30) + Math.sin(nowT*0.25 + rIdx*1.7)*38;
const rw=w*0.11;
const gRay=ctx.createLinearGradient(rx,0,rx + w*0.16,h*0.72);
const rayCol=isNight?"140, 210, 255" :"255, 232, 168";
gRay.addColorStop(0,`rgba(${rayCol}, ${isNight?"0.055" :"0.068"})`);
gRay.addColorStop(0.55,`rgba(${rayCol}, 0.022)`);
gRay.addColorStop(1,`rgba(${rayCol}, 0)`);
ctx.fillStyle=gRay;
ctx.beginPath();
ctx.moveTo(rx,0);
ctx.lineTo(rx + rw,0);
ctx.lineTo(rx + rw + w*0.18,h*0.78);
ctx.lineTo(rx + w*0.14,h*0.78);
ctx.closePath();
ctx.fill();
}
}
// 2. Ambient drifting spirit fireflies / qi motes
const moteCol=isNight?"#7ef7f0" :(thA.cSpirit||"#ffeaa7");
ctx.fillStyle=moteCol;
for (let m=0;m<24;m++) {
const seedM=m*1.6180339;
const mx=((seedM*317.3 + nowT*(12 + (m % 5)*4) + Math.sin(nowT*0.8 + m)*26) % w + w) % w;
const my=((seedM*541.7 - nowT*(8 + (m % 4)*3)) % h + h) % h;
const pulseM=0.35 + 0.65*(0.5 + 0.5*Math.sin(nowT*2.6 + m*1.9));
const rM=1.3 + (m % 3)*0.85;
ctx.globalAlpha=pulseM*(isNight?0.48 :0.32);
ctx.beginPath();
ctx.arc(mx,my,rM*2.4,0,Math.PI*2);
ctx.fill();
ctx.globalAlpha=pulseM*(isNight?0.85 :0.62);
ctx.beginPath();
ctx.arc(mx,my,rM*0.85,0,Math.PI*2);
ctx.fill();
}
// 3. Soft ambient lantern halo around player during twilight/night
if (isNight&&player) {
const pGrad=ctx.createRadialGradient(w*0.5,h*0.5,8,w*0.5,h*0.5,Math.min(w,h)*0.24);
pGrad.addColorStop(0,"rgba(126, 247, 240, 0.11)");
pGrad.addColorStop(0.55,"rgba(255, 215, 130, 0.045)");
pGrad.addColorStop(1,"rgba(0, 0, 0, 0)");
ctx.globalAlpha=1;
ctx.fillStyle=pGrad;
ctx.beginPath();
ctx.arc(w*0.5,h*0.5,Math.min(w,h)*0.24,0,Math.PI*2);
ctx.fill();
}
ctx.restore();
}
},
_getMinimapTerrainCanvas(mw,mh) {
if (this._minimapTerrainCanvas&&this._minimapTerrainCanvas.width===mw&&this._minimapTerrainCanvas.height===mh) {
return this._minimapTerrainCanvas;
}
const cv=document.createElement("canvas");
cv.width=mw;cv.height=mh;
const mctx=cv.getContext("2d");
const th=this.activeTheme||STAGE_THEMES.stage_1;
mctx.fillStyle=th.cPrimary||"#070a0f";
mctx.fillRect(0,0,mw,mh);
if (Array.isArray(this.grid)&&this.grid.length>0) {
const stepR=Math.max(1,Math.floor(this.rows / 70));
const stepC=Math.max(1,Math.floor(this.cols / 70));
const cellW=(mw / this.cols)*stepC + 0.6;
const cellH=(mh / this.rows)*stepR + 0.6;
for (let r=0;r<this.rows;r +=stepR) {
const row=this.grid[r];
if (!row) continue;
for (let c=0;c<this.cols;c +=stepC) {
const t=row[c];
if (t===TILE_TYPES.HAZARD_SHALLOW) mctx.fillStyle=th.cShallow||"#1a5670";
else if (t===TILE_TYPES.ANCIENT_PATH) mctx.fillStyle=th.cPath||"#3a3a3a";
else if (t===TILE_TYPES.SPIRIT_FLOOR) mctx.fillStyle=th.cSpirit||"#2a4d3a";
else if (t===TILE_TYPES.CLIFF_BORDER) mctx.fillStyle=th.cWall||"#262b30";
else continue;
mctx.fillRect((c / this.cols)*mw,(r / this.rows)*mh,cellW,cellH);
}
}
}
mctx.strokeStyle="rgba(212, 175, 55, 0.55)";
mctx.lineWidth=1.5;
mctx.strokeRect(1,1,mw - 2,mh - 2);
this._minimapTerrainCanvas=cv;
return cv;
},
renderMinimap(ctx,player,enemies=[],npcs=[],stageManager=null,eventManager=null) {
if (!ctx|| !player) return;
const mw=ctx.canvas.width;
const mh=ctx.canvas.height;
const originX=0;
const originY=0;
const scale=mw / Math.max(1,this.worldWidth);
const bgCv=this._getMinimapTerrainCanvas(mw,mh);
if (bgCv) ctx.drawImage(bgCv,0,0,mw,mh);
// Draw subtle camera viewport rectangle on the full-world minimap!
if (this.camera) {
ctx.strokeStyle="rgba(255, 255, 255, 0.32)";
ctx.lineWidth=1;
ctx.strokeRect(this.camera.x*scale,this.camera.y*scale,this.camera.width*scale,this.camera.height*scale);
}
for (const node of this.resourceNodes) {
if (node.charges<=0) continue;
const nx=(node.x - originX)*scale;
const ny=(node.y - originY)*scale;
ctx.fillStyle=node.isWildGu?"#ffd700" :"#5cc995";
ctx.fillRect(nx - 1.5,ny - 1.5,3,3);
}
if (stageManager) {
if (stageManager.defenseCore) {
const cxm=(stageManager.defenseCore.x - originX)*scale;
const cym=(stageManager.defenseCore.y - originY)*scale;
ctx.fillStyle="#4ce6ff";
ctx.fillRect(cxm - 3,cym - 3,6,6);
}
for (const prop of (stageManager.props||[])) {
const pxm=(prop.x - originX)*scale;
const pym=(prop.y - originY)*scale;
ctx.fillStyle=prop.activated?"#5cc995" :"#ffd700";
ctx.beginPath();
ctx.arc(pxm,pym,3,0,Math.PI*2);
ctx.fill();
}
}
if (eventManager&&eventManager.activeBattleEvent) {
const ev=eventManager.activeBattleEvent;
const exm=(ev.x - originX)*scale;
const eym=(ev.y - originY)*scale;
ctx.fillStyle="#ff85d5";
ctx.beginPath();
ctx.arc(exm,eym,3.5,0,Math.PI*2);
ctx.fill();
}
for (const npc of npcs) {
if (npc.isDead) continue;
const nx=(npc.x - originX)*scale;
const ny=(npc.y - originY)*scale;
ctx.fillStyle=npc.isHostile?"#ff6b6b" :"#5aa9e6";
ctx.beginPath();
ctx.arc(nx,ny,3.0,0,Math.PI*2);
ctx.fill();
}
for (const en of enemies) {
if (en.isDead) continue;
const ex=(en.x - originX)*scale;
const ey=(en.y - originY)*scale;
if (en.isBountyTarget) {
ctx.fillStyle="#d966ff";
ctx.beginPath();ctx.arc(ex,ey,4.5,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1;ctx.stroke();
} else if (en.isAmbushEnforcer) {
ctx.fillStyle="#ff3b30";
ctx.beginPath();ctx.arc(ex,ey,en.isAmbushLeader?4.2 :3.0,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffd700";ctx.lineWidth=1;ctx.stroke();
} else if (en.isBoss) {
ctx.fillStyle=en.isVenerable?"#00ffff" :"#ffd700";
ctx.fillRect(ex - 3.5,ey - 3.5,7,7);
} else if (en.isElite) {
ctx.fillStyle="#c278ff";
ctx.fillRect(ex - 2.2,ey - 2.2,4.4,4.4);
} else {
ctx.fillStyle="#ff4d4d";
ctx.fillRect(ex - 1.8,ey - 1.8,3.6,3.6);
}
}
const armyRef=global.vanCoTienDoGame&&global.vanCoTienDoGame.beastArmy;
if (armyRef&&Array.isArray(armyRef.activeUnits)) {
ctx.fillStyle="#38e8a8";
for (const u of armyRef.activeUnits) {
if (u.isDead) continue;
const ux=(u.x - originX)*scale;
const uy=(u.y - originY)*scale;
ctx.beginPath();ctx.arc(ux,uy,2.6,0,Math.PI*2);ctx.fill();
}
}
const px=(player.x - originX)*scale;
const py=(player.y - originY)*scale;
ctx.fillStyle="#ffffff";
ctx.beginPath();
ctx.arc(px,py,3.5,0,Math.PI*2);
ctx.fill();
},
renderFullWorldMap(ctx,player) {
if (!ctx) return;
const w=ctx.canvas.width;
const h=ctx.canvas.height;
ctx.fillStyle="#080b10";
ctx.fillRect(0,0,w,h);
},
toSaveData() {
return {
worldTime:this.worldTime,
currentStageId:this.currentStageId,
cameraZoom:this.camera.zoom
};
},
fromSaveData(data) {
if (!data) return;
if (data.worldTime) {
this.worldTime={...this.worldTime,...data.worldTime};
}
if (typeof data.cameraZoom==="number") {
this.setZoom(data.cameraZoom);
}
}
});
MapManager.WORLD_REGIONS=WORLD_REGIONS;
MapManager.WEATHER_TYPES=WEATHER_TYPES;
MapManager.STAGE_THEMES=STAGE_THEMES;
MapManager.ARENA_RADIUS=ARENA_RADIUS;
})(window);
