(function (global) {
"use strict";
// ==============================================================================
// BLESSED LAND OPEN-WORLD EXPLORER — TRUE PROCEDURAL NON-REPEATING WORLD (v71)
// - Scale: 1 Mẫu = 3,600 m² | 1 m = 16 px (1 m² = 256 px², 1 tile 32x32 = 4 m²)
// - 100% Organic Non-Repeating Fractal Terrain (fBm + Domain Warping + Ridged Rivers)
// - 8 Natural Biomes blended smoothly per-tile (NO chunk grid, NO repeating modulo!)
// - Real full-world procedural biome/river Minimap + Live Biome HUD + Re-roll Seed!
// ==============================================================================

const CHUNK_PX=512;
const TILE_PX=32;
const CHUNK_TILES=16;
const MACRO_PX=2048;
const MACRO_CANVAS_PX=512;
const MACRO_TILES=64;
const MACRO_TILE_PX=8;
const ULTRA_PX=8192;
const ULTRA_CANVAS_PX=512;
const ULTRA_SAMPLES=128;
const ULTRA_CELL_WORLD=64;
const ULTRA_CELL_PX=4;
const SQM_PER_ACRE=3600;
const PX_PER_METER=16;

const SPEED_MODES=[
{id:"walk",label:"🚶 Đi Bộ (x1)",mult:1.0,color:"#7ef7c4"},
{id:"fly",label:"🪽 Phi Hành",mult:3.5,color:"#4ce6ff"}
];



function _intHash(ix,iy,seed) {
let h=(Math.imul(ix | 0,374761393) + Math.imul(iy | 0,668265263) + Math.imul(seed | 0,1442695041)) | 0;
h=(h ^ (h >>> 13)) | 0;
h=Math.imul(h,1274126177);
h=(h ^ (h >>> 16)) >>> 0;
return h / 4294967296;
}
class BlessedLandExplorer {
constructor(sys) {
this.sys=sys;
this._screen=null;
this._canvas=null;
this._ctx=null;
this._rafId=null;
this._lastTs=0;
this._waterTex=null;
this._waterPat=null;
this._overviewCanvas=null;
this._bound=false;
this.active=false;
this.keys={};
this._ptrDown=false;
this._ptrX=0;
this._ptrY=0;

this._chunks=new Map();
this._chunkProps=new Map();
this._chunkWaterSpans=new Map();
this._chunkCreatures=new Map();
this._macroChunks=new Map();
this._macroWaterSpans=new Map();
this._ultraChunks=new Map();
this._ultraWaterSpans=new Map();

this.worldGen=null;
this.acres=1200;
this.totalSqM=1200*SQM_PER_ACRE;
this.sideMeters=Math.sqrt(this.totalSqM);
this.halfExtentMeters=this.sideMeters*0.5;
this.halfExtent=Math.round(this.halfExtentMeters*PX_PER_METER);
this.speedModeIdx=0;

this.pl={x:0,y:260,z:0,vz:0,jumpCount:0,maxJumps:1,spd:275,r:14,facing:"up",isMoving:false,isInWater:false,dashCd:0,_wRip:0};
this.cam={x:0,y:260,zoom:1.0};
this.petCreatures=[];
this.leaves=[];
this.ripples=[];
this.floats=[];
this.rockDebris=[];
this.projectiles=[];
this.aoeRings=[];
this.guCooldowns={};
this.killerCooldowns={};
this.speedBuffTimer=0;
this._lastHotbarSig="";
this._hudTick=0;
this._nearbyWildSpecies=null;
this.calamity=global.BlessedLandCalamity?new global.BlessedLandCalamity(this) :null;
}
_computeWorldExtent() {
const g=this.sys&&this.sys.game;
const ap=g&&g.aperture;
let acres=1200;
if (ap&&ap.isImmortal&&ap.immortalAperture) {
acres=Math.max(100,Number(ap.immortalAperture.spaceAcres)||3200);
} else {
const rank=(ap&&ap.rank)?ap.rank :1;
const bCnt=this.sys?this.sys.getBuildingCount() :1;
acres=400 + rank*220 + bCnt*100;
}
this.acres=Math.round(acres);
this.totalSqM=this.acres*SQM_PER_ACRE;
this.sideMeters=Math.sqrt(this.totalSqM);
this.halfExtentMeters=this.sideMeters*0.5;
this.halfExtent=Math.max(960,Math.round(this.halfExtentMeters*PX_PER_METER));
}
_initWorldGenerator() {
const WGCtor=(typeof BlessedLandWorldGen==="function")?BlessedLandWorldGen :global.BlessedLandWorldGen;
if (typeof WGCtor!=="function") {
throw new Error("Không tìm thấy bộ tạo địa hình Phúc Địa (BlessedLandWorldGen). Hãy tải lại trang (Ctrl+F5) để làm mới bộ nhớ cache.");
}
const seed=(this.sys&&this.sys.worldSeed)?this.sys.worldSeed :Math.floor(100000 + Math.random()*900000000);
this.worldGen=new WGCtor(seed,this.halfExtent);
this._overviewCanvas=this.worldGen.buildOverviewMinimap(this.halfExtent,160);
}
_isWaterAtWorld(wx,wy) {
if (!this.worldGen) return false;
return this.worldGen.sampleTerrain(wx,wy).isWater;
}
_isInsideBoundary(wx,wy) {
return Math.abs(wx)<=this.halfExtent&&Math.abs(wy)<=this.halfExtent;
}
_getWaterPattern(ctx) {
if (this._waterPat) return this._waterPat;
const c=document.createElement("canvas");c.width=128;c.height=128;
const wctx=c.getContext("2d");
wctx.strokeStyle="rgba(145,245,255,0.28)";wctx.lineWidth=2.4;wctx.lineCap="round";
for (let row=0;row<4;row++) {
const y0=16 + row*32;
wctx.beginPath();
for (let x=0;x<=128;x+=8) {
const yy=y0 + Math.sin((x/128)*Math.PI*2 + row*1.5)*4.5;
if (x===0) wctx.moveTo(x,yy);else wctx.lineTo(x,yy);
}
wctx.stroke();
}
wctx.fillStyle="rgba(235,255,255,0.62)";
for (const [gx,gy] of [[24,22],[88,18],[44,68],[106,96],[20,108]]) {
wctx.fillRect(gx,gy,2.5,2.5);
}
this._waterTex=c;
this._waterPat=ctx.createPattern(c,"repeat");
return this._waterPat;
}
_getOrBuildChunk(cx,cy,allowBuild=true) {
const worldX0=cx*CHUNK_PX;
const worldY0=cy*CHUNK_PX;
const worldX1=worldX0 + CHUNK_PX;
const worldY1=worldY0 + CHUNK_PX;
if (worldX1< -this.halfExtent||worldX0>this.halfExtent||worldY1< -this.halfExtent||worldY0>this.halfExtent) {
return null;
}

const key=`${cx}_${cy}`;
const cached=this._chunks.get(key);
if (cached) {
this._chunks.delete(key);
this._chunks.set(key,cached);
return cached;
}
if (!allowBuild|| !this.worldGen) return null;

const cScale=(global.vanCoSettings&&typeof global.vanCoSettings.getChunkScale==="function")
?global.vanCoSettings.getChunkScale()
:2;
const off=document.createElement("canvas");
off.width=Math.round(CHUNK_PX*cScale);off.height=Math.round(CHUNK_PX*cScale);
const octx=off.getContext("2d");
if (cScale!==1) octx.scale(cScale,cScale);

const clipX0=Math.max(0,-this.halfExtent - worldX0);
const clipY0=Math.max(0,-this.halfExtent - worldY0);
const clipX1=Math.min(CHUNK_PX,this.halfExtent - worldX0);
const clipY1=Math.min(CHUNK_PX,this.halfExtent - worldY0);
const clipW=clipX1 - clipX0;
const clipH=clipY1 - clipY0;
if (clipW<=0||clipH<=0) return null;

const _detC=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :2;
const wg=this.worldGen;
const seed=wg.seed;
const startGX=cx*CHUNK_TILES;
const startGY=cy*CHUNK_TILES;

// Pre-sample 18x18 padded tile grid (1-tile border around 16x16) for seamless neighbor water & biome transitions!
const padN=CHUNK_TILES + 2;
const samples=new Array(padN*padN);
for (let py=0;py<padN;py++) {
const gy=startGY + py - 1;
const wy=gy*TILE_PX + 16;
for (let px=0;px<padN;px++) {
const gx=startGX + px - 1;
const wx=gx*TILE_PX + 16;
samples[py*padN + px]=wg.sampleTerrain(wx,wy);
}
}
const sampleAt=(lc,lr)=>samples[(lr + 1)*padN + (lc + 1)];

octx.save();
octx.beginPath();octx.rect(clipX0,clipY0,clipW,clipH);octx.clip();

const spans=[];
const props=[];
const chunkCreatures=[];

for (let lr=0;lr<CHUNK_TILES;lr++) {
const gy=startGY + lr;
const ly=lr*TILE_PX;
let runStart=-1;
for (let lc=0;lc<=CHUNK_TILES;lc++) {
const gx=startGX + lc;
const wx=gx*TILE_PX + 16;
const wy=gy*TILE_PX + 16;
const inB=(lc<CHUNK_TILES)&&this._isInsideBoundary(wx,wy);
const s=inB?sampleAt(lc,lr) :null;
const isW=Boolean(s&&s.isWater);

if (isW&&runStart=== -1) runStart=lc;
else if (!isW&&runStart!== -1) {
spans.push({x:worldX0 + runStart*TILE_PX,y:worldY0 + lr*TILE_PX,w:(lc - runStart)*TILE_PX,h:TILE_PX});
runStart=-1;
}
if (!inB|| !s) continue;

const lx=lc*TILE_PX;
const n1=_intHash(gx,gy,seed + 17);
const n2=_intHash(gx,gy,seed + 97);
const n3=_intHash(gx,gy,seed + 211);
const bm=s.biome;

if (isW) {
const wU=sampleAt(lc,lr - 1).isWater;
const wD=sampleAt(lc,lr + 1).isWater;
const wL=sampleAt(lc - 1,lr).isWater;
const wR=sampleAt(lc + 1,lr).isWater;
const isDeep=wU&&wD&&wL&&wR&&s.elev< -0.32;
octx.fillStyle=isDeep?"#0b364a" :(s.isLake?"#104963" :"#165c78");
octx.fillRect(lx,ly,TILE_PX,TILE_PX);

// Smooth natural shore shading & rounded convex corners (no blocky edges!)
if (!wU) {octx.fillStyle="rgba(22,38,30,0.52)";octx.fillRect(lx,ly,TILE_PX,6);octx.fillStyle="rgba(160,248,255,0.28)";octx.fillRect(lx,ly + 6,TILE_PX,2);}
if (!wD) {octx.fillStyle="rgba(155,245,255,0.28)";octx.fillRect(lx,ly + TILE_PX - 4,TILE_PX,4);}
if (!wL) {octx.fillStyle="rgba(22,38,30,0.42)";octx.fillRect(lx,ly,5,TILE_PX);}
if (!wR) {octx.fillStyle="rgba(22,38,30,0.42)";octx.fillRect(lx + TILE_PX - 5,ly,5,TILE_PX);}

const cr=10;
const landCol=sampleAt(lc,lr - 1).isWater?sampleAt(lc,lr + 1).biome.baseCol :sampleAt(lc,lr - 1).biome.baseCol;
octx.fillStyle=landCol||"#132d21";
if (!wU&& !wL) {octx.beginPath();octx.moveTo(lx,ly);octx.lineTo(lx + cr,ly);octx.quadraticCurveTo(lx,ly,lx,ly + cr);octx.closePath();octx.fill();}
if (!wU&& !wR) {octx.beginPath();octx.moveTo(lx + TILE_PX,ly);octx.lineTo(lx + TILE_PX - cr,ly);octx.quadraticCurveTo(lx + TILE_PX,ly,lx + TILE_PX,ly + cr);octx.closePath();octx.fill();}
if (!wD&& !wL) {octx.beginPath();octx.moveTo(lx,ly + TILE_PX);octx.lineTo(lx + cr,ly + TILE_PX);octx.quadraticCurveTo(lx,ly + TILE_PX,lx,ly + TILE_PX - cr);octx.closePath();octx.fill();}
if (!wD&& !wR) {octx.beginPath();octx.moveTo(lx + TILE_PX,ly + TILE_PX);octx.lineTo(lx + TILE_PX - cr,ly + TILE_PX);octx.quadraticCurveTo(lx + TILE_PX,ly + TILE_PX,lx + TILE_PX,ly + TILE_PX - cr);octx.closePath();octx.fill();}

if (!isDeep&&n1>0.945) props.push({x:wx,y:wy,type:"stone_lotus",isTree:false,isRock:false,hp:10,maxHp:10});
if (n2>0.964&&chunkCreatures.length<4&&global.BlessedLandCreatures) {
const sp=global.BlessedLandCreatures.pickSpeciesForBiome("water",n3);
chunkCreatures.push({
speciesId:sp.id,name:sp.name,habitat:sp.habitat,rarity:sp.rarity,scale:sp.scale,
x:wx,y:wy,homeX:wx,homeY:wy,vx:0,vy:0,spd:sp.spd,
timer:n3*2.5,phase:n1*6.28,faceDir:n1>0.5?1 :-1,isPet:false,radius:12,_ripCd:0
});
}
} else {
// Per-tile smoothly varied organic ground color
octx.fillStyle=s.isBeach?"#3d3828" :(n1>0.52?bm.baseCol :bm.altCol);
octx.fillRect(lx,ly,TILE_PX,TILE_PX);

// Subtle organic blotch blending so adjacent biomes & elevations merge naturally
if (_detC>=1&&n2>0.55) {
octx.fillStyle=s.isBeach?"rgba(195,175,120,0.16)" :(s.biomeId==="frost_peak"?"rgba(220,245,255,0.14)" :"rgba(255,255,255,0.04)");
octx.beginPath();octx.ellipse(lx + 16,ly + 16,14,9,n1*3.14,0,Math.PI*2);octx.fill();
}

const distC=Math.hypot(wx,wy);
if (distC<440&&(Math.abs(wx)<46||Math.abs(wy)<46||Math.abs(distC - 275)<26)) {
// Central Sanctuary carved jade pathways around player's built Resource Points
octx.fillStyle="#243a31";octx.fillRect(lx + 1,ly + 1,TILE_PX - 2,TILE_PX - 2);
octx.strokeStyle="rgba(126,247,196,0.18)";octx.strokeRect(lx + 2,ly + 2,TILE_PX - 4,TILE_PX - 4);
} else if (_detC>=1) {
// Micro ground details tailored per biome
if (s.biomeId==="frost_peak") {
if (n1>0.68) {octx.strokeStyle="rgba(220,245,255,0.22)";octx.lineWidth=1;octx.beginPath();octx.moveTo(lx + 4,ly + 10);octx.lineTo(lx + 18,ly + 18);octx.stroke();}
} else if (s.biomeId==="peach_valley"&&n3>0.74) {
octx.fillStyle="rgba(255,170,215,0.42)";octx.beginPath();octx.arc(lx + 8 + n1*16,ly + 8 + n2*16,2.1,0,Math.PI*2);octx.fill();
} else if (s.biomeId==="crimson_autumn"&&n3>0.74) {
octx.fillStyle="rgba(230,90,45,0.40)";octx.beginPath();octx.arc(lx + 8 + n1*16,ly + 8 + n2*16,2.2,0,Math.PI*2);octx.fill();
} else if (n1>0.62&& !s.isBeach) {
octx.strokeStyle=s.biomeId==="crystal_glade"?"rgba(190,120,255,0.36)" :"rgba(78,175,112,0.44)";octx.lineWidth=1.1;
const gx0=lx + 7 + n2*16;const gy0=ly + 15 + n3*10;
octx.beginPath();octx.moveTo(gx0,gy0);octx.lineTo(gx0 - 3,gy0 - 7);octx.moveTo(gx0,gy0);octx.lineTo(gx0 + 3,gy0 - 6);octx.stroke();
}
if (n2>0.82&&n2<0.90) {
octx.fillStyle="rgba(120,128,124,0.52)";octx.beginPath();octx.ellipse(lx + 16,ly + 16,3.6,2.1,n1,0,Math.PI*2);octx.fill();
}
}

// Organic Fractal Forest Groves, Rocky Hills, Ground Cover & Wildlife (ZERO periodic waves!)
if (_detC>=1&&distC>310&&distC<=450&&n1>0.915&&Math.abs(wx)>52&&Math.abs(wy)>52) {
const gardenFl=["celestial_peony","jade_orchid_clump","violet_meadow_flowers","sun_hibiscus","golden_chrysanthemum"];
const gFl=gardenFl[Math.floor(n3*gardenFl.length) % gardenFl.length];
props.push({x:wx,y:wy,type:gFl,isTree:false,isFlower:true,isRock:false,swayPhase:n2*6.28,rustleTimer:0,leafCd:0});
}
if (distC>450&&Math.abs(wx)<this.halfExtent - 48&&Math.abs(wy)<this.halfExtent - 48) {
const nearWater=sampleAt(lc + 1,lr).isWater||sampleAt(lc - 1,lr).isWater||sampleAt(lc,lr + 1).isWater||sampleAt(lc,lr - 1).isWater;
const fDens=wg.sampleForestDensity(wx,wy);
const rDens=wg.sampleRockDensity(wx,wy);

if (_detC===0) {
if (n2>0.962&&chunkCreatures.length<4&&global.BlessedLandCreatures) {
const sp=global.BlessedLandCreatures.pickSpeciesForBiome(s.biomeId,n3);
chunkCreatures.push({speciesId:sp.id,name:sp.name,habitat:sp.habitat,rarity:sp.rarity,scale:sp.scale,x:wx,y:wy,homeX:wx,homeY:wy,vx:0,vy:0,spd:sp.spd,timer:n1*2.5,phase:n3*6.28,faceDir:n1>0.5?1 :-1,isPet:false,radius:13,_ripCd:0});
}
} else if (nearWater&&n1>0.84&&s.biomeId!=="frost_peak") {
props.push({x:wx,y:wy,type:"weeping_willow",isTree:true,isRock:false,swayPhase:n2*6.28,rustleTimer:0,leafCd:0});
} else if (!s.isBeach&&n1>(fDens>0.12?0.84 :(fDens> -0.15?0.935 :0.975))) {
const tPool=bm.trees;
const tType=tPool[Math.floor(n3*tPool.length) % tPool.length];
props.push({x:wx + (n2 - 0.5)*16,y:wy + (n1 - 0.5)*14,type:tType,isTree:true,isRock:false,swayPhase:n2*6.28,rustleTimer:0,leafCd:0});
} else if (n2>(s.biomeId==="rocky_badlands"?0.89 :(rDens>0.15?0.925 :0.968))) {
const rPool=bm.rocks;
const rType=rPool[Math.floor(n3*rPool.length) % rPool.length];
props.push({x:wx + (n1 - 0.5)*10,y:wy + (n2 - 0.5)*10,type:rType,isTree:false,isRock:true,radius:18,hp:60,maxHp:60,cracked:false,hitFlash:0,broken:false});
} else if (!s.isBeach&&n1>0.75&&n1<=0.825&&Array.isArray(bm.flowers)&&bm.flowers.length>0) {
const flPool=bm.flowers;
const flType=flPool[Math.floor(n3*flPool.length) % flPool.length];
props.push({x:wx + (n2 - 0.5)*14,y:wy + (n1 - 0.5)*12,type:flType,isTree:false,isFlower:true,isRock:false,swayPhase:n2*6.28,rustleTimer:0,leafCd:0});
} else if (n1>0.825&&n1<=0.855) {
const gPool=bm.ground;
const gType=gPool[Math.floor(n3*gPool.length) % gPool.length];
if (global.MapArtRenderer&&typeof global.MapArtRenderer.renderProp==="function") {
global.MapArtRenderer.renderProp(octx,lx + 16,ly + 16,gType,0);
}
} else if (n2>0.962&&chunkCreatures.length<4&&global.BlessedLandCreatures) {
const sp=global.BlessedLandCreatures.pickSpeciesForBiome(s.biomeId,n3);
chunkCreatures.push({
speciesId:sp.id,name:sp.name,habitat:sp.habitat,rarity:sp.rarity,scale:sp.scale,
x:wx,y:wy,homeX:wx,homeY:wy,vx:0,vy:0,spd:sp.spd,
timer:n1*2.5,phase:n3*6.28,faceDir:n1>0.5?1 :-1,isPet:false,radius:13,_ripCd:0
});
}
}
}
}
}

octx.restore();
this._chunkWaterSpans.set(key,spans);
this._chunkProps.set(key,props);
this._chunkCreatures.set(key,chunkCreatures);

const cap=this._dynChunkCap||((document.body&&document.body.classList.contains("mobile-ui"))?56 :110);
while (this._chunks.size>=cap) {
const oldK=this._chunks.keys().next().value;
const oldCv=this._chunks.get(oldK);if (oldCv) {oldCv.width=0;oldCv.height=0;}
this._chunks.delete(oldK);
this._chunkWaterSpans.delete(oldK);
this._chunkProps.delete(oldK);
this._chunkCreatures.delete(oldK);
}
this._chunks.set(key,off);
return off;
}
_getOrBuildMacroChunk(mx,my,allowBuild=true) {
const worldX0=mx*MACRO_PX;
const worldY0=my*MACRO_PX;
const worldX1=worldX0 + MACRO_PX;
const worldY1=worldY0 + MACRO_PX;
if (worldX1< -this.halfExtent||worldX0>this.halfExtent||worldY1< -this.halfExtent||worldY0>this.halfExtent) {
return null;
}

const key=`${mx}_${my}`;
const cached=this._macroChunks.get(key);
if (cached) {
this._macroChunks.delete(key);
this._macroChunks.set(key,cached);
return cached;
}
if (!allowBuild|| !this.worldGen) return null;

const mScale=(global.vanCoSettings&&global.vanCoSettings.getChunkScale()>=1.5)?1.5 :1;
const off=document.createElement("canvas");
off.width=Math.round(MACRO_CANVAS_PX*mScale);off.height=Math.round(MACRO_CANVAS_PX*mScale);
const octx=off.getContext("2d");
if (mScale!==1) octx.scale(mScale,mScale);

const scaleRatio=MACRO_CANVAS_PX / MACRO_PX; // 0.25 (512 / 2048)
const clipX0=Math.max(0,Math.floor((-this.halfExtent - worldX0)*scaleRatio));
const clipY0=Math.max(0,Math.floor((-this.halfExtent - worldY0)*scaleRatio));
const clipX1=Math.min(MACRO_CANVAS_PX,Math.ceil((this.halfExtent - worldX0)*scaleRatio));
const clipY1=Math.min(MACRO_CANVAS_PX,Math.ceil((this.halfExtent - worldY0)*scaleRatio));
if (clipX1<=clipX0||clipY1<=clipY0) return null;

const wg=this.worldGen;
const seed=wg.seed;
const startGX=mx*MACRO_TILES;
const startGY=my*MACRO_TILES;
const spans=[];

octx.save();
octx.beginPath();octx.rect(clipX0,clipY0,clipX1 - clipX0,clipY1 - clipY0);octx.clip();

// Render crisp 64x64 tile terrain + miniature trees, rocks & shoreline highlights onto 512x512 canvas!
for (let lr=0;lr<MACRO_TILES;lr++) {
const gy=startGY + lr;
const wy=gy*TILE_PX + 16;
const ly=lr*MACRO_TILE_PX;
let runStart=-1;
for (let lc=0;lc<=MACRO_TILES;lc++) {
const gx=startGX + lc;
const wx=gx*TILE_PX + 16;
const inB=(lc<MACRO_TILES)&&this._isInsideBoundary(wx,wy);
const s=inB?wg.sampleTerrain(wx,wy) :null;
const isW=Boolean(s&&s.isWater);

if (isW&&runStart=== -1) runStart=lc;
else if (!isW&&runStart!== -1) {
spans.push({x:worldX0 + runStart*TILE_PX,y:worldY0 + lr*TILE_PX,w:(lc - runStart)*TILE_PX,h:TILE_PX});
runStart=-1;
}
if (!inB|| !s) continue;

const lx=lc*MACRO_TILE_PX;
const n1=_intHash(gx,gy,seed + 17);
const n2=_intHash(gx,gy,seed + 97);
const bm=s.biome;

if (isW) {
octx.fillStyle=(s.elev< -0.32)?"#0b364a" :(s.isLake?"#104963" :"#165c78");
octx.fillRect(lx,ly,MACRO_TILE_PX,MACRO_TILE_PX);
if (n1>0.82) {
octx.fillStyle="rgba(165,245,255,0.22)";
octx.fillRect(lx + 1,ly + 3,MACRO_TILE_PX - 2,1.5);
}
} else {
const distC=Math.hypot(wx,wy);
if (distC<440&&(Math.abs(wx)<46||Math.abs(wy)<46||Math.abs(distC - 275)<26)) {
octx.fillStyle="#243a31";
octx.fillRect(lx,ly,MACRO_TILE_PX,MACRO_TILE_PX);
} else {
octx.fillStyle=s.isBeach?"#3d3828" :(n1>0.52?bm.baseCol :bm.altCol);
octx.fillRect(lx,ly,MACRO_TILE_PX,MACRO_TILE_PX);

// Crisp miniature trees & rock boulders matching exact detail-chunk positions!
if (distC>450&&Math.abs(wx)<this.halfExtent - 48&&Math.abs(wy)<this.halfExtent - 48) {
const fDens=wg.sampleForestDensity(wx,wy);
if (!s.isBeach&&n1>(fDens>0.12?0.84 :(fDens> -0.15?0.935 :0.975))) {
// Shadow + layered crisp tree canopy
octx.fillStyle="rgba(0,0,0,0.34)";
octx.beginPath();octx.arc(lx + 5,ly + 5.5,4.2,0,Math.PI*2);octx.fill();
octx.fillStyle=bm.treeCol||"#287a4e";
octx.beginPath();octx.arc(lx + 4,ly + 3.5,4.0,0,Math.PI*2);octx.fill();
octx.fillStyle="rgba(255,255,255,0.18)";
octx.beginPath();octx.arc(lx + 3,ly + 2.5,1.8,0,Math.PI*2);octx.fill();
} else if (n2>(s.biomeId==="rocky_badlands"?0.89 :0.935)) {
octx.fillStyle=bm.rockCol||"#707872";
octx.fillRect(lx + 2,ly + 2,4.2,3.6);
octx.fillStyle="rgba(255,255,255,0.22)";
octx.fillRect(lx + 2,ly + 2,3.5,1.2);
}
}
}
}
}
}

octx.restore();
this._macroWaterSpans.set(key,spans);

const mCap=(document.body&&document.body.classList.contains("mobile-ui"))?36 :64;
while (this._macroChunks.size>=mCap) {
const oldK=this._macroChunks.keys().next().value;
this._macroChunks.delete(oldK);
this._macroWaterSpans.delete(oldK);
}
this._macroChunks.set(key,off);
return off;
}
_getOrBuildUltraChunk(ux,uy,allowBuild=true) {
const worldX0=ux*ULTRA_PX;
const worldY0=uy*ULTRA_PX;
const worldX1=worldX0 + ULTRA_PX;
const worldY1=worldY0 + ULTRA_PX;
if (worldX1< -this.halfExtent||worldX0>this.halfExtent||worldY1< -this.halfExtent||worldY0>this.halfExtent) {
return null;
}

const key=`${ux}_${uy}`;
const cached=this._ultraChunks.get(key);
if (cached) {
this._ultraChunks.delete(key);
this._ultraChunks.set(key,cached);
return cached;
}
if (!allowBuild|| !this.worldGen) return null;

const off=document.createElement("canvas");
off.width=ULTRA_CANVAS_PX;off.height=ULTRA_CANVAS_PX;
const octx=off.getContext("2d");

const scaleRatio=ULTRA_CANVAS_PX / ULTRA_PX; // 512 / 8192 = 0.0625
const clipX0=Math.max(0,Math.floor((-this.halfExtent - worldX0)*scaleRatio));
const clipY0=Math.max(0,Math.floor((-this.halfExtent - worldY0)*scaleRatio));
const clipX1=Math.min(ULTRA_CANVAS_PX,Math.ceil((this.halfExtent - worldX0)*scaleRatio));
const clipY1=Math.min(ULTRA_CANVAS_PX,Math.ceil((this.halfExtent - worldY0)*scaleRatio));
if (clipX1<=clipX0||clipY1<=clipY0) return null;

const wg=this.worldGen;
const seed=wg.seed;
const spans=[];

octx.save();
octx.beginPath();octx.rect(clipX0,clipY0,clipX1 - clipX0,clipY1 - clipY0);octx.clip();

for (let lr=0;lr<ULTRA_SAMPLES;lr++) {
const wy=worldY0 + lr*ULTRA_CELL_WORLD + ULTRA_CELL_WORLD*0.5;
const ly=lr*ULTRA_CELL_PX;
let runStart=-1;
for (let lc=0;lc<=ULTRA_SAMPLES;lc++) {
const wx=worldX0 + lc*ULTRA_CELL_WORLD + ULTRA_CELL_WORLD*0.5;
const inB=(lc<ULTRA_SAMPLES)&&this._isInsideBoundary(wx,wy);
const s=inB?wg.sampleTerrain(wx,wy) :null;
const isW=Boolean(s&&s.isWater);

if (isW&&runStart=== -1) runStart=lc;
else if (!isW&&runStart!== -1) {
spans.push({x:worldX0 + runStart*ULTRA_CELL_WORLD,y:worldY0 + lr*ULTRA_CELL_WORLD,w:(lc - runStart)*ULTRA_CELL_WORLD,h:ULTRA_CELL_WORLD});
runStart=-1;
}
if (!inB|| !s) continue;

const lx=lc*ULTRA_CELL_PX;
const n1=_intHash(ux*ULTRA_SAMPLES + lc,uy*ULTRA_SAMPLES + lr,seed + 43);
const bm=s.biome;

if (isW) {
octx.fillStyle=(s.elev< -0.32)?"#0b364a" :(s.isLake?"#104963" :"#176280");
octx.fillRect(lx,ly,ULTRA_CELL_PX,ULTRA_CELL_PX);
} else {
octx.fillStyle=s.isBeach?"#3d3828" :(n1>0.52?bm.baseCol :bm.altCol);
octx.fillRect(lx,ly,ULTRA_CELL_PX,ULTRA_CELL_PX);
// Subtle forest cluster dither on continent view so jungles & peach valleys stay rich & textured
const fDens=wg.sampleForestDensity(wx,wy);
if (!s.isBeach&&fDens>0.06&&n1>0.46) {
octx.fillStyle=bm.treeCol||"#287a4e";
octx.fillRect(lx + 0.5,ly + 0.5,ULTRA_CELL_PX - 1,ULTRA_CELL_PX - 1);
}
}
}
}

octx.restore();
this._ultraWaterSpans.set(key,spans);

const uCap=(document.body&&document.body.classList.contains("mobile-ui"))?24 :48;
while (this._ultraChunks.size>=uCap) {
const oldK=this._ultraChunks.keys().next().value;
this._ultraChunks.delete(oldK);
this._ultraWaterSpans.delete(oldK);
}
this._ultraChunks.set(key,off);
return off;
}
_ensureDOM() {
if (this._screen) return this._screen;
let scr=document.getElementById("bl-explorer-screen");
if (!scr) {
scr=document.createElement("div");
scr.id="bl-explorer-screen";
scr.className="dream-realm-screen hidden";
scr.innerHTML=`
<div class="dream-topbar" style="border-color:#5cc995;">
<div class="dream-top-title">
<strong id="ble-title" style="color:#7ef7c4;font-size:15px;">🏡 Bên Trong Phúc Địa</strong>
<span id="ble-sub" class="sub-text" style="color:#ffd700;"></span>
</div>
<div class="dream-top-stats">
<span id="ble-ess-pill" class="badge" style="border-color:#7ef7c4;color:#7ef7c4;">💧 100%</span>
<span id="ble-coord" class="badge" style="border-color:#4ce6ff;color:#4ce6ff;">📍 (0m, 0m)</span>
<button id="ble-zoom-out" class="btn-mini" title="Mở rộng tầm nhìn (-)">➖</button>
<button id="ble-zoom-lbl" class="btn-mini" title="Đặt lại 100% (Phím 0)" style="min-width:48px;color:#ffd700;">100%</button>
<button id="ble-zoom-in" class="btn-mini" title="Phóng gần (+)">➕</button>
<button id="ble-btn-bag" class="btn-mini btn-secondary" title="Mở Kho Đồ / Hành Trang (Phím I)">🎒 Kho Đồ [I]</button>
<button id="ble-btn-aperture" class="btn-mini btn-accent" title="Mở Không Khiếu & Kho Cổ Trùng (Phím O)">☯️ Khiếu/Cổ [O]</button>
<button id="ble-btn-collect" class="btn-mini btn-primary">🌾 Thu Hoạch [E]</button>
<button id="ble-btn-m-gu" class="btn-mini btn-accent ble-mobile-only" title="Bật/Tắt thanh Cổ Trùng & Cổ Ốc">🪲 Cổ</button>
<button id="ble-btn-m-menu" class="btn-mini btn-primary ble-mobile-only" title="Mở Menu Phúc Địa">☰</button>
<button id="ble-btn-exit" class="btn-danger" style="padding:5px 10px;font-size:11.5px;">↩️ Rời Phúc Địa</button>
</div>
</div>
<div class="dream-stage-wrap">
<div class="exp-hp-hud" id="ble-hp-hud">
<div class="exp-hp-row"><span id="ble-hp-realm" class="exp-hp-realm">6C</span><span id="ble-hp-txt" class="exp-hp-txt">❤️ 100/100</span></div>
<div class="exp-bar-track"><div id="ble-hp-fill" class="exp-bar-fill hp" style="width:100%;"></div><div id="ble-sh-fill" class="exp-bar-fill sh" style="width:0%;"></div></div>
<div class="exp-bar-track ess-track"><div id="ble-ess-fill" class="exp-bar-fill ess" style="width:100%;"></div></div>
<div id="ble-ess-sub" class="exp-ess-sub">🌟 0.0</div>
</div>
<div class="m-quick-zoom-pill" id="ble-quick-zoom-pill">
<button id="ble-qz-out" title="Thu nhỏ">➖</button>
<button id="ble-qz-lbl" class="mqz-lbl" title="Chạm đổi nhanh tầm nhìn">100%</button>
<button id="ble-qz-in" title="Phóng to">➕</button>
</div>
<canvas id="blExplorerCanvas"></canvas>
<div id="ble-interact-banner" class="fr-interact-banner hidden"></div>
</div>
<div id="ble-gu-hotbar" class="ble-gu-hotbar"></div>
<div class="dream-action-bar">
<button id="ble-act-speed" class="btn-primary dream-act-btn">🚶 Đi Bộ (x1) [F]</button>
<button id="ble-act-teleport" class="btn-accent dream-act-btn" title="Tự do dịch chuyển tới bất kỳ nơi đâu trong Phúc Địa (Phím T hoặc nhấn trực tiếp vào bản đồ nhỏ góc phải)">✨ Dịch Chuyển [T]</button>
<button id="ble-act-hit" class="btn-secondary dream-act-btn">⛏️ Đập Đá [Click/J]</button>
<button id="ble-act-jump" class="btn-accent dream-act-btn">🦘 Nhảy [SPACE]</button>
<button id="ble-act-dash" class="btn-secondary dream-act-btn">💨 Lướt [G]</button>
<button id="ble-act-bestiary" class="btn-accent dream-act-btn" title="Xem toàn bộ 40 loài sinh vật & dị thú trong Phúc Địa">🐾 Đồ Giám (0/40)</button>
<button id="ble-act-calamity" class="btn-danger dream-act-btn" title="Khởi phát Tai Kiếp Động — bay đi dập tắt các Mắt Bão Thiên Tai khắp Phúc Địa!">🌩️ Độ Tai Kiếp</button>
<button id="ble-act-reroll" class="btn-secondary dream-act-btn" title="Tạo ngẫu nhiên địa hình, sông hồ & sinh cảnh hoàn toàn mới">🎲 Tái Tạo Địa Mạch</button>
<button id="ble-act-edge" class="btn-secondary dream-act-btn">🧭 Tới Khiếu Bích</button>
<button id="ble-act-home" class="btn-secondary dream-act-btn">🏡 Trung Tâm (0m)</button>
</div>
`;
document.body.appendChild(scr);
}
let bleMenuModal=document.getElementById("ble-mobile-menu-modal");
if (!bleMenuModal) {
bleMenuModal=document.createElement("div");
bleMenuModal.id="ble-mobile-menu-modal";
bleMenuModal.className="m-modal-backdrop hidden";
bleMenuModal.innerHTML=`
<div class="m-modal-card">
<div class="m-modal-head">
<strong>🏡 Menu Phúc Địa</strong>
<button id="ble-mm-close" class="btn-mini btn-danger">✕</button>
</div>
<div class="m-modal-zoom-row">
<span>🔍 Tầm Nhìn:</span>
<button id="ble-mm-zout" class="btn-mini">➖</button>
<button id="ble-mm-zrst" class="btn-mini" style="color:#ffd700;min-width:52px;">100%</button>
<button id="ble-mm-zin" class="btn-mini">➕</button>
</div>
<div class="m-modal-grid">
<button id="ble-mm-bag" class="btn-secondary">🎒 Kho Đồ [I]</button>
<button id="ble-mm-ap" class="btn-accent">☯️ Khiếu &amp; Cổ [O]</button>
<button id="ble-mm-gh" class="btn-secondary">🏛️ Cổ Ốc (3 Ô)</button>
<button id="ble-mm-collect" class="btn-primary">🌾 Thu Hoạch [E]</button>
<button id="ble-mm-bestiary" class="btn-accent">🐾 Đồ Giám (40)</button>
<button id="ble-mm-reroll" class="btn-secondary">🎲 Tái Tạo Địa Mạch</button>
<button id="ble-mm-edge" class="btn-secondary">🧭 Tới Khiếu Bích</button>
<button id="ble-mm-teleport" class="btn-primary">✨ Dịch Chuyển Tự Do</button>
<button id="ble-mm-home" class="btn-secondary">🏡 Về Trung Tâm</button>
<button id="ble-mm-exit" class="btn-danger" style="grid-column:1/-1;">↩️ Rời Khỏi Phúc Địa</button>
</div>
</div>`;
document.body.appendChild(bleMenuModal);
}
this._screen=scr;
this._canvas=scr.querySelector("#blExplorerCanvas");
if (!this._joy&&global.TouchJoystick) {
const sw=scr.querySelector(".dream-stage-wrap");
if (sw) this._joy=new global.TouchJoystick(sw,{id:"ble-vjoy",label:"Di chuyển"});
}
this._ctx=this._canvas.getContext("2d",{alpha:false})||this._canvas.getContext("2d");

if (!this._bound) {
this._bound=true;
scr.querySelector("#ble-btn-exit").addEventListener("click",()=>this.close());
const mMenu=document.getElementById("ble-mobile-menu-modal");
const mZLbl=mMenu?mMenu.querySelector("#ble-mm-zrst") :null;
const closeMMenu=()=>{if (mMenu) mMenu.classList.add("hidden");};
scr.querySelector("#ble-btn-m-menu").addEventListener("click",()=>{
if (!mMenu) return;
if (mZLbl) mZLbl.textContent=`${Math.round((this.cam.zoom||1)*100)}%`;
mMenu.classList.remove("hidden");
});
const _bleMGu=scr.querySelector("#ble-btn-m-gu");
if (_bleMGu) {
const _togBleHb=()=>{const hb=scr.querySelector("#ble-gu-hotbar");if (hb) hb.classList.toggle("m-hb-open");};
if (global.vanCoBindInstantTap) global.vanCoBindInstantTap(_bleMGu,_togBleHb);
else _bleMGu.addEventListener("click",_togBleHb);
}
mMenu.querySelector("#ble-mm-close").addEventListener("click",closeMMenu);
mMenu.addEventListener("click",(e)=>{if (e.target===mMenu) closeMMenu();});
mMenu.querySelector("#ble-mm-zout").addEventListener("click",()=>{const z=this._adjustZoom(-0.15);if (mZLbl) mZLbl.textContent=`${Math.round(z*100)}%`;});
mMenu.querySelector("#ble-mm-zrst").addEventListener("click",()=>{const z=this._setZoom(1.0);if (mZLbl) mZLbl.textContent=`${Math.round(z*100)}%`;});
mMenu.querySelector("#ble-mm-zin").addEventListener("click",()=>{const z=this._adjustZoom(0.15);if (mZLbl) mZLbl.textContent=`${Math.round(z*100)}%`;});
mMenu.querySelector("#ble-mm-bag").addEventListener("click",()=>{closeMMenu();if (global.vanCoQuickBag) global.vanCoQuickBag.open("bag");});
mMenu.querySelector("#ble-mm-ap").addEventListener("click",()=>{closeMMenu();if (global.vanCoQuickBag) global.vanCoQuickBag.open("gu");});
mMenu.querySelector("#ble-mm-gh").addEventListener("click",()=>{closeMMenu();if (global.vanCoQuickBag) global.vanCoQuickBag.open("gu_house");});
mMenu.querySelector("#ble-mm-collect").addEventListener("click",()=>{closeMMenu();this._interactOrHarvest();});
mMenu.querySelector("#ble-mm-bestiary").addEventListener("click",()=>{closeMMenu();this._openBestiaryModal();});
mMenu.querySelector("#ble-mm-reroll").addEventListener("click",()=>{closeMMenu();const rb=scr.querySelector("#ble-act-reroll");if (rb) rb.click();});
mMenu.querySelector("#ble-mm-edge").addEventListener("click",()=>{closeMMenu();const eb=scr.querySelector("#ble-act-edge");if (eb) eb.click();});
mMenu.querySelector("#ble-mm-teleport").addEventListener("click",()=>{closeMMenu();this._openFreeBlessedLandTeleport();});
mMenu.querySelector("#ble-mm-home").addEventListener("click",()=>{closeMMenu();const hb=scr.querySelector("#ble-act-home");if (hb) hb.click();});
mMenu.querySelector("#ble-mm-exit").addEventListener("click",()=>{closeMMenu();this.close();});
scr.querySelector("#ble-zoom-out").addEventListener("click",()=>{this._adjustZoom(-0.15);});
scr.querySelector("#ble-zoom-lbl").addEventListener("click",()=>{this._setZoom(1.0);
this._syncBestiaryBtn();
this._syncGuHotbar(true);});
scr.querySelector("#ble-zoom-in").addEventListener("click",()=>{this._adjustZoom(0.15);});
scr.querySelector("#ble-btn-bag").addEventListener("click",()=>{if (global.vanCoQuickBag) global.vanCoQuickBag.open("bag");});
scr.querySelector("#ble-btn-aperture").addEventListener("click",()=>{if (global.vanCoQuickBag) global.vanCoQuickBag.open("gu");});
const tap=(sel,fn)=>{
const el=scr.querySelector(sel);
if (!el) return;
if (global.vanCoBindInstantTap) global.vanCoBindInstantTap(el,fn);
else el.addEventListener("click",fn);
};
tap("#ble-btn-collect",()=>this._interactOrHarvest());
tap("#ble-act-speed",()=>this._cycleSpeedMode());
tap("#ble-act-teleport",()=>this._openFreeBlessedLandTeleport());
tap("#ble-act-hit",()=>this._strikeNearbyRocks());
tap("#ble-act-jump",()=>this._triggerJump());
tap("#ble-act-dash",()=>this._triggerDash());
tap("#ble-act-bestiary",()=>this._openBestiaryModal());
tap("#ble-act-calamity",()=>{if (this.calamity) this.calamity.startDynamicCalamity();});
const bleHb=scr.querySelector("#ble-gu-hotbar");
if (bleHb) {
let lastBleHbTap=0;
const handleBleHbTap=(e)=>{
const btn=e.target&&e.target.closest?e.target.closest("button[data-gslot],button[data-kslot],button[data-ghslot]") :null;
if (!btn) return;
e.preventDefault();e.stopPropagation();
lastBleHbTap=performance.now();
const gSlot=btn.getAttribute("data-gslot");
const kSlot=btn.getAttribute("data-kslot");
const ghSlot=btn.getAttribute("data-ghslot");
if (gSlot!==null) this._castEquippedGuSlot(parseInt(gSlot,10));
else if (kSlot!==null) this._castEquippedKillerSlot(parseInt(kSlot,10));
else if (ghSlot!==null) {
const gh=this.sys&&this.sys.game&&this.sys.game.guHouse;
const idx=parseInt(ghSlot,10);
if (gh&&gh.getSlotConfig(idx)) gh.activateHouseSlot(idx,true);
else if (global.vanCoQuickBag) global.vanCoQuickBag.open("gu_house");
}
};
bleHb.addEventListener("pointerdown",(e)=>{if (e.pointerType==="mouse"&&e.button!==0) return;handleBleHbTap(e);},{passive:false});
bleHb.addEventListener("click",(e)=>{if (performance.now() - lastBleHbTap<420) {e.preventDefault();e.stopPropagation();return;}handleBleHbTap(e);});
}
scr.querySelector("#ble-act-reroll").addEventListener("click",()=>{
if (!this.sys) return;
this.sys.regenerateWorldSeed();
this._chunks.clear();
this._chunkProps.clear();
this._chunkWaterSpans.clear();
this._chunkCreatures.clear();
this._macroChunks.clear();
this._macroWaterSpans.clear();
this._ultraChunks.clear();
this._ultraWaterSpans.clear();
this._initWorldGenerator();
this.pl.x=0;this.pl.y=260;this.cam.x=0;this.cam.y=260;
this.floats.push({x:0,y:215,text:`🎲 Địa Mạch Mới (#${this.worldGen.seed % 100000})!`,color:"#ffd700",life:1.6,maxLife:1.6});
});
scr.querySelector("#ble-act-edge").addEventListener("click",()=>{
const targetX=Math.max(0,this.halfExtent - 140);
this.pl.x=targetX;this.pl.y=0;this.cam.x=targetX;this.cam.y=0;
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`⚡ Khiếu Bích Đông (${Math.round(this.halfExtentMeters)}m)!`,color:"#7ef7f0",life:1.5,maxLife:1.5});
});
scr.querySelector("#ble-act-home").addEventListener("click",()=>{this.pl.x=0;this.pl.y=260;this.cam.x=0;this.cam.y=260;});

this._canvas.addEventListener("wheel",(e)=>{
if (!this.active) return;
e.preventDefault();
this._adjustZoom(e.deltaY<0?0.10 :-0.10);
},{passive:false});
const bindBleHold=(btn,delta)=>{
if (!btn) return;
let ht=null;
const step=()=>this._adjustZoom(delta);
const stop=()=>{if (ht) {clearInterval(ht);ht=null;}};
btn.addEventListener("pointerdown",(e)=>{e.preventDefault();e.stopPropagation();step();stop();ht=setInterval(step,105);});
btn.addEventListener("pointerup",stop);btn.addEventListener("pointercancel",stop);btn.addEventListener("pointerleave",stop);
};
bindBleHold(scr.querySelector("#ble-qz-out"),-0.16);
bindBleHold(scr.querySelector("#ble-qz-in"),0.16);
const bleQzLbl=scr.querySelector("#ble-qz-lbl");
if (bleQzLbl) bleQzLbl.addEventListener("pointerdown",(e)=>{
e.preventDefault();e.stopPropagation();
const cur=this.cam.zoom||1.0;
const next=Math.abs(cur - 1.0)<0.08?0.45 :(cur<0.7?1.5 :1.0);
this._setZoom(next);
});

this._blePtrs=new Map();this._blePinchDist=0;this._blePinchZoom=1.0;this._blePinchGrace=0;
this._canvas.addEventListener("touchstart",(e)=>{
if (!this.active) return;
if (e.touches&&e.touches.length>=2) {
e.preventDefault();
const t0=e.touches[0];const t1=e.touches[1];
this._blePinchDist=Math.max(12,Math.hypot(t1.clientX - t0.clientX,t1.clientY - t0.clientY));
this._blePinchZoom=this.cam.zoom||1.0;
this._ptrDown=false;
this._blePinchGrace=performance.now() + 260;
}
},{passive:false});
this._canvas.addEventListener("touchmove",(e)=>{
if (!this.active) return;
if (e.touches&&e.touches.length>=2&&this._blePinchDist>10) {
e.preventDefault();
const t0=e.touches[0];const t1=e.touches[1];
const nd=Math.max(10,Math.hypot(t1.clientX - t0.clientX,t1.clientY - t0.clientY));
this._setZoom(this._blePinchZoom*Math.pow(nd / this._blePinchDist,1.22));
this._ptrDown=false;
this._blePinchGrace=performance.now() + 260;
}
},{passive:false});
this._canvas.addEventListener("touchend",(e)=>{
if (!e.touches||e.touches.length<2) this._blePinchDist=0;
},{passive:true});

this._canvas.addEventListener("pointerdown",(e)=>{
if (!this.active) return;
this._blurActiveControl();
e.preventDefault();
if (this._blePinchGrace&&performance.now()<this._blePinchGrace) return;
this._blePtrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
if (this._blePtrs.size>=2) {this._ptrDown=false;return;}
const rect=this._canvas.getBoundingClientRect();
const lx=e.clientX - rect.left;const ly=e.clientY - rect.top;
const mmBox=this._minimapRect;
if (mmBox&&lx>=mmBox.x&&lx<=mmBox.x + mmBox.sz&&ly>=mmBox.y&&ly<=mmBox.y + mmBox.sz) {
const fracX=(lx - mmBox.x) / Math.max(1,mmBox.sz);
const fracY=(ly - mmBox.y) / Math.max(1,mmBox.sz);
const wx=-this.halfExtent + fracX*(this.halfExtent*2);
const wy=-this.halfExtent + fracY*(this.halfExtent*2);
this._executeFreeBlessedTeleport(wx,wy,null);
this._ptrDown=false;
return;
}
this._ptrDown=true;
this._ptrX=lx;this._ptrY=ly;
this._strikeNearbyRocks();
});
this._canvas.addEventListener("pointermove",(e)=>{
if (!this.active) return;
if (this._blePinchDist>0) return;
const rect=this._canvas.getBoundingClientRect();
this._ptrX=e.clientX - rect.left;this._ptrY=e.clientY - rect.top;
});
const endP=(e)=>{
if (e&&this._blePtrs) this._blePtrs.delete(e.pointerId);
if (!this._blePtrs||this._blePtrs.size===0) this._ptrDown=false;
};
window.addEventListener("pointerup",endP);
window.addEventListener("pointercancel",endP);

window.addEventListener("keydown",(e)=>{
if (!this.active) return;
if (global.vanCoSettings&&(global.vanCoSettings.isOpen()||global.vanCoSettings.isListeningKey())) return;
if (global.vanCoQuickBag&&global.vanCoQuickBag.isOpen()) return;
if (global.vanCoTeleportMap&&global.vanCoTeleportMap.isOpen()) return;
const st=global.vanCoSettings;
const code=e.code;
const isK=(act,fb)=>st?st.isActionKey(act,code) :(code===fb);
this.keys[code]=true;
if (code==="Escape") {e.preventDefault();this.close();return;}
if (["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(code)) {this._blurActiveControl();e.preventDefault();}
if (isK("jump","Space")) {this._blurActiveControl();e.preventDefault();this._triggerJump();}
else if (isK("dash","KeyG")||code==="ShiftLeft") this._triggerDash();
else if (isK("interact","KeyE")) this._interactOrHarvest();
else if (code==="KeyJ") this._strikeNearbyRocks();
else if (code==="KeyF") this._cycleSpeedMode();
else if (code==="KeyT"&& !e.repeat) {e.preventDefault();this._openFreeBlessedLandTeleport();}
else if (isK("guHouseBoard","KeyN")&& !e.repeat) {e.preventDefault();const gh=this.sys&&this.sys.game&&this.sys.game.guHouse;if (gh) gh.toggleBoard(true);}
else if (isK("guHouseUlt","KeyU")&& !e.repeat) {e.preventDefault();const gh=this.sys&&this.sys.game&&this.sys.game.guHouse;if (gh) gh.triggerUltimate();}
else if (code==="Equal"||code==="NumpadAdd") {e.preventDefault();this._adjustZoom(0.10);}
else if (code==="Minus"||code==="NumpadSubtract") {e.preventDefault();this._adjustZoom(-0.10);}
else if (code==="Digit0"||code==="Numpad0") {e.preventDefault();this._setZoom(1.0);}
else if (!e.repeat) {
for (let s=0;s<8;s++) {
if (isK(`gu${s}`,`Digit${s + 1}`)) {e.preventDefault();this._castEquippedGuSlot(s);return;}
}
const kDefs=["KeyZ","KeyX","KeyC","KeyV"];
for (let k=0;k<4;k++) {
if (isK(`killer${k}`,kDefs[k])) {e.preventDefault();this._castEquippedKillerSlot(k);return;}
}
}
});
scr.addEventListener("click",(e)=>{
const btn=e.target&&e.target.closest?e.target.closest("button") :null;
if (btn&&typeof btn.blur==="function") btn.blur();
});
window.addEventListener("keyup",(e)=>{
this.keys[e.code]=false;
if (!this.active) return;
if (e.code==="Space") {
const ae=document.activeElement;
const aeTag=ae&&ae.tagName?ae.tagName.toLowerCase() :"";
if (aeTag!=="input"&&aeTag!=="textarea") {this._blurActiveControl();e.preventDefault();}
}
});
window.addEventListener("resize",()=>{if (this.active) this._handleResize();});
}
return scr;
}
}
BlessedLandExplorer._INTERNAL={CHUNK_PX,TILE_PX,CHUNK_TILES,MACRO_PX,MACRO_CANVAS_PX,MACRO_TILES,MACRO_TILE_PX,ULTRA_PX,ULTRA_CANVAS_PX,ULTRA_SAMPLES,ULTRA_CELL_WORLD,ULTRA_CELL_PX,SQM_PER_ACRE,PX_PER_METER,SPEED_MODES,_intHash};
global.BlessedLandExplorer=BlessedLandExplorer;
})(window);
