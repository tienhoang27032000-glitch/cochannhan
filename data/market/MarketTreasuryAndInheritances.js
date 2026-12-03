(function (global) {
"use strict";
global.VanCoMarketCatalogs=global.VanCoMarketCatalogs||{};
global.VanCoMarketCatalogs.CLAN_TREASURY_ITEMS=[
{type:"item",id:"thach_khieu_gu",name:"Thạch Khiếu Cổ (-50% Áp Lực Thập Tuyệt)",icon:"🪨",meritCost:180,spawnChance:0.45,minStock:1,maxStock:1,desc:"Hóa thạch gia cố Khiếu Bích, xả ngay -50% áp lực Không Khiếu cho Thập Tuyệt Thể."},
{type:"item",id:"am_duong_chuyen_than_gu",name:"Âm Dương Chuyển Thân Cổ (Phong Ấn Thập Tuyệt)",icon:"☯️",meritCost:520,spawnChance:0.20,minStock:1,maxStock:1,desc:"Đổi âm dương nhục thân: Hạ Thập Tuyệt Thể xuống 90% Giáp Đẳng để ngừng hoàn toàn nguy cơ tự bạo (dùng lại để hồi 100%)."},
{type:"item",id:"remnant_recipe",name:"Cổ Phương Tàn Quyển",icon:"📜",meritCost:160,spawnChance:0.55,minStock:1,maxStock:2,desc:"Bí tịch lưu trữ trong Gia Tộc Các, dùng giải mã Cổ Phương Hợp Luyện mới."},
{type:"item",id:"blood_vitality_pill",name:"🩸 Bách Thú Huyết Khí Đan (+20 HP Thuần)",icon:"🩸",meritCost:950,spawnChance:0.50,minStock:1,maxStock:2,desc:"Đổi bằng Cống Hiến: Tăng vĩnh viễn +20 HP Thuần (nhân theo cảnh giới)."},
{type:"item",id:"tiger_strength_pill",name:"⚔️ Cự Lực Hổ Cốt Đan (+4 ST Thuần)",icon:"⚔️",meritCost:1150,spawnChance:0.48,minStock:1,maxStock:2,desc:"Đổi bằng Cống Hiến: Tăng vĩnh viễn +4 ST Thuần (ATK gốc)."},
{type:"item",id:"iron_body_pill",name:"🛡️ Huyền Thiết Kim Cang Đan (+3 DEF Thuần)",icon:"🛡️",meritCost:1050,spawnChance:0.48,minStock:1,maxStock:2,desc:"Đổi bằng Cống Hiến: Tăng vĩnh viễn +3 DEF Thuần (nhân theo cảnh giới)."},
{type:"gu",id:"tuu_trung_gu",guRank:1,name:"Tửu Trùng Nhất Chuyển",icon:"🍶",meritCost:360,spawnChance:0.25,minStock:1,maxStock:1,desc:"Phàm cổ tinh luyện chân nguyên và giảm tiêu hao Sát Chiêu."},
{type:"item",id:"bronze_relic_gu",name:"Thanh Đồng Xá Lợi Cổ",icon:"🟢",meritCost:480,spawnChance:0.16,minStock:1,maxStock:1,desc:"Đổi bằng điểm Cống Hiến: Tăng thẳng 1 tiểu cảnh giới Nhất Chuyển."},
{type:"gu",id:"kim_cham_gu",guRank:2,name:"Kim Châm Cổ Nhị Chuyển",icon:"🪡",meritCost:680,spawnChance:0.30,minStock:1,maxStock:1,desc:"Phàm cổ Kim Đạo đã ôn dưỡng lên Nhị Chuyển, bắn chùm kim châm nảy liên hoàn."},
{type:"item",id:"red_iron_relic_gu",name:"Xích Thiết Xá Lợi Cổ",icon:"🔴",meritCost:1250,spawnChance:0.12,minStock:1,maxStock:1,desc:"Đổi bằng điểm Cống Hiến: Tăng thẳng 1 tiểu cảnh giới Nhị Chuyển."},
{type:"gu",id:"nguyet_quang_gu",guRank:3,name:"Nguyệt Quang Cổ Tam Chuyển",icon:"🌙",meritCost:1550,spawnChance:0.24,minStock:1,maxStock:1,desc:"Nguyệt Quang Cổ đã được tộc lão ôn dưỡng lên Tam Chuyển."},
{type:"gu",id:"kiem_anh_gu",guRank:3,name:"Kiếm Ảnh Cổ Tam Chuyển",icon:"🗡️",meritCost:1750,spawnChance:0.20,minStock:1,maxStock:1,desc:"Linh cổ Kiếm Đạo Tam Chuyển (Có thể thăng tiếp lên Cửu Chuyển)."},
{type:"gu",id:"tinh_quang_gu",guRank:3,name:"Tinh Quang Cổ Tam Chuyển",icon:"🌟",meritCost:1850,spawnChance:0.20,minStock:1,maxStock:1,desc:"Linh cổ Quang Đạo Tam Chuyển (Có thể thăng tiếp lên Cửu Chuyển)."},
{type:"item",id:"white_silver_relic_gu",name:"Bạch Ngân Xá Lợi Cổ",icon:"⚪",meritCost:3000,spawnChance:0.09,minStock:1,maxStock:1,desc:"Đổi bằng điểm Cống Hiến: Tăng thẳng 1 tiểu cảnh giới Tam Chuyển."},
{type:"gu",id:"ban_son_luc_gu",guRank:4,name:"Bàn Sơn Lực Cổ Tứ Chuyển",icon:"⛰️",meritCost:4200,spawnChance:0.14,minStock:1,maxStock:1,desc:"Linh cổ Thổ Đạo Tứ Chuyển tạo giáp sơn nhạc kiên cố (Thăng được lên 9 Chuyển)."},
{type:"item",id:"yellow_gold_relic_gu",name:"Hoàng Kim Xá Lợi Cổ",icon:"🟡",meritCost:6800,spawnChance:0.06,minStock:1,maxStock:1,desc:"Đổi bằng điểm Cống Hiến: Tăng thẳng 1 tiểu cảnh giới Tứ Chuyển."},
{type:"item",id:"purple_crystal_relic_gu",name:"Tử Tinh Xá Lợi Cổ",icon:"🟣",meritCost:14500,spawnChance:0.035,minStock:1,maxStock:1,desc:"Đổi bằng điểm Cống Hiến: Tăng thẳng 1 tiểu cảnh giới Ngũ Chuyển."}
,
{type:"gu",id:"xich_thiet_kiem_gu",guRank:2,name:"Xích Thiết Kiếm Khí Cổ Nhị Chuyển",icon:"🗡️",meritCost:700,spawnChance:0.28,minStock:1,maxStock:1,desc:"Phàm cổ Kiếm Đạo Nhị Chuyển bắn kiếm khí xuyên giáp cực mạnh."},
{type:"gu",id:"kim_long_gu",guRank:3,name:"Kim Long Cổ Tam Chuyển",icon:"🐉",meritCost:1950,spawnChance:0.18,minStock:1,maxStock:1,desc:"Linh cổ Kim Đạo Tam Chuyển (Thăng được lên 9 Chuyển)."},
{type:"gu",id:"tinh_hai_gu",guRank:4,name:"Tinh Hải Cổ Tứ Chuyển",icon:"🌌",meritCost:4400,spawnChance:0.14,minStock:1,maxStock:1,desc:"Linh cổ Trí Đạo Tứ Chuyển giáng mưa sao băng (Thăng được lên 9 Chuyển)."}
];
global.VanCoMarketCatalogs.TRUE_INHERITANCES=[
{
id:"inh_hoa_tuu",
name:"Hoa Tửu Hành Giả Chân Truyền",
reqRank:1,
reqStageCleared:"stage_2",
rewardGuId:"tuu_trung_gu",
rewardGuRank:1,
rewardItemId:"remnant_recipe",
rewardStones:45,
rewardDaoPath:"Luyện Đạo",
rewardDaoMarks:12,
desc:"Di chỉ bí mật của Ma Đạo Tứ Chuyển Hoa Tửu Hành Giả. Yêu cầu: Vượt Ải 2 (Nhận Tửu Trùng Nhất Chuyển + 1 Tàn Phương)."
},
{
id:"inh_huyet_ho",
name:"Cổ Nguyệt Nhất Thế Huyết Hồ Truyền Thừa",
reqRank:1,
reqStageCleared:"stage_3",
rewardGuId:"huyet_lo_gu",
rewardGuRank:2,
rewardItemId:"bronze_relic_gu",
rewardStones:65,
rewardDaoPath:"Huyết Đạo",
rewardDaoMarks:16,
desc:"Bí mật huyết trì sâu dưới lòng đất Cổ Nguyệt Sơn Trại. Yêu cầu: Vượt Ải 3 (Nhận Huyết Lô Cổ Nhị Chuyển + Thanh Đồng Xá Lợi Cổ)."
},
{
id:"inh_bach_cot",
name:"Hôi Cốt Tài Tuấn Chân Truyền",
reqRank:2,
reqStageCleared:"stage_5",
rewardGuId:"cot_thuong_gu",
rewardGuRank:2,
rewardItemId:"remnant_recipe",
rewardStones:110,
rewardDaoPath:"Kim Đạo",
rewardDaoMarks:22,
desc:"Truyền thừa Cốt Đạo trong cung điện xương trắng trên Bạch Cốt Sơn. Yêu cầu: Đạt Nhị Chuyển & Vượt Ải 5."
},
{
id:"inh_thuong_gia",
name:"Chí Tôn Đấu Vũ Trường Thưởng Chi",
reqRank:3,
reqStageCleared:"stage_7",
rewardGuId:"toan_cuc_luc_gu",
rewardGuRank:3,
rewardItemId:"white_silver_relic_gu",
rewardStones:220,
rewardDaoPath:"Lực Đạo",
rewardDaoMarks:35,
desc:"Phần thưởng bá chủ Đấu Vũ Trường Thương Gia Thành. Yêu cầu: Đạt Tam Chuyển & Vượt Ải 7 (Nhận Toàn Lực Dĩ Phó Cổ Tam Chuyển)."
},
{
id:"inh_tam_vuong",
name:"Tam Vương Sơn Phúc Địa Truyền Thừa",
reqRank:4,
reqStageCleared:"stage_10",
rewardGuId:"van_kiem_quy_tong_gu",
rewardGuRank:4,
rewardItemId:"yellow_gold_relic_gu",
rewardStones:420,
rewardDaoPath:"Lực Đạo",
rewardDaoMarks:55,
desc:"Truyền thừa tại Tam Vương Sơn. Yêu cầu: Đạt Tứ Chuyển & Vượt Ải 10 (Nhận Khổ Lực Cổ Tứ Chuyển)."
},
{
id:"inh_chan_duong",
name:"Bát Thập Bát Giác Chân Dương Lâu Chân Truyền",
reqRank:5,
reqStageCleared:"stage_15",
rewardGuId:"cau_thi_van_tien_gu",
rewardGuRank:6,
rewardItemId:"purple_crystal_relic_gu",
rewardStones:1100,
rewardDaoPath:"Vận Đạo",
rewardDaoMarks:110,
desc:"Đạo chân truyền Vô Thượng trong Vương Đình Phúc Địa của Cự Dương Tiên Tôn. Yêu cầu: Đạt Ngũ Chuyển & Vượt Ải 15 (Nhận Cẩu Thỉ Vận Tiên Cổ Lục Chuyển)."
},
{
id:"inh_ho_tien",
name:"Hồ Tiên Phúc Địa — Đãng Hồn Sơn Chân Truyền",
reqRank:6,
reqStageCleared:"stage_16",
rewardGuId:"dang_hon_tien_gu",
rewardGuRank:7,
rewardItemId:"soul_crystal",
rewardStones:1500,
rewardDaoPath:"Hồn Đạo",
rewardDaoMarks:140,
desc:"Chân truyền Hồ Tiên cùng bí cảnh Đãng Hồn Sơn. Yêu cầu: Đạt Lục Chuyển Cổ Tiên & Vượt Ải 16 (Nhận Đãng Hồn Tiên Cổ Thất Chuyển)."
},
{
id:"inh_nghia_thien",
name:"Nghĩa Thiên Sơn — U Hồn Chân Truyền",
reqRank:7,
reqStageCleared:"stage_19",
rewardGuId:"chi_ton_tien_thai_gu",
rewardGuRank:8,
rewardItemId:"immortal_stone",
rewardStones:2600,
rewardDaoPath:"Hồn Đạo",
rewardDaoMarks:220,
desc:"Thành quả nghịch thiên từ Đại Chiến Nghĩa Thiên Sơn. Yêu cầu: Đạt Thất Chuyển Cổ Tiên & Vượt Ải 19 (Nhận Chí Tôn Tiên Thai Cổ Bát Chuyển)."
},
{
id:"inh_hong_lien",
name:"Hồng Liên Ma Tôn Thạch Liên Đảo Chân Truyền",
reqRank:8,
reqStageCleared:"stage_22",
rewardGuId:"xuan_thu_thien_gu",
rewardGuRank:8,
rewardItemId:"immortal_stone",
rewardStones:4500,
rewardDaoPath:"Thời Gian Đạo",
rewardDaoMarks:350,
desc:"Chân truyền tối cao nằm giữa dòng chảy Quang Âm Trường Hà. Yêu cầu: Đạt Bát Chuyển Cổ Tiên & Vượt Ải 22 (Nhận Xuân Thu Thiền Bát Chuyển)."
},
{
id:"inh_vo_cuc_phong_ma",
name:"Vô Cực Ma Tôn — Tầng Chín Phong Ma Quật Chân Truyền",
reqRank:9,
reqStageCleared:"stage_25",
rewardGuId:"thien_co_tien_gu",
rewardGuRank:9,
rewardItemId:"immortal_stone",
rewardStones:9999,
rewardDaoPath:"Luyện Đạo",
rewardDaoMarks:800,
desc:"Đạo quả tối cao sau khi chinh phục Tầng Chín Phong Ma Quật! Yêu cầu: Đạt Cửu Chuyển Tôn Giả & Vượt Ải 9-1 (Nhận Thiên Cơ Tiên Cổ Cửu Chuyển)."
}
];
})(window);
