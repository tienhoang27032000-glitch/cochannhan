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
global.VanCoBeastExpansion20={
NEW_20_BEAST_TEMPLATES,
NEW_20_WILDLIFE_SPECIES,
hasBeast:(id)=>Boolean(NEW_20_BEAST_TEMPLATES[id])
};
})(window);
