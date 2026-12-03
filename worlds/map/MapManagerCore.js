(function (global) {
"use strict";
const {TILE_SIZE,GRID_COLS,GRID_ROWS,WORLD_WIDTH,WORLD_HEIGHT,ARENA_RADIUS,TILE_TYPES,STAGE_THEMES,BIOME_FLORA_PACKS,WORLD_REGIONS,TRADITIONAL_HOURS,WEATHER_TYPES}=global.VanCoMapData;
class MapManager {
constructor() {
this.tileSize=TILE_SIZE;
this.cols=GRID_COLS;
this.rows=GRID_ROWS;
this.worldWidth=WORLD_WIDTH;
this.worldHeight=WORLD_HEIGHT;
this.arenaRadius=ARENA_RADIUS;
this.camera={
x:1600,
y:1600,
width:1280,
height:720,
screenWidth:1280,
screenHeight:720,
zoom:1.0,
minZoom:0.15,
maxZoom:20.0
};
this.worldTime={
year:1,
day:1,
hourFloat:9.0,
weatherIndex:0,
weatherTimer:90
};
this.currentStageId=null;
this.activeTheme=STAGE_THEMES.stage_1;
this.arenaCenterX=4000;
this.arenaCenterY=4000;
this.grid=[];
this.decorations=[];
this.resourceNodes=[];
this.weatherParticles=[];
this._chunkSizeTiles=16;
this._chunkCache=new Map();
this._decorByChunk=new Map();
this._waterSpansByChunk=new Map();
this._waterShoresByChunk=new Map();
this.waterRipples=[];
this._dynamicPropsByChunk=new Map();
this.fallingLeaves=[];
this.rockDebris=[];
this._vignetteCanvas=null;
this._vignetteKey='';
this.worldMap=global.WorldMap?new global.WorldMap(this) :null;
this._initWeatherParticles();
this.applyStageTheme({
id:"stage_1",
arenaCenterX:4000,
arenaCenterY:4000,
reqRank:1
});
}
_seededRandom(x,y,seedOffset=0) {
const sin=Math.sin((x + seedOffset)*12.9898 + (y + seedOffset)*78.233)*43758.5453;
return sin - Math.floor(sin);
}
getRandomWalkablePoint(centerX=this.arenaCenterX,centerY=this.arenaCenterY,minRadius=180,maxRadius=1220) {
for (let attempt=0;attempt<35;attempt++) {
const angle=Math.random()*Math.PI*2;
const dist=minRadius + Math.random()*Math.max(40,maxRadius - minRadius);
const px=Math.round(centerX + Math.cos(angle)*dist);
const py=Math.round(centerY + Math.sin(angle)*dist);
if (this.isWalkable(px,py,18)) {
return {x:px,y:py};
}
}
return {
x:Math.max(160,Math.min(this.worldWidth - 160,Math.round(centerX + 220))),
y:Math.max(160,Math.min(this.worldHeight - 160,Math.round(centerY + 220)))
};
}
getRandomFullMapWalkablePoint(margin=240,avoidX=null,avoidY=null,minAvoidDist=0) {
const minX=margin;
const maxX=Math.max(minX + 100,this.worldWidth - margin);
const minY=margin;
const maxY=Math.max(minY + 100,this.worldHeight - margin);
for (let attempt=0;attempt<45;attempt++) {
const px=Math.round(minX + Math.random()*(maxX - minX));
const py=Math.round(minY + Math.random()*(maxY - minY));
if (avoidX!==null&&avoidY!==null&&minAvoidDist>0&&Math.hypot(px - avoidX,py - avoidY)<minAvoidDist) continue;
if (this.isWalkable(px,py,18)) {
return {x:px,y:py};
}
}
return this.getRandomWalkablePoint(this.arenaCenterX,this.arenaCenterY,260,2600);
}
buildFlatTrainingArena(cx=4000,cy=4000) {
this.currentStageId="stage_1";
this.activeTheme=STAGE_THEMES.stage_1;
this.arenaCenterX=cx;
this.arenaCenterY=cy;
this.worldTime.weatherIndex=0;
this.grid=new Array(this.rows);
this.decorations=[];
this.resourceNodes=[];
if (typeof this.clearChunkCache==="function") this.clearChunkCache();
else this._chunkCache.clear();
this._decorByChunk.clear();
this._waterSpansByChunk.clear();
this._waterShoresByChunk.clear();
this.waterRipples=[];
this._dynamicPropsByChunk.clear();
this._minimapTerrainCanvas=null;
this.fallingLeaves=[];
this.rockDebris=[];
for (let r=0;r<this.rows;r++) {
this.grid[r]=new Array(this.cols);
for (let c=0;c<this.cols;c++) {
if (r<=2||r>=this.rows - 3||c<=2||c>=this.cols - 3) {
this.grid[r][c]=TILE_TYPES.CLIFF_BORDER;
} else {
const wx=c*TILE_SIZE + TILE_SIZE*0.5;
const wy=r*TILE_SIZE + TILE_SIZE*0.5;
const d=Math.hypot(wx - cx,wy - cy);
if (d<240) this.grid[r][c]=TILE_TYPES.SPIRIT_FLOOR;
else this.grid[r][c]=((r + c) % 2===0)?TILE_TYPES.GROUND_PRIMARY :TILE_TYPES.GROUND_SECONDARY;
}
}
}
}
_rebuildWaterChunkFor(cx,cy) {
const cs=this._chunkSizeTiles;
const r0=cy*cs;const r1=Math.min(this.rows,r0 + cs);
const c0=cx*cs;const c1=Math.min(this.cols,c0 + cs);
const isW=(rr,cc)=>(rr>=0&&rr<this.rows&&cc>=0&&cc<this.cols&&this.grid[rr][cc]===TILE_TYPES.HAZARD_SHALLOW);
const spans=[];const shores=[];
for (let r=r0;r<r1;r++) {
let runStart=-1;let topStart=-1;let botStart=-1;
for (let c=c0;c<=c1;c++) {
const w=(c<c1)&&isW(r,c);
if (w&&runStart=== -1) runStart=c;
else if (!w&&runStart!== -1) {spans.push({x:runStart*TILE_SIZE,y:r*TILE_SIZE,w:(c - runStart)*TILE_SIZE,h:TILE_SIZE});runStart=-1;}
const hasTop=w&& !isW(r - 1,c);
if (hasTop&&topStart=== -1) topStart=c;
else if (!hasTop&&topStart!== -1) {shores.push({x1:topStart*TILE_SIZE + 2,y1:r*TILE_SIZE + 5,x2:c*TILE_SIZE - 2,y2:r*TILE_SIZE + 5,horiz:true});topStart=-1;}
const hasBot=w&& !isW(r + 1,c);
if (hasBot&&botStart=== -1) botStart=c;
else if (!hasBot&&botStart!== -1) {shores.push({x1:botStart*TILE_SIZE + 2,y1:(r + 1)*TILE_SIZE - 4,x2:c*TILE_SIZE - 2,y2:(r + 1)*TILE_SIZE - 4,horiz:true});botStart=-1;}
if (w&& !isW(r,c - 1)) shores.push({x1:c*TILE_SIZE + 4,y1:r*TILE_SIZE + 2,x2:c*TILE_SIZE + 4,y2:(r + 1)*TILE_SIZE - 2,horiz:false});
if (w&& !isW(r,c + 1)) shores.push({x1:(c + 1)*TILE_SIZE - 4,y1:r*TILE_SIZE + 2,x2:(c + 1)*TILE_SIZE - 4,y2:(r + 1)*TILE_SIZE - 2,horiz:false});
}
}
const key=`${cx}_${cy}`;
if (spans.length>0) this._waterSpansByChunk.set(key,spans); else this._waterSpansByChunk.delete(key);
if (shores.length>0) this._waterShoresByChunk.set(key,shores); else this._waterShoresByChunk.delete(key);
}
paintTerrainBrush(wx,wy,toolObj,brushRadius=1) {
if (!this.grid|| !toolObj) return false;
const centerC=Math.floor(wx / TILE_SIZE);
const centerR=Math.floor(wy / TILE_SIZE);
if (centerR<=2||centerR>=this.rows - 3||centerC<=2||centerC>=this.cols - 3) return false;
const rad=Math.max(0,Math.min(4,(brushRadius||1) - 1));
const cs=this._chunkSizeTiles;
const dirtyChunks=new Set();

if (toolObj.kind==="tile"||toolObj.kind==="erase") {
const tVal=(toolObj.tileVal!==undefined)?toolObj.tileVal :TILE_TYPES.GROUND_PRIMARY;
for (let dr=-rad;dr<=rad;dr++) {
for (let dc=-rad;dc<=rad;dc++) {
const r=centerR + dr;const c=centerC + dc;
if (r<=2||r>=this.rows - 3||c<=2||c>=this.cols - 3) continue;
if (rad>=2&&(dr*dr + dc*dc)>(rad + 0.45)*(rad + 0.45)) continue;
this.grid[r][c]=tVal;
const cx=Math.floor(c / cs);const cy=Math.floor(r / cs);
dirtyChunks.add(`${cx}_${cy}`);
if (toolObj.kind==="erase"||tVal===TILE_TYPES.CLIFF_BORDER||tVal===TILE_TYPES.HAZARD_SHALLOW) {
const tx=c*TILE_SIZE + TILE_SIZE*0.5;
const ty=r*TILE_SIZE + TILE_SIZE*0.5;
const ck=`${cx}_${cy}`;
const dArr=this._dynamicPropsByChunk.get(ck);
if (dArr) {
for (let i=dArr.length - 1;i>=0;i--) {
if (Math.hypot(dArr[i].x - tx,dArr[i].y - ty)<=TILE_SIZE*0.9) dArr.splice(i,1);
}
}
const sArr=this._decorByChunk.get(ck);
if (sArr) {
for (let i=sArr.length - 1;i>=0;i--) {
if (Math.hypot(sArr[i].x - tx,sArr[i].y - ty)<=TILE_SIZE*0.9) sArr.splice(i,1);
}
}
}
}
}
} else if (toolObj.kind==="prop") {
const propType=toolObj.propType||"pine_tree";
const maRef=global.MapArtRenderer;
const isTree=Boolean(maRef&&typeof maRef.isLivingTree==="function"&&maRef.isLivingTree(propType));
const isFlower=Boolean(maRef&&typeof maRef.isLivingFlower==="function"&&maRef.isLivingFlower(propType));
const isRock=Boolean(maRef&&typeof maRef.isInteractiveRock==="function"&&maRef.isInteractiveRock(propType));
const cx=Math.floor(centerC / cs);const cy=Math.floor(centerR / cs);
const ck=`${cx}_${cy}`;
dirtyChunks.add(ck);
if (isTree||isFlower||isRock) {
let dBucket=this._dynamicPropsByChunk.get(ck);
if (!dBucket) {dBucket=[];this._dynamicPropsByChunk.set(ck,dBucket);}
const tooClose=dBucket.some(p=> !p.broken&&Math.hypot(p.x - wx,p.y - wy)<28);
if (!tooClose) {
dBucket.push({
x:wx,y:wy,type:propType,isTree,isFlower,isRock,
radius:isRock?16 :12,swayPhase:Math.random()*6.28,
rustleTimer:0,leafCd:0,hp:isRock?95 :100,maxHp:95,cracked:false,hitFlash:0,broken:false
});
}
} else {
let sBucket=this._decorByChunk.get(ck);
if (!sBucket) {sBucket=[];this._decorByChunk.set(ck,sBucket);}
const tooClose=sBucket.some(p=>Math.hypot(p.x - wx,p.y - wy)<24);
if (!tooClose) {
sBucket.push({x:wx,y:wy,type:propType});
sBucket._sorted=false;
}
}
}

this._minimapTerrainCanvas=null;
for (const ck of dirtyChunks) {
const oldCv=this._chunkCache.get(ck);
if (oldCv) {oldCv.width=0;oldCv.height=0;}
this._chunkCache.delete(ck);
const parts=ck.split("_");
this._rebuildWaterChunkFor(parseInt(parts[0],10),parseInt(parts[1],10));
}
return true;
}
applyStageTheme(stageObj) {
if (!stageObj) return;
const stageId=stageObj.id||"stage_1";
this.currentStageId=stageId;
this.activeTheme=STAGE_THEMES[stageId]||STAGE_THEMES.stage_1;
this.arenaCenterX=stageObj.arenaCenterX||4000;
this.arenaCenterY=stageObj.arenaCenterY||4000;
const wIdx=WEATHER_TYPES.findIndex(w=>w.id===this.activeTheme.weatherId);
this.worldTime.weatherIndex=wIdx>=0?wIdx :0;
// Unique deterministic seed per stageId (every single one of the 128 maps gets its own unique layout!)
let hash=2166136261;
for (let i=0;i<stageId.length;i++) {
hash ^=stageId.charCodeAt(i);
hash=Math.imul(hash,16777619);
}
const seed=((hash>>>0) % 997) + 17;
this._buildThemedArenaGrid(seed);
this._spawnStageResourceNodes(stageObj);
}
_buildThemedArenaGrid(seed) {
this.grid=new Array(this.rows);
this.decorations=[];
this._chunkCache.clear();
this._decorByChunk.clear();
this._waterSpansByChunk.clear();
this._waterShoresByChunk.clear();
this.waterRipples=[];
this._dynamicPropsByChunk.clear();
this._minimapTerrainCanvas=null;
this.fallingLeaves=[];
this.rockDebris=[];

const cx=this.arenaCenterX||4000;
const cy=this.arenaCenterY||4000;
const pattern=this.activeTheme.gridPattern||"bamboo_grove";
const props=this.activeTheme.propTypes||["pine_tree"];
const flora=BIOME_FLORA_PACKS[this.currentStageId]||{
trees:["ancient_banyan","pine_tree","weeping_willow"],
rocks:["boulder_group","moss_rock","craggy_spire"],
ground:["wild_bush","fern_cluster","wildflowers","earth_mound","pebble_cluster","fallen_log"]
};

// Per-stage organic layout parameters (ensures every map is distinct & spans the FULL 8000x8000 world!)
const pA=(seed*0.73) % 6.283;
const pB=(seed*1.31 + 1.1) % 6.283;
const pC=(seed*2.17 + 0.5) % 6.283;
const f1=0.0011 + ((seed % 7)*0.00014);
const f2=0.0013 + (((seed*3) % 7)*0.00014);
const amp1=340 + (seed % 5)*95;
const amp2=310 + ((seed*5) % 5)*90;
const diagSign=(seed % 2===0)?1 :-1;
const diagShift=((seed % 9) - 4)*220;

// Precompute 9 organic oasis/clearing anchor points distributed across all 9 sectors of the 8000x8000 map
const sectorAnchors=[];
for (let sy=0;sy<3;sy++) {
for (let sx=0;sx<3;sx++) {
const hX=this._seededRandom(sx*13 + 3,sy*17 + 5,seed*7);
const hY=this._seededRandom(sx*29 + 7,sy*11 + 9,seed*11);
const ax=1050 + sx*2600 + (hX - 0.5)*1100;
const ay=1050 + sy*2600 + (hY - 0.5)*1100;
sectorAnchors.push({x:ax,y:ay,rx:180 + hX*150,ry:130 + hY*120,rot:(hX - 0.5)*1.4});
}
}

for (let r=0;r<this.rows;r++) {
this.grid[r]=new Array(this.cols);
for (let c=0;c<this.cols;c++) {
if (r<=2||r>=this.rows - 3||c<=2||c>=this.cols - 3) {
this.grid[r][c]=TILE_TYPES.CLIFF_BORDER;
continue;
}
const wx=c*TILE_SIZE + TILE_SIZE*0.5;
const wy=r*TILE_SIZE + TILE_SIZE*0.5;
const dxC=wx - cx;
const dyC=wy - cy;
const noise=this._seededRandom(c,r,seed*17);
const noise2=this._seededRandom(c + 53,r - 31,seed*29 + 7);
const groveWave=Math.sin(c*0.11 + pA)*Math.cos(r*0.11 - pB) + 0.48*Math.sin((c - r)*0.075 + pC);
const macroWave=Math.sin(wx*0.0014 + pA)*Math.cos(wy*0.0014 + pB) + 0.5*Math.sin((wx + wy)*0.0009 + pC);

// Organic full-map winding roads (span edge-to-edge, NO concentric rings!)
const ewRoadY=cy + Math.sin(wx*f1 + pA)*amp1 + Math.cos(wx*0.0029 + pC)*110;
const nsRoadX=cx + Math.sin(wy*f2 + pB)*amp2 + Math.cos(wy*0.0026 + pA)*110;
const onWindingRoad=(Math.abs(wy - ewRoadY)<52)||(Math.abs(wx - nsRoadX)<52);

// Secondary cross-country valley trails
const subRoad1Y=1950 + Math.sin(wx*0.0016 + pB)*280;
const subRoad2Y=6050 + Math.cos(wx*0.0015 + pC)*280;
const subRoad1X=1950 + Math.cos(wy*0.0016 + pA)*280;
const subRoad2X=6050 + Math.sin(wy*0.0015 + pB)*280;
const onOuterTrail=(Math.abs(wy - subRoad1Y)<36)||(Math.abs(wy - subRoad2Y)<36)||(Math.abs(wx - subRoad1X)<36)||(Math.abs(wx - subRoad2X)<36);

// Diagonal mountain pass road
const diagLine=(dxC*diagSign - dyC) + Math.sin((wx + wy)*0.0015 + pA)*240 + diagShift;
const onDiagPass=Math.abs(diagLine)<46;

// Organic meandering river & tributary across the ENTIRE 8000x8000 map
const mainRiverY=cy + Math.sin(wx*0.00125 + pB + 1.5)*680 + Math.cos(wx*0.0028 - pA)*190 + ((seed % 3) - 1)*450;
const tribRiverX=cx + Math.cos(wy*0.00135 + pC)*620 + Math.sin(wy*0.0031 + pB)*160 - ((seed % 3) - 1)*420;
const inMainRiver=Math.abs(wy - mainRiverY)<92;
const inTribRiver=Math.abs(wx - tribRiverX)<72;

// Starting courtyard sanctuary (rectangular Xianxia stone courtyard at player spawn, NOT a circle!)
const inStartCourtyard=(Math.abs(dxC)<185&&Math.abs(dyC)<150);

let tile=((r + c) % 2===0)?TILE_TYPES.GROUND_PRIMARY :TILE_TYPES.GROUND_SECONDARY;

if (pattern==="imperial_plaza") {
// Grand orthogonal palace city spanning the full 8000x8000 map!
const onGrandAve=(Math.abs(dxC)<64)||(Math.abs(dyC)<64)||(Math.abs((wx % 1600) - 800)<42)||(Math.abs((wy % 1600) - 800)<42);
const inPlazaBlock=(Math.abs((wx % 1600) - 800)<210&&Math.abs((wy % 1600) - 800)<180);
const inCanal=(Math.abs((wx % 3200) - 1600)<48&& !onGrandAve)||(Math.abs((wy % 3200) - 1600)<48&& !onGrandAve);
if (inStartCourtyard||inPlazaBlock) tile=TILE_TYPES.SPIRIT_FLOOR;
else if (onGrandAve) tile=TILE_TYPES.ANCIENT_PATH;
else if (inCanal) tile=TILE_TYPES.HAZARD_SHALLOW;
} else if (pattern==="river_waves") {
// Sweeping full-map river delta & archipelago connected by raised stone causeways!
const broadRiver=Math.abs(wy - mainRiverY)<220||Math.abs(wx - tribRiverX)<165;
const deltaMarsh=(macroWave>0.62&& !onWindingRoad&& !onOuterTrail);
const ferryPier=(Math.abs((wx % 1800) - 900)<165&&Math.abs((wy % 1800) - 900)<135);
if (inStartCourtyard||ferryPier) tile=TILE_TYPES.SPIRIT_FLOOR;
else if (onWindingRoad||onOuterTrail) tile=TILE_TYPES.ANCIENT_PATH;
else if (broadRiver||deltaMarsh) tile=TILE_TYPES.HAZARD_SHALLOW;
} else if (pattern==="lava_cracks") {
// Volcanic caldera with jagged diagonal magma fissures spanning edge-to-edge!
const crack1=Math.abs((dxC*0.85 + dyC*0.52) + Math.sin(wy*0.0038 + pA)*210 + Math.cos(wx*0.0055)*90)<74;
const crack2=Math.abs((dxC*0.48 - dyC*0.88) + Math.cos(wx*0.0035 + pB)*230 - 650)<62;
const crack3=Math.abs((dxC*0.48 - dyC*0.88) + Math.sin(wx*0.0032 + pC)*230 + 980)<58;
if (inStartCourtyard) tile=TILE_TYPES.SPIRIT_FLOOR;
else if (onWindingRoad||onDiagPass) tile=TILE_TYPES.ANCIENT_PATH;
else if (crack1||crack2||crack3||(macroWave>0.82&&noise>0.3)) tile=TILE_TYPES.HAZARD_SHALLOW;
else if (macroWave< -0.78) tile=TILE_TYPES.SPIRIT_FLOOR;
} else if (pattern==="blood_pool") {
// Organic blood-marsh pools & crimson streams spanning the entire map!
const bloodPool=(macroWave>0.54&&noise>0.18)||inTribRiver;
if (inStartCourtyard) tile=TILE_TYPES.SPIRIT_FLOOR;
else if (onWindingRoad||onDiagPass||onOuterTrail) tile=TILE_TYPES.ANCIENT_PATH;
else if (bloodPool) tile=TILE_TYPES.HAZARD_SHALLOW;
else if (macroWave< -0.76) tile=TILE_TYPES.SPIRIT_FLOOR;
} else if (pattern==="sand_dunes") {
// Vast Western Desert with crisscrossing caravan roads & organic oases across all 9 sectors!
let inOasisWater=false;
let inOasisBank=false;
for (let oi=0;oi<sectorAnchors.length;oi++) {
const oa=sectorAnchors[oi];
const odx=wx - oa.x;const ody=wy - oa.y;
if (Math.abs(odx)>oa.rx*1.8||Math.abs(ody)>oa.ry*1.8) continue;
const eDist=(odx*odx)/(oa.rx*oa.rx) + (ody*ody)/(oa.ry*oa.ry);
if (eDist<0.75) {inOasisWater=true;break;}
if (eDist<1.45) inOasisBank=true;
}
if (inStartCourtyard||inOasisBank) tile=TILE_TYPES.SPIRIT_FLOOR;
else if (inOasisWater) tile=TILE_TYPES.HAZARD_SHALLOW;
else if (onWindingRoad||onDiagPass||onOuterTrail) tile=TILE_TYPES.ANCIENT_PATH;
} else if (pattern==="bone_palace") {
// Sprawling pale ossuary halls, rectangular courtyards & winding bone ravines!
const inBoneHall=(Math.abs((wx % 1500) - 750)<230&&Math.abs((wy % 1500) - 750)<165);
if (inStartCourtyard||inBoneHall) tile=TILE_TYPES.SPIRIT_FLOOR;
else if (onWindingRoad||onOuterTrail||onDiagPass) tile=TILE_TYPES.ANCIENT_PATH;
else if (inTribRiver&&noise>0.25) tile=TILE_TYPES.HAZARD_SHALLOW;
} else if (pattern==="ruined_fort") {
// Fortified mountain pass, wide marching highways, rectangular bastions & moat trenches!
const inBastion=(Math.abs((wx % 1700) - 850)<220&&Math.abs((wy % 1700) - 850)<180);
const inMoat=(Math.abs(wy - mainRiverY)<68&& !onWindingRoad&& !onDiagPass);
if (inStartCourtyard||inBastion) tile=TILE_TYPES.SPIRIT_FLOOR;
else if (onWindingRoad||onOuterTrail||onDiagPass) tile=TILE_TYPES.ANCIENT_PATH;
else if (inMoat) tile=TILE_TYPES.HAZARD_SHALLOW;
} else if (pattern==="ice_field") {
// Frozen glacial valleys, cracked ice-river channels & ancient ice terraces!
const glacialCrack=inMainRiver||(macroWave>0.68&&noise>0.24);
if (inStartCourtyard||(macroWave< -0.72)) tile=TILE_TYPES.SPIRIT_FLOOR;
else if (onWindingRoad||onDiagPass||onOuterTrail) tile=TILE_TYPES.ANCIENT_PATH;
else if (glacialCrack) tile=TILE_TYPES.HAZARD_SHALLOW;
} else if (pattern==="cave_stone") {
// Interconnected subterranean galleries, wide chambers & underground spirit-wine springs!
const inChamber=(macroWave< -0.35);
const inUnderSpring=(macroWave>0.66&&noise>0.22);
if (inStartCourtyard||inChamber) tile=TILE_TYPES.SPIRIT_FLOOR;
else if (onWindingRoad||onOuterTrail||onDiagPass) tile=TILE_TYPES.ANCIENT_PATH;
else if (inUnderSpring) tile=TILE_TYPES.HAZARD_SHALLOW;
} else if (pattern==="crystal_rings"||pattern==="cloud_rings") {
// Leyline Crystal Terraces / Celestial Cloud Bridges (rectangular sky-pavilions & leyline avenues — ZERO circles!)
const inPavilion=(Math.abs((wx % 1400) - 700)<235&&Math.abs((wy % 1400) - 700)<185);
const onLeyline=(Math.abs((wx % 1400) - 700)<44)||(Math.abs((wy % 1400) - 700)<44);
const inMistRiver=(inMainRiver&& !inPavilion&& !onLeyline);
if (inStartCourtyard||inPavilion) tile=TILE_TYPES.SPIRIT_FLOOR;
else if (onLeyline||onWindingRoad||onDiagPass) tile=TILE_TYPES.ANCIENT_PATH;
else if (inMistRiver||(pattern==="cloud_rings"&&macroWave>0.62&& !inPavilion)) tile=TILE_TYPES.HAZARD_SHALLOW;
} else {
// bamboo_grove & organic wilderness valleys spanning full 8000x8000!
if (inStartCourtyard) tile=TILE_TYPES.SPIRIT_FLOOR;
else if (onWindingRoad||onOuterTrail||onDiagPass) tile=TILE_TYPES.ANCIENT_PATH;
else if (inMainRiver||(inTribRiver&&macroWave>0.15)) tile=TILE_TYPES.HAZARD_SHALLOW;
else if (macroWave< -0.74&&noise>0.35) tile=TILE_TYPES.SPIRIT_FLOOR;
}

this.grid[r][c]=tile;

// 4-LAYER NATURAL DECORATION ACROSS THE FULL 8000x8000 MAP!
if (
tile!==TILE_TYPES.CLIFF_BORDER&&
tile!==TILE_TYPES.ANCIENT_PATH&&
 !inStartCourtyard
) {
let chosenProp=null;
if (tile===TILE_TYPES.HAZARD_SHALLOW) {
if (noise>0.962) {
chosenProp=(pattern==="blood_pool"||pattern==="lava_cracks")?flora.rocks[0] :"stone_lotus";
}
} else {
const treeThresh=(groveWave>0.32?0.835 :0.938);
if (noise>treeThresh) {
chosenProp=flora.trees[(r*3 + c*5) % flora.trees.length];
} else if (noise2>0.956&&groveWave< -0.22) {
chosenProp=flora.rocks[(r*7 + c*3) % flora.rocks.length];
} else if (noise>0.77&&noise<=0.855) {
chosenProp=flora.ground[(r*11 + c*7) % flora.ground.length];
} else if (noise2>0.892&&noise2<=0.918) {
chosenProp=props[(r + c) % props.length];
}
}

if (chosenProp) {
const jx=(noise2 - 0.5)*16;
const jy=(noise - 0.5)*14;
const maRef=global.MapArtRenderer;
const isTree=Boolean(maRef&&typeof maRef.isLivingTree==="function"&&maRef.isLivingTree(chosenProp));
const isFlower=Boolean(maRef&&typeof maRef.isLivingFlower==="function"&&maRef.isLivingFlower(chosenProp));
const isRock=Boolean(maRef&&typeof maRef.isInteractiveRock==="function"&&maRef.isInteractiveRock(chosenProp));
const ck=`${Math.floor(c / this._chunkSizeTiles)}_${Math.floor(r / this._chunkSizeTiles)}`;
if (isTree||isFlower||isRock) {
const dynItem={
x:wx + jx,y:wy + jy,type:chosenProp,
isTree,isFlower,isRock,
radius:isRock?15 :12,
swayPhase:noise2*6.28,
rustleTimer:0,leafCd:0,
hp:isRock?85 :100,maxHp:85,cracked:false,hitFlash:0,broken:false
};
let dBucket=this._dynamicPropsByChunk.get(ck);
if (!dBucket) {dBucket=[];this._dynamicPropsByChunk.set(ck,dBucket);}
dBucket.push(dynItem);
} else {
const decItem={x:wx + jx,y:wy + jy,type:chosenProp};
this.decorations.push(decItem);
let bucket=this._decorByChunk.get(ck);
if (!bucket) {bucket=[];this._decorByChunk.set(ck,bucket);}
bucket.push(decItem);
}
}
}
}
}
this._buildWaterChunkMetadata();
}
_buildWaterChunkMetadata() {
this._waterSpansByChunk.clear();
this._waterShoresByChunk.clear();
const cs=this._chunkSizeTiles;
const maxCX=Math.ceil(this.cols / cs);
const maxCY=Math.ceil(this.rows / cs);
const isW=(rr,cc)=>(rr>=0&&rr<this.rows&&cc>=0&&cc<this.cols&&this.grid[rr][cc]===TILE_TYPES.HAZARD_SHALLOW);
for (let cy=0;cy<maxCY;cy++) {
const r0=cy*cs;const r1=Math.min(this.rows,r0 + cs);
for (let cx=0;cx<maxCX;cx++) {
const c0=cx*cs;const c1=Math.min(this.cols,c0 + cs);
const spans=[];
const shores=[];
for (let r=r0;r<r1;r++) {
let runStart=-1;
let topStart=-1;
let botStart=-1;
for (let c=c0;c<=c1;c++) {
const w=(c<c1)&&isW(r,c);
if (w&&runStart=== -1) runStart=c;
else if (!w&&runStart!== -1) {
spans.push({x:runStart*TILE_SIZE,y:r*TILE_SIZE,w:(c - runStart)*TILE_SIZE,h:TILE_SIZE});
runStart=-1;
}
const hasTop=w&& !isW(r - 1,c);
if (hasTop&&topStart=== -1) topStart=c;
else if (!hasTop&&topStart!== -1) {
shores.push({x1:topStart*TILE_SIZE + 2,y1:r*TILE_SIZE + 5,x2:c*TILE_SIZE - 2,y2:r*TILE_SIZE + 5,horiz:true});
topStart=-1;
}
const hasBot=w&& !isW(r + 1,c);
if (hasBot&&botStart=== -1) botStart=c;
else if (!hasBot&&botStart!== -1) {
shores.push({x1:botStart*TILE_SIZE + 2,y1:(r + 1)*TILE_SIZE - 4,x2:c*TILE_SIZE - 2,y2:(r + 1)*TILE_SIZE - 4,horiz:true});
botStart=-1;
}
if (w&& !isW(r,c - 1)) {
shores.push({x1:c*TILE_SIZE + 4,y1:r*TILE_SIZE + 2,x2:c*TILE_SIZE + 4,y2:(r + 1)*TILE_SIZE - 2,horiz:false});
}
if (w&& !isW(r,c + 1)) {
shores.push({x1:(c + 1)*TILE_SIZE - 4,y1:r*TILE_SIZE + 2,x2:(c + 1)*TILE_SIZE - 4,y2:(r + 1)*TILE_SIZE - 2,horiz:false});
}
}
}
if (spans.length>0) this._waterSpansByChunk.set(`${cx}_${cy}`,spans);
if (shores.length>0) this._waterShoresByChunk.set(`${cx}_${cy}`,shores);
}
}
}
isWaterAt(x,y) {
const col=Math.floor(x / TILE_SIZE);
const row=Math.floor(y / TILE_SIZE);
if (row<0||row>=this.rows||col<0||col>=this.cols) return false;
return this.grid[row][col]===TILE_TYPES.HAZARD_SHALLOW;
}
getLiquidStyle() {
if (global.MapArtRenderer&&typeof global.MapArtRenderer.getLiquidStyle==="function") {
return global.MapArtRenderer.getLiquidStyle(this.activeTheme,this.currentStageId);
}
return {kind:"water",rippleCol:"rgba(205,248,255,0.78)"};
}
spawnWaterRipple(x,y,isSplash=false,color=null) {
if (!this.waterRipples) this.waterRipples=[];
if (this.waterRipples.length>=28) this.waterRipples.shift();
const liq=this.getLiquidStyle();
this.waterRipples.push({
x,y,
startR:isSplash?6 :4,
maxR:isSplash?38 :24,
life:isSplash?0.58 :0.48,
maxLife:isSplash?0.58 :0.48,
isSplash:Boolean(isSplash),
color:color||liq.rippleCol
});
}
_spawnStageResourceNodes(stageObj) {
this.resourceNodes=[];
const rank=stageObj.reqRank||1;
const isSpecial=Boolean(stageObj.isSpecialResourceStage);
const resPool=this.activeTheme.stageResources||["spirit_herb","primeval_stone","wild_gu"];
const nodeMetaMap={
primeval_stone:{name:"Mạch Nguyên Thạch Lộ Thiên",icon:"💎",color:"#4cd964",itemId:"primeval_stone",min:({1:2,2:5,3:18,4:80,5:320,6:1100,7:3400,8:10000,9:30000}[rank]||2),max:({1:4,2:10,3:36,4:160,5:640,6:2200,7:6800,8:20000,9:60000}[rank]||4)},
spirit_herb:{name:"Bụi Thanh Linh Thảo",icon:"🌿",color:"#5cc995",itemId:"spirit_herb",min:1,max:1},
ration_meat:{name:"Bãi Săn Thịt Thú Rừng",icon:"🍖",color:"#e67e22",itemId:"ration_meat",min:1,max:1},
moon_orchid:{name:"Khóm Nguyệt Lan Hoa",icon:"🌸",color:"#e6a8d7",itemId:"moon_orchid",min:1,max:1},
bronze_ore:{name:"Mạch Thanh Đồng Khoáng",icon:"🪨",color:"#8aa69b",itemId:"bronze_ore",min:1,max:1},
red_iron_ore:{name:"Mạch Xích Thiết Tinh Khoáng",icon:"🧱",color:"#e05252",itemId:"red_iron_ore",min:1,max:1},
wind_essence_crystal:{name:"Phong Tuyền Tinh Thạch",icon:"🎐",color:"#6ce6b8",itemId:"wind_essence_crystal",min:1,max:1},
beast_blood_core:{name:"Huyết Tinh Ngưng Tụ",icon:"🩸",color:"#d93838",itemId:"beast_blood_core",min:1,max:1},
jade_bone:{name:"Cốt Tủy Bạch Ngọc",icon:"🦴",color:"#dce8f2",itemId:"jade_bone",min:1,max:1},
hundred_year_ginseng:{name:"Bách Niên Khổ Sâm",icon:"🥕",color:"#f7c948",itemId:"hundred_year_ginseng",min:1,max:1},
soul_crystal:{name:"Đãng Hồn Tinh Thạch",icon:"🔮",color:"#c278ff",itemId:"soul_crystal",min:1,max:1},
spirit_liquor:{name:"Hũ Thanh Trúc Linh Tửu",icon:"🍶",color:"#ffd166",itemId:"spirit_liquor",min:1,max:1},
ice_essence_shard:{name:"Khối Hàn Băng Tinh Tủy",icon:"🧊",color:"#80e8ff",itemId:"ice_essence_shard",min:1,max:1},
spring_water_pearl:{name:"Suối Linh Tuyền Thủy Châu",icon:"💧",color:"#4ce6ff",itemId:"spring_water_pearl",min:1,max:1},
earth_fire_core:{name:"Mạch Địa Hỏa Tinh Hạch",icon:"🔥",color:"#ff6b35",itemId:"earth_fire_core",min:1,max:1},
thunder_crystal:{name:"Lôi Minh Tinh Thạch",icon:"⚡",color:"#c278ff",itemId:"thunder_crystal",min:1,max:1},
venom_nectar:{name:"Ổ Ngũ Độc Chướng Dịch",icon:"🧪",color:"#9b59b6",itemId:"venom_nectar",min:1,max:1},
shadow_obsidian:{name:"Khối U Minh Hắc Tinh",icon:"🌑",color:"#5d6d7e",itemId:"shadow_obsidian",min:1,max:1},
yellow_earth_sand:{name:"Bãi Hoàng Thổ Tinh Sa",icon:"🏜️",color:"#d4af37",itemId:"yellow_earth_sand",min:1,max:1},
star_wisdom_fruit:{name:"Cây Tinh Thần Trí Quả",icon:"🍇",color:"#7ef7f0",itemId:"star_wisdom_fruit",min:1,max:1},
void_space_crystal:{name:"Mảnh Hư Không Tinh Thạch",icon:"🌌",color:"#a29bfe",itemId:"void_space_crystal",min:1,max:1},
time_river_dew:{name:"Sương Quang Âm Thủy Lộ",icon:"⏳",color:"#ffeaa7",itemId:"time_river_dew",min:1,max:1},
desolate_beast_meat:{name:"Thịt Hoang Thú Tinh Nhục",icon:"🥩",color:"#e05252",itemId:"desolate_beast_meat",min:1,max:1},
remnant_recipe:{name:"Bia Đá Cổ Phương Tàn Quyển",icon:"📜",color:"#f7c948",itemId:"remnant_recipe",min:1,max:1},
relic_chest:{name:"Cổ Mộ Xá Lợi Cổ (5% Xá Lợi)",icon:"⚱️",color:"#ffd700",isRelicChest:true,min:1,max:1},
human_qi_lotus:{name:"Nhân Khí Linh Liên",icon:"☯️",color:"#00e5ff",isHumanQiNode:true,min:1,max:1},
immortal_stone_vein:{name:"Mạch Tiên Nguyên Thạch (Hiếm)",icon:"🌟",color:"#ffd700",isImmortalVein:true,veinTier:1,min:1,max:1},
supreme_immortal_vein:{name:"Thánh Mạch Tiên Thạch Chí Tôn",icon:"👑",color:"#00e5ff",isImmortalVein:true,veinTier:2,min:1,max:2},
wild_gu:{name:"Cổ Trùng Hoang Dã Ẩn Nấp",icon:"🪲",color:"#ffd700",isWildGu:true}
};
const totalNodes=isSpecial?30 :36;
const nodeCharges=isSpecial?1 :2;
const nodeRespawn=isSpecial?70 :55;
for (let i=0;i<totalNodes;i++) {
const key=resPool[i % resPool.length];
const meta=nodeMetaMap[key]||nodeMetaMap.primeval_stone;
// Half nearby/mid-range for brisk action, half spread across the entire 8000x8000 map!
const pt=(i<Math.ceil(totalNodes*0.45))
?this.getRandomWalkablePoint(this.arenaCenterX,this.arenaCenterY,260,1650)
:this.getRandomFullMapWalkablePoint(260,this.arenaCenterX,this.arenaCenterY,320);
this.resourceNodes.push({
id:`stage_node_${i + 1}`,
type:key,
name:meta.name,
icon:meta.icon,
color:meta.color,
x:pt.x,
y:pt.y,
dangerRank:rank,
itemId:(meta.isWildGu||meta.isRelicChest||meta.isHumanQiNode||meta.isImmortalVein)?null :(meta.itemId||key),
isWildGu:Boolean(meta.isWildGu),
isRelicChest:Boolean(meta.isRelicChest),
isHumanQiNode:Boolean(meta.isHumanQiNode),
isImmortalVein:Boolean(meta.isImmortalVein),
veinTier:meta.veinTier||1,
minYield:meta.min||1,
maxYield:meta.max||1,
charges:nodeCharges,
maxCharges:nodeCharges,
respawnTime:nodeRespawn,
respawnTimer:0
});
}
}
_initWeatherParticles() {
this.weatherParticles=[];
for (let i=0;i<95;i++) {
this.weatherParticles.push({
x:Math.random()*2800,
y:Math.random()*1800,
len:6 + Math.random()*10,
speedX:-1.5,
speedY:5 + Math.random()*4
});
}
}
setZoom(newZoom) {
const clamped=Math.max(
this.camera.minZoom,
Math.min(this.camera.maxZoom,Number(newZoom)||1.0)
);
this.camera.zoom=Number(clamped.toFixed(2));
if (this.camera.screenWidth&&this.camera.screenHeight) {
this.camera.width=this.camera.screenWidth / this.camera.zoom;
this.camera.height=this.camera.screenHeight / this.camera.zoom;
}
return this.camera.zoom;
}
adjustZoom(delta) {
const cur=this.camera.zoom||1.0;
const steps=Math.abs(delta) / 0.10;
const mult=delta>=0?Math.pow(1.18,steps) :Math.pow(1 / 1.18,steps);
return this.setZoom(cur*mult);
}
screenToWorld(screenX,screenY) {
const z=this.camera.zoom||1.0;
return {
x:(screenX / z) + this.camera.x,
y:(screenY / z) + this.camera.y
};
}
worldToScreen(worldX,worldY) {
const z=this.camera.zoom||1.0;
return {
x:(worldX - this.camera.x)*z,
y:(worldY - this.camera.y)*z
};
}
update(dt,player,canvasWidth,canvasHeight) {
const activeStage=global.vanCoTienDoGame&&global.vanCoTienDoGame.activeStage;
if (activeStage&& !activeStage.isTrainingMap&&activeStage.id!==this.currentStageId) {
this.applyStageTheme(activeStage);
}
const z=this.camera.zoom||1.0;
if (canvasWidth&&canvasHeight) {
this.camera.screenWidth=canvasWidth;
this.camera.screenHeight=canvasHeight;
this.camera.width=canvasWidth / z;
this.camera.height=canvasHeight / z;
}
if (player) {
const targetX=player.x - this.camera.width / 2;
const targetY=player.y - this.camera.height / 2;
const camA=Math.min(1,dt*11);
this.camera.x +=(targetX - this.camera.x)*camA;
this.camera.y +=(targetY - this.camera.y)*camA;
if (Math.abs(targetX - this.camera.x)<0.35) this.camera.x=targetX;
if (Math.abs(targetY - this.camera.y)<0.35) this.camera.y=targetY;
if (this.camera.width>=this.worldWidth) {
this.camera.x=(this.worldWidth - this.camera.width)*0.5;
} else {
this.camera.x=Math.max(0,Math.min(this.worldWidth - this.camera.width,this.camera.x));
}
if (this.camera.height>=this.worldHeight) {
this.camera.y=(this.worldHeight - this.camera.height)*0.5;
} else {
this.camera.y=Math.max(0,Math.min(this.worldHeight - this.camera.height,this.camera.y));
}
}
this.worldTime.hourFloat +=dt*0.08;
if (this.worldTime.hourFloat>=24) {
this.worldTime.hourFloat -=24;
this.worldTime.day +=1;
}
if (this.waterRipples&&this.waterRipples.length>0) {
for (let i=this.waterRipples.length - 1;i>=0;i--) {
this.waterRipples[i].life -=dt;
if (this.waterRipples[i].life<=0) this.waterRipples.splice(i,1);
}
}
if (this.fallingLeaves&&this.fallingLeaves.length>0) {
for (let i=this.fallingLeaves.length - 1;i>=0;i--) {
const lf=this.fallingLeaves[i];
lf.x +=lf.vx*dt;lf.y +=lf.vy*dt;lf.life -=dt;
if (lf.life<=0) this.fallingLeaves.splice(i,1);
}
}
if (this.rockDebris&&this.rockDebris.length>0) {
for (let i=this.rockDebris.length - 1;i>=0;i--) {
const rd=this.rockDebris[i];
rd.x +=rd.vx*dt;rd.y +=rd.vy*dt;rd.vy +=340*dt;rd.life -=dt;
if (rd.life<=0) this.rockDebris.splice(i,1);
}
}
// Player brushing past living trees triggers wind rustle & falling leaves!
if (player&&this._dynamicPropsByChunk&&this._dynamicPropsByChunk.size>0) {
const chunkPx=this._chunkSizeTiles*TILE_SIZE;
const pcx=Math.floor(player.x / chunkPx);
const pcy=Math.floor(player.y / chunkPx);
const dProps=this._dynamicPropsByChunk.get(`${pcx}_${pcy}`);
if (dProps) {
for (let i=0;i<dProps.length;i++) {
const pr=dProps[i];
if (pr.broken) continue;
if (pr.rustleTimer>0) pr.rustleTimer=Math.max(0,pr.rustleTimer - dt);
if (pr.leafCd>0) pr.leafCd=Math.max(0,pr.leafCd - dt);
if (pr.hitFlash>0) pr.hitFlash=Math.max(0,pr.hitFlash - dt);
if ((pr.isTree||pr.isFlower)&&player.isMoving&&pr.leafCd<=0&&Math.hypot(player.x - pr.x,player.y - pr.y)<(pr.isFlower?26 :44)) {
pr.rustleTimer=0.45;pr.leafCd=1.0;
const col=(global.MapArtRenderer&&global.MapArtRenderer.getPropLeafColor)?global.MapArtRenderer.getPropLeafColor(pr.type) :"#5cc995";
const _lowQ=global.vanCoSettings&&global.vanCoSettings.get("graphicsQuality")==="low";
if (!_lowQ&&this.fallingLeaves.length<36) {
for (let k=0;k<3;k++) {
this.fallingLeaves.push({x:pr.x + (Math.random() - 0.5)*26,y:pr.y - 26 + Math.random()*12,vx:14 + Math.random()*22,vy:18 + Math.random()*16,col,life:1.1,maxLife:1.1});
}
}
}
}
}
}
for (const node of this.resourceNodes) {
if (node.charges<=0) {
node.respawnTimer -=dt;
if (node.respawnTimer<=0) {
node.charges=node.maxCharges;
node.respawnTimer=0;
}
}
}
}
}
MapManager._INTERNAL={TILE_SIZE,GRID_COLS,GRID_ROWS,WORLD_WIDTH,WORLD_HEIGHT,ARENA_RADIUS,TILE_TYPES,STAGE_THEMES,BIOME_FLORA_PACKS,WORLD_REGIONS,TRADITIONAL_HOURS,WEATHER_TYPES};
global.MapManager=MapManager;
})(window);
