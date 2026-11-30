(function (global) {
"use strict";

// ==============================================================================
// VAN CO TIEN DO — 20 NEW BESPOKE XIANXIA BEASTS & UNIQUE ANIMATIONS (v119)
// Works seamlessly across:
//   - Battle Arena & 16 Resource Realms (EnemyData + EnemyArtRenderer)
//   - Beast Army / Enslavement Path (Capturable with [H], deployable in battle!)
//   - Blessed Land & Five Regions Wildlife (Tameable with [E], 40-species Bestiary!)
// Zero setLineDash, balanced save/restore, crisp 60+ FPS multi-frame animation!
// ==============================================================================

const NEW_20_BEAST_TEMPLATES={
jade_mantis:{
typeId:"jade_mantis",name:"Bích Ngọc Đường Lang",title:"Dã Thú Nhất Chuyển",icon:"🦗",rank:1,
hp:135,atk:21,def:10,spd:132,aggroRange:290,attackRange:46,rangedGuId:null,color:"#38e8a8",
regions:["wild_forest","spirit_spring"],
drops:[{itemId:"spirit_herb",chance:0.45,min:1,max:1},{itemId:"ration_meat",chance:0.55,min:1,max:2},{itemId:"primeval_stone",chance:0.30,min:1,max:2}]
},
iron_centipede:{
typeId:"iron_centipede",name:"Thiết Giáp Ngô Công",title:"Dã Thú Nhất Chuyển",icon:"🐛",rank:1,
hp:165,atk:19,def:16,spd:112,aggroRange:270,attackRange:45,rangedGuId:null,color:"#5d6d7e",
regions:["wild_forest","blood_cave"],
drops:[{itemId:"bronze_ore",chance:0.45,min:1,max:1},{itemId:"ration_meat",chance:0.55,min:1,max:1},{itemId:"primeval_stone",chance:0.28,min:1,max:2}]
},
shadow_panther:{
typeId:"shadow_panther",name:"U Ảnh Hắc Báo",title:"Dị Thú Nhị Chuyển",icon:"🐆",rank:2,
hp:280,atk:36,def:19,spd:156,aggroRange:330,attackRange:48,rangedGuId:null,color:"#3b2d54",
regions:["wild_forest","high_mountain"],
drops:[{itemId:"beast_blood_core",chance:0.35,min:1,max:1},{itemId:"ration_meat",chance:0.65,min:1,max:2},{itemId:"primeval_stone",chance:0.32,min:2,max:4}]
},
emerald_peacock_spirit:{
typeId:"emerald_peacock_spirit",name:"Thanh Loan Linh Điểu",title:"Dị Thú Nhị Chuyển",icon:"🦚",rank:2,
hp:260,atk:34,def:20,spd:148,aggroRange:350,attackRange:190,rangedGuId:"phong_nhan_gu",color:"#2ecc71",
regions:["sect_domain","spirit_spring"],
drops:[{itemId:"wind_essence_crystal",chance:0.48,min:1,max:2},{itemId:"spirit_herb",chance:0.40,min:1,max:1},{itemId:"primeval_stone",chance:0.32,min:2,max:4}]
},
obsidian_rhino:{
typeId:"obsidian_rhino",name:"Huyền Thiết Tê Ngưu",title:"Dị Thú Nhị Chuyển",icon:"🦏",rank:2,
hp:410,atk:38,def:34,spd:104,aggroRange:280,attackRange:52,rangedGuId:null,color:"#4a5568",
regions:["high_mountain","danger_beast_zone"],
drops:[{itemId:"red_iron_ore",chance:0.45,min:1,max:2},{itemId:"bronze_ore",chance:0.45,min:1,max:2},{itemId:"primeval_stone",chance:0.34,min:2,max:5}]
},
abyss_jellyfish:{
typeId:"abyss_jellyfish",name:"U Hải Thủy Mẫu",title:"Dị Thú Nhị Chuyển",icon:"🪼",rank:2,
hp:295,atk:35,def:22,spd:115,aggroRange:320,attackRange:195,rangedGuId:"thuy_tien_gu",color:"#4ce6ff",
regions:["spirit_spring","secret_realm"],
drops:[{itemId:"moon_orchid",chance:0.42,min:1,max:1},{itemId:"wind_essence_crystal",chance:0.35,min:1,max:1},{itemId:"primeval_stone",chance:0.32,min:2,max:5}]
},
crimson_spider:{
typeId:"crimson_spider",name:"Huyết Văn Tri Thù",title:"Bách Thú Vương Tam Chuyển",icon:"🕷️",rank:3,
hp:560,atk:58,def:38,spd:138,aggroRange:340,attackRange:170,rangedGuId:"hu_doc_gu",color:"#c0392b",
regions:["blood_cave","danger_beast_zone"],
drops:[{itemId:"beast_blood_core",chance:0.46,min:1,max:2},{itemId:"moon_orchid",chance:0.35,min:1,max:1},{itemId:"primeval_stone",chance:0.38,min:4,max:8}]
},
thunder_ram:{
typeId:"thunder_ram",name:"Bôn Lôi Linh Dương",title:"Bách Thú Vương Tam Chuyển",icon:"🐏",rank:3,
hp:610,atk:64,def:42,spd:146,aggroRange:350,attackRange:185,rangedGuId:"dien_nhan_gu",color:"#9b59b6",
regions:["high_mountain","sect_domain"],
drops:[{itemId:"wind_essence_crystal",chance:0.46,min:1,max:2},{itemId:"jade_bone",chance:0.32,min:1,max:1},{itemId:"primeval_stone",chance:0.38,min:4,max:9}]
},
golden_cicada_beast:{
typeId:"golden_cicada_beast",name:"Kim Sí Linh Thiền",title:"Bách Thú Vương Tam Chuyển",icon:"🪰",rank:3,
hp:520,atk:60,def:36,spd:154,aggroRange:360,attackRange:200,rangedGuId:"loi_khieu_gu",color:"#f1c40f",
regions:["spirit_spring","sect_domain"],
drops:[{itemId:"hundred_year_ginseng",chance:0.32,min:1,max:1},{itemId:"moon_orchid",chance:0.42,min:1,max:2},{itemId:"primeval_stone",chance:0.40,min:5,max:9}]
},
frost_bear:{
typeId:"frost_bear",name:"Cực Bắc Băng Hùng",title:"Thiên Thú Vương Tứ Chuyển",icon:"🐻‍❄️",rank:4,
hp:1320,atk:96,def:78,spd:112,aggroRange:320,attackRange:58,rangedGuId:"han_bang_gu",color:"#85e3ff",
regions:["high_mountain","danger_beast_zone"],
drops:[{itemId:"jade_bone",chance:0.52,min:1,max:2},{itemId:"ration_meat",chance:0.60,min:2,max:3},{itemId:"primeval_stone",chance:0.42,min:7,max:14}]
},
lava_salamander:{
typeId:"lava_salamander",name:"Dung Nham Hỏa Tích",title:"Thiên Thú Vương Tứ Chuyển",icon:"🦎",rank:4,
hp:1240,atk:104,def:72,spd:124,aggroRange:340,attackRange:210,rangedGuId:"hoa_cau_gu",color:"#ff5722",
regions:["blood_cave","danger_beast_zone"],
drops:[{itemId:"red_iron_ore",chance:0.52,min:1,max:2},{itemId:"hundred_year_ginseng",chance:0.34,min:1,max:1},{itemId:"primeval_stone",chance:0.42,min:7,max:15}]
},
bone_vulture:{
typeId:"bone_vulture",name:"Bạch Cốt Ngột Ưng",title:"Thiên Thú Vương Tứ Chuyển",icon:"🦅",rank:4,
hp:1120,atk:108,def:64,spd:158,aggroRange:370,attackRange:220,rangedGuId:"cot_thuong_gu",color:"#dce8f2",
regions:["high_mountain","blood_cave"],
drops:[{itemId:"jade_bone",chance:0.54,min:1,max:2},{itemId:"beast_blood_core",chance:0.40,min:1,max:2},{itemId:"primeval_stone",chance:0.42,min:8,max:15}]
},
coral_shark:{
typeId:"coral_shark",name:"San Hô Long Sa",title:"Vạn Thú Vương Ngũ Chuyển",icon:"🦈",rank:5,
hp:2650,atk:165,def:118,spd:144,aggroRange:380,attackRange:210,rangedGuId:"thuy_tien_gu",color:"#2980b9",
regions:["secret_realm","danger_beast_zone"],
drops:[{itemId:"jade_bone",chance:0.48,min:1,max:2},{itemId:"hundred_year_ginseng",chance:0.38,min:1,max:2},{itemId:"primeval_stone",chance:0.48,min:12,max:22}]
},
nine_headed_hydra:{
typeId:"nine_headed_hydra",name:"Cửu Thủ Độc Giao",title:"Vạn Thú Vương Ngũ Chuyển",icon:"🐍",rank:5,
hp:2900,atk:172,def:124,spd:122,aggroRange:390,attackRange:240,rangedGuId:"hu_doc_gu",color:"#27ae60",
regions:["secret_realm","blood_cave"],
drops:[{itemId:"beast_blood_core",chance:0.55,min:2,max:3},{itemId:"soul_crystal",chance:0.24,min:1,max:1},{itemId:"primeval_stone",chance:0.48,min:12,max:24}]
},
star_owl:{
typeId:"star_owl",name:"Tinh Không Linh Kiêu",title:"Vạn Thú Vương Ngũ Chuyển",icon:"🦉",rank:5,
hp:2420,atk:176,def:112,spd:160,aggroRange:410,attackRange:260,rangedGuId:"nguyet_quang_gu",color:"#4a69bd",
regions:["secret_realm","sect_domain"],
drops:[{itemId:"soul_crystal",chance:0.28,min:1,max:1},{itemId:"remnant_recipe",chance:0.22,min:1,max:1},{itemId:"primeval_stone",chance:0.48,min:14,max:25}]
},
blood_kirin:{
typeId:"blood_kirin",name:"Huyết Diễm Ma Kỳ Lân",title:"Hoang Thú Lục Chuyển",icon:"🔥",rank:6,
hp:6400,atk:310,def:215,spd:166,aggroRange:420,attackRange:250,rangedGuId:"huyet_nguyet_gu",color:"#e03e3e",
regions:["secret_realm"],
drops:[{itemId:"immortal_stone",chance:0.14,min:1,max:1},{itemId:"beast_blood_core",chance:0.65,min:2,max:4},{itemId:"soul_crystal",chance:0.32,min:1,max:2}]
},
void_manta:{
typeId:"void_manta",name:"Hư Không Ma Bức Ngư",title:"Hoang Thú Lục Chuyển",icon:"🛸",rank:6,
hp:5900,atk:325,def:205,spd:172,aggroRange:440,attackRange:280,rangedGuId:"am_anh_gu",color:"#6c5ce7",
regions:["secret_realm"],
drops:[{itemId:"immortal_stone",chance:0.15,min:1,max:1},{itemId:"soul_crystal",chance:0.35,min:1,max:2},{itemId:"primeval_stone",chance:0.55,min:18,max:36}]
},
golden_roc:{
typeId:"golden_roc",name:"Kim Sí Đại Bằng",title:"Thượng Cổ Hoang Thú Thất Chuyển",icon:"🦅",rank:7,
hp:14500,atk:580,def:380,spd:186,aggroRange:460,attackRange:290,rangedGuId:"thien_phong_kiem_gu",color:"#ffd700",
regions:["secret_realm"],
drops:[{itemId:"immortal_stone",chance:0.20,min:1,max:1},{itemId:"remnant_recipe",chance:0.28,min:1,max:2},{itemId:"soul_crystal",chance:0.34,min:1,max:2}]
},
celestial_phoenix:{
typeId:"celestial_phoenix",name:"Thái Cổ Phượng Hoàng",title:"Thái Cổ Hoang Thú Bát Chuyển",icon:"🐦‍🔥",rank:8,
hp:32000,atk:1150,def:740,spd:192,aggroRange:480,attackRange:320,rangedGuId:"hoa_cau_gu",color:"#ff6b35",
regions:["secret_realm"],
drops:[{itemId:"immortal_stone",chance:0.28,min:1,max:2},{itemId:"soul_crystal",chance:0.42,min:1,max:2},{itemId:"hundred_year_ginseng",chance:0.55,min:2,max:3}]
},
primordial_leviathan:{
typeId:"primordial_leviathan",name:"Thái Cổ Côn Bằng",title:"Thái Cổ Truyền Kỳ Cửu Chuyển",icon:"🐋",rank:9,
hp:68000,atk:2150,def:1420,spd:175,aggroRange:520,attackRange:350,rangedGuId:"xoay_nuoc_gu",color:"#00d2d3",
regions:["secret_realm"],
drops:[{itemId:"immortal_stone",chance:0.42,min:1,max:2},{itemId:"soul_crystal",chance:0.50,min:2,max:3},{itemId:"remnant_recipe",chance:0.35,min:1,max:2}]
}
};

// Also register all 20 beasts as tameable Blessed Land & Five Regions wildlife species!
const NEW_20_WILDLIFE_SPECIES=[
{id:"jade_mantis",name:"Bích Ngọc Đường Lang",habitat:"land",rarity:"Thường",biomes:["bamboo_highland","jade_meadow"],spd:76,scale:0.98,auraColor:"#38e8a8",favoriteFood:"spirit_herb",produceItemId:"spirit_herb",produceRate:0.65,bonusStonesPerMin:4,ecoDesc:"Cạnh Rừng Trúc tăng tốc thu hái Thanh Linh Thảo.",desc:"Bọ ngựa ngọc bích vung song liềm liên hoàn nhanh như chớp."},
{id:"iron_centipede",name:"Thiết Giáp Ngô Công",habitat:"land",rarity:"Thường",biomes:["rocky_badlands","crimson_autumn"],spd:68,scale:1.0,auraColor:"#8fa3b5",favoriteFood:"bronze_ore",produceItemId:"bronze_ore",produceRate:0.55,bonusStonesPerMin:5,ecoDesc:"Đào bới khoáng thạch giúp Mạch Khoáng tăng sản lượng.",desc:"Rết giáp sắt bảy đốt trườn sóng với mười bốn chân thép lanh lẹ."},
{id:"shadow_panther",name:"U Ảnh Hắc Báo",habitat:"land",rarity:"Hiếm",biomes:["crimson_autumn","bamboo_highland"],spd:88,scale:1.06,auraColor:"#9b59b6",favoriteFood:"ration_meat",produceItemId:"beast_blood_core",produceRate:0.42,bonusStonesPerMin:7,ecoDesc:"Tuần tra Phúc Địa, săn tinh huyết thú hoang cực nhanh.",desc:"Báo đen bước chân êm ru kéo theo dải sương tím u ảnh."},
{id:"emerald_peacock_spirit",name:"Thanh Loan Linh Điểu",habitat:"air",rarity:"Hiếm",biomes:["peach_valley","jade_meadow"],spd:86,scale:1.12,auraColor:"#7ef7c4",favoriteFood:"wind_essence_crystal",produceItemId:"wind_essence_crystal",produceRate:0.52,bonusStonesPerMin:8,ecoDesc:"Gọi gió thanh lành nuôi dưỡng thảo dược & linh mạch.",desc:"Chim Thanh Loan đuôi lụa ngọc bích phất phơ giữa mây xanh."},
{id:"obsidian_rhino",name:"Huyền Thiết Tê Ngưu",habitat:"land",rarity:"Hiếm",biomes:["rocky_badlands"],spd:62,scale:1.15,auraColor:"#95a5a6",favoriteFood:"red_iron_ore",produceItemId:"red_iron_ore",produceRate:0.50,bonusStonesPerMin:9,ecoDesc:"Húc vỡ nham thạch lộ ra mạch Xích Thiết quý giá.",desc:"Tê giác giáp huyền thiết nặng ngàn cân với chiếc sừng phát sáng."},
{id:"abyss_jellyfish",name:"U Hải Thủy Mẫu",habitat:"water",rarity:"Hiếm",biomes:["water"],spd:54,scale:1.02,auraColor:"#4ce6ff",favoriteFood:"moon_orchid",produceItemId:"moon_orchid",produceRate:0.48,bonusStonesPerMin:8,ecoDesc:"Tỏa ánh huỳnh quang dưới đáy hồ kích thích linh liên mọc nhanh.",desc:"Sứa biển sâu phát sáng co bóp nhịp nhàng kéo 5 xúc tu điện quang."},
{id:"crimson_spider",name:"Huyết Văn Tri Thù",habitat:"land",rarity:"Hiếm",biomes:["crimson_autumn","rocky_badlands"],spd:74,scale:1.02,auraColor:"#ff4757",favoriteFood:"beast_blood_core",produceItemId:"beast_blood_core",produceRate:0.46,bonusStonesPerMin:9,ecoDesc:"Nhả tơ huyết ngưng tụ tinh huyết cho Cổ Đạo.",desc:"Nhện huyết văn tám chân bò linh hoạt với bụng đỏ rực độc quang."},
{id:"thunder_ram",name:"Bôn Lôi Linh Dương",habitat:"land",rarity:"Hiếm",biomes:["rocky_badlands","frost_peak"],spd:82,scale:1.08,auraColor:"#c278ff",favoriteFood:"wind_essence_crystal",produceItemId:"wind_essence_crystal",produceRate:0.50,bonusStonesPerMin:10,ecoDesc:"Cặp sừng tích tụ lôi điện tạo trường linh khí mạnh mẽ.",desc:"Dê núi linh thú phóng tia sét lách tách giữa cặp sừng xoắn ốc."},
{id:"golden_cicada_beast",name:"Kim Sí Linh Thiền",habitat:"air",rarity:"Hiếm",biomes:["peach_valley","bamboo_highland"],spd:92,scale:0.96,auraColor:"#ffd700",favoriteFood:"moon_orchid",produceItemId:"hundred_year_ginseng",produceRate:0.38,bonusStonesPerMin:11,ecoDesc:"Tiếng ve vàng ngân vang giúp thảo dược trăm năm mau trưởng thành.",desc:"Ve sầu cánh vàng rung siêu tốc tỏa từng vòng sóng âm ánh kim."},
{id:"frost_bear",name:"Cực Bắc Băng Hùng",habitat:"land",rarity:"Linh Thú",biomes:["frost_peak"],spd:64,scale:1.22,auraColor:"#85e3ff",favoriteFood:"ration_meat",produceItemId:"jade_bone",produceRate:0.46,bonusStonesPerMin:14,ecoDesc:"Trấn giữ đỉnh tuyết, kết tinh Bạch Ngọc Cốt Tủy.",desc:"Gấu băng khổng lồ với bờm tuyết tinh thể và tinh băng xoay quanh."},
{id:"lava_salamander",name:"Dung Nham Hỏa Tích",habitat:"land",rarity:"Linh Thú",biomes:["rocky_badlands","crimson_autumn"],spd:70,scale:1.10,auraColor:"#ff6b35",favoriteFood:"red_iron_ore",produceItemId:"red_iron_ore",produceRate:0.55,bonusStonesPerMin:14,ecoDesc:"Hơi nóng dung nham tinh luyện khoáng thạch cực phẩm.",desc:"Kỳ nhông dung nham bò uốn lượn với sống lưng rực cháy hỏa diễm."},
{id:"bone_vulture",name:"Bạch Cốt Ngột Ưng",habitat:"air",rarity:"Hiếm",biomes:["rocky_badlands","crimson_autumn"],spd:88,scale:1.14,auraColor:"#dce8f2",favoriteFood:"jade_bone",produceItemId:"jade_bone",produceRate:0.45,bonusStonesPerMin:12,ecoDesc:"Thu gom cốt tủy cổ thú rải rác khắp sơn mạch.",desc:"Kền kền cánh xương trắng bay lượn u ám, mỏ cốt mở đóng sắc lạnh."},
{id:"coral_shark",name:"San Hô Long Sa",habitat:"water",rarity:"Linh Thú",biomes:["water"],spd:84,scale:1.18,auraColor:"#4ce6ff",favoriteFood:"ration_meat",produceItemId:"jade_bone",produceRate:0.44,bonusStonesPerMin:15,ecoDesc:"Bơi tuần tra sông hồ, khuấy động thủy mạch sinh Nguyên Thạch.",desc:"Cá mập sừng san hô quẫy đuôi cực mạnh lướt xé mặt nước."},
{id:"nine_headed_hydra",name:"Cửu Thủ Độc Giao",habitat:"water",rarity:"Linh Thú",biomes:["water","crystal_glade"],spd:66,scale:1.24,auraColor:"#38e8a8",favoriteFood:"beast_blood_core",produceItemId:"soul_crystal",produceRate:0.32,bonusStonesPerMin:18,ecoDesc:"Tam đầu phun linh vụ nuôi dưỡng đầm lầy dược thảo.",desc:"Độc giao đa đầu với ba chiếc cổ rồng uốn lượn độc lập đầy uy áp."},
{id:"star_owl",name:"Tinh Không Linh Kiêu",habitat:"air",rarity:"Linh Thú",biomes:["crystal_glade","frost_peak"],spd:90,scale:1.12,auraColor:"#74b9ff",favoriteFood:"soul_crystal",produceItemId:"remnant_recipe",produceRate:0.24,bonusStonesPerMin:17,ecoDesc:"Đôi mắt sao trời nhìn thấu cơ duyên, dễ tìm Cổ Phương Tàn Quyển.",desc:"Cú tinh không sải cánh không tiếng động, đôi mắt xoay vòng sao sáng."},
{id:"blood_kirin",name:"Huyết Diễm Ma Kỳ Lân",habitat:"land",rarity:"Linh Thú",biomes:["crimson_autumn","rocky_badlands"],spd:92,scale:1.22,auraColor:"#ff3b30",favoriteFood:"beast_blood_core",produceItemId:"immortal_stone",produceRate:0.16,bonusStonesPerMin:24,ecoDesc:"Hoang Thú Lục Chuyển — bước chân bùng lửa huyết sinh Tiên Thạch!",desc:"Ma Kỳ Lân bờm lửa huyết phi nước đại làm bùng cháy mặt đất."},
{id:"void_manta",name:"Hư Không Ma Bức Ngư",habitat:"air",rarity:"Linh Thú",biomes:["crystal_glade"],spd:94,scale:1.24,auraColor:"#a29bfe",favoriteFood:"soul_crystal",produceItemId:"soul_crystal",produceRate:0.42,bonusStonesPerMin:22,ecoDesc:"Lướt xuyên hư không thu thập Đãng Hồn Thạch Đan.",desc:"Cá đuối hư không lượn sóng đôi cánh sao tím kéo theo khe nứt không gian."},
{id:"golden_roc",name:"Kim Sí Đại Bằng",habitat:"air",rarity:"Linh Thú",biomes:["frost_peak","peach_valley"],spd:102,scale:1.28,auraColor:"#ffd700",favoriteFood:"hundred_year_ginseng",produceItemId:"immortal_stone",produceRate:0.20,bonusStonesPerMin:28,ecoDesc:"Thượng Cổ Hoang Thú — sải cánh vàng tụ thiên địa linh khí thành Tiên Thạch!",desc:"Đại Bằng cánh vàng rực rỡ vỗ cánh tạo vầng hào quang thái dương."},
{id:"celestial_phoenix",name:"Thái Cổ Phượng Hoàng",habitat:"air",rarity:"Linh Thú",biomes:["peach_valley","crimson_autumn"],spd:104,scale:1.30,auraColor:"#ff9f43",favoriteFood:"hundred_year_ginseng",produceItemId:"immortal_stone",produceRate:0.25,bonusStonesPerMin:34,ecoDesc:"Thái Cổ Hoang Thú — niết bàn chi hỏa sinh Tiên Thạch & hồi sinh cơ Phúc Địa!",desc:"Phượng Hoàng thái cổ dang cánh lửa rực với ba dải đuôi phượng bay lượn."},
{id:"primordial_leviathan",name:"Thái Cổ Côn Bằng",habitat:"water",rarity:"Linh Thú",biomes:["water","crystal_glade"],spd:88,scale:1.36,auraColor:"#7ef7f0",favoriteFood:"soul_crystal",produceItemId:"immortal_stone",produceRate:0.32,bonusStonesPerMin:42,ecoDesc:"Thái Cổ Truyền Kỳ — chúa tể biển trời sản sinh Tiên Nguyên Thạch dồi dào nhất!",desc:"Côn Bằng khổng lồ thân kình vây bằng bao quanh bởi vòng tinh vân thái cổ."}
];

// Register into EnemyData immediately if already loaded
if (global.VanCoEnemyData&&global.VanCoEnemyData.BEAST_TEMPLATES) {
Object.assign(global.VanCoEnemyData.BEAST_TEMPLATES,NEW_20_BEAST_TEMPLATES);
}

// ==============================================================================
// 20 BESPOKE MULTI-LAYER ANIMATED CANVAS 2D VECTOR RENDERERS (1 PER BEAST!)
// Coordinate frame: centered at (0,0), facing +X, ~[-22..+22] logical units!
// ==============================================================================
function drawBeastVector(ctx,id,t,enraged=false) {
const s1=Math.sin(t*4.0);
const s2=Math.sin(t*6.2);
const c1=Math.cos(t*4.0);
const bob=Math.sin(t*2.8)*1.5;

if (id==="jade_mantis") {
// 1. Bích Ngọc Đường Lang — Rapid alternating scythe slash + antenna twitch
const sl1=Math.sin(t*7.5)*0.55;
const sl2=Math.sin(t*7.5 + Math.PI)*0.55;
// Back walking legs
ctx.strokeStyle="#166b46";ctx.lineWidth=1.7;ctx.lineCap="round";
for (const ox of [-5,-1]) {
const k=(ox< -3)?s1 :-s1;
ctx.beginPath();ctx.moveTo(ox,2);ctx.lineTo(ox - 5,8 + k*2);ctx.lineTo(ox - 8,12 - k*2);ctx.stroke();
}
// Long segmented jade abdomen
ctx.fillStyle=enraged?"#ff4d4d" :"#1fa86b";ctx.strokeStyle="#0a3824";ctx.lineWidth=1.1;
ctx.beginPath();ctx.ellipse(-9,2 + bob*0.3,9.5,4.2,-0.25,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#7ef7c4";ctx.beginPath();ctx.ellipse(-9,0.5 + bob*0.3,7,1.6,-0.25,0,Math.PI*2);ctx.fill();
// Upright thorax
ctx.fillStyle="#2ecc71";ctx.beginPath();ctx.ellipse(2,-3 + bob*0.4,5.5,3.2,-0.75,0,Math.PI*2);ctx.fill();ctx.stroke();
// Triangular head + twitching antennae
ctx.fillStyle="#5ef2a8";
ctx.beginPath();ctx.moveTo(6,-11 + bob*0.5);ctx.lineTo(13,-8 + bob*0.5);ctx.lineTo(8,-4 + bob*0.5);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle=enraged?"#ff0000" :"#ffd700";ctx.beginPath();ctx.arc(10.2,-8.2 + bob*0.5,1.5,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#7ef7c4";ctx.lineWidth=0.9;
ctx.beginPath();ctx.moveTo(10,-10 + bob*0.5);ctx.quadraticCurveTo(15,-16 + s2*2,20,-14 + s1*2);ctx.stroke();
// Twin slashing jade scythes (forearms)!
for (const [sy,ang,col] of [[-5,sl1,"#7ef7c4"],[-2,sl2,"#c8ffea"]]) {
ctx.save();ctx.translate(6,sy + bob*0.4);ctx.rotate(ang);
ctx.strokeStyle="#166b46";ctx.lineWidth=2.1;
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(7,-3);ctx.lineTo(13,3);ctx.stroke();
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=0.8;
ctx.beginPath();ctx.moveTo(7,-3);ctx.quadraticCurveTo(16,-1,15,7);ctx.lineTo(10,3);ctx.closePath();ctx.fill();ctx.stroke();
ctx.restore();
}
return true;
}

if (id==="iron_centipede") {
// 2. Thiết Giáp Ngô Công — 7-segment S-wave slithering + 14 alternating iron legs
for (let seg=6;seg>=0;seg--) {
const sx=10 - seg*4.6;
const sy=2 + Math.sin(t*5.5 + seg*0.75)*3.4;
const legPh=Math.sin(t*9.0 + seg*1.2);
// Twin articulated legs per segment
ctx.strokeStyle="#2c3e50";ctx.lineWidth=1.4;ctx.lineCap="round";
ctx.beginPath();
ctx.moveTo(sx,sy + 2);ctx.lineTo(sx - 2 + legPh*2.2,sy + 8.5);
ctx.moveTo(sx,sy - 2);ctx.lineTo(sx - 2 - legPh*2.2,sy - 7.5);
ctx.stroke();
// Armored metallic plate
const sr=seg===0?5.2 :(seg===6?3.2 :4.5);
ctx.fillStyle=seg===0?(enraged?"#c0392b" :"#46586b") :(seg%2===0?"#5d6d7e" :"#34495e");
ctx.strokeStyle="#a6b8c9";ctx.lineWidth=1.0;
ctx.beginPath();ctx.ellipse(sx,sy,sr*1.1,sr*0.82,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#d6e4f0";ctx.beginPath();ctx.arc(sx,sy - sr*0.3,1.2,0,Math.PI*2);ctx.fill();
if (seg===0) {
// Venom pincers & glowing eyes
const bite=Math.abs(Math.sin(t*6.5))*0.35;
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.6;
ctx.beginPath();
ctx.moveTo(sx + 4,sy - 2);ctx.quadraticCurveTo(sx + 10,sy - 5 + bite*4,sx + 12,sy - 1 + bite*3);
ctx.moveTo(sx + 4,sy + 2);ctx.quadraticCurveTo(sx + 10,sy + 5 - bite*4,sx + 12,sy + 1 - bite*3);
ctx.stroke();
ctx.fillStyle="#ff3b30";ctx.beginPath();ctx.arc(sx + 2.5,sy - 1.6,1.3,0,Math.PI*2);ctx.fill();
}
}
return true;
}

if (id==="shadow_panther") {
// 3. U Ảnh Hắc Báo — Bounding predator stride + whipping shadow tail & violet wisps
const bound=Math.sin(t*5.6);
// Shadow wisps trailing behind
ctx.fillStyle="rgba(165,94,234,0.34)";
for (let k=0;k<3;k++) {
ctx.beginPath();ctx.arc(-14 - k*4,Math.sin(t*6 + k*1.4)*3,3.8 - k*0.8,0,Math.PI*2);ctx.fill();
}
// Whipping long panther tail
ctx.strokeStyle="#241938";ctx.lineWidth=2.6;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-10,1);ctx.bezierCurveTo(-18,-5 + s2*4,-22,5 - s1*4,-19,9 + s2*3);ctx.stroke();
ctx.strokeStyle="#c56cf0";ctx.lineWidth=1.0;ctx.stroke();
// Bounding legs
ctx.strokeStyle="#151021";ctx.lineWidth=2.8;
ctx.beginPath();
ctx.moveTo(-7,4);ctx.lineTo(-10 - bound*5,11.5);
ctx.moveTo(-4,4);ctx.lineTo(-4 + bound*4,11.5);
ctx.moveTo(6,4);ctx.lineTo(9 + bound*5,11.5);
ctx.moveTo(3,4);ctx.lineTo(3 - bound*4,11.5);
ctx.stroke();
// Sleek muscular feline torso
ctx.fillStyle=enraged?"#4a1438" :"#1c162b";ctx.strokeStyle="#9b59b6";ctx.lineWidth=1.1;
ctx.beginPath();ctx.ellipse(0,1 - Math.abs(bound)*1.8,11.5,5.2,-0.12,0,Math.PI*2);ctx.fill();ctx.stroke();
// Fierce feline head + pointed ears + glowing violet slit eye
ctx.fillStyle="#251d38";
ctx.beginPath();ctx.ellipse(11,-3 - Math.abs(bound)*1.5,5.6,4.4,0.1,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.beginPath();ctx.moveTo(8,-7);ctx.lineTo(10,-11.5);ctx.lineTo(12,-7);ctx.closePath();ctx.fill();
ctx.fillStyle=enraged?"#ff2a2a" :"#e056fd";
ctx.beginPath();ctx.ellipse(13.2,-3.4 - Math.abs(bound)*1.5,1.8,1.0,-0.2,0,Math.PI*2);ctx.fill();
return true;
}

if (id==="emerald_peacock_spirit") {
// 4. Thanh Loan Linh Điểu — Majestic swooping wings + twin undulating jade tail ribbons
const flap=Math.sin(t*5.4);
const lift=-7 + flap*2.4;
// Twin flowing emerald ribbon tails
ctx.strokeStyle="#2ecc71";ctx.lineWidth=2.4;ctx.lineCap="round";
for (const ty of [-1,2]) {
ctx.beginPath();ctx.moveTo(-7,lift + ty);ctx.bezierCurveTo(-15,lift + ty - 5 + s1*4,-22,lift + ty + 6 - s2*4,-27,lift + ty + s1*5);ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(-27,lift + ty + s1*5,2.2,0,Math.PI*2);ctx.fill();
}
// Far wing
ctx.fillStyle="#18874b";ctx.strokeStyle="#7ef7c4";ctx.lineWidth=1.0;
ctx.beginPath();ctx.moveTo(-2,lift - 2);ctx.quadraticCurveTo(-8,lift - 14 - flap*7,4,lift - 13 - flap*6);ctx.quadraticCurveTo(5,lift - 5,3,lift - 2);ctx.closePath();ctx.fill();ctx.stroke();
// Slender bird body + crest head
ctx.fillStyle="#2ecc71";ctx.beginPath();ctx.ellipse(0,lift,9.2,4.4,-0.15,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.beginPath();ctx.arc(9,lift - 4,3.8,0,Math.PI*2);ctx.fill();ctx.stroke();
// Golden crest plumes & beak
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(8,lift - 7);ctx.quadraticCurveTo(4,lift - 13,1,lift - 11 + s1);ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.moveTo(12.2,lift - 4.8);ctx.lineTo(17,lift - 3.2);ctx.lineTo(12,lift - 2.2);ctx.closePath();ctx.fill();
ctx.fillStyle="#0a1620";ctx.beginPath();ctx.arc(10.2,lift - 4.5,1.0,0,Math.PI*2);ctx.fill();
// Near sweeping wing
ctx.fillStyle="#7ef7c4";ctx.strokeStyle="#ffffff";ctx.lineWidth=1.0;
ctx.beginPath();ctx.moveTo(-2,lift);ctx.quadraticCurveTo(-9,lift + 11 + flap*8,6,lift + 8 + flap*7);ctx.quadraticCurveTo(6,lift + 2,3,lift);ctx.closePath();ctx.fill();ctx.stroke();
return true;
}

if (id==="obsidian_rhino") {
// 5. Huyền Thiết Tê Ngưu — Heavy rhino stomp + head-ram bob & glowing obsidian horn
const stomp=Math.sin(t*4.2);
const ram=Math.max(0,Math.sin(t*2.6))*2.4;
// Sturdy pillar legs
ctx.fillStyle="#242b35";
ctx.fillRect(-10,4,4.2,8 + stomp*1.5);
ctx.fillRect(-3,4,4.2,8 - stomp*1.5);
ctx.fillRect(4,4,4.2,8 + stomp*1.5);
// Heavy armored segmented plates
ctx.fillStyle=enraged?"#5c2020" :"#384252";ctx.strokeStyle="#90a4ae";ctx.lineWidth=1.3;
ctx.beginPath();ctx.ellipse(-1,0 + Math.abs(stomp)*0.8,12.5,7.8,0,0,Math.PI*2);ctx.fill();ctx.stroke();
// Shoulder armor ridge
ctx.strokeStyle="#cfd8dc";ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(3,0,7.5,-1.2,1.1);ctx.stroke();
// Massive head lowering on ram cycle + glowing horn
ctx.save();ctx.translate(10 + ram*0.6,-1 + ram*0.8);ctx.rotate(ram*0.09);
ctx.fillStyle="#455366";ctx.strokeStyle="#b0bec5";ctx.lineWidth=1.2;
ctx.beginPath();ctx.ellipse(2,1,6.5,5.2,0.18,0,Math.PI*2);ctx.fill();ctx.stroke();
// Giant curved obsidian horn
ctx.fillStyle=enraged?"#ff5252" :"#ffd700";ctx.strokeStyle="#ffffff";ctx.lineWidth=1.0;
ctx.beginPath();ctx.moveTo(5,-1);ctx.quadraticCurveTo(13,-5,15,-12);ctx.quadraticCurveTo(12,-2,7,3);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ff3b30";ctx.beginPath();ctx.arc(3,-1,1.3,0,Math.PI*2);ctx.fill();
ctx.restore();
return true;
}

if (id==="abyss_jellyfish") {
// 6. U Hải Thủy Mẫu — Rhythmic bell pulse contraction + 5 wavy bioluminescent tentacles
const pulse=Math.sin(t*4.5);
const bx=1 + pulse*0.14;
const by=1 - pulse*0.12;
const floatY=-5 + pulse*2.8;
// 5 Glowing tentacles trailing beneath
ctx.lineCap="round";
for (let k=0;k<5;k++) {
const tx=-7 + k*3.5;
ctx.strokeStyle=(k % 2===0)?"#4ce6ff" :"#c56cf0";
ctx.lineWidth=1.6;
ctx.beginPath();
ctx.moveTo(tx,floatY + 3);
ctx.bezierCurveTo(tx + Math.sin(t*5 + k)*4,floatY + 10,tx - Math.sin(t*5 + k)*4,floatY + 15,tx + Math.cos(t*4 + k)*3,floatY + 20);
ctx.stroke();
}
// Translucent pulsing crystal bell dome
ctx.save();ctx.translate(0,floatY);ctx.scale(bx,by);
ctx.fillStyle=enraged?"rgba(255,80,140,0.72)" :"rgba(76,230,255,0.62)";
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.4;
ctx.beginPath();ctx.arc(0,3,10.5,Math.PI,0);ctx.quadraticCurveTo(5,6,0,4);ctx.quadraticCurveTo(-5,6,-10.5,3);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#e0b8ff";ctx.globalAlpha=0.72;
ctx.beginPath();ctx.arc(0,-1,5.2,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(-3,-3,1.8,0,Math.PI*2);ctx.fill();
ctx.restore();
return true;
}

if (id==="crimson_spider") {
// 7. Huyết Văn Tri Thù — 8 articulated spider legs stepping + pulsing crimson abdomen
ctx.strokeStyle="#26080c";ctx.lineWidth=1.7;ctx.lineCap="round";
for (let k=0;k<4;k++) {
const ph=Math.sin(t*7.2 + k*1.6)*2.6;
const bx=-4 + k*3.4;
ctx.beginPath();ctx.moveTo(bx,1);ctx.lineTo(bx + (k-1.5)*5,-5 + ph);ctx.lineTo(bx + (k-1.5)*8,9 + ph*0.6);ctx.stroke();
ctx.beginPath();ctx.moveTo(bx,3);ctx.lineTo(bx + (k-1.5)*5,8 - ph);ctx.lineTo(bx + (k-1.5)*7,13 - ph*0.5);ctx.stroke();
}
// Pulsing blood-patterned abdomen
const abR=7.2 + Math.sin(t*5)*0.7;
ctx.fillStyle="#380810";ctx.strokeStyle="#ff3b30";ctx.lineWidth=1.3;
ctx.beginPath();ctx.ellipse(-7,0,abR*1.15,abR*0.9,0,0,Math.PI*2);ctx.fill();ctx.stroke();
// Crimson hourglass emblem on back
ctx.fillStyle="#ff3b30";
ctx.beginPath();ctx.moveTo(-10,-3);ctx.lineTo(-4,-3);ctx.lineTo(-7,0);ctx.lineTo(-4,3);ctx.lineTo(-10,3);ctx.lineTo(-7,0);ctx.closePath();ctx.fill();
// Cephalothorax + 4 glowing eyes + snapping fangs
ctx.fillStyle="#24080d";ctx.beginPath();ctx.arc(5,1,4.8,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";
for (const [ex,ey] of [[7.5,-1],[8.8,0.4],[7.5,2.2],[6.4,-2.0]]) {
ctx.beginPath();ctx.arc(ex,ey,0.95,0,Math.PI*2);ctx.fill();
}
return true;
}

if (id==="thunder_ram") {
// 8. Bôn Lôi Linh Dương — Mountain-goat leaping stride + crackling arcs between spiral horns
const leap=Math.abs(Math.sin(t*4.6))*3.5;
const lg=Math.sin(t*4.6)*4.2;
ctx.strokeStyle="#3c2659";ctx.lineWidth=2.4;ctx.lineCap="round";
ctx.beginPath();
ctx.moveTo(-7,3 - leap);ctx.lineTo(-9 - lg,12 - leap*0.4);
ctx.moveTo(-4,3 - leap);ctx.lineTo(-3 + lg,12 - leap*0.4);
ctx.moveTo(5,3 - leap);ctx.lineTo(7 + lg,12 - leap*0.4);
ctx.moveTo(2,3 - leap);ctx.lineTo(1 - lg,12 - leap*0.4);
ctx.stroke();
// Woolly thunder-tinted body
ctx.fillStyle=enraged?"#8e24aa" :"#dcd6f7";ctx.strokeStyle="#9b59b6";ctx.lineWidth=1.3;
ctx.beginPath();ctx.ellipse(-1,0 - leap,10.5,6.4,0,0,Math.PI*2);ctx.fill();ctx.stroke();
// Proud head + giant spiral golden-violet horns
ctx.fillStyle="#ede7f6";ctx.beginPath();ctx.ellipse(9.5,-5 - leap,4.8,4.0,0.2,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffd700";ctx.lineWidth=2.6;
ctx.beginPath();ctx.arc(7,-9 - leap,5.2,Math.PI*0.7,Math.PI*2.15);ctx.stroke();
// Crackling lightning arc above horns
ctx.strokeStyle="#c278ff";ctx.lineWidth=1.5;
ctx.beginPath();ctx.moveTo(4,-14 - leap);ctx.lineTo(8,-17 - leap + s2*2);ctx.lineTo(12,-13 - leap);ctx.stroke();
ctx.fillStyle="#7ef7f0";ctx.beginPath();ctx.arc(11.5,-5.5 - leap,1.3,0,Math.PI*2);ctx.fill();
return true;
}

if (id==="golden_cicada_beast") {
// 9. Kim Sí Linh Thiền — High-speed buzzing translucent wings + expanding golden soundwave!
const buzz=Math.sin(t*22)*0.32;
const hov=-6 + Math.sin(t*4.2)*2.4;
// Expanding sonic ring pulse
const sR=8 + ((t*22) % 14);
ctx.strokeStyle="rgba(255,215,0,0.45)";ctx.lineWidth=1.3;
ctx.beginPath();ctx.arc(0,hov,sR,0,Math.PI*2);ctx.stroke();
// Rapidly vibrating 4 golden gossamer wings
ctx.fillStyle="rgba(255,245,170,0.58)";ctx.strokeStyle="#ffd700";ctx.lineWidth=1.1;
ctx.save();ctx.translate(0,hov - 2);ctx.rotate(-0.45 + buzz);
ctx.beginPath();ctx.ellipse(-6,-6,11.5,4.2,-0.35,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.restore();
ctx.save();ctx.translate(0,hov + 1);ctx.rotate(0.45 - buzz);
ctx.beginPath();ctx.ellipse(-5,6,10.5,3.8,0.35,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.restore();
// Armored golden cicada thorax & segmented abdomen
ctx.fillStyle=enraged?"#ff5722" :"#d4af37";ctx.strokeStyle="#5c3d04";ctx.lineWidth=1.2;
ctx.beginPath();ctx.ellipse(-2,hov,10.5,5.0,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#fff3a0";ctx.beginPath();ctx.ellipse(7,hov,4.2,4.4,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#ff3b30";ctx.beginPath();ctx.arc(9.5,hov - 1.5,1.6,0,Math.PI*2);ctx.arc(9.5,hov + 1.5,1.6,0,Math.PI*2);ctx.fill();
return true;
}

if (id==="frost_bear") {
// 10. Cực Bắc Băng Hùng — Heavy polar bear sway + swiping frost claw & orbiting ice crystals
const sw=Math.sin(t*3.2);
// Orbiting frost diamond crystals
for (let k=0;k<3;k++) {
const a=t*2.4 + (k*Math.PI*2)/3;
const cx=Math.cos(a)*16;const cy=-2 + Math.sin(a)*8;
ctx.fillStyle="#bff0ff";ctx.beginPath();ctx.moveTo(cx,cy - 3);ctx.lineTo(cx + 2.2,cy);ctx.lineTo(cx,cy + 3);ctx.lineTo(cx - 2.2,cy);ctx.closePath();ctx.fill();
}
// Massive paws
ctx.fillStyle="#b8e2f4";ctx.strokeStyle="#2c5d7a";ctx.lineWidth=1.2;
ctx.beginPath();ctx.ellipse(-8,9 + sw*1.8,4.6,3.8,0,0,Math.PI*2);ctx.ellipse(6,9 - sw*2.0,4.8,4.0,0,0,Math.PI*2);ctx.fill();ctx.stroke();
// Broad fur-and-ice torso
ctx.fillStyle=enraged?"#a8d8ff" :"#e6f7ff";ctx.strokeStyle="#4ce6ff";ctx.lineWidth=1.4;
ctx.beginPath();ctx.ellipse(-1,0 + bob*0.5,12.5,9.5,0,0,Math.PI*2);ctx.fill();ctx.stroke();
// Jagged ice mane on shoulders
ctx.fillStyle="#74eaff";
for (const [ix,iy] of [[-5,-9],[0,-10],[5,-8]]) {
ctx.beginPath();ctx.moveTo(ix - 3,iy + 3);ctx.lineTo(ix,iy - 4.5);ctx.lineTo(ix + 3,iy + 3);ctx.closePath();ctx.fill();
}
// Bear head + round ears + frosty breath
ctx.fillStyle="#f0fbff";ctx.beginPath();ctx.arc(10,-3 + bob*0.5,6.2,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.beginPath();ctx.arc(6.5,-8.5 + bob*0.5,2.2,0,Math.PI*2);ctx.arc(12,-8.5 + bob*0.5,2.2,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#00e5ff";ctx.beginPath();ctx.arc(12.2,-3.8 + bob*0.5,1.4,0,Math.PI*2);ctx.fill();
return true;
}

if (id==="lava_salamander") {
// 11. Dung Nham Hỏa Tích — Undulating lizard crawl + blazing dorsal magma spikes
const crawl=Math.sin(t*4.8);
// Whipping flaming tail
ctx.strokeStyle="#8c1d08";ctx.lineWidth=4.2;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-9,3);ctx.quadraticCurveTo(-18,1 + crawl*5,-23,5 - crawl*4);ctx.stroke();
ctx.strokeStyle="#ff9f43";ctx.lineWidth=1.8;ctx.stroke();
// Sprawled reptile legs
ctx.strokeStyle="#3d140c";ctx.lineWidth=2.6;
ctx.beginPath();
ctx.moveTo(-6,4);ctx.lineTo(-10 - crawl*3,10);
ctx.moveTo(5,4);ctx.lineTo(9 + crawl*3,10);
ctx.stroke();
// Obsidian-magma body
ctx.fillStyle="#2e110c";ctx.strokeStyle="#ff5722";ctx.lineWidth=1.4;
ctx.beginPath();ctx.ellipse(0,2 + bob*0.4,11.5,5.8,0,0,Math.PI*2);ctx.fill();ctx.stroke();
// Flickering magma flames along spine!
for (let k=0;k<4;k++) {
const fx=-7 + k*4.5;const fh=4.5 + Math.abs(Math.sin(t*8 + k*1.3))*4.5;
ctx.fillStyle=k%2===0?"#ff5722" :"#ffd700";
ctx.beginPath();ctx.moveTo(fx - 2.2,-2);ctx.quadraticCurveTo(fx,-2 - fh,fx + 2.2,-2);ctx.closePath();ctx.fill();
}
// Reptile snout + fiery eye
ctx.fillStyle="#451910";ctx.beginPath();ctx.ellipse(11,0 + bob*0.4,6.2,4.2,0.1,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#fff200";ctx.beginPath();ctx.arc(12.8,-1 + bob*0.4,1.5,0,Math.PI*2);ctx.fill();
return true;
}

if (id==="bone_vulture") {
// 12. Bạch Cốt Ngột Ưng — Skeletal bat-bird wingbeats + snapping ivory skull beak
const fl=Math.sin(t*4.8);
const ly=-6 + fl*2.8;
// Skeletal bone wings (curved ivory ribs + tattered grey membrane)
for (const [side,col] of [[-1,"#7a8694"],[1,"#dce8f2"]]) {
ctx.save();ctx.translate(-2,ly);ctx.rotate(side*(0.25 + fl*0.42));
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-12,-10*side,-20,-2*side);ctx.lineTo(-12,3*side);ctx.closePath();ctx.fill();ctx.stroke();
ctx.restore();
}
// Ribcage body
ctx.fillStyle="#2d3436";ctx.strokeStyle="#edf4fa";ctx.lineWidth=1.3;
ctx.beginPath();ctx.ellipse(0,ly + 1,8.5,5.2,-0.2,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.strokeStyle="#edf4fa";ctx.lineWidth=1.2;
for (const rx of [-3,0,3]) {ctx.beginPath();ctx.moveTo(rx,ly - 3);ctx.lineTo(rx,ly + 5);ctx.stroke();}
// Skull head + snapping hooked beak
ctx.fillStyle="#f0f4f8";ctx.beginPath();ctx.arc(9,ly - 3,4.6,0,Math.PI*2);ctx.fill();ctx.stroke();
const snap=Math.abs(Math.sin(t*5.5))*2.2;
ctx.fillStyle="#d6e0eb";
ctx.beginPath();ctx.moveTo(13,ly - 4);ctx.lineTo(19,ly - 1);ctx.lineTo(13,ly - 1);ctx.closePath();ctx.fill();
ctx.beginPath();ctx.moveTo(13,ly - 1 + snap*0.4);ctx.lineTo(17.5,ly + 1 + snap);ctx.lineTo(12.5,ly + 1);ctx.closePath();ctx.fill();
ctx.fillStyle="#7ef7f0";ctx.beginPath();ctx.arc(10.5,ly - 3.6,1.4,0,Math.PI*2);ctx.fill();
return true;
}

if (id==="coral_shark") {
// 13. San Hô Long Sa — Powerful tail-fin sweep + snapping jaws & coral crown!
const sw=Math.sin(t*5.8);
// Sweeping crescent shark tail
ctx.fillStyle="#1b5e8a";ctx.strokeStyle="#7ef7f0";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(-21,-8 + sw*4);ctx.lineTo(-16,0 + sw*2);ctx.lineTo(-20,8 + sw*4);ctx.closePath();ctx.fill();ctx.stroke();
// Tall dorsal fin + glowing coral antlers
ctx.fillStyle="#2980b9";
ctx.beginPath();ctx.moveTo(-3,-5);ctx.quadraticCurveTo(0,-15,5,-5);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#ff7b89";ctx.lineWidth=2.0;
ctx.beginPath();ctx.moveTo(3,-6);ctx.lineTo(5,-13);ctx.moveTo(4,-10);ctx.lineTo(8,-12);ctx.stroke();
// Streamlined shark torpedo body
ctx.fillStyle=enraged?"#2c3e80" :"#2471a3";ctx.strokeStyle="#a8f0ff";ctx.lineWidth=1.3;
ctx.beginPath();ctx.ellipse(2,0 + bob*0.3,13.5,6.4,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#d6f4ff";ctx.beginPath();ctx.ellipse(3,3 + bob*0.3,10,2.8,0,0,Math.PI*2);ctx.fill();
// Chomp jaw + fierce eye
const chomp=Math.abs(Math.sin(t*4.5))*2.8;
ctx.fillStyle="#4a0814";ctx.beginPath();ctx.moveTo(10,1);ctx.lineTo(16,1 - chomp*0.4);ctx.lineTo(14,4 + chomp);ctx.closePath();ctx.fill();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(11.5,-2.2,1.5,0,Math.PI*2);ctx.fill();
return true;
}

if (id==="nine_headed_hydra") {
// 14. Cửu Thủ Độc Giao — Coiled body + 3 independently weaving/striking serpent heads!
ctx.fillStyle="#145a32";ctx.strokeStyle="#7ef7c4";ctx.lineWidth=1.3;
ctx.beginPath();ctx.ellipse(-4,5,11.5,6.8,0,0,Math.PI*2);ctx.fill();ctx.stroke();
const necks=[
{oy:-6,ph:0,col:"#2ecc71",len:16},
{oy:-1,ph:2.1,col:"#27ae60",len:19},
{oy:4,ph:4.2,col:"#1e8449",len:15}
];
for (const nk of necks) {
const wx=Math.cos(t*4.2 + nk.ph)*3.5;
const wy=Math.sin(t*4.8 + nk.ph)*4.2;
const hx=nk.len + wx;const hy=nk.oy + wy - 4;
ctx.strokeStyle=nk.col;ctx.lineWidth=4.2;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(0,2);ctx.quadraticCurveTo(nk.len*0.45,nk.oy - 7 + wy*0.5,hx,hy);ctx.stroke();
ctx.fillStyle=nk.col;ctx.strokeStyle="#c8ff85";ctx.lineWidth=1.0;
ctx.beginPath();ctx.ellipse(hx,hy,4.4,3.0,0.1,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(hx + 1.5,hy - 0.8,1.1,0,Math.PI*2);ctx.fill();
}
return true;
}

if (id==="star_owl") {
// 15. Tinh Không Linh Kiêu — Silent gliding owl + rotating constellation eyes & star trail!
const gl=Math.sin(t*3.8);
const ly=-6 + gl*2.4;
// Starlight wings
ctx.fillStyle="#223466";ctx.strokeStyle="#7ef7f0";ctx.lineWidth=1.3;
ctx.beginPath();ctx.moveTo(-2,ly);ctx.quadraticCurveTo(-14,ly - 12 - gl*5,-22,ly - 2 - gl*4);ctx.quadraticCurveTo(-12,ly + 6,-2,ly + 3);ctx.closePath();ctx.fill();ctx.stroke();
ctx.beginPath();ctx.moveTo(2,ly);ctx.quadraticCurveTo(14,ly - 12 - gl*5,22,ly - 2 - gl*4);ctx.quadraticCurveTo(12,ly + 6,2,ly + 3);ctx.closePath();ctx.fill();ctx.stroke();
// Plump starry owl torso
ctx.fillStyle="#2e4482";ctx.beginPath();ctx.ellipse(0,ly + 1,7.5,8.6,0,0,Math.PI*2);ctx.fill();ctx.stroke();
// Rotating star speckles on wings
ctx.fillStyle="#ffffff";
for (let k=0;k<4;k++) {
const sx=-14 + k*9;const sy=ly - 3 + Math.sin(t*5 + k)*2;
ctx.beginPath();ctx.arc(sx,sy,1.3,0,Math.PI*2);ctx.fill();
}
// Owl ear tufts + glowing twin celestial eyes + golden beak
ctx.fillStyle="#4a69bd";
ctx.beginPath();ctx.moveTo(-5,ly - 6);ctx.lineTo(-8,ly - 12);ctx.lineTo(-2,ly - 7);ctx.closePath();ctx.fill();
ctx.beginPath();ctx.moveTo(5,ly - 6);ctx.lineTo(8,ly - 12);ctx.lineTo(2,ly - 7);ctx.closePath();ctx.fill();
ctx.fillStyle="#7ef7f0";
ctx.beginPath();ctx.arc(-2.6,ly - 3.5,2.2,0,Math.PI*2);ctx.arc(2.6,ly - 3.5,2.2,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#0a1226";ctx.beginPath();ctx.arc(-2.6,ly - 3.5,0.9,0,Math.PI*2);ctx.arc(2.6,ly - 3.5,0.9,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.moveTo(-1.4,ly - 1);ctx.lineTo(1.4,ly - 1);ctx.lineTo(0,ly + 2.2);ctx.closePath();ctx.fill();
return true;
}

if (id==="blood_kirin") {
// 16. Huyết Diễm Ma Kỳ Lân — Galloping flame-hoof demonic kirin + whipping blood-fire mane!
const gal=Math.sin(t*5.4);
const lift=Math.abs(gal)*2.6;
// Whipping crimson flame tail
ctx.strokeStyle="#ff3b30";ctx.lineWidth=3.4;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-10,-1 - lift);ctx.quadraticCurveTo(-19,-6 + s2*4,-22,3 - s1*4);ctx.stroke();
// Galloping legs with glowing fire hooves
ctx.strokeStyle="#5c0a14";ctx.lineWidth=2.6;
for (const [lx,ph] of [[-8,-gal*5],[-5,gal*4],[6,gal*5],[3,-gal*4]]) {
ctx.beginPath();ctx.moveTo(lx,3 - lift);ctx.lineTo(lx + ph,12 - lift*0.3);ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(lx + ph,12.5 - lift*0.3,2.0,0,Math.PI*2);ctx.fill();
}
// Scaled crimson kirin torso
ctx.fillStyle="#9e1422";ctx.strokeStyle="#ff8a8a";ctx.lineWidth=1.3;
ctx.beginPath();ctx.ellipse(0,0 - lift,11.5,6.2,-0.1,0,Math.PI*2);ctx.fill();ctx.stroke();
// Blazing flame mane along neck
ctx.fillStyle="#ff5722";
for (let k=0;k<4;k++) {
ctx.beginPath();ctx.arc(3 + k*2,-6 - k*1.5 - lift + Math.sin(t*9 + k)*1.2,3.0,0,Math.PI*2);ctx.fill();
}
// Dragon-kirin head + curved golden horn
ctx.fillStyle="#c9182b";ctx.beginPath();ctx.ellipse(11,-6 - lift,5.8,4.0,0.12,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffd700";ctx.lineWidth=2.2;
ctx.beginPath();ctx.moveTo(10,-9 - lift);ctx.quadraticCurveTo(16,-15 - lift,19,-18 - lift);ctx.stroke();
ctx.fillStyle="#fff200";ctx.beginPath();ctx.arc(13,-6.6 - lift,1.4,0,Math.PI*2);ctx.fill();
return true;
}

if (id==="void_manta") {
// 17. Hư Không Ma Bức Ngư — Cosmic gliding manta ray with wave-rippling wings & space rift wake!
const wv=Math.sin(t*4.0);
const ly=-6 + wv*2.6;
// Dimensional star-rift wake behind tail
ctx.strokeStyle="#7ef7f0";ctx.lineWidth=1.6;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-10,ly);ctx.quadraticCurveTo(-18,ly + wv*4,-26,ly - wv*3);ctx.stroke();
// Wide cosmic manta diamond wings
ctx.fillStyle=enraged?"#512da8" :"#1b1440";ctx.strokeStyle="#a29bfe";ctx.lineWidth=1.6;
ctx.beginPath();
ctx.moveTo(16,ly);
ctx.quadraticCurveTo(4,ly - 10,-4,ly - 17 + wv*5);
ctx.quadraticCurveTo(-9,ly - 6,-12,ly);
ctx.quadraticCurveTo(-9,ly + 6,-4,ly + 17 - wv*5);
ctx.quadraticCurveTo(4,ly + 10,16,ly);
ctx.closePath();ctx.fill();ctx.stroke();
// Star-constellation markings on manta back
ctx.strokeStyle="#7ef7f0";ctx.lineWidth=1.1;
ctx.beginPath();ctx.moveTo(9,ly);ctx.lineTo(-4,ly - 7 + wv*2);ctx.lineTo(-8,ly);ctx.lineTo(-4,ly + 7 - wv*2);ctx.closePath();ctx.stroke();
ctx.fillStyle="#ffffff";
for (const [sx,sy] of [[4,ly],[-2,ly - 5],[-2,ly + 5],[9,ly]]) {ctx.beginPath();ctx.arc(sx,sy,1.4,0,Math.PI*2);ctx.fill();}
return true;
}

if (id==="golden_roc") {
// 18. Kim Sí Đại Bằng — Colossal golden roc with sweeping solar wings & golden feather arcs!
const fl=Math.sin(t*4.4);
const ly=-7 + fl*3.0;
// Solar radiance halo behind roc
ctx.strokeStyle="rgba(255,215,0,0.52)";ctx.lineWidth=1.8;
ctx.beginPath();ctx.arc(0,ly,16 + Math.sin(t*5)*1.5,0,Math.PI*2);ctx.stroke();
// Colossal sweeping golden wings
for (const [side,col] of [[-1,"#d48c00"],[1,"#ffd700"]]) {
ctx.save();ctx.translate(0,ly);ctx.rotate(side*(0.22 + fl*0.44));
ctx.fillStyle=col;ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.3;
ctx.beginPath();
ctx.moveTo(2,0);ctx.quadraticCurveTo(-10,-15*side,-23,-5*side);
ctx.lineTo(-16,1*side);ctx.lineTo(-19,5*side);ctx.lineTo(-8,4*side);ctx.closePath();ctx.fill();ctx.stroke();
ctx.restore();
}
// Noble roc torso + golden crest + hooked golden beak
ctx.fillStyle="#f39c12";ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.3;
ctx.beginPath();ctx.ellipse(2,ly + 1,10.5,5.2,-0.12,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(12,ly - 3,4.6,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#fffbe0";ctx.beginPath();ctx.moveTo(16,ly - 4);ctx.lineTo(22,ly - 1);ctx.lineTo(15,ly);ctx.closePath();ctx.fill();
ctx.fillStyle="#ff2a2a";ctx.beginPath();ctx.arc(13.5,ly - 3.8,1.3,0,Math.PI*2);ctx.fill();
return true;
}

if (id==="celestial_phoenix") {
// 19. Thái Cổ Phượng Hoàng — Soaring flame wings + 3 long flowing crimson-gold tail plumes!
const fl=Math.sin(t*4.6);
const ly=-7 + fl*2.8;
// 3 Flowing Immortal Phoenix Tail Plumes!
const plumes=[{dy:-3,col:"#ff3b30",ph:0},{dy:0,col:"#ff9f43",ph:1.1},{dy:3,col:"#ffd700",ph:2.2}];
ctx.lineCap="round";
for (const pl of plumes) {
const w1=Math.sin(t*5.5 + pl.ph)*5;
const w2=Math.cos(t*5.0 + pl.ph)*5;
ctx.strokeStyle=pl.col;ctx.lineWidth=2.6;
ctx.beginPath();ctx.moveTo(-7,ly + pl.dy);ctx.bezierCurveTo(-16,ly + pl.dy + w1,-23,ly + pl.dy - w2,-29,ly + pl.dy + w1*0.8);ctx.stroke();
ctx.fillStyle="#fffbe0";ctx.beginPath();ctx.arc(-29,ly + pl.dy + w1*0.8,2.1,0,Math.PI*2);ctx.fill();
}
// Flame wings
for (const [side,col] of [[-1,"#d62828"],[1,"#ff7b25"]]) {
ctx.save();ctx.translate(0,ly);ctx.rotate(side*(0.24 + fl*0.45));
ctx.fillStyle=col;ctx.strokeStyle="#ffd700";ctx.lineWidth=1.3;
ctx.beginPath();ctx.moveTo(2,0);ctx.quadraticCurveTo(-8,-16*side,-22,-4*side);ctx.quadraticCurveTo(-12,3*side,-4,4*side);ctx.closePath();ctx.fill();ctx.stroke();
ctx.restore();
}
// Slender radiant phoenix body + triple golden crown crest
ctx.fillStyle="#ff5722";ctx.strokeStyle="#ffd700";ctx.lineWidth=1.3;
ctx.beginPath();ctx.ellipse(2,ly,10.2,4.8,-0.15,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#ff9f43";ctx.beginPath();ctx.arc(12,ly - 4,4.2,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.5;
ctx.beginPath();ctx.moveTo(10,ly - 8);ctx.lineTo(6,ly - 14 + s1);ctx.moveTo(11,ly - 8);ctx.lineTo(10,ly - 15 - s1);ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.moveTo(15.5,ly - 5);ctx.lineTo(21,ly - 3);ctx.lineTo(15,ly - 2);ctx.closePath();ctx.fill();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(13.2,ly - 4.6,1.2,0,Math.PI*2);ctx.fill();
return true;
}

if (id==="primordial_leviathan") {
// 20. Thái Cổ Côn Bằng — Mythic Kun-Peng leviathan with giant sweeping celestial fins & cosmic rings!
const und=Math.sin(t*3.2);
const ly=-4 + und*2.5;
// Orbiting cosmic star ring around Kun-Peng
ctx.save();ctx.translate(0,ly);ctx.scale(1,0.42);ctx.rotate(t*0.9);
ctx.strokeStyle="rgba(126,247,240,0.62)";ctx.lineWidth=1.8;
ctx.beginPath();ctx.arc(0,0,22,0,Math.PI*2);ctx.stroke();
ctx.restore();
// Sweeping whale-dragon caudal fin
ctx.fillStyle="#0d7377";ctx.strokeStyle="#7ef7f0";ctx.lineWidth=1.4;
ctx.beginPath();ctx.moveTo(-12,ly);ctx.lineTo(-24,ly - 9 + und*5);ctx.lineTo(-19,ly + und*2);ctx.lineTo(-24,ly + 9 + und*5);ctx.closePath();ctx.fill();ctx.stroke();
// Giant celestial Peng wing-fins sweeping smoothly
ctx.fillStyle="rgba(0,210,211,0.72)";ctx.strokeStyle="#ffd700";ctx.lineWidth=1.4;
ctx.beginPath();ctx.moveTo(4,ly - 3);ctx.quadraticCurveTo(-5,ly - 19 - und*4,-15,ly - 12 - und*3);ctx.quadraticCurveTo(-6,ly - 3,0,ly - 2);ctx.closePath();ctx.fill();ctx.stroke();
ctx.beginPath();ctx.moveTo(4,ly + 3);ctx.quadraticCurveTo(-5,ly + 19 + und*4,-15,ly + 12 + und*3);ctx.quadraticCurveTo(-6,ly + 3,0,ly + 2);ctx.closePath();ctx.fill();ctx.stroke();
// Colossal Kun leviathan body with golden starlight runes
ctx.fillStyle=enraged?"#4a148c" :"#104e6b";ctx.strokeStyle="#7ef7f0";ctx.lineWidth=1.6;
ctx.beginPath();ctx.ellipse(2,ly,15.5,7.8,0,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#d6f9ff";ctx.beginPath();ctx.ellipse(3,ly + 3.2,11.5,3.0,0,0,Math.PI*2);ctx.fill();
// Glowing golden whisker + imperial eyes
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.5;
ctx.beginPath();ctx.moveTo(15,ly + 1);ctx.quadraticCurveTo(21,ly + 5 + s1*3,25,ly + 2 - s1*2);ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(13.2,ly - 2.0,1.9,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(13.6,ly - 2.3,0.75,0,Math.PI*2);ctx.fill();
return true;
}

return false;
}

global.VanCoBeastExpansion20={
NEW_20_BEAST_TEMPLATES,
NEW_20_WILDLIFE_SPECIES,
hasBeast:(id)=>Boolean(NEW_20_BEAST_TEMPLATES[id]),
drawBeastVector
};
})(window);
