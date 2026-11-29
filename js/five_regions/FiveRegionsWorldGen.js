(function (global) {
"use strict";

const SETTLEMENT_CELL_PX=10400; // Expansive macro-cell so villages & giant towns are rare, rewarding discoveries!

function hash2D(ix,iy,seed) {
const xh=Math.floor(ix / 4294967296) | 0;
const yh=Math.floor(iy / 4294967296) | 0;
let h=(Math.imul(ix | 0,374761393) + Math.imul(iy | 0,668265263) + Math.imul(xh,1103515245) + Math.imul(yh,1664525) + Math.imul(seed | 0,1442695041)) | 0;
h=(h ^ (h >>> 13)) | 0;
h=Math.imul(h,1274126177);
h=(h ^ (h >>> 16)) >>> 0;
return h / 4294967296;
}

function valueNoise2D(x,y,seed) {
const ix=Math.floor(x);
const iy=Math.floor(y);
const fx=x - ix;
const fy=y - iy;
const ux=fx*fx*fx*(fx*(fx*6 - 15) + 10);
const uy=fy*fy*fy*(fy*(fy*6 - 15) + 10);
const a=hash2D(ix,iy,seed);
const b=hash2D(ix + 1,iy,seed);
const c=hash2D(ix,iy + 1,seed);
const d=hash2D(ix + 1,iy + 1,seed);
const top=a + (b - a)*ux;
const bot=c + (d - c)*ux;
return (top + (bot - top)*uy)*2 - 1;
}

function fbm2D(x,y,seed,octaves=3) {
let sum=0;let amp=0.5;let norm=0;
let px=Number(x)||0;
let py=Number(y)||0;
for (let i=0;i<octaves;i++) {
sum +=valueNoise2D(px,py,seed + i*1013)*amp;
norm +=amp;
const nx=px*1.61 - py*1.21 + 31.7;
const ny=px*1.21 + py*1.61 - 19.3;
px=nx;py=ny;amp *=0.5;
}
return sum / norm;
}

class FiveRegionsWorldGen {
constructor(regionId,worldSeed) {
this.regionId=regionId||"nam_cuong";
this.cfg=global.VanCoFiveRegionsData.getRegionConfig(this.regionId);
this.seed=(Number(worldSeed)|0)||Math.floor(100000 + Math.random()*900000000);
this.sWarpX=(this.seed ^ 0x1a2b3c4d) | 0;
this.sWarpY=(this.seed ^ 0x5e6f7a8b) | 0;
this.sElev=(this.seed ^ 0x2c4d6e8f) | 0;
this.sMoist=(this.seed ^ 0x71359bd3) | 0;
this.sTemp=(this.seed ^ 0x4f91a2c7) | 0;
this.sQi=(this.seed ^ 0x6b2e8351) | 0;
this.sRiverA=(this.seed ^ 0x3d7a19e5) | 0;
this.sRiverB=(this.seed ^ 0x9c4e21b7) | 0;
this.sForest=(this.seed ^ 0x528b74d1) | 0;
this.sRock=(this.seed ^ 0x18f3c6a9) | 0;
this.sSettle=(this.seed ^ 0x44a1c973) | 0;
// Random macro-grid phase offset per seed so settlements NEVER sit at the same coordinates!
this.gridOffX=Math.round((hash2D(11,23,this.sSettle) - 0.5)*SETTLEMENT_CELL_PX);
this.gridOffY=Math.round((hash2D(37,59,this.sSettle) - 0.5)*SETTLEMENT_CELL_PX);
this._settlementCache=new Map();
}

sampleTerrain(wx,wy) {
const rid=this.regionId;
const bmMap=this.cfg.biomes;

const warpScale=0.00021;
const warpAmp=660;
const wdx=fbm2D(wx*warpScale,wy*warpScale,this.sWarpX,2)*warpAmp;
const wdy=fbm2D(wx*warpScale + 17.3,wy*warpScale - 23.1,this.sWarpY,2)*warpAmp;
const ux=wx + wdx;
const uy=wy + wdy;

let elev=fbm2D(ux*0.00024,uy*0.00024,this.sElev,4);
const moist=fbm2D(ux*0.00020,uy*0.00020,this.sMoist,3);
const temp=fbm2D(ux*0.00018,uy*0.00018,this.sTemp,3);
const qi=fbm2D(ux*0.00027,uy*0.00027,this.sQi,3);

let isWater=false;
let isDeepWater=false;
let isBeach=false;
let biomeId="water";

if (rid==="dong_hai") {
const islandField=elev + moist*0.20;
if (islandField<0.02) {
isWater=true;
isDeepWater=(islandField< -0.18);
biomeId="water";
} else {
isBeach=(islandField<0.10);
if (qi>0.26) biomeId="mystic_atoll";
else if (isBeach||temp>0.12) biomeId="coral_island";
else biomeId="jade_island";
}
} else if (rid==="tay_mac") {
// AUTHENTIC WESTERN DESERT: Sweeping golden sand dunes (~64%), red canyons (~20%), crystal mirage (~6%), rare precious oases (~7.5% grove + ~2.5% spring)!
const oasisVal=moist - elev*0.45;
if (oasisVal>0.52) {
isWater=true;
isDeepWater=(oasisVal>0.60);
biomeId="water";
} else if (oasisVal>0.34) {
biomeId="oasis_grove";
isBeach=(oasisVal>0.47);
} else if (qi>0.30) {
biomeId="crystal_mirage";
} else if (elev>0.16) {
biomeId="red_canyon";
} else {
biomeId="golden_dunes";
}
} else {
let isRiver=false;
const rA=fbm2D(ux*0.00028,uy*0.00028,this.sRiverA,3);
const rB=fbm2D(ux*0.00024 + 41.2,uy*0.00024 - 18.7,this.sRiverB,2);
const rWA=elev<0.24?(0.023 + Math.max(0,-elev)*0.019) :0;
const rWB=elev<0.16?(0.017 + Math.max(0,-elev)*0.015) :0;
if ((rWA>0&&Math.abs(rA)<rWA)||(rWB>0&&Math.abs(rB)<rWB)) isRiver=true;

const isLake=(elev< -0.27);
isWater=isLake||isRiver;
isDeepWater=(isLake&&elev< -0.37);
isBeach=(!isWater&&elev< -0.21);

if (isWater) {
biomeId="water";
} else if (rid==="nam_cuong") {
if (elev>0.24) biomeId="mountain_crag";
else if (temp>0.10&&moist>0.02) biomeId="peach_mist";
else if (moist>0.08) biomeId="bamboo_forest";
else biomeId="emerald_valley";
} else if (rid==="trung_chau") {
if (qi>0.30) biomeId="celestial_crystal";
else if (temp>0.12&&moist>0.02) biomeId="wisteria_garden";
else if (elev>0.18||temp>0.08) biomeId="golden_woods";
else biomeId="imperial_plains";
} else {
if (temp< -0.06||elev>0.24) biomeId="frost_tundra";
else if (temp>0.14&&moist<0.08) biomeId="crimson_steppe";
else if (moist>0.16) biomeId="wolf_highland";
else biomeId="golden_steppe";
}
}

return {
biomeId,
biome:bmMap[biomeId]||Object.values(bmMap)[1],
elev,moist,temp,qi,
isWater,isDeepWater,isBeach
};
}

sampleForestDensity(wx,wy) {
return fbm2D(wx*0.0014,wy*0.0014,this.sForest,2);
}

sampleRockDensity(wx,wy) {
return fbm2D(wx*0.0017,wy*0.0017,this.sRock,2);
}

findDrySpawnNear(startX=0,startY=0) {
// Pick a random dry landing point (so player never lands in ocean/lake, and spawn varies naturally!)
for (let ring=0;ring<24;ring++) {
const dist=ring*220;
const samples=ring===0?1 :12;
for (let k=0;k<samples;k++) {
const a=(Math.PI*2*k)/samples + (this.seed % 100)*0.06;
const wx=Math.round(startX + Math.cos(a)*dist);
const wy=Math.round(startY + Math.sin(a)*dist);
if (!this.sampleTerrain(wx,wy).isWater) {
return {x:wx,y:wy};
}
}
}
return {x:startX,y:startY};
}

// ============================================================================
// 100% RANDOM, 3.6x–3.8x LARGER PROCEDURAL VILLAGES & SMALL TOWNS!
// ============================================================================
getSettlementInCell(sx,sy) {
const key=`${sx}_${sy}`;
if (this._settlementCache.has(key)) return this._settlementCache.get(key);

const hRoll=hash2D(sx,sy,this.sSettle);
const hType=hash2D(sx + 19,sy - 31,this.sSettle + 7);
const hSize=hash2D(sx - 23,sy + 41,this.sSettle + 17);
const hOffX=hash2D(sx - 43,sy + 11,this.sSettle + 29);
const hOffY=hash2D(sx + 67,sy - 53,this.sSettle + 53);

let result=null;
// Reduced frequency (~34% per 10,400px macro-cell => ~6.5x rarer than v85 for true open-world discovery!)
if (hRoll<0.34) {
const margin=1550;
const cellX0=sx*SETTLEMENT_CELL_PX + this.gridOffX;
const cellY0=sy*SETTLEMENT_CELL_PX + this.gridOffY;
const wx=Math.round(cellX0 + margin + hOffX*(SETTLEMENT_CELL_PX - margin*2));
const wy=Math.round(cellY0 + margin + hOffY*(SETTLEMENT_CELL_PX - margin*2));

// Check center + 4 wide perimeter points (±480px) so huge towns sit cleanly on dry land
const centerSample=this.sampleTerrain(wx,wy);
const dryPts=[
!centerSample.isWater,
!this.sampleTerrain(wx + 480,wy).isWater,
!this.sampleTerrain(wx - 480,wy).isWater,
!this.sampleTerrain(wx,wy + 480).isWater,
!this.sampleTerrain(wx,wy - 480).isWater
].filter(Boolean).length;

if (!centerSample.isWater&&dryPts>=(this.regionId==="dong_hai"?2 :4)) {
const isTown=(hType<0.40); // 40% Grand Small Towns, 60% Large Villages!
const radius=isTown
?Math.round(1100 + hSize*160) // 1100–1260px (~3.8x old 310px!)
:Math.round(700 + hSize*120); // 700–820px (~3.7x old 205px!)

const pref=this.cfg.prefixes[Math.floor(hash2D(sx*3 + 5,sy*5 - 2,this.sSettle + 101)*this.cfg.prefixes.length) % this.cfg.prefixes.length];
const sufPool=isTown?this.cfg.townSuffixes :this.cfg.villageSuffixes;
const suf=sufPool[Math.floor(hash2D(sx*7 - 3,sy*11 + 4,this.sSettle + 137)*sufPool.length) % sufPool.length];
const name=`${pref} ${suf}`;

const buildings=[];
const roadClear=isTown?96 :66;
const plazaClear=isTown?250 :165;

const overlapsBuilding=(bx,by,bw,bh)=>{
for (let i=0;i<buildings.length;i++) {
const o=buildings[i];
if (Math.abs(bx - o.x)<(bw + o.w)*0.56&&Math.abs(by - o.y)<(bh + o.h)*0.58) return true;
}
return false;
};

if (isTown) {
// GRAND SMALL TOWN: 4 Organized Districts (NE, NW, SE, SW) inside Fortified Walls!
// 1. Key Landmark Buildings framing the Central Plaza (Trấn Phủ, Tửu Lâu, Thương Hội, Đan Phường)
const coreSpecs=[
{dx:-220,dy:-200,kind:"hall",w:156,h:112},
{dx:220,dy:-200,kind:"inn",w:142,h:102},
{dx:-220,dy:205,kind:"guild",w:144,h:104},
{dx:220,dy:205,kind:"alchemy",w:136,h:98}
];
for (let i=0;i<coreSpecs.length;i++) {
const cs=coreSpecs[i];
buildings.push({x:wx + cs.dx,y:wy + cs.dy,kind:cs.kind,w:cs.w,h:cs.h,seed:i + 1});
}

// 2. Market Stalls lining the Main Boulevards!
const stallCoords=[
[-360,-105],[360,-105],[-360,110],[360,110],
[-560,-105],[560,-105],[-560,110],[560,110],
[-115,-390],[115,-390],[-115,390],[115,390]
];
for (let i=0;i<stallCoords.length;i++) {
const [sdx,sdy]=stallCoords[i];
const bx=wx + sdx;const by=wy + sdy;
if (Math.hypot(sdx,sdy)<radius - 170&& !overlapsBuilding(bx,by,86,62)) {
buildings.push({x:bx,y:by,kind:"stall",w:86,h:60,seed:20 + i});
}
}

// 3. Outer Residential & Artisan Rings across all 4 Districts (22–28 additional houses/shops!)
const ringRadii=[radius*0.50,radius*0.72,radius*0.84];
let bIdx=40;
for (let rIdx=0;rIdx<ringRadii.length;rIdx++) {
const rr=ringRadii[rIdx];
const slots=14 + rIdx*4;
for (let s=0;s<slots;s++) {
const a=(Math.PI*2*s)/slots + (hash2D(sx*17 + bIdx,sy*13 + s,this.sSettle) - 0.5)*0.14;
const jitter=(hash2D(sx*11 + s,sy*29 + bIdx,this.sSettle + 3) - 0.5)*75;
const dist=rr + jitter;
const dx=Math.cos(a)*dist;
const dy=Math.sin(a)*dist;
// Keep cardinal grand avenues & wall walk clear!
if (Math.abs(dx)<roadClear + 36||Math.abs(dy)<roadClear + 36) continue;
if (Math.hypot(dx,dy)>radius - 135||Math.hypot(dx,dy)<plazaClear + 55) continue;
const hK=hash2D(sx + bIdx*3,sy - bIdx*5,this.sSettle + 71);
const bKind=hK<0.14?"shop" :(hK<0.24?"forge" :(hK<0.32?"inn" :"house"));
const bw=bKind==="inn"?124 :(bKind==="shop"||bKind==="forge"?108 :(88 + Math.round(hK*28)));
const bh=Math.round(bw*0.76);
const bx=Math.round(wx + dx);
const by=Math.round(wy + dy);
if (!overlapsBuilding(bx,by,bw,bh)) {
buildings.push({x:bx,y:by,kind:bKind,w:bw,h:bh,seed:bIdx});
}
bIdx +=1;
}
}
} else {
// LARGE PROSPEROUS VILLAGE: 2 Organic Rings (16–22 Large Village Homes, Inn, Forge, Market Stalls!)
const vCore=[
{dx:-150,dy:-140,kind:"inn",w:122,h:88},
{dx:150,dy:-140,kind:"shop",w:110,h:82},
{dx:-150,dy:145,kind:"forge",w:106,h:78},
{dx:150,dy:145,kind:"stall",w:88,h:62}
];
for (let i=0;i<vCore.length;i++) {
const vc=vCore[i];
buildings.push({x:wx + vc.dx,y:wy + vc.dy,kind:vc.kind,w:vc.w,h:vc.h,seed:i + 1});
}
const vRings=[radius*0.48,radius*0.74];
let bIdx=20;
for (let rIdx=0;rIdx<vRings.length;rIdx++) {
const rr=vRings[rIdx];
const slots=10 + rIdx*4;
for (let s=0;s<slots;s++) {
const a=(Math.PI*2*s)/slots + (hash2D(sx*19 + bIdx,sy*23 + s,this.sSettle) - 0.5)*0.22;
const dist=rr + (hash2D(sx*7 + s,sy*13 + bIdx,this.sSettle + 9) - 0.5)*68;
const dx=Math.cos(a)*dist;const dy=Math.sin(a)*dist;
if (Math.abs(dx)<roadClear + 26||Math.abs(dy)<roadClear + 26) continue;
if (Math.hypot(dx,dy)>radius - 110||Math.hypot(dx,dy)<plazaClear + 35) continue;
const hK=hash2D(sx + bIdx*5,sy + bIdx*3,this.sSettle + 41);
const bKind=hK<0.18?"shop" :(hK<0.30?"stall" :"house");
const bw=bKind==="stall"?84 :(bKind==="shop"?104 :(84 + Math.round(hK*24)));
const bh=Math.round(bw*0.76);
const bx=Math.round(wx + dx);const by=Math.round(wy + dy);
if (!overlapsBuilding(bx,by,bw,bh)) {
buildings.push({x:bx,y:by,kind:bKind,w:bw,h:bh,seed:bIdx});
}
bIdx +=1;
}
}
}

// Ornamental trees & flowerbeds inside settlement courtyards!
const innerDecor=[];
const decorTrees=this.regionId==="tay_mac"
?["desert_palm","golden_ginkgo"]
:(this.regionId==="bac_nguyen"?["golden_ginkgo","plum_blossom_tree"] :["peach_blossom_tree","spirit_osmanthus","jade_parasol_tree"]);
const decorFlowers=["celestial_peony","jade_orchid_clump","sun_hibiscus","golden_chrysanthemum"];
const dSlots=isTown?12 :8;
for (let i=0;i<dSlots;i++) {
const a=(Math.PI*2*i)/dSlots + 0.35;
const dist=(isTown?295 :195) + (i % 2)*(isTown?260 :165);
const dx=Math.cos(a)*dist;const dy=Math.sin(a)*dist;
if (Math.abs(dx)<roadClear + 20||Math.abs(dy)<roadClear + 20) continue;
const tx=Math.round(wx + dx);const ty=Math.round(wy + dy);
if (!overlapsBuilding(tx,ty,46,46)) {
const isFl=(i % 2===1);
innerDecor.push({
x:tx,y:ty,
type:isFl?decorFlowers[i % decorFlowers.length] :decorTrees[i % decorTrees.length],
isTree:!isFl,isFlower:isFl,isRock:false,swayPhase:i*1.1,rustleTimer:0,leafCd:0
});
}
}

// Local NPCs roaming plaza & avenues (8–10 for Villages, 14–16 for Towns!)
const npcs=[];
const skinPool=["phuong_chinh","thuong_tam_tu","bach_ngung_bang","phuong_cuu_ca","hac_lau_lan"];
const npcRoles=isTown
?[
"Trưởng Trấn","Chưởng Quầy Thương Hội","Chủ Tửu Lâu","Luyện Đan Sư",
"Cổ Sư Tuần Tra","Cổ Sư Tuần Tra","Thương Nhân Du Hành","Thương Nhân Du Hành",
"Thợ Rèn Cổ Tài","Võ Sĩ Hộ Vệ","Cư Dân Thành Thị","Cư Dân Thành Thị",
"Cư Dân Thành Thị","Khách Trọ Ngũ Vực","Tiểu Nhị Quán Trọ"
]
:[
"Trưởng Làng","Chủ Quán Trọ","Chủ Tiệm Cổ","Thợ Rèn Làng",
"Thương Nhân Lữ Hành","Dân Làng","Dân Làng","Dân Làng","Cổ Sư Trẻ"
];
for (let k=0;k<npcRoles.length;k++) {
const a=(Math.PI*2*k)/npcRoles.length + 0.45;
const r=k<4?(isTown?145 :95) :((isTown?280 :185) + (k % 3)*(isTown?190 :115));
const nx=Math.round(wx + Math.cos(a)*r);
const ny=Math.round(wy + Math.sin(a)*r);
npcs.push({
id:`npc_${sx}_${sy}_${k}`,
name:npcRoles[k],
role:k===0?"elder" :(k===1||k===2?"merchant" :"villager"),
skinKey:skinPool[Math.floor(hash2D(sx + k*9,sy + k*7,this.sSettle + 31)*skinPool.length) % skinPool.length],
x:nx,y:ny,homeX:nx,homeY:ny,vx:0,vy:0,timer:1.5 + k*0.5,facing:"down"
});
}

result={
id:`settle_${this.regionId}_${sx}_${sy}`,
cellX:sx,cellY:sy,
x:wx,y:wy,
radius,
isTown,
name,
archStyle:this.cfg.archStyle,
regionId:this.regionId,
buildings,
innerDecor,
centerProp:{x:wx,y:wy,kind:isTown?"town_pavilion" :"village_plaza"},
npcs
};
}
}

if (this._settlementCache.size>180) {
const oldK=this._settlementCache.keys().next().value;
this._settlementCache.delete(oldK);
}
this._settlementCache.set(key,result);
return result;
}

getSettlementsNearRect(minX,minY,maxX,maxY) {
const pad=1450;
const sx0=Math.floor((minX - pad - this.gridOffX)/SETTLEMENT_CELL_PX);
const sx1=Math.floor((maxX + pad - this.gridOffX)/SETTLEMENT_CELL_PX);
const sy0=Math.floor((minY - pad - this.gridOffY)/SETTLEMENT_CELL_PX);
const sy1=Math.floor((maxY + pad - this.gridOffY)/SETTLEMENT_CELL_PX);
const out=[];
const nSX=Math.max(0,Math.min(40,Math.floor(sx1 - sx0) + 1));
const nSY=Math.max(0,Math.min(40,Math.floor(sy1 - sy0) + 1));
for (let iy=0;iy<nSY;iy++) {
const sy=sy0 + iy;
for (let ix=0;ix<nSX;ix++) {
const st=this.getSettlementInCell(sx0 + ix,sy);
if (st) out.push(st);
}
}
return out;
}

findNearestSettlement(wx,wy,excludeIds=null) {
const cx=Math.floor((wx - this.gridOffX) / SETTLEMENT_CELL_PX);
const cy=Math.floor((wy - this.gridOffY) / SETTLEMENT_CELL_PX);
let best=null;let bestD=Infinity;
for (let r=0;r<=7;r++) {
for (let dy=-r;dy<=r;dy++) {
for (let dx=-r;dx<=r;dx++) {
if (r>0&&Math.abs(dx)<r&&Math.abs(dy)<r) continue;
const st=this.getSettlementInCell(cx + dx,cy + dy);
if (!st) continue;
if (excludeIds&&excludeIds.has(st.id)) continue;
const d=Math.hypot(st.x - wx,st.y - wy);
if (d<bestD) {bestD=d;best=st;}
}
}
if (best) return best;
}
return best;
}
}

FiveRegionsWorldGen.SETTLEMENT_CELL_PX=SETTLEMENT_CELL_PX;
FiveRegionsWorldGen.hash2D=hash2D;
global.FiveRegionsWorldGen=FiveRegionsWorldGen;
})(window);
