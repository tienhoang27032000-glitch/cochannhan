(function (global) {
"use strict";

// ==============================================================================
// FIVE REGIONS INFINITE OPEN-WORLD EXPLORER (v83)
// - Truly INFINITE in all 4 directions (-Infinity .. +Infinity, ZERO boundary walls!)
// - Non-repeating fBm + Domain Warping + Ridged Rivers + Archipelagos
// - Procedural Villages & Small Towns (NPCs, Free Inn Rest, Regional Merchant, Compass!)
// - 66 HD Swaying Trees, Flowers & Breakable 2.5D Rocks + 20 Hand-Drawn Wildlife Species
// - Native Retina HiDPI DPR + 3-Tier LOD (512px / 2048px / 8192px) + Zoom 5%–2000%
// - Full 1–8 Gu Casting, Z/X/C/V Killer Moves, 3-Slot Gu House Piloting, [I]/[O] QuickBag,
//   TouchJoystick & Centered Mobile ☰ Menu!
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
const PX_PER_METER=16;

const SPEED_MODES=[
{id:"walk",label:"🚶 Đi Bộ (x1)",mult:1.0,color:"#7ef7c4"},
{id:"fly",label:"🪽 Phi Hành",mult:3.5,color:"#4ce6ff"}
];

function _intHash(ix,iy,seed) {
const xh=Math.floor(ix / 4294967296) | 0;
const yh=Math.floor(iy / 4294967296) | 0;
let h=(Math.imul(ix | 0,374761393) + Math.imul(iy | 0,668265263) + Math.imul(xh,1103515245) + Math.imul(yh,1664525) + Math.imul(seed | 0,1442695041)) | 0;
h=(h ^ (h >>> 13)) | 0;
h=Math.imul(h,1274126177);
h=(h ^ (h >>> 16)) >>> 0;
return h / 4294967296;
}

class FiveRegionsExplorer {
constructor(sys) {
this.sys=sys;
this._screen=null;
this._canvas=null;
this._ctx=null;
this._rafId=null;
this._lastTs=0;
this._waterTex=null;
this._waterPat=null;
this._bound=false;
this.active=false;
this.regionId="nam_cuong";
this.regionCfg=null;
this.worldGen=null;
this.keys={};
this._ptrDown=false;
this._ptrX=0;
this._ptrY=0;
this._dpr=1;
this._viewW=960;
this._viewH=560;

this._chunks=new Map();
this._chunkProps=new Map();
this._chunkWaterSpans=new Map();
this._chunkCreatures=new Map();
this._macroChunks=new Map();
this._macroWaterSpans=new Map();
this._ultraChunks=new Map();
this._ultraWaterSpans=new Map();

this.speedModeIdx=0;
this.pl={x:0,y:0,z:0,vz:0,jumpCount:0,maxJumps:1,spd:275,r:14,facing:"down",isMoving:false,isInWater:false,dashCd:0,_wRip:0};
this.cam={x:0,y:0,zoom:1.0};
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
this._compassTarget=null;
this._nearbySettlement=null;
this._nearbyEncounter=null;
this.encounters=global.FiveRegionsEncounters?new global.FiveRegionsEncounters(this) :null;
this.auction=global.FiveRegionsAuction?new global.FiveRegionsAuction(this) :null;
this.siege=global.FiveRegionsSiege?new global.FiveRegionsSiege(this) :null;
this.innArena=global.FiveRegionsInnArena?new global.FiveRegionsInnArena(this) :null;
}

_clearAllChunkCaches() {
for (const c of this._chunks.values()) {if (c) {c.width=0;c.height=0;}}
for (const c of this._macroChunks.values()) {if (c) {c.width=0;c.height=0;}}
for (const c of this._ultraChunks.values()) {if (c) {c.width=0;c.height=0;}}
this._chunks.clear();
this._chunkProps.clear();
this._chunkWaterSpans.clear();
this._chunkCreatures.clear();
this._macroChunks.clear();
this._macroWaterSpans.clear();
this._ultraChunks.clear();
this._ultraWaterSpans.clear();
this._waterPat=null;
this._radarCanvas=null;
this._radarCenterX=null;
this._radarCenterY=null;
}

_getWaterPattern(ctx) {
if (this._waterPat) return this._waterPat;
const c=document.createElement("canvas");c.width=128;c.height=128;
const wctx=c.getContext("2d");
wctx.strokeStyle=(this.regionCfg&&this.regionCfg.waterWaveCol)||"rgba(155,248,255,0.28)";
wctx.lineWidth=2.4;wctx.lineCap="round";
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

_isWaterAtWorld(wx,wy) {
if (!this.worldGen) return false;
return this.worldGen.sampleTerrain(wx,wy).isWater;
}

// ============================================================================
// INFINITE UNBOUNDED 3-TIER HiDPI CHUNK BUILDERS (NO BOUNDARY CLAMPING!)
// ============================================================================
_getOrBuildChunk(cx,cy,allowBuild=true) {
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
off.width=Math.round(CHUNK_PX*cScale);
off.height=Math.round(CHUNK_PX*cScale);
const octx=off.getContext("2d");
if (cScale!==1) octx.scale(cScale,cScale);

const _detC=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :2;
const wg=this.worldGen;
const seed=wg.seed;
const worldX0=cx*CHUNK_PX;
const worldY0=cy*CHUNK_PX;
const startGX=cx*CHUNK_TILES;
const startGY=cy*CHUNK_TILES;

// Fetch any settlements overlapping this chunk so trees/rocks don't sprout inside town plazas!
const nearSettles=wg.getSettlementsNearRect(worldX0,worldY0,worldX0 + CHUNK_PX,worldY0 + CHUNK_PX);
const insideAnySettlement=(wx,wy)=>{
for (let i=0;i<nearSettles.length;i++) {
const st=nearSettles[i];
if (Math.hypot(wx - st.x,wy - st.y)<st.radius + 26) return true;
}
return false;
};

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
const valid=(lc<CHUNK_TILES);
const s=valid?sampleAt(lc,lr) :null;
const inSettle=valid&&insideAnySettlement(wx,wy);
const isW=Boolean(s&&s.isWater&& !inSettle);

if (isW&&runStart=== -1) runStart=lc;
else if (!isW&&runStart!== -1) {
spans.push({x:worldX0 + runStart*TILE_PX,y:worldY0 + lr*TILE_PX,w:(lc - runStart)*TILE_PX,h:TILE_PX});
runStart=-1;
}
if (!valid|| !s) continue;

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
const isDeep=wU&&wD&&wL&&wR&&s.isDeepWater;
octx.fillStyle=isDeep?(this.regionCfg.deepWaterCol||"#0b3a4d") :(this.regionCfg.waterCol||"#145c73");
octx.fillRect(lx,ly,TILE_PX,TILE_PX);

// Smooth rounded organic shorelines (warm sandy edge for Desert/Sea, mossy bank for Forests!)
const bankShadow=(this.regionId==="tay_mac"||this.regionId==="dong_hai")?"rgba(112,84,42,0.40)" :"rgba(22,38,30,0.46)";
if (!wU) {octx.fillStyle=bankShadow;octx.fillRect(lx,ly,TILE_PX,6);octx.fillStyle="rgba(175,248,255,0.34)";octx.fillRect(lx,ly + 6,TILE_PX,2);}
if (!wD) {octx.fillStyle="rgba(165,245,255,0.30)";octx.fillRect(lx,ly + TILE_PX - 4,TILE_PX,4);}
if (!wL) {octx.fillStyle=bankShadow;octx.fillRect(lx,ly,5,TILE_PX);}
if (!wR) {octx.fillStyle=bankShadow;octx.fillRect(lx + TILE_PX - 5,ly,5,TILE_PX);}

const cr=10;
const dryNb=(!wU?sampleAt(lc,lr - 1) :(!wD?sampleAt(lc,lr + 1) :(!wL?sampleAt(lc - 1,lr) :(!wR?sampleAt(lc + 1,lr) :null))));
const landCol=dryNb?(dryNb.isBeach?(this.regionCfg.beachCol||"#8c7848") :dryNb.biome.baseCol) :(this.regionCfg.backdropCol||"#153322");
octx.fillStyle=landCol;
if (!wU&& !wL) {octx.beginPath();octx.moveTo(lx,ly);octx.lineTo(lx + cr,ly);octx.quadraticCurveTo(lx,ly,lx,ly + cr);octx.closePath();octx.fill();}
if (!wU&& !wR) {octx.beginPath();octx.moveTo(lx + TILE_PX,ly);octx.lineTo(lx + TILE_PX - cr,ly);octx.quadraticCurveTo(lx + TILE_PX,ly,lx + TILE_PX,ly + cr);octx.closePath();octx.fill();}
if (!wD&& !wL) {octx.beginPath();octx.moveTo(lx,ly + TILE_PX);octx.lineTo(lx + cr,ly + TILE_PX);octx.quadraticCurveTo(lx,ly + TILE_PX,lx,ly + TILE_PX - cr);octx.closePath();octx.fill();}
if (!wD&& !wR) {octx.beginPath();octx.moveTo(lx + TILE_PX,ly + TILE_PX);octx.lineTo(lx + TILE_PX - cr,ly + TILE_PX);octx.quadraticCurveTo(lx + TILE_PX,ly + TILE_PX,lx + TILE_PX,ly + TILE_PX - cr);octx.closePath();octx.fill();}

if (!isDeep&&n1>0.955) props.push({x:wx,y:wy,type:"stone_lotus",isTree:false,isFlower:false,isRock:false,hp:10,maxHp:10});
if (n2>0.968&&chunkCreatures.length<4&&global.BlessedLandCreatures&&Array.isArray(bm.species)&&bm.species.length>0) {
const spId=bm.species[Math.floor(n3*bm.species.length) % bm.species.length];
const sp=global.BlessedLandCreatures.getSpecies(spId);
chunkCreatures.push({
speciesId:sp.id,name:sp.name,habitat:sp.habitat,rarity:sp.rarity,scale:sp.scale,
x:wx,y:wy,homeX:wx,homeY:wy,vx:0,vy:0,spd:sp.spd,
timer:n3*2.5,phase:n1*6.28,faceDir:n1>0.5?1 :-1,radius:12,_ripCd:0
});
}
} else {
// Per-tile organic ground color & smooth desert dune waves (ZERO harsh checkerboard!)
const isDesertDunes=(this.regionId==="tay_mac"&&s.biomeId==="golden_dunes");
const isSand=Boolean(s.isBeach||isDesertDunes);
if (inSettle&&s.isWater) {
octx.fillStyle=this.regionCfg.backdropCol||"#8c7848";
} else if (isDesertDunes) {
// Continuous flowing wind-sculpted golden sand dune shading!
const duneWave=Math.sin(wx*0.0085 + wy*0.0042 + s.elev*4.5);
octx.fillStyle=duneWave>0.32?"#bd9654" :(duneWave< -0.35?"#9c773e" :"#ad8648");
} else {
octx.fillStyle=s.isBeach?(this.regionCfg.beachCol||"#8c7848") :(n1>0.52?bm.baseCol :bm.altCol);
}
octx.fillRect(lx,ly,TILE_PX,TILE_PX);

if (_detC>=1) {
if (isDesertDunes) {
const duneRidge=Math.sin(wx*0.0085 + wy*0.0042 + s.elev*4.5);
if (duneRidge>0.55) {
octx.strokeStyle="rgba(255,232,175,0.28)";octx.lineWidth=1.4;
octx.beginPath();octx.moveTo(lx,ly + 16);octx.quadraticCurveTo(lx + 16,ly + 11,lx + TILE_PX,ly + 16);octx.stroke();
} else if (n2>0.72) {
octx.fillStyle="rgba(245,215,150,0.14)";
octx.beginPath();octx.ellipse(lx + 16,ly + 16,13,6,0.22,0,Math.PI*2);octx.fill();
}
} else {
if (n2>0.55) {
octx.fillStyle=isSand?"rgba(235,205,135,0.14)" :(s.biomeId==="frost_tundra"?"rgba(220,245,255,0.14)" :"rgba(255,255,255,0.04)");
octx.beginPath();octx.ellipse(lx + 16,ly + 16,14,9,n1*3.14,0,Math.PI*2);octx.fill();
}
if (n1>0.62&& !isSand&&s.biomeId!=="frost_tundra") {
octx.strokeStyle=this.regionId==="bac_nguyen"&&s.biomeId==="golden_steppe"?"rgba(218,195,88,0.42)" :"rgba(78,175,112,0.44)";
octx.lineWidth=1.1;
const gx0=lx + 7 + n2*16;const gy0=ly + 15 + n3*10;
octx.beginPath();octx.moveTo(gx0,gy0);octx.lineTo(gx0 - 3,gy0 - 7);octx.moveTo(gx0,gy0);octx.lineTo(gx0 + 3,gy0 - 6);octx.stroke();
}
}
}

// Spawn Rich Trees, Swaying Flowers, Breakable 2.5D Rocks & Wildlife (outside village/town footprints!)
if (!inSettle) {
const nearWater=sampleAt(lc + 1,lr).isWater||sampleAt(lc - 1,lr).isWater||sampleAt(lc,lr + 1).isWater||sampleAt(lc,lr - 1).isWater;
const fDens=wg.sampleForestDensity(wx,wy);
const rDens=wg.sampleRockDensity(wx,wy);

if (_detC===0) {
if (n2>0.964&&chunkCreatures.length<4&&global.BlessedLandCreatures&&Array.isArray(bm.species)&&bm.species.length>0) {
const spId=bm.species[Math.floor(n3*bm.species.length) % bm.species.length];
const sp=global.BlessedLandCreatures.getSpecies(spId);
chunkCreatures.push({speciesId:sp.id,name:sp.name,habitat:sp.habitat,rarity:sp.rarity,scale:sp.scale,x:wx,y:wy,homeX:wx,homeY:wy,vx:0,vy:0,spd:sp.spd,timer:n1*2.5,phase:n3*6.28,faceDir:n1>0.5?1 :-1,radius:13,_ripCd:0});
}
} else if (nearWater&&n1>0.85&&s.biomeId!=="frost_tundra") {
const bankTree=(this.regionId==="tay_mac"||this.regionId==="dong_hai")?"desert_palm" :"weeping_willow";
props.push({x:wx,y:wy,type:bankTree,isTree:true,isFlower:false,isRock:false,swayPhase:n2*6.28,rustleTimer:0,leafCd:0});
} else if (!s.isBeach&&n1>(isDesertDunes?0.958 :(fDens>0.12?0.84 :(fDens> -0.15?0.935 :0.975)))) {
const tPool=bm.trees;
const tType=tPool[Math.floor(n3*tPool.length) % tPool.length];
props.push({x:wx + (n2 - 0.5)*16,y:wy + (n1 - 0.5)*14,type:tType,isTree:true,isFlower:false,isRock:false,swayPhase:n2*6.28,rustleTimer:0,leafCd:0});
} else if (n2>(s.biomeId==="mountain_crag"||s.biomeId==="red_canyon"?0.89 :(isDesertDunes?0.945 :(rDens>0.15?0.93 :0.97)))) {
const rPool=bm.rocks;
const rType=rPool[Math.floor(n3*rPool.length) % rPool.length];
props.push({x:wx + (n1 - 0.5)*10,y:wy + (n2 - 0.5)*10,type:rType,isTree:false,isFlower:false,isRock:true,radius:18,hp:60,maxHp:60,cracked:false,hitFlash:0,broken:false});
} else if (!s.isBeach&&n1>(isDesertDunes?0.80 :0.75)&&n1<=0.825&&Array.isArray(bm.flowers)&&bm.flowers.length>0) {
const flPool=bm.flowers;
const flType=flPool[Math.floor(n3*flPool.length) % flPool.length];
props.push({x:wx + (n2 - 0.5)*14,y:wy + (n1 - 0.5)*12,type:flType,isTree:false,isFlower:true,isRock:false,swayPhase:n2*6.28,rustleTimer:0,leafCd:0});
} else if (n1>0.825&&n1<=0.855&&Array.isArray(bm.ground)&&bm.ground.length>0) {
const gPool=bm.ground;
const gType=gPool[Math.floor(n3*gPool.length) % gPool.length];
if (global.MapArtRenderer&&typeof global.MapArtRenderer.renderProp==="function") {
global.MapArtRenderer.renderProp(octx,lx + 16,ly + 16,gType,0);
}
} else if (n2>0.964&&chunkCreatures.length<4&&global.BlessedLandCreatures&&Array.isArray(bm.species)&&bm.species.length>0) {
const spId=bm.species[Math.floor(n3*bm.species.length) % bm.species.length];
const sp=global.BlessedLandCreatures.getSpecies(spId);
chunkCreatures.push({
speciesId:sp.id,name:sp.name,habitat:sp.habitat,rarity:sp.rarity,scale:sp.scale,
x:wx,y:wy,homeX:wx,homeY:wy,vx:0,vy:0,spd:sp.spd,
timer:n1*2.5,phase:n3*6.28,faceDir:n1>0.5?1 :-1,radius:13,_ripCd:0
});
}
}
}
}
}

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
off.width=Math.round(MACRO_CANVAS_PX*mScale);
off.height=Math.round(MACRO_CANVAS_PX*mScale);
const octx=off.getContext("2d");
if (mScale!==1) octx.scale(mScale,mScale);

const wg=this.worldGen;
const seed=wg.seed;
const worldX0=mx*MACRO_PX;
const worldY0=my*MACRO_PX;
const startGX=mx*MACRO_TILES;
const startGY=my*MACRO_TILES;
const spans=[];

for (let lr=0;lr<MACRO_TILES;lr++) {
const gy=startGY + lr;
const wy=gy*TILE_PX + 16;
const ly=lr*MACRO_TILE_PX;
let runStart=-1;
for (let lc=0;lc<=MACRO_TILES;lc++) {
const gx=startGX + lc;
const wx=gx*TILE_PX + 16;
const valid=(lc<MACRO_TILES);
const s=valid?wg.sampleTerrain(wx,wy) :null;
const isW=Boolean(s&&s.isWater);

if (isW&&runStart=== -1) runStart=lc;
else if (!isW&&runStart!== -1) {
spans.push({x:worldX0 + runStart*TILE_PX,y:worldY0 + lr*TILE_PX,w:(lc - runStart)*TILE_PX,h:TILE_PX});
runStart=-1;
}
if (!valid|| !s) continue;

const lx=lc*MACRO_TILE_PX;
const n1=_intHash(gx,gy,seed + 17);
const bm=s.biome;
if (isW) {
octx.fillStyle=s.isDeepWater?(this.regionCfg.deepWaterCol||"#0b3a4d") :(this.regionCfg.waterCol||"#145c73");
octx.fillRect(lx,ly,MACRO_TILE_PX,MACRO_TILE_PX);
} else {
octx.fillStyle=s.isBeach?(this.regionCfg.beachCol||"#8c7848") :(n1>0.52?bm.baseCol :bm.altCol);
octx.fillRect(lx,ly,MACRO_TILE_PX,MACRO_TILE_PX);
const fDens=wg.sampleForestDensity(wx,wy);
if (!s.isBeach&&n1>(fDens>0.12?0.84 :0.945)&& !(this.regionId==="tay_mac"&&s.biomeId==="golden_dunes")) {
octx.fillStyle="rgba(255,255,255,0.12)";
octx.beginPath();octx.arc(lx + 4,ly + 4,3.6,0,Math.PI*2);octx.fill();
}
}
}
}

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
const wg=this.worldGen;
const seed=wg.seed;
const worldX0=ux*ULTRA_PX;
const worldY0=uy*ULTRA_PX;
const spans=[];

for (let lr=0;lr<ULTRA_SAMPLES;lr++) {
const wy=worldY0 + lr*ULTRA_CELL_WORLD + ULTRA_CELL_WORLD*0.5;
const ly=lr*ULTRA_CELL_PX;
let runStart=-1;
for (let lc=0;lc<=ULTRA_SAMPLES;lc++) {
const wx=worldX0 + lc*ULTRA_CELL_WORLD + ULTRA_CELL_WORLD*0.5;
const valid=(lc<ULTRA_SAMPLES);
const s=valid?wg.sampleTerrain(wx,wy) :null;
const isW=Boolean(s&&s.isWater);

if (isW&&runStart=== -1) runStart=lc;
else if (!isW&&runStart!== -1) {
spans.push({x:worldX0 + runStart*ULTRA_CELL_WORLD,y:worldY0 + lr*ULTRA_CELL_WORLD,w:(lc - runStart)*ULTRA_CELL_WORLD,h:ULTRA_CELL_WORLD});
runStart=-1;
}
if (!valid|| !s) continue;

const lx=lc*ULTRA_CELL_PX;
const n1=_intHash(ux*ULTRA_SAMPLES + lc,uy*ULTRA_SAMPLES + lr,seed + 43);
const bm=s.biome;
if (isW) {
octx.fillStyle=s.isDeepWater?(this.regionCfg.deepWaterCol||"#0b3a4d") :(this.regionCfg.waterCol||"#145c73");
} else {
octx.fillStyle=s.isBeach?(this.regionCfg.beachCol||"#8c7848") :(n1>0.52?bm.baseCol :bm.altCol);
}
octx.fillRect(lx,ly,ULTRA_CELL_PX,ULTRA_CELL_PX);
}
}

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

// ============================================================================
// DOM & EVENT BINDING
// ============================================================================
_ensureDOM() {
if (this._screen) return this._screen;
const D=global.VanCoFiveRegionsData;
let scr=document.getElementById("five-regions-screen");
if (!scr) {
const regOpts=D.FIVE_REGIONS_ORDER.map(rid=>{
const rc=D.getRegionConfig(rid);
return `<option value="${rid}">${rc.icon} ${rc.name}</option>`;
}).join("");
scr=document.createElement("div");
scr.id="five-regions-screen";
scr.className="dream-realm-screen hidden";
scr.innerHTML=`
<div class="dream-topbar" style="border-color:#ffd700;">
<div class="dream-top-title">
<strong id="fr-title" style="color:#ffd700;font-size:15px;">🌍 Ngũ Vực Du Ngoạn</strong>
<span id="fr-sub" class="sub-text" style="color:#7ef7c4;">Thế giới vô hạn mọi phía — Khám phá Làng, Thành Thị, Sinh Vật &amp; Cảnh Quan</span>
</div>
<div class="dream-top-stats">
<select id="fr-region-select" class="btn-mini" style="background:#0f1724;color:#ffd700;border-color:#d4af37;font-weight:bold;">${regOpts}</select>
<span id="fr-ess-pill" class="badge" style="border-color:#7ef7c4;color:#7ef7c4;">❤️ 100</span>
<span id="fr-coord" class="badge" style="border-color:#4ce6ff;color:#4ce6ff;">📍 (0m, 0m)</span>
<button id="fr-zoom-out" class="btn-mini">➖</button>
<button id="fr-zoom-lbl" class="btn-mini" style="min-width:48px;color:#ffd700;">100%</button>
<button id="fr-zoom-in" class="btn-mini">➕</button>
<button id="fr-btn-bag" class="btn-mini btn-secondary">🎒 [I]</button>
<button id="fr-btn-ap" class="btn-mini btn-accent">☯️ [O]</button>
<button id="fr-btn-m-gu" class="btn-mini btn-accent ble-mobile-only">🪲 Cổ</button>
<button id="fr-btn-m-menu" class="btn-mini btn-primary ble-mobile-only">☰</button>
<button id="fr-btn-exit" class="btn-danger" style="padding:5px 10px;font-size:11.5px;">↩️ Rời Vực</button>
</div>
</div>
<div class="dream-stage-wrap">
<div class="exp-hp-hud" id="fr-hp-hud">
<div class="exp-hp-row"><span id="fr-hp-realm" class="exp-hp-realm">1C</span><span id="fr-hp-txt" class="exp-hp-txt">❤️ 100/100</span></div>
<div class="exp-bar-track"><div id="fr-hp-fill" class="exp-bar-fill hp" style="width:100%;"></div><div id="fr-sh-fill" class="exp-bar-fill sh" style="width:0%;"></div></div>
<div class="exp-bar-track ess-track"><div id="fr-ess-fill" class="exp-bar-fill ess" style="width:100%;"></div></div>
<div id="fr-ess-sub" class="exp-ess-sub">💧 100%</div>
</div>
<div class="m-quick-zoom-pill" id="fr-quick-zoom-pill">
<button id="fr-qz-out" title="Thu nhỏ">➖</button>
<button id="fr-qz-lbl" class="mqz-lbl" title="Chạm đổi nhanh tầm nhìn">100%</button>
<button id="fr-qz-in" title="Phóng to">➕</button>
</div>
<canvas id="fiveRegionsCanvas"></canvas>
<div id="fr-interact-banner" class="fr-interact-banner hidden"></div>
</div>
<div id="fr-gu-hotbar" class="ble-gu-hotbar"></div>
<div class="dream-action-bar">
<button id="fr-act-speed" class="btn-primary dream-act-btn">🚶 Đi Bộ (x1) [F]</button>
<button id="fr-act-interact" class="btn-accent dream-act-btn">🏘️ Giao Lưu Làng/Thành [E]</button>
<button id="fr-act-hit" class="btn-secondary dream-act-btn">⛏️ Đập Đá [Click/J]</button>
<button id="fr-act-jump" class="btn-secondary dream-act-btn">🦘 Nhảy [SPACE]</button>
<button id="fr-act-dash" class="btn-secondary dream-act-btn">💨 Lướt [G]</button>
<button id="fr-act-compass" class="btn-secondary dream-act-btn">🧭 Tìm Thành Thị</button>
<button id="fr-act-reroll" class="btn-secondary dream-act-btn">🎲 Đổi Địa Mạch</button>
</div>
`;
document.body.appendChild(scr);
}

let frMenuModal=document.getElementById("fr-mobile-menu-modal");
if (!frMenuModal) {
frMenuModal=document.createElement("div");
frMenuModal.id="fr-mobile-menu-modal";
frMenuModal.className="m-modal-backdrop hidden";
frMenuModal.innerHTML=`
<div class="m-modal-card">
<div class="m-modal-head">
<strong>🌍 Menu Ngũ Vực Vô Hạn</strong>
<button id="fr-mm-close" class="btn-mini btn-danger">✕</button>
</div>
<div class="m-modal-zoom-row">
<span>🔍 Tầm Nhìn:</span>
<button id="fr-mm-zout" class="btn-mini">➖</button>
<button id="fr-mm-zrst" class="btn-mini" style="color:#ffd700;min-width:52px;">100%</button>
<button id="fr-mm-zin" class="btn-mini">➕</button>
</div>
<div class="m-modal-grid">
<button id="fr-mm-bag" class="btn-secondary">🎒 Kho Đồ [I]</button>
<button id="fr-mm-ap" class="btn-accent">☯️ Khiếu &amp; Cổ [O]</button>
<button id="fr-mm-gh" class="btn-secondary">🏛️ Cổ Ốc (3 Ô)</button>
<button id="fr-mm-compass" class="btn-primary">🧭 Tìm Làng/Thành</button>
<button id="fr-mm-reroll" class="btn-secondary">🎲 Đổi Địa Mạch</button>
<button id="fr-mm-home" class="btn-secondary">🏡 Về Điểm Khởi Đầu</button>
<button id="fr-mm-exit" class="btn-danger" style="grid-column:1/-1;">↩️ Rời Khỏi Ngũ Vực</button>
</div>
</div>`;
document.body.appendChild(frMenuModal);
}

this._screen=scr;
this._canvas=scr.querySelector("#fiveRegionsCanvas");
if (!this._joy&&global.TouchJoystick) {
const sw=scr.querySelector(".dream-stage-wrap");
if (sw) this._joy=new global.TouchJoystick(sw,{id:"fr-vjoy",label:"Du Ngoạn"});
}
this._ctx=this._canvas.getContext("2d",{alpha:false})||this._canvas.getContext("2d");

if (!this._bound) {
this._bound=true;
scr.querySelector("#fr-btn-exit").addEventListener("click",()=>this.close());
scr.querySelector("#fr-region-select").addEventListener("change",(e)=>{if (e.currentTarget&&typeof e.currentTarget.blur==="function") e.currentTarget.blur();this.open(e.target.value);});
scr.querySelector("#fr-zoom-out").addEventListener("click",()=>this._adjustZoom(-0.15));
scr.querySelector("#fr-zoom-lbl").addEventListener("click",()=>this._setZoom(1.0));
scr.querySelector("#fr-zoom-in").addEventListener("click",()=>this._adjustZoom(0.15));
scr.querySelector("#fr-btn-bag").addEventListener("click",()=>{if (global.vanCoQuickBag) global.vanCoQuickBag.open("bag");});
scr.querySelector("#fr-btn-ap").addEventListener("click",()=>{if (global.vanCoQuickBag) global.vanCoQuickBag.open("gu");});
const tap=(sel,fn)=>{
const el=scr.querySelector(sel);
if (!el) return;
if (global.vanCoBindInstantTap) global.vanCoBindInstantTap(el,fn);
else el.addEventListener("click",fn);
};
tap("#fr-act-speed",()=>this._cycleSpeedMode());
tap("#fr-act-interact",()=>this._interactNearbySettlement());
tap("#fr-act-hit",()=>this._strikeNearbyRocks());
tap("#fr-act-jump",()=>this._triggerJump());
tap("#fr-act-dash",()=>this._triggerDash());
tap("#fr-act-compass",()=>this._pingNearestSettlement());
const frHb=scr.querySelector("#fr-gu-hotbar");
if (frHb) {
let lastHbTap=0;
const handleHbTap=(e)=>{
const btn=e.target&&e.target.closest?e.target.closest("button[data-gslot],button[data-kslot],button[data-ghslot]") :null;
if (!btn) return;
e.preventDefault();e.stopPropagation();
lastHbTap=performance.now();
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
frHb.addEventListener("pointerdown",(e)=>{if (e.pointerType==="mouse"&&e.button!==0) return;handleHbTap(e);},{passive:false});
frHb.addEventListener("click",(e)=>{if (performance.now() - lastHbTap<420) {e.preventDefault();e.stopPropagation();return;}handleHbTap(e);});
}
scr.querySelector("#fr-act-reroll").addEventListener("click",(e)=>{
if (e&&e.currentTarget&&typeof e.currentTarget.blur==="function") e.currentTarget.blur();
if (!this.sys) return;
this.sys.rerollSeed(this.regionId);
this.open(this.regionId);
this.floats.push({x:this.pl.x,y:this.pl.y - 30,text:`🎲 Địa Mạch Mới (${this.regionCfg.name})!`,color:"#ffd700",life:1.6,maxLife:1.6});
});

// Mobile menu modal bindings
const mZLbl=frMenuModal.querySelector("#fr-mm-zrst");
const closeMM=()=>frMenuModal.classList.add("hidden");
scr.querySelector("#fr-btn-m-menu").addEventListener("click",()=>{
if (mZLbl) mZLbl.textContent=`${Math.round((this.cam.zoom||1)*100)}%`;
frMenuModal.classList.remove("hidden");
});
tap("#fr-btn-m-gu",()=>{
const hb=scr.querySelector("#fr-gu-hotbar");
if (hb) hb.classList.toggle("m-hb-open");
});
frMenuModal.querySelector("#fr-mm-close").addEventListener("click",closeMM);
frMenuModal.addEventListener("click",(e)=>{if (e.target===frMenuModal) closeMM();});
frMenuModal.querySelector("#fr-mm-zout").addEventListener("click",()=>{const z=this._adjustZoom(-0.15);if (mZLbl) mZLbl.textContent=`${Math.round(z*100)}%`;});
frMenuModal.querySelector("#fr-mm-zrst").addEventListener("click",()=>{const z=this._setZoom(1.0);if (mZLbl) mZLbl.textContent=`${Math.round(z*100)}%`;});
frMenuModal.querySelector("#fr-mm-zin").addEventListener("click",()=>{const z=this._adjustZoom(0.15);if (mZLbl) mZLbl.textContent=`${Math.round(z*100)}%`;});
frMenuModal.querySelector("#fr-mm-bag").addEventListener("click",()=>{closeMM();if (global.vanCoQuickBag) global.vanCoQuickBag.open("bag");});
frMenuModal.querySelector("#fr-mm-ap").addEventListener("click",()=>{closeMM();if (global.vanCoQuickBag) global.vanCoQuickBag.open("gu");});
frMenuModal.querySelector("#fr-mm-gh").addEventListener("click",()=>{closeMM();if (global.vanCoQuickBag) global.vanCoQuickBag.open("gu_house");});
frMenuModal.querySelector("#fr-mm-compass").addEventListener("click",()=>{closeMM();this._pingNearestSettlement();});
frMenuModal.querySelector("#fr-mm-reroll").addEventListener("click",()=>{closeMM();scr.querySelector("#fr-act-reroll").click();});
frMenuModal.querySelector("#fr-mm-home").addEventListener("click",(e)=>{if (e&&e.currentTarget&&typeof e.currentTarget.blur==="function") e.currentTarget.blur();closeMM();const _sp=this.worldGen?this.worldGen.findDrySpawnNear(0,0) :{x:0,y:0};this.pl.x=_sp.x;this.pl.y=_sp.y;this.cam.x=_sp.x;this.cam.y=_sp.y;});
frMenuModal.querySelector("#fr-mm-exit").addEventListener("click",()=>{closeMM();this.close();});

// Wheel + 2-finger pinch zoom
this._canvas.addEventListener("wheel",(e)=>{
if (!this.active) return;
e.preventDefault();
this._adjustZoom(e.deltaY<0?0.10 :-0.10);
},{passive:false});
const bindFrHold=(btn,delta)=>{
if (!btn) return;
let ht=null;
const step=()=>this._adjustZoom(delta);
const stop=()=>{if (ht) {clearInterval(ht);ht=null;}};
btn.addEventListener("pointerdown",(e)=>{e.preventDefault();e.stopPropagation();step();stop();ht=setInterval(step,105);});
btn.addEventListener("pointerup",stop);btn.addEventListener("pointercancel",stop);btn.addEventListener("pointerleave",stop);
};
bindFrHold(scr.querySelector("#fr-qz-out"),-0.16);
bindFrHold(scr.querySelector("#fr-qz-in"),0.16);
const frQzLbl=scr.querySelector("#fr-qz-lbl");
if (frQzLbl) frQzLbl.addEventListener("pointerdown",(e)=>{
e.preventDefault();e.stopPropagation();
const cur=this.cam.zoom||1.0;
const next=Math.abs(cur - 1.0)<0.08?0.45 :(cur<0.7?1.5 :1.0);
this._setZoom(next);
});

this._frPtrs=new Map();this._frPinchDist=0;this._frPinchZoom=1.0;this._frPinchGrace=0;
this._canvas.addEventListener("touchstart",(e)=>{
if (!this.active) return;
if (e.touches&&e.touches.length>=2) {
e.preventDefault();
const t0=e.touches[0];const t1=e.touches[1];
this._frPinchDist=Math.max(12,Math.hypot(t1.clientX - t0.clientX,t1.clientY - t0.clientY));
this._frPinchZoom=this.cam.zoom||1.0;
this._ptrDown=false;
this._frPinchGrace=performance.now() + 260;
}
},{passive:false});
this._canvas.addEventListener("touchmove",(e)=>{
if (!this.active) return;
if (e.touches&&e.touches.length>=2&&this._frPinchDist>10) {
e.preventDefault();
const t0=e.touches[0];const t1=e.touches[1];
const nd=Math.max(10,Math.hypot(t1.clientX - t0.clientX,t1.clientY - t0.clientY));
this._setZoom(this._frPinchZoom*Math.pow(nd / this._frPinchDist,1.22));
this._ptrDown=false;
this._frPinchGrace=performance.now() + 260;
}
},{passive:false});
this._canvas.addEventListener("touchend",(e)=>{
if (!e.touches||e.touches.length<2) this._frPinchDist=0;
},{passive:true});

this._canvas.addEventListener("pointerdown",(e)=>{
if (!this.active) return;
this._blurActiveControl();
e.preventDefault();
if (this._frPinchGrace&&performance.now()<this._frPinchGrace) return;
this._frPtrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
if (this._frPtrs.size>=2) {this._ptrDown=false;return;}
this._ptrDown=true;
const rect=this._canvas.getBoundingClientRect();
this._ptrX=e.clientX - rect.left;this._ptrY=e.clientY - rect.top;
this._strikeNearbyRocks();
});
this._canvas.addEventListener("pointermove",(e)=>{
if (!this.active) return;
if (this._frPinchDist>0) return;
const rect=this._canvas.getBoundingClientRect();
this._ptrX=e.clientX - rect.left;this._ptrY=e.clientY - rect.top;
});
const endP=(e)=>{
if (e&&this._frPtrs) this._frPtrs.delete(e.pointerId);
if (!this._frPtrs||this._frPtrs.size===0) this._ptrDown=false;
};
window.addEventListener("pointerup",endP);
window.addEventListener("pointercancel",endP);

// Auto-blur any button inside Five Regions screen right after click so Space never re-clicks it!
scr.addEventListener("click",(e)=>{
const btn=e.target&&e.target.closest?e.target.closest("button") :null;
if (btn&&typeof btn.blur==="function") btn.blur();
});
const hasOpenFrModal=()=>{
const ids=["fr-settlement-modal","fr-encounter-modal","fr-auction-modal","fr-arena-modal","fr-mobile-menu-modal"];
for (let i=0;i<ids.length;i++) {
const el=document.getElementById(ids[i]);
if (el&& !el.classList.contains("hidden")) return el;
}
return null;
};
window.addEventListener("keydown",(e)=>{
if (!this.active) return;
const ae=document.activeElement;
const aeTag=ae&&ae.tagName?ae.tagName.toLowerCase() :"";
const isTyping=(aeTag==="input"||aeTag==="textarea");
if (e.code==="Space"&& !isTyping) {
// Never let Space click a hidden Hub button or focused Explorer button/select!
const outsideFr=Boolean(ae&&this._screen&& !this._screen.contains(ae)&&(!ae.closest|| !ae.closest(".modal-backdrop:not(.hidden)")));
if (outsideFr||aeTag==="button"||aeTag==="select") {
this._blurActiveControl();
e.preventDefault();
}
}
if (global.vanCoSettings&&(global.vanCoSettings.isOpen()||global.vanCoSettings.isListeningKey())) return;
if (global.vanCoQuickBag&&global.vanCoQuickBag.isOpen()) return;
if (global.vanCoTeleportMap&&global.vanCoTeleportMap.isOpen()) return;
const openModal=hasOpenFrModal();
if (openModal) {
if (e.code==="Escape") {e.preventDefault();openModal.classList.add("hidden");}
return;
}
if (isTyping) return;
const st=global.vanCoSettings;
const code=e.code;
const isK=(act,fb)=>st?st.isActionKey(act,code) :(code===fb);
this.keys[code]=true;
if (code==="Escape") {e.preventDefault();this.close();return;}
if (["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(code)) {
this._blurActiveControl();
e.preventDefault();
}
if (isK("jump","Space")) {
this._blurActiveControl();
e.preventDefault();
this._triggerJump();
}
else if (isK("dash","KeyG")||code==="ShiftLeft") this._triggerDash();
else if (isK("interact","KeyE")) this._interactNearbySettlement();
else if (code==="KeyJ") this._strikeNearbyRocks();
else if (code==="KeyF") this._cycleSpeedMode();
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
window.addEventListener("keyup",(e)=>{
this.keys[e.code]=false;
if (!this.active) return;
if (e.code==="Space") {
const ae=document.activeElement;
const aeTag=ae&&ae.tagName?ae.tagName.toLowerCase() :"";
if (aeTag!=="input"&&aeTag!=="textarea") {
this._blurActiveControl();
e.preventDefault();
}
}
});
window.addEventListener("resize",()=>{if (this.active) this._handleResize();});
}
return scr;
}

_setZoom(zVal) {
const clamped=Math.max(0.05,Math.min(20.0,Number(zVal)||1.0));
this.cam.zoom=Number(clamped.toFixed(3));
const zEl=this._screen&&this._screen.querySelector("#fr-zoom-lbl");
if (zEl) zEl.textContent=`${Math.round(this.cam.zoom*100)}%`;
const qzEl=this._screen&&this._screen.querySelector("#fr-qz-lbl");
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
const btn=this._screen&&this._screen.querySelector("#fr-act-speed");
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
this._dpr=dpr;this._viewW=w;this._viewH=h;
this._canvas.width=Math.round(w*dpr);this._canvas.height=Math.round(h*dpr);
this._canvas.style.width=`${w}px`;this._canvas.style.height=`${h}px`;
if (this._ctx) {
this._ctx.setTransform(dpr,0,0,dpr,0,0);
this._ctx.imageSmoothingEnabled=true;
try {this._ctx.imageSmoothingQuality=(global.vanCoSettings&&typeof global.vanCoSettings.getSmoothingQuality==="function")?global.vanCoSettings.getSmoothingQuality() :"low";} catch (e) {}
}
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

open(regionId="nam_cuong") {
this._blurActiveControl();
const D=global.VanCoFiveRegionsData;
this.regionId=D.FIVE_REGIONS_CONFIG[regionId]?regionId :"nam_cuong";
this.regionCfg=D.getRegionConfig(this.regionId);
this._clearAllChunkCaches();
const seed=this.sys?this.sys.getSeed(this.regionId) :Math.floor(100000 + Math.random()*900000000);
this.worldGen=new global.FiveRegionsWorldGen(this.regionId,seed);

this.speedModeIdx=0;
const spawnPt=(this.worldGen&&typeof this.worldGen.findDrySpawnNear==="function")?this.worldGen.findDrySpawnNear(0,0) :{x:0,y:0};
this.pl={x:spawnPt.x,y:spawnPt.y,z:0,vz:0,jumpCount:0,maxJumps:1,spd:275,r:14,facing:"down",isMoving:false,isInWater:false,dashCd:0,_wRip:0};
this.cam={x:spawnPt.x,y:spawnPt.y,zoom:1.0};
this._prewarmChunksAround(this.pl.x,this.pl.y);
this.leaves=[];this.ripples=[];this.floats=[];this.rockDebris=[];
this.projectiles=[];this.aoeRings=[];this.guCooldowns={};this.killerCooldowns={};
this.speedBuffTimer=0;this._lastHotbarSig="";this._compassTarget=null;this._nearbySettlement=null;this._nearbyEncounter=null;
if (this.encounters) this.encounters.reset();
if (this.siege) this.siege.reset();
this.active=true;this.keys={};this._ptrDown=false;

const scr=this._ensureDOM();
scr.querySelector("#fr-title").textContent=this.regionCfg.fullTitle;
scr.querySelector("#fr-region-select").value=this.regionId;
const spBtn=scr.querySelector("#fr-act-speed");
this._syncSpeedBtn();
this._setZoom(1.0);
this._syncGuHotbar(true);
scr.classList.remove("hidden");
this._handleResize();

this.floats.push({x:spawnPt.x,y:spawnPt.y - 34,text:`🌍 Đã Giáng Lâm ${this.regionCfg.name} (Vô Hạn Khám Phá)!`,color:this.regionCfg.color,life:1.8,maxLife:1.8});

if (global.vanCoSettings&&typeof global.vanCoSettings.syncBgmForScreen==="function") {
global.vanCoSettings.syncBgmForScreen("hub");
}
const _gFrOpen=this.sys&&this.sys.game;
if (_gFrOpen&&_gFrOpen.combat&&typeof _gFrOpen.combat.attachExplorerBridge==="function") {
_gFrOpen.combat.attachExplorerBridge(this,"five_regions");
}
this._lastTs=performance.now();
if (this._rafId) cancelAnimationFrame(this._rafId);
this._rafId=requestAnimationFrame((ts)=>this._loop(ts));
}

// ============================================================================
// INTERACTIVE SETTLEMENTS (INN REST, REGIONAL MERCHANT, COMPASS)
// ============================================================================
_pingNearestSettlement() {
if (!this.worldGen) return;
const discSet=new Set(Object.keys((this.sys&&this.sys.discoveredSettlements)||{}));
let target=this.worldGen.findNearestSettlement(this.pl.x,this.pl.y,discSet);
if (!target) target=this.worldGen.findNearestSettlement(this.pl.x,this.pl.y,null);
if (!target) {
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:"Không tìm thấy làng/thành quanh đây — hãy bay xa hơn!",color:"#ff9f43",life:1.4,maxLife:1.4});
return;
}
this._compassTarget=target;
const distM=Math.round(Math.hypot(target.x - this.pl.x,target.y - this.pl.y) / PX_PER_METER);
this.floats.push({x:this.pl.x,y:this.pl.y - 38,text:`🧭 ${target.isTown?"Thành" :"Làng"} ${target.name} — cách ${distM}m!`,color:"#ffd700",life:1.8,maxLife:1.8});
if (global.vanCoSfx) global.vanCoSfx.play("click");
}

_interactNearbySettlement() {
if (this._nearbyEncounter&&this.encounters&&this.encounters.interactWithTarget(this._nearbyEncounter)) {
return;
}
if (!this._nearbySettlement) {
this._pingNearestSettlement();
return;
}
const st=this._nearbySettlement;
const g=this.sys&&this.sys.game;
const pl=g&&g.player;
const ap=g&&g.aperture;
if (!pl|| !ap) return;

let modal=document.getElementById("fr-settlement-modal");
if (!modal) {
modal=document.createElement("div");
modal.id="fr-settlement-modal";
modal.className="modal-backdrop hidden";
modal.style.position="fixed";
modal.style.zIndex="295";
modal.innerHTML=`
<div class="modal-window" style="max-width:560px;width:94vw;border-color:#ffd700;">
<div class="modal-header" style="display:flex;justify-content:space-between;align-items:center;">
<h2 id="fr-sm-title" style="margin:0;font-size:16.5px;color:#ffd700;">🏘️ Giao Lưu</h2>
<button id="fr-sm-close" class="btn-mini btn-danger">✕</button>
</div>
<div id="fr-sm-body" class="modal-body" style="max-height:76dvh;overflow-y:auto;padding:12px 14px;"></div>
</div>`;
document.body.appendChild(modal);
modal.querySelector("#fr-sm-close").addEventListener("click",()=>modal.classList.add("hidden"));
modal.addEventListener("click",(e)=>{if (e.target===modal) modal.classList.add("hidden");});
}

const renderModal=()=>{
const itemDb=(global.PlayerManager&&global.PlayerManager.ITEM_DATABASE)||{};
const mItems=(this.regionCfg.merchantItems||[]).map(iid=>itemDb[iid]).filter(Boolean);
modal.querySelector("#fr-sm-title").textContent=`${st.isTown?"🏯" :"🏘️"} ${st.name} (${this.regionCfg.name})`;
const body=modal.querySelector("#fr-sm-body");
body.innerHTML=`
<div class="sim-box" style="border-color:#7ef7c4;margin-bottom:10px;">
<strong style="color:#7ef7c4;">🏮 Quán Trọ &amp; Nghị Sự Đường (Miễn Phí)</strong>
<p class="sub-text mt-5">Dân làng nhiệt tình tiếp đón Cổ Sư du ngoạn! Nghỉ chân tại đây giúp hồi phục toàn bộ Sinh Mệnh, Tinh Thần và Chân Nguyên.</p>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
<button id="fr-sm-rest" class="btn-primary">💚 Nghỉ Ngơi Hồi Đầy 100%</button>
<button id="fr-sm-rumor" class="btn-accent">🧭 Hỏi Đường Tới Thành Thị Tiếp Theo</button>
<button id="fr-sm-arena" class="btn-accent" style="border-color:#ff9f43;color:#ffd8a8;">🥊 Võ Đài Quán Trọ &amp; Cược Cổ</button>
<button id="fr-sm-siege" class="btn-danger" ${this.siege&&this.siege.isActive()?"disabled" :""}>🚨 Bảo Vệ Thôn Trấn (Thú Triều Công Thành)</button>
${(this.sys&&this.sys.getNotoriety(this.regionId)>0)
?`<button id="fr-sm-pardon" class="btn-danger">🕊️ Nộp Phạt Xóa Truy Nã (${this.sys.getNotoriety(this.regionId)*3}💎)</button>`
:""}
</div>
</div>
${st.isTown?`
<div class="sim-box" style="border-color:#c278ff;background:linear-gradient(90deg,rgba(36,18,52,0.88),rgba(12,16,24,0.95));margin-bottom:10px;">
<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
<div>
<strong style="color:#ffd700;font-size:13.5px;">🏛️ Sảnh Đấu Giá Ngầm ${st.name}</strong>
<div class="sub-text" style="font-size:11px;margin-top:2px;">Tranh giá 3 bảo vật đặc sản ${this.regionCfg.name} (Cổ Trùng hiếm, Cổ Phương, Xá Lợi Cổ) với 3 Cổ Sư địa phương!</div>
</div>
<button id="fr-sm-open-auction" class="btn-accent" style="padding:7px 12px;font-size:12px;">🔨 Vào Đấu Giá Ngầm</button>
</div>
</div>` :""}
<div class="sim-box" style="border-color:#ffd700;">
<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
<strong style="color:#ffd700;">⚖️ Chợ Địa Phương (${st.isTown?"Thương Trấn" :"Chợ Làng"})${(this.sys&&this.sys.isSettlementDefended(st.id))?" • 🏆 Giảm 25% Vĩnh Viễn!" :""}</strong>
<span style="color:#ffd700;font-size:12px;">💎 ${Math.floor(pl.primevalStones||0).toLocaleString("vi-VN")}</span>
</div>
<div style="display:flex;flex-direction:column;gap:6px;">
${mItems.map(m=>{
const defDisc=(this.sys&&typeof this.sys.isSettlementDefended==="function"&&this.sys.isSettlementDefended(st.id))?0.75 :1.0;
const price=Math.max(10,Math.round((m.value||25)*(st.isTown?0.95 :1.05)*defDisc));
return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;background:rgba(10,14,22,0.85);border:1px solid #3c3429;border-radius:6px;">
<div>
<strong style="font-size:12.5px;">${m.icon} ${m.name}</strong>
<div class="sub-text" style="font-size:10.5px;">${m.desc}</div>
</div>
<button class="btn-mini btn-primary fr-sm-buy" data-iid="${m.id}" data-price="${price}" ${pl.primevalStones<price?"disabled" :""}>Mua 💎${price}</button>
</div>`;
}).join("")}
</div>
</div>`;

body.querySelector("#fr-sm-rest").addEventListener("click",()=>{
pl.hp=pl.maxHp;pl.mental=pl.maxMental;pl.stamina=pl.maxStamina||100;
if (!ap.isImmortal&&ap.aptitude) ap.currentEssence=ap.aptitude.maxSeaPercent;
if (global.vanCoSfx) global.vanCoSfx.play("refine_ok");
this.floats.push({x:this.pl.x,y:this.pl.y - 36,text:"💚 Nghỉ Ngơi Quán Trọ — Hồi Đầy 100%!",color:"#7ef7c4",life:1.5,maxLife:1.5});
if (g.ui) g.ui.updateHubTopbar();
modal.classList.add("hidden");
});
body.querySelector("#fr-sm-rumor").addEventListener("click",()=>{
modal.classList.add("hidden");
this._pingNearestSettlement();
});
const bAuc=body.querySelector("#fr-sm-open-auction");
if (bAuc&&this.auction) {
bAuc.addEventListener("click",()=>{
modal.classList.add("hidden");
this.auction.openTownAuctionModal(st);
});
}
const bArena=body.querySelector("#fr-sm-arena");
if (bArena&&this.innArena) {
bArena.addEventListener("click",()=>{
modal.classList.add("hidden");
this.innArena.openInnArenaModal(st);
});
}
const bSiege=body.querySelector("#fr-sm-siege");
if (bSiege&&this.siege) {
bSiege.addEventListener("click",()=>{
modal.classList.add("hidden");
this.siege.startSiegeAtSettlement(st);
});
}
const bPardon=body.querySelector("#fr-sm-pardon");
if (bPardon&&this.sys) {
bPardon.addEventListener("click",()=>{
const fine=this.sys.getNotoriety(this.regionId)*3;
if (pl.primevalStones<fine) {this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`Không đủ ${fine}💎 nộp phạt!`,color:"#ff6b6b",life:1.3,maxLife:1.3});return;}
pl.primevalStones -=fine;
this.sys.notoriety[this.regionId]=0;
if (g.autoSaveNow) g.autoSaveNow("five_regions_pardon");
this.floats.push({x:this.pl.x,y:this.pl.y - 36,text:"🕊️ Đã xóa sạch Truy Nã Đại Vực!",color:"#7ef7c4",life:1.6,maxLife:1.6});
if (g.ui) g.ui.updateHubTopbar();
modal.classList.add("hidden");
});
}
body.querySelectorAll(".fr-sm-buy").forEach(btn=>{
btn.addEventListener("click",()=>{
const iid=btn.getAttribute("data-iid");
const price=parseInt(btn.getAttribute("data-price"),10)||20;
if (pl.primevalStones<price) return;
pl.primevalStones -=price;
pl.addItem(iid,1);
const m=itemDb[iid]||{name:iid,icon:"📦"};
if (global.vanCoSfx) global.vanCoSfx.play("click");
if (g.ui) {g.ui.addLog(`⚖️ Mua 1x ${m.icon} ${m.name} tại ${st.name} (-${price}💎).`,"loot");g.ui.updateHubTopbar();}
renderModal();
});
});
};
renderModal();
modal.classList.remove("hidden");
}

// ============================================================================
// GU WORM, KILLER MOVE & GU HOUSE CASTING (IDENTICAL FLUIDITY TO BLESSED LAND!)
// ============================================================================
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
const gs=this.sys&&this.sys.game&&this.sys.game.guSystem;
if (!gs) return false;
const gu=gs.getEquippedGuAt(slotIdx);
if (!gu) {
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`Ô ${slotIdx + 1} trống — Bấm [O] lắp Cổ!`,color:"#ff9f43",life:1.1,maxLife:1.1});
return false;
}
return this.castGuInstanceDirect(gu);
}

_openTeleportMap(gu,fullName) {
const tm=global.vanCoTeleportMap;
const wg=this.worldGen;
if (!tm||!wg) return false;
if (tm.isOpen()) return false;
// Dừng mọi thao tác di chuyển đang giữ
this.keys={};this._ptrDown=false;
if (this._joy&&this._joy.reset) this._joy.reset();
const cfg=this.regionCfg||{};
const ex=this;
tm.open({
title:`🦋 ${fullName} — Định Tiên Du`,
subtitle:`${cfg.name||"Ngũ Vực"} • Chọn nơi đến rồi bấm [Dịch Chuyển]`,
accent:cfg.color||"#7ef7c4",
player:{x:this.pl.x,y:this.pl.y},
zoomable:true,
initialRange:25000,
minRange:120,
maxRange:1e13,
markerMaxRange:52000,
gridN:56,
legend:["<span style=\"color:#ffd700\">■</span> Thành trấn","<span style=\"color:#7ef7c4\">■</span> Thôn làng","<span style=\"color:#c278ff\">◆</span> Dị tượng"],
sample:(wx,wy)=>{
const s=wg.sampleTerrain(wx,wy);
return {rgb:(s.biome&&s.biome.mapRgb)||[34,96,62],water:!!s.isWater,name:s.biome?s.biome.name :""};
},
markers:(x0,y0,x1,y1)=>{
const out=[];
for (const st of wg.getSettlementsNearRect(x0,y0,x1,y1)) {
out.push({
x:st.x,y:st.y,landOffX:0,landOffY:st.isTown?150 :110,
name:st.name,icon:st.isTown?"🏯" :"🏘️",
color:st.isTown?"#ffd700" :"#7ef7c4",size:st.isTown?5.8 :4.0,shape:"square"
});
}
if (ex.encounters) {
for (const an of ex.encounters.getAnomaliesNearRect(x0,y0,x1,y1)) {
const plain=String(an.name||"Dị tượng").replace(/^\S+\s*/,"");
const icon=an.kind==="meteorite"?"☄️" :(an.kind==="inheritance"?"📜" :"🌀");
out.push({x:an.x,y:an.y,landOffX:0,landOffY:90,name:plain,icon,color:an.accent||"#c278ff",size:4.2,shape:"diamond"});
}
}
return out;
},
onConfirm:(t)=>this._finishTeleport(gu,fullName,t.x,t.y,t.marker)
});
return true;
}

_finishTeleport(gu,fullName,tx,ty,marker) {
const g=this.sys&&this.sys.game;
if (!this.active||!g||!g.aperture||!gu||!Number.isFinite(tx)||!Number.isFinite(ty)) return false;
const ap=g.aperture;
if (!gu.isRefined||(gu.hunger||0)<=0) return false;
if (!ap.hasEnoughEssence(gu.essenceCost,gu.rank,gu.path)) {
this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:"Thiếu Chân/Tiên Nguyên! Bấm [I] nạp thạch!",color:"#ff6b6b",life:1.4,maxLife:1.4});
return false;
}
if (!ap.consumeEssence(gu.essenceCost,gu.rank,gu.path).success) return false;
this.guCooldowns[gu.instanceId]=Math.max(0.35,Number(gu.cooldown||1.2));
if (gu.noFoodNeeded||gu.id==="xuan_thu_thien_gu") gu.hunger=100;else gu.hunger=Math.max(0,Number(((gu.hunger||100) - 0.15).toFixed(2)));
const ox=this.pl.x;const oy=this.pl.y;
this.aoeRings.push({x:ox,y:oy,r:10,maxR:95,color:"#5cc995",life:0.5,maxLife:0.5});
this.pl.x=tx;this.pl.y=ty;
this.pl.z=0;this.pl.vz=0;this.pl.jumpCount=0;
// Dịch chuyển xa: kéo camera tới ngay & dựng sẵn chunk quanh đích để tránh giật / ló ô trống
this.cam.x=tx;this.cam.y=ty;
this._prewarmChunksAround(tx,ty);
this.aoeRings.push({x:tx,y:ty,r:12,maxR:120,color:"#7ef7c4",life:0.55,maxLife:0.55});
const dest=marker?marker.name :`(${Math.round(tx/PX_PER_METER).toLocaleString("vi-VN")}m, ${Math.round(ty/PX_PER_METER).toLocaleString("vi-VN")}m)`;
this.floats.push({x:tx,y:ty - 36,text:`🦋 ${fullName} → ${dest}!`,color:"#7ef7c4",life:1.6,maxLife:1.6});
if (global.vanCoSfx) global.vanCoSfx.play("dash");
this._syncGuHotbar(true);
return true;
}

castGuInstanceDirect(gu) {
const g=this.sys&&this.sys.game;
if (!g|| !g.player|| !g.aperture|| !gu) return false;
const fullName=(global.GuSystem&&global.GuSystem.formatGuNameWithRank)?global.GuSystem.formatGuNameWithRank(gu) :gu.name;
if (gu.id==="dinh_tien_du_gu"&&global.vanCoTeleportMap) {
if (!gu.isRefined) {this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`[${gu.name}] chưa luyện hóa!`,color:"#ff9f43",life:1.2,maxLife:1.2});return false;}
if ((gu.hunger||0)<=0) {this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:`[${gu.name}] đói (0%)!`,color:"#ff6b6b",life:1.2,maxLife:1.2});return false;}
if (!g.aperture.hasEnoughEssence(gu.essenceCost,gu.rank,gu.path)) {this.floats.push({x:this.pl.x,y:this.pl.y - 34,text:"Thiếu Chân/Tiên Nguyên! Bấm [I] nạp thạch!",color:"#ff6b6b",life:1.2,maxLife:1.2});return false;}
return this._openTeleportMap(gu,fullName);
}
if (g.combat&&typeof g.combat.activateGuInstanceDirect==="function") {
if (!g.combat._explorerRef) g.combat.attachExplorerBridge(this,"five_regions");
g.player.x=this.pl.x;g.player.y=this.pl.y;
const aim=this._getAimWorldPoint();
const ok=g.combat.activateGuInstanceDirect(gu,aim.x,aim.y);
if (ok) {
this.pl.x=g.player.x;this.pl.y=g.player.y;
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
if (!g.combat._explorerRef) g.combat.attachExplorerBridge(this,"five_regions");
g.player.x=this.pl.x;g.player.y=this.pl.y;
const aim=this._getAimWorldPoint();
const ok=g.combat.activateKillerMoveDirect(move,aim.x,aim.y);
if (ok) {
this.pl.x=g.player.x;this.pl.y=g.player.y;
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

_syncGuHotbar(force=false) {
const bar=this._screen&&this._screen.querySelector("#fr-gu-hotbar");
const g=this.sys&&this.sys.game;
const gs=g&&g.guSystem;
if (!bar|| !gs) return;
const getGuCd=(id)=>Math.max(this.guCooldowns[id]||0,(g.combat&&typeof g.combat.getGuCooldownRemaining==="function")?g.combat.getGuCooldownRemaining(id) :0);
const getKmCd=(id)=>Math.max(this.killerCooldowns[id]||0,(g.combat&&typeof g.combat.getKillerMoveCooldownRemaining==="function")?g.combat.getKillerMoveCooldownRemaining(id) :0);
const sigParts=[];
for (let i=0;i<8;i++) {const gu=gs.getEquippedGuAt(i);sigParts.push(gu?`${gu.instanceId}:${Math.ceil(getGuCd(gu.instanceId)*10)}` :"_");}
for (let k=0;k<4;k++) {const mv=gs.getEquippedKillerMoveAt(k);sigParts.push(mv?`${mv.id}:${Math.ceil(getKmCd(mv.id)*10)}` :"_");}
const gh=g.guHouse;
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
this.pl.dashCd=0.95;
let dx=0;let dy=0;
if (this.keys.KeyW||this.keys.ArrowUp) dy -=1;
if (this.keys.KeyS||this.keys.ArrowDown) dy +=1;
if (this.keys.KeyA||this.keys.ArrowLeft) dx -=1;
if (this.keys.KeyD||this.keys.ArrowRight) dx +=1;
if (dx===0&&dy===0&&this._joy&&this._joy.active) {dx=this._joy.dx;dy=this._joy.dy;}
const l=Math.hypot(dx,dy);
const a=l>0.1?Math.atan2(dy,dx) :(global.CharacterArtRenderer?global.CharacterArtRenderer.angleFromFacing(this.pl.facing) :0);
const _fM=(this.speedModeIdx>=1&&this._cachedFlightInfo)?this._cachedFlightInfo.flyMult :1.0;
const dist=150*Math.min(3.5,_fM);
this.pl.x +=Math.cos(a)*dist;this.pl.y +=Math.sin(a)*dist;
if (global.vanCoSfx) global.vanCoSfx.play("dash");
}

_strikeNearbyRocks() {
this._damagePropsInRadius(this.pl.x,this.pl.y,78,60);
}

_damagePropsInRadius(wx,wy,rad,power,attackPath=null,rocksOnly=false) {
if (!rocksOnly&&this.siege&&this.siege.isActive()) this.siege.damageInRadius(wx,wy,rad,power);
if (!rocksOnly&&this.encounters) {
for (let i=this.encounters.roamers.length - 1;i>=0;i--) {
const rm=this.encounters.roamers[i];
if (Math.hypot(rm.x - wx,rm.y - wy)<=rad + rm.r) {
this.encounters.damageRoamer(rm,power,attackPath);
}
}
const anoms=this.encounters.getAnomaliesNearRect(wx - rad - 40,wy - rad - 40,wx + rad + 40,wy + rad + 40);
for (const an of anoms) {
if (an.kind==="meteorite"&&Math.hypot(an.x - wx,an.y - wy)<=rad + an.radius) {
this.encounters.damageAnomaly(an,power);
}
}
}
const c0x=Math.floor((wx - rad - 24)/CHUNK_PX);const c1x=Math.floor((wx + rad + 24)/CHUNK_PX);
const c0y=Math.floor((wy - rad - 24)/CHUNK_PX);const c1y=Math.floor((wy + rad + 24)/CHUNK_PX);
const dnX=Math.max(0,Math.min(16,Math.floor(c1x - c0x) + 1));
const dnY=Math.max(0,Math.min(16,Math.floor(c1y - c0y) + 1));
for (let iy=0;iy<dnY;iy++) {
const cy=c0y + iy;
for (let ix=0;ix<dnX;ix++) {
const cx=c0x + ix;
const props=this._chunkProps.get(`${cx}_${cy}`);
if (!props) continue;
for (let i=0;i<props.length;i++) {
const pr=props[i];if (pr.broken) continue;
if (Math.hypot(pr.x - wx,pr.y - wy)>rad + 20) continue;
if (pr.isTree||pr.isFlower) {
pr.rustleTimer=0.45;
const lCol=(global.MapArtRenderer&&global.MapArtRenderer.getPropLeafColor)?global.MapArtRenderer.getPropLeafColor(pr.type) :"#5cc995";
if (this.leaves.length<40) {
for (let k=0;k<2;k++) this.leaves.push({x:pr.x + (Math.random() - 0.5)*24,y:pr.y - 24,vx:18 + Math.random()*24,vy:18 + Math.random()*18,col:lCol,life:1.0,maxLife:1.0});
}
} else if (pr.isRock) {
pr.hp -=Math.max(30,power*0.6);pr.cracked=true;pr.hitFlash=0.14;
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

_isBlockedByRock(nx,ny) {
if (this.pl.z>=20||this.speedModeIdx>=1) return false;
if (global.vanCoSettings&&global.vanCoSettings.getDetailRank()===0) return false;
const cx=Math.floor(nx / CHUNK_PX);const cy=Math.floor(ny / CHUNK_PX);
for (let dy=-1;dy<=1;dy++) {
for (let dx=-1;dx<=1;dx++) {
const props=this._chunkProps.get(`${cx + dx}_${cy + dy}`);
if (!props) continue;
for (const pr of props) {
if (pr.isRock&& !pr.broken&&Math.hypot(nx - pr.x,ny - pr.y)<(pr.radius + this.pl.r - 4)) return true;
}
}
}
return false;
}

_loop(ts) {
if (!this.active) {this._rafId=null;return;}
if (document.hidden) {
this._lastTs=ts;
this._rafId=requestAnimationFrame((nts)=>this._loop(nts));
return;
}
const rawMs=ts - this._lastTs;
const _stFr=global.vanCoSettings;
const minMs=(_stFr&&typeof _stFr.getFrameIntervalMs==="function")?_stFr.getFrameIntervalMs() :0;
if (minMs>0&&rawMs<minMs*0.92) {
this._rafId=requestAnimationFrame((nts)=>this._loop(nts));
return;
}
const dt=Math.min(0.06,Math.max(0.001,rawMs / 1000));
this._lastTs=ts;
if (_stFr&&typeof _stFr.reportFrameTiming==="function") _stFr.reportFrameTiming(rawMs);
try {
if (!(global.vanCoTeleportMap&&global.vanCoTeleportMap.isOpen())) this._update(dt);
this._render(ts*0.001);
} catch (err) {
console.error("[FiveRegionsExplorer] Lỗi khung hình:",err);
}
const _lowFr=Boolean(_stFr&&typeof _stFr.isLowEndMobile==="function"&&_stFr.isLowEndMobile());
this._hudTick +=dt;
if (this._hudTick>=(_lowFr?0.30 :0.16)) {
this._hudTick=0;
const cEl=this._screen&&this._screen.querySelector("#fr-coord");
if (cEl&&this.worldGen) {
const xm=Math.round(this.pl.x / PX_PER_METER);
const ym=Math.round(this.pl.y / PX_PER_METER);
const curBm=this.worldGen.sampleTerrain(this.pl.x,this.pl.y).biome;
const nextC=`📍 (${xm.toLocaleString("vi-VN")}m, ${ym.toLocaleString("vi-VN")}m) • ${curBm.name}`;
if (this._lastCoordStr!==nextC) {this._lastCoordStr=nextC;cEl.textContent=nextC;}
}
const eEl=this._screen&&this._screen.querySelector("#fr-ess-pill");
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
const _isPseudoFr=typeof ap.isPseudoVenerable==="function"&&ap.isPseudoVenerable();
const hpSig=`${hpCur}/${hpMax}/${Math.round(shTot)}/${essStr}/${ap.rank}/${ap.subStage}`;
if (this._lastHpHudSig!==hpSig&&this._screen) {
this._lastHpHudSig=hpSig;
const rEl=this._screen.querySelector("#fr-hp-realm");
const tEl=this._screen.querySelector("#fr-hp-txt");
const fEl=this._screen.querySelector("#fr-hp-fill");
const sEl=this._screen.querySelector("#fr-sh-fill");
const efEl=this._screen.querySelector("#fr-ess-fill");
const esEl=this._screen.querySelector("#fr-ess-sub");
if (rEl) rEl.textContent=_isPseudoFr?"Á Tôn" :(ap.rank>=9?"9C Tôn" :`${ap.rank||1}C`);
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
const _frReg=gRef.guSystem.getRolePassiveBonuses().hpRegenPctPerSec||0;
if (_frReg>0) gRef.player.hp=Math.min(gRef.player.maxHp,gRef.player.hp + gRef.player.maxHp*_frReg*dt);
}
}
if (gRef&&gRef.guHouse) gRef.guHouse.update(dt);
if (gRef&&gRef.combat&&typeof gRef.combat.syncExplorerFrame==="function") {
const _zF=this.cam.zoom||1.0;
const _vWF=(this._viewW||860)/_zF;const _vHF=(this._viewH||540)/_zF;
gRef.combat.syncExplorerFrame(dt,this.cam.x - _vWF*0.5,this.cam.y - _vHF*0.5,_vWF,_vHF,_zF);
}
if (this.speedBuffTimer>0) this.speedBuffTimer=Math.max(0,this.speedBuffTimer - dt);
for (const k of Object.keys(this.guCooldowns)) {this.guCooldowns[k]=Math.max(0,this.guCooldowns[k] - dt);if (this.guCooldowns[k]<=0) delete this.guCooldowns[k];}
for (const k of Object.keys(this.killerCooldowns)) {this.killerCooldowns[k]=Math.max(0,this.killerCooldowns[k] - dt);if (this.killerCooldowns[k]<=0) delete this.killerCooldowns[k];}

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
if (pl.z<=0) {pl.z=0;pl.vz=0;pl.jumpCount=0;if (pl.isInWater) this.ripples.push({x:pl.x,y:pl.y + 8,r:6,maxR:38,life:0.5,maxLife:0.5});}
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
const dx=this._ptrX - (this._viewW||this._canvas.width)*0.5;
const dy=this._ptrY - (this._viewH||this._canvas.height)*0.5;
const d=Math.hypot(dx,dy);if (d>24) {mx=dx/d;my=dy/d;}
}
pl.isMoving=(mx!==0||my!==0);
if (pl.isMoving) {
const l=Math.hypot(mx,my)||1;mx /=l;my /=l;
pl.facing=global.CharacterArtRenderer?global.CharacterArtRenderer.facingFromVector(mx,my,pl.facing) :"down";
pl.walkPhase=(pl.walkPhase||0) + dt*(this.speedModeIdx>=1?13 :9.8);
const _baseSpdM=(this.speedModeIdx>=1&&this._cachedFlightInfo&&this._cachedFlightInfo.canFly)?this._cachedFlightInfo.flyMult :1.0;
const _frRoleB=(gRef&&gRef.guSystem&&typeof gRef.guSystem.getRolePassiveBonuses==="function")?gRef.guSystem.getRolePassiveBonuses() :null;
const _frSpdRoleM=(_frRoleB&&_frRoleB.explorerSpdMult)?_frRoleB.explorerSpdMult :1.0;
const mult=_baseSpdM*_frSpdRoleM*(this.speedBuffTimer>0?1.35 :1.0)*(pl.z>4?1.08 :(pl.isSwimming?0.68 :1.0));
const nx=pl.x + mx*pl.spd*mult*dt;
const ny=pl.y + my*pl.spd*mult*dt;
if (!this._isBlockedByRock(nx,pl.y)) pl.x=nx;
if (!this._isBlockedByRock(pl.x,ny)) pl.y=ny;
if (pl.isInWater) {
pl._wRip -=dt;
if (pl._wRip<=0) {pl._wRip=0.22;this.ripples.push({x:pl.x,y:pl.y + 9,r:4,maxR:24,life:0.46,maxLife:0.46});}
}
}

// Check proximity to Villages & Small Towns (auto-discover + NPC roam + prompt banner!)
const nearSettles=this.worldGen?this.worldGen.getSettlementsNearRect(pl.x - 1350,pl.y - 1350,pl.x + 1350,pl.y + 1350) :[];
let foundNear=null;
for (const st of nearSettles) {
const d=Math.hypot(pl.x - st.x,pl.y - st.y);
if (d<st.radius + 45) {
foundNear=st;
if (this.sys&&typeof this.sys.recordSettlementDiscovery==="function") {
const disc=this.sys.recordSettlementDiscovery(st);
if (disc) {
this.floats.push({x:pl.x,y:pl.y - 44,text:`✨ Khám Phá ${st.name}! +${disc.stoneReward}💎`,color:"#ffd700",life:2.1,maxLife:2.1});
if (global.vanCoSfx) global.vanCoSfx.play("victory");
if (this._compassTarget&&this._compassTarget.id===st.id) this._compassTarget=null;
}
}
}
for (const npc of st.npcs) {
npc.timer -=dt;
if (npc.timer<=0) {
npc.timer=2.0 + Math.random()*2.5;
const a=Math.random()*Math.PI*2;
npc.vx=Math.cos(a)*28*(Math.random()<0.45?0 :1);
npc.vy=Math.sin(a)*28*(Math.random()<0.45?0 :1);
}
npc.x +=npc.vx*dt;npc.y +=npc.vy*dt;
if (Math.abs(npc.vx)>1||Math.abs(npc.vy)>1) {
if (global.CharacterArtRenderer) npc.facing=global.CharacterArtRenderer.facingFromVector(npc.vx,npc.vy,npc.facing||"down");
npc.walkPhase=(npc.walkPhase||0) + dt*7.5;
}
if (Math.hypot(npc.x - npc.homeX,npc.y - npc.homeY)>95) {
npc.vx=(npc.homeX - npc.x)*0.5;npc.vy=(npc.homeY - npc.y)*0.5;
}
}
}
if (this.encounters) this.encounters.update(dt);
if (this.siege) this.siege.update(dt);
let nearEnc=null;
if (this.encounters) {
for (const rm of this.encounters.roamers) {
if (!rm.hostile&&Math.hypot(pl.x - rm.x,pl.y - rm.y)<=85) {nearEnc=rm;break;}
}
if (!nearEnc) {
const anoms=this.encounters.getAnomaliesNearRect(pl.x - 95,pl.y - 95,pl.x + 95,pl.y + 95);
for (const an of anoms) {
if (an.kind==="inheritance"&&Math.hypot(pl.x - an.x,pl.y - an.y)<=85) {nearEnc=an;break;}
}
}
}
this._nearbyEncounter=nearEnc;
this._nearbySettlement=foundNear;
const nextBannerTxt=nearEnc
?`${nearEnc.name} — Nhấn [E] (hoặc nút Giao Lưu) để tương tác!`
:(foundNear?`${foundNear.isTown?"🏯" :"🏘️"} ${foundNear.name} — Nhấn [E] (hoặc nút Giao Lưu) vào Quán Trọ & Chợ Địa Phương!` :"");
if (this._lastFrBannerTxt!==nextBannerTxt) {
this._lastFrBannerTxt=nextBannerTxt;
if (!this._frBannerEl&&this._screen) this._frBannerEl=this._screen.querySelector("#fr-interact-banner");
if (this._frBannerEl) {
if (nextBannerTxt) {this._frBannerEl.textContent=nextBannerTxt;this._frBannerEl.classList.remove("hidden");}
else this._frBannerEl.classList.add("hidden");
}
}

// Rustle trees/flowers & update nearby wildlife
const pCX=Math.floor(pl.x / CHUNK_PX);const pCY=Math.floor(pl.y / CHUNK_PX);
const curProps=this._chunkProps.get(`${pCX}_${pCY}`);
if (curProps) {
for (const pr of curProps) {
if (pr.rustleTimer>0) pr.rustleTimer=Math.max(0,pr.rustleTimer - dt);
if (pr.hitFlash>0) pr.hitFlash=Math.max(0,pr.hitFlash - dt);
if (!pr.isTree&& !pr.isFlower) continue;
if (pr.leafCd>0) pr.leafCd -=dt;
if (pl.isMoving&&pr.leafCd<=0&&Math.hypot(pl.x - pr.x,pl.y - pr.y)<(pr.isFlower?28 :48)) {
pr.rustleTimer=0.45;pr.leafCd=0.85;
const lCol=(global.MapArtRenderer&&global.MapArtRenderer.getPropLeafColor)?global.MapArtRenderer.getPropLeafColor(pr.type) :"#5cc995";
if (this.leaves.length<36) {
for (let k=0;k<3;k++) this.leaves.push({x:pr.x + (Math.random() - 0.5)*26,y:pr.y - 24,vx:16 + Math.random()*22,vy:18 + Math.random()*16,col:lCol,life:1.1,maxLife:1.1});
}
}
}
}

const camSpeed=this.speedModeIdx>=1?18 :12;
const camLerp=Math.min(1,dt*camSpeed);
const prevCamX=this.cam.x;const prevCamY=this.cam.y;
this.cam.x +=(pl.x - this.cam.x)*camLerp;
this.cam.y +=(pl.y - this.cam.y)*camLerp;
if (this.cam.x===prevCamX||Math.abs(pl.x - this.cam.x)<0.25) this.cam.x=pl.x;
if (this.cam.y===prevCamY||Math.abs(pl.y - this.cam.y)<0.25) this.cam.y=pl.y;

for (let dy=-1;dy<=1;dy++) {
for (let dx=-1;dx<=1;dx++) {
const list=this._chunkCreatures.get(`${pCX + dx}_${pCY + dy}`);
if (!list) continue;
for (const cr of list) {
cr.timer -=dt;
const distPl=Math.hypot(cr.x - pl.x,cr.y - pl.y);
if (cr.habitat==="land"&&distPl<70&&pl.isMoving) {
const away=Math.atan2(cr.y - pl.y,cr.x - pl.x);
cr.vx=Math.cos(away)*cr.spd*1.25;cr.vy=Math.sin(away)*cr.spd*1.25;cr.timer=0.6;
} else if (cr.timer<=0) {
cr.timer=1.6 + Math.random()*2.6;
const a=Math.random()*Math.PI*2;
cr.vx=Math.cos(a)*cr.spd*(Math.random()<0.25?0 :0.82);
cr.vy=Math.sin(a)*cr.spd*(Math.random()<0.25?0 :0.82);
}
const nx=cr.x + cr.vx*dt;const ny=cr.y + cr.vy*dt;
if (cr.habitat==="water") {
if (this._isWaterAtWorld(nx,ny)) {cr.x=nx;cr.y=ny;}
else {cr.vx= -cr.vx*0.8;cr.vy= -cr.vy*0.8;cr.timer=0.5;}
} else if (cr.habitat==="land") {
if (!this._isWaterAtWorld(nx,ny)) {cr.x=nx;cr.y=ny;}
else {cr.vx= -cr.vx*0.8;cr.vy= -cr.vy*0.8;cr.timer=0.5;}
} else {cr.x=nx;cr.y=ny;}
if (Math.hypot(cr.x - cr.homeX,cr.y - cr.homeY)>280) {
const a=Math.atan2(cr.homeY - cr.y,cr.homeX - cr.x);
cr.vx=Math.cos(a)*cr.spd*0.65;cr.vy=Math.sin(a)*cr.spd*0.65;
}
}
}
}

for (let i=this.projectiles.length - 1;i>=0;i--) {
const pr=this.projectiles[i];
if (!pr.trail) pr.trail=[];pr.trail.push({x:pr.x,y:pr.y});if (pr.trail.length>7) pr.trail.shift();
pr.x +=pr.vx*dt;pr.y +=pr.vy*dt;pr.life -=dt;
if (pr.life<=0) {this.projectiles.splice(i,1);continue;}
if (this.encounters) {
let hitTarget=false;
for (let ri=this.encounters.roamers.length - 1;ri>=0;ri--) {
const rm=this.encounters.roamers[ri];
if (Math.hypot(rm.x - pr.x,rm.y - pr.y)<=rm.r + pr.r + 4) {
this.encounters.damageRoamer(rm,pr.power,pr.path||null);
this.aoeRings.push({x:pr.x,y:pr.y,r:4,maxR:34,color:pr.color,life:0.25,maxLife:0.25});
hitTarget=true;break;
}
}
if (!hitTarget) {
const anoms=this.encounters.getAnomaliesNearRect(pr.x - 50,pr.y - 50,pr.x + 50,pr.y + 50);
for (const an of anoms) {
if (an.kind==="meteorite"&&Math.hypot(an.x - pr.x,an.y - pr.y)<=an.radius + pr.r) {
this.encounters.damageAnomaly(an,pr.power);
this.aoeRings.push({x:pr.x,y:pr.y,r:4,maxR:36,color:pr.color,life:0.25,maxLife:0.25});
hitTarget=true;break;
}
}
}
if (!hitTarget&&this.siege&&this.siege.isActive()) {
const sRaiders=this.siege.active.raiders;
for (let si=sRaiders.length - 1;si>=0;si--) {
const rd=sRaiders[si];
if (Math.hypot(rd.x - pr.x,rd.y - pr.y)<=rd.r + pr.r + 4) {
this.siege.damageRaider(rd,pr.power);
this.aoeRings.push({x:pr.x,y:pr.y,r:4,maxR:34,color:pr.color,life:0.25,maxLife:0.25});
hitTarget=true;break;
}
}
}
if (hitTarget) {this.projectiles.splice(i,1);continue;}
}
const rcx=Math.floor(pr.x / CHUNK_PX);const rcy=Math.floor(pr.y / CHUNK_PX);
const dProps=this._chunkProps.get(`${rcx}_${rcy}`);
if (dProps) {
for (let j=0;j<dProps.length;j++) {
const ob=dProps[j];
if (ob.isRock&& !ob.broken&&Math.hypot(ob.x - pr.x,ob.y - pr.y)<=ob.radius + pr.r) {
this._damagePropsInRadius(pr.x,pr.y,28,pr.power);
this.aoeRings.push({x:pr.x,y:pr.y,r:4,maxR:28,color:pr.color,life:0.25,maxLife:0.25});
this.projectiles.splice(i,1);break;
}
}
}
}
for (let i=this.aoeRings.length - 1;i>=0;i--) {this.aoeRings[i].life -=dt;if (this.aoeRings[i].life<=0) this.aoeRings.splice(i,1);}
for (let i=this.ripples.length - 1;i>=0;i--) {this.ripples[i].life -=dt;if (this.ripples[i].life<=0) this.ripples.splice(i,1);}
for (let i=this.leaves.length - 1;i>=0;i--) {const l=this.leaves[i];l.x +=l.vx*dt;l.y +=l.vy*dt;l.life -=dt;if (l.life<=0) this.leaves.splice(i,1);}
for (let i=this.rockDebris.length - 1;i>=0;i--) {const d=this.rockDebris[i];d.x +=d.vx*dt;d.y +=d.vy*dt;d.vy +=320*dt;d.life -=dt;if (d.life<=0) this.rockDebris.splice(i,1);}
for (let i=this.floats.length - 1;i>=0;i--) {this.floats[i].y -=36*dt;this.floats[i].life -=dt;if (this.floats[i].life<=0) this.floats.splice(i,1);}
}

// ============================================================================
// HIGH-CRAFT 3-TIER INFINITE RENDERING + LIVE LOCAL SCROLLING MINIMAP!
// ============================================================================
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
const dpr=this._dpr||1;ctx.setTransform(dpr,0,0,dpr,0,0);
const W=this._viewW||this._canvas.width;const H=this._viewH||this._canvas.height;
const z=this.cam.zoom;
const viewW=W / z;const viewH=H / z;
// 64-bit IEEE-754 double camera origin — subtracted in JS BEFORE sending anything to Canvas 2D (float32)!
const camX=this.cam.x - viewW*0.5;
const camY=this.cam.y - viewH*0.5;
const pl=this.pl;

ctx.fillStyle=(this.regionCfg&&this.regionCfg.backdropCol)||"#0b1c26";
ctx.fillRect(0,0,W,H);

ctx.save();
ctx.scale(z,z);

const isUltraWide=(z<0.14);
const isEagleEye=(z<0.42);
const isMob=document.body&&document.body.classList.contains("mobile-ui");
const padC=1;
const cStartX=Math.floor(camX / CHUNK_PX) - padC;const cEndX=Math.floor((camX + viewW) / CHUNK_PX) + padC;
const cStartY=Math.floor(camY / CHUNK_PX) - padC;const cEndY=Math.floor((camY + viewH) / CHUNK_PX) + padC;
const mStartX=Math.floor(camX / MACRO_PX);const mEndX=Math.floor((camX + viewW) / MACRO_PX);
const mStartY=Math.floor(camY / MACRO_PX);const mEndY=Math.floor((camY + viewH) / MACRO_PX);
const uStartX=Math.floor(camX / ULTRA_PX);const uEndX=Math.floor((camX + viewW) / ULTRA_PX);
const uStartY=Math.floor(camY / ULTRA_PX);const uEndY=Math.floor((camY + viewH) / ULTRA_PX);

// 1. 3-Tier Infinite Chunk Rendering (ALL coordinates rebased to [0..viewW] in 64-bit double!)
if (!isEagleEye) {
const visCnt=(cEndX - cStartX + 1)*(cEndY - cStartY + 1);
const _stFrR=global.vanCoSettings;
const _lowFrR=Boolean(_stFrR&&typeof _stFrR.isLowEndMobile==="function"&&_stFrR.isLowEndMobile());
this._dynChunkCap=_lowFrR?Math.min(44,Math.max(visCnt + 10,28)) :Math.min(180,Math.max(visCnt + 24,isMob?56 :110));
const maxBuilds=_lowFrR?1 :(isMob?(pl&&pl.isMoving?3 :2) :(this.speedModeIdx>=1?5 :4));
const centerCX=(camX + viewW*0.5) / CHUNK_PX;const centerCY=(camY + viewH*0.5) / CHUNK_PX;
const missing=[];
const nCX=Math.max(0,Math.min(28,Math.floor(cEndX - cStartX) + 1));
const nCY=Math.max(0,Math.min(28,Math.floor(cEndY - cStartY) + 1));
for (let iy=0;iy<nCY;iy++) {
const cy=cStartY + iy;
const dy=cy*CHUNK_PX - camY;
for (let ix=0;ix<nCX;ix++) {
const cx=cStartX + ix;
const ch=this._getOrBuildChunk(cx,cy,false);
if (ch) ctx.drawImage(ch,cx*CHUNK_PX - camX,dy,CHUNK_PX + 0.6,CHUNK_PX + 0.6);
else missing.push({cx,cy,d2:(cx + 0.5 - centerCX)*(cx + 0.5 - centerCX) + (cy + 0.5 - centerCY)*(cy + 0.5 - centerCY)});
}
}
if (missing.length>0) {
if (missing.length>maxBuilds) missing.sort((a,b)=>a.d2 - b.d2);
for (let i=0;i<Math.min(maxBuilds,missing.length);i++) {
const m=missing[i];
const built=this._getOrBuildChunk(m.cx,m.cy,true);
if (built) ctx.drawImage(built,m.cx*CHUNK_PX - camX,m.cy*CHUNK_PX - camY,CHUNK_PX + 0.6,CHUNK_PX + 0.6);
}
}
} else if (!isUltraWide) {
const maxM=isMob?2 :4;
const centerMX=(camX + viewW*0.5) / MACRO_PX;const centerMY=(camY + viewH*0.5) / MACRO_PX;
const missM=[];
const nMX=Math.max(0,Math.min(24,Math.floor(mEndX - mStartX) + 1));
const nMY=Math.max(0,Math.min(24,Math.floor(mEndY - mStartY) + 1));
for (let iy=0;iy<nMY;iy++) {
const my=mStartY + iy;
const dy=my*MACRO_PX - camY;
for (let ix=0;ix<nMX;ix++) {
const mx=mStartX + ix;
const mch=this._getOrBuildMacroChunk(mx,my,false);
if (mch) ctx.drawImage(mch,mx*MACRO_PX - camX,dy,MACRO_PX + 1.0,MACRO_PX + 1.0);
else missM.push({mx,my,d2:(mx + 0.5 - centerMX)*(mx + 0.5 - centerMX) + (my + 0.5 - centerMY)*(my + 0.5 - centerMY)});
}
}
if (missM.length>0) {
if (missM.length>maxM) missM.sort((a,b)=>a.d2 - b.d2);
for (let i=0;i<Math.min(maxM,missM.length);i++) {
const m=missM[i];
const built=this._getOrBuildMacroChunk(m.mx,m.my,true);
if (built) ctx.drawImage(built,m.mx*MACRO_PX - camX,m.my*MACRO_PX - camY,MACRO_PX + 1.0,MACRO_PX + 1.0);
}
}
} else {
const maxU=isMob?1 :2;
const missU=[];
const nUX=Math.max(0,Math.min(20,Math.floor(uEndX - uStartX) + 1));
const nUY=Math.max(0,Math.min(20,Math.floor(uEndY - uStartY) + 1));
for (let iy=0;iy<nUY;iy++) {
const uy=uStartY + iy;
const dy=uy*ULTRA_PX - camY;
for (let ix=0;ix<nUX;ix++) {
const ux=uStartX + ix;
const uch=this._getOrBuildUltraChunk(ux,uy,false);
if (uch) ctx.drawImage(uch,ux*ULTRA_PX - camX,dy,ULTRA_PX + 2.0,ULTRA_PX + 2.0);
else missU.push({ux,uy});
}
}
for (let i=0;i<Math.min(maxU,missU.length);i++) {
const m=missU[i];
const built=this._getOrBuildUltraChunk(m.ux,m.uy,true);
if (built) ctx.drawImage(built,m.ux*ULTRA_PX - camX,m.uy*ULTRA_PX - camY,ULTRA_PX + 2.0,ULTRA_PX + 2.0);
}
}

// 2. Live Flowing Water / Ocean Surface (100% Camera-Relative!)
const _detRank=(global.vanCoSettings&&typeof global.vanCoSettings.getDetailRank==="function")?global.vanCoSettings.getDetailRank() :3;
const _fxRank=(global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")?global.vanCoSettings.getEffectsRank() :3;
const wPat=_detRank>=2?this._getWaterPattern(ctx) :null;
if (wPat) {
ctx.save();
ctx.beginPath();
let hasW=false;
const collectSpans=(map,x0,x1,y0,y1)=>{
const nWX=Math.max(0,Math.min(28,Math.floor(x1 - x0) + 1));
const nWY=Math.max(0,Math.min(28,Math.floor(y1 - y0) + 1));
for (let iy=0;iy<nWY;iy++) {
const y=y0 + iy;
for (let ix=0;ix<nWX;ix++) {
const x=x0 + ix;
const spans=map.get(`${x}_${y}`);
if (!spans||spans.length===0) continue;
hasW=true;
for (let i=0;i<spans.length;i++) {const sp=spans[i];ctx.rect(sp.x - camX,sp.y - camY,sp.w,sp.h);}
}
}
};
if (!isEagleEye) collectSpans(this._chunkWaterSpans,cStartX,cEndX,cStartY,cEndY);
else if (!isUltraWide) collectSpans(this._macroWaterSpans,mStartX,mEndX,mStartY,mEndY);
else collectSpans(this._ultraWaterSpans,uStartX,uEndX,uStartY,uEndY);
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

// 3. Visible Villages & Small Towns (Ground Plazas + Walls FIRST!)
const visibleSettles=this.worldGen?this.worldGen.getSettlementsNearRect(camX,camY,camX + viewW,camY + viewH) :[];
if (global.FiveRegionsArchitecture) {
for (const st of visibleSettles) {
global.FiveRegionsArchitecture.renderSettlementGround(ctx,st,t,camX,camY);
}
}

// 4. Y-Sorted Buildings, Landmarks, NPCs, Props, Wildlife & Player!
const renderables=[{kind:"player",y:pl.y}];
for (const st of visibleSettles) {
if (st.x>=camX - 240&&st.x<=camX + viewW + 240&&st.y>=camY - 260&&st.y<=camY + viewH + 260) {
renderables.push({kind:"landmark",y:st.y,st});
}
if (!isUltraWide) {
for (let bi=0;bi<st.buildings.length;bi++) {
const b=st.buildings[bi];
if (b.x<camX - 180||b.x>camX + viewW + 180||b.y<camY - 200||b.y>camY + viewH + 180) continue;
renderables.push({kind:"building",y:b.y + b.h*0.3,b,archStyle:st.archStyle});
}
if (!isEagleEye) {
if (_detRank>=1&&Array.isArray(st.innerDecor)) {
for (let di=0;di<st.innerDecor.length;di++) {
const dp=st.innerDecor[di];
if (dp.x<camX - 70||dp.x>camX + viewW + 70||dp.y<camY - 80||dp.y>camY + viewH + 70) continue;
renderables.push({kind:"prop",y:dp.y,pr:dp});
}
}
for (let ni=0;ni<st.npcs.length;ni++) {
const npc=st.npcs[ni];
if (npc.x<camX - 50||npc.x>camX + viewW + 50||npc.y<camY - 50||npc.y>camY + viewH + 50) continue;
renderables.push({kind:"npc",y:npc.y,npc});
}
}
}
}
if (!isEagleEye) {
const pNX=Math.max(0,Math.min(28,Math.floor(cEndX - cStartX) + 1));
const pNY=Math.max(0,Math.min(28,Math.floor(cEndY - cStartY) + 1));
for (let iy=0;iy<pNY;iy++) {
const cy=cStartY + iy;
for (let ix=0;ix<pNX;ix++) {
const cx=cStartX + ix;
const cList=this._chunkCreatures.get(`${cx}_${cy}`);
if (cList) {
for (let i=0;i<cList.length;i++) {
const cr=cList[i];
if (cr.x<camX - 45||cr.x>camX + viewW + 45||cr.y<camY - 45||cr.y>camY + viewH + 45) continue;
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
} else if (item.kind==="building") {
if (global.FiveRegionsArchitecture) global.FiveRegionsArchitecture.renderBuilding25D(ctx,item.b,item.archStyle,t,camX,camY);
} else if (item.kind==="landmark") {
if (global.FiveRegionsArchitecture) global.FiveRegionsArchitecture.renderCenterLandmark(ctx,item.st,t,camX,camY);
} else if (item.kind==="npc") {
const npc=item.npc;
ctx.save();ctx.translate(npc.x - camX,npc.y - camY);
ctx.fillStyle="rgba(0,0,0,0.34)";ctx.beginPath();ctx.ellipse(0,12,10,4,0,0,Math.PI*2);ctx.fill();
if (global.CharacterArtRenderer) {
if ((_detRank<=2||z<0.85)&&typeof global.CharacterArtRenderer.drawCharacterCached==="function") {
global.CharacterArtRenderer.drawCharacterCached(ctx,skins[npc.skinKey]||skins.phuong_chinh,{facing:npc.facing||"down",isMoving:Math.hypot(npc.vx,npc.vy)>4});
} else {
global.CharacterArtRenderer.drawCharacter(ctx,skins[npc.skinKey]||skins.phuong_chinh,{bobY:0,walkPhase:npc.walkPhase||0,facing:npc.facing||"down",isMoving:Math.hypot(npc.vx,npc.vy)>4});
}
}
ctx.font="bold 9.5px Georgia";ctx.textAlign="center";ctx.fillStyle=npc.role==="elder"?"#ffd700" :"#7ef7c4";
ctx.fillText(npc.name,0,-24);
ctx.restore();
} else if (item.kind==="creature") {
if (global.BlessedLandCreatures) global.BlessedLandCreatures.drawCreature(ctx,item.cr,t,z,camX,camY);
} else {
const ghRef=this.sys&&this.sys.game&&this.sys.game.guHouse;
if (ghRef&&ghRef.isBoarded&&global.GuHouseRenderer) global.GuHouseRenderer.renderGuHouseBack(ctx,ghRef,pl,ghCam);
const flyH=this.speedModeIdx>=1?18 :0;
const pz=Math.max(0,(pl.z||0) + flyH);
ctx.save();ctx.translate(pl.x - camX,pl.y - camY);
if (!pl.isSwimming) {
const shS=Math.max(0.42,1 - pz/130);
ctx.fillStyle=`rgba(0,0,0,${(0.44*shS).toFixed(2)})`;
ctx.beginPath();ctx.ellipse(0,14,12*shS,4.5*shS,0,0,Math.PI*2);ctx.fill();
}
ctx.translate(0,-pz);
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
if (ghRef&&ghRef.isBoarded&&global.GuHouseRenderer) global.GuHouseRenderer.renderGuHouseFront(ctx,ghRef,pl,ghCam);
}
}

// 4b. Living World Anomalies, Roaming Cultivators & Enemy Attacks
if (this.encounters) {
this.encounters.renderWorldLayer(ctx,camX,camY,viewW,viewH,t,camX,camY);
}
if (this.siege) {
this.siege.renderWorld(ctx,camX,camY,viewW,viewH,t,camX,camY);
}

// 5. Compass Pointer Arrow toward Target Village/Town (if active!)
if (this._compassTarget) {
const ct=this._compassTarget;
const dist=Math.hypot(ct.x - pl.x,ct.y - pl.y);
if (dist>160) {
const ang=Math.atan2(ct.y - pl.y,ct.x - pl.x);
const px=(pl.x - camX) + Math.cos(ang)*(66 / Math.max(0.45,Math.min(1.5,z)));
const py=(pl.y - camY) + Math.sin(ang)*(66 / Math.max(0.45,Math.min(1.5,z)));
ctx.save();ctx.translate(px,py);ctx.rotate(ang);
ctx.fillStyle="#ffd700";ctx.strokeStyle="#000000";ctx.lineWidth=1.5;
ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-8,-7);ctx.lineTo(-4,0);ctx.lineTo(-8,7);ctx.closePath();ctx.fill();ctx.stroke();
ctx.restore();
} else {
this._compassTarget=null;
}
}

// Particles & Floating Texts
if (_fxRank>=1) for (const lf of this.leaves) {ctx.save();ctx.globalAlpha=lf.life/lf.maxLife;ctx.fillStyle=lf.col;ctx.beginPath();ctx.ellipse(lf.x - camX,lf.y - camY,3.5,2,t*4,0,Math.PI*2);ctx.fill();ctx.restore();}
if (_fxRank>=1) for (const rd of this.rockDebris) {ctx.save();ctx.globalAlpha=rd.life/rd.maxLife;ctx.fillStyle=rd.col;ctx.fillRect(rd.x - camX,rd.y - camY,rd.sz,rd.sz);ctx.restore();}
const _exV=global.VanCoSkillVfx;
for (const ar of this.aoeRings) {const r=Math.max(0,ar.life/ar.maxLife);const rad=ar.r + (ar.maxR - ar.r)*(1 - r);if (_exV&&typeof _exV.drawAoE==="function") _exV.drawAoE(ctx,ar,ar.x - camX,ar.y - camY,rad,1 - r,r*0.9,t);else {ctx.save();ctx.globalAlpha=r*0.85;ctx.strokeStyle=ar.color;ctx.lineWidth=3.2;ctx.beginPath();ctx.arc(ar.x - camX,ar.y - camY,rad,0,Math.PI*2);ctx.stroke();ctx.restore();}}
for (const pb of this.projectiles) {if (_exV&&typeof _exV.drawProjectile==="function") {if (pb.trail&&pb.trail.length>1) _exV.drawProjectileTrail(ctx,{trail:pb.trail,color:pb.color,radius:pb.r||12},camX,camY);_exV.drawProjectile(ctx,{radius:pb.r||12,color:pb.color,path:pb.path,vfxShape:pb.vfxShape},pb.x - camX,pb.y - camY,Math.atan2(pb.vy||0,pb.vx||1),t);}else {ctx.save();ctx.fillStyle=pb.color;ctx.beginPath();ctx.arc(pb.x - camX,pb.y - camY,pb.r,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#ffffff";ctx.lineWidth=1.4;ctx.stroke();ctx.restore();}}
ctx.font="bold 13px Georgia";ctx.textAlign="center";
for (const ft of this.floats) {ctx.save();ctx.globalAlpha=ft.life/ft.maxLife;ctx.fillStyle=ft.color;ctx.fillText(ft.text,ft.x - camX,ft.y - camY);ctx.restore();}
const _gFrVfx=this.sys&&this.sys.game;
if (_gFrVfx&&_gFrVfx.combat&&typeof _gFrVfx.combat.renderExplorerVfx==="function") {
_gFrVfx.combat.renderExplorerVfx(ctx,camX,camY,viewW,viewH,z,this._dpr||1,W);
}
ctx.restore();

// 6. CACHED ZERO-LAG INFINITE RADAR MINIMAP (Rebakes only when moving >180px!)
const mmSz=(W<640)?96 :134;
const mmX=W - mmSz - 12;const mmY=isMob?44 :12;
const radarRange=12500;
ctx.save();
ctx.fillStyle="rgba(6,12,18,0.88)";ctx.fillRect(mmX,mmY,mmSz,mmSz);

if (this.worldGen) {
const needRadarRebake=(!this._radarCanvas||this._radarCenterX===null||Math.hypot(this.pl.x - this._radarCenterX,this.pl.y - this._radarCenterY)>180);
if (needRadarRebake) {
this._radarCenterX=this.pl.x;
this._radarCenterY=this.pl.y;
const gridN=20;
if (!this._radarCanvas) {
this._radarCanvas=document.createElement("canvas");
this._radarCanvas.width=gridN;this._radarCanvas.height=gridN;
}
const rctx=this._radarCanvas.getContext("2d");
for (let ry=0;ry<gridN;ry++) {
const wy=this._radarCenterY + ((ry + 0.5)/gridN - 0.5)*radarRange*2;
for (let rx=0;rx<gridN;rx++) {
const wx=this._radarCenterX + ((rx + 0.5)/gridN - 0.5)*radarRange*2;
const s=this.worldGen.sampleTerrain(wx,wy);
const rgb=s.biome.mapRgb||[34,96,62];
rctx.fillStyle=`rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
rctx.fillRect(rx,ry,1,1);
}
}
}
if (this._radarCanvas) {
ctx.drawImage(this._radarCanvas,mmX,mmY,mmSz,mmSz);
}
const radarSettles=this.worldGen.getSettlementsNearRect(this.pl.x - radarRange,this.pl.y - radarRange,this.pl.x + radarRange,this.pl.y + radarRange);
for (const st of radarSettles) {
const mx=mmX + ((st.x - this.pl.x)/(radarRange*2) + 0.5)*mmSz;
const my=mmY + ((st.y - this.pl.y)/(radarRange*2) + 0.5)*mmSz;
if (mx<mmX + 3||mx>mmX + mmSz - 3||my<mmY + 3||my>mmY + mmSz - 3) continue;
ctx.fillStyle=st.isTown?"#ffd700" :"#7ef7c4";
ctx.strokeStyle="#000000";ctx.lineWidth=1;
const sz=st.isTown?5.8 :4.0;
ctx.fillRect(mx - sz,my - sz,sz*2,sz*2);ctx.strokeRect(mx - sz,my - sz,sz*2,sz*2);
}
if (this.encounters) {
const radarAnoms=this.encounters.getAnomaliesNearRect(this.pl.x - radarRange,this.pl.y - radarRange,this.pl.x + radarRange,this.pl.y + radarRange);
for (const an of radarAnoms) {
const ax=mmX + ((an.x - this.pl.x)/(radarRange*2) + 0.5)*mmSz;
const ay=mmY + ((an.y - this.pl.y)/(radarRange*2) + 0.5)*mmSz;
if (ax<mmX + 3||ax>mmX + mmSz - 3||ay<mmY + 3||ay>mmY + mmSz - 3) continue;
ctx.fillStyle=an.accent||"#c278ff";
ctx.beginPath();ctx.moveTo(ax,ay - 4);ctx.lineTo(ax + 4,ay);ctx.lineTo(ax,ay + 4);ctx.lineTo(ax - 4,ay);ctx.closePath();ctx.fill();
}
}
}
ctx.strokeStyle=this.regionCfg?this.regionCfg.color :"#ffd700";ctx.lineWidth=1.8;ctx.strokeRect(mmX,mmY,mmSz,mmSz);
// Center white player dot
ctx.fillStyle="#ffffff";ctx.strokeStyle="#000000";ctx.lineWidth=1.2;
ctx.beginPath();ctx.arc(mmX + mmSz*0.5,mmY + mmSz*0.5,3.4,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.font="bold 9.5px Georgia";ctx.textAlign="center";ctx.fillStyle="#ffd700";
ctx.fillText(`${this.regionCfg?this.regionCfg.name :"Ngũ Vực"} • Vô Hạn ∞`,mmX + mmSz*0.5,mmY + mmSz + 11);
ctx.restore();
}

close() {
this.active=false;
const _gFrCls=this.sys&&this.sys.game;
if (_gFrCls&&_gFrCls.combat&&typeof _gFrCls.combat.detachExplorerBridge==="function") {
_gFrCls.combat.detachExplorerBridge();
}
if (this._rafId) {cancelAnimationFrame(this._rafId);this._rafId=null;}
this.keys={};
if (this._joy&&this._joy.reset) this._joy.reset();
if (this._screen) this._screen.classList.add("hidden");
const mm=document.getElementById("fr-mobile-menu-modal");if (mm) mm.classList.add("hidden");
const sm=document.getElementById("fr-settlement-modal");if (sm) sm.classList.add("hidden");
const em=document.getElementById("fr-encounter-modal");if (em) em.classList.add("hidden");
const am=document.getElementById("fr-auction-modal");if (am) am.classList.add("hidden");
const arm=document.getElementById("fr-arena-modal");if (arm) arm.classList.add("hidden");
const g=this.sys&&this.sys.game;
if (global.vanCoSettings&&global.vanCoSettings.isLowEndMobile&&global.vanCoSettings.isLowEndMobile()) {
this._clearAllChunkCaches();
global.vanCoSettings.flushAllGpuCaches(true);
}
if (g&&g.ui) {
g.ui.updateHubTopbar();
if (g.ui.activeHubTab==="tab-five-regions") g.ui.renderFiveRegionsTab();
}
}
}

global.FiveRegionsExplorer=FiveRegionsExplorer;
})(window);
