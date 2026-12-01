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

const mScale=(global.vanCoSettings&&global.vanCoSettings.getChunkScale()>=2)?1.5 :1;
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

_setZoom(zVal) {
const clamped=Math.max(0.05,Math.min(20.0,Number(zVal)||1.0));
this.cam.zoom=Number(clamped.toFixed(3));
const zEl=this._screen&&this._screen.querySelector("#ble-zoom-lbl");
if (zEl) zEl.textContent=`${Math.round(this.cam.zoom*100)}%`;
const qzEl=this._screen&&this._screen.querySelector("#ble-qz-lbl");
if (qzEl) qzEl.textContent=`${Math.round(this.cam.zoom*100)}%`;
return this.cam.zoom;
}
_adjustZoom(delta) {
const cur=this.cam.zoom||1.0;
const steps=Math.abs(delta) / 0.10;
const mult=delta>=0?Math.pow(1.18,steps) :Math.pow(1 / 1.18,steps);
return this._setZoom(cur*mult);
}
_getFlightInfo() {
const g=this.sys&&this.sys.game;
const gs=g&&g.guSystem;
if (gs&&typeof gs.getFlightSupportInfo==="function") {
return gs.getFlightSupportInfo();
}
return {canFly:false,maxModeIdx:0,bestGu:null,flyMult:1.0,flyStyle:"wings",flyColor:"#7ef7f0",reason:"🔒 Cần Cổ hỗ trợ bay để bay!"};
}
_syncSpeedBtn() {
const btn=this._screen&&this._screen.querySelector("#ble-act-speed");
if (!btn) return;
const fInfo=this._getFlightInfo();
if (!fInfo.canFly) this.speedModeIdx=0;
else if (this.speedModeIdx>1) this.speedModeIdx=1;
if (this.speedModeIdx>=1&&fInfo.canFly) {
btn.textContent=`🪽 Bay (x${fInfo.flyMult}) [F]`;
btn.style.borderColor=fInfo.flyColor||"#4ce6ff";
btn.style.color=fInfo.flyColor||"#4ce6ff";
} else if (this.pl&&this.pl.isSwimming) {
btn.textContent=fInfo.canFly?"🏊 Đang Bơi (Bấm [F] Bay)" :"🏊 Đang Bơi (🔒 Cần Cổ Bay)";
btn.style.borderColor="#4ce6ff";
btn.style.color="#7ef7f0";
} else if (!fInfo.canFly) {
btn.textContent="🚶 Đi Bộ (🔒 Cần Cổ Bay) [F]";
btn.style.borderColor="";
btn.style.color="";
} else {
btn.textContent="🚶 Đi Bộ (x1) [F]";
btn.style.borderColor="#7ef7c4";
btn.style.color="#7ef7c4";
}
}
_cycleSpeedMode() {
const fInfo=this._getFlightInfo();
this._cachedFlightInfo=fInfo;
if (!fInfo.canFly) {
this.speedModeIdx=0;
this._syncSpeedBtn();
this.floats.push({x:this.pl.x,y:this.pl.y - 36,text:"🔒 Cần Cổ Trùng hỗ trợ bay (Bạch Vũ Dực, Ngự Vân, Ngự Kiếm, Lôi Dực...)!",color:"#ff9f43",life:2.1,maxLife:2.1});
const g=this.sys&&this.sys.game;
if (g&&g.ui&&typeof g.ui.addLog==="function") g.ui.addLog(fInfo.reason,"warning");
return;
}
this.speedModeIdx=this.speedModeIdx===0?1 :0;
this._syncSpeedBtn();
if (this.speedModeIdx>=1) {
const guName=fInfo.bestGu?fInfo.bestGu.name :"Cổ Phi Hành";
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`🪽 Ngự Không Phi Hành x${fInfo.flyMult} (${guName})`,color:fInfo.flyColor||"#4ce6ff",life:1.5,maxLife:1.5});
if (global.vanCoSfx) global.vanCoSfx.play("dash");
} else {
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:"🚶 Đã hạ cánh — Đi Bộ (x1)",color:"#7ef7c4",life:1.1,maxLife:1.1});
}
}

_handleResize() {
if (!this._canvas|| !this._screen) return;
const isMob=document.body&&document.body.classList.contains("mobile-ui");
const wrap=this._screen.querySelector(".dream-stage-wrap");
const w=isMob?window.innerWidth :Math.max(320,(wrap?wrap.clientWidth :window.innerWidth) - 8);
const h=isMob?window.innerHeight :Math.max(240,(wrap?wrap.clientHeight :window.innerHeight - 130) - 8);
const dpr=global.vanCoSettings&&typeof global.vanCoSettings.getRenderDpr==="function"
?global.vanCoSettings.getRenderDpr()
:Math.min(2.5,window.devicePixelRatio||1);
this._dpr=dpr;
this._viewW=w;
this._viewH=h;
this._canvas.width=Math.round(w*dpr);
this._canvas.height=Math.round(h*dpr);
this._canvas.style.width=`${w}px`;
this._canvas.style.height=`${h}px`;
if (this._ctx) {
this._ctx.setTransform(dpr,0,0,dpr,0,0);
this._ctx.imageSmoothingEnabled=true;
try {this._ctx.imageSmoothingQuality=(global.vanCoSettings&&typeof global.vanCoSettings.getSmoothingQuality==="function")?global.vanCoSettings.getSmoothingQuality() :"low";} catch (e) {}
}
}

_spawnPasturePets() {
this.petCreatures=[];
const army=this.sys&&this.sys.game&&this.sys.game.beastArmy;
const plots=this.sys?this.sys.plots :[];
for (let i=0;i<plots.length;i++) {
const p=plots[i];
if (p&&p.typeId==="beast_pasture"&&p.beastUid&&army) {
const rec=army.getStoredBeast(p.beastUid);
if (rec) {
const pos=this._getBuildingWorldPos(i);
this.petCreatures.push({
typeId:rec.typeId||"green_wolf",name:rec.name,icon:rec.icon||"🐺",color:rec.color||"#5cc995",
x:pos.x + 24,y:pos.y + 18,homeX:pos.x,homeY:pos.y,
vx:0,vy:0,spd:72,timer:1.5,phase:i*1.3,faceDir:1,isPet:true,radius:16
});
}
}
}
// Spawn all Tamed Wildlife companions at their assigned plot (or central meadow)!
const tamedList=(this.sys&&Array.isArray(this.sys.tamedWildlife))?this.sys.tamedWildlife :[];
if (global.BlessedLandCreatures&&tamedList.length>0) {
for (let ti=0;ti<tamedList.length;ti++) {
const tw=tamedList[ti];
const sp=global.BlessedLandCreatures.getSpecies(tw.speciesId);
const hasPlot=(typeof tw.assignedPlotIdx==="number"&&this.sys.plots[tw.assignedPlotIdx]);
const basePos=hasPlot?this._getBuildingWorldPos(tw.assignedPlotIdx) :{x:0,y:20};
const ang=(Math.PI*2*ti)/Math.max(1,tamedList.length) + 0.4;
const rad=hasPlot?46 :(140 + (ti % 3)*55);
const tx=Math.round(basePos.x + Math.cos(ang)*rad);
const ty=Math.round(basePos.y + Math.sin(ang)*rad);
this.petCreatures.push({
speciesId:sp.id,name:sp.name,habitat:sp.habitat,rarity:sp.rarity,scale:sp.scale,
x:tx,y:ty,homeX:basePos.x,homeY:basePos.y,vx:0,vy:0,spd:sp.spd*0.85,
timer:ti*0.5,phase:ti*1.2,faceDir:Math.cos(ang)>=0?1 :-1,
isPet:false,isTamedCompanion:true,tamedLevel:tw.level||1,tamedUid:tw.uid,
radius:14,_ripCd:0
});
}
}
// Also populate 10 vibrant ambient sanctuary wildlife around the central meadow so the Blessed Land feels alive immediately!
if (global.BlessedLandCreatures) {
const starterIds=["bach_loc","ngoc_tho","thanh_diep","hoang_kim_phong","linh_ho","tien_hac","kim_tri","hoa_linh_vien","truc_hung","luc_khong_tuoc"];
for (let k=0;k<starterIds.length;k++) {
const sp=global.BlessedLandCreatures.getSpecies(starterIds[k]);
const ang=(Math.PI*2*k)/starterIds.length + 0.25;
const rad=210 + (k % 3)*75;
const sx=Math.cos(ang)*rad;
const sy=Math.sin(ang)*rad;
this.petCreatures.push({
speciesId:sp.id,name:sp.name,habitat:sp.habitat,rarity:sp.rarity,scale:sp.scale,
x:sx,y:sy,homeX:sx,homeY:sy,vx:0,vy:0,spd:sp.spd,
timer:k*0.6,phase:k*1.1,faceDir:Math.cos(ang)>=0?1 :-1,isPet:false,isSanctuaryWild:true,radius:13,_ripCd:0
});
}
}
}
_syncBestiaryBtn() {
const btn=this._screen&&this._screen.querySelector("#ble-act-bestiary");
if (!btn) return;
const cnt=(this.sys&&Array.isArray(this.sys.discoveredSpecies))?this.sys.discoveredSpecies.length :0;
const tot=global.BlessedLandCreatures?global.BlessedLandCreatures.SPECIES_LIST.length :20;
btn.textContent=`🐾 Đồ Giám (${cnt}/${tot})`;
}
_openBestiaryModal() {
const C=global.BlessedLandCreatures;
if (!C) return;
let modal=document.getElementById("ble-bestiary-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="ble-bestiary-modal";
modal.className="modal-backdrop hidden";
modal.style.position="fixed";
modal.style.zIndex="275";
modal.innerHTML=`
<div class="modal-window" style="max-width:860px;width:94vw;max-height:88dvh;display:flex;flex-direction:column;border-color:#5cc995;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
<div>
<h2 id="ble-bestiary-title" style="margin:0;color:#ffd700;font-size:17px;">🐾 Phúc Địa Bách Thú Đồ Giám (40 Loài Sinh Vật & Dị Thú)</h2>
<span class="sub-text" style="color:#7ef7c4;">Khám phá các sinh cảnh khác nhau trong Tiên Khiếu để gặp gỡ &amp; ghi nhận đủ 40 loài sinh vật &amp; dị thú!</span>
</div>
<button id="ble-bestiary-close" class="btn-mini btn-danger">✕ Đóng</button>
</div>
<div id="ble-bestiary-grid" class="ble-bestiary-grid" style="overflow-y:auto;padding:12px 14px;"></div>
</div>`;
document.body.appendChild(modal);
modal.querySelector("#ble-bestiary-close").addEventListener("click",()=>modal.classList.add("hidden"));
modal.addEventListener("click",(e)=>{if (e.target===modal) modal.classList.add("hidden");});
}
const discSet=new Set((this.sys&&Array.isArray(this.sys.discoveredSpecies))?this.sys.discoveredSpecies :[]);
const _ltB=(this.sys&&typeof this.sys.getLandTypeName==="function")?this.sys.getLandTypeName() :"Phúc Địa";modal.querySelector("#ble-bestiary-title").textContent=`🐾 ${_ltB} Bách Thú Đồ Giám (${discSet.size} / ${C.SPECIES_LIST.length} Loài Đã Gặp)`;
const bNames=global.VanCoBlessedLandBiomes||{};
const grid=modal.querySelector("#ble-bestiary-grid");
grid.innerHTML=C.SPECIES_LIST.map(sp=>{
const found=discSet.has(sp.id);
const habLbl=sp.habitat==="water"?"🌊 Thủy Sinh" :(sp.habitat==="air"?"🕊️ Phi Hành" :"🌿 Lục Địa");
const rCol=sp.rarity==="Linh Thú"?"#ffd700" :(sp.rarity==="Hiếm"?"#c278ff" :"#7ef7c4");
const bioText=sp.biomes.map(bid=>(bNames[bid]&&bNames[bid].name)||bid).join(", ");
return `
<div class="ble-bestiary-card ${found?"found" :""}" style="border-color:${found?rCol :"#3a3e47"};">
<canvas class="ble-bestiary-cv" data-spid="${sp.id}" width="92" height="74"></canvas>
<div class="ble-bestiary-info">
<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
<strong style="color:${found?rCol :"#d0d6dc"};font-size:12.5px;">${sp.name}</strong>
<span class="badge" style="border-color:${rCol};color:${rCol};font-size:9.5px;padding:1px 5px;">${sp.rarity}</span>
</div>
<div class="sub-text" style="font-size:10.5px;color:#7ef7f0;">${habLbl} • ${found?"✅ Đã gặp" :"🔍 Chưa gặp"}</div>
<div class="sub-text" style="font-size:10.5px;margin-top:2px;">${sp.desc}</div>
<div class="sub-text" style="font-size:10px;color:#7ef7c4;margin-top:2px;">✨ ${sp.ecoDesc||""}</div>
<div class="sub-text" style="font-size:10px;color:#b89758;margin-top:1px;">📍 ${bioText}</div>
</div>
</div>`;
}).join("");
grid.querySelectorAll(".ble-bestiary-cv").forEach(cv=>{
C.renderPortraitToCanvas(cv,cv.getAttribute("data-spid"));
});
modal.classList.remove("hidden");
if (global.vanCoSfx) global.vanCoSfx.play("click");
}

_getBuildingWorldPos(idx) {
const D=global.VanCoBlessedLandData;
const dims=(this.sys&&typeof this.sys.getGridDims==="function")?this.sys.getGridDims() :{cols:D.GRID_COLS,rows:D.GRID_ROWS};
const r=Math.floor(idx / dims.cols);
const c=idx % dims.cols;
return {x:(c - (dims.cols - 1)*0.5)*145,y:(r - (dims.rows - 1)*0.5)*135};
}

_blurActiveControl() {
try {
const ae=document.activeElement;
if (!ae||ae===document.body||typeof ae.blur!=="function") return;
const tag=ae.tagName?ae.tagName.toLowerCase() :"";
if (tag==="input"||tag==="textarea") return;
ae.blur();
} catch (err) {}
}

open() {
this._blurActiveControl();
if (this.sys&&typeof this.sys.isUnlocked==="function"&&!this.sys.isUnlocked()) {
const gg=this.sys.game;
if (gg&&gg.ui&&gg.ui.addLog) gg.ui.addLog(this.sys.getLockedMessage(),"warning");
return;
}
this._computeWorldExtent();
this._chunks.clear();
this._chunkProps.clear();
this._chunkWaterSpans.clear();
this._chunkCreatures.clear();
this._macroChunks.clear();
this._macroWaterSpans.clear();
this._ultraChunks.clear();
this._ultraWaterSpans.clear();
this._initWorldGenerator();
this.speedModeIdx=0;
this.pl={x:0,y:260,z:0,vz:0,jumpCount:0,maxJumps:1,spd:275,r:14,facing:"up",isMoving:false,isInWater:false,dashCd:0,_wRip:0};
this.cam={x:0,y:260,zoom:1.0};
this.leaves=[];this.ripples=[];this.floats=[];this.rockDebris=[];this.projectiles=[];this.aoeRings=[];this.guCooldowns={};this.killerCooldowns={};this.speedBuffTimer=0;this._lastHotbarSig="";this._nearbyWildSpecies=null;
if (this.calamity) this.calamity.reset();
this._spawnPasturePets();
this._prewarmChunksAround(0,260);
this.active=true;
this.keys={};this._ptrDown=false;

const scr=this._ensureDOM();
const ap=this.sys&&this.sys.game&&this.sys.game.aperture;
if (ap&&typeof ap.syncImmortalLandTitle==="function") ap.syncImmortalLandTitle();
const landType=(this.sys&&typeof this.sys.getLandTypeName==="function")?this.sys.getLandTypeName() :"Phúc Địa";
const landIcon=(this.sys&&typeof this.sys.getLandIcon==="function")?this.sys.getLandIcon() :"🏡";
const title=(ap&&ap.isImmortal)?`${ap.immortalAperture.gradeName}` :"Tiểu Linh Địa Không Khiếu";
const km2=(this.totalSqM / 1000000).toFixed(2);
const sideM=Math.round(this.sideMeters);
const halfM=Math.round(this.halfExtentMeters);
scr.querySelector("#ble-title").textContent=`${landIcon} ${title} — ${this.acres.toLocaleString("vi-VN")} mẫu (${km2} km²)`;
const exBtn=scr.querySelector("#ble-btn-exit");
if (exBtn) exBtn.textContent=`↩️ Rời ${landType}`;
const mmEl=document.getElementById("ble-mobile-menu-modal");
if (mmEl) {
const mmH=mmEl.querySelector(".m-modal-head strong");
if (mmH) mmH.textContent=`${landIcon} Menu ${landType}`;
const mmEx=mmEl.querySelector("#ble-mm-exit");
if (mmEx) mmEx.textContent=`↩️ Rời Khỏi ${landType}`;
}
scr.querySelector("#ble-sub").textContent=`Thế giới sinh ngẫu nhiên 100% (Mã Địa Mạch #${this.worldGen.seed % 100000}) • ${sideM.toLocaleString("vi-VN")}m × ${sideM.toLocaleString("vi-VN")}m (±${halfM.toLocaleString("vi-VN")}m) • [F] Bay (cần Cổ bay) • [T] Tự do dịch chuyển`;
const spBtn=scr.querySelector("#ble-act-speed");
this._syncSpeedBtn();
this._setZoom(1.0);
scr.classList.remove("hidden");
this._handleResize();

if (global.vanCoSettings&&typeof global.vanCoSettings.syncBgmForScreen==="function") {
global.vanCoSettings.syncBgmForScreen("hub");
}
const _gBleOpen=this.sys&&this.sys.game;
if (_gBleOpen&&_gBleOpen.combat&&typeof _gBleOpen.combat.attachExplorerBridge==="function") {
_gBleOpen.combat.attachExplorerBridge(this,"blessed_land");
}
this._lastTs=performance.now();
if (this._rafId) cancelAnimationFrame(this._rafId);
this._rafId=requestAnimationFrame((ts)=>this._loop(ts));
}


_getAimWorldPoint() {
if (this._canvas&&this._ptrX&&this._ptrY) {
const z=this.cam.zoom||1.0;
const viewW=(this._viewW||this._canvas.width) / z;
const viewH=(this._viewH||this._canvas.height) / z;
const camX=this.cam.x - viewW*0.5;
const camY=this.cam.y - viewH*0.5;
return {x:camX + this._ptrX / z,y:camY + this._ptrY / z};
}
const dirAng=global.CharacterArtRenderer?global.CharacterArtRenderer.angleFromFacing(this.pl.facing) :0;
return {x:this.pl.x + Math.cos(dirAng)*220,y:this.pl.y + Math.sin(dirAng)*220};
}

_castEquippedGuSlot(slotIdx) {
const g=this.sys&&this.sys.game;
const gs=g&&g.guSystem;
if (!gs) return false;
const gu=gs.getEquippedGuAt(slotIdx);
if (!gu) {
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`Ô ${slotIdx + 1} trống — Bấm [O] lắp Cổ!`,color:"#ff9f43",life:1.1,maxLife:1.1});
return false;
}
return this.castGuInstanceDirect(gu);
}

_getTeleportBase() {
const wg=this.worldGen;
if (!wg) return null;
const key=`${wg.seed}_${this.halfExtent}`;
if (!this._tpBase||this._tpBaseKey!==key) {
this._tpBase=wg.buildOverviewMinimap(this.halfExtent,224);
this._tpBaseKey=key;
}
return this._tpBase;
}

_findLandNear(wx,wy) {
if (!this._isWaterAtWorld(wx,wy)) return {x:wx,y:wy};
const lim=this.halfExtent - 40;
for (let r=48;r<=2400;r+=48) {
const steps=Math.max(8,Math.round(r/24));
for (let k=0;k<steps;k++) {
const a=(Math.PI*2*k)/steps;
const nx=Math.max(-lim,Math.min(lim,wx + Math.cos(a)*r));
const ny=Math.max(-lim,Math.min(lim,wy + Math.sin(a)*r));
if (!this._isWaterAtWorld(nx,ny)) return {x:nx,y:ny};
}
}
return {x:wx,y:wy};
}

_openFreeBlessedLandTeleport(customTitle=null) {
const tm=global.vanCoTeleportMap;
const wg=this.worldGen;
if (!tm||!wg) return false;
if (tm.isOpen()) return false;
this.keys={};this._ptrDown=false;
if (this._joy&&this._joy.reset) this._joy.reset();
const half=this.halfExtent;
const edge=Math.max(0,half - 140);
const ex=this;
const D=global.VanCoBlessedLandData;
tm.open({
title:customTitle||`✨ ${(this.sys&&this.sys.getSpiritName)?this.sys.getSpiritName() :"Địa Linh"} Thuấn Di — Dịch Chuyển Tự Do Trong ${(this.sys&&this.sys.getLandTypeName)?this.sys.getLandTypeName() :"Phúc Địa"}`,
subtitle:`Chủ nhân ${(this.sys&&this.sys.getLandTypeName)?this.sys.getLandTypeName() :"Phúc Địa"} (${this.acres.toLocaleString("vi-VN")} mẫu) • Tùy ý dịch chuyển mọi nơi miễn phí (0 Chân Nguyên)!`,
accent:"#7ef7c4",
player:{x:this.pl.x,y:this.pl.y},
bounds:half,
zoomable:true,
initialRange:half,
minRange:Math.min(half,600),
maxRange:half,
baseCanvas:this._getTeleportBase(),
legend:["<span style=\"color:#ffd700\">★</span> Trung tâm / Công trình","<span style=\"color:#7ef7f0\">■</span> Khiếu Bích","<span style=\"color:#ff8a8a\">◆</span> Mắt Bão"],
sample:(wx,wy)=>{
const s=wg.sampleTerrain(wx,wy);
return {water:!!s.isWater,name:s.biome?s.biome.name :""};
},
markers:()=>{
const out=[
{x:0,y:260,name:`Trung Tâm ${(this.sys&&this.sys.getLandTypeName)?this.sys.getLandTypeName() :"Phúc Địa"}`,icon:"🏯",color:"#ffd700",size:5,shape:"star"},
{x:edge,y:0,name:"Khiếu Bích Đông",icon:"🧭",color:"#7ef7f0",size:4},
{x:-edge,y:0,name:"Khiếu Bích Tây",icon:"🧭",color:"#7ef7f0",size:4},
{x:0,y:edge,name:"Khiếu Bích Nam",icon:"🧭",color:"#7ef7f0",size:4},
{x:0,y:-edge,name:"Khiếu Bích Bắc",icon:"🧭",color:"#7ef7f0",size:4}
];
const plots=ex.sys?ex.sys.plots :[];
if (D&&Array.isArray(plots)) {
for (let i=0;i<plots.length;i++) {
const p=plots[i];if (!p) continue;
const pos=ex._getBuildingWorldPos(i);
const tpl=D.getBuildingType(p.typeId);
out.push({x:pos.x,y:pos.y,name:`${tpl?tpl.name :"Ô"} Lv.${p.level||1}`,icon:tpl?tpl.icon :"🏡",color:tpl?tpl.color :"#5cc995",size:3.8,shape:"square",label:false});
}
}
const cal=ex.calamity&&ex.calamity.active;
if (cal&&cal.eyes) {
for (const eye of cal.eyes) {
if (eye.destroyed) continue;
out.push({x:eye.x,y:eye.y,name:"Mắt Bão",icon:"🌩️",color:eye.color||"#ff8a8a",size:4.5,shape:"diamond",labelAlways:true});
}
}
return out;
},
onConfirm:(t)=>this._executeFreeBlessedTeleport(t.x,t.y,t.marker)
});
return true;
}

_executeFreeBlessedTeleport(tx,ty,marker) {
if (!this.active||!Number.isFinite(tx)||!Number.isFinite(ty)) return false;
const lim=this.halfExtent - 24;
const nx=Math.max(-lim,Math.min(lim,tx));
const ny=Math.max(-lim,Math.min(lim,ty));
this.aoeRings.push({x:this.pl.x,y:this.pl.y,r:10,maxR:95,color:"#5cc995",life:0.5,maxLife:0.5});
this.pl.x=nx;this.pl.y=ny;this.pl._subX=0;this.pl._subY=0;
this.pl.z=0;this.pl.vz=0;this.pl.jumpCount=0;
this.cam.x=nx;this.cam.y=ny;
this._prewarmChunksAround(nx,ny);
this.aoeRings.push({x:nx,y:ny,r:12,maxR:120,color:"#7ef7c4",life:0.55,maxLife:0.55});
const dest=marker?marker.name :`(${Math.round(nx/PX_PER_METER).toLocaleString("vi-VN")}m, ${Math.round(ny/PX_PER_METER).toLocaleString("vi-VN")}m)`;
this.floats.push({x:nx,y:ny - 36,text:`✨ Thuấn Di ${(this.sys&&this.sys.getLandTypeName)?this.sys.getLandTypeName() :"Phúc Địa"} → ${dest}!`,color:"#7ef7c4",life:1.6,maxLife:1.6});
if (global.vanCoSfx) global.vanCoSfx.play("dash");
return true;
}

_openTeleportMap(gu,fullName) {
return this._openFreeBlessedLandTeleport(`🦋 ${fullName} — Tự Do Thuấn Di Trong ${(this.sys&&this.sys.getLandTypeName)?this.sys.getLandTypeName() :"Phúc Địa"}`);
}

_finishTeleport(gu,fullName,tx,ty,marker) {
return this._executeFreeBlessedTeleport(tx,ty,marker);
}

castGuInstanceDirect(gu) {
const g=this.sys&&this.sys.game;
if (!g|| !g.player|| !g.aperture|| !gu) return false;
const fullName=(global.GuSystem&&global.GuSystem.formatGuNameWithRank)?global.GuSystem.formatGuNameWithRank(gu) :gu.name;
if (gu.id==="dinh_tien_du_gu"&&global.vanCoTeleportMap) {
if (!gu.isRefined) {this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`[${gu.name}] chưa luyện hóa!`,color:"#ff9f43",life:1.2,maxLife:1.2});return false;}
if ((gu.hunger||0)<=0) {this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`[${gu.name}] đói (0%) — Cho ăn trong [O]!`,color:"#ff6b6b",life:1.3,maxLife:1.3});return false;}
return this._openTeleportMap(gu,fullName);
}
if (g.combat&&typeof g.combat.activateGuInstanceDirect==="function") {
if (!g.combat._explorerRef) g.combat.attachExplorerBridge(this,"blessed_land");
g.player.x=this.pl.x;g.player.y=this.pl.y;
const aim=this._getAimWorldPoint();
const ok=g.combat.activateGuInstanceDirect(gu,aim.x,aim.y);
if (ok) {
const lim=Math.max(28,(this.halfExtent||2000) - 28);
this.pl.x=Math.max(-lim,Math.min(lim,g.player.x));
this.pl.y=Math.max(-lim,Math.min(lim,g.player.y));
if (gu.type==="movement") this.speedBuffTimer=Math.max(this.speedBuffTimer,6.0);
if (global.vanCoSfx) global.vanCoSfx.play(gu.type==="movement"?"dash" :"reaction");
this._syncGuHotbar(true);
}
return ok;
}
return false;
}

castKillerMoveDirect(move) {
const g=this.sys&&this.sys.game;
if (!g|| !g.player|| !g.aperture|| !move) return false;
if (g.combat&&typeof g.combat.activateKillerMoveDirect==="function") {
if (!g.combat._explorerRef) g.combat.attachExplorerBridge(this,"blessed_land");
g.player.x=this.pl.x;g.player.y=this.pl.y;
const aim=this._getAimWorldPoint();
const ok=g.combat.activateKillerMoveDirect(move,aim.x,aim.y);
if (ok) {
const lim=Math.max(28,(this.halfExtent||2000) - 28);
this.pl.x=Math.max(-lim,Math.min(lim,g.player.x));
this.pl.y=Math.max(-lim,Math.min(lim,g.player.y));
if (global.vanCoSfx) global.vanCoSfx.play("breakthrough");
this._syncGuHotbar(true);
}
return ok;
}
return false;
}

_castEquippedKillerSlot(kIdx) {
const g=this.sys&&this.sys.game;
const gs=g&&g.guSystem;
if (!gs) return false;
const move=gs.getEquippedKillerMoveAt(kIdx);
if (!move) {
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`Ô Sát Chiêu ${["Z","X","C","V"][kIdx]} chưa gán!`,color:"#ff9f43",life:1.1,maxLife:1.1});
return false;
}
return this.castKillerMoveDirect(move);
}

_damageBlessedPropsInRadius(wx,wy,rad,power,rocksOnly=false) {
if (!rocksOnly&&this.calamity&&this.calamity.isActive()) this.calamity.damageEyesInRadius(wx,wy,rad,power);
const c0x=Math.floor((wx - rad - 24)/CHUNK_PX);
const c1x=Math.floor((wx + rad + 24)/CHUNK_PX);
const c0y=Math.floor((wy - rad - 24)/CHUNK_PX);
const c1y=Math.floor((wy + rad + 24)/CHUNK_PX);
if (this._isWaterAtWorld(wx,wy)&&this.ripples.length<30) {
this.ripples.push({x:wx,y:wy,r:8,maxR:44,life:0.55,maxLife:0.55});
}
for (let cy=c0y;cy<=c1y;cy++) {
for (let cx=c0x;cx<=c1x;cx++) {
const props=this._chunkProps.get(`${cx}_${cy}`);
if (!props) continue;
for (let i=0;i<props.length;i++) {
const pr=props[i];
if (pr.broken) continue;
const d=Math.hypot(pr.x - wx,pr.y - wy);
if (d>rad + 20) continue;
if (pr.isTree) {
pr.rustleTimer=0.45;
const lCol=(global.MapArtRenderer&&global.MapArtRenderer.getPropLeafColor)?global.MapArtRenderer.getPropLeafColor(pr.type) :"#5cc995";
if (this.leaves.length<40) {
for (let k=0;k<2;k++) this.leaves.push({x:pr.x + (Math.random() - 0.5)*24,y:pr.y - 24,vx:18 + Math.random()*24,vy:18 + Math.random()*18,col:lCol,life:1.0,maxLife:1.0});
}
} else if (pr.isRock) {
pr.hp -=Math.max(30,power*0.6);
pr.cracked=true;pr.hitFlash=0.14;
if (this.rockDebris.length<40) {
for (let k=0;k<4;k++) {
const a=Math.random()*Math.PI*2;const s=55 + Math.random()*120;
this.rockDebris.push({x:pr.x,y:pr.y - 6,vx:Math.cos(a)*s,vy:Math.sin(a)*s - 35,sz:3 + Math.random()*3,col:"#7f8783",life:0.5,maxLife:0.5});
}
}
if (pr.hp<=0) {
pr.broken=true;
const bonus=4 + Math.floor(Math.random()*8);
if (this.sys&&this.sys.game&&this.sys.game.player) this.sys.game.player.primevalStones +=bonus;
this.floats.push({x:pr.x,y:pr.y - 24,text:`💥 Vỡ Đá +${bonus}💎!`,color:"#ffd700",life:1.0,maxLife:1.0});
}
}
}
}
}
}

_syncGuHotbar(force=false) {
const bar=this._screen&&this._screen.querySelector("#ble-gu-hotbar");
const g=this.sys&&this.sys.game;
const gs=g&&g.guSystem;
if (!bar|| !gs) return;
const getGuCd=(id)=>Math.max(this.guCooldowns[id]||0,(g.combat&&typeof g.combat.getGuCooldownRemaining==="function")?g.combat.getGuCooldownRemaining(id) :0);
const getKmCd=(id)=>Math.max(this.killerCooldowns[id]||0,(g.combat&&typeof g.combat.getKillerMoveCooldownRemaining==="function")?g.combat.getKillerMoveCooldownRemaining(id) :0);
const sigParts=[];
for (let i=0;i<8;i++) {const gu=gs.getEquippedGuAt(i);sigParts.push(gu?`${gu.instanceId}:${Math.ceil(getGuCd(gu.instanceId)*10)}` :"_");}
for (let k=0;k<4;k++) {const mv=gs.getEquippedKillerMoveAt(k);sigParts.push(mv?`${mv.id}:${Math.ceil(getKmCd(mv.id)*10)}` :"_");}
const gh=g&&g.guHouse;
if (gh) sigParts.push(`${gh.isBoarded?1 :0}:${gh.activeSlotIdx}:${gh.equippedHouseSlots.join(",")}`);
const sig=sigParts.join("|");
if (!force&&this._lastHotbarSig===sig) return;
this._lastHotbarSig=sig;

const guBtns=[];
for (let i=0;i<8;i++) {
const gu=gs.getEquippedGuAt(i);const cd=gu?getGuCd(gu.instanceId) :0;
const art=gu?(global.vanCoGuArt?global.vanCoGuArt.renderImgHtml(gu,22,"gu-inline-art") :gu.icon) :"—";
guBtns.push(`<button class="ble-gu-slot ${gu?"filled" :"empty"} ${cd>0?"on-cd" :""}" data-gslot="${i}" title="${gu?gu.name :"Trống"}"><span class="ble-slot-k">${i + 1}</span><span class="ble-slot-art">${art}</span>${cd>0?`<span class="ble-slot-cd">${cd.toFixed(1)}s</span>` :""}</button>`);
}
const kmKeys=["Z","X","C","V"];const kmBtns=[];
for (let k=0;k<4;k++) {
const mv=gs.getEquippedKillerMoveAt(k);const cd=mv?getKmCd(mv.id) :0;
kmBtns.push(`<button class="ble-km-slot ${mv?"filled" :"empty"} ${cd>0?"on-cd" :""}" data-kslot="${k}" title="${mv?mv.name :"Chưa gán"}"><span class="ble-slot-k">${kmKeys[k]}</span><span class="ble-slot-art">${mv?(mv.icon||"⚡") :"—"}</span>${cd>0?`<span class="ble-slot-cd">${cd.toFixed(1)}s</span>` :""}</button>`);
}
const ghBtns=[];
if (gh) {
gh._autoFillSlotsIfEmpty();
for (let hi=0;hi<3;hi++) {
const hc=gh.getSlotConfig(hi);const isAct=Boolean(gh.isBoarded&&gh.activeSlotIdx===hi);
ghBtns.push(`<button class="ble-gh-slot ${hc?"filled" :"empty"} ${isAct?"is-boarded" :""}" data-ghslot="${hi}" title="${hc?hc.tpl.name :"Ô Cổ Ốc Trống"}"><span class="ble-slot-k">Ốc${hi + 1}</span><span class="ble-slot-art">${hc?hc.tpl.icon :"🏛️"}</span></button>`);
}
}
bar.innerHTML=`<div class="ble-slots-row">${guBtns.join("")}<span class="ble-slot-sep"></span>${kmBtns.join("")}${ghBtns.length?`<span class="ble-slot-sep"></span>${ghBtns.join("")}` :""}</div>`;
}

_triggerJump() {
if (this.pl.isSwimming||(this.pl.isInWater&&this.speedModeIdx===0&&this.pl.z<=2)) {
const nowMs=performance.now();
if (!this._lastSwimJumpMsg||nowMs - this._lastSwimJumpMsg>1200) {
this._lastSwimJumpMsg=nowMs;
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:"🏊 Đang bơi không thể nhảy!",color:"#4ce6ff",life:1.1,maxLife:1.1});
}
return;
}
if (this.pl.jumpCount>=1||this.pl.z>2) return;
this.pl.vz=365;
this.pl.z=Math.max(this.pl.z,2);
this.pl.jumpCount=1;
if (global.vanCoSfx) global.vanCoSfx.play("jump");
}

_triggerDash() {
if (this.pl.dashCd>0) return;
this.pl.dashCd=1.0;
let dx=0;let dy=0;
if (this.keys.KeyW||this.keys.ArrowUp) dy -=1;
if (this.keys.KeyS||this.keys.ArrowDown) dy +=1;
if (this.keys.KeyA||this.keys.ArrowLeft) dx -=1;
if (this.keys.KeyD||this.keys.ArrowRight) dx +=1;
const l=Math.hypot(dx,dy);
const a=l>0.1?Math.atan2(dy,dx) :(global.CharacterArtRenderer?global.CharacterArtRenderer.angleFromFacing(this.pl.facing) :0);
const spdM=(this.speedModeIdx>=1&&this._cachedFlightInfo)?this._cachedFlightInfo.flyMult :1.0;
const dist=140*Math.min(4,spdM);
this.pl.x=Math.max(-this.halfExtent + 24,Math.min(this.halfExtent - 24,this.pl.x + Math.cos(a)*dist));
this.pl.y=Math.max(-this.halfExtent + 24,Math.min(this.halfExtent - 24,this.pl.y + Math.sin(a)*dist));
if (global.vanCoSfx) global.vanCoSfx.play("dash");
}

_interactOrHarvest() {
if (this._nearbyWildSpecies) {
this._openWildlifeTamingModal(this._nearbyWildSpecies);
return;
}
const res=this.sys.collectAllYield();
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:res.success?"🌾 Thu Hoạch Thành Công!" :"Sản vật đang tích tụ...",color:res.success?"#7ef7c4" :"#ffd700",life:1.2,maxLife:1.2});
if (this.sys&&this.sys.game&&this.sys.game.ui) {
this.sys.game.ui.addLog(res.message,res.success?"loot" :"system");
this.sys.game.ui.updateHubTopbar();
}
}

_openWildlifeTamingModal(speciesId) {
const C=global.BlessedLandCreatures;
const g=this.sys&&this.sys.game;
const pl=g&&g.player;
if (!C|| !pl|| !this.sys) return;
const sp=C.getSpecies(speciesId);
if (!sp) return;

let modal=document.getElementById("ble-tame-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="ble-tame-modal";
modal.className="modal-backdrop hidden";
modal.style.position="fixed";
modal.style.zIndex="285";
modal.innerHTML=`
<div class="modal-window" style="max-width:500px;width:94vw;border-color:#7ef7c4;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;">
<h2 id="ble-tm-title" style="margin:0;font-size:16px;color:#ffd700;">💖 Thuần Dưỡng Linh Thú</h2>
<button id="ble-tm-close" class="btn-mini btn-danger">✕</button>
</div>
<div id="ble-tm-body" class="modal-body" style="padding:12px 14px;"></div>
</div>`;
document.body.appendChild(modal);
modal.querySelector("#ble-tm-close").addEventListener("click",()=>modal.classList.add("hidden"));
modal.addEventListener("click",(e)=>{if (e.target===modal) modal.classList.add("hidden");});
}

const renderTame=()=>{
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const foodId=sp.favoriteFood||"spirit_herb";
const foodMeta=itemDb[foodId]||{icon:"🌿",name:foodId};
const foodOwned=pl.getItemCount(foodId);
const prodMeta=sp.produceItemId&&sp.produceItemId!=="primeval_stone"?(itemDb[sp.produceItemId]||{icon:"📦",name:sp.produceItemId}) :null;
const stoneCost=sp.rarity==="Linh Thú"?95 :(sp.rarity==="Hiếm"?55 :30);
const tamedCnt=this.sys.getTamedWildlifeCount();

const yieldParts=[];
if (sp.bonusStonesPerMin>0) yieldParts.push(`+${sp.bonusStonesPerMin}💎/phút`);
if (prodMeta&&sp.produceRate>0) yieldParts.push(`+${sp.produceRate}x ${prodMeta.icon} ${prodMeta.name}/phút`);

modal.querySelector("#ble-tm-title").textContent=`💖 Thuần Dưỡng 【${sp.name}】 (${tamedCnt}/12)`;
const body=modal.querySelector("#ble-tm-body");
body.innerHTML=`
<div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">
<canvas id="ble-tm-cv" width="104" height="84" style="border-radius:8px;border:1.5px solid #d4af37;background:#091118;flex-shrink:0;"></canvas>
<div>
<strong style="color:#ffd700;font-size:14.5px;">${sp.name} <span class="badge" style="border-color:#7ef7c4;color:#7ef7c4;">${sp.rarity}</span></strong>
<p class="sub-text" style="font-size:11.5px;margin:4px 0;">${sp.desc}</p>
<div style="font-size:11.5px;color:#7ef7c4;">✨ <strong>Đặc tính sinh thái:</strong> ${sp.ecoDesc||""}</div>
<div style="font-size:11.5px;color:#ffd700;margin-top:2px;">🎁 <strong>Sản lượng tự động:</strong> ${yieldParts.join(" • ")||"Cộng hưởng sinh thái"}</div>
</div>
</div>
<div style="display:flex;flex-direction:column;gap:8px;">
<button id="ble-tm-food" class="btn-primary" style="padding:9px 12px;" ${foodOwned<1||tamedCnt>=12?"disabled" :""}>
${foodMeta.icon} Cho Ăn 1x ${foodMeta.name} Để Thuần Dưỡng (Đang có: ${foodOwned})
</button>
<button id="ble-tm-stone" class="btn-accent" style="padding:9px 12px;" ${pl.primevalStones<stoneCost||tamedCnt>=12?"disabled" :""}>
💎 Kết Tụ Linh Thực Thuần Dưỡng (-${stoneCost}💎 Nguyên Thạch)
</button>
<button id="ble-tm-harvest" class="btn-secondary" style="padding:7px 12px;">
🌾 Thu Hoạch Sản Vật ${(this.sys&&this.sys.getLandTypeName)?this.sys.getLandTypeName() :"Phúc Địa"} Thay Vì Thuần Dưỡng
</button>
</div>`;

C.renderPortraitToCanvas(body.querySelector("#ble-tm-cv"),sp.id);
const finishTame=(useStones)=>{
const res=this.sys.tameWildSpecies(sp.id,useStones);
this.floats.push({x:this.pl.x,y:this.pl.y - 38,text:res.message.slice(0,52),color:res.success?"#7ef7c4" :"#ff6b6b",life:1.8,maxLife:1.8});
if (g&&g.ui) {g.ui.addLog(res.message,res.success?"loot" :"warning");g.ui.updateHubTopbar();}
if (res.success) {
if (global.vanCoSfx) global.vanCoSfx.play("refine_ok");
this._spawnPasturePets();
this._syncBestiaryBtn();
modal.classList.add("hidden");
} else {
renderTame();
}
};
body.querySelector("#ble-tm-food").addEventListener("click",()=>finishTame(false));
body.querySelector("#ble-tm-stone").addEventListener("click",()=>finishTame(true));
body.querySelector("#ble-tm-harvest").addEventListener("click",()=>{
modal.classList.add("hidden");
const res=this.sys.collectAllYield();
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:res.success?"🌾 Thu Hoạch Thành Công!" :"Sản vật đang tích tụ...",color:res.success?"#7ef7c4" :"#ffd700",life:1.2,maxLife:1.2});
if (g&&g.ui) {g.ui.addLog(res.message,res.success?"loot" :"system");g.ui.updateHubTopbar();}
});
};
renderTame();
modal.classList.remove("hidden");
}

_strikeNearbyRocks() {
const px=this.pl.x;const py=this.pl.y;
if (this.calamity&&this.calamity.isActive()&&this.calamity.damageEyesInRadius(px,py,96,65)>0) return;
const cx=Math.floor(px / CHUNK_PX);const cy=Math.floor(py / CHUNK_PX);
for (let dy=-1;dy<=1;dy++) {
for (let dx=-1;dx<=1;dx++) {
const props=this._chunkProps.get(`${cx + dx}_${cy + dy}`);
if (!props) continue;
for (const pr of props) {
if (!pr.isRock||pr.broken) continue;
if (Math.hypot(pr.x - px,pr.y - py)<=78) {
pr.hp -=34;pr.cracked=true;pr.hitFlash=0.14;
for (let k=0;k<7;k++) {
const a=Math.random()*Math.PI*2;const spd=50 + Math.random()*120;
this.rockDebris.push({x:pr.x,y:pr.y - 6,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd - 35,sz:3 + Math.random()*3.5,col:"#7f8783",life:0.55,maxLife:0.55});
}
if (pr.hp<=0) {
pr.broken=true;
const bonus=4 + Math.floor(Math.random()*8);
if (this.sys&&this.sys.game&&this.sys.game.player) this.sys.game.player.primevalStones +=bonus;
this.floats.push({x:pr.x,y:pr.y - 24,text:`💥 Vỡ Đá +${bonus}💎!`,color:"#ffd700",life:1.1,maxLife:1.1});
} else {
this.floats.push({x:pr.x,y:pr.y - 22,text:"⛏️ Nứt Vỡ!",color:"#dce8f2",life:0.65,maxLife:0.65});
}
return;
}
}
}
}
}

_isBlockedByRock(nx,ny) {
if (this.pl.z>=20||this.speedModeIdx>=1) return false;
if (global.vanCoSettings&&global.vanCoSettings.getDetailRank()===0) return false;
const cx=Math.floor(nx / CHUNK_PX);const cy=Math.floor(ny / CHUNK_PX);
for (let dy=-1;dy<=1;dy++) {
for (let dx=-1;dx<=1;dx++) {
const props=this._chunkProps.get(`${cx + dx}_${cy + dy}`);
if (!props) continue;
for (const pr of props) {
if (pr.isRock&& !pr.broken&&Math.hypot(nx - pr.x,ny - pr.y)<(pr.radius + this.pl.r - 4)) {
return true;
}
}
}
}
return false;
}

_clearAllChunkCaches() {
for (const c of this._chunks.values()) {if (c) {c.width=0;c.height=0;}}
for (const c of this._macroChunks.values()) {if (c) {c.width=0;c.height=0;}}
for (const c of this._ultraChunks.values()) {if (c) {c.width=0;c.height=0;}}
this._chunks.clear();this._chunkProps.clear();this._chunkWaterSpans.clear();this._chunkCreatures.clear();
this._macroChunks.clear();this._macroWaterSpans.clear();this._ultraChunks.clear();this._ultraWaterSpans.clear();
this._waterPat=null;
}
_loop(ts) {
if (!this.active) {this._rafId=null;return;}
if (document.hidden) {
this._lastTs=ts;
this._rafId=requestAnimationFrame((nts)=>this._loop(nts));
return;
}
const rawMs=ts - this._lastTs;
const _stBl=global.vanCoSettings;
const minMs=(_stBl&&typeof _stBl.getFrameIntervalMs==="function")?_stBl.getFrameIntervalMs() :0;
if (minMs>0&&rawMs<minMs*0.92) {
this._rafId=requestAnimationFrame((nts)=>this._loop(nts));
return;
}
const dt=Math.min(0.06,Math.max(0.001,rawMs / 1000));
this._lastTs=ts;
if (_stBl&&typeof _stBl.reportFrameTiming==="function") _stBl.reportFrameTiming(rawMs);
if (!(global.vanCoTeleportMap&&global.vanCoTeleportMap.isOpen())) this._update(dt);
this._render(ts*0.001);
const _lowBl=Boolean(_stBl&&typeof _stBl.isLowEndMobile==="function"&&_stBl.isLowEndMobile());
this._hudTick +=dt;
if (this._hudTick>=(_lowBl?0.30 :0.16)) {
this._hudTick=0;
const cEl=this._screen&&this._screen.querySelector("#ble-coord");
if (cEl&&this.worldGen) {
const xm=Math.round(this.pl.x / PX_PER_METER);
const ym=Math.round(this.pl.y / PX_PER_METER);
const curBm=this.worldGen.sampleTerrain(this.pl.x,this.pl.y).biome;
const nextC=`📍 (${xm.toLocaleString("vi-VN")}m, ${ym.toLocaleString("vi-VN")}m) • ${curBm.name}`;
if (this._lastCoordStr!==nextC) {this._lastCoordStr=nextC;cEl.textContent=nextC;}
}
const eEl=this._screen&&this._screen.querySelector("#ble-ess-pill");
const gRef=this.sys&&this.sys.game;
if (gRef&&gRef.aperture&&gRef.player) {
const ap=gRef.aperture;const plO=gRef.player;
const hpCur=Math.max(0,Math.ceil(plO.hp||0));
const hpMax=Math.max(1,Math.ceil(plO.maxHp||100));
const hpPct=Math.max(0,Math.min(100,(plO.hp / hpMax)*100));
let shTot=0;
if (Array.isArray(plO.activeBuffs)) for (const bf of plO.activeBuffs) if (bf.shieldHp>0) shTot +=bf.shieldHp;
if (gRef.guHouse&&gRef.guHouse.isBoarded&&gRef.guHouse.shieldHp>0) shTot +=gRef.guHouse.shieldHp;
const shPct=Math.min(100,(shTot / hpMax)*100);
const essStr=ap.isImmortal?`🌟 ${Number((ap.immortalEssence&&ap.immortalEssence[ap.rank])||0).toFixed(1)} Tiên Nguyên` :`💧 ${Math.floor(ap.currentEssence||0)}% Chân Nguyên`;
const essPct=ap.isImmortal?100 :Math.max(0,Math.min(100,ap.currentEssence||0));
const nextE=`❤️ ${hpCur}/${hpMax} • ${ap.isImmortal?`🌟 ${Number((ap.immortalEssence&&ap.immortalEssence[ap.rank])||0).toFixed(1)}` :`💧 ${Math.floor(ap.currentEssence||0)}%`}`;
if (eEl&&this._lastEssStr!==nextE) {this._lastEssStr=nextE;eEl.textContent=nextE;}
const _isPseudoBle=typeof ap.isPseudoVenerable==="function"&&ap.isPseudoVenerable();
const hpSig=`${hpCur}/${hpMax}/${Math.round(shTot)}/${essStr}/${ap.rank}/${ap.subStage}`;
if (this._lastHpHudSig!==hpSig&&this._screen) {
this._lastHpHudSig=hpSig;
const rEl=this._screen.querySelector("#ble-hp-realm");
const tEl=this._screen.querySelector("#ble-hp-txt");
const fEl=this._screen.querySelector("#ble-hp-fill");
const sEl=this._screen.querySelector("#ble-sh-fill");
const efEl=this._screen.querySelector("#ble-ess-fill");
const esEl=this._screen.querySelector("#ble-ess-sub");
if (rEl) rEl.textContent=_isPseudoBle?"Á Tôn" :(ap.rank>=9?"9C Tôn" :`${ap.rank||6}C`);
if (tEl) tEl.textContent=`❤️ ${hpCur}/${hpMax}${shTot>0?` (+${Math.round(shTot)}🛡️)` :""}`;
if (fEl) fEl.style.width=`${hpPct.toFixed(1)}%`;
if (sEl) sEl.style.width=`${shPct.toFixed(1)}%`;
if (efEl) efEl.style.width=`${essPct.toFixed(1)}%`;
if (esEl) esEl.textContent=essStr;
}
}
this._syncGuHotbar(false);
}
this._rafId=requestAnimationFrame((nts)=>this._loop(nts));
}

_update(dt) {
const pl=this.pl;
const gRef=this.sys&&this.sys.game;
if (gRef&&gRef.aperture&&gRef.player) {
gRef.aperture.update(dt,gRef.player);
if (gRef.player.hp>0&&gRef.player.hp<gRef.player.maxHp&& !gRef.player.postDeathWounded&&gRef.guSystem&&typeof gRef.guSystem.getRolePassiveBonuses==="function") {
const _blReg=gRef.guSystem.getRolePassiveBonuses().hpRegenPctPerSec||0;
if (_blReg>0) gRef.player.hp=Math.min(gRef.player.maxHp,gRef.player.hp + gRef.player.maxHp*_blReg*dt);
}
}
if (gRef&&gRef.guHouse) gRef.guHouse.update(dt);
if (gRef&&gRef.combat&&typeof gRef.combat.syncExplorerFrame==="function") {
const _zB=this.cam.zoom||1.0;
const _vWB=(this._viewW||860)/_zB;const _vHB=(this._viewH||540)/_zB;
gRef.combat.syncExplorerFrame(dt,this.cam.x - _vWB*0.5,this.cam.y - _vHB*0.5,_vWB,_vHB,_zB);
}
if (this.speedBuffTimer>0) this.speedBuffTimer=Math.max(0,this.speedBuffTimer - dt);
for (const k of Object.keys(this.guCooldowns)) {
this.guCooldowns[k]=Math.max(0,this.guCooldowns[k] - dt);
if (this.guCooldowns[k]<=0) delete this.guCooldowns[k];
}
for (const k of Object.keys(this.killerCooldowns)) {
this.killerCooldowns[k]=Math.max(0,this.killerCooldowns[k] - dt);
if (this.killerCooldowns[k]<=0) delete this.killerCooldowns[k];
}
this._flightTick=(this._flightTick||0) - dt;
if (this._flightTick<=0|| !this._cachedFlightInfo) {
this._flightTick=0.25;
this._cachedFlightInfo=this._getFlightInfo();
if (this.speedModeIdx>this._cachedFlightInfo.maxModeIdx) {
this.speedModeIdx=this._cachedFlightInfo.maxModeIdx;
this._syncSpeedBtn();
if (this.speedModeIdx===0) this.floats.push({x:pl.x,y:pl.y - 34,text:"⚠️ Hết Cổ hỗ trợ bay — Đã hạ cánh!",color:"#ff9f43",life:1.6,maxLife:1.6});
} else {
this._syncSpeedBtn();
}
}
const spdMode=SPEED_MODES[this.speedModeIdx]||SPEED_MODES[0];
if (pl.dashCd>0) pl.dashCd=Math.max(0,pl.dashCd - dt);
if (pl.z>0||pl.vz!==0) {
pl.z +=pl.vz*dt;pl.vz -=980*dt;
if (pl.z<=0) {
pl.z=0;pl.vz=0;pl.jumpCount=0;
if (pl.isInWater) this.ripples.push({x:pl.x,y:pl.y + 8,r:6,maxR:38,life:0.5,maxLife:0.5});
}
}

pl.isInWater=(pl.z<=2&&this.speedModeIdx===0)&&this._isWaterAtWorld(pl.x,pl.y);
pl.isSwimming=pl.isInWater;

let mx=0;let my=0;
if (this.keys.KeyW||this.keys.ArrowUp) my -=1;
if (this.keys.KeyS||this.keys.ArrowDown) my +=1;
if (this.keys.KeyA||this.keys.ArrowLeft) mx -=1;
if (this.keys.KeyD||this.keys.ArrowRight) mx +=1;
if (mx===0&&my===0&&this._joy&&this._joy.active&&(Math.abs(this._joy.dx)>0.06||Math.abs(this._joy.dy)>0.06)) {
mx=this._joy.dx;my=this._joy.dy;
} else if (mx===0&&my===0&&this._ptrDown&&this._canvas) {
const dx=this._ptrX - (this._viewW||this._canvas.width)*0.5;const dy=this._ptrY - (this._viewH||this._canvas.height)*0.5;
const d=Math.hypot(dx,dy);
if (d>24) {mx=dx/d;my=dy/d;}
}
pl.isMoving=(mx!==0||my!==0);
if (pl.isMoving) {
const l=Math.hypot(mx,my)||1;mx /=l;my /=l;
pl.facing=global.CharacterArtRenderer?global.CharacterArtRenderer.facingFromVector(mx,my,pl.facing) :"down";
pl.walkPhase=(pl.walkPhase||0) + dt*(this.speedModeIdx>=1?13 :9.8);
const _baseSpdM=(this.speedModeIdx>=1&&this._cachedFlightInfo&&this._cachedFlightInfo.canFly)?this._cachedFlightInfo.flyMult :1.0;
const _blRoleB=(gRef&&gRef.guSystem&&typeof gRef.guSystem.getRolePassiveBonuses==="function")?gRef.guSystem.getRolePassiveBonuses() :null;
const _blSpdRoleM=(_blRoleB&&_blRoleB.explorerSpdMult)?_blRoleB.explorerSpdMult :1.0;
const mult=_baseSpdM*_blSpdRoleM*(this.speedBuffTimer>0?1.35 :1.0)*(pl.z>4?1.08 :(pl.isSwimming?0.68 :1.0));
pl._subX=(pl._subX||0) + mx*pl.spd*mult*dt;
pl._subY=(pl._subY||0) + my*pl.spd*mult*dt;
const rawCandX=pl.x + pl._subX;
if (rawCandX!==pl.x) {
const nx=Math.max(-this.halfExtent + 22,Math.min(this.halfExtent - 22,rawCandX));
const appliedX=nx - pl.x;
if (!this._isBlockedByRock(nx,pl.y)) {pl.x=nx;pl._subX -=appliedX;}
else pl._subX=0;
}
const rawCandY=pl.y + pl._subY;
if (rawCandY!==pl.y) {
const ny=Math.max(-this.halfExtent + 22,Math.min(this.halfExtent - 22,rawCandY));
const appliedY=ny - pl.y;
if (!this._isBlockedByRock(pl.x,ny)) {pl.y=ny;pl._subY -=appliedY;}
else pl._subY=0;
}

if (pl.isInWater) {
pl._wRip -=dt;
if (pl._wRip<=0) {pl._wRip=0.22;this.ripples.push({x:pl.x,y:pl.y + 9,r:4,maxR:24,life:0.46,maxLife:0.46});}
}
}

const pCX=Math.floor(pl.x / CHUNK_PX);const pCY=Math.floor(pl.y / CHUNK_PX);
const curProps=this._chunkProps.get(`${pCX}_${pCY}`);
if (curProps) {
for (const pr of curProps) {
if (pr.rustleTimer>0) pr.rustleTimer=Math.max(0,pr.rustleTimer - dt);
if (pr.hitFlash>0) pr.hitFlash=Math.max(0,pr.hitFlash - dt);
if (!pr.isTree&& !pr.isFlower) continue;
if (pr.leafCd>0) pr.leafCd -=dt;
const trigR=pr.isFlower?28 :48;
if (pl.isMoving&&pr.leafCd<=0&&Math.hypot(pl.x - pr.x,pl.y - pr.y)<trigR) {
pr.rustleTimer=0.45;pr.leafCd=0.85;
const lCol=(global.MapArtRenderer&&global.MapArtRenderer.getPropLeafColor)?global.MapArtRenderer.getPropLeafColor(pr.type) :"#5cc995";
if (this.leaves.length<36) {
for (let k=0;k<3;k++) {
this.leaves.push({x:pr.x + (Math.random() - 0.5)*28,y:pr.y - 26 + Math.random()*14,vx:16 + Math.random()*22,vy:18 + Math.random()*16,col:lCol,life:1.1,maxLife:1.1});
}
}
}
}
}

const camSpeed=this.speedModeIdx>=1?18 :11;
const camLerp=Math.min(1,dt*camSpeed);
this.cam.x +=(pl.x - this.cam.x)*camLerp;
this.cam.y +=(pl.y - this.cam.y)*camLerp;
if (Math.abs(pl.x - this.cam.x)<0.35) this.cam.x=pl.x;
if (Math.abs(pl.y - this.cam.y)<0.35) this.cam.y=pl.y;

const updCreature=(cr)=>{
cr.timer -=dt;
const distPl=Math.hypot(cr.x - pl.x,cr.y - pl.y);
// Auto-discover wild species into Bách Thú Đồ Giám when player approaches within 220px!
if (cr.speciesId&&distPl<220&&this.sys&&typeof this.sys.markSpeciesDiscovered==="function") {
if (this.sys.markSpeciesDiscovered(cr.speciesId)) {
const tot=global.BlessedLandCreatures?global.BlessedLandCreatures.SPECIES_LIST.length :20;
const cnt=this.sys.discoveredSpecies.length;
this.floats.push({x:cr.x,y:cr.y - 26,text:`🐾 Gặp loài mới: ${cr.name} (${cnt}/${tot})!`,color:"#ffd700",life:1.7,maxLife:1.7});
this._syncBestiaryBtn();
if (global.vanCoSfx) global.vanCoSfx.play("click");
}
}
// Gentle flee reaction for timid land wildlife when player rushes very close
if (!cr.isPet&&cr.habitat==="land"&&distPl<72&&pl.isMoving) {
const away=Math.atan2(cr.y - pl.y,cr.x - pl.x);
cr.vx=Math.cos(away)*cr.spd*1.25;
cr.vy=Math.sin(away)*cr.spd*1.25;
cr.timer=0.65;
} else if (cr.timer<=0) {
cr.timer=1.6 + Math.random()*2.6;
const a=Math.random()*Math.PI*2;
const idleChance=(cr.habitat==="air"||cr.habitat==="water")?0.12 :0.30;
cr.vx=Math.cos(a)*cr.spd*(Math.random()<idleChance?0 :0.82);
cr.vy=Math.sin(a)*cr.spd*(Math.random()<idleChance?0 :0.82);
}
const nextX=Math.max(-this.halfExtent + 40,Math.min(this.halfExtent - 40,cr.x + cr.vx*dt));
const nextY=Math.max(-this.halfExtent + 40,Math.min(this.halfExtent - 40,cr.y + cr.vy*dt));
// Habitat constraint: swimmers stay in water, land animals stay out of water, flyers roam freely!
if (cr.habitat==="water") {
if (this._isWaterAtWorld(nextX,nextY)) {
cr.x=nextX;cr.y=nextY;
cr._ripCd=(cr._ripCd||0) - dt;
if (cr._ripCd<=0&&Math.hypot(cr.vx,cr.vy)>16&&this.ripples.length<28) {
cr._ripCd=0.65;
this.ripples.push({x:cr.x,y:cr.y + 4,r:4,maxR:20,life:0.45,maxLife:0.45});
}
} else {
cr.vx= -cr.vx*0.8;cr.vy= -cr.vy*0.8;cr.timer=0.5;
}
} else if (cr.habitat==="land"||cr.isPet) {
if (!this._isWaterAtWorld(nextX,nextY)) {
cr.x=nextX;cr.y=nextY;
} else {
cr.vx= -cr.vx*0.8;cr.vy= -cr.vy*0.8;cr.timer=0.5;
}
} else {
cr.x=nextX;cr.y=nextY;
}
if (Math.hypot(cr.x - cr.homeX,cr.y - cr.homeY)>280) {
const a=Math.atan2(cr.homeY - cr.y,cr.homeX - cr.x);
cr.vx=Math.cos(a)*cr.spd*0.65;cr.vy=Math.sin(a)*cr.spd*0.65;
}
};
for (const cr of this.petCreatures) updCreature(cr);
for (let dy=-1;dy<=1;dy++) {
for (let dx=-1;dx<=1;dx++) {
const list=this._chunkCreatures.get(`${pCX + dx}_${pCY + dy}`);
if (list) for (const cr of list) updCreature(cr);
}
}

for (let i=this.ripples.length - 1;i>=0;i--) {this.ripples[i].life -=dt;if (this.ripples[i].life<=0) this.ripples.splice(i,1);}
for (let i=this.leaves.length - 1;i>=0;i--) {const l=this.leaves[i];l.x +=l.vx*dt;l.y +=l.vy*dt;l.life -=dt;if (l.life<=0) this.leaves.splice(i,1);}
for (let i=this.rockDebris.length - 1;i>=0;i--) {const d=this.rockDebris[i];d.x +=d.vx*dt;d.y +=d.vy*dt;d.vy +=320*dt;d.life -=dt;if (d.life<=0) this.rockDebris.splice(i,1);}
for (let i=this.projectiles.length - 1;i>=0;i--) {
const pr=this.projectiles[i];
if (!pr.trail) pr.trail=[];pr.trail.push({x:pr.x,y:pr.y});if (pr.trail.length>7) pr.trail.shift();
pr.x +=pr.vx*dt;pr.y +=pr.vy*dt;pr.life -=dt;
if (pr.life<=0|| !this._isInsideBoundary(pr.x,pr.y)) {this.projectiles.splice(i,1);continue;}
if (this.calamity&&this.calamity.isActive()&&this.calamity.damageEyesInRadius(pr.x,pr.y,pr.r + 12,pr.power)>0) {this.aoeRings.push({x:pr.x,y:pr.y,r:6,maxR:40,color:pr.color,life:0.25,maxLife:0.25});this.projectiles.splice(i,1);continue;}
// Hit interactive 2.5D rocks along projectile flight path!
const rcx=Math.floor(pr.x / CHUNK_PX);const rcy=Math.floor(pr.y / CHUNK_PX);
const dProps=this._chunkProps.get(`${rcx}_${rcy}`);
if (dProps) {
let hitRock=false;
for (let j=0;j<dProps.length;j++) {
const ob=dProps[j];
if (ob.isRock&& !ob.broken&&Math.hypot(ob.x - pr.x,ob.y - pr.y)<=ob.radius + pr.r) {
this._damageBlessedPropsInRadius(pr.x,pr.y,28,pr.power);
this.aoeRings.push({x:pr.x,y:pr.y,r:4,maxR:28,color:pr.color,life:0.25,maxLife:0.25});
hitRock=true;break;
}
}
if (hitRock) {this.projectiles.splice(i,1);continue;}
}
}
for (let i=this.aoeRings.length - 1;i>=0;i--) {
this.aoeRings[i].life -=dt;
if (this.aoeRings[i].life<=0) this.aoeRings.splice(i,1);
}
// Detect nearest wild creature for [E] Taming prompt
let nearSpId=null;let nearSpName="";let bestCrD=115;
const checkWild=(cr)=>{
if (!cr|| !cr.speciesId||cr.isTamedCompanion) return;
const d=Math.hypot(cr.x - pl.x,cr.y - pl.y);
if (d<bestCrD) {bestCrD=d;nearSpId=cr.speciesId;nearSpName=cr.name;}
};
for (const cr of this.petCreatures) checkWild(cr);
for (let dy=-1;dy<=1;dy++) {
for (let dx=-1;dx<=1;dx++) {
const list=this._chunkCreatures.get(`${pCX + dx}_${pCY + dy}`);
if (list) for (const cr of list) checkWild(cr);
}
}
this._nearbyWildSpecies=nearSpId;
const bBanner=this._screen&&this._screen.querySelector("#ble-interact-banner");
if (bBanner) {
if (nearSpId) {
bBanner.textContent=`💖 Gặp ${nearSpName} — Nhấn [E] (hoặc nút Thu Hoạch) để Thuần Dưỡng!`;
bBanner.classList.remove("hidden");
} else {
bBanner.classList.add("hidden");
}
}

if (this.calamity) this.calamity.update(dt);
for (let i=this.floats.length - 1;i>=0;i--) {this.floats[i].y -=36*dt;this.floats[i].life -=dt;if (this.floats[i].life<=0) this.floats.splice(i,1);}
}

_prewarmChunksAround(wx,wy) {
const tCX=Math.floor(wx / CHUNK_PX);
const tCY=Math.floor(wy / CHUNK_PX);
const isMob=document.body&&document.body.classList.contains("mobile-ui");
const rad=1;
for (let dy=-rad;dy<=rad;dy++) {
for (let dx=-rad;dx<=rad;dx++) {
this._getOrBuildChunk(tCX + dx,tCY + dy,true);
}
}
}

_render(t) {
const ctx=this._ctx;
const dpr=this._dpr||1;
ctx.setTransform(dpr,0,0,dpr,0,0);
const W=this._viewW||this._canvas.width;const H=this._viewH||this._canvas.height;
const z=this.cam.zoom;
const viewW=W / z;const viewH=H / z;
// 64-bit IEEE-754 double camera origin — subtracted in JS BEFORE sending anything to Canvas 2D (float32)!
const camX=this.cam.x - viewW*0.5;
const camY=this.cam.y - viewH*0.5;
const pl=this.pl;

ctx.fillStyle="#05070d";
ctx.fillRect(0,0,W,H);

ctx.save();
ctx.scale(z,z);

const isUltraWide=(z<0.14);
const isEagleEye=(z<0.42);
const isMobBle=document.body&&document.body.classList.contains("mobile-ui");
const padC=1;
const cStartX=Math.floor(camX / CHUNK_PX) - padC;
const cEndX=Math.floor((camX + viewW) / CHUNK_PX) + padC;
const cStartY=Math.floor(camY / CHUNK_PX) - padC;
const cEndY=Math.floor((camY + viewH) / CHUNK_PX) + padC;

const mStartX=Math.floor(camX / MACRO_PX);
const mEndX=Math.floor((camX + viewW) / MACRO_PX);
const mStartY=Math.floor(camY / MACRO_PX);
const mEndY=Math.floor((camY + viewH) / MACRO_PX);

const uStartX=Math.floor(camX / ULTRA_PX);
const uEndX=Math.floor((camX + viewW) / ULTRA_PX);
const uStartY=Math.floor(camY / ULTRA_PX);
const uEndY=Math.floor((camY + viewH) / ULTRA_PX);

if (!isEagleEye) {
const visCnt=(cEndX - cStartX + 1)*(cEndY - cStartY + 1);
const _stBlR=global.vanCoSettings;
const _lowBlR=Boolean(_stBlR&&typeof _stBlR.isLowEndMobile==="function"&&_stBlR.isLowEndMobile());
this._dynChunkCap=_lowBlR?Math.min(44,Math.max(visCnt + 10,28)) :Math.min(180,Math.max(visCnt + 24,isMobBle?56 :110));
const maxBuilds=_lowBlR?1 :(isMobBle?(pl&&pl.isMoving?3 :2) :(this.speedModeIdx>=1?5 :4));
const centerCX=(camX + viewW*0.5) / CHUNK_PX;
const centerCY=(camY + viewH*0.5) / CHUNK_PX;
const missing=[];

for (let cy=cStartY;cy<=cEndY;cy++) {
const dy=cy*CHUNK_PX - camY;
for (let cx=cStartX;cx<=cEndX;cx++) {
const ch=this._getOrBuildChunk(cx,cy,false);
if (ch) {
ctx.drawImage(ch,cx*CHUNK_PX - camX,dy,CHUNK_PX + 0.6,CHUNK_PX + 0.6);
} else {
missing.push({cx,cy,d2:(cx + 0.5 - centerCX)*(cx + 0.5 - centerCX) + (cy + 0.5 - centerCY)*(cy + 0.5 - centerCY)});
}
}
}
if (missing.length>0) {
if (missing.length>maxBuilds) missing.sort((a,b)=>a.d2 - b.d2);
for (let i=0;i<missing.length;i++) {
const m=missing[i];
if (i<maxBuilds) {
const built=this._getOrBuildChunk(m.cx,m.cy,true);
if (built) ctx.drawImage(built,m.cx*CHUNK_PX - camX,m.cy*CHUNK_PX - camY,CHUNK_PX + 0.6,CHUNK_PX + 0.6);
} else {
const x0=Math.max(-this.halfExtent,m.cx*CHUNK_PX);
const y0=Math.max(-this.halfExtent,m.cy*CHUNK_PX);
const x1=Math.min(this.halfExtent,(m.cx + 1)*CHUNK_PX);
const y1=Math.min(this.halfExtent,(m.cy + 1)*CHUNK_PX);
if (x1>x0&&y1>y0) {ctx.fillStyle="#11291e";ctx.fillRect(x0 - camX,y0 - camY,x1 - x0,y1 - y0);}
}
}
}
} else if (!isUltraWide) {
const maxMacroBuilds=isMobBle?2 :4;
const centerMX=(camX + viewW*0.5) / MACRO_PX;
const centerMY=(camY + viewH*0.5) / MACRO_PX;
const missingM=[];

for (let my=mStartY;my<=mEndY;my++) {
const dy=my*MACRO_PX - camY;
for (let mx=mStartX;mx<=mEndX;mx++) {
const mch=this._getOrBuildMacroChunk(mx,my,false);
if (mch) {
ctx.drawImage(mch,mx*MACRO_PX - camX,dy,MACRO_PX + 1.0,MACRO_PX + 1.0);
} else {
missingM.push({mx,my,d2:(mx + 0.5 - centerMX)*(mx + 0.5 - centerMX) + (my + 0.5 - centerMY)*(my + 0.5 - centerMY)});
}
}
}
if (missingM.length>0) {
if (missingM.length>maxMacroBuilds) missingM.sort((a,b)=>a.d2 - b.d2);
for (let i=0;i<missingM.length;i++) {
const m=missingM[i];
if (i<maxMacroBuilds) {
const built=this._getOrBuildMacroChunk(m.mx,m.my,true);
if (built) ctx.drawImage(built,m.mx*MACRO_PX - camX,m.my*MACRO_PX - camY,MACRO_PX + 1.0,MACRO_PX + 1.0);
} else {
const x0=Math.max(-this.halfExtent,m.mx*MACRO_PX);
const y0=Math.max(-this.halfExtent,m.my*MACRO_PX);
const x1=Math.min(this.halfExtent,(m.mx + 1)*MACRO_PX);
const y1=Math.min(this.halfExtent,(m.my + 1)*MACRO_PX);
if (x1>x0&&y1>y0) {ctx.fillStyle="#11291e";ctx.fillRect(x0 - camX,y0 - camY,x1 - x0,y1 - y0);}
}
}
}
} else {
const maxUltraBuilds=isMobBle?1 :2;
const centerUX=(camX + viewW*0.5) / ULTRA_PX;
const centerUY=(camY + viewH*0.5) / ULTRA_PX;
const missingU=[];
for (let uy=uStartY;uy<=uEndY;uy++) {
const dy=uy*ULTRA_PX - camY;
for (let ux=uStartX;ux<=uEndX;ux++) {
const uch=this._getOrBuildUltraChunk(ux,uy,false);
if (uch) {
ctx.drawImage(uch,ux*ULTRA_PX - camX,dy,ULTRA_PX + 2.0,ULTRA_PX + 2.0);
} else {
missingU.push({ux,uy,d2:(ux + 0.5 - centerUX)*(ux + 0.5 - centerUX) + (uy + 0.5 - centerUY)*(uy + 0.5 - centerUY)});
}
}
}
if (missingU.length>0) {
if (missingU.length>maxUltraBuilds) missingU.sort((a,b)=>a.d2 - b.d2);
for (let i=0;i<missingU.length;i++) {
const m=missingU[i];
if (i<maxUltraBuilds) {
const built=this._getOrBuildUltraChunk(m.ux,m.uy,true);
if (built) ctx.drawImage(built,m.ux*ULTRA_PX - camX,m.uy*ULTRA_PX - camY,ULTRA_PX + 2.0,ULTRA_PX + 2.0);
} else {
const x0=Math.max(-this.halfExtent,m.ux*ULTRA_PX);
const y0=Math.max(-this.halfExtent,m.uy*ULTRA_PX);
const x1=Math.min(this.halfExtent,(m.ux + 1)*ULTRA_PX);
const y1=Math.min(this.halfExtent,(m.uy + 1)*ULTRA_PX);
if (x1>x0&&y1>y0) {ctx.fillStyle="#11291e";ctx.fillRect(x0 - camX,y0 - camY,x1 - x0,y1 - y0);}
}
}
}
}

// Live Flowing Water Surface (100% Camera-Relative!)
const _detRank=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :3;
const _fxRank=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :3;
const wPat=_detRank>=2?this._getWaterPattern(ctx) :null;
if (wPat) {
ctx.save();
ctx.beginPath();
let hasW=false;
const collectW=(map,x0,x1,y0,y1)=>{
for (let y=y0;y<=y1;y++) {
for (let x=x0;x<=x1;x++) {
const spans=map.get(`${x}_${y}`);
if (!spans||spans.length===0) continue;
hasW=true;
for (let i=0;i<spans.length;i++) {const sp=spans[i];ctx.rect(sp.x - camX,sp.y - camY,sp.w,sp.h);}
}
}
};
if (!isEagleEye) collectW(this._chunkWaterSpans,cStartX,cEndX,cStartY,cEndY);
else if (!isUltraWide) collectW(this._macroWaterSpans,mStartX,mEndX,mStartY,mEndY);
else collectW(this._ultraWaterSpans,uStartX,uEndX,uStartY,uEndY);
if (hasW&&wPat) {
ctx.clip();
const wxOff=(((-camX + t*24) % 128) + 128) % 128;
const wyOff=(((-camY + Math.sin(t*0.9)*10) % 128) + 128) % 128;
ctx.translate(wxOff - 128,wyOff - 128);
ctx.fillStyle=wPat;
ctx.fillRect(0,0,viewW + 256,viewH + 256);
}
ctx.restore();
}

if (_detRank>=1) for (const rp of this.ripples) {
const ratio=rp.life / rp.maxLife;
const rad=rp.r + (rp.maxR - rp.r)*(1 - ratio);
ctx.save();ctx.globalAlpha=ratio*0.8;ctx.strokeStyle="#bff0ff";ctx.lineWidth=1.6;
ctx.beginPath();ctx.ellipse(rp.x - camX,rp.y - camY,rad,rad*0.55,0,0,Math.PI*2);ctx.stroke();ctx.restore();
}

// Viewport-Clipped Crystalline Aperture Boundary Wall (Khiếu Bích)
const he=this.halfExtent;
const vx0=Math.max(-he,camX - 40);const vx1=Math.min(he,camX + viewW + 40);
const vy0=Math.max(-he,camY - 40);const vy1=Math.min(he,camY + viewH + 40);
const drawWallEdge=(x1,y1,x2,y2)=>{
ctx.strokeStyle="#7ef7f0";ctx.lineWidth=7;ctx.globalAlpha=0.72 + Math.sin(t*2.5)*0.18;
ctx.beginPath();ctx.moveTo(x1 - camX,y1 - camY);ctx.lineTo(x2 - camX,y2 - camY);ctx.stroke();
ctx.strokeStyle="#ffd700";ctx.lineWidth=2;ctx.globalAlpha=0.9;
ctx.beginPath();ctx.moveTo(x1 - camX,y1 - camY);ctx.lineTo(x2 - camX,y2 - camY);ctx.stroke();
};
ctx.save();
if (vy0<= -he + 40&&vx1>vx0) drawWallEdge(vx0,-he,vx1,-he);
if (vy1>=he - 40&&vx1>vx0) drawWallEdge(vx0,he,vx1,he);
if (vx0<= -he + 40&&vy1>vy0) drawWallEdge(-he,vy0,-he,vy1);
if (vx1>=he - 40&&vy1>vy0) drawWallEdge(he,vy0,he,vy1);
ctx.restore();

// Player's Built Resource Point Buildings around (0,0)
const D=global.VanCoBlessedLandData;
const plots=this.sys?this.sys.plots :[];
for (let i=0;i<plots.length;i++) {
const p=plots[i];if (!p) continue;
const pos=this._getBuildingWorldPos(i);
if (pos.x<camX - 100||pos.x>camX + viewW + 100||pos.y<camY - 100||pos.y>camY + viewH + 100) continue;
const sx=pos.x - camX;const sy=pos.y - camY;
const tpl=D.getBuildingType(p.typeId);
ctx.fillStyle="rgba(0,0,0,0.42)";ctx.beginPath();ctx.ellipse(sx,sy + 18,44,18,0,0,Math.PI*2);ctx.fill();
ctx.fillStyle=tpl?tpl.bgCol :"#172922";ctx.strokeStyle=tpl?tpl.color :"#5cc995";ctx.lineWidth=2.2;
ctx.beginPath();ctx.ellipse(sx,sy,40,26,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.font="26px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(tpl?tpl.icon :"🏡",sx,sy - 4);
ctx.font="bold 11px Georgia";ctx.fillStyle="#ffd700";ctx.fillText(`${tpl?tpl.name :"Ô"} (Lv.${p.level||1})`,sx,sy - 34);
}

// Y-Sorted Dynamic Props, Wildlife, Pasture Pets & Player
const renderables=[{kind:"player",y:pl.y}];
for (const cr of this.petCreatures) {
if (cr.x<camX - 50||cr.x>camX + viewW + 50||cr.y<camY - 50||cr.y>camY + viewH + 50) continue;
renderables.push({kind:"creature",y:cr.y,cr});
}
if (!isEagleEye) {
for (let cy=cStartY;cy<=cEndY;cy++) {
for (let cx=cStartX;cx<=cEndX;cx++) {
const cList=this._chunkCreatures.get(`${cx}_${cy}`);
if (cList) {
for (let i=0;i<cList.length;i++) {
const cr=cList[i];
if (cr.x<camX - 40||cr.x>camX + viewW + 40||cr.y<camY - 40||cr.y>camY + viewH + 40) continue;
renderables.push({kind:"creature",y:cr.y,cr});
}
}
const props=this._chunkProps.get(`${cx}_${cy}`);
if (!props) continue;
if (_detRank===0) continue;
const _pStep=_detRank===1?2 :1;
for (let i=0;i<props.length;i+=_pStep) {
const pr=props[i];
if (pr.broken) continue;
if (pr.x<camX - 60||pr.x>camX + viewW + 60||pr.y<camY - 70||pr.y>camY + viewH + 70) continue;
renderables.push({kind:"prop",y:pr.y,pr});
}
}
}
}
if (renderables.length>1) renderables.sort((a,b)=>a.y - b.y);

const skins=(global.PlayerManager&&global.PlayerManager.CHARACTER_SKINS)||{};
const plObj=this.sys&&this.sys.game&&this.sys.game.player;
const mcSkin=(plObj&&typeof plObj.getSkinConfig==="function")?plObj.getSkinConfig() :skins.phuong_nguyen;
const ghCam={x:camX,y:camY};

for (const item of renderables) {
if (item.kind==="prop") {
if (global.MapArtRenderer&&typeof global.MapArtRenderer.drawDynamicProp==="function") {
global.MapArtRenderer.drawDynamicProp(ctx,item.pr,camX,camY,t,pl,z);
}
} else if (item.kind==="creature") {
const cr=item.cr;
if (cr.speciesId&&global.BlessedLandCreatures) {
global.BlessedLandCreatures.drawCreature(ctx,cr,t,z,camX,camY);
if (cr.isTamedCompanion&&z>=0.65) {
ctx.font="bold 10px Georgia";ctx.textAlign="center";
ctx.fillStyle="#7ef7c4";
ctx.fillText(`💖 Lv.${cr.tamedLevel||1} ${cr.name}`,cr.x - camX,cr.y - camY - (cr.habitat==="air"?29 :22));
} else if (z>=1.25||(cr.rarity==="Linh Thú"&&z>=0.75)) {
ctx.font="bold 9.5px Georgia";ctx.textAlign="center";
ctx.fillStyle=cr.rarity==="Linh Thú"?"#ffd700" :"#d8fff0";
ctx.fillText(cr.name,cr.x - camX,cr.y - camY - (cr.habitat==="air"?28 :21));
}
} else if (cr.isPet) {
const em=this.sys&&this.sys.game&&this.sys.game.enemies;
if (em&&typeof em._drawBeastArt==="function") {
ctx.save();ctx.translate(cr.x - camX,cr.y - camY);em._drawBeastArt(ctx,cr,t);ctx.restore();
} else if (global.BlessedLandCreatures) {
global.BlessedLandCreatures.drawCreature(ctx,{...cr,speciesId:"xich_diem_lang"},t,z,camX,camY);
}
ctx.font="bold 10px Georgia";ctx.textAlign="center";ctx.fillStyle="#7ef7c4";
ctx.fillText(cr.name,cr.x - camX,cr.y - camY - 22);
}
} else {
const ghRef=this.sys&&this.sys.game&&this.sys.game.guHouse;
if (ghRef&&ghRef.isBoarded&&global.GuHouseRenderer) {
global.GuHouseRenderer.renderGuHouseBack(ctx,ghRef,pl,ghCam);
}
const flyH=this.speedModeIdx>=1?18 :0;
const pz=Math.max(0,(pl.z||0) + flyH);
ctx.save();ctx.translate(pl.x - camX,pl.y - camY);
if (!pl.isSwimming) {
const shS=Math.max(0.42,1 - pz/130);
ctx.fillStyle=`rgba(0,0,0,${(0.44*shS).toFixed(2)})`;
ctx.beginPath();ctx.ellipse(0,14,12*shS,4.5*shS,0,0,Math.PI*2);ctx.fill();
}
ctx.translate(0,-pz);
if (plObj&&Array.isArray(plObj.activeBuffs)) {
const defB=plObj.activeBuffs.find(b=>b.shieldHp>0||(b.statMods&&b.statMods.def>0));
if (defB) {
ctx.strokeStyle=defB.visualColor||"#7ef7f0";ctx.lineWidth=2.0;ctx.globalAlpha=0.72;
ctx.beginPath();ctx.arc(0,-4,24,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
}
}
const _fInfo=this._cachedFlightInfo||this._getFlightInfo();
if (global.CharacterArtRenderer) {
ctx.scale(1.15,1.15);
global.CharacterArtRenderer.drawCharacter(ctx,mcSkin,{
bobY:0,
walkPhase:pl.walkPhase||0,
facing:pl.facing,
isMoving:pl.isMoving,
isSwimming:Boolean(pl.isSwimming),
isFlying:this.speedModeIdx>=1,
flyStyle:_fInfo.flyStyle||"cloud",
flyColor:_fInfo.flyColor||"#7ef7f0"
});
}
if (isEagleEye) {
ctx.strokeStyle="#ffd700";ctx.lineWidth=3.0 / Math.max(0.05,z);
ctx.beginPath();ctx.arc(0,-4,18 / Math.max(0.05,z),0,Math.PI*2);ctx.stroke();
}
ctx.restore();
if (ghRef&&ghRef.isBoarded&&global.GuHouseRenderer) {
global.GuHouseRenderer.renderGuHouseFront(ctx,ghRef,pl,ghCam);
}
}
}

if (_fxRank>=1) for (const lf of this.leaves) {
ctx.save();ctx.globalAlpha=lf.life/lf.maxLife;ctx.fillStyle=lf.col;
ctx.beginPath();ctx.ellipse(lf.x - camX,lf.y - camY,3.5,2,t*4,0,Math.PI*2);ctx.fill();ctx.restore();
}
if (_fxRank>=1) for (const rd of this.rockDebris) {
ctx.save();ctx.globalAlpha=rd.life/rd.maxLife;ctx.fillStyle=rd.col;
ctx.fillRect(rd.x - camX,rd.y - camY,rd.sz,rd.sz);ctx.restore();
}
const _exV=global.VanCoSkillVfx;
for (const ar of this.aoeRings) {
const ratio=Math.max(0,ar.life / ar.maxLife);
const rad=ar.r + (ar.maxR - ar.r)*(1 - ratio);
if (_exV&&typeof _exV.drawAoE==="function") _exV.drawAoE(ctx,ar,ar.x - camX,ar.y - camY,rad,1 - ratio,ratio*0.9,t);
else {ctx.save();ctx.globalAlpha=ratio*0.85;ctx.strokeStyle=ar.color;ctx.lineWidth=3.2;ctx.beginPath();ctx.arc(ar.x - camX,ar.y - camY,rad,0,Math.PI*2);ctx.stroke();ctx.restore();}
}
for (const pb of this.projectiles) {
if (_exV&&typeof _exV.drawProjectile==="function") {if (pb.trail&&pb.trail.length>1) _exV.drawProjectileTrail(ctx,{trail:pb.trail,color:pb.color,radius:pb.r||12},camX,camY);_exV.drawProjectile(ctx,{radius:pb.r||12,color:pb.color,path:pb.path,vfxShape:pb.vfxShape},pb.x - camX,pb.y - camY,Math.atan2(pb.vy||0,pb.vx||1),t);}
else {ctx.save();ctx.fillStyle=pb.color;ctx.beginPath();ctx.arc(pb.x - camX,pb.y - camY,pb.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#ffffff";ctx.lineWidth=1.4;ctx.stroke();ctx.restore();}
}
if (this.calamity) this.calamity.renderWorld(ctx,camX,camY,viewW,viewH,t,camX,camY);
ctx.font="bold 13px Georgia";ctx.textAlign="center";
for (const ft of this.floats) {
ctx.save();ctx.globalAlpha=ft.life/ft.maxLife;ctx.fillStyle=ft.color;ctx.fillText(ft.text,ft.x - camX,ft.y - camY);ctx.restore();
}
const _gBleVfx=this.sys&&this.sys.game;
if (_gBleVfx&&_gBleVfx.combat&&typeof _gBleVfx.combat.renderExplorerVfx==="function") {
_gBleVfx.combat.renderExplorerVfx(ctx,camX,camY,viewW,viewH,z,this._dpr||1,W);
}
ctx.restore();

// FULL-WORLD PROCEDURAL BIOME & RIVER MINIMAP HUD (displays unique non-repeating continents!)
const mmSz=(W<640)?102 :138;
const mmX=W - mmSz - 12;
const mmY=12;
this._minimapRect={x:mmX,y:mmY,sz:mmSz};
ctx.save();
if (this._overviewCanvas) {
ctx.drawImage(this._overviewCanvas,mmX,mmY,mmSz,mmSz);
} else {
ctx.fillStyle="rgba(6,12,18,0.86)";
ctx.fillRect(mmX,mmY,mmSz,mmSz);
}
ctx.strokeStyle="#7ef7f0";ctx.lineWidth=1.8;
ctx.strokeRect(mmX,mmY,mmSz,mmSz);
const span=this.halfExtent*2;
const toMMX=(wx)=>mmX + ((wx + this.halfExtent)/Math.max(1,span))*mmSz;
const toMMY=(wy)=>mmY + ((wy + this.halfExtent)/Math.max(1,span))*mmSz;
ctx.fillStyle="#ffd700";
ctx.fillRect(toMMX(0) - 2.5,toMMY(0) - 2.5,5,5);
const pmx=toMMX(this.pl.x);const pmy=toMMY(this.pl.y);
ctx.fillStyle="#ffffff";ctx.strokeStyle="#000000";ctx.lineWidth=1.2;
ctx.beginPath();ctx.arc(pmx,pmy,3.5,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.font="bold 9.5px Georgia";ctx.textAlign="center";ctx.fillStyle="#7ef7f0";
if (this.calamity) this.calamity.renderMinimapOverlay(ctx,toMMX,toMMY,mmX,mmY,mmSz);
ctx.fillText(`${this.acres.toLocaleString("vi-VN")} mẫu • #${this.worldGen?(this.worldGen.seed % 100000) :0}`,mmX + mmSz*0.5,mmY + mmSz + 12);
ctx.restore();
}

close() {
this.active=false;
const _gBleCls=this.sys&&this.sys.game;
if (_gBleCls&&_gBleCls.combat&&typeof _gBleCls.combat.detachExplorerBridge==="function") {
_gBleCls.combat.detachExplorerBridge();
}
if (this._rafId) {cancelAnimationFrame(this._rafId);this._rafId=null;}
this.keys={};
if (this._joy&&this._joy.reset) this._joy.reset();
if (this._screen) this._screen.classList.add("hidden");
const _bm=document.getElementById("ble-mobile-menu-modal");if (_bm) _bm.classList.add("hidden");
const _tm=document.getElementById("ble-tame-modal");if (_tm) _tm.classList.add("hidden");
const g=this.sys&&this.sys.game;
if (global.vanCoSettings&&global.vanCoSettings.isLowEndMobile&&global.vanCoSettings.isLowEndMobile()) {
this._clearAllChunkCaches();
global.vanCoSettings.flushAllGpuCaches(true);
}
if (g&&g.ui) {
g.ui.updateHubTopbar();
if (g.ui.activeHubTab==="tab-blessed-land") g.ui.renderBlessedLandTab();
}
}
}

global.BlessedLandExplorer=BlessedLandExplorer;
})(window);
