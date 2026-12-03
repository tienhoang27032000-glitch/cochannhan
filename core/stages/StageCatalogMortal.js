(function (global) {
"use strict";
global.VanCoStageCatalog=[
{
id:"story_tam_vuong_dinh_tien_du",
order:0,
isStoryStage:true,
noBoss:true,
name:"📖 Cốt Truyện: Tam Vương Truyền Thừa — Luyện Định Tiên Du",
icon:"🦋",
regionName:"Nam Cương (Tam Vương Phúc Địa)",
reqRank:4,
prevStageId:null,
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(56, 232, 168, 0.16)",
arenaBorderColor:"#38e8a8",
mobTemplateId:"green_wolf",
mobName:"Không Farm Quái (Màn Luyện Cổ Cốt Truyện)",
mobIsHuman:false,
targetKills:0,
bossTemplateId:null,
bossName:"Thử Thách Luyện Chế Lục Chuyển Định Tiên Du",
bossIsHuman:false,
rewardStones:2200,
rewardMerit:360,
rewardHumanQi:45,
dropPreview:"🦋 Định Tiên Du Tiên Cổ Lục Chuyển (Lần đầu) + 250–350💎 + 140 Nhân Khí + 180 Cống Hiến + 2 Tàn Phương + 180 EXP Luyện Cổ",
drops:[],
description:"[Trọn Bộ Kiến Trúc Đa Thế Giới — 5 Phần • 7 Thế Giới Mặt Đất & Không Gian Trên Cao — Chỉ Mở Từ Tứ Chuyển] Không farm quái, không dồn bản đồ! Mỗi khu vực là một Thế Giới Độc Lập rộng rãi dựng công trình tỉ mỉ, nạp riêng khi Địa Linh Bá Quy truyền tống, với 28 nhân vật tách riêng hoàn toàn & Khóa Di Chuyển Thông Minh trong cắt cảnh! Phần 1–2: Thanh Đồng Đại Điện, Độc Mù Trúc Lâm, Rừng Đá Khuyển Vương, Hoang Nguyên Bạo Vương, Cổ Tự Tín Vương (hạ Long Thanh Thiên, Chương Tam Tam, thu phục Cừu Cửu, đoạt Cổ Bích Không, Cổ Nô Lệ 5C & Cổ Trăm Trận Trăm Thắng). Phần 3: Chiến Trường Ngoại Vi Tam Xoa Sơn & Luyện Bán Thành Phẩm Cổ Không Khiếu Thứ Hai. Phần 4: Bóc trần Bạch Ngưng Băng & Không Gian Trên Cao Thiên Bộc Quang Hà luyện Lục Chuyển Tiên Cổ ĐỊNH TIÊN DU. Phần 5 (Đại Kết Cục): Ngâm 4 câu thơ bất hủ, vượt Gió Đại Đồng giáng lâm Thế Giới 7: Đỉnh Núi Đãng Hồn & Đãng Hồn Cung (Phúc Địa Hồ Tiên) thu phục Tiểu Hồ Tiên và nhận vĩnh viễn Định Tiên Du Tiên Cổ Lục Chuyển!"
},
{
id:"stage_1",
order:1,
name:"Ải 1-1: Sườn Núi Thanh Mao",
icon:"🎋",
regionName:"Nam Cương",
reqRank:1,
prevStageId:null,
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(25, 85, 55, 0.14)",
arenaBorderColor:"#4cd964",
mobTemplateId:"green_wolf",
mobName:"Thanh Mao Điện Lang",
mobIsHuman:false,
mobPool:[
{
name:"Thanh Mao Điện Lang",
templateId:"green_wolf",
isHuman:false,
color:"#3b6e52"
},
{
name:"Hào Điện Lang",
templateId:"green_wolf",
isHuman:false,
color:"#4ca885",
spdScale:1.12
}
],
eliteName:"Bạch Nhãn Điện Lang",
targetKills:8,
bossTemplateId:"thunder_wolf_king",
bossName:"Thanh Mao Điện Lang Vương",
bossRankBadge:"1 Chuyển • Bách Thú Vương",
bossPowerScale:0.95,
bossIsHuman:false,
rewardStones:6,
rewardMerit:5,
rewardHumanQi:2,
dropPreview:"Nguyệt Lan Hoa (45%), Thanh Linh Thảo (45%), Thịt Thú Rừng (50%)",
drops:[
{
itemId:"moon_orchid",
count:1,
chance:0.45
},
{
itemId:"spirit_herb",
count:1,
chance:0.45
},
{
itemId:"ration_meat",
count:1,
chance:0.5
}
],
description:"Rừng trúc rộng lớn dưới chân Cổ Nguyệt Sơn Trại. Đàn Thanh Mao Điện Lang và Hào Điện Lang rải rác khắp sườn núi do Thanh Mao Điện Lang Vương dẫn đầu."
},
{
id:"stage_2",
order:2,
name:"Ải 1-2: Mật Động Hoa Tửu Hành Giả",
icon:"🍶",
regionName:"Nam Cương",
reqRank:1,
prevStageId:"stage_1",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(95, 65, 20, 0.18)",
arenaBorderColor:"#f7c948",
mobTemplateId:"iron_boar",
mobName:"Thiết Bì Dã Trư",
mobIsHuman:false,
mobPool:[
{
name:"Thiết Bì Dã Trư",
templateId:"iron_boar",
isHuman:false,
color:"#6e655f"
},
{
name:"Thạch Động Hầu Yêu",
templateId:"wine_ape_king",
isHuman:false,
color:"#a85232"
}
],
eliteName:"Hùng Lực Thiết Trư",
targetKills:9,
bossTemplateId:"wine_ape_king",
bossName:"Xích Nhãn Tửu Viên Vương",
bossRankBadge:"1 Chuyển • Hung Thú",
bossPowerScale:1.0,
bossIsHuman:false,
rewardStones:9,
rewardMerit:7,
rewardHumanQi:3,
dropPreview:"Thanh Đồng Khoáng (45%), Cổ Phương Tàn Quyển (12%), Thanh Đồng Xá Lợi Cổ (5%)",
drops:[
{
itemId:"bronze_ore",
count:1,
chance:0.45
},
{
itemId:"remnant_recipe",
count:1,
chance:0.12
},
{
itemId:"bronze_relic_gu",
count:1,
chance:0.05
}
],
description:"Hang đá ngầm nơi Ma Đạo Hoa Tửu Hành Giả từng lưu lại di chỉ Tửu Trùng, bị bầy Thiết Bì Dã Trư và Thạch Động Hầu Yêu chiếm cứ."
},
{
id:"stage_3",
order:3,
name:"Ải 1-3: Địa Đạo Huyết Hồ Cổ Nguyệt",
icon:"🩸",
regionName:"Nam Cương",
reqRank:1,
prevStageId:"stage_2",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(130, 15, 25, 0.24)",
arenaBorderColor:"#e03e3e",
mobTemplateId:"blood_bat_king",
mobName:"Thiết Đao Sí Huyết Bức",
mobIsHuman:false,
mobPool:[
{
name:"Thiết Đao Sí Huyết Bức",
templateId:"blood_bat_king",
isHuman:false,
color:"#b82828"
},
{
name:"Huyết Trì Bạch Cốt Xà",
templateId:"frost_python_lord",
isHuman:false,
color:"#c93838"
}
],
eliteName:"Huyết Dực Biên Bức Vương",
targetKills:10,
bossTemplateId:"blood_bat_king",
bossName:"Huyết Thi Cổ Sư",
bossRankBadge:"1 Chuyển Đỉnh Phong",
bossPowerScale:1.08,
bossIsHuman:true,
bossSkinKey:"u_hon",
bossKillerMove:"Huyết Lãng Thôn Phệ Sát",
bossAttackGu:"Huyết Nguyệt Cổ Nhất Chuyển",
bossDefGu:"Huyết Thuẫn Cổ",
rewardStones:13,
rewardMerit:10,
rewardHumanQi:4,
dropPreview:"Bách Thú Tinh Huyết (45%), Cổ Phương Tàn Quyển (14%), Thanh Đồng Xá Lợi Cổ (5%)",
drops:[
{
itemId:"beast_blood_core",
count:1,
chance:0.45
},
{
itemId:"remnant_recipe",
count:1,
chance:0.14
},
{
itemId:"bronze_relic_gu",
count:1,
chance:0.05
}
],
description:"Hồ máu bí mật sâu dưới lòng đất sơn trại. Thủ lĩnh Huyết Thi Cổ Sư biết thúc giục Huyết Nguyệt Cổ và Huyết Đạo Sát Chiêu."
},
{
id:"stage_4",
order:4,
name:"Ải 2-1: Huyết Lang Triều Thanh Mao Sơn",
icon:"🐺",
regionName:"Nam Cương",
reqRank:2,
prevStageId:"stage_3",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(35, 70, 95, 0.20)",
arenaBorderColor:"#5aa9e6",
mobTemplateId:"green_wolf",
mobName:"Cuồng Điện Lang",
mobIsHuman:false,
mobPool:[
{
name:"Cuồng Điện Lang",
templateId:"green_wolf",
isHuman:false,
color:"#4588a8"
},
{
name:"Huyết Nhãn Điện Lang",
templateId:"thunder_wolf_king",
isHuman:false,
color:"#5aa9e6"
}
],
eliteName:"Bách Thú Điện Lang",
targetKills:10,
bossTemplateId:"thunder_wolf_king",
bossName:"Lôi Quan Đầu Lang",
bossRankBadge:"2 Chuyển • Bách Thú Vương",
bossPowerScale:1.0,
bossIsHuman:false,
rewardStones:24,
rewardMerit:14,
rewardHumanQi:5,
dropPreview:"Phong Tuyền Tinh Thạch (45%), Xích Thiết Tinh Khoáng (42%)",
drops:[
{
itemId:"wind_essence_crystal",
count:1,
chance:0.45
},
{
itemId:"red_iron_ore",
count:1,
chance:0.42
}
],
description:"Lang triều quy mô lớn bao vây ba sơn trại trên đỉnh Thanh Mao Sơn! Cần thăng Cổ Trùng lên Nhị Chuyển để phá giáp đàn Cuồng Điện Lang."
},
{
id:"stage_5",
order:5,
name:"Ải 2-2: Bạch Cốt Sơn — Cung Điện Xương",
icon:"🦴",
regionName:"Nam Cương",
reqRank:2,
prevStageId:"stage_4",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(210, 220, 235, 0.16)",
arenaBorderColor:"#dce8f2",
mobTemplateId:"iron_boar",
mobName:"Bạch Cốt Khôi Lỗi Thú",
mobIsHuman:false,
mobPool:[
{
name:"Bạch Cốt Khôi Lỗi Thú",
templateId:"iron_boar",
isHuman:false,
color:"#dce8f2"
},
{
name:"Bạch Cốt Đao Binh",
templateId:"iron_boar",
isHuman:true,
skinKey:"bach_ngung_bang",
color:"#cfd8dc"
}
],
eliteName:"Bạch Cốt Thống Lĩnh",
targetKills:11,
bossTemplateId:"frost_python_lord",
bossName:"Bạch Cốt Thủ Điện",
bossRankBadge:"2 Chuyển • Hộ Điện",
bossPowerScale:1.05,
bossIsHuman:true,
bossSkinKey:"bach_ngung_bang",
bossKillerMove:"Vạn Cốt Phi Thương Trận",
bossAttackGu:"Lao Toàn Cốt Thương Cổ Nhị Chuyển",
bossDefGu:"Bạch Ngọc Cổ Nhị Chuyển",
rewardStones:32,
rewardMerit:18,
rewardHumanQi:6,
dropPreview:"Bạch Ngọc Cốt Tủy (50%), Cổ Phương Tàn Quyển (14%), Xích Thiết Xá Lợi Cổ (5%)",
drops:[
{
itemId:"jade_bone",
count:1,
chance:0.5
},
{
itemId:"remnant_recipe",
count:1,
chance:0.14
},
{
itemId:"red_iron_relic_gu",
count:1,
chance:0.05
}
],
description:"Ngọn núi toàn xương trắng dựng đứng nơi Hôi Cốt Tài Tuấn để lại truyền thừa Lao Toàn Cốt Thương Cổ và Bạch Ngọc Cổ."
},
{
id:"stage_6",
order:6,
name:"Ải 2-3: Hoàng Kim Sơn — Đầm Lầy Hủ Độc",
icon:"🌋",
regionName:"Nam Cương",
reqRank:2,
prevStageId:"stage_5",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(140, 45, 15, 0.22)",
arenaBorderColor:"#ff5733",
mobTemplateId:"venom_toad",
mobName:"Hủ Độc Thiềm Thừ",
mobIsHuman:false,
mobPool:[
{
name:"Hủ Độc Thiềm Thừ",
templateId:"venom_toad",
isHuman:false,
color:"#6c3483"
},
{
name:"Đầm Lầy Ngạc Ngư",
templateId:"swamp_croc",
isHuman:false,
color:"#2b6e52"
}
],
eliteName:"Chướng Độc Cự Thiềm",
targetKills:11,
bossTemplateId:"desolate_thunder_dragon",
bossName:"Lục Giao Đầm Lầy",
bossRankBadge:"2 Chuyển Đỉnh Phong • Thú Vương",
bossPowerScale:1.08,
bossIsHuman:false,
bossColor:"#2ecc71",
rewardStones:42,
rewardMerit:22,
rewardHumanQi:7,
dropPreview:"Xích Thiết Tinh Khoáng (50%), Bách Niên Khổ Sâm (28%), Xích Thiết Xá Lợi Cổ (5%)",
drops:[
{
itemId:"red_iron_ore",
count:1,
chance:0.5
},
{
itemId:"hundred_year_ginseng",
count:1,
chance:0.28
},
{
itemId:"red_iron_relic_gu",
count:1,
chance:0.05
}
],
description:"Đầm lầy chướng khí trên hành trình từ Bạch Cốt Sơn tiến về Thương Gia Thành, đầy rẫy Hủ Độc Thiềm Thừ và Đầm Lầy Ngạc Ngư."
},
{
id:"stage_7",
order:7,
name:"Ải 3-1: Thương Gia Thành — Đấu Vũ Trường",
icon:"🏮",
regionName:"Nam Cương",
reqRank:3,
prevStageId:"stage_6",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(180, 130, 35, 0.16)",
arenaBorderColor:"#f7c948",
mobTemplateId:"wind_falcon",
mobName:"Đấu Vũ Kiếm Khách",
mobIsHuman:true,
mobPool:[
{
name:"Đấu Vũ Kiếm Khách",
templateId:"wind_falcon",
isHuman:true,
skinKey:"phuong_cuu_ca",
color:"#dce8f2"
},
{
name:"Đấu Vũ Lực Sư",
templateId:"iron_boar",
isHuman:true,
skinKey:"hac_lau_lan",
color:"#e07a45"
}
],
eliteName:"Thương Gia Đấu Vũ Cao Thủ",
targetKills:12,
bossTemplateId:"frost_python_lord",
bossName:"Thiết Đao Khổ",
bossRankBadge:"3 Chuyển • Đao Đạo Đấu Vũ",
bossPowerScale:1.05,
bossIsHuman:true,
bossSkinKey:"hac_lau_lan",
bossKillerMove:"Đao Đạo Sát Chiêu: Đoạn Nhai Cuồng Đao Trảm",
bossAttackGu:"Kim Châm Cổ Tam Chuyển",
bossDefGu:"Bạch Ngọc Cổ Tam Chuyển",
rewardStones:110,
rewardMerit:30,
rewardHumanQi:8,
dropPreview:"Bách Niên Khổ Sâm (42%), Cổ Phương Tàn Quyển (15%), Bạch Ngân Xá Lợi Cổ (5%)",
drops:[
{
itemId:"hundred_year_ginseng",
count:1,
chance:0.42
},
{
itemId:"remnant_recipe",
count:1,
chance:0.15
},
{
itemId:"white_silver_relic_gu",
count:1,
chance:0.05
}
],
description:"Đấu Vũ Trường nội thành Thương Gia! Các đối thủ đều là Cổ Sư Tam Chuyển tinh thông phối hợp Cổ Trùng và Sát Chiêu."
},
{
id:"stage_8",
order:8,
name:"Ải 3-2: Tam Xoa Sơn — Phong Ma Đỉnh",
icon:"⛰️",
regionName:"Nam Cương",
reqRank:3,
prevStageId:"stage_7",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(55, 110, 145, 0.20)",
arenaBorderColor:"#67b7d1",
mobTemplateId:"thunder_wolf_king",
mobName:"Ma Đạo Tán Tu",
mobIsHuman:true,
mobPool:[
{
name:"Ma Đạo Tán Tu",
templateId:"thunder_wolf_king",
isHuman:true,
skinKey:"u_hon",
color:"#8f6ee6"
},
{
name:"Thiết Gia Tuần Tra Sứ",
templateId:"iron_boar",
isHuman:true,
skinKey:"hac_lau_lan",
color:"#d4af37"
}
],
eliteName:"Tam Xoa Sơn Ma Đầu",
targetKills:12,
bossTemplateId:"ancient_rock_behemoth",
bossName:"Thiết Gia Tứ Lão",
bossRankBadge:"3 Chuyển Đỉnh Phong • Thiết Gia",
bossPowerScale:1.05,
bossIsHuman:true,
bossSkinKey:"phuong_cuu_ca",
bossKillerMove:"Tứ Lão Hợp Kích: Thiết Tỏa Đại Trận",
bossAttackGu:"Kiếm Ảnh Cổ Tam Chuyển",
bossDefGu:"Bạch Ngọc Cổ Tam Chuyển",
stageBosses:[
{
name:"Thiết Gia Đại Lão",
rankBadge:"3 Chuyển Đỉnh Phong • Kim Đạo",
skinKey:"hac_lau_lan",
projectileColor:"#ffd700",
hpScale:0.42,
attackGuName:"Kim Châm Cổ Tam Chuyển",
defGuName:"Kim Cang Cổ Tam Chuyển",
killerMoveName:"Thiết Tỏa Trấn Sơn Trảm"
},
{
name:"Thiết Gia Nhị Lão",
rankBadge:"3 Chuyển Đỉnh Phong • Kiếm Đạo",
skinKey:"phuong_cuu_ca",
projectileColor:"#7ef7f0",
hpScale:0.42,
attackGuName:"Kiếm Ảnh Cổ Tam Chuyển",
defGuName:"Bạch Ngọc Cổ Tam Chuyển",
killerMoveName:"Tứ Lão Kiếm Quang Trận"
},
{
name:"Thiết Gia Tam Lão",
rankBadge:"3 Chuyển Đỉnh Phong • Thổ Đạo",
skinKey:"phuong_nguyen",
projectileColor:"#e6a84c",
hpScale:0.42,
attackGuName:"Hắc Thạch Cổ Tam Chuyển",
defGuName:"Thổ Long Giáp Cổ Tam Chuyển",
killerMoveName:"Trọng Thạch Khóa Mạch Ấn"
},
{
name:"Thiết Gia Tứ Lão",
rankBadge:"3 Chuyển Đỉnh Phong • Lôi Đạo",
skinKey:"tinh_tu",
projectileColor:"#c56cf0",
hpScale:0.42,
attackGuName:"Cuồng Lôi Cổ Tam Chuyển",
defGuName:"Bạch Ngọc Cổ Tam Chuyển",
killerMoveName:"Lôi Tỏa Phá Ma Kích"
}
],
rewardStones:150,
rewardMerit:38,
rewardHumanQi:9,
dropPreview:"Bách Thú Tinh Huyết (50%), Đãng Hồn Thạch Đan (25%), Bạch Ngân Xá Lợi Cổ (5%)",
drops:[
{
itemId:"beast_blood_core",
count:1,
chance:0.5
},
{
itemId:"soul_crystal",
count:1,
chance:0.25
},
{
itemId:"white_silver_relic_gu",
count:1,
chance:0.05
}
],
description:"Ba ngọn núi hiểm trở nơi Chính Ma lưỡng đạo tụ tập. Phá tan Thiết Tỏa Đại Trận để trực diện giao chiến cùng 4 vị trưởng lão Thiết Gia!"
},
{
id:"stage_9",
order:9,
name:"Ải 3-3: Vạn Thú Sơn Lĩnh — Nam Cương",
icon:"🦁",
regionName:"Nam Cương",
reqRank:3,
prevStageId:"stage_8",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(95, 50, 20, 0.22)",
arenaBorderColor:"#e67e22",
mobTemplateId:"white_tiger",
mobName:"Bạch Văn Mãnh Hổ",
mobIsHuman:false,
mobPool:[
{
name:"Bạch Văn Mãnh Hổ",
templateId:"white_tiger",
isHuman:false,
color:"#e8eef2"
},
{
name:"Thanh Phong Linh Điêu",
templateId:"wind_falcon",
isHuman:false,
color:"#48a888"
},
{
name:"Thiết Giáp Dã Trư Vương",
templateId:"iron_boar",
isHuman:false,
color:"#7d736b"
}
],
eliteName:"Thiên Thú Mãnh Hổ Vương",
targetKills:12,
bossTemplateId:"frost_python_lord",
bossName:"Hàn Sương Bạch Ngọc Mãng",
bossRankBadge:"3 Chuyển • Thiên Thú Vương",
bossPowerScale:1.08,
bossIsHuman:false,
rewardStones:200,
rewardMerit:45,
rewardHumanQi:10,
dropPreview:"Đãng Hồn Thạch Đan (30%), Bạch Ngân Xá Lợi Cổ (5%)",
drops:[
{
itemId:"soul_crystal",
count:1,
chance:0.3
},
{
itemId:"white_silver_relic_gu",
count:1,
chance:0.05
}
],
description:"Rừng nguyên sinh rậm rạp của Nam Cương, nơi Bạch Văn Mãnh Hổ, Thanh Phong Linh Điêu và Hàn Sương Bạch Ngọc Mãng hùng cứ."
},
{
id:"stage_10",
order:10,
name:"Ải 4-1: Tam Vương Sơn — Phúc Địa Mở Cửa",
icon:"👑",
regionName:"Nam Cương",
reqRank:4,
prevStageId:"stage_9",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(180, 140, 30, 0.22)",
arenaBorderColor:"#ffd700",
mobTemplateId:"thunder_wolf_king",
mobName:"Thiết Bì Khuyển Vương",
mobIsHuman:false,
mobPool:[
{
name:"Tam Vương Tán Tu",
templateId:"blood_bat_king",
isHuman:true,
skinKey:"phuong_nguyen",
color:"#e07a45"
},
{
name:"Thiết Bì Khuyển Vương",
templateId:"thunder_wolf_king",
isHuman:false,
color:"#b8860b"
}
],
eliteName:"Bạo Hỏa Tán Tu Tứ Chuyển",
targetKills:13,
bossTemplateId:"ancient_rock_behemoth",
bossName:"Thiết Ba Tu",
bossRankBadge:"4 Chuyển Đỉnh Phong • Thiết Gia",
bossPowerScale:1.1,
bossIsHuman:true,
bossSkinKey:"hac_lau_lan",
bossKillerMove:"Kim Đạo Sát Chiêu: Hoàng Kim Khuynh Thành Kích",
bossAttackGu:"Khổ Lực Cổ Tứ Chuyển",
bossDefGu:"Hoàng Kim Chung Cổ Tứ Chuyển",
rewardStones:650,
rewardMerit:130,
rewardHumanQi:22,
dropPreview:"Đãng Hồn Thạch Đan (42%), Cổ Phương Tàn Quyển (18%), Hoàng Kim Xá Lợi Cổ (5%)",
drops:[
{
itemId:"soul_crystal",
count:1,
chance:0.42
},
{
itemId:"remnant_recipe",
count:1,
chance:0.18
},
{
itemId:"yellow_gold_relic_gu",
count:1,
chance:0.05
}
],
description:"Đỉnh Tam Vương Sơn nơi Phương Nguyên đại chiến Thiết Ba Tu cùng quần hùng Tứ Chuyển và bầy Khuyển Vương để tranh đoạt Tam Vương Truyền Thừa!"
},
{
id:"stage_11",
order:11,
name:"Ải 4-2: Sa Mạc Lửa Thiêu — Tây Mạc Thương Đạo",
icon:"🏜️",
regionName:"Tây Mạc",
reqRank:4,
prevStageId:"stage_10",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(175, 110, 25, 0.24)",
arenaBorderColor:"#e6a84c",
mobTemplateId:"fire_scorpion",
mobName:"Sa Mạc Hỏa Hạt",
mobIsHuman:false,
mobPool:[
{
name:"Sa Mạc Hỏa Hạt",
templateId:"fire_scorpion",
isHuman:false,
color:"#d35400"
},
{
name:"Tây Mạc Sa Tặc Cổ Sư",
templateId:"fire_scorpion",
isHuman:true,
skinKey:"hong_lien",
color:"#e67e22"
}
],
eliteName:"Xích Viêm Độc Hạt Vương",
targetKills:13,
bossTemplateId:"ancient_rock_behemoth",
bossName:"Mạc Gia Đại Trưởng Lão",
bossRankBadge:"4 Chuyển • Tây Mạc",
bossPowerScale:1.05,
bossIsHuman:true,
bossSkinKey:"hong_lien",
bossKillerMove:"Viêm Đạo Sát Chiêu: Xích Long Thiên Hỏa Trận",
bossAttackGu:"Xích Viêm Hỏa Long Cổ Tứ Chuyển",
bossDefGu:"Hoàng Kim Chung Cổ Tứ Chuyển",
rewardStones:880,
rewardMerit:165,
rewardHumanQi:26,
dropPreview:"Xích Thiết Tinh Khoáng (55%), Hoàng Kim Xá Lợi Cổ (5%)",
drops:[
{
itemId:"red_iron_ore",
count:2,
chance:0.55
},
{
itemId:"yellow_gold_relic_gu",
count:1,
chance:0.05
}
],
description:"Sa mạc rực lửa Tây Mạc với những bầy Sa Mạc Hỏa Hạt hung hãn cùng các Cổ Sư Sa Tặc bảo vệ ốc đảo linh tuyền."
},
{
id:"stage_12",
order:12,
name:"Ải 4-3: Thiên Thê Sơn — Quần Hùng Trung Châu",
icon:"🗡️",
regionName:"Trung Châu",
reqRank:4,
prevStageId:"stage_11",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(55, 130, 175, 0.22)",
arenaBorderColor:"#67b7d1",
mobTemplateId:"wind_falcon",
mobName:"Tiên Hạc Môn Đệ Tử",
mobIsHuman:true,
mobPool:[
{
name:"Tiên Hạc Môn Đệ Tử",
templateId:"wind_falcon",
isHuman:true,
skinKey:"bach_ngung_bang",
color:"#85c1e9"
},
{
name:"Linh Duyên Trai Đệ Tử",
templateId:"wind_falcon",
isHuman:true,
skinKey:"thuong_tam_tu",
color:"#7ef7f0"
}
],
eliteName:"Thập Đại Cổ Phái Chấp Sự",
targetKills:14,
bossTemplateId:"ancient_rock_behemoth",
bossName:"Cổ Nguyệt Phương Chính",
bossRankBadge:"4 Chuyển Đỉnh Phong • Cổ Phái",
bossPowerScale:1.05,
bossIsHuman:true,
bossSkinKey:"phuong_cuu_ca",
bossKillerMove:"Kiếm Đạo Sát Chiêu: Phi Hạc Xuyên Vân Kiếm",
bossAttackGu:"Thiên Phong Kiếm Vũ Cổ Tứ Chuyển",
bossDefGu:"Hoàng Kim Chung Cổ Tứ Chuyển",
stageBosses:[
{
name:"Cổ Nguyệt Phương Chính",
rankBadge:"4 Chuyển Đỉnh Phong • Tiên Hạc Môn",
skinKey:"phuong_nguyen",
projectileColor:"#7ef7f0",
hpScale:0.68,
attackGuName:"Thiên Phong Kiếm Vũ Cổ Tứ Chuyển",
defGuName:"Bạch Ngọc Cổ Tứ Chuyển",
killerMoveName:"Tiên Hạc Môn Sát Chiêu: Phi Hạc Đoạt Mệnh Kiếm"
},
{
name:"Tôn Nguyên Hóa",
rankBadge:"4 Chuyển Đỉnh Phong • Linh Duyên Trai",
skinKey:"phuong_cuu_ca",
projectileColor:"#ffd700",
hpScale:0.68,
attackGuName:"Tinh Quang Cổ Tứ Chuyển",
defGuName:"Hoàng Kim Chung Cổ Tứ Chuyển",
killerMoveName:"Quang Đạo Sát Chiêu: Thiên Hà Lưu Tinh Bộc"
}
],
rewardStones:1200,
rewardMerit:210,
rewardHumanQi:32,
dropPreview:"Đãng Hồn Thạch Đan (48%), Cổ Phương Tàn Quyển (20%), Hoàng Kim Xá Lợi Cổ (5%)",
drops:[
{
itemId:"soul_crystal",
count:1,
chance:0.48
},
{
itemId:"remnant_recipe",
count:1,
chance:0.2
},
{
itemId:"yellow_gold_relic_gu",
count:1,
chance:0.05
}
],
description:"Chân núi Thiên Thê Sơn Trung Châu, nơi đệ tử Thập Đại Cổ Phái tranh đoạt tư cách leo núi truyền thừa, đối đầu hai thiên kiêu Cổ Nguyệt Phương Chính và Tôn Nguyên Hóa."
},
{
id:"stage_13",
order:13,
name:"Ải 5-1: Bắc Nguyên Thảo Nguyên — Hoàng Kim Bộ Tộc",
icon:"🌾",
regionName:"Bắc Nguyên",
reqRank:5,
prevStageId:"stage_12",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(95, 125, 45, 0.22)",
arenaBorderColor:"#b89758",
mobTemplateId:"thunder_wolf_king",
mobName:"Bắc Nguyên Lang Vương",
mobIsHuman:false,
mobPool:[
{
name:"Bắc Nguyên Lang Vương",
templateId:"thunder_wolf_king",
isHuman:false,
color:"#5aa9e6"
},
{
name:"Hoàng Kim Bộ Tộc Chiến Sĩ",
templateId:"iron_boar",
isHuman:true,
skinKey:"hac_lau_lan",
color:"#d4af37"
}
],
eliteName:"Lưu Gia Bộ Tộc Tộc Trưởng",
targetKills:14,
bossTemplateId:"desolate_thunder_dragon",
bossName:"Lưu Văn Võ",
bossRankBadge:"5 Chuyển • Bắc Nguyên",
bossPowerScale:1.05,
bossIsHuman:true,
bossSkinKey:"phuong_cuu_ca",
bossKillerMove:"Ngũ Chuyển Sát Chiêu: Tam Đầu Lục Tí Bá Quyền",
bossAttackGu:"Thái Cổ Giao Long Lực Cổ Ngũ Chuyển",
bossDefGu:"Hoàng Kim Chung Cổ Ngũ Chuyển",
stageBosses:[
{
name:"Lưu Văn Võ",
rankBadge:"5 Chuyển • Lưu Gia Thiếu Chủ",
skinKey:"phuong_cuu_ca",
projectileColor:"#ffd700",
hpScale:0.68,
attackGuName:"Thái Cổ Giao Long Lực Cổ Ngũ Chuyển",
defGuName:"Hoàng Kim Chung Cổ Ngũ Chuyển",
killerMoveName:"Ngũ Chuyển Sát Chiêu: Tam Đầu Lục Tí Trấn Thiên"
},
{
name:"Mặc Sư Cuồng",
rankBadge:"5 Chuyển • Cuồng Khí Mãnh Tướng",
skinKey:"hac_lau_lan",
projectileColor:"#6ce6b8",
hpScale:0.68,
attackGuName:"Toàn Phong Cổ Ngũ Chuyển",
defGuName:"Bàn Sơn Lực Cổ Ngũ Chuyển",
killerMoveName:"Ngũ Chuyển Sát Chiêu: Cuồng Khí Phá Quân Trảm"
}
],
rewardStones:3200,
rewardMerit:420,
rewardHumanQi:45,
dropPreview:"Tử Tinh Xá Lợi Cổ (5%), Đãng Hồn Thạch Đan (50%)",
drops:[
{
itemId:"purple_crystal_relic_gu",
count:1,
chance:0.05
},
{
itemId:"soul_crystal",
count:1,
chance:0.5
}
],
description:"Thảo nguyên Bắc Nguyên rộng lớn, đối đầu đại quân Hoàng Kim Bộ Tộc và hai vị mãnh tướng Lưu Văn Võ cùng Mặc Sư Cuồng."
},
{
id:"stage_14",
order:14,
name:"Ải 5-2: Vương Đình Tranh Bá — Đại Chiến Hắc Lâu Lan",
icon:"🔥",
regionName:"Bắc Nguyên",
reqRank:5,
prevStageId:"stage_13",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(165, 35, 35, 0.24)",
arenaBorderColor:"#ff4d4d",
mobTemplateId:"iron_boar",
mobName:"Hắc Gia Đao Thuẫn Vệ",
mobIsHuman:true,
mobPool:[
{
name:"Hắc Gia Đao Thuẫn Vệ",
templateId:"iron_boar",
isHuman:true,
skinKey:"hac_lau_lan",
color:"#e07a45"
},
{
name:"Hắc Gia Lực Đạo Tướng",
templateId:"white_tiger",
isHuman:true,
skinKey:"phuong_nguyen",
color:"#d4af37"
}
],
eliteName:"Hắc Gia Quân Đại Thống Lĩnh",
targetKills:15,
bossTemplateId:"desolate_thunder_dragon",
bossName:"Hắc Lâu Lan",
bossRankBadge:"5 Chuyển Đỉnh Phong • Thập Tuyệt Thể",
bossPowerScale:1.14,
bossIsHuman:true,
bossSkinKey:"hac_lau_lan",
bossKillerMove:"Ngũ Chuyển Sát Chiêu: Đại Lực Chân Vũ Bá Hoàng Quyền",
bossAttackGu:"Thái Cổ Giao Long Lực Cổ Ngũ Chuyển",
bossDefGu:"Hoàng Kim Chung Cổ Ngũ Chuyển",
rewardStones:4200,
rewardMerit:540,
rewardHumanQi:56,
dropPreview:"Tử Tinh Xá Lợi Cổ (5%), Tiên Nguyên Thạch (12%), Đãng Hồn Thạch Đan (55%)",
drops:[
{
itemId:"purple_crystal_relic_gu",
count:1,
chance:0.05
},
{
itemId:"immortal_stone",
count:2,
chance:0.12
},
{
itemId:"soul_crystal",
count:1,
chance:0.55
}
],
description:"Trận quyết chiến giành ngôi vị Vương Đình Chi Chủ Bắc Nguyên với Hắc Lâu Lan mang Đại Lực Chân Vũ Thể!"
}
];
})(window);
