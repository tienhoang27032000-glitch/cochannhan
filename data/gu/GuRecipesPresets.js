(function (global) {
"use strict";
global.VanCoGuData.REFINEMENT_RECIPES.push(
{
id:"recipe_tinh_ha_phi_do_tien_r8",
resultGuId:"tinh_ha_phi_do_tien_gu",
resultRank:8,
resultName:"Tinh Hà Phi Độ Tiên Cổ Bát Chuyển",
requiredGuIds:["can_dau_van_tien_gu","tinh_hai_gu"],
requiredItemId:"immortal_stone",
requiredRealmRank:8,
essenceCost:4.5,
stoneCost:9200,
baseChance:0.22,
unlockedByDefault:false,
ingredientsDesc:"Cân Đẩu Vân Tiên Cổ + Tinh Hải Cổ + 1 Tiên Nguyên Thạch + 9.200 Nguyên Thạch"
},
{
id:"recipe_thanh_lien_dai_r1",resultGuId:"thanh_lien_dai_gu",resultRank:1,resultName:"Thanh Liên Đài Cổ Nhất Chuyển",
requiredGuIds:["ngu_van_gu","hoi_xuong_gu"],requiredItemId:"spirit_herb",requiredRealmRank:1,essenceCost:30,stoneCost:80,baseChance:0.78,unlockedByDefault:true,
ingredientsDesc:"Ngự Vân Cổ + Hồi Xuân Cổ + Thanh Linh Thảo + 80 Nguyên Thạch"
},
{
id:"recipe_ho_lo_ngu_phong_r1",resultGuId:"ho_lo_ngu_phong_gu",resultRank:1,resultName:"Tửu Hồ Lô Ngự Phong Cổ Nhất Chuyển",
requiredGuIds:["ngu_van_gu","tuu_trung_gu"],requiredItemId:"moon_orchid",requiredRealmRank:1,essenceCost:32,stoneCost:90,baseChance:0.76,unlockedByDefault:true,
ingredientsDesc:"Ngự Vân Cổ + Tửu Trùng Cổ + Nguyệt Lan Hoa + 90 Nguyên Thạch"
},
{
id:"recipe_thanh_truc_diep_r1",resultGuId:"thanh_truc_diep_gu",resultRank:1,resultName:"Bích Trúc Diệp Độn Cổ Nhất Chuyển",
requiredGuIds:["bach_vu_duc_gu","hoi_xuong_gu"],requiredItemId:"spirit_herb",requiredRealmRank:1,essenceCost:28,stoneCost:75,baseChance:0.80,unlockedByDefault:true,
ingredientsDesc:"Bạch Vũ Dực Cổ + Hồi Xuân Cổ + Thanh Linh Thảo + 75 Nguyên Thạch"
},
{
id:"recipe_u_minh_cot_duc_r2",resultGuId:"u_minh_cot_duc_gu",resultRank:2,resultName:"Bạch Cốt Sí Dực Cổ Nhị Chuyển",
requiredGuIds:["hac_dieu_duc_gu","cot_thuong_gu"],requiredItemId:"jade_bone",requiredRealmRank:2,essenceCost:46,stoneCost:125,baseChance:0.72,unlockedByDefault:true,
ingredientsDesc:"Hắc Điêu Dực Cổ + Cốt Thương Cổ + Bạch Ngọc Cốt Tủy + 125 Nguyên Thạch"
},
{
id:"recipe_hoa_phuong_duc_r3",resultGuId:"hoa_phuong_duc_gu",resultRank:3,resultName:"Chu Tước Phượng Dực Cổ Tam Chuyển",
requiredGuIds:["kim_o_phi_duc_gu","hoa_cau_gu"],requiredItemId:"hundred_year_ginseng",requiredRealmRank:3,essenceCost:68,stoneCost:310,baseChance:0.64,unlockedByDefault:true,
ingredientsDesc:"Kim Ô Phi Dực Cổ + Hỏa Cầu Cổ + Bách Niên Khổ Sâm + 310 Nguyên Thạch"
},
{
id:"recipe_bich_thuy_giao_r3",resultGuId:"bich_thuy_giao_gu",resultRank:3,resultName:"Bích Thủy Ngự Giao Cổ Tam Chuyển",
requiredGuIds:["ngu_van_gu","xoay_nuoc_gu"],requiredItemId:"wind_essence_crystal",requiredRealmRank:3,essenceCost:64,stoneCost:280,baseChance:0.66,unlockedByDefault:true,
ingredientsDesc:"Ngự Vân Cổ + Xoáy Nước Cổ + Phong Tuyền Tinh Thạch + 280 Nguyên Thạch"
},
{
id:"recipe_kiem_tran_ngu_khong_r4",resultGuId:"kiem_tran_ngu_khong_gu",resultRank:4,resultName:"Thất Tinh Kiếm Trận Cổ Tứ Chuyển",
requiredGuIds:["ngu_kiem_phi_hanh_gu","thien_phong_kiem_gu"],requiredItemId:"red_iron_ore",requiredRealmRank:4,essenceCost:82,stoneCost:620,baseChance:0.56,unlockedByDefault:true,
ingredientsDesc:"Ngự Kiếm Cổ + Thiên Phong Kiếm Cổ + Xích Thiết Tinh Khoáng + 620 Nguyên Thạch"
},
{
id:"recipe_thai_cuc_bat_quai_tien_r6",resultGuId:"thai_cuc_bat_quai_tien_gu",resultRank:6,resultName:"Thái Cực Bát Quái Đài Tiên Cổ Lục Chuyển",
requiredGuIds:["can_dau_van_tien_gu","tinh_ha_phi_do_tien_gu"],requiredItemId:"immortal_stone",requiredRealmRank:6,essenceCost:2.4,stoneCost:3600,baseChance:0.32,unlockedByDefault:false,
ingredientsDesc:"Cân Đẩu Vân Tiên Cổ + Tinh Hà Phi Độ Tiên Cổ + 1 Tiên Nguyên Thạch + 3.600 Nguyên Thạch"
},
{
id:"recipe_cuu_vi_huyet_ho_tien_r7",resultGuId:"cuu_vi_huyet_ho_tien_gu",resultRank:7,resultName:"Cửu Vĩ Huyết Linh Độn Tiên Cổ Thất Chuyển",
requiredGuIds:["huyet_buc_duc_gu","dang_hon_tien_gu"],requiredItemId:"immortal_stone",requiredRealmRank:7,essenceCost:3.4,stoneCost:5800,baseChance:0.26,unlockedByDefault:false,
ingredientsDesc:"Huyết Bức Dực Cổ + Đãng Hồn Tiên Cổ + 1 Tiên Nguyên Thạch + 5.800 Nguyên Thạch"
},
{
id:"recipe_thoi_khong_luan_tien_r8",resultGuId:"thoi_khong_luan_tien_gu",resultRank:8,resultName:"Thời Không Tinh Luân Tiên Cổ Bát Chuyển",
requiredGuIds:["tinh_ha_phi_do_tien_gu","xuan_thu_thien_gu"],requiredItemId:"immortal_stone",requiredRealmRank:8,essenceCost:4.8,stoneCost:9800,baseChance:0.20,unlockedByDefault:false,
ingredientsDesc:"Tinh Hà Phi Độ Tiên Cổ + Xuân Thu Thiền + 1 Tiên Nguyên Thạch + 9.800 Nguyên Thạch"
},
{"id": "rec_nhat_nguyet_luon", "name": "Cổ Phương: Nhật Nguyệt Luân Cổ", "unlockedByDefault": true, "ingredients": [{"type": "gu", "id": "nguyet_quang_gu"}, {"type": "gu", "id": "quang_mang_thao_gu"}, {"type": "item", "id": "moon_orchid"}], "resultGuId": "nhat_nguyet_luon_gu", "resultRank": 2, "baseSuccessRate": 0.72, "essenceCost": 18, "stoneCost": 120, "description": "Hợp luyện Nguyệt Quang Cổ + Quang Mang Thảo Cổ + Nguyệt Lan Hoa tạo Linh Cổ Nhật Nguyệt Luân."},
{"id": "rec_thai_duong_than_quang", "name": "Cổ Phương: Thái Dương Thần Quang Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "nhat_nguyet_luon_gu"}, {"type": "gu", "id": "hoa_cau_gu"}, {"type": "item", "id": "red_iron_ore"}], "resultGuId": "thai_duong_than_quang_gu", "resultRank": 3, "baseSuccessRate": 0.62, "essenceCost": 26, "stoneCost": 320, "description": "Hợp luyện Nhật Nguyệt Luân + Xích Diễm Cổ + Xích Thiết Khoáng tạo Thái Dương Thần Quang."},
{"id": "rec_am_do_xuyen_tam", "name": "Cổ Phương: Ám Độ Xuyên Tâm Cổ", "unlockedByDefault": true, "ingredients": [{"type": "gu", "id": "am_anh_gu"}, {"type": "gu", "id": "u_minh_anh_diep_gu"}, {"type": "item", "id": "beast_blood_core"}], "resultGuId": "am_do_xuyen_tam_gu", "resultRank": 2, "baseSuccessRate": 0.7, "essenceCost": 18, "stoneCost": 130, "description": "Hợp luyện U Ảnh Tiễn + U Minh Ảnh Điệp + Tinh Huyết tạo Ám Độ Xuyên Tâm Cổ."},
{"id": "rec_thanh_lien_kiem", "name": "Cổ Phương: Thanh Liên Kiếm Cổ", "unlockedByDefault": true, "ingredients": [{"type": "gu", "id": "bach_bo_phi_kiem_gu"}, {"type": "gu", "id": "hoi_xuong_gu"}, {"type": "item", "id": "red_iron_ore"}], "resultGuId": "thanh_lien_kiem_gu", "resultRank": 2, "baseSuccessRate": 0.7, "essenceCost": 18, "stoneCost": 140, "description": "Hợp luyện Bách Bộ Phi Kiếm + Xuân Quang Cổ + Xích Thiết Khoáng tạo Thanh Liên Kiếm Cổ."},
{"id": "rec_kiem_khi_ho_the", "name": "Cổ Phương: Kiếm Khí Hộ Thể Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "thanh_lien_kiem_gu"}, {"type": "gu", "id": "thiet_bi_gu"}, {"type": "item", "id": "jade_bone"}], "resultGuId": "kiem_khi_ho_the_gu", "resultRank": 3, "baseSuccessRate": 0.62, "essenceCost": 25, "stoneCost": 310, "description": "Hợp luyện Thanh Liên Kiếm + Đồng Bì Cổ + Bạch Ngọc Cốt tạo Kiếm Khí Hộ Thể Cổ."},
{"id": "rec_hoang_kim_giap_trung", "name": "Cổ Phương: Hoàng Kim Giáp Trùng Cổ", "unlockedByDefault": true, "ingredients": [{"type": "gu", "id": "thiet_bi_gu"}, {"type": "gu", "id": "bach_kim_tinh_trung_gu"}, {"type": "item", "id": "bronze_ore"}], "resultGuId": "hoang_kim_giap_trung_gu", "resultRank": 2, "baseSuccessRate": 0.72, "essenceCost": 18, "stoneCost": 135, "description": "Hợp luyện Đồng Bì Cổ + Bạch Kim Tinh Trùng + Thanh Đồng Khoáng tạo Hoàng Kim Giáp Trùng."},
{"id": "rec_bach_hoa_tien_lo", "name": "Cổ Phương: Bách Hoa Tiên Lộ Cổ", "unlockedByDefault": true, "ingredients": [{"type": "gu", "id": "hoi_xuong_gu"}, {"type": "gu", "id": "co_moc_trien_thoa_gu"}, {"type": "item", "id": "moon_orchid"}], "resultGuId": "bach_hoa_tien_lo_gu", "resultRank": 2, "baseSuccessRate": 0.72, "essenceCost": 18, "stoneCost": 130, "description": "Hợp luyện Xuân Quang Cổ + Cổ Mộc Triền Tỏa + Nguyệt Lan Hoa tạo Bách Hoa Tiên Lộ Cổ."},
{"id": "rec_truong_xuan_than_moc", "name": "Cổ Phương: Trường Xuân Thần Mộc Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "bach_hoa_tien_lo_gu"}, {"type": "gu", "id": "thanh_truc_phi_diep_gu"}, {"type": "item", "id": "hundred_year_ginseng"}], "resultGuId": "truong_xuan_than_moc_gu", "resultRank": 3, "baseSuccessRate": 0.6, "essenceCost": 26, "stoneCost": 340, "description": "Hợp luyện Bách Hoa Tiên Lộ + Thanh Trúc Phi Diệp + Khổ Sâm tạo Trường Xuân Thần Mộc Cổ."},
{"id": "rec_hai_trieu_phan_dung", "name": "Cổ Phương: Hải Triều Phiên Dũng Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "thuy_tien_gu"}, {"type": "gu", "id": "bich_ba_linh_ngu_gu"}, {"type": "item", "id": "spirit_herb"}], "resultGuId": "hai_trieu_phan_dung_gu", "resultRank": 3, "baseSuccessRate": 0.62, "essenceCost": 25, "stoneCost": 310, "description": "Hợp luyện Thủy Tiễn Cổ + Bích Ba Linh Ngư + Thanh Linh Thảo tạo Hải Triều Phiên Dũng Cổ."},
{"id": "rec_phuong_hoang_vu", "name": "Cổ Phương: Phượng Hoàng Vũ Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "hoa_cau_gu"}, {"type": "gu", "id": "xich_hoa_nha_gu"}, {"type": "item", "id": "beast_blood_core"}], "resultGuId": "phuong_hoang_vu_gu", "resultRank": 3, "baseSuccessRate": 0.6, "essenceCost": 26, "stoneCost": 330, "description": "Hợp luyện Xích Diễm Cổ + Xích Hỏa Nha + Tinh Huyết tạo Phượng Hoàng Vũ Cổ."},
{"id": "rec_han_tuyet_kiem", "name": "Cổ Phương: Hàn Tuyết Kiếm Cổ", "unlockedByDefault": true, "ingredients": [{"type": "gu", "id": "han_bang_gu"}, {"type": "gu", "id": "bach_bo_phi_kiem_gu"}, {"type": "item", "id": "moon_orchid"}], "resultGuId": "han_tuyet_kiem_gu", "resultRank": 2, "baseSuccessRate": 0.7, "essenceCost": 18, "stoneCost": 140, "description": "Hợp luyện Hàn Sương Cổ + Bách Bộ Phi Kiếm + Nguyệt Lan Hoa tạo Hàn Tuyết Kiếm Cổ."},
{"id": "rec_bao_phong_nhan", "name": "Cổ Phương: Bão Phong Nhãn Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "phong_nhan_gu"}, {"type": "gu", "id": "thanh_phong_hoan_gu"}, {"type": "item", "id": "wind_essence_crystal"}], "resultGuId": "bao_phong_nhan_gu", "resultRank": 3, "baseSuccessRate": 0.62, "essenceCost": 25, "stoneCost": 320, "description": "Hợp luyện Phong Nhận Cổ + Thanh Phong Hoàn + Phong Tinh Thạch tạo Bão Phong Nhãn Cổ."},
{"id": "rec_ben_loi_ky_lan", "name": "Cổ Phương: Bôn Lôi Kỳ Lân Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "dien_nhan_gu"}, {"type": "gu", "id": "tu_dien_ngo_cong_gu"}, {"type": "item", "id": "soul_crystal"}], "resultGuId": "ben_loi_ky_lan_gu", "resultRank": 3, "baseSuccessRate": 0.6, "essenceCost": 26, "stoneCost": 340, "description": "Hợp luyện Điện Nhãn Cổ + Tử Điện Ngô Công + Đãng Hồn Thạch tạo Bôn Lôi Kỳ Lân Cổ."},
{"id": "rec_sa_hoang_giap_trung", "name": "Cổ Phương: Sa Hoàng Giáp Trùng Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "thach_bi_gu"}, {"type": "gu", "id": "hoang_tho_quy_giap_gu"}, {"type": "item", "id": "red_iron_ore"}], "resultGuId": "sa_hoang_giap_trung_gu", "resultRank": 3, "baseSuccessRate": 0.62, "essenceCost": 25, "stoneCost": 315, "description": "Hợp luyện Thạch Bì Cổ + Hoàng Thổ Quy Giáp + Xích Thiết Khoáng tạo Sa Hoàng Giáp Trùng."},
{"id": "rec_thanh_long_luc", "name": "Cổ Phương: Thanh Long Lực Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "hung_luc_gu"}, {"type": "gu", "id": "man_nguu_luc_gu"}, {"type": "item", "id": "beast_blood_core"}], "resultGuId": "thanh_long_luc_gu", "resultRank": 3, "baseSuccessRate": 0.6, "essenceCost": 26, "stoneCost": 350, "description": "Hợp luyện Hắc Thỉ Cổ + Man Ngưu Lực Cổ + Tinh Huyết tạo Thanh Long Lực Cổ."},
{"id": "rec_huyet_dao_ma_nhan", "name": "Cổ Phương: Huyết Đao Ma Nhãn Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "huyet_nguyet_gu"}, {"type": "gu", "id": "huyet_buc_gu"}, {"type": "item", "id": "beast_blood_core"}], "resultGuId": "huyet_dao_ma_nhan_gu", "resultRank": 3, "baseSuccessRate": 0.62, "essenceCost": 25, "stoneCost": 325, "description": "Hợp luyện Huyết Nguyệt Cổ + Huyết Bức Cổ + Tinh Huyết tạo Huyết Đao Ma Nhãn Cổ."},
{"id": "rec_bich_xa_doc_nha", "name": "Cổ Phương: Bích Xà Độc Nha Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "hu_doc_gu"}, {"type": "gu", "id": "luc_doc_ngo_cong_gu"}, {"type": "item", "id": "beast_blood_core"}], "resultGuId": "bich_xa_doc_nha_gu", "resultRank": 3, "baseSuccessRate": 0.62, "essenceCost": 25, "stoneCost": 320, "description": "Hợp luyện Hủ Độc Thảo + Lục Độc Ngô Công + Tinh Huyết tạo Bích Xà Độc Nha Cổ."},
{"id": "rec_cuu_vi_me_hon", "name": "Cổ Phương: Cửu Vĩ Mê Hồn Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "hon_khieu_gu"}, {"type": "gu", "id": "u_hon_dang_gu"}, {"type": "item", "id": "soul_crystal"}], "resultGuId": "cuu_vi_me_hon_gu", "resultRank": 3, "baseSuccessRate": 0.6, "essenceCost": 26, "stoneCost": 340, "description": "Hợp luyện Nhiếp Hồn Âm + U Hồn Đăng + Đãng Hồn Thạch tạo Cửu Vĩ Mê Hồn Cổ."},
{"id": "rec_hoang_kim_su_vuong", "name": "Cổ Phương: Hoàng Kim Sư Vương Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "lang_yen_gu"}, {"type": "gu", "id": "bach_loc_trieu_linh_gu"}, {"type": "item", "id": "beast_blood_core"}], "resultGuId": "hoang_kim_su_vuong_gu", "resultRank": 3, "baseSuccessRate": 0.6, "essenceCost": 26, "stoneCost": 340, "description": "Hợp luyện Lang Yên Cổ + Bạch Lộc Triệu Linh + Tinh Huyết tạo Hoàng Kim Sư Vương Cổ."},
{"id": "rec_y_niem_thien_la", "name": "Cổ Phương: Ý Niệm Thiên La Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "tinh_niem_thien_co_gu"}, {"type": "gu", "id": "tinh_than_ngung_ket_gu"}, {"type": "item", "id": "soul_crystal"}], "resultGuId": "y_niem_thien_la_gu", "resultRank": 3, "baseSuccessRate": 0.6, "essenceCost": 26, "stoneCost": 335, "description": "Hợp luyện Tinh Niệm Thiên Cơ + Tinh Thần Ngưng Kết + Đãng Hồn Thạch tạo Ý Niệm Thiên La Cổ."},
{"id": "rec_cuu_tieu_cam_am", "name": "Cổ Phương: Cửu Tiêu Cầm Âm Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "ngoc_tieu_thanh_am_gu"}, {"type": "gu", "id": "thanh_tam_chung_gu"}, {"type": "item", "id": "soul_crystal"}], "resultGuId": "cuu_tieu_cam_am_gu", "resultRank": 3, "baseSuccessRate": 0.6, "essenceCost": 26, "stoneCost": 330, "description": "Hợp luyện Ngọc Tiêu Thanh Âm + Thanh Tâm Chung + Đãng Hồn Thạch tạo Cửu Tiêu Cầm Âm Cổ."},
{"id": "rec_tue_nguyet_luu_thuy", "name": "Cổ Phương: Tuế Nguyệt Lưu Thủy Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "quang_am_sa_lau_gu"}, {"type": "gu", "id": "nien_thu_trieu_hoan_gu"}, {"type": "item", "id": "hundred_year_ginseng"}], "resultGuId": "tue_nguyet_luu_thuy_gu", "resultRank": 3, "baseSuccessRate": 0.58, "essenceCost": 28, "stoneCost": 360, "description": "Hợp luyện Quang Âm Sa Lậu + Niên Thú Triệu Hoán + Khổ Sâm tạo Tuế Nguyệt Lưu Thủy Cổ."},
{"id": "rec_khong_gian_thuan_di", "name": "Cổ Phương: Không Gian Thuấn Di Cổ", "unlockedByDefault": true, "ingredients": [{"type": "gu", "id": "hu_khong_nguyet_nhan_gu"}, {"type": "gu", "id": "thanh_phong_gu"}, {"type": "item", "id": "wind_essence_crystal"}], "resultGuId": "khong_gian_thuan_di_gu", "resultRank": 2, "baseSuccessRate": 0.66, "essenceCost": 22, "stoneCost": 190, "description": "Hợp luyện Hư Không Nguyệt Nhận + Thanh Phong Luân + Phong Tinh Thạch tạo Không Gian Thuấn Di Cổ."},
{"id": "rec_thien_van_kim_thiem", "name": "Cổ Phương: Thiên Vận Kim Thiềm Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "hong_van_ho_lo_gu"}, {"type": "gu", "id": "chuyen_van_la_ban_gu"}, {"type": "item", "id": "hundred_year_ginseng"}], "resultGuId": "thien_van_kim_thiem_gu", "resultRank": 3, "baseSuccessRate": 0.58, "essenceCost": 28, "stoneCost": 360, "description": "Hợp luyện Hồng Vận Hồ Lô + Chuyển Vận La Bàn + Khổ Sâm tạo Thiên Vận Kim Thiềm Cổ."},
{"id": "rec_cuu_duong_thien_quang_tien", "name": "Tiên Phương: Cửu Dương Thiên Quang Tiên Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "thai_duong_than_quang_gu"}, {"type": "gu", "id": "nhat_nguyet_luon_gu"}, {"type": "item", "id": "immortal_stone"}], "resultGuId": "cuu_duong_thien_quang_tien_gu", "resultRank": 7, "baseSuccessRate": 0.28, "essenceCost": 1.5, "stoneCost": 1800, "description": "Hợp luyện Thái Dương Thần Quang + Nhật Nguyệt Luân + Tiên Thạch thăng luyện Thất Chuyển Tiên Cổ."},
{"id": "rec_tru_tien_kiem_y_tien", "name": "Tiên Phương: Tru Tiên Kiếm Ý Tiên Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "thanh_lien_kiem_gu"}, {"type": "gu", "id": "kiem_khi_ho_the_gu"}, {"type": "item", "id": "immortal_stone"}], "resultGuId": "tru_tien_kiem_y_tien_gu", "resultRank": 8, "baseSuccessRate": 0.22, "essenceCost": 2.2, "stoneCost": 3200, "description": "Hợp luyện Thanh Liên Kiếm + Kiếm Khí Hộ Thể + Tiên Thạch thành Bát Chuyển Tru Tiên Kiếm Ý."},
{"id": "rec_hoa_de_liet_thien_tien", "name": "Tiên Phương: Hỏa Đế Liệt Thiên Tiên Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "phuong_hoang_vu_gu"}, {"type": "gu", "id": "hoa_long_gu"}, {"type": "item", "id": "immortal_stone"}], "resultGuId": "hoa_de_liet_thien_tien_gu", "resultRank": 8, "baseSuccessRate": 0.22, "essenceCost": 2.2, "stoneCost": 3200, "description": "Hợp luyện Phượng Hoàng Vũ + Hỏa Long Cổ + Tiên Thạch thành Bát Chuyển Hỏa Đế Tiên Cổ."},
{"id": "rec_bang_phach_vinh_hang_tien", "name": "Tiên Phương: Băng Phách Vĩnh Hằng Tiên Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "han_tuyet_kiem_gu"}, {"type": "gu", "id": "bang_tuyet_phong_gu"}, {"type": "item", "id": "immortal_stone"}], "resultGuId": "bang_phach_vinh_hang_tien_gu", "resultRank": 7, "baseSuccessRate": 0.28, "essenceCost": 1.5, "stoneCost": 1800, "description": "Hợp luyện Hàn Tuyết Kiếm + Băng Tinh Tuyết Hoa + Tiên Thạch thành Thất Chuyển Băng Phách Tiên Cổ."},
{"id": "rec_loi_phat_thien_ton_tien", "name": "Tiên Phương: Lôi Phạt Thiên Tôn Tiên Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "ben_loi_ky_lan_gu"}, {"type": "gu", "id": "loi_duc_gu"}, {"type": "item", "id": "immortal_stone"}], "resultGuId": "loi_phat_thien_ton_tien_gu", "resultRank": 8, "baseSuccessRate": 0.22, "essenceCost": 2.2, "stoneCost": 3200, "description": "Hợp luyện Bôn Lôi Kỳ Lân + Lôi Dực Cổ + Tiên Thạch thành Bát Chuyển Lôi Phạt Thiên Tôn."},
{"id": "rec_thoi_quang_dao_luu_tien", "name": "Tiên Phương: Thời Quang Đảo Lưu Tiên Cổ", "unlockedByDefault": false, "ingredients": [{"type": "gu", "id": "tue_nguyet_luu_thuy_gu"}, {"type": "gu", "id": "quang_am_sa_lau_gu"}, {"type": "item", "id": "immortal_stone"}], "resultGuId": "thoi_quang_dao_luu_tien_gu", "resultRank": 8, "baseSuccessRate": 0.22, "essenceCost": 2.2, "stoneCost": 3200, "description": "Hợp luyện Tuế Nguyệt Lưu Thủy + Quang Âm Sa Lậu + Tiên Thạch thành Bát Chuyển Thời Quang Đảo Lưu."}
);
const REFINEMENT_TECHNIQUES={
fire_method:{
id:"fire_method",
name:"🔥 Hỏa Pháp Luyện Cổ",
chanceBonus:0.06,
essenceMult:0.90,
breakRiskMult:1.0,
expMult:1.0,
hpCostPct:0,
mentalCost:0,
desc:"Thủ pháp Chính Đạo căn bản: +6% tỷ lệ thành công, giảm 10% Chân Nguyên tiêu hao."
},
ice_method:{
id:"ice_method",
name:"❄️ Băng Pháp Trấn Lô",
chanceBonus:0.02,
essenceMult:1.0,
breakRiskMult:0.45,
expMult:1.15,
hpCostPct:0,
mentalCost:10,
desc:"Hàn khí trấn áp phản phệ: +2% tỷ lệ, giảm 55% nguy cơ vỡ mất Cổ nếu thất bại (tốn 10 Tinh Thần)."
},
blood_method:{
id:"blood_method",
name:"🩸 Huyết Luyện Bí Pháp",
chanceBonus:0.15,
essenceMult:0.85,
breakRiskMult:1.15,
expMult:1.1,
hpCostPct:0.20,
mentalCost:0,
desc:"Thủ pháp Ma Đạo: Hiến tế 20% Sinh Mệnh hiện tại để ép tăng +15% tỷ lệ thành công!"
},
human_method:{
id:"human_method",
name:"🌌 Nhân Luyện Thần Niệm",
chanceBonus:0.12,
essenceMult:1.0,
breakRiskMult:0.75,
expMult:2.0,
hpCostPct:0,
mentalCost:30,
desc:"Lấy thần niệm Trí Đạo điều khiển hỏa hầu: tốn 30 Tinh Thần, +12% tỷ lệ & x2 kinh nghiệm Luyện Đạo!"
}
};
const REFINEMENT_CATALYSTS={
none:{id:"none",name:"Không dùng phụ trợ gia trì",itemId:null,chanceBonus:0},
spirit_herb:{id:"spirit_herb",name:"🌿 Thanh Linh Thảo (+3% Tỷ lệ)",itemId:"spirit_herb",chanceBonus:0.03},
hundred_year_ginseng:{id:"hundred_year_ginseng",name:"🥕 Bách Niên Khổ Sâm (+7% Tỷ lệ)",itemId:"hundred_year_ginseng",chanceBonus:0.07},
soul_crystal:{id:"soul_crystal",name:"🔮 Đãng Hồn Thạch Đan (+12% Tỷ lệ)",itemId:"soul_crystal",chanceBonus:0.12}
};
const REFINEMENT_MASTERY_TIERS=[
{level:1,minExp:0,title:"Luyện Cổ Học Đồ",bonus:0.00},
{level:2,minExp:60,title:"Luyện Cổ Sư Thuần Thục",bonus:0.03},
{level:3,minExp:180,title:"Luyện Cổ Danh Gia",bonus:0.06},
{level:4,minExp:400,title:"Luyện Đạo Đại Sư",bonus:0.10},
{level:5,minExp:850,title:"Luyện Đạo Tông Sư",bonus:0.14},
{level:6,minExp:1800,title:"Luyện Đạo Chuẩn Vô Thượng",bonus:0.18}
];
const MATERIAL_SYNTHESIS_RECIPES=[
{
id:"syn_red_iron",
name:"Xích Thiết Tinh Khoáng",
icon:"🧱",
resultItemId:"red_iron_ore",
resultCount:1,
stoneCost:15,
materials:[{itemId:"bronze_ore",count:3}],
desc:"Tinh luyện 3x Thanh Đồng Khoáng thành 1x Xích Thiết Tinh Khoáng."
},
{
id:"syn_beast_blood",
name:"Bách Thú Tinh Huyết",
icon:"🩸",
resultItemId:"beast_blood_core",
resultCount:1,
stoneCost:15,
materials:[{itemId:"ration_meat",count:3}],
desc:"Chiết xuất tinh huyết từ 3x Thịt Thú Rừng Tươi thành 1x Bách Thú Tinh Huyết."
},
{
id:"syn_ginseng",
name:"Bách Niên Khổ Sâm",
icon:"🥕",
resultItemId:"hundred_year_ginseng",
resultCount:1,
stoneCost:22,
materials:[{itemId:"spirit_herb",count:3}],
desc:"Cô đặc sinh cơ từ 3x Thanh Linh Thảo thành 1x Bách Niên Khổ Sâm."
},
{
id:"syn_wind_crystal",
name:"Phong Tuyền Tinh Thạch",
icon:"🎐",
resultItemId:"wind_essence_crystal",
resultCount:1,
stoneCost:28,
materials:[{itemId:"moon_orchid",count:2},{itemId:"spirit_herb",count:2}],
desc:"Ngưng tụ linh khí từ 2x Nguyệt Lan Hoa + 2x Thanh Linh Thảo thành 1x Phong Tuyền Tinh Thạch."
},
{
id:"syn_jade_bone",
name:"Bạch Ngọc Cốt Tủy",
icon:"🦴",
resultItemId:"jade_bone",
resultCount:1,
stoneCost:42,
materials:[{itemId:"red_iron_ore",count:2},{itemId:"beast_blood_core",count:2}],
desc:"Rèn 2x Xích Thiết Tinh Khoáng + 2x Bách Thú Tinh Huyết thành 1x Bạch Ngọc Cốt Tủy."
},
{
id:"syn_soul_crystal",
name:"Đãng Hồn Thạch Đan",
icon:"🔮",
resultItemId:"soul_crystal",
resultCount:1,
stoneCost:60,
materials:[{itemId:"hundred_year_ginseng",count:2},{itemId:"moon_orchid",count:2}],
desc:"Chế luyện 2x Bách Niên Khổ Sâm + 2x Nguyệt Lan Hoa thành 1x Đãng Hồn Thạch Đan."
},
{
id:"syn_thach_khieu_gu",
name:"Thạch Khiếu Cổ (Cứu Thập Tuyệt)",
icon:"🪨",
resultItemId:"thach_khieu_gu",
resultCount:1,
stoneCost:140,
materials:[{itemId:"jade_bone",count:2},{itemId:"red_iron_ore",count:2}],
desc:"[Cổ Cứu Mệnh Thập Tuyệt Thể] Luyện chế 1x Thạch Khiếu Cổ (-50% áp lực Không Khiếu)."
},
{
id:"syn_dinh_nguyen_gu",
name:"Định Nguyên Tịnh Khiếu Cổ (Trụ Đạo)",
icon:"⏳",
resultItemId:"tinh_khieu_dinh_nguyen_gu",
resultCount:1,
stoneCost:220,
materials:[{itemId:"soul_crystal",count:2},{itemId:"wind_essence_crystal",count:2}],
desc:"[Cổ Cứu Mệnh Thập Tuyệt Thể] Luyện chế 1x Định Nguyên Cổ (-25% & đóng băng áp lực 5 phút)."
},
{
id:"syn_am_duong_gu",
name:"Âm Dương Chuyển Thân Cổ (Chuẩn Nguyên Tác)",
icon:"☯️",
resultItemId:"am_duong_chuyen_than_gu",
resultCount:1,
stoneCost:520,
materials:[{itemId:"soul_crystal",count:3},{itemId:"hundred_year_ginseng",count:2},{itemId:"jade_bone",count:2}],
desc:"[Chí Bảo Cứu Mệnh Thập Tuyệt Thể] Luyện chế 1x Âm Dương Chuyển Thân Cổ phong ấn 90% Giáp Đẳng an toàn!"
}
];
const PRESET_KILLER_MOVES=[
{
id:"km_phong_nguyet_lien_kich",
name:"Phong Nguyệt Liên Kích",
icon:"🌙",
moveRank:1,
path:"Quang Đạo",
type:"hybrid",
typeLabel:"Sát Chiêu (Quang + Phong)",
requiredGuIds:["nguyet_quang_gu","phong_nhan_gu","thanh_phong_gu"],
essenceCost:18,
cooldown:4.5,
power:68,
combatProfile:{
deliveryType:"crescent_barrage",
moveRank:1,
primaryColor:"#7ef7f0",
secondaryColor:"#5cc995",
projectileCount:3,
projectileSpeed:480,
range:310,
aoeRadius:65,
modifiers:["vortex_pull","swift_step"],
speedBoost:1.38,
boostDuration:5,
shieldAmount:0,
healAmount:0,
lifesteal:0
},
description:"Phóng chùm lưỡi đao trăng gió tầm xa, tạo gió xoáy gom mục tiêu và tăng 38% tốc độ di chuyển (Tự động tăng uy lực khi thăng Chuyển Cổ Trùng)."
},
{
id:"km_song_thi_pha_giap",
name:"Hắc Bạch Song Thỉ Trấn Kích",
icon:"🐗",
moveRank:1,
path:"Lực Đạo",
type:"offensive",
typeLabel:"Sát Chiêu (Lực + Kim)",
requiredGuIds:["hung_luc_gu","thiet_bi_gu"],
essenceCost:17,
cooldown:4.8,
power:74,
combatProfile:{
deliveryType:"beast_stampede",
moveRank:1,
primaryColor:"#e07a45",
secondaryColor:"#cd7f32",
phantomIcon:"🐗",
phantomCount:1,
range:190,
aoeRadius:85,
modifiers:["beast_phantom","aegis_shield"],
speedBoost:0,
boostDuration:8,
shieldAmount:42,
healAmount:0,
lifesteal:0
},
description:"Triệu hồi Hư Ảnh Thú Lực lao ra húc Choáng kẻ địch và tạo lớp giáp đồng hộ thể."
},
{
id:"km_an_hon_dang_phach",
name:"Đãng Hồn Lạc Phách Đại Ấn",
icon:"🔮",
moveRank:7,
path:"Hồn Đạo",
type:"offensive",
typeLabel:"Tiên Đạo Sát Chiêu (Hồn + Phong)",
requiredGuIds:["dang_hon_tien_gu","lac_phach_tien_gu"],
essenceCost:0.85,
cooldown:5.8,
power:9800,
isImmortal:true,
combatProfile:{
deliveryType:"soul_howl_wave",
moveRank:7,
primaryColor:"#ff85d5",
secondaryColor:"#85c1e9",
projectileCount:6,
projectileSpeed:680,
range:480,
aoeRadius:210,
modifiers:["soul_stun","vortex_pull"],
speedBoost:0,
boostDuration:8,
shieldAmount:0,
healAmount:0,
lifesteal:0
},
description:"Kết hợp hai đại thánh địa Hồn Đạo là Đãng Hồn Sơn và Lạc Phách Cốc, chấn nát hồn phách quần địch."
}
,
{
id:"km_long_phuong_hoa_kiem",
name:"Kim Long Hỏa Phượng Phần Thiên Sát",
icon:"🔥",
moveRank:3,
path:"Viêm Đạo",
type:"offensive",
typeLabel:"Phàm Đạo Sát Chiêu (Viêm + Kim)",
requiredGuIds:["hoa_phuong_gu","kim_long_gu"],
essenceCost:34,
cooldown:5.0,
power:285,
combatProfile:{
deliveryType:"fire_meteor",
moveRank:3,
primaryColor:"#ff4500",
secondaryColor:"#ffd700",
projectileCount:4,
projectileSpeed:560,
range:410,
aoeRadius:135,
modifiers:["burn_ground","armor_crush"],
speedBoost:0,
boostDuration:6,
shieldAmount:0,
healAmount:0,
lifesteal:0
},
description:"Kết hợp Hỏa Phượng Cổ và Kim Long Cổ, gọi mưa thiên hỏa xuyên giáp thiêu rụi chiến trường."
},
{
id:"km_kiem_don_van_quang",
name:"Bạc Thanh Ngũ Chỉ Quyền Tâm Kiếm",
icon:"⚔️",
moveRank:7,
path:"Kiếm Đạo",
type:"offensive",
typeLabel:"Tiên Đạo Sát Chiêu (Kiếm Đạo)",
requiredGuIds:["kiem_mi_tien_gu","kiem_don_tien_gu","phi_kiem_tien_gu"],
essenceCost:0.95,
cooldown:5.5,
power:11500,
isImmortal:true,
combatProfile:{
deliveryType:"sword_formation",
moveRank:7,
primaryColor:"#dff9fb",
secondaryColor:"#ffffff",
projectileCount:8,
projectileSpeed:800,
range:600,
aoeRadius:180,
modifiers:["armor_crush","swift_step","orbiting_blades"],
speedBoost:2.1,
boostDuration:8,
shieldAmount:0,
healAmount:0,
lifesteal:0
},
description:"Tuyệt học chí cao của Kiếm Tiên Bạc Thanh: Phóng 8 đạo Tiên Kiếm truy kích xuyên giáp cùng 5 kiếm hộ thân!"
},
{
id:"km_cuu_thien_loi_khong",
name:"Cửu Thiên Lôi Đình Hư Không Trảm",
icon:"🌩️",
moveRank:8,
path:"Lôi Đạo",
type:"offensive",
typeLabel:"Tiên Đạo Sát Chiêu (Lôi + Không Gian)",
requiredGuIds:["cuu_thien_loi_dinh_tien_gu","khong_dong_tien_gu"],
essenceCost:1.35,
cooldown:6.0,
power:24000,
isImmortal:true,
combatProfile:{
deliveryType:"thunder_chain",
moveRank:8,
primaryColor:"#c56cf0",
secondaryColor:"#8c7ae6",
projectileCount:7,
projectileSpeed:760,
range:580,
aoeRadius:210,
modifiers:["chain_lightning","vortex_pull"],
speedBoost:0,
boostDuration:8,
shieldAmount:0,
healAmount:0,
lifesteal:0
},
description:"Xé rách hố đen không gian hút toàn bộ kẻ địch vào tâm rồi giáng Cửu Thiên Thần Lôi hủy diệt!"
},
{
id:"km_quang_am_tuc_menh",
name:"Quang Âm Túc Mệnh Trảm Thiên Chiêu",
icon:"☀️",
moveRank:9,
path:"Quang Đạo",
type:"offensive",
typeLabel:"Cửu Chuyển Sát Chiêu (Quang + Thời Gian)",
requiredGuIds:["tuc_menh_tan_phien_gu","tu_thuy_luu_nien_tien_gu","quang_am_phi_nhan_tien_gu"],
essenceCost:2.1,
cooldown:6.5,
power:98000,
isImmortal:true,
combatProfile:{
deliveryType:"time_river_storm",
moveRank:9,
primaryColor:"#fff200",
secondaryColor:"#ffeaa7",
projectileCount:9,
projectileSpeed:840,
range:660,
aoeRadius:230,
modifiers:["armor_crush","time_accelerate","ricochet_spin"],
speedBoost:0,
boostDuration:10,
shieldAmount:0,
healAmount:0,
lifesteal:0
},
description:"Tập hợp Túc Mệnh Tàn Phiến và dòng chảy Quang Âm, chém đứt sinh cơ địch và giảm 40% hồi chiêu!"
}
];
Object.assign(global.VanCoGuData,{REFINEMENT_TECHNIQUES,REFINEMENT_CATALYSTS,REFINEMENT_MASTERY_TIERS,MATERIAL_SYNTHESIS_RECIPES,PRESET_KILLER_MOVES});
})(window);
