(function (global) {
"use strict";
global.VanCoStageCatalog.push(
{
id:"stage_15",
order:15,
name:"Ải 5-3: Bát Thập Bát Giác Chân Dương Lâu",
icon:"🏯",
regionName:"Bắc Nguyên (Vương Đình Phúc Địa)",
reqRank:5,
prevStageId:"stage_14",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(215, 165, 35, 0.25)",
arenaBorderColor:"#ffd700",
mobTemplateId:"soul_beast",
mobName:"Thiên Ngoại Thiên Ma",
mobIsHuman:false,
mobPool:[
{
name:"Thiên Ngoại Thiên Ma",
templateId:"soul_beast",
isHuman:false,
color:"#b75cff"
},
{
name:"Chân Dương Hộ Lâu Thú",
templateId:"ancient_rock_behemoth",
isHuman:false,
color:"#ffd700"
}
],
eliteName:"Chân Dương Kim Giáp Lâu Vệ",
targetKills:15,
bossTemplateId:"desolate_thunder_dragon",
bossName:"Tàn Ý Cự Dương",
bossRankBadge:"5 Chuyển Cực Hạn • Chân Dương Lâu",
bossPowerScale:1.18,
bossIsHuman:true,
bossSkinKey:"hong_lien",
bossKillerMove:"Vận Đạo Sát Chiêu: Hoàng Kim Khí Vận Trấn Thiên Địa",
bossAttackGu:"Huyết Hà Đại Trận Cổ Ngũ Chuyển",
bossDefGu:"Hoàng Kim Chung Cổ Ngũ Chuyển",
rewardStones:5400,
rewardMerit:680,
rewardHumanQi:70,
dropPreview:"Tử Tinh Xá Lợi Cổ (5%), Tiên Nguyên Thạch (25%), Đãng Hồn Thạch Đan (65%)",
drops:[
{
itemId:"purple_crystal_relic_gu",
count:1,
chance:0.05
},
{
itemId:"immortal_stone",
count:2,
chance:0.25
},
{
itemId:"soul_crystal",
count:1,
chance:0.65
}
],
description:"Đánh tan Tàn Ý Cự Dương trấn giữ Bát Thập Bát Giác Chân Dương Lâu trong Vương Đình Phúc Địa để tích lũy đủ 240 Nhân Khí Phá Khiếu Thăng Tiên!"
},
{
id:"stage_16",
order:16,
name:"Ải 6-1: Hồ Tiên Phúc Địa — Bảo Vệ Đãng Hồn Sơn",
icon:"🦊",
regionName:"Trung Châu (Lục Chuyển Tiên Cảnh)",
reqRank:6,
prevStageId:"stage_15",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(195, 90, 165, 0.22)",
arenaBorderColor:"#c278ff",
mobTemplateId:"wind_falcon",
mobName:"Cửu Cung Phi Hạc",
mobIsHuman:false,
mobPool:[
{
name:"Cửu Cung Phi Hạc",
templateId:"wind_falcon",
isHuman:false,
color:"#dce8f2"
},
{
name:"Tiên Hạc Môn Cổ Tiên",
templateId:"wind_falcon",
isHuman:true,
skinKey:"thuong_tam_tu",
color:"#7ef7c4"
}
],
eliteName:"Tiên Hạc Môn Thái Thượng Lão",
targetKills:15,
bossTemplateId:"desolate_thunder_dragon",
bossName:"Hạc Phong Dương",
bossRankBadge:"6 Chuyển • Tiên Hạc Môn",
bossPowerScale:1.0,
bossIsHuman:true,
bossSkinKey:"thuong_tam_tu",
bossKillerMove:"Lục Chuyển Tiên Đạo Sát Chiêu: Cửu Cung Tiên Hạc Đại Trận",
bossAttackGu:"Thiên Phong Kiếm Vũ Cổ Lục Chuyển",
bossDefGu:"Hoàng Kim Chung Cổ Lục Chuyển",
rewardStones:14000,
rewardMerit:1600,
rewardHumanQi:120,
dropPreview:"Tiên Nguyên Thạch (45%), Đãng Hồn Thạch Đan (65%)",
drops:[
{
itemId:"immortal_stone",
count:4,
chance:0.45
},
{
itemId:"soul_crystal",
count:1,
chance:0.65
}
],
description:"[Lục Chuyển Tiên Cảnh] Tiên Hạc Môn điều động đàn Cửu Cung Phi Hạc cùng Hạc Phong Dương tấn công Hồ Tiên Phúc Địa!"
},
{
id:"stage_17",
order:17,
name:"Ải 6-2: Lang Gia Phúc Địa — Bảo Vệ Vân Các",
icon:"☁️",
regionName:"Bắc Nguyên (Lục Chuyển Tiên Cảnh)",
reqRank:6,
prevStageId:"stage_16",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(115, 195, 225, 0.22)",
arenaBorderColor:"#7ef7f0",
mobTemplateId:"wind_falcon",
mobName:"Vân Cầm Hoang Thú",
mobIsHuman:false,
mobPool:[
{
name:"Vân Cầm Hoang Thú",
templateId:"wind_falcon",
isHuman:false,
color:"#7ef7f0"
},
{
name:"Ảnh Tông Xâm Lược Tiên",
templateId:"soul_beast",
isHuman:true,
skinKey:"u_hon",
color:"#8f6ee6"
}
],
eliteName:"Tuyết Hồ Sơn Ma Tiên",
targetKills:16,
bossTemplateId:"desolate_thunder_dragon",
bossName:"Tuyết Tùng Tử",
bossRankBadge:"6 Chuyển • Tuyết Đạo Cổ Tiên",
bossPowerScale:1.05,
bossIsHuman:true,
bossSkinKey:"hac_lau_lan",
bossKillerMove:"Lục Chuyển Tiên Đạo Sát Chiêu: Hàn Tùng Băng Tuyết Bạo",
bossAttackGu:"Băng Tinh Tuyết Hoa Cổ Lục Chuyển",
bossDefGu:"Hoàng Kim Chung Cổ Lục Chuyển",
rewardStones:18000,
rewardMerit:2000,
rewardHumanQi:145,
dropPreview:"Tiên Nguyên Thạch (60%), Cổ Phương Tàn Quyển (30%)",
drops:[
{
itemId:"immortal_stone",
count:5,
chance:0.6
},
{
itemId:"remnant_recipe",
count:1,
chance:0.3
},
{
itemId:"soul_crystal",
count:1,
chance:0.65
}
],
description:"[Lục Chuyển Tiên Cảnh] Ma Đạo Cổ Tiên Tuyết Tùng Tử dẫn thế lực Bắc Nguyên đột kích Lang Gia Phúc Địa cướp đoạt Luyện Đạo tài nguyên!"
},
{
id:"stage_18",
order:18,
name:"Ải 6-3: Thanh Thành Sơn — Đấu Trí Đông Phương",
icon:"❄️",
regionName:"Bắc Nguyên (Lục Chuyển Tiên Cảnh)",
reqRank:6,
prevStageId:"stage_17",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(95, 185, 245, 0.25)",
arenaBorderColor:"#85c1e9",
mobTemplateId:"thunder_wolf_king",
mobName:"Thanh Thành Hoang Lang",
mobIsHuman:false,
mobPool:[
{
name:"Thanh Thành Hoang Lang",
templateId:"thunder_wolf_king",
isHuman:false,
color:"#85c1e9"
},
{
name:"Đông Phương Tộc Cổ Tiên",
templateId:"frost_python_lord",
isHuman:true,
skinKey:"tinh_tu",
color:"#4ce6ff"
}
],
eliteName:"Đông Phương Tinh Tượng Sứ",
targetKills:16,
bossTemplateId:"desolate_thunder_dragon",
bossName:"Đông Phương Trường Phàm",
bossRankBadge:"6 Chuyển Đỉnh Phong • Trí Đạo",
bossPowerScale:1.12,
bossIsHuman:true,
bossSkinKey:"bach_ngung_bang",
bossKillerMove:"Lục Chuyển Trí Đạo Sát Chiêu: Vạn Tinh Đom Đóm Đại Trận",
bossAttackGu:"Tinh Quang Cổ Lục Chuyển",
bossDefGu:"Hoàng Kim Chung Cổ Lục Chuyển",
rewardStones:22500,
rewardMerit:2450,
rewardHumanQi:175,
dropPreview:"Tiên Nguyên Thạch (75%), Đãng Hồn Thạch Đan (75%)",
drops:[
{
itemId:"immortal_stone",
count:6,
chance:0.75
},
{
itemId:"soul_crystal",
count:2,
chance:0.75
}
],
description:"[Lục Chuyển Đỉnh Phong] Đông Phương Trường Phàm đoạt xá trùng sinh ở tu vi Lục Chuyển, bày Tinh Tượng Đại Trận tại Thanh Thành Sơn!"
},
{
id:"stage_19",
order:19,
name:"Ải 7-1: Nghĩa Thiên Sơn — Thập Tuyệt Tiên Cương",
icon:"⚔️",
regionName:"Nam Cương (Thất Chuyển Tiên Cảnh)",
reqRank:7,
prevStageId:"stage_18",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(165, 25, 45, 0.28)",
arenaBorderColor:"#ff3b30",
mobTemplateId:"soul_beast",
mobName:"Ảnh Tông Tiên Cương",
mobIsHuman:true,
mobPool:[
{
name:"Ảnh Tông Tiên Cương",
templateId:"soul_beast",
isHuman:true,
skinKey:"u_hon",
color:"#b75cff"
},
{
name:"Giám Thiên Tháp Hộ Vệ",
templateId:"ancient_rock_behemoth",
isHuman:true,
skinKey:"phuong_cuu_ca",
color:"#ffd700"
}
],
eliteName:"Thập Tuyệt Tiên Cương Tướng",
targetKills:16,
bossTemplateId:"desolate_thunder_dragon",
bossName:"Tần Bách Thắng",
bossRankBadge:"7 Chuyển Đỉnh Phong • Ảnh Tông",
bossPowerScale:1.12,
bossIsHuman:true,
bossSkinKey:"u_hon",
bossKillerMove:"Thất Chuyển Tiên Đạo Sát Chiêu: Ngũ Chỉ Quyền Tâm Kiếm",
bossAttackGu:"Nhiếp Hồn Âm Cổ Thất Chuyển",
bossDefGu:"Hoàng Kim Chung Cổ Thất Chuyển",
stageBosses:[
{
name:"Tần Bách Thắng",
rankBadge:"7 Chuyển Đỉnh Phong • Kim Hồn Đạo",
skinKey:"hac_lau_lan",
projectileColor:"#ffd700",
hpScale:0.7,
attackGuName:"Kiếm Mi Tiên Cổ Thất Chuyển",
defGuName:"Hoàng Kim Chung Cổ Thất Chuyển",
killerMoveName:"Thất Chuyển Sát Chiêu: Ngũ Chỉ Quyền Tâm Kiếm"
},
{
name:"Ảnh Vô Tà",
rankBadge:"7 Chuyển • Phân Hồn U Hồn",
skinKey:"u_hon",
projectileColor:"#c56cf0",
hpScale:0.65,
attackGuName:"Thực Hồn Tiên Cổ Thất Chuyển",
defGuName:"Ám Độ Tiên Cổ Thất Chuyển",
killerMoveName:"Thất Chuyển Sát Chiêu: Dẫn Hồn Nhập Mộng"
}
],
rewardStones:52000,
rewardMerit:5200,
rewardHumanQi:320,
dropPreview:"Tiên Nguyên Thạch (x12), Mở khóa cơ duyên Chí Tôn Tiên Thai Cổ",
drops:[
{
itemId:"immortal_stone",
count:12,
chance:0.85
},
{
itemId:"soul_crystal",
count:2,
chance:0.8
}
],
description:"[Thất Chuyển Tiên Cảnh] Trận đại chiến Nghĩa Thiên Sơn! Hai vị đại cao thủ Ảnh Tông là Tần Bách Thắng và Ảnh Vô Tà trực tiếp hộ pháp cho Thập Tuyệt Tiên Cương Đại Trận!"
},
{
id:"stage_20",
order:20,
name:"Ải 7-2: Hắc Phàm Động Thiên — Huyết Chiến Thất Chuyển",
icon:"⏳",
regionName:"Bắc Nguyên (Thất Chuyển Tiên Cảnh)",
reqRank:7,
prevStageId:"stage_19",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(35, 125, 95, 0.24)",
arenaBorderColor:"#5cc995",
mobTemplateId:"desolate_thunder_dragon",
mobName:"Hắc Phàm Niên Thú",
mobIsHuman:false,
mobPool:[
{
name:"Hắc Phàm Niên Thú",
templateId:"desolate_thunder_dragon",
isHuman:false,
color:"#5cc995"
},
{
name:"Hắc Phàm Tộc Cổ Tiên",
templateId:"frost_python_lord",
isHuman:true,
skinKey:"phuong_nguyen",
color:"#f2d16b"
}
],
eliteName:"Thượng Cổ Niên Thú Vương",
targetKills:17,
bossTemplateId:"desolate_thunder_dragon",
bossName:"Bá Tiên Sở Độ",
bossRankBadge:"7 Chuyển Đỉnh Phong • Bá Tiên",
bossPowerScale:1.12,
bossIsHuman:true,
bossSkinKey:"hac_lau_lan",
bossKillerMove:"Thất Chuyển Tiên Đạo Sát Chiêu: Nội Cảnh Phá Không Thần Quyền",
bossAttackGu:"Vạn Ngã Tiên Cổ Thất Chuyển",
bossDefGu:"Hoàng Kim Chung Cổ Thất Chuyển",
rewardStones:65000,
rewardMerit:6400,
rewardHumanQi:380,
dropPreview:"Tiên Nguyên Thạch (x14), Đãng Hồn Thạch Đan (x2)",
drops:[
{
itemId:"immortal_stone",
count:14,
chance:0.9
},
{
itemId:"soul_crystal",
count:2,
chance:0.85
}
],
description:"[Thất Chuyển Tiên Cảnh] Tiến vào Hắc Phàm Động Thiên kế thừa Thời Gian Đạo chân truyền và giao chiến cùng Bá Tiên Sở Độ!"
},
{
id:"stage_21",
order:21,
name:"Ải 7-3: Nghịch Lưu Hà — Cấm Cổ Đấm Đá Tay Không",
icon:"🌊",
regionName:"Bắc Nguyên (Thất Chuyển Đỉnh Phong)",
reqRank:7,
prevStageId:"stage_20",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(45, 165, 195, 0.28)",
arenaBorderColor:"#4ce6ff",
mobTemplateId:"desolate_thunder_dragon",
mobName:"Nghịch Lưu Thủy Giao",
mobIsHuman:false,
mobPool:[
{
name:"Nghịch Lưu Thủy Giao",
templateId:"desolate_thunder_dragon",
isHuman:false,
color:"#4ce6ff"
},
{
name:"Trường Sinh Thiên Tiên Sứ",
templateId:"wind_falcon",
isHuman:true,
skinKey:"phuong_cuu_ca",
color:"#ffd700"
}
],
eliteName:"Thái Cổ Nghịch Lưu Long",
targetKills:18,
bossTemplateId:"desolate_thunder_dragon",
bossName:"Phượng Cửu Ca",
bossRankBadge:"7 Chuyển Đỉnh Phong • Trung Châu",
bossPowerScale:1.18,
bossIsHuman:true,
bossSkinKey:"phuong_cuu_ca",
bossKillerMove:"🦵 Cú Đá Xoay Phá Lãng (Cận Chiến Tay Không)",
bossAttackGu:"👊 Quyền Cước Nghịch Lưu (Cấm Dùng Cổ)",
bossDefGu:"Thể Phách Cổ Tiên (Không Cổ Phòng Ngự)",
rewardStones:80000,
rewardMerit:7800,
rewardHumanQi:450,
dropPreview:"Tiên Nguyên Thạch (x17), Đãng Hồn Thạch Đan (x3)",
drops:[
{
itemId:"immortal_stone",
count:17,
chance:0.95
},
{
itemId:"soul_crystal",
count:3,
chance:0.9
}
],
description:"[Thất Chuyển Đỉnh Phong] Nghịch Lưu Hà phong ấn TOÀN BỘ Cổ Trùng, Sát Chiêu và Tiên Cổ Ốc! Cả ngươi lẫn Phượng Cửu Ca chỉ có thể đánh nhau bằng đấm đá tay không giữa dòng sông cuộn trào!"
},
{
id:"stage_22",
order:22,
name:"Ải 8-1: Quang Âm Trường Hà — Thạch Liên Đảo",
icon:"⏳",
regionName:"Quang Âm Trường Hà (Bát Chuyển)",
reqRank:8,
prevStageId:"stage_21",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(240, 195, 65, 0.26)",
arenaBorderColor:"#f2d16b",
mobTemplateId:"desolate_thunder_dragon",
mobName:"Thái Cổ Niên Thú",
mobIsHuman:false,
mobPool:[
{
name:"Thái Cổ Niên Thú",
templateId:"desolate_thunder_dragon",
isHuman:false,
color:"#f2d16b"
},
{
name:"Thiên Đình Trụ Đạo Cổ Tiên",
templateId:"frost_python_lord",
isHuman:true,
skinKey:"tinh_tu",
color:"#7ef7f0"
}
],
eliteName:"Thiên Đình Trụ Đạo Thống Lĩnh",
targetKills:18,
bossTemplateId:"desolate_thunder_dragon",
bossName:"Tử Vi Tiên Tử",
bossRankBadge:"8 Chuyển • Thiên Đình",
bossPowerScale:1.05,
bossIsHuman:true,
bossSkinKey:"tinh_tu",
bossKillerMove:"Bát Chuyển Tiên Đạo Sát Chiêu: Tinh Tượng Kỳ Cục",
bossAttackGu:"Trí Tuệ Cổ Bát Chuyển",
bossDefGu:"Hoàng Kim Chung Cổ Bát Chuyển",
stageBosses:[
{
name:"Tử Vi Tiên Tử",
rankBadge:"8 Chuyển • Thiên Đình Trí Đạo",
skinKey:"tinh_tu",
projectileColor:"#c56cf0",
hpScale:0.68,
attackGuName:"Trí Tuệ Cổ Bát Chuyển",
defGuName:"Tinh Tượng Hộ Thân Trận",
killerMoveName:"Bát Chuyển Sát Chiêu: Tinh Tượng Kỳ Cục • Tử Vi Trấn Phách"
},
{
name:"Hạ Tra",
rankBadge:"8 Chuyển • Nam Cương Trụ Đạo",
skinKey:"thuong_tam_tu",
projectileColor:"#f2d16b",
hpScale:0.68,
attackGuName:"Quang Âm Phi Nhận Tiên Cổ Bát Chuyển",
defGuName:"Tự Thủy Lưu Niên Hộ Ấn",
killerMoveName:"Bát Chuyển Sát Chiêu: Xuân Hạ Thu Đông • Quang Âm Luân"
}
],
rewardStones:180000,
rewardMerit:16000,
rewardHumanQi:780,
dropPreview:"Tiên Nguyên Thạch (x28), Mở khóa Chân Truyền Hồng Liên Ma Tôn",
drops:[
{
itemId:"immortal_stone",
count:28,
chance:1.0
},
{
itemId:"soul_crystal",
count:3,
chance:0.9
}
],
description:"[Bát Chuyển Tiên Cảnh] Phá vòng vây Thái Cổ Niên Thú giữa Quang Âm Trường Hà và đánh bại hai vị Bát Chuyển Tử Vi Tiên Tử cùng Hạ Tra!"
},
{
id:"stage_23",
order:23,
name:"Ải 8-2: Đông Hải Long Cung — Quần Tiên Tranh Đoạt",
icon:"🐉",
regionName:"Đông Hải (Bát Chuyển Tiên Cảnh)",
reqRank:8,
prevStageId:"stage_22",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(35, 110, 195, 0.26)",
arenaBorderColor:"#3b8beb",
mobTemplateId:"desolate_thunder_dragon",
mobName:"Đông Hải Thái Cổ Giao",
mobIsHuman:false,
mobPool:[
{
name:"Đông Hải Thái Cổ Giao",
templateId:"desolate_thunder_dragon",
isHuman:false,
color:"#3b8beb"
},
{
name:"Đông Hải Bát Chuyển Tán Tiên",
templateId:"frost_python_lord",
isHuman:true,
skinKey:"bach_ngung_bang",
color:"#7ef7f0"
}
],
eliteName:"Long Cung Hộ Điện Long Tướng",
targetKills:19,
bossTemplateId:"desolate_thunder_dragon",
bossName:"Tuyết Hồ Lão Tổ",
bossRankBadge:"8 Chuyển Đỉnh Phong",
bossPowerScale:1.12,
bossIsHuman:true,
bossSkinKey:"bach_ngung_bang",
bossKillerMove:"Bát Chuyển Tiên Đạo Sát Chiêu: Vạn Tuyết Băng Thiên",
bossAttackGu:"Băng Hồn Tiên Cổ Bát Chuyển",
bossDefGu:"Hoàng Kim Chung Cổ Bát Chuyển",
stageBosses:[
{
name:"Tuyết Hồ Lão Tổ",
rankBadge:"8 Chuyển Đỉnh Phong • Băng Đạo",
skinKey:"bach_ngung_bang",
projectileColor:"#74eaff",
hpScale:0.7,
attackGuName:"Băng Hồn Tiên Cổ Bát Chuyển",
defGuName:"Vạn Niên Huyền Băng Giáp",
killerMoveName:"Bát Chuyển Sát Chiêu: Vạn Tuyết Băng Thiên Phá"
},
{
name:"Kiếm Hồn Bạc Thanh",
rankBadge:"8 Chuyển Á Tiên Tôn • Kiếm Đạo",
skinKey:"phuong_cuu_ca",
projectileColor:"#ffffff",
hpScale:0.7,
attackGuName:"Phi Kiếm Tiên Cổ Bát Chuyển",
defGuName:"Kiếm Khí Hộ Thể Ấn",
killerMoveName:"Á Tiên Tôn Tuyệt Kỹ: Ngũ Chỉ Quyền Tâm Kiếm"
}
],
rewardStones:225000,
rewardMerit:20000,
rewardHumanQi:920,
dropPreview:"Tiên Nguyên Thạch (x34), Đãng Hồn Thạch Đan (x4)",
drops:[
{
itemId:"immortal_stone",
count:34,
chance:1.0
},
{
itemId:"soul_crystal",
count:4,
chance:1.0
}
],
description:"[Bát Chuyển Đỉnh Phong] Đại chiến Đông Hải Long Cung tranh đoạt Tiên Cổ Ốc Bát Chuyển với Tuyết Hồ Lão Tổ và Kiếm Hồn Bạc Thanh!"
},
{
id:"stage_24",
order:24,
name:"Ải 8-3: Thiên Đình Trung Châu — Túc Mệnh Đại Chiến",
icon:"⚡",
regionName:"Trung Châu Thiên Đình (Bát Chuyển)",
reqRank:8,
prevStageId:"stage_23",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(215, 165, 35, 0.26)",
arenaBorderColor:"#ffd700",
mobTemplateId:"desolate_thunder_dragon",
mobName:"Thiên Đình Cổ Tiên",
mobIsHuman:true,
mobPool:[
{
name:"Thiên Đình Cổ Tiên",
templateId:"desolate_thunder_dragon",
isHuman:true,
skinKey:"tinh_tu",
color:"#ffd700"
},
{
name:"Giám Thiên Tháp Kim Giáp Vệ",
templateId:"ancient_rock_behemoth",
isHuman:true,
skinKey:"phuong_cuu_ca",
color:"#ffeaa7"
}
],
eliteName:"Thiên Đình Bát Chuyển Lão Tổ",
targetKills:20,
bossTemplateId:"desolate_thunder_dragon",
bossName:"Long Công",
isPseudoVenerableBoss:true,
bossRankBadge:"8 Chuyển • Á Tiên Tôn",
bossPowerScale:1.18,
bossIsHuman:true,
bossSkinKey:"hong_lien",
bossKillerMove:"Á Tiên Tôn Tuyệt Kỹ: Nhất Khí Tam Thanh • Long Ngự Thượng Tân",
bossAttackGu:"Thái Cổ Giao Long Lực Cổ Bát Chuyển",
bossDefGu:"Hoàng Kim Chung Cổ Bát Chuyển",
rewardStones:280000,
rewardMerit:25000,
rewardHumanQi:1100,
dropPreview:"Tiên Nguyên Thạch (x42), Phá Hủy Túc Mệnh Cổ — Mở Đường Vào Phong Ma Quật!",
drops:[
{
itemId:"immortal_stone",
count:42,
chance:1.0
},
{
itemId:"soul_crystal",
count:5,
chance:1.0
}
],
description:"[Bát Chuyển Á Tiên Tôn] Ngũ Vực Cổ Tiên hội tụ đánh thẳng vào Bạch Ngọc Kinh Thiên Đình! Đánh bại Long Công và nghiền nát Túc Mệnh Cổ!"
},
{
id:"stage_25",
order:25,
name:"Ải 9-1: Tầng Chín Phong Ma Quật — Tinh Tú & Cự Dương",
icon:"👑",
regionName:"Tầng Chín Phong Ma Quật (Cửu Chuyển)",
reqRank:9,
minEntryRank:8,
prevStageId:"stage_24",
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(155, 35, 225, 0.28)",
arenaBorderColor:"#00e5ff",
mobTemplateId:"desolate_thunder_dragon",
mobName:"Thái Cổ Truyền Kỳ Hoang Thú",
mobIsHuman:false,
mobPool:[
{
name:"Thái Cổ Truyền Kỳ Hoang Thú",
templateId:"desolate_thunder_dragon",
isHuman:false,
color:"#b75cff"
},
{
name:"Phong Ma Quật Thủ Trận Tiên",
templateId:"soul_beast",
isHuman:true,
skinKey:"tinh_tu",
color:"#00e5ff"
}
],
eliteName:"Hỗn Độn Đạo Thú Thái Cổ",
targetKills:20,
bossTemplateId:"desolate_thunder_dragon",
bossName:"Tinh Tú & Cự Dương Tôn Giả",
bossRankBadge:"Cửu Chuyển Tôn Giả",
bossIsHuman:true,
bossSkinKey:"tinh_tu",
bossKillerMove:"Cửu Chuyển Sát Chiêu: Tinh Tượng Vô Cực • Chúng Sinh Thiên Địa",
bossAttackGu:"Trí Tuệ Cổ Cửu Chuyển",
bossDefGu:"Cửu Chuyển Sát Chiêu: Tâm Cảnh Chúng Sinh",
venerableBosses:[
{
name:"Tinh Tú Tiên Tôn",
rankBadge:"9 Chuyển • Trí Đạo Tôn Giả",
skinKey:"tinh_tu",
projectileColor:"#4ce6ff",
defGuName:"Cửu Chuyển Sát Chiêu: Tâm Cảnh Chúng Sinh Thiên Địa Lung",
moveGuName:"Tinh Tiêu Không Gian Dịch Chuyển Cửu Chuyển",
guLoadout:[
"Trí Tuệ Cổ Cửu Chuyển",
"Tinh Mâu Tiên Cổ Cửu Chuyển",
"Thiên Cơ Tiên Cổ Cửu Chuyển",
"Tinh Tú Kỳ Bàn Cổ Cửu Chuyển",
"Huyền Quang Tinh Trận Cổ Cửu Chuyển",
"Tâm Cảnh Mộng Đạo Tiên Cổ Cửu Chuyển"
],
killerMoveList:[
"Cửu Chuyển Sát Chiêu: Phồn Tinh Toán Tẫn Vạn Vật Trận",
"Cửu Chuyển Sát Chiêu: Thất Sát Hồng Quang • Tinh Hà Khuynh Phúc",
"Cửu Chuyển Sát Chiêu: Thiên Đình Tinh Tượng Vô Cực Kiếp",
"Cửu Chuyển Sát Chiêu: Tam Đạo Thần Niệm Vô Bờ Bến",
"Cửu Chuyển Sát Chiêu: Tinh Vân Ma Bàn Nghiền Nát Càn Khôn"
]
},
{
name:"Cự Dương Tiên Tôn",
rankBadge:"9 Chuyển • Vận Đạo Tôn Giả",
skinKey:"hong_lien",
projectileColor:"#ffd700",
defGuName:"Cửu Chuyển Sát Chiêu: Hoàng Kim Khí Vận Bất Bại Kim Thân",
moveGuName:"Kim Quang Hồng Vận Độn Pháp Cửu Chuyển",
guLoadout:[
"Kiếp Vận Đàn Cửu Chuyển",
"Huyết Bản Mệnh Tiên Cổ Cửu Chuyển",
"Thiên Địa Vận Tiên Cổ Cửu Chuyển",
"Càn Khôn Tinh Hải Cổ Cửu Chuyển",
"Chân Dương Lâu Chủ Ấn Cửu Chuyển",
"Chúng Sinh Vận Tiên Cổ Cửu Chuyển"
],
killerMoveList:[
"Cửu Chuyển Sát Chiêu: Chúng Sinh Thiên Địa Ngã Cư Trung",
"Cửu Chuyển Sát Chiêu: Vạn Lưu Huyết Hà • Kim Quang Trảm Tiên",
"Cửu Chuyển Sát Chiêu: Khí Vận Phản Phệ Vô Thượng Kiếp",
"Cửu Chuyển Sát Chiêu: Hoàng Kim Lưu Quang Khí Vận Trảm",
"Cửu Chuyển Sát Chiêu: Huyết Hải Vô Biên • Vạn Kiếp Bất Phục"
]
}
],
rewardStones:680000,
rewardMerit:55000,
rewardHumanQi:2200,
dropPreview:"Tiên Nguyên Thạch (x85), Thành Tựu Luyện Thiên Ma Tôn Độc Bá Vạn Cổ!",
drops:[
{
itemId:"immortal_stone",
count:85,
chance:1.0
},
{
itemId:"soul_crystal",
count:12,
chance:1.0
}
],
description:"[Cửu Chuyển Tôn Giả Chiến — Cực Hiểm] Tinh Tú Tiên Tôn và Cự Dương Tiên Tôn đích thân liên thủ với huyết mạch & uy năng Cửu Chuyển cực đại! Lưu ý Uy Áp Cửu Chuyển: Bát Chuyển đánh Cửu Chuyển bị giảm 99% sát thương, Á Tiên Tôn bị giảm 95% sát thương!"
},
{
id:"special_spirit_spring",
order:101,
isSpecialResourceStage:true,
noBoss:true,
resourceFocus:"💎 Nguyên Thạch & Khoáng Thạch",
name:"⭐ Bí Cảnh: Mỏ Nguyên Tuyền Cổ Mạch",
icon:"💎",
regionName:"Bí Cảnh Tài Nguyên (1 Chuyển+)",
reqRank:1,
prevStageId:null,
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(35, 165, 110, 0.14)",
arenaBorderColor:"#4cd964",
mobTemplateId:"stone_golem",
mobName:"Thạch Linh Thủ Mỏ",
mobIsHuman:false,
mobPool:[
{
name:"Thạch Linh Thủ Mỏ",
templateId:"stone_golem",
isHuman:false,
color:"#4cd964"
},
{
name:"Thiết Bì Dã Trư",
templateId:"iron_boar",
isHuman:false,
color:"#6e655f"
}
],
eliteName:"Huyền Thạch Thủ Mỏ Vương",
targetKills:0,
bossTemplateId:null,
bossName:"Không có Boss (Farm Tự Do)",
bossIsHuman:false,
mobMeritReward:0,
mobHumanQiReward:0,
mobHumanQiChance:0,
mobDrops:[
{
itemId:"primeval_stone",
chance:0.35,
min:1,
max:2
},
{
itemId:"bronze_ore",
chance:0.12,
min:1,
max:1
},
{
itemId:"spirit_herb",
chance:0.1,
min:1,
max:1
},
{
itemId:"ration_meat",
chance:0.12,
min:1,
max:1
}
],
dropPreview:"Quái rơi 1–2💎 Nguyên Thạch (35%), Thanh Đồng Khoáng (12%), Thanh Linh Thảo (10%) + 10 Mỏ (hồi 75s)",
description:"[Farm Tự Do — Không Có Boss] Mạch Nguyên Tuyền khai thác chậm và ổn định — thích hợp tích góp dần Nguyên Thạch nuôi Cổ."
},
{
id:"special_herb_valley",
order:102,
isSpecialResourceStage:true,
noBoss:true,
resourceFocus:"🌸 Cổ Tài Nuôi Cổ & Hợp Luyện",
name:"⭐ Bí Cảnh: Dược Cốc Ngũ Vực — Vườn Cổ Tài",
icon:"🌿",
regionName:"Bí Cảnh Tài Nguyên (2 Chuyển+)",
reqRank:2,
prevStageId:null,
arenaCenterX:4000,
arenaCenterY:4000,
themeTint:"rgba(50, 145, 75, 0.16)",
arenaBorderColor:"#5cc995",
mobTemplateId:"wind_falcon",
mobName:"Dược Cốc Linh Điêu",
mobIsHuman:false,
mobPool:[
{
name:"Dược Cốc Linh Điêu",
templateId:"wind_falcon",
isHuman:false,
color:"#5cc995"
},
{
name:"Linh Dược Thanh Xà",
templateId:"frost_python_lord",
isHuman:false,
color:"#4cd964"
}
],
eliteName:"Thảo Mộc Linh Hầu",
targetKills:0,
bossTemplateId:null,
bossName:"Không có Boss (Farm Tự Do)",
bossIsHuman:false,
mobMeritReward:0,
mobHumanQiReward:0,
mobHumanQiChance:0,
mobDrops:[
{
itemId:"primeval_stone",
chance:0.3,
min:1,
max:3
},
{
itemId:"moon_orchid",
chance:0.14,
min:1,
max:1
},
{
itemId:"wind_essence_crystal",
chance:0.11,
min:1,
max:1
},
{
itemId:"red_iron_ore",
chance:0.11,
min:1,
max:1
},
{
itemId:"beast_blood_core",
chance:0.11,
min:1,
max:1
},
{
itemId:"jade_bone",
chance:0.07,
min:1,
max:1
}
],
dropPreview:"Nguyệt Lan Hoa (14%), Phong Tuyền / Xích Thiết / Tinh Huyết (11%), Bạch Ngọc Cốt Tủy (7%) + 10 Bụi Cổ Tài (hồi 75s)",
description:"[Farm Tự Do — Không Có Boss] Vườn thảo dược cổ tài giúp tìm thức ăn nuôi Cổ Trùng và phụ liệu hợp luyện."
}
);
})(window);
