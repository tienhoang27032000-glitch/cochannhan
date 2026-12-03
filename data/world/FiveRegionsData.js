(function (global) {
"use strict";

const FIVE_REGIONS_CONFIG={
nam_cuong:{
id:"nam_cuong",
name:"Nam Cương",
fullTitle:"⛰️ Nam Cương — Thập Vạn Đại Sơn",
icon:"⛰️",
color:"#4cd964",
accent:"#7ef7c4",
backdropCol:"#122b1e",
beachCol:"#4a4431",
waterCol:"#145c73",
deepWaterCol:"#0b3a4d",
waterWaveCol:"rgba(155,248,255,0.28)",
archStyle:"southern_mountain",
villageSuffixes:["Sơn Trại","Trúc Thôn","Khê Thôn","Gia Trại","Linh Thôn"],
townSuffixes:["Thương Trấn","Sơn Thành","Ngọc Trấn","Cổ Thành"],
prefixes:["Thanh Mao","Cổ Nguyệt","Bạch Gia","Hùng Gia","Thương Sơn","Linh Khê","Bích Trúc","Vân Vụ","Thiết Sơn","Tam Xoa","Đào Hoa","Lục Trúc"],
merchantItems:["spirit_herb","moon_orchid","spirit_liquor","venom_nectar","ration_meat","bronze_ore","no_le_gu_r1"],
desc:"Thập vạn đại sơn trùng điệp, rừng trúc ngút ngàn, thung lũng đào tiên, khe suối uốn lượn cùng các sơn trại và thương trấn khổng lồ ẩn hiện trong sương mù.",
biomes:{
water:{
id:"water",name:"🌊 Khe Suối Nam Cương",baseCol:"#145c73",altCol:"#0d4457",mapRgb:[24,116,146],
trees:["weeping_willow"],rocks:["moss_rock","jade_vein_rock"],flowers:["stone_lotus","lotus_pad"],ground:["stone_lotus"],
species:["kim_ly_ngu","huyen_quy","thuy_giao","lien_hoa_thiem","abyss_jellyfish","coral_shark","nine_headed_hydra","primordial_leviathan"]
},
bamboo_forest:{
id:"bamboo_forest",name:"🎋 Rừng Trúc Thanh Mao",baseCol:"#0f2a1d",altCol:"#153827",mapRgb:[22,74,50],
trees:["bamboo_clump_tall","bamboo_stalk","jade_parasol_tree","ancient_banyan"],
rocks:["moss_rock","boulder_group","jade_vein_rock"],
flowers:["jade_orchid_clump","violet_meadow_flowers","moon_flower","fern_cluster"],
ground:["fern_cluster","fallen_log","wild_bush","pebble_cluster"],
species:["truc_hung","thanh_truc_xa","luc_khong_tuoc","ngoc_tho","thanh_diep","jade_mantis","shadow_panther","golden_cicada_beast"]
},
emerald_valley:{
id:"emerald_valley",name:"🌿 Thung Lũng Cổ Sơn",baseCol:"#153322",altCol:"#1d452e",mapRgb:[34,96,62],
trees:["ancient_banyan","spirit_osmanthus","spirit_cypress","golden_ginkgo"],
rocks:["boulder_group","moss_rock","spirit_stone_arch"],
flowers:["celestial_peony","sun_hibiscus","wildflowers","jade_orchid_clump"],
ground:["wild_bush","fallen_log","pebble_cluster"],
species:["bach_loc","ngoc_tho","hoang_kim_phong","linh_ho","tien_hac","emerald_peacock_spirit","jade_mantis"]
},
peach_mist:{
id:"peach_mist",name:"🌸 Rừng Đào Sương Mù",baseCol:"#1d3023",altCol:"#283b2c",mapRgb:[82,118,80],
trees:["peach_blossom_tree","wisteria_tree","weeping_willow","spirit_osmanthus"],
rocks:["moss_rock","jade_vein_rock","spirit_stone_arch"],
flowers:["celestial_peony","sun_hibiscus","violet_meadow_flowers","moon_flower"],
ground:["wild_bush","mossy_steps","pebble_cluster"],
species:["hoa_linh_vien","kim_tri","tien_hac","thanh_diep","bach_loc","emerald_peacock_spirit","celestial_phoenix","golden_cicada_beast"]
},
mountain_crag:{
id:"mountain_crag",name:"⛰️ Đỉnh Đá Vô Tận",baseCol:"#232925",altCol:"#2e3631",mapRgb:[74,84,78],
trees:["pine_tree","spirit_cypress","crimson_maple","dead_gnarled_oak"],
rocks:["craggy_spire","boulder_group","jade_vein_rock","ruined_wall_seg"],
flowers:["spider_lily","golden_chrysanthemum","wildflowers"],
ground:["pebble_cluster","earth_mound","mossy_steps"],
species:["xich_diem_lang","thach_linh_giap","hoa_linh_vien","thanh_truc_xa","iron_centipede","obsidian_rhino","crimson_spider","bone_vulture"]
}
}
},

tay_mac:{
id:"tay_mac",
name:"Tây Mạc",
fullTitle:"🏜️ Tây Mạc — Sa Mạc Vô Tận & Ốc Đảo",
icon:"🏜️",
color:"#e6a84c",
accent:"#ffd700",
backdropCol:"#ad8648",
beachCol:"#c9a668",
waterCol:"#198c9e",
deepWaterCol:"#0f6070",
waterWaveCol:"rgba(185,252,255,0.34)",
archStyle:"western_desert",
villageSuffixes:["Ốc Đảo Thôn","Sa Trại","Thương Điểm","Linh Tuyền Thôn"],
townSuffixes:["Ốc Đảo Thành","Sa Mạc Thương Trấn","Kim Sa Thành","Liên Minh Thành"],
prefixes:["Kim Sa","Hoàng Phong","Nguyệt Nha","Lạc Đà","Thanh Tuyền","Xích Nham","Tây Lương","Thiên Sa","Hồng Mạc","Bạch Thạch","Phòng Gia","Tiêu Gia"],
merchantItems:["ration_meat","desolate_beast_meat","ice_essence_shard","wind_essence_crystal","red_iron_ore","jade_bone","no_le_gu_r2"],
desc:"Biển cát hoàng kim cuồn cuộn vô tận, hẻm núi đá đỏ rực lửa, những ốc đảo linh tuyền xanh mát hiếm hoi cùng thương thành sa mạc nguy nga mọc lên giữa biển cát.",
biomes:{
water:{
id:"water",name:"💧 Hồ Ốc Đảo Linh Tuyền",baseCol:"#198c9e",altCol:"#126e7d",mapRgb:[28,148,168],
trees:["desert_palm","weeping_willow"],rocks:["sandstone_spire"],flowers:["stone_lotus","lotus_pad"],ground:["stone_lotus"],
species:["kim_ly_ngu","lien_hoa_thiem","huyen_quy"]
},
golden_dunes:{
id:"golden_dunes",name:"🏜️ Biển Cát Hoàng Kim",baseCol:"#ad8648",altCol:"#b58e4f",mapRgb:[188,148,82],
trees:["desert_cactus","desert_palm","dead_gnarled_oak"],
rocks:["sandstone_spire","desert_ruin_arch"],
flowers:["desert_shrub","golden_chrysanthemum","sun_hibiscus"],
ground:["pebble_cluster"],
species:["thach_linh_giap","xich_diem_lang","hoang_kim_phong","kim_tri","iron_centipede","lava_salamander","obsidian_rhino"]
},
oasis_grove:{
id:"oasis_grove",name:"🌴 Ốc Đảo Xanh Mát",baseCol:"#33592b",altCol:"#3b6632",mapRgb:[76,132,66],
trees:["desert_palm","golden_ginkgo","spirit_osmanthus","peach_blossom_tree"],
rocks:["sandstone_spire","jade_vein_rock","desert_ruin_arch"],
flowers:["sun_hibiscus","celestial_peony","jade_orchid_clump","desert_shrub"],
ground:["wild_bush","fern_cluster","pebble_cluster"],
species:["bach_loc","ngoc_tho","thanh_diep","hoa_linh_vien","tien_hac"]
},
red_canyon:{
id:"red_canyon",name:"🪨 Hẻm Núi Xích Nham",baseCol:"#784129",altCol:"#82482e",mapRgb:[152,84,54],
trees:["blood_coral_tree","desert_cactus","charred_tree"],
rocks:["sandstone_spire","craggy_spire","desert_ruin_arch"],
flowers:["spider_lily","desert_shrub","golden_chrysanthemum"],
ground:["pebble_cluster"],
species:["hoa_tuoc","xich_diem_lang","thach_linh_giap","linh_ho","lava_salamander","blood_kirin","crimson_spider","celestial_phoenix"]
},
crystal_mirage:{
id:"crystal_mirage",name:"🔮 Ảo Ảnh Lưu Ly Mạc",baseCol:"#523a59",altCol:"#5d4366",mapRgb:[128,94,138],
trees:["crystal_tree","blood_coral_tree","golden_ginkgo"],
rocks:["pink_soul_crystal","sandstone_spire","jade_vein_rock"],
flowers:["starlight_bellflower","moon_flower","spider_lily"],
ground:["glowing_shroom","pebble_cluster"],
species:["hoa_tuoc","linh_ho","thanh_diep","thach_linh_giap","void_manta","star_owl","golden_roc"]
}
}
},

trung_chau:{
id:"trung_chau",
name:"Trung Châu",
fullTitle:"⚔️ Trung Châu — Thập Đại Cổ Phái & Tiên Nguyên",
icon:"⚔️",
color:"#67b7d1",
accent:"#7ef7f0",
backdropCol:"#163225",
beachCol:"#5c533c",
waterCol:"#17688a",
deepWaterCol:"#0e4763",
waterWaveCol:"rgba(175,248,255,0.32)",
archStyle:"central_imperial",
villageSuffixes:["Tiên Thôn","Đào Nguyên Thôn","Linh Khê Trang","Ngọc Thôn"],
townSuffixes:["Ngọc Thành","Cổ Phái Trấn","Tiên Duyên Thành","Thiên Hà Thành"],
prefixes:["Linh Duyên","Thiên Liên","Phong Vân","Hạc Phong","Bạch Ngọc","Tinh Tú","Thiên Thê","Hồ Tiên","Cổ Hồn","Chiến Tiên","Tử Đằng","Phượng Hoàng"],
merchantItems:["spirit_herb","hundred_year_ginseng","star_wisdom_fruit","thunder_crystal","soul_crystal","remnant_recipe"],
desc:"Vùng đất phồn hoa linh khí bậc nhất Ngũ Vực: thảo nguyên ngọc bích, rừng tử đằng, ngân hạnh hoàng kim, dòng linh hà trong vắt cùng các tiên thôn và ngọc thành đồ sộ.",
biomes:{
water:{
id:"water",name:"🌊 Linh Hà Trung Châu",baseCol:"#17688a",altCol:"#104f6b",mapRgb:[28,124,162],
trees:["weeping_willow"],rocks:["jade_vein_rock","moss_rock"],flowers:["stone_lotus","lotus_pad"],ground:["stone_lotus"],
species:["kim_ly_ngu","thuy_giao","huyen_quy","lien_hoa_thiem"]
},
imperial_plains:{
id:"imperial_plains",name:"🌿 Đồng Bằng Linh Khí",baseCol:"#173626",altCol:"#1f4531",mapRgb:[40,106,72],
trees:["jade_parasol_tree","spirit_osmanthus","golden_ginkgo","ancient_banyan"],
rocks:["jade_vein_rock","spirit_stone_arch","boulder_group"],
flowers:["celestial_peony","violet_meadow_flowers","jade_orchid_clump","sun_hibiscus"],
ground:["wild_bush","fern_cluster","pebble_cluster"],
species:["bach_loc","tien_hac","luc_khong_tuoc","ngoc_tho","hoang_kim_phong"]
},
wisteria_garden:{
id:"wisteria_garden",name:"🌸 Rừng Tử Đằng & Đào Tiên",baseCol:"#212e29",altCol:"#2b3b34",mapRgb:[86,112,102],
trees:["wisteria_tree","peach_blossom_tree","spirit_osmanthus","weeping_willow"],
rocks:["jade_vein_rock","spirit_stone_arch","moss_rock"],
flowers:["celestial_peony","violet_meadow_flowers","starlight_bellflower","moon_flower"],
ground:["mossy_steps","wild_bush","pebble_cluster"],
species:["thanh_diep","tien_hac","kim_tri","linh_ho","hoa_linh_vien"]
},
golden_woods:{
id:"golden_woods",name:"🍂 Rừng Ngân Hạnh Hoàng Kim",baseCol:"#2d2918",altCol:"#3b351e",mapRgb:[122,108,52],
trees:["golden_ginkgo","crimson_maple","spirit_cypress","jade_parasol_tree"],
rocks:["boulder_group","spirit_stone_arch","ruined_wall_seg"],
flowers:["golden_chrysanthemum","sun_hibiscus","celestial_peony"],
ground:["fallen_log","pebble_cluster","mossy_steps"],
species:["kim_tri","bach_loc","linh_ho","truc_hung","hoang_kim_phong"]
},
celestial_crystal:{
id:"celestial_crystal",name:"🔮 Thánh Địa Pha Lê",baseCol:"#1c1933",altCol:"#262145",mapRgb:[92,76,144],
trees:["crystal_tree","wisteria_tree","jade_parasol_tree","giant_mushroom_tree"],
rocks:["pink_soul_crystal","jade_vein_rock","craggy_spire"],
flowers:["starlight_bellflower","frost_lotus_flower","moon_flower"],
ground:["glowing_shroom","mossy_steps"],
species:["bang_ky_lan","tien_hac","thanh_diep","thach_linh_giap"]
}
}
},

bac_nguyen:{
id:"bac_nguyen",
name:"Bắc Nguyên",
fullTitle:"🌾 Bắc Nguyên — Thảo Nguyên Hoàng Kim & Băng Nguyên",
icon:"🌾",
color:"#ffd700",
accent:"#8ee4ff",
backdropCol:"#2e301a",
beachCol:"#5c5439",
waterCol:"#17546e",
deepWaterCol:"#0c364a",
waterWaveCol:"rgba(185,245,255,0.30)",
archStyle:"northern_steppe",
villageSuffixes:["Bộ Lạc","Doanh Trại","Thảo Nguyên Thôn","Tuyết Thôn"],
townSuffixes:["Vương Đình Trấn","Bắc Cương Thành","Chiến Kỳ Thành","Băng Phong Thành"],
prefixes:["Hắc Gia","Lưu Gia","Mã Gia","Đông Phương","Trường Sinh","Hoàng Kim","Hàn Băng","Băng Nguyên","Lang Vương","Cự Dương","Thiết Ưng","Phong Tuyết"],
merchantItems:["spring_water_pearl","void_space_crystal","time_river_dew","beast_blood_core","shadow_obsidian","soul_crystal"],
desc:"Thảo nguyên mênh mông bát ngát gió lộng, rừng phong đỏ rực thu tàn, đỉnh băng nguyên tuyết phủ quanh năm cùng các bộ lạc du mục và chiến thành sừng sững.",
biomes:{
water:{
id:"water",name:"🌊 Băng Hà Bắc Nguyên",baseCol:"#17546e",altCol:"#0e3c52",mapRgb:[28,104,138],
trees:["frozen_pine","weeping_willow"],rocks:["ice_crystal","moss_rock"],flowers:["frost_lotus_flower","stone_lotus"],ground:["stone_lotus"],
species:["thuy_giao","kim_ly_ngu","huyen_quy","abyss_jellyfish","coral_shark","nine_headed_hydra","primordial_leviathan"]
},
golden_steppe:{
id:"golden_steppe",name:"🌾 Thảo Nguyên Hoàng Kim",baseCol:"#33331b",altCol:"#424222",mapRgb:[122,120,56],
trees:["golden_ginkgo","pine_tree","ancient_banyan"],
rocks:["boulder_group","earth_mound","ruined_wall_seg"],
flowers:["golden_chrysanthemum","wildflowers","violet_meadow_flowers"],
ground:["wild_bush","pebble_cluster","earth_mound"],
species:["xich_diem_lang","bach_loc","ngoc_tho","linh_ho","kim_tri"]
},
frost_tundra:{
id:"frost_tundra",name:"❄️ Băng Nguyên Tuyết Phủ",baseCol:"#283845",altCol:"#344859",mapRgb:[120,156,184],
trees:["frozen_pine","plum_blossom_tree","spirit_cypress"],
rocks:["ice_crystal","craggy_spire","boulder_group"],
flowers:["frost_lotus_flower","starlight_bellflower","moon_flower"],
ground:["pebble_cluster","mossy_steps","ice_crystal"],
species:["bang_ky_lan","tuyet_dieu","tien_hac","frost_bear","thunder_ram","golden_roc","star_owl"]
},
crimson_steppe:{
id:"crimson_steppe",name:"🍁 Rừng Phong Bắc Cương",baseCol:"#2b1e16",altCol:"#38261c",mapRgb:[120,62,38],
trees:["crimson_maple","plum_blossom_tree","blood_coral_tree","pine_tree"],
rocks:["craggy_spire","boulder_group","spirit_stone_arch"],
flowers:["spider_lily","golden_chrysanthemum","celestial_peony"],
ground:["fallen_log","pebble_cluster","earth_mound"],
species:["xich_diem_lang","hoa_tuoc","linh_ho","thach_linh_giap"]
},
wolf_highland:{
id:"wolf_highland",name:"🪨 Cao Nguyên Chiến Lang",baseCol:"#222b24",altCol:"#2d382f",mapRgb:[66,86,70],
trees:["pine_tree","spirit_cypress","dead_gnarled_oak","bamboo_clump_tall"],
rocks:["craggy_spire","boulder_group","jade_vein_rock"],
flowers:["wildflowers","spider_lily","jade_orchid_clump"],
ground:["fern_cluster","pebble_cluster","fallen_log"],
species:["xich_diem_lang","bach_loc","truc_hung","tuyet_dieu"]
}
}
},

dong_hai:{
id:"dong_hai",
name:"Đông Hải",
fullTitle:"🌊 Đông Hải — Vạn Đảo Linh Uyên & Hải Vực Vô Tận",
icon:"🌊",
color:"#3b8beb",
accent:"#7ef7f0",
backdropCol:"#093d59",
beachCol:"#a89668",
waterCol:"#116285",
deepWaterCol:"#083752",
waterWaveCol:"rgba(175,250,255,0.34)",
archStyle:"eastern_sea",
villageSuffixes:["Ngư Thôn","Hải Đảo Trại","San Hô Thôn","Bích Ba Thôn"],
townSuffixes:["Hải Cảng Thành","Long Môn Trấn","Ngọc Châu Thành","Thương Hải Thành"],
prefixes:["Bích Ba","Long Cung","San Hô","Thanh Hải","Minh Châu","Hải Thị","Vạn Đảo","Linh Uyên","Ngân Lãng","Đông Hoa","Huyền Quy","Hải Thần"],
merchantItems:["yellow_earth_sand","earth_fire_core","venom_nectar","jade_bone","soul_crystal","immortal_stone"],
desc:"Đại dương xanh thẳm trải dài vô tận với hàng vạn quần đảo san hô, đảo đào tiên, đảo rừng dừa ngọc, ngư thôn thanh bình và hải cảng thành đồ sộ.",
biomes:{
water:{
id:"water",name:"🌊 Đại Dương Đông Hải",baseCol:"#116285",altCol:"#083752",mapRgb:[20,108,152],
trees:["weeping_willow"],rocks:["jade_vein_rock","moss_rock"],flowers:["stone_lotus","lotus_pad"],ground:["stone_lotus"],
species:["thuy_giao","kim_ly_ngu","huyen_quy","lien_hoa_thiem"]
},
coral_island:{
id:"coral_island",name:"🏝️ Đảo San Hô Cát Trắng",baseCol:"#5e5838",altCol:"#706944",mapRgb:[164,152,102],
trees:["desert_palm","blood_coral_tree","jade_parasol_tree"],
rocks:["jade_vein_rock","boulder_group","moss_rock"],
flowers:["sun_hibiscus","celestial_peony","violet_meadow_flowers"],
ground:["pebble_cluster","wild_bush"],
species:["tien_hac","thanh_diep","hoa_linh_vien","kim_tri"]
},
jade_island:{
id:"jade_island",name:"🌴 Linh Đảo Bích Thủy",baseCol:"#143627",altCol:"#1c4734",mapRgb:[34,104,74],
trees:["ancient_banyan","bamboo_clump_tall","spirit_osmanthus","weeping_willow","peach_blossom_tree"],
rocks:["jade_vein_rock","spirit_stone_arch","moss_rock"],
flowers:["jade_orchid_clump","celestial_peony","moon_flower","sun_hibiscus"],
ground:["fern_cluster","wild_bush","pebble_cluster"],
species:["luc_khong_tuoc","bach_loc","truc_hung","ngoc_tho","thanh_diep"]
},
mystic_atoll:{
id:"mystic_atoll",name:"🔮 Đảo Pha Lê Hải Uyên",baseCol:"#1b1e36",altCol:"#25294a",mapRgb:[76,82,148],
trees:["crystal_tree","wisteria_tree","blood_coral_tree","giant_mushroom_tree"],
rocks:["pink_soul_crystal","ice_crystal","jade_vein_rock"],
flowers:["starlight_bellflower","frost_lotus_flower","moon_flower"],
ground:["glowing_shroom","mossy_steps"],
species:["bang_ky_lan","hoa_tuoc","tien_hac","thanh_diep","golden_roc","celestial_phoenix","void_manta","blood_kirin"]
}
}
}
};

const FIVE_REGIONS_ORDER=["nam_cuong","tay_mac","trung_chau","bac_nguyen","dong_hai"];

function getRegionConfig(regionId) {
return FIVE_REGIONS_CONFIG[regionId]||FIVE_REGIONS_CONFIG.nam_cuong;
}

global.VanCoFiveRegionsData={
FIVE_REGIONS_CONFIG,
FIVE_REGIONS_ORDER,
getRegionConfig
};
})(window);
