(function (global) {
"use strict";

const PRESET_STORAGE_KEY="vanco_training_sandbox_presets_v1";
const TERRAIN_STORAGE_KEY="vanco_training_sandbox_terrain_v1";

const RANK_BASE_STATS={
1:{hp:125,    atk:16,    def:10,    spd:115, shield:0},
2:{hp:245,    atk:29,    def:20,    spd:122, shield:35},
3:{hp:460,    atk:51,    def:40,    spd:128, shield:80},
4:{hp:860,    atk:92,    def:76,    spd:135, shield:160},
5:{hp:1620,   atk:165,   def:145,   spd:142, shield:320},
6:{hp:7400,   atk:1050,  def:780,   spd:152, shield:1400},
7:{hp:21000,  atk:2850,  def:2350,  spd:162, shield:4200},
8:{hp:56000,  atk:7200,  def:6800,  spd:172, shield:12000},
9:{hp:950000, atk:68000, def:48000, spd:188, shield:280000}
};

const BUILTIN_KILLER_MOVES=[
{id:"tb_km_sword_rain",   name:"Vạn Kiếm Quy Tông",        path:"Kiếm Đạo",      color:"#74b9ff", delivery:"fan",    shots:7,  aoeRad:125, powerMult:1.65, status:"bleed",  projShape:"sword_light",   aoeStyle:"sword_array"},
{id:"tb_km_fire_meteor",  name:"Thiên Hỏa Phần Thành",     path:"Viêm Đạo",      color:"#ff6b35", delivery:"meteor", shots:5,  aoeRad:155, powerMult:1.80, status:"burn",   projShape:"fire_orb",      aoeStyle:"flame_burst"},
{id:"tb_km_ice_blizzard", name:"Băng Phong Vạn Dặm",       path:"Băng Đạo",      color:"#80e8ff", delivery:"ring",   shots:8,  aoeRad:165, powerMult:1.55, status:"chill",  projShape:"ice_shard",     aoeStyle:"ice_nova"},
{id:"tb_km_thunder_net",  name:"Cửu Thiên Lôi Đình Trận",  path:"Lôi Đạo",       color:"#c278ff", delivery:"fan",    shots:6,  aoeRad:145, powerMult:1.75, status:"stun",   projShape:"lightning_bolt",aoeStyle:"thunder_ring"},
{id:"tb_km_blood_sea",    name:"Huyết Hải Thao Thiên",     path:"Huyết Đạo",     color:"#e02424", delivery:"ring",   shots:8,  aoeRad:170, powerMult:1.70, status:"bleed",  projShape:"blood_crescent",aoeStyle:"blood_wave"},
{id:"tb_km_soul_shock",   name:"Đãng Hồn Chấn Phách",      path:"Hồn Đạo",       color:"#9b59b6", delivery:"aoe",    shots:4,  aoeRad:185, powerMult:1.65, status:"stun",   projShape:"soul_skull",    aoeStyle:"soul_vortex"},
{id:"tb_km_star_fall",    name:"Tinh Hà Đảo Quán",         path:"Trí Đạo",       color:"#4ce6ff", delivery:"meteor", shots:6,  aoeRad:160, powerMult:1.85, status:null,     projShape:"star_lance",    aoeStyle:"star_field"},
{id:"tb_km_wind_storm",   name:"Lạc Phách Cuồng Phong",    path:"Phong Đạo",     color:"#5cc995", delivery:"ring",   shots:8,  aoeRad:155, powerMult:1.55, status:null,     projShape:"wind_blade",    aoeStyle:"wind_vortex"},
{id:"tb_km_poison_mist",  name:"Vạn Độc Thực Cốt Vực",     path:"Độc Đạo",       color:"#7d3c98", delivery:"aoe",    shots:5,  aoeRad:175, powerMult:1.60, status:"poison", projShape:"poison_drop",   aoeStyle:"poison_cloud"},
{id:"tb_km_time_blade",   name:"Quang Âm Nghịch Chuyển",   path:"Thời Gian Đạo", color:"#ffeaa7", delivery:"beam",   shots:5,  aoeRad:160, powerMult:1.95, status:"chill",  projShape:"time_clock",    aoeStyle:"time_dial"},
{id:"tb_km_space_rend",   name:"Hư Không Trảm Liệt",       path:"Không Gian Đạo",color:"#7ef7f0", delivery:"beam",   shots:6,  aoeRad:150, powerMult:1.85, status:null,     projShape:"space_crescent",aoeStyle:"space_rift"},
{id:"tb_km_myriad_self",  name:"Vạn Ngã Đại Thủ Ấn",       path:"Lực Đạo",       color:"#ffd700", delivery:"ring",   shots:10, aoeRad:200, powerMult:2.10, status:"stun",   projShape:"force_fist",    aoeStyle:"gold_shockwave"}
];

const BRUSH_TOOLS=[
{id:"ground_primary",   label:"🌿 Đất Chính",          kind:"tile",  tileVal:0, color:"#2d5e42"},
{id:"ground_secondary", label:"🌱 Cỏ / Đất Phụ",       kind:"tile",  tileVal:1, color:"#3a7853"},
{id:"ancient_path",     label:"🛤️ Đường Đá Cổ",        kind:"tile",  tileVal:2, color:"#6b6356"},
{id:"spirit_floor",     label:"✨ Sàn Linh Mạch",      kind:"tile",  tileVal:3, color:"#2e8b7d"},
{id:"water_hazard",     label:"🌊 Nước / Dung Nham",   kind:"tile",  tileVal:4, color:"#1d6d96"},
{id:"cliff_wall",       label:"🧱 Vách Đá Chắn",       kind:"tile",  tileVal:9, color:"#4c545e"},
{id:"prop_tree",        label:"🌲 Trồng Cây Rừng",     kind:"prop",  propType:"pine_tree",        color:"#27ae60"},
{id:"prop_bamboo",      label:"🎋 Trồng Trúc Ngọc",    kind:"prop",  propType:"bamboo_clump_tall",color:"#4cd964"},
{id:"prop_rock",        label:"🪨 Đặt Đá Tảng (Phá)",  kind:"prop",  propType:"boulder_group",    color:"#95a5a6"},
{id:"prop_crystal",     label:"🔮 Đặt Tinh Thể Đạo",   kind:"prop",  propType:"blood_crystal",    color:"#c278ff"},
{id:"prop_flower",      label:"🌸 Trồng Hoa Cỏ",       kind:"prop",  propType:"jade_orchid_clump",color:"#ff85d5"},
{id:"eraser",           label:"🧹 Tẩy Sạch (Phẳng)",   kind:"erase", tileVal:0, color:"#ff6b6b"}
];

const _IMAGE_CACHE=new Map();
function getOrLoadCustomImage(dataUrl) {
if (!dataUrl||typeof dataUrl!=="string") return null;
let entry=_IMAGE_CACHE.get(dataUrl);
if (!entry) {
const img=new Image();
entry={img,loaded:false,failed:false};
img.onload=()=>{entry.loaded=true;};
img.onerror=()=>{entry.failed=true;};
img.src=dataUrl;
if (_IMAGE_CACHE.size>=32) {
const oldK=_IMAGE_CACHE.keys().next().value;
_IMAGE_CACHE.delete(oldK);
}
_IMAGE_CACHE.set(dataUrl,entry);
}
return entry;
}

class TrainingSandboxSystem {
constructor(game) {
this.game=game;
this.active=false;
this.baseMapId="flat_arena";
this.brushActive=false;
this.brushTool="cliff_wall";
this.brushSize=2; // 1 | 2 | 3 (radius in tiles)
this.spawnTapMode=false;
this.freezeAI=false;
this.playerGodMode=true;
this.spawnCount=1;
this.spawnPattern="around_player"; // "around_player" | "ring" | "line"
this.customTerrainStrokes=[];
this.dps={total:0,maxHit:0,hits:0,recent:[]};
this.customPresets=this._loadSavedPresets();
this.draft=this.createDefaultDraft();
}

createDefaultDraft(overrides={}) {
return {
id:`tpl_${Date.now()}`,
name:"Bù Nhìn Cổ Tiên",
rank:3,
tier:"boss", // "normal" | "elite" | "boss" | "venerable"
daoPath:"Kiếm Đạo",
hp:15000,
shield:3000,
atk:65,
def:40,
spd:128,
radius:20,
attackRange:460,
aiMode:"retaliate", // "dummy" | "retaliate" | "aggressive"
immortalDummy:false,
visualType:"human", // "human" | "beast" | "custom_image"
skinKey:"phuong_nguyen",
robeColor:"#2b4c7e",
beastTypeId:"green_wolf",
beastColor:"#3b6e52",
customImageDataUrl:"",
customImageShape:"raw", // "raw" | "circle" | "rounded"
customImageScale:1.25,
customImageFlip:true,
guIds:["nguyet_quang_gu","phi_kiem_tien_gu"],
killerMoveIds:["tb_km_sword_rain"],
guHouseId:"",
...overrides
};
}

_getBuiltinPresets() {
return [
this.createDefaultDraft({
id:"builtin_dummy",
name:"🎯 Bù Nhìn Bất Tử (Test DPS)",
rank:3,tier:"boss",daoPath:"Thổ Đạo",
hp:500000,shield:0,atk:0,def:30,spd:0,radius:22,attackRange:120,
aiMode:"dummy",immortalDummy:true,
visualType:"human",skinKey:"phuong_nguyen",
guIds:[],killerMoveIds:[],guHouseId:""
}),
this.createDefaultDraft({
id:"builtin_gu_house_immortal",
name:"🏛️ Cổ Tiên Lái Tiên Cổ Ốc",
rank:7,tier:"boss",daoPath:"Kiếm Đạo",
hp:28000,shield:8000,atk:2200,def:1800,spd:145,radius:24,attackRange:540,
aiMode:"aggressive",immortalDummy:false,
visualType:"human",skinKey:"phuong_cuu_ca",
guIds:["phi_kiem_tien_gu","kiem_don_tien_gu","thuy_trao_gu"],
killerMoveIds:["tb_km_sword_rain","tb_km_space_rend"],
guHouseId:"thuy_ba_lau"
}),
this.createDefaultDraft({
id:"builtin_beast_pack",
name:"🐺 Bầy Yêu Thú Luyện Tập",
rank:2,tier:"normal",daoPath:"Phong Đạo",
hp:320,shield:0,atk:28,def:18,spd:135,radius:16,attackRange:240,
aiMode:"aggressive",immortalDummy:false,
visualType:"beast",beastTypeId:"wind_falcon",beastColor:"#48a888",
guIds:["phong_nhan_gu"],killerMoveIds:[],guHouseId:""
}),
this.createDefaultDraft({
id:"builtin_venerable_test",
name:"👑 Ma Tôn Cửu Chuyển (Toàn Bộ Chiêu)",
rank:9,tier:"venerable",daoPath:"Hồn Đạo",
hp:1500000,shield:300000,atk:45000,def:32000,spd:172,radius:28,attackRange:640,
aiMode:"retaliate",immortalDummy:false,
visualType:"human",skinKey:"u_hon",
guIds:["dang_hon_tien_gu","thuc_hon_tien_gu","huyet_tai_tien_gu"],
killerMoveIds:["tb_km_soul_shock","tb_km_blood_sea","tb_km_myriad_self"],
guHouseId:"bat_thap_bat_giac_chan_duong_lau"
})
];
}

_loadSavedPresets() {
try {
const raw=localStorage.getItem(PRESET_STORAGE_KEY);
if (raw) {
const arr=JSON.parse(raw);
if (Array.isArray(arr)&&arr.length>0) return arr;
}
} catch (e) {}
return this._getBuiltinPresets();
}

savePresets() {
try {
localStorage.setItem(PRESET_STORAGE_KEY,JSON.stringify(this.customPresets.slice(0,24)));
} catch (e) {
// Quota exceeded if large custom images — save lightweight copy without huge dataUrls
try {
const lite=this.customPresets.slice(0,16).map(p=>({...p,customImageDataUrl:(p.customImageDataUrl&&p.customImageDataUrl.length<120000)?p.customImageDataUrl :""}));
localStorage.setItem(PRESET_STORAGE_KEY,JSON.stringify(lite));
} catch (e2) {}
}
}

saveDraftAsPreset(customName=null) {
const copy=JSON.parse(JSON.stringify(this.draft));
if (customName) copy.name=String(customName).trim()||copy.name;
copy.id=`usr_${Date.now()}_${Math.floor(Math.random()*999)}`;
this.customPresets.unshift(copy);
if (this.customPresets.length>24) this.customPresets.pop();
this.savePresets();
return copy;
}

deletePreset(id) {
const idx=this.customPresets.findIndex(p=>p.id===id);
if (idx>=0) {
this.customPresets.splice(idx,1);
this.savePresets();
return true;
}
return false;
}

applyRankDefaultsToDraft(rankVal) {
const r=Math.max(1,Math.min(9,Math.floor(Number(rankVal)||1)));
const base=RANK_BASE_STATS[r]||RANK_BASE_STATS[3];
const tMult=this.draft.tier==="venerable"?3.5 :(this.draft.tier==="boss"?2.4 :(this.draft.tier==="elite"?1.5 :1.0));
this.draft.rank=r;
this.draft.hp=Math.round(base.hp*tMult);
this.draft.shield=Math.round(base.shield*tMult);
this.draft.atk=Math.round(base.atk*(this.draft.tier==="venerable"?1.5 :(this.draft.tier==="boss"?1.25 :1.0)));
this.draft.def=Math.round(base.def*(this.draft.tier==="venerable"?1.35 :(this.draft.tier==="boss"?1.15 :1.0)));
this.draft.spd=base.spd;
}

enterTrainingArena(presetMapId=null) {
const g=this.game;
if (!g|| !g.player|| !g.map) return;
if (presetMapId) this.baseMapId=presetMapId;
this.active=true;
this.brushActive=false;
this.spawnTapMode=false;
this.resetDps();

const mapThemeId=this.baseMapId==="flat_arena"?"stage_1" :this.baseMapId;
const stObj={
id:"training_sandbox",
themeMapId:mapThemeId,
icon:"🥋",
isTrainingMap:true,
noBoss:true,
isSpecialResourceStage:true,
name:"Map Luyện Tập Tự Do (Sandbox)",
reqRank:1,
order:1,
targetKills:0,
arenaCenterX:4000,
arenaCenterY:4000,
arenaBorderColor:"#7ef7f0",
themeTint:null,
kills:0,
harvests:0,
bossSpawned:false,
bossDefeated:false,
bossTotalCount:0,
bossesRemaining:0,
bossEntityIds:[]
};
g.activeStage=stObj;
if (this.baseMapId==="flat_arena"&&typeof g.map.buildFlatTrainingArena==="function") {
g.map.buildFlatTrainingArena(4000,4000);
} else {
g.map.applyStageTheme({id:mapThemeId,arenaCenterX:4000,arenaCenterY:4000,reqRank:1});
}
this.customTerrainStrokes=[];
g.player.x=4000;
g.player.y=4000;
g.player.isDeadVisual=false;
if (g.player.hp<=0) g.player.hp=g.player.maxHp;
g.combat.reset();
if (g.enemies) {
g.enemies.beasts=[];
g.enemies.npcs=[];
}
if (g.beastArmy) g.beastArmy.deploySquadForBattle();
if (g.guHouse) g.guHouse.prepareForBattle();
if (g.stageManager) g.stageManager.reset();
if (g.eventManager) g.eventManager.resetBattleEvents();

g.isBattlePaused=false;
g.currentScreen="battle";
if (!g.hasUserSetZoom) {
const _prefZoom=global.vanCoSettings?(Number(global.vanCoSettings.get("defaultBattleZoom"))||1.0) :1.0;
const _effZoom=(document.body&&document.body.classList.contains("mobile-ui")&&Math.abs(_prefZoom - 1.0)<0.02)?0.78 :_prefZoom;
g.setBattleZoom(_effZoom,false);
}
g._handleResize();
g.ui.showScreen("battle");
if (g.trainingUI&&typeof g.trainingUI.onEnterTraining==="function") {
g.trainingUI.onEnterTraining();
}
// Spawn 1 default dummy automatically if arena is empty so player can test immediately!
this.spawnMonsters(this.customPresets[0]||this.draft,1,"around_player");
if (g.ui) {
g.ui.addLog("🥋 Đã tiến vào 【Map Luyện Tập Tự Do】! Mở 🛠️ Studio để vẽ địa hình, tạo quái tùy chỉnh thông số/ảnh, gán Cổ Trùng, Sát Chiêu & Tiên Cổ Ốc!","cultivation");
g.ui.updateBattleHUD();
}
}

exitTrainingArena() {
this.active=false;
this.brushActive=false;
this.spawnTapMode=false;
if (this.game&&this.game.trainingUI&&typeof this.game.trainingUI.onExitTraining==="function") {
this.game.trainingUI.onExitTraining();
}
}

loadPresetMap(mapId) {
const g=this.game;
if (!g|| !g.map) return;
this.baseMapId=mapId||"flat_arena";
this.customTerrainStrokes=[];
if (this.baseMapId==="flat_arena"&&typeof g.map.buildFlatTrainingArena==="function") {
g.map.buildFlatTrainingArena(4000,4000);
} else {
const themeObj={id:this.baseMapId,arenaCenterX:4000,arenaCenterY:4000,reqRank:1};
g.map.applyStageTheme(themeObj);
if (g.activeStage) g.activeStage.themeMapId=this.baseMapId;
}
if (g.player) {g.player.x=4000;g.player.y=4000;}
if (g.ui) g.ui.addLog(`🗺️ Đã chuyển địa hình luyện tập sang: ${this.getMapDisplayName(this.baseMapId)}`,"system");
}

getMapDisplayName(mapId) {
if (mapId==="flat_arena") return "Bãi Phẳng Trống (100% Phẳng)";
const themes=(global.VanCoMapData&&global.VanCoMapData.STAGE_THEMES)||{};
return (themes[mapId]&&themes[mapId].name)||mapId;
}

flattenArena() {
this.loadPresetMap("flat_arena");
}

paintAtWorld(wx,wy) {
const g=this.game;
if (!this.active|| !g|| !g.map||typeof g.map.paintTerrainBrush!=="function") return false;
const toolObj=BRUSH_TOOLS.find(t=>t.id===this.brushTool)||BRUSH_TOOLS[0];
const ok=g.map.paintTerrainBrush(wx,wy,toolObj,this.brushSize);
if (ok) {
this.customTerrainStrokes.push({x:Math.round(wx),y:Math.round(wy),tool:toolObj.id,sz:this.brushSize});
if (this.customTerrainStrokes.length>1600) this.customTerrainStrokes.shift();
}
return ok;
}

saveCustomTerrain() {
try {
const payload={baseMapId:this.baseMapId,strokes:this.customTerrainStrokes.slice(-1200)};
localStorage.setItem(TERRAIN_STORAGE_KEY,JSON.stringify(payload));
return {success:true,message:`💾 Đã lưu bản đồ luyện tập (${payload.strokes.length} nét vẽ địa hình)!`};
} catch (e) {
return {success:false,message:"Không thể lưu địa hình vào bộ nhớ trình duyệt."};
}
}

loadCustomTerrain() {
try {
const raw=localStorage.getItem(TERRAIN_STORAGE_KEY);
if (!raw) return {success:false,message:"Chưa có bản đồ luyện tập nào được lưu."};
const data=JSON.parse(raw);
this.loadPresetMap(data.baseMapId||"flat_arena");
const strokes=Array.isArray(data.strokes)?data.strokes :[];
for (const s of strokes) {
const toolObj=BRUSH_TOOLS.find(t=>t.id===s.tool);
if (toolObj&&this.game&&this.game.map&&typeof this.game.map.paintTerrainBrush==="function") {
this.game.map.paintTerrainBrush(s.x,s.y,toolObj,s.sz||1);
}
}
this.customTerrainStrokes=strokes;
return {success:true,message:`📂 Đã khôi phục bản đồ luyện tập (${strokes.length} nét vẽ)!`};
} catch (e) {
return {success:false,message:"Lỗi khi đọc bản đồ luyện tập đã lưu."};
}
}

// ============================================================================
// CUSTOM IMAGE IMPORT (AUTO-DOWNSCALE TO <= 256px FOR SMOOTH MOBILE FPS!)
// ============================================================================
processImageFile(file) {
return new Promise((resolve,reject)=>{
if (!file) {reject(new Error("Chưa chọn file ảnh."));return;}
const reader=new FileReader();
reader.onload=(ev)=>{
const img=new Image();
img.onload=()=>{
const maxDim=256;
let w=img.naturalWidth||img.width||128;
let h=img.naturalHeight||img.height||128;
if (w>maxDim||h>maxDim) {
const ratio=Math.min(maxDim / w,maxDim / h);
w=Math.max(16,Math.round(w*ratio));
h=Math.max(16,Math.round(h*ratio));
}
const cv=document.createElement("canvas");
cv.width=w;cv.height=h;
const cctx=cv.getContext("2d");
cctx.clearRect(0,0,w,h);
cctx.drawImage(img,0,0,w,h);
let dataUrl="";
try {dataUrl=cv.toDataURL("image/png");} catch (e) {dataUrl=String(ev.target.result||"");}
getOrLoadCustomImage(dataUrl);
resolve(dataUrl);
};
img.onerror=()=>reject(new Error("File không phải ảnh hợp lệ."));
img.src=String(ev.target.result||"");
};
reader.onerror=()=>reject(new Error("Không thể đọc file ảnh."));
reader.readAsDataURL(file);
});
}

// ============================================================================
// SPAWN UNLIMITED CUSTOM MONSTERS
// ============================================================================
spawnMonsters(tpl=null,count=null,pattern=null,targetPt=null) {
const g=this.game;
if (!g|| !g.enemies|| !g.player) return 0;
const cfg=tpl||this.draft;
const qty=Math.max(1,Math.min(200,Math.floor(Number(count!==null?count :this.spawnCount)||1)));
const pat=pattern||this.spawnPattern||"around_player";
const cx=targetPt?targetPt.x :(g.player.x + 210);
const cy=targetPt?targetPt.y :g.player.y;

const houseData=(global.VanCoGuHouseData&&cfg.guHouseId)?global.VanCoGuHouseData.getGuHouseById(cfg.guHouseId) :null;
const houseExtraShield=houseData?Math.round((houseData.baseShield||600)*1.0) :0;
const totalShield=Math.max(0,Math.round((Number(cfg.shield)||0) + houseExtraShield));
const isVen=(cfg.tier==="venerable");
const isBoss=(cfg.tier==="boss"||isVen);
const isElite=(cfg.tier==="elite");
const rad=Math.max(12,Math.min(90,Math.round(Number(cfg.radius)||20)));
const maxHp=Math.max(1,Math.round(Number(cfg.hp)||1000));
const atk=Math.max(0,Math.round(Number(cfg.atk)||0));
const def=Math.max(0,Math.round(Number(cfg.def)||0));
const spd=Math.max(0,Math.min(600,Math.round(Number(cfg.spd)||0)));
const atkRange=Math.max(40,Math.min(900,Math.round(Number(cfg.attackRange)||420)));
const rank=Math.max(1,Math.min(9,Math.floor(Number(cfg.rank)||1)));

if (cfg.visualType==="custom_image"&&cfg.customImageDataUrl) {
getOrLoadCustomImage(cfg.customImageDataUrl);
}

const guIds=Array.isArray(cfg.guIds)?cfg.guIds.slice() :[];
const kmIds=Array.isArray(cfg.killerMoveIds)?cfg.killerMoveIds.slice() :[];

let spawned=0;
for (let i=0;i<qty;i++) {
let sx=cx;let sy=cy;
if (targetPt&&qty===1) {
sx=targetPt.x;sy=targetPt.y;
} else if (pat==="ring") {
const ang=(Math.PI*2*i)/Math.max(1,qty);
const ringR=Math.min(520,165 + Math.floor(i / 12)*68);
sx=g.player.x + Math.cos(ang)*ringR;
sy=g.player.y + Math.sin(ang)*ringR;
} else if (pat==="line") {
const row=Math.floor(i / 8);
const col=i % 8;
const colsInRow=Math.min(8,qty - row*8);
sx=cx + row*64;
sy=cy + (col - (colsInRow - 1)*0.5)*58;
} else {
// around_player spiral cluster
const ang=i*2.39996 + Math.random()*0.35;
const dist=qty===1?200 :(150 + Math.sqrt(i + 1)*52);
sx=g.player.x + Math.cos(ang)*dist;
sy=g.player.y + Math.sin(ang)*dist;
}
if (g.map) {
sx=Math.max(140,Math.min(g.map.worldWidth - 140,Math.round(sx)));
sy=Math.max(140,Math.min(g.map.worldHeight - 140,Math.round(sy)));
}

const ent={
id:`train_${Date.now()}_${i}_${Math.floor(Math.random()*99999)}`,
entityType:"beast",
isTrainingCustom:true,
typeId:cfg.beastTypeId||"green_wolf",
name:cfg.name||"Quái Luyện Tập",
title:`Luyện Tập ${rank} Chuyển`,
icon:cfg.visualType==="custom_image"?"🖼️" :(cfg.visualType==="human"?"☯️" :"🐺"),
rank:rank,
daoPath:cfg.daoPath||"Kiếm Đạo",
isBoss:isBoss,
isStageBoss:false,
isElite:isElite,
isVenerable:isVen,
isHuman:(cfg.visualType==="human"),
visualType:cfg.visualType||"human",
skinKey:cfg.skinKey||"phuong_nguyen",
customRobeColor:cfg.robeColor||"",
color:cfg.visualType==="beast"?(cfg.beastColor||"#3b6e52") :(cfg.robeColor||"#ff5733"),
projectileColor:cfg.robeColor||"#ff5733",
customImageDataUrl:cfg.visualType==="custom_image"?(cfg.customImageDataUrl||"") :"",
customImageShape:cfg.customImageShape||"raw",
customImageScale:Number(cfg.customImageScale)||1.25,
customImageFlip:cfg.customImageFlip!==false,
aiMode:cfg.aiMode||"retaliate",
immortalDummy:Boolean(cfg.immortalDummy),
_provoked:(cfg.aiMode==="aggressive"),
_lastHitAt:0,
x:sx,y:sy,spawnX:sx,spawnY:sy,
radius:rad,
hp:maxHp,maxHp:maxHp,
shieldHp:totalShield,maxShieldHp:totalShield,
atk:atk,def:def,spd:spd,
aggroRange:760,
attackRange:atkRange,
customGuIds:guIds,
customKillerMoveIds:kmIds,
guHouseId:cfg.guHouseId||"",
guHouseTpl:houseData||null,
guHouseTurretCd:0.9 + Math.random()*0.6,
guHouseUltCd:5.5 + Math.random()*2.5,
attackCooldown:0.7 + Math.random()*0.5,
guSkillCooldown:1.4 + Math.random()*1.0,
killerMoveCooldown:3.2 + Math.random()*1.5,
moveGuCooldown:3.5,
_guCycleIdx:0,
_kmCycleIdx:0,
telegraphState:null,
slowTimer:0,slowFactor:1.0,
hitFlashTimer:0,
enraged:false,
isDead:false,
respawnTimer:999999,
drops:[]
};
g.enemies.beasts.push(ent);
spawned +=1;
}
if (g.combat&&spawned>0) {
g.combat.spawnFloatingText(cx,cy - 36,`⚡ Triệu hồi ${spawned}x 【${cfg.name}】!`,"#7ef7c4");
}
if (g.ui) g.ui.updateBattleHUD();
return spawned;
}

clearAllMonsters() {
const g=this.game;
if (!g|| !g.enemies) return;
g.enemies.beasts=[];
if (g.combat) {
g.combat.projectiles=g.combat.projectiles.filter(p=>p.owner==="player");
g.combat.spawnFloatingText(g.player.x,g.player.y - 36,"🧹 Đã dọn sạch toàn bộ quái!","#7ef7f0");
}
}

clearDeadMonsters() {
const g=this.game;
if (!g|| !g.enemies) return;
g.enemies.beasts=g.enemies.beasts.filter(b=> !b.isDead);
}

healPlayerFull() {
const g=this.game;
if (!g|| !g.player|| !g.aperture) return;
g.player.hp=g.player.maxHp;
g.player.mental=g.player.maxMental;
g.player.stamina=g.player.maxStamina||100;
g.player.isDeadVisual=false;
g.player.postDeathWounded=false;
if (!g.aperture.isImmortal&&g.aperture.aptitude) {
g.aperture.currentEssence=g.aperture.aptitude.maxSeaPercent;
g.aperture.wallPressure=0;
} else if (g.aperture.immortalEssence) {
const rk=g.aperture.rank||6;
g.aperture.immortalEssence[rk]=Math.max(g.aperture.immortalEssence[rk]||0,99);
}
if (g.guSystem&&Array.isArray(g.guSystem.ownedGuList)) {
for (const gu of g.guSystem.ownedGuList) gu.hunger=100;
}
if (g.combat) {
g.combat.guCooldowns={};
g.combat.killerCooldowns={};
g.combat.dashCooldown=0;
g.combat.momentum=100;
g.combat.spawnFloatingText(g.player.x,g.player.y - 40,"💚 Hồi Đầy 100% & Xóa Sạch Hồi Chiêu!","#5cc995");
}
if (g.guHouse&&g.guHouse.isBoarded) {
g.guHouse.shieldHp=g.guHouse.maxShieldHp;
g.guHouse.ultCooldown=0;
}
if (g.ui) g.ui.updateBattleHUD();
}

// ============================================================================
// REAL-TIME DPS TRACKER
// ============================================================================
resetDps() {
this.dps={total:0,maxHit:0,hits:0,recent:[]};
}

recordDamage(amount) {
if (!this.active|| !Number.isFinite(amount)||amount<=0) return;
const now=performance.now();
const v=Math.round(amount);
this.dps.total +=v;
this.dps.hits +=1;
if (v>this.dps.maxHit) this.dps.maxHit=v;
this.dps.recent.push({t:now,v});
if (this.dps.recent.length>240) this.dps.recent.shift();
}

getLiveDps() {
const now=performance.now();
const winMs=3000;
let sum=0;
let firstIdx=0;
const arr=this.dps.recent;
while (firstIdx<arr.length&&now - arr[firstIdx].t>winMs) firstIdx +=1;
if (firstIdx>0) arr.splice(0,firstIdx);
for (let i=0;i<arr.length;i++) sum +=arr[i].v;
return Math.round(sum / (winMs / 1000));
}

// ============================================================================
// CUSTOM ENEMY AI ENGINE (GU WORMS + KILLER MOVES + IMMORTAL GU HOUSES!)
// ============================================================================
getAllAvailableKillerMoves() {
const list=BUILTIN_KILLER_MOVES.map(m=>({...m,source:"Mẫu Luyện Tập"}));
const gs=this.game&&this.game.guSystem;
if (gs&&Array.isArray(gs.savedKillerMoves)) {
for (const mv of gs.savedKillerMoves) {
const cp=mv.combatProfile||{};
list.unshift({
id:`plkm_${mv.id}`,
name:mv.name,
path:mv.path||"Kiếm Đạo",
color:cp.primaryColor||"#ffd700",
delivery:cp.deliveryType==="beam_ray"?"beam" :(cp.deliveryType==="fire_meteor"||cp.deliveryType==="star_meteor"?"meteor" :"ring"),
shots:Math.min(10,Math.max(4,cp.projectileCount||6)),
aoeRad:Math.min(220,Math.max(115,cp.aoeRadius||150)),
powerMult:1.85,
status:null,
projShape:null,
aoeStyle:null,
source:"Sát Chiêu Của Bạn"
});
}
}
return list;
}

updateCustomEnemyAI(b,dt,player,mapManager,combatSystem) {
// Immortal Dummy auto-regen after 2.5s out of combat
if (b.immortalDummy&&b.hp<b.maxHp) {
if (performance.now() - (b._lastHitAt||0)>2500) {
b.hp=b.maxHp;
b.shieldHp=b.maxShieldHp||0;
}
}
if (this.freezeAI) return;
if (b.staggeredTimer&&b.staggeredTimer>0) {
b.staggeredTimer=Math.max(0,b.staggeredTimer - dt);
return;
}
if (b.slowTimer>0) {
b.slowTimer=Math.max(0,b.slowTimer - dt);
if (b.slowTimer<=0) b.slowFactor=1.0;
}
if (b.aiMode==="dummy") return;
if (b.aiMode==="retaliate"&& !b._provoked) return;
if (!player||player.hp<=0) return;

const dist=Math.hypot(player.x - b.x,player.y - b.y);
const ang=Math.atan2(player.y - b.y,player.x - b.x);
const effSpd=(b.spd||0)*(b.slowFactor||1.0);

// 1. Telegraph countdown & Killer Move / Gu House Ultimate impact!
if (b.telegraphState) {
b.telegraphState.timer -=dt;
if (b.telegraphState.timer<=0) {
const ts=b.telegraphState;
b.telegraphState=null;
this._executeCustomTelegraphImpact(b,ts,player,combatSystem);
}
return;
}

// Cooldowns tick
if (b.attackCooldown>0) b.attackCooldown -=dt;
if (b.guSkillCooldown>0) b.guSkillCooldown -=dt;
if (b.killerMoveCooldown>0) b.killerMoveCooldown -=dt;
if (b.moveGuCooldown>0) b.moveGuCooldown -=dt;
if (b.guHouseTurretCd>0) b.guHouseTurretCd -=dt;
if (b.guHouseUltCd>0) b.guHouseUltCd -=dt;

// 2. Movement AI (orbit / approach based on attack range)
if (effSpd>0&&this.game&&this.game.enemies) {
const prefDist=Math.max(48,Math.min(260,(b.attackRange||300)*0.55));
if (dist>prefDist + 32) {
this.game.enemies._moveEntity(b,Math.cos(ang)*effSpd,Math.sin(ang)*effSpd,dt,mapManager);
} else if (dist<prefDist - 42&&b.attackRange>140) {
this.game.enemies._moveEntity(b,-Math.cos(ang)*effSpd*0.75,-Math.sin(ang)*effSpd*0.75,dt,mapManager);
} else if (b.attackRange>140) {
const strafe=ang + Math.PI*0.5;
this.game.enemies._moveEntity(b,Math.cos(strafe)*effSpd*0.55,Math.sin(strafe)*effSpd*0.55,dt,mapManager);
}
}

// 3. Immortal Gu House Turrets & Ultimate!
if (b.guHouseTpl&&combatSystem) {
const hTpl=b.guHouseTpl;
if (hTpl.regenHpPerSec&&b.hp<b.maxHp) {
b.hp=Math.min(b.maxHp,b.hp + hTpl.regenHpPerSec*dt);
}
if (b.guHouseTurretCd<=0&&dist<=(hTpl.turretRange||450) + 120) {
b.guHouseTurretCd=Math.max(0.55,hTpl.turretInterval||0.9);
const shots=Math.min(5,hTpl.turretShots||2);
const spread=(shots - 1)*0.16;
const tDmg=Math.max(12,Math.round((b.atk||40)*0.72 + (hTpl.baseTurretDmg||40)*0.35));
for (let i=0;i<shots;i++) {
const off=shots===1?0 :(-spread*0.5 + (spread / (shots - 1))*i);
combatSystem.spawnProjectile({
owner:"enemy",attackerRef:b,name:`🏛️ ${hTpl.name}`,skillRank:Math.max(b.rank,hTpl.rank||1),
path:hTpl.path,x:b.x + Math.cos(ang + off)*26,y:b.y + Math.sin(ang + off)*26,
angle:ang + off,speed:490,maxRange:(hTpl.turretRange||450) + 120,
radius:15,damage:tDmg,color:hTpl.turretColor||hTpl.color||"#ffd700"
});
}
}
if (b.guHouseUltCd<=0&&dist<=580&&hTpl.ultimate) {
b.guHouseUltCd=Math.max(6.5,hTpl.ultimate.cooldown||9.0);
b.telegraphState={
name:`🏛️ ${hTpl.name}: ${hTpl.ultimate.name}`,
x:player.x,y:player.y,radius:165,timer:0.95,maxTimer:0.95,
color:hTpl.accent||hTpl.color||"#ffd700",
delivery:"ring",shots:8,powerMult:1.75,status:"stun",
aoeStyle:null,projShape:null
};
combatSystem.spawnFloatingText(b.x,b.y - 52,`🏛️ ${hTpl.ultimate.name}!`,hTpl.color||"#ffd700");
return;
}
}

// 4. Assigned Killer Moves!
if (Array.isArray(b.customKillerMoveIds)&&b.customKillerMoveIds.length>0&&b.killerMoveCooldown<=0&&dist<=(b.attackRange||520) + 160&&combatSystem) {
const allKms=this.getAllAvailableKillerMoves();
const chosenId=b.customKillerMoveIds[b._kmCycleIdx % b.customKillerMoveIds.length];
b._kmCycleIdx +=1;
const km=allKms.find(m=>m.id===chosenId)||BUILTIN_KILLER_MOVES[0];
b.killerMoveCooldown=Math.max(4.5,7.2 - b.rank*0.25);
b.telegraphState={
name:`⚡ ${km.name}`,
x:player.x,y:player.y,
radius:km.aoeRad||150,
timer:0.90,maxTimer:0.90,
color:km.color||"#ffd700",
delivery:km.delivery||"ring",
shots:km.shots||6,
powerMult:km.powerMult||1.7,
status:km.status||null,
projShape:km.projShape||null,
aoeStyle:km.aoeStyle||null,
path:km.path||b.daoPath
};
combatSystem.spawnFloatingText(b.x,b.y - 46,`⚡ Sát Chiêu: 【${km.name}】!`,km.color||"#ffd700");
return;
}

// 5. Assigned Gu Worms (Real Gu VFX & Effects!)
if (Array.isArray(b.customGuIds)&&b.customGuIds.length>0&&b.guSkillCooldown<=0&&dist<=(b.attackRange||460) + 100&&combatSystem) {
const guDb=(global.GuSystem&&global.GuSystem.GU_DATABASE)||{};
const gid=b.customGuIds[b._guCycleIdx % b.customGuIds.length];
b._guCycleIdx +=1;
const guTpl=guDb[gid];
if (guTpl) {
b.guSkillCooldown=Math.max(0.85,Math.min(2.6,Number(guTpl.cooldown)||1.4));
this._castEnemyGuWorm(b,guTpl,ang,dist,player,mapManager,combatSystem);
return;
}
}

// 6. Fallback Basic Attack (melee or ranged)
if (b.attackCooldown<=0&&dist<=(b.attackRange||60) + 20&&combatSystem&&b.atk>0) {
b.attackCooldown=1.35;
if ((b.attackRange||60)<=95) {
const res=player.takeDamage(b.atk,b.name,b.rank,b);
if (!res.dodged&& !res.blocked&&res.damageTaken>0) {
combatSystem.spawnFloatingText(player.x,player.y - 24,`-${res.damageTaken}`,"#ff4d4d");
}
} else {
combatSystem.spawnProjectile({
owner:"enemy",attackerRef:b,name:b.name,skillRank:b.rank,path:b.daoPath,
x:b.x + Math.cos(ang)*18,y:b.y + Math.sin(ang)*18,angle:ang,
speed:440,maxRange:(b.attackRange||420) + 80,radius:14,damage:b.atk,color:b.projectileColor||"#ff5733"
});
}
}
}

_castEnemyGuWorm(b,guTpl,ang,dist,player,mapManager,combatSystem) {
const V=global.VanCoSkillVfx;
const prof=V?V.resolveGuProfile(guTpl) :{projShape:"moon_crescent",aoeStyle:"luck_sun",beamStyle:"star_beam",primaryColor:guTpl.projectileColor||guTpl.visualColor||"#7ef7f0",statusEffect:null};
const col=prof.primaryColor||guTpl.projectileColor||guTpl.visualColor||"#7ef7f0";
const baseDmg=Math.max(10,Math.round((b.atk||30)*1.05));

if (guTpl.castType==="heal") {
const healAmt=Math.max(30,Math.round(b.maxHp*0.12));
b.hp=Math.min(b.maxHp,b.hp + healAmt);
combatSystem.spawnAoEEffect({owner:"enemy",attackerRef:b,name:guTpl.name,skillRank:b.rank,path:guTpl.path,vfxStyle:"lotus_bloom",x:b.x,y:b.y,radius:72,damage:0,color:"#5cc995",duration:0.45});
combatSystem.spawnFloatingText(b.x,b.y - 34,`💚 ${guTpl.name} (+${healAmt})`,"#5cc995");
return;
}
if (guTpl.type==="defensive") {
const shAmt=Math.max(50,Math.round(b.maxHp*0.14));
b.shieldHp=Math.max(b.shieldHp||0,shAmt);
b.maxShieldHp=Math.max(b.maxShieldHp||0,b.shieldHp);
combatSystem.spawnFloatingText(b.x,b.y - 34,`🛡️ ${guTpl.name} (+${shAmt})`,col);
return;
}
if (guTpl.type==="movement") {
const dashAng=dist<140?(ang + Math.PI) :(ang + (Math.random()<0.5?0.7 :-0.7));
const dashD=135 + b.rank*14;
const nx=b.x + Math.cos(dashAng)*dashD;
const ny=b.y + Math.sin(dashAng)*dashD;
if (!mapManager||mapManager.isWalkable(nx,ny,b.radius)) {
b.x=nx;b.y=ny;
combatSystem.spawnFloatingText(b.x,b.y - 30,`💨 ${guTpl.name}!`,col);
}
return;
}
if (prof.actionKind==="beam_ray") {
combatSystem.spawnLaserBeam({
owner:"enemy",attackerRef:b,name:guTpl.name,skillRank:b.rank,path:guTpl.path,
vfxStyle:prof.beamStyle,x:b.x,y:b.y,angle:ang,
length:Math.min(580,(b.attackRange||420) + 80),width:20,damage:Math.round(baseDmg*1.15),color:col
});
combatSystem.spawnFloatingText(b.x,b.y - 32,`🪲 ${guTpl.name}`,col);
return;
}
if (guTpl.castType==="aoe_cursor"||guTpl.castType==="aoe_self") {
const tx=guTpl.castType==="aoe_self"?b.x :player.x;
const ty=guTpl.castType==="aoe_self"?b.y :player.y;
combatSystem.spawnAoEEffect({
owner:"enemy",attackerRef:b,name:guTpl.name,skillRank:b.rank,path:guTpl.path,
vfxStyle:prof.aoeStyle,x:tx,y:ty,radius:Math.max(76,guTpl.radius||95),
damage:Math.round(baseDmg*1.1),color:col,duration:0.46,statusEffect:prof.statusEffect
});
combatSystem.spawnFloatingText(b.x,b.y - 32,`🪲 ${guTpl.name}`,col);
return;
}
// Projectile / Fan / Homing
const shots=(prof.actionKind==="fan_barrage"||prof.actionKind==="homing_swarm")?Math.min(5,2 + Math.floor(b.rank / 3)) :(prof.actionKind==="twin_shot"?2 :1);
const spread=(shots - 1)*0.18;
for (let i=0;i<shots;i++) {
const off=shots===1?0 :(-spread*0.5 + (spread / (shots - 1))*i);
combatSystem.spawnProjectile({
owner:"enemy",attackerRef:b,guId:guTpl.id,name:guTpl.name,skillRank:b.rank,path:guTpl.path,
vfxShape:prof.projShape,
x:b.x + Math.cos(ang + off)*20,y:b.y + Math.sin(ang + off)*20,
angle:ang + off,speed:(guTpl.projectileSpeed||460) + b.rank*14,
maxRange:(b.attackRange||440) + 120,radius:Math.max(14,guTpl.radius||16),
damage:Math.round(baseDmg / Math.max(1,shots*0.65)),color:col,
homing:(prof.actionKind==="homing_swarm"||b.rank>=7),
spinning:(prof.actionKind==="boomerang_crescent")
});
}
if (Math.random()<0.55) combatSystem.spawnFloatingText(b.x,b.y - 32,`🪲 ${guTpl.name}`,col);
}

_executeCustomTelegraphImpact(b,ts,player,combatSystem) {
if (!combatSystem) return;
const dmg=Math.max(15,Math.round((b.atk||40)*(ts.powerMult||1.65)));
combatSystem.triggerScreenShake(Math.min(10,3 + b.rank),0.24);
combatSystem.spawnAoEEffect({
owner:"enemy",attackerRef:b,name:ts.name,skillRank:b.rank,path:ts.path||b.daoPath,
vfxStyle:ts.aoeStyle||null,x:ts.x,y:ts.y,radius:ts.radius||150,
damage:dmg,color:ts.color||"#ffd700",duration:0.55,statusEffect:ts.status||null
});
if (ts.delivery==="beam") {
const ang=Math.atan2(ts.y - b.y,ts.x - b.x);
combatSystem.spawnLaserBeam({
owner:"enemy",attackerRef:b,name:ts.name,skillRank:b.rank,path:ts.path||b.daoPath,
x:b.x,y:b.y,angle:ang,length:580,width:28,damage:Math.round(dmg*0.9),color:ts.color||"#ffd700"
});
} else if (ts.delivery==="ring"||ts.delivery==="fan"||ts.delivery==="meteor") {
const shots=Math.min(12,ts.shots||6);
const baseA=Math.atan2(ts.y - b.y,ts.x - b.x);
for (let i=0;i<shots;i++) {
const a=ts.delivery==="ring"?((Math.PI*2*i)/shots) :(baseA + (i - (shots - 1)*0.5)*0.20);
combatSystem.spawnProjectile({
owner:"enemy",attackerRef:b,name:ts.name,skillRank:b.rank,path:ts.path||b.daoPath,
vfxShape:ts.projShape||null,
x:b.x + Math.cos(a)*22,y:b.y + Math.sin(a)*22,angle:a,
speed:460 + b.rank*15,maxRange:560,radius:16,damage:Math.round(dmg*0.62),color:ts.color||"#ffd700"
});
}
}
}
}

TrainingSandboxSystem.RANK_BASE_STATS=RANK_BASE_STATS;
TrainingSandboxSystem.BUILTIN_KILLER_MOVES=BUILTIN_KILLER_MOVES;
TrainingSandboxSystem.BRUSH_TOOLS=BRUSH_TOOLS;
TrainingSandboxSystem.getOrLoadCustomImage=getOrLoadCustomImage;
global.TrainingSandboxSystem=TrainingSandboxSystem;
})(window);
