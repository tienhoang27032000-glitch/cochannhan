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

const mScale=(global.vanCoSettings&&global.vanCoSettings.getChunkScale()>=1.5)?1.5 :1;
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
}
FiveRegionsExplorer._INTERNAL={CHUNK_PX,TILE_PX,CHUNK_TILES,MACRO_PX,MACRO_CANVAS_PX,MACRO_TILES,MACRO_TILE_PX,ULTRA_PX,ULTRA_CANVAS_PX,ULTRA_SAMPLES,ULTRA_CELL_WORLD,ULTRA_CELL_PX,PX_PER_METER,SPEED_MODES,_intHash};
global.FiveRegionsExplorer=FiveRegionsExplorer;
})(window);
