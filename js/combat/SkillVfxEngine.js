(function (global) {
"use strict";

// ==============================================================================
// VAN CO TIEN DO — CINEMA-GRADE XIANXIA / MANHUA VFX & ANIMATION ENGINE (v115)
// - Additive Bloom & Multi-Layer Vector Rendering (ZERO setLineDash, ZERO shadowBlur!)
// - 23 High-Craft Animated Projectile Shapes + Tapered Luminous Ribbon Trails
// - 18 4-Layer Rotating Dao Mandalas / Domains with Rising Energy Motes
// - 7 Multi-Layer Beams (Origin Flare + Helix Sheath + Tip Detonation)
// - 7 Sky-Fall Strikes (Converging Target Matrix + Sky Ray + Detailed Dropper)
// - Fractal Multi-Segment Forked Lightning, Cultivator Afterimages, Orbiters,
//   Shockwave Beast Charge Cones, Hit-Slash Flashes, Cast Sigils & Killer Cut-in!
// - 10 Bespoke Multi-Layer Immortal Gu House Living Auras!
// ==============================================================================

function _hashStr(s) {
let h=2166136261;
const str=String(s||"gu");
for (let i=0;i<str.length;i++) {
h ^=str.charCodeAt(i);
h=Math.imul(h,16777619);
}
return h >>> 0;
}

function _getFxRank() {
return (global.vanCoSettings&&typeof global.vanCoSettings.getEffectsRank==="function")
?global.vanCoSettings.getEffectsRank()
:3;
}

const PATH_DEFAULTS={
"Quang Đạo":      {proj:"moon_crescent",aoe:"luck_sun",      beam:"star_beam",   strike:"star_drop",      status:null,    c1:"#fff5b8",c2:"#ffd700",pKind:"spark"},
"Phong Đạo":      {proj:"wind_blade",   aoe:"wind_vortex",   beam:"sword_beam",  strike:"meteor",         status:"bleed", c1:"#7ef7c4",c2:"#2ecc71",pKind:"petal"},
"Kim Đạo":        {proj:"bone_spear",   aoe:"bone_cage",     beam:"sword_beam",  strike:"bone_spike",     status:"bleed", c1:"#f0f4f8",c2:"#d4af37",pKind:"shard"},
"Lực Đạo":        {proj:"beast_claw",   aoe:"earth_quake",   beam:"flame_beam",  strike:"earth_rock",     status:"stun",  c1:"#ff9f43",c2:"#e67e22",pKind:"shard"},
"Mộc Đạo":        {proj:"wood_leaf",    aoe:"lotus_bloom",   beam:"star_beam",   strike:"earth_rock",     status:"chill", c1:"#7ef7c4",c2:"#27ae60",pKind:"petal"},
"Viêm Đạo":       {proj:"fire_orb",     aoe:"flame_inferno", beam:"flame_beam",  strike:"meteor",         status:"burn",  c1:"#ff6b35",c2:"#ffd700",pKind:"ember"},
"Băng Đạo":       {proj:"ice_lance",    aoe:"frost_nova",    beam:"sword_beam",  strike:"ice_pillar",     status:"chill", c1:"#74eaff",c2:"#ffffff",pKind:"shard"},
"Lôi Đạo":        {proj:"lightning_bolt",aoe:"thunder_storm",beam:"thunder_beam",strike:"lightning_pillar",status:"stun", c1:"#c278ff",c2:"#ffffff",pKind:"spark"},
"Độc Đạo":        {proj:"poison_dart",  aoe:"poison_cloud",  beam:"soul_beam",   strike:"meteor",         status:"poison",c1:"#9b59b6",c2:"#a3ff47",pKind:"smoke"},
"Âm Đạo":         {proj:"sound_ring",   aoe:"sonic_ripple",  beam:"star_beam",   strike:"lightning_pillar",status:"stun", c1:"#9fa8da",c2:"#7ef7f0",pKind:"rune"},
"Luyện Đạo":      {proj:"refine_spark", aoe:"cauldron_burst",beam:"flame_beam",  strike:"meteor",         status:"burn",  c1:"#f39c12",c2:"#ffe066",pKind:"ember"},
"Thủy Đạo":       {proj:"water_wave",   aoe:"dragon_tide",   beam:"dragon_beam", strike:"ice_pillar",     status:"chill", c1:"#4ce6ff",c2:"#ffffff",pKind:"ember"},
"Ám Đạo":         {proj:"shadow_kunai", aoe:"shadow_eclipse",beam:"soul_beam",   strike:"bone_spike",     status:"poison",c1:"#7f8fa6",c2:"#c56cf0",pKind:"smoke"},
"Thổ Đạo":        {proj:"earth_boulder",aoe:"earth_quake",   beam:"flame_beam",  strike:"earth_rock",     status:"stun",  c1:"#d9b37c",c2:"#8c6239",pKind:"shard"},
"Hồn Đạo":        {proj:"soul_skull",   aoe:"soul_scream",   beam:"soul_beam",   strike:"lightning_pillar",status:"stun", c1:"#d29eff",c2:"#7ef7f0",pKind:"ember"},
"Nô Đạo":         {proj:"beast_claw",   aoe:"earth_quake",   beam:"flame_beam",  strike:"earth_rock",     status:"stun",  c1:"#e67e22",c2:"#ffd700",pKind:"spark"},
"Huyết Đạo":      {proj:"blood_drop",   aoe:"blood_vortex",  beam:"flame_beam",  strike:"meteor",         status:"bleed", c1:"#ff3b30",c2:"#ff8a8a",pKind:"ember"},
"Kiếm Đạo":       {proj:"sword_qi",     aoe:"sword_domain",  beam:"sword_beam",  strike:"sword_drop",     status:"bleed", c1:"#a8f0ff",c2:"#ffffff",pKind:"spark"},
"Vận Đạo":        {proj:"luck_coin",    aoe:"luck_sun",      beam:"time_beam",   strike:"star_drop",      status:null,    c1:"#ffd700",c2:"#fff5b8",pKind:"rune"},
"Không Gian Đạo": {proj:"space_rift",   aoe:"space_shatter", beam:"sword_beam",  strike:"star_drop",      status:"bleed", c1:"#38e8a8",c2:"#c56cf0",pKind:"shard"},
"Thời Gian Đạo":  {proj:"time_clock",   aoe:"time_dial",     beam:"time_beam",   strike:"star_drop",      status:"chill", c1:"#f2d16b",c2:"#7ef7c4",pKind:"rune"},
"Trí Đạo":        {proj:"star_comet",   aoe:"star_constellation",beam:"star_beam",strike:"star_drop",     status:"stun",  c1:"#74b9ff",c2:"#ffffff",pKind:"rune"}
};

const ICONIC_GU_PROFILES={
nguyet_quang_gu:       {proj:"moon_crescent",aoe:"luck_sun",      action:"boomerang_crescent",animLabel:"Nguyệt Nhận Xoay Chém + Nảy Đích",   mechanicDesc:"Phóng trăng lưỡi liềm nảy bật mục tiêu (2C+ phóng song nguyệt)"},
huyet_nguyet_gu:       {proj:"blood_drop",   aoe:"blood_vortex",  action:"blood_siphon",      animLabel:"Huyết Nguyệt Liềm Hút Máu",          mechanicDesc:"Chém lưỡi liềm huyết sắc xuyên thấu, gây Chảy Máu & hút 25% Sinh Mệnh"},
phong_nhan_gu:         {proj:"wind_blade",   aoe:"wind_vortex",   action:"fan_barrage",       animLabel:"Quạt Phong Nhận Xoáy Gió",           mechanicDesc:"Phóng loạt lưỡi gió xoay rẽ quạt đẩy lùi kẻ địch"},
thanh_phong_gu:        {proj:"wind_blade",   aoe:"wind_vortex",   action:"flight_dash",       animLabel:"Thanh Phong Luân Lướt Gió",          mechanicDesc:"Lướt gió bỏ lại tàn ảnh + tăng mạnh tốc độ di chuyển"},
toan_phong_gu:         {proj:"wind_blade",   aoe:"wind_vortex",   action:"vortex_domain",     animLabel:"Toàn Phong Lốc Xoáy Hút Địch",       mechanicDesc:"Triệu hồi cơn lốc cuốn hút quái về tâm & cắt liên hoàn"},
cot_thuong_gu:         {proj:"bone_spear",   aoe:"bone_cage",     action:"single_pierce",     animLabel:"Cốt Thương Xoáy Xuyên Giáp",         mechanicDesc:"Xuyên thủng tới 6 mục tiêu, bỏ qua 35% giáp địch"},
kim_cham_gu:           {proj:"gold_needle",  aoe:"bone_cage",     action:"fan_barrage",       animLabel:"Mưa Kim Châm Sắc Bén",               mechanicDesc:"Bắn chùm 5 kim châm tốc độ siêu nhanh xuyên giáp"},
thiet_bi_gu:           {proj:"gold_needle",  aoe:"bone_cage",     action:"shield_retaliate",  animLabel:"Thiết Bì Hộ Giáp Phản Chấn",         mechanicDesc:"Tạo hộ thuẫn sắt & nổ sóng chấn động đẩy lùi địch áp sát"},
ngoc_bi_gu:            {proj:"gold_needle",  aoe:"luck_sun",      action:"shield_retaliate",  animLabel:"Ngọc Bì Kim Quang Hộ Thể",           mechanicDesc:"Lớp vỏ ngọc bích hấp thụ sát thương & tạo vòng hộ thân"},
thach_bi_gu:           {proj:"earth_boulder",aoe:"earth_quake",   action:"shield_retaliate",  animLabel:"Thạch Bì Trấn Địa Hộ Thuẫn",         mechanicDesc:"Giáp đá cứng cỏi kèm chấn động làm Choáng kẻ địch cận chiến"},
hoi_xuong_gu:          {proj:"wood_leaf",    aoe:"lotus_bloom",   action:"heal_lotus",        animLabel:"Hoa Sen Hồi Xuân Bừng Nở",           mechanicDesc:"Hồi máu tức thì + mở trận hoa sen chữa trị & đẩy lùi địch"},
hoa_cau_gu:            {proj:"fire_orb",     aoe:"flame_inferno", action:"sky_strike",        animLabel:"Hỏa Cầu Thiên Giáng + Biển Lửa",     mechanicDesc:"Ném cầu lửa nổ lớn để lại vùng dung nham thiêu đốt liên tục"},
han_bang_gu:           {proj:"ice_lance",    aoe:"frost_nova",    action:"twin_shot",         animLabel:"Song Băng Thương Đóng Băng",         mechanicDesc:"Phóng thương băng pha lê làm chậm nặng & nổ vòng Hàn Băng"},
dien_nhan_gu:          {proj:"lightning_bolt",aoe:"thunder_storm",action:"chain_lightning",   animLabel:"Điện Nhãn Xích Lôi Liên Hoàn",       mechanicDesc:"Phóng tia sét nhảy dây chuyền qua nhiều mục tiêu & gây Choáng"},
loi_duc_gu:            {proj:"lightning_bolt",aoe:"thunder_storm",action:"flight_dash",       animLabel:"Lôi Dực Phóng Điện + Lướt Chớp",     mechanicDesc:"Mọc cánh sét lao vút kèm phóng xích lôi xung quanh"},
hu_doc_gu:             {proj:"poison_dart",  aoe:"poison_cloud",  action:"poison_pool",       animLabel:"Độc Vụ Đầm Lầy Bốc Khói",            mechanicDesc:"Nổ đầm độc ăn mòn kéo dài, gây Độc sát thương liên tục"},
doc_hat_gu:            {proj:"poison_dart",  aoe:"poison_cloud",  action:"homing_swarm",      animLabel:"Đàn Độc Châm Truy Kích",             mechanicDesc:"Phóng chùm độc châm tự truy đuổi mục tiêu"},
trinh_sat_gu:          {proj:"sound_ring",   aoe:"sonic_ripple",  action:"recon_sonar",       animLabel:"Sóng Âm Trinh Sát Lộ Nhược Điểm",    mechanicDesc:"Quét sóng âm toàn vùng, tăng tầm nhìn & mở bạo kích cho đòn kế"},
tuu_trung_gu:          {proj:"refine_spark", aoe:"cauldron_burst",action:"essence_forge",     animLabel:"Tửu Vụ Ngưng Luyện Chân Nguyên",     mechanicDesc:"Tinh luyện Chân Nguyên, hồi phần trăm Chân Nguyên & ôn dưỡng Khiếu"},
thuy_trao_gu:          {proj:"water_wave",   aoe:"dragon_tide",   action:"shield_retaliate",  animLabel:"Thủy Trào Hộ Thuẫn + Sóng Đẩy",      mechanicDesc:"Tạo màn nước hộ thân & đẩy lùi kẻ địch bằng sóng triều"},
thuy_tien_gu:          {proj:"water_wave",   aoe:"dragon_tide",   action:"twin_shot",         animLabel:"Thủy Tiễn Xé Sóng",                  mechanicDesc:"Bắn đôi mũi tên nước tốc độ cao làm chậm kẻ địch"},
xoay_nuoc_gu:          {proj:"water_wave",   aoe:"dragon_tide",   action:"vortex_domain",     animLabel:"Xoáy Nước Cuốn Trôi",                mechanicDesc:"Tạo xoáy nước lớn hút gom kẻ địch về tâm & gây sát thương theo nhịp"},
am_anh_gu:             {proj:"shadow_kunai", aoe:"shadow_eclipse",action:"blink_slash",       animLabel:"Ám Ảnh Thuấn Chém Sau Lưng",         mechanicDesc:"Hóa bóng tối lướt nhanh chém phi tiêu hắc ám gây Độc"},
am_tieu_gu:            {proj:"shadow_kunai", aoe:"shadow_eclipse",action:"fan_barrage",       animLabel:"Liên Hoàn Ám Tiêu Xuyên Màn Đêm",    mechanicDesc:"Phóng 3 phi tiêu bóng đêm tốc độ cao, sát thương chí mạng"},
loi_khieu_gu:          {proj:"sound_ring",   aoe:"sonic_ripple",  action:"sonic_pulse",       animLabel:"Lôi Khiếu Sóng Âm Chấn Não",         mechanicDesc:"Gầm thét sóng âm 3 tầng làm Choáng toàn bộ kẻ địch xung quanh"},
quy_dien_hoa_gu:       {proj:"soul_skull",   aoe:"soul_scream",   action:"homing_swarm",      animLabel:"Quỷ Diện Hồn Hỏa Truy Hồn",          mechanicDesc:"Thả 3 đốm Quỷ Hỏa tự truy đuổi, ăn mòn hồn phách & hồi Tinh Thần"},
lang_yen_gu:           {proj:"beast_claw",   aoe:"earth_quake",   action:"summon_wisp",       animLabel:"Triệu Hồi Lang Linh + Hồi Thú Triều",mechanicDesc:"Triệu hồi Lang Linh trợ chiến & cường hóa toàn đội Thú Triều"},
toan_cuc_luc_gu:       {proj:"beast_claw",   aoe:"earth_quake",   action:"beast_charge",      animLabel:"Toàn Lực Dĩ Phó • Tam Thú Hư Ảnh",   mechanicDesc:"Bùng phát 3 đạo Thú Ảnh Lực Đạo húc văng & Choáng hàng loạt"},
hung_luc_gu:           {proj:"beast_claw",   aoe:"earth_quake",   action:"beast_charge",      animLabel:"Hùng Lực Trấn Sơn Thú Ảnh",          mechanicDesc:"Triệu hồi hư ảnh Hắc Hùng lao húc phá giáp cực mạnh"},
bach_thi_gu:           {proj:"beast_claw",   aoe:"earth_quake",   action:"beast_charge",      animLabel:"Bạch Thỉ Xung Phong Phá Trận",       mechanicDesc:"Hư ảnh Bạch Thỉ húc thẳng hất tung & làm Choáng mục tiêu"},
thien_phong_kiem_gu:   {proj:"sword_qi",     aoe:"sword_domain",  action:"orbit_blades",      animLabel:"Thiên Phong Kiếm Vũ Hộ Thân",        mechanicDesc:"Phóng kiếm truy kích & gọi 3 thanh phi kiếm xoay quanh bảo vệ"},
thanh_lien_kiem_gu:    {proj:"sword_qi",     aoe:"sword_domain",  action:"fan_barrage",       animLabel:"Thanh Liên Kiếm Khí Nở Rộ",          mechanicDesc:"Phóng loạt kiếm khí thanh liên cắt rách giáp địch"},
phi_kiem_tien_gu:      {proj:"sword_qi",     aoe:"sword_domain",  action:"fan_barrage",       animLabel:"Bạc Thanh Ngũ Kiếm Truy Sát",        mechanicDesc:"Phóng 5 thanh Phi Kiếm Tiên Cổ tự truy kích xuyên giáp 45%"},
kiem_don_tien_gu:      {proj:"sword_qi",     aoe:"sword_domain",  action:"blink_slash",       animLabel:"Kiếm Độn Hóa Quang + Tam Kiếm Hộ",   mechanicDesc:"Hóa kiếm quang thuấn di để lại 3 thanh phi kiếm truy sát"},
dinh_tien_du_gu:       {proj:"butterfly_beam",aoe:"space_shatter",action:"blink_slash",       animLabel:"Hồ Điệp Ngọc Bích Xuyên Hư Không",   mechanicDesc:"Thuấn di không gian tức thời + nổ vỡ không gian quanh điểm đáp"},
xuan_thu_thien_gu:     {proj:"time_clock",   aoe:"time_dial",     action:"time_shift",        animLabel:"Xuân Thu Đảo Lưu Quang Âm",          mechanicDesc:"Quay ngược thời gian: hồi 32% HP, cắt 24% hồi chiêu & nổ đồng hồ Dao"},
quang_am_phi_nhan_tien_gu:{proj:"time_clock",aoe:"time_dial",     action:"time_shift",        animLabel:"Quang Âm Tam Nhận Cắt Thời Gian",    mechanicDesc:"Phóng 3 lưỡi đao thời gian cực nhanh & giảm hồi chiêu toàn bộ Cổ"},
dang_hon_tien_gu:      {proj:"soul_skull",   aoe:"soul_scream",   action:"sonic_pulse",       animLabel:"Đãng Hồn Sơn Chấn Phách Đại Sóng",   mechanicDesc:"Chấn động linh hồn diện rộng gây Choáng dài & hồi Tinh Thần Lực"},
nghich_luu_ho_than_gu: {proj:"water_wave",   aoe:"dragon_tide",   action:"shield_retaliate",  animLabel:"Nghịch Lưu Hộ Thân Ấn Phản Sóng",    mechanicDesc:"Khoác dòng Nghịch Lưu hộ thuẫn cực dày & bắn sóng phản kích tứ phía"},
cau_thi_van_tien_gu:   {proj:"luck_coin",    aoe:"luck_sun",      action:"luck_blessing",     animLabel:"Cẩu Thỉ Vận Kim Quang Gia Hộ",       mechanicDesc:"Kích hoạt Cự Dương Khí Vận: Chắc chắn Bạo Kích đòn kế + +30 Chiến Ý"},
thai_do_tien_gu:       {proj:"star_comet",   aoe:"star_constellation",action:"flight_dash",   animLabel:"Thái Độ Tiên Cổ Ảo Ảnh Mặt Nạ",      mechanicDesc:"Tạo tàn ảnh đánh lạc hướng + tăng vọt tốc độ & bạo kích"},
thien_co_tien_gu:      {proj:"star_comet",   aoe:"star_constellation",action:"beam_ray",      animLabel:"Thiên Cơ Tinh Trụ Thôi Diễn",        mechanicDesc:"Bắn cột Tinh Quang Thiên Cơ xuyên chiến trường & hồi Tinh Thần"},
tuc_menh_tan_phien_tien_gu:{proj:"luck_coin",aoe:"luck_sun",      action:"beam_ray",          animLabel:"Túc Mệnh Quang Trụ Phán Quyết",      mechanicDesc:"Trụ ánh sáng Túc Mệnh xuyên thấu không thể né, đánh dấu tử vong"},
khong_dong_tien_gu:    {proj:"space_rift",   aoe:"space_shatter", action:"vortex_domain",     animLabel:"Không Động Hắc Hố Xé Không Gian",    mechanicDesc:"Mở lỗ đen Không Động hút gom toàn bộ địch & xé rách không gian"},
bach_vu_duc_gu:        {proj:"wind_blade",   aoe:"wind_vortex",   action:"flight_dash",       animLabel:"Bạch Vũ Dực Lướt Gió + Lông Vũ",     mechanicDesc:"Vỗ cánh lông trắng lướt gió phóng 2 lưỡi phong vũ"},
hac_dieu_duc_gu:       {proj:"shadow_kunai", aoe:"shadow_eclipse",action:"flight_dash",       animLabel:"Hắc Điêu Dực Đột Kích Bóng Đêm",     mechanicDesc:"Cánh đại bàng đen lao nhanh phóng phi tiêu hắc vũ"},
ngu_van_gu:            {proj:"water_wave",   aoe:"lotus_bloom",   action:"flight_dash",       animLabel:"Ngự Vân Lướt Mây Êm Ái",             mechanicDesc:"Đạp mây trắng bay lướt đẩy lùi địch gần"},
huyet_buc_duc_gu:      {proj:"blood_drop",   aoe:"blood_vortex",  action:"flight_dash",       animLabel:"Huyết Bức Dực Lướt Hút Sinh Cơ",     mechanicDesc:"Vỗ cánh dơi đỏ lao vút kèm 2 huyết nhận hút máu"},
ngu_kiem_phi_hanh_gu:  {proj:"sword_qi",     aoe:"sword_domain",  action:"flight_dash",       animLabel:"Ngự Kiếm Xé Gió + Kiếm Khí",         mechanicDesc:"Đạp phi kiếm lướt nhanh phóng chùm kiếm khí sắc bén"},
bang_tinh_duc_gu:      {proj:"ice_lance",    aoe:"frost_nova",    action:"flight_dash",       animLabel:"Băng Tinh Dực Rải Sương Băng",       mechanicDesc:"Vỗ cánh pha lê băng lao nhanh để lại vòng Hàn Sương làm chậm"},
kim_o_phi_duc_gu:      {proj:"fire_orb",     aoe:"flame_inferno", action:"flight_dash",       animLabel:"Kim Ô Phi Dực Lửa Đốt Bầu Trời",     mechanicDesc:"Cánh lửa Kim Ô lao vút để lại dải lửa thiêu đốt"},
can_dau_van_tien_gu:   {proj:"luck_coin",    aoe:"luck_sun",      action:"flight_dash",       animLabel:"Cân Đẩu Vân Kim Quang Vạn Dặm",      mechanicDesc:"Tường vân kim quang lướt cực xa kèm sóng kim quang trấn địch"},
thien_bang_duc_tien_gu:{proj:"wind_blade",   aoe:"luck_sun",      action:"flight_dash",       animLabel:"Thiên Bằng Kim Sí Xé Mây",           mechanicDesc:"Cánh Kim Sí Đại Bằng vỗ gió tạo bão kiếm phong quét địch"},
tinh_ha_phi_do_tien_gu:{proj:"star_comet",   aoe:"star_constellation",action:"flight_dash",   animLabel:"Tinh Hà Phi Độ Dải Ngân Hà",         mechanicDesc:"Lướt theo dải tinh hà thả mưa sao băng truy kích phía sau"},
thanh_lien_dai_gu:         {proj:"wood_leaf",    aoe:"lotus_bloom",        action:"flight_dash",   animLabel:"Thanh Liên Đài 8 Cánh Nở Rộ",        mechanicDesc:"Đạp đài sen ngọc lướt gió kèm nở trận liên hoa đẩy lùi địch"},
ho_lo_ngu_phong_gu:        {proj:"refine_spark", aoe:"cauldron_burst",     action:"flight_dash",   animLabel:"Tửu Hồ Lô Phun Tửu Vụ",              mechanicDesc:"Cưỡi hồ lô lao vút phun sóng tửu hỏa làm chậm & thiêu đốt địch"},
thanh_truc_diep_gu:        {proj:"wood_leaf",    aoe:"wind_vortex",        action:"flight_dash",   animLabel:"Bích Trúc Diệp Lướt Gió",            mechanicDesc:"Đạp lá trúc ngọc lướt cực nhanh phóng chùm lá trúc sắc bén"},
u_minh_cot_duc_gu:         {proj:"bone_spear",   aoe:"bone_cage",          action:"flight_dash",   animLabel:"Bạch Cốt Sí Dực Hồn Hỏa",            mechanicDesc:"Vỗ cánh xương trắng lướt gió phóng song cốt thương xuyên giáp"},
hoa_phuong_duc_gu:         {proj:"fire_orb",     aoe:"flame_inferno",      action:"flight_dash",   animLabel:"Chu Tước Phượng Dực Niết Bàn",       mechanicDesc:"Dang cánh phượng 3 tầng lửa lao vút rải 3 dải lửa thiêu đốt"},
bich_thuy_giao_gu:         {proj:"water_wave",   aoe:"dragon_tide",        action:"flight_dash",   animLabel:"Bích Thủy Ngự Giao Cuộn Sóng",       mechanicDesc:"Cưỡi Thanh Giao Thủy Long lướt sóng phóng đôi thủy lãng làm chậm"},
kiem_tran_ngu_khong_gu:    {proj:"sword_qi",     aoe:"sword_domain",       action:"flight_dash",   animLabel:"Thất Tinh Kiếm Trận Ngự Không",      mechanicDesc:"Đạp 7 thanh phi kiếm lướt vút phóng chùm kiếm khí xuyên giáp"},
thai_cuc_bat_quai_tien_gu: {proj:"star_comet",   aoe:"star_constellation", action:"flight_dash",   animLabel:"Thái Cực Bát Quái Độn Pháp",         mechanicDesc:"Đạp đĩa Thái Cực xoay vút tạo sóng âm dương trấn choáng địch"},
cuu_vi_huyet_ho_tien_gu:   {proj:"blood_drop",   aoe:"blood_vortex",       action:"flight_dash",   animLabel:"Cửu Vĩ Huyết Linh Phi Độn",          mechanicDesc:"7 đuôi hồ ly huyết quang lướt gió phóng huyết nhận hút sinh cơ"},
thoi_khong_luan_tien_gu:   {proj:"time_clock",   aoe:"time_dial",          action:"time_shift",    animLabel:"Thời Không Tinh Luân Độn Pháp",      mechanicDesc:"Tam vòng Thời Không lướt xuyên không gian & giảm 24% hồi chiêu"}
};

const ACTION_DESC_MAP={
single_pierce:     "Đòn xuyên thấu đơn điểm tốc độ cao, phá giáp mục tiêu",
twin_shot:         "Song phát song song áp sát mục tiêu liên hoàn",
fan_barrage:       "Phóng chùm rẽ quạt càn quét nhiều kẻ địch trước mặt",
homing_swarm:      "Thả đàn linh quang tự động truy đuổi mục tiêu",
boomerang_crescent:"Lưỡi liềm xoay chém có khả năng nảy bật sang địch kế cận",
beam_ray:          "Bắn đạo quang trụ xuyên suốt đường thẳng tầm xa",
sky_strike:        "Triệu hồi đòn oanh kích từ trên trời giáng xuống vị trí ngắm",
blink_slash:       "Thuấn di áp sát / xuyên không gian kèm trảm kích diện rộng",
orbit_blades:      "Phóng đòn tấn công kèm triệu hồi phi nhận xoay quanh hộ thân",
vortex_domain:     "Tạo trận vực xoáy hút gom kẻ địch và rút máu liên tục",
chain_lightning:   "Phóng lôi đình nhảy chuyền nhiều mục tiêu gây Choáng",
beast_charge:      "Triệu hồi Thú Ảnh lao húc hất văng & gây Choáng nặng",
summon_wisp:       "Triệu hồi chiến linh trợ chiến & khuếch đại sức mạnh đồng minh",
sonic_pulse:       "Phát sóng chấn động đa tầng đẩy lùi & làm Choáng xung quanh",
time_shift:        "Chi phối Quang Âm: tấn công kèm giảm hồi chiêu các Cổ khác",
blood_siphon:      "Chém sóng huyết quang gây Chảy Máu & hút sinh mệnh hồi phục",
shield_retaliate:  "Kích hoạt hộ thuẫn vững chắc kèm sóng phản chấn đẩy lùi địch",
flight_dash:       "Lướt thân pháp cực nhanh tăng tốc độ & tung đòn dư chấn",
heal_lotus:        "Hồi phục Sinh Mệnh lớn & nở trận hoa sen dưỡng sinh",
essence_forge:     "Tinh luyện phục hồi Chân Nguyên / ôn dưỡng Không Khiếu",
luck_blessing:     "Gia hộ Khí Vận: tăng Chiến Ý & bảo đảm Bạo Kích đòn kế",
recon_sonar:       "Quét sóng trinh sát mở rộng tầm nhìn & lộ điểm yếu địch",
poison_pool:       "Phóng độc vụ để lại đầm lầy ăn mòn rút máu theo thời gian"
};

const ANIM_LABEL_BY_SHAPE={
moon_crescent:"Nguyệt Nhận Lưỡi Liềm",
wind_blade:"Phong Nhận Xoáy Gió",
sword_qi:"Phi Kiếm Xuyên Không",
bone_spear:"Cốt Thương Xoáy Giáp",
ice_lance:"Băng Thương Pha Lê",
fire_orb:"Hỏa Diễm Lưu Tinh",
blood_drop:"Huyết Nhận Khát Máu",
lightning_bolt:"Lôi Đình Tia Chớp",
poison_dart:"Độc Châm Ăn Mòn",
soul_skull:"Quỷ Hỏa Hồn Ảnh",
shadow_kunai:"Ám Ảnh Phi Tiêu",
water_wave:"Thủy Triều Long Lãng",
earth_boulder:"Nham Thạch Trấn Địa",
sound_ring:"Âm Ba Chấn Đãng",
star_comet:"Tinh Quang Lưu Tinh",
space_rift:"Hư Không Liệt Trảm",
time_clock:"Quang Âm Thời Luân",
wood_leaf:"Linh Diệp Mộc Nhận",
gold_needle:"Kim Châm Phá Giáp",
luck_coin:"Kim Vận Thái Dương",
butterfly_beam:"Ngọc Điệp Hư Không",
refine_spark:"Luyện Lô Tinh Hỏa",
beast_claw:"Lực Đạo Thú Trảo"
};

const _GU_PROFILE_CACHE=new Map();

function resolveGuProfile(gu) {
if (!gu) return {projShape:"moon_crescent",aoeStyle:"luck_sun",beamStyle:"star_beam",strikeStyle:"star_drop",actionKind:"single_pierce",primaryColor:"#7ef7f0",secondaryColor:"#ffffff",statusEffect:null,pKind:"spark",animLabel:"Cổ Thuật",mechanicDesc:"Cổ thuật cơ bản"};
const cacheKey=gu.id||gu.name||"gu";
const hit=_GU_PROFILE_CACHE.get(cacheKey);
if (hit) return hit;

const pDef=PATH_DEFAULTS[gu.path]||PATH_DEFAULTS["Phong Đạo"];
const iconic=ICONIC_GU_PROFILES[gu.id];
const h=_hashStr(gu.id||gu.name);

let projShape=(iconic&&iconic.proj)||pDef.proj;
let aoeStyle=(iconic&&iconic.aoe)||pDef.aoe;
let beamStyle=pDef.beam;
let strikeStyle=pDef.strike;
let actionKind=iconic?iconic.action :null;

const nm=(String(gu.id||"") + " " + String(gu.name||"")).toLowerCase();
if (!iconic) {
if (nm.includes("kiem")||nm.includes("kiếm")) {projShape="sword_qi";aoeStyle="sword_domain";strikeStyle="sword_drop";}
else if (nm.includes("nguyet")||nm.includes("nguyệt")) {projShape="moon_crescent";}
else if (nm.includes("cot")||nm.includes("cốt")) {projShape="bone_spear";aoeStyle="bone_cage";}
else if (nm.includes("long")||nm.includes("rồng")) {aoeStyle="dragon_tide";beamStyle="dragon_beam";}
else if (nm.includes("diep")||nm.includes("điệp")) {projShape="butterfly_beam";}
else if (nm.includes("hoa")||nm.includes("hỏa")||nm.includes("viem")||nm.includes("phuong")||nm.includes("phượng")) {projShape="fire_orb";aoeStyle="flame_inferno";}
else if (nm.includes("bang")||nm.includes("băng")||nm.includes("tuyet")||nm.includes("sương")) {projShape="ice_lance";aoeStyle="frost_nova";strikeStyle="ice_pillar";}
else if (nm.includes("loi")||nm.includes("lôi")||nm.includes("dien")||nm.includes("điện")) {projShape="lightning_bolt";aoeStyle="thunder_storm";strikeStyle="lightning_pillar";}
else if (nm.includes("tinh")||nm.includes("sao")) {projShape="star_comet";aoeStyle="star_constellation";strikeStyle="star_drop";}
else if (nm.includes("am")||nm.includes("âm")||nm.includes("cam")||nm.includes("cầm")||nm.includes("chung")||nm.includes("tieu")) {projShape="sound_ring";aoeStyle="sonic_ripple";}
else if (nm.includes("hon")||nm.includes("hồn")||nm.includes("quy")||nm.includes("quỷ")) {projShape="soul_skull";aoeStyle="soul_scream";}
else if (nm.includes("huyet")||nm.includes("huyết")) {projShape="blood_drop";aoeStyle="blood_vortex";}
else if (nm.includes("doc")||nm.includes("độc")) {projShape="poison_dart";aoeStyle="poison_cloud";}
else if (nm.includes("van")||nm.includes("vận")||nm.includes("kim_thiem")||nm.includes("la_ban")) {projShape="luck_coin";aoeStyle="luck_sun";}
else if (nm.includes("lo")||nm.includes("lô")||nm.includes("dinh")||nm.includes("đỉnh")||nm.includes("luyen")) {projShape="refine_spark";aoeStyle="cauldron_burst";}

if (gu.castType==="heal") {
actionKind=gu.path==="Nô Đạo"?"summon_wisp" :(gu.path==="Thời Gian Đạo"?"time_shift" :"heal_lotus");
} else if (gu.castType==="self_buff") {
if (gu.type==="defensive") actionKind="shield_retaliate";
else if (gu.type==="movement") actionKind="flight_dash";
else if (gu.subType==="recon") actionKind="recon_sonar";
else if (gu.subType==="cultivation"||gu.path==="Luyện Đạo") actionKind="essence_forge";
else if (gu.path==="Vận Đạo") actionKind="luck_blessing";
else if (gu.path==="Thời Gian Đạo") actionKind="time_shift";
else if (gu.path==="Nô Đạo") actionKind="summon_wisp";
else actionKind=(h % 2===0)?"orbit_blades" :"shield_retaliate";
} else if (gu.path==="Lực Đạo") {
actionKind=(h % 3===0)?"sonic_pulse" :"beast_charge";
} else if (gu.path==="Lôi Đạo") {
actionKind=(h % 3===0)?"sky_strike" :"chain_lightning";
} else if (gu.path==="Thời Gian Đạo") {
actionKind="time_shift";
} else if (gu.path==="Không Gian Đạo") {
actionKind=(h % 2===0)?"blink_slash" :"vortex_domain";
} else if (gu.path==="Huyết Đạo") {
actionKind="blood_siphon";
} else if (gu.path==="Độc Đạo") {
actionKind=(gu.castType==="projectile")?"homing_swarm" :"poison_pool";
} else if (gu.path==="Âm Đạo") {
actionKind="sonic_pulse";
} else if (gu.path==="Nô Đạo") {
actionKind="summon_wisp";
} else if (gu.castType==="aoe_cursor") {
const aoePool=["sky_strike","vortex_domain","beam_ray","poison_pool"];
actionKind=aoePool[h % aoePool.length];
if (gu.path==="Viêm Đạo"||gu.path==="Trí Đạo"||gu.path==="Thổ Đạo") actionKind="sky_strike";
else if (gu.path==="Phong Đạo"||gu.path==="Thủy Đạo") actionKind="vortex_domain";
} else if (gu.castType==="aoe_self") {
actionKind=(h % 2===0)?"sonic_pulse" :"orbit_blades";
} else {
const projPool=["twin_shot","fan_barrage","homing_swarm","boomerang_crescent","beam_ray","orbit_blades","single_pierce"];
actionKind=projPool[h % projPool.length];
}
}

const primaryColor=gu.projectileColor||gu.visualColor||pDef.c1;
const secondaryColor=pDef.c2;
const statusEffect=pDef.status;
const pKind=pDef.pKind||"spark";
const animLabel=(iconic&&iconic.animLabel)||`${ANIM_LABEL_BY_SHAPE[projShape]||"Linh Quang"} • ${gu.path||"Cổ Đạo"}`;
const mechanicDesc=(iconic&&iconic.mechanicDesc)||ACTION_DESC_MAP[actionKind]||"Thi triển uy năng đặc trưng của Cổ Trùng";

const prof={
projShape,aoeStyle,beamStyle,strikeStyle,actionKind,
primaryColor,secondaryColor,statusEffect,pKind,animLabel,mechanicDesc
};
_GU_PROFILE_CACHE.set(cacheKey,prof);
return prof;
}

const KILLER_VISUAL_MAP={
crescent_barrage:  {proj:"moon_crescent",aoe:"luck_sun",      beam:"star_beam",   strike:"star_drop"},
wind_tornado:      {proj:"wind_blade",   aoe:"wind_vortex",   beam:"sword_beam",  strike:"meteor"},
beast_stampede:    {proj:"beast_claw",   aoe:"earth_quake",   beam:"flame_beam",  strike:"earth_rock"},
bone_spear_rain:   {proj:"bone_spear",   aoe:"bone_cage",     beam:"sword_beam",  strike:"bone_spike"},
sword_formation:   {proj:"sword_qi",     aoe:"sword_domain",  beam:"sword_beam",  strike:"sword_drop"},
sword_rain:        {proj:"sword_qi",     aoe:"sword_domain",  beam:"sword_beam",  strike:"sword_drop"},
fire_meteor:       {proj:"fire_orb",     aoe:"flame_inferno", beam:"flame_beam",  strike:"meteor"},
flame_phoenix:     {proj:"fire_orb",     aoe:"flame_inferno", beam:"flame_beam",  strike:"meteor"},
frost_lance:       {proj:"ice_lance",    aoe:"frost_nova",    beam:"sword_beam",  strike:"ice_pillar"},
ice_blizzard:      {proj:"ice_lance",    aoe:"frost_nova",    beam:"sword_beam",  strike:"ice_pillar"},
thunder_chain:     {proj:"lightning_bolt",aoe:"thunder_storm",beam:"thunder_beam",strike:"lightning_pillar"},
poison_miasma:     {proj:"poison_dart",  aoe:"poison_cloud",  beam:"soul_beam",   strike:"meteor"},
blood_wave:        {proj:"blood_drop",   aoe:"blood_vortex",  beam:"flame_beam",  strike:"meteor"},
blood_drain_wave:  {proj:"blood_drop",   aoe:"blood_vortex",  beam:"flame_beam",  strike:"meteor"},
fortress_aegis:    {proj:"gold_needle",  aoe:"earth_quake",   beam:"star_beam",   strike:"earth_rock"},
soul_howl_wave:    {proj:"soul_skull",   aoe:"soul_scream",   beam:"soul_beam",   strike:"lightning_pillar"},
water_torrent:     {proj:"water_wave",   aoe:"dragon_tide",   beam:"dragon_beam", strike:"ice_pillar"},
dash_blitz:        {proj:"wind_blade",   aoe:"wind_vortex",   beam:"sword_beam",  strike:"meteor"},
shadow_barrage:    {proj:"shadow_kunai", aoe:"shadow_eclipse",beam:"soul_beam",   strike:"bone_spike"},
shadow_step_strike:{proj:"shadow_kunai", aoe:"shadow_eclipse",beam:"soul_beam",   strike:"bone_spike"},
sonic_wave:        {proj:"sound_ring",   aoe:"sonic_ripple",  beam:"star_beam",   strike:"lightning_pillar"},
star_meteor_rain:  {proj:"star_comet",   aoe:"star_constellation",beam:"star_beam",strike:"star_drop"},
star_meteor:       {proj:"star_comet",   aoe:"star_constellation",beam:"star_beam",strike:"star_drop"},
vitality_domain:   {proj:"wood_leaf",    aoe:"lotus_bloom",   beam:"star_beam",   strike:"earth_rock"},
essence_burst:     {proj:"refine_spark", aoe:"cauldron_burst",beam:"flame_beam",  strike:"meteor"},
space_rift_slash:  {proj:"space_rift",   aoe:"space_shatter", beam:"sword_beam",  strike:"star_drop"},
time_river_storm:  {proj:"time_clock",   aoe:"time_dial",     beam:"time_beam",   strike:"star_drop"}
};

function resolveKillerMoveVisuals(move,profile) {
const dt=(profile&&profile.deliveryType)||"crescent_barrage";
return KILLER_VISUAL_MAP[dt]||PATH_DEFAULTS[(move&&move.path)||"Quang Đạo"]||KILLER_VISUAL_MAP.crescent_barrage;
}

const GU_HOUSE_VISUALS={
bach_cot_xa:           {proj:"bone_spear",    aoe:"bone_cage",     beam:"sword_beam",  strike:"bone_spike",     aura:"bone_orbit",    passiveName:"Cốt Giáp Phản Chấn"},
thanh_moc_linh_cu:     {proj:"wood_leaf",     aoe:"lotus_bloom",   beam:"star_beam",   strike:"earth_rock",     aura:"leaf_drift",    passiveName:"Sinh Cơ Dưỡng Hồn"},
huyet_ha_xa:           {proj:"blood_drop",    aoe:"blood_vortex",  beam:"flame_beam",  strike:"meteor",         aura:"blood_wake",    passiveName:"Huyết Hải Phệ Sinh"},
han_suong_bang_dien:   {proj:"ice_lance",     aoe:"frost_nova",    beam:"sword_beam",  strike:"ice_pillar",     aura:"frost_hex",     passiveName:"Hàn Sương Lĩnh Vực"},
can_thuy_lau_dai:      {proj:"water_wave",    aoe:"dragon_tide",   beam:"dragon_beam", strike:"ice_pillar",     aura:"water_mirror",  passiveName:"Thủy Kính Phản Chiếu"},
kinh_hong_loan_dau_dai:{proj:"lightning_bolt",aoe:"thunder_storm", beam:"thunder_beam",strike:"lightning_pillar",aura:"thunder_fire", passiveName:"Lôi Hỏa Chiến Ý"},
dong_hai_long_cung:    {proj:"water_wave",    aoe:"dragon_tide",   beam:"dragon_beam", strike:"lightning_pillar",aura:"dragon_coil",  passiveName:"Long Uy Hộ Thể"},
u_minh_hon_dien:       {proj:"soul_skull",    aoe:"soul_scream",   beam:"soul_beam",   strike:"lightning_pillar",aura:"soul_lanterns",passiveName:"Thực Hồn Dưỡng Tâm"},
chan_duong_lau:        {proj:"luck_coin",     aoe:"luck_sun",      beam:"time_beam",   strike:"star_drop",      aura:"sun_rays",      passiveName:"Cự Dương Khí Vận"},
van_kiem_tien_dien:    {proj:"sword_qi",      aoe:"sword_domain",  beam:"sword_beam",  strike:"sword_drop",     aura:"sword_orbit",   passiveName:"Vạn Kiếm Hộ Chủ"}
};

function resolveGuHouseVisuals(houseId) {
return GU_HOUSE_VISUALS[houseId]||GU_HOUSE_VISUALS.bach_cot_xa;
}

// ==============================================================================
// 1. TAPERED LUMINOUS RIBBON TRAIL FOR PROJECTILES (Additive Energy Wake!)
// ==============================================================================
function drawProjectileTrail(ctx,p,camX,camY) {
const fx=_getFxRank();
if (fx<=1) return;
const tr=p.trail;
if (!tr||tr.length<2) return;
const n=tr.length;
const col=p.color||"#7ef7f0";
const baseW=Math.max(4,Math.min(18,(p.radius||14)*0.68));
ctx.save();
if (fx>=3) ctx.globalCompositeOperation="lighter";
ctx.lineCap="round";
// Tapered outer colored energy ribbon
for (let k=1;k<n;k++) {
const f=k / (n - 1);
ctx.globalAlpha=f*f*0.48;
ctx.strokeStyle=col;
ctx.lineWidth=baseW*f;
ctx.beginPath();
ctx.moveTo(tr[k - 1].x - camX,tr[k - 1].y - camY);
ctx.lineTo(tr[k].x - camX,tr[k].y - camY);
ctx.stroke();
}
// Bright hot-white core filament on high/medium FX
if (fx>=1) {
for (let k=Math.max(1,n - 4);k<n;k++) {
const f=k / (n - 1);
ctx.globalAlpha=f*f*0.65;
ctx.strokeStyle="#ffffff";
ctx.lineWidth=Math.max(1.4,baseW*0.32*f);
ctx.beginPath();
ctx.moveTo(tr[k - 1].x - camX,tr[k - 1].y - camY);
ctx.lineTo(tr[k].x - camX,tr[k].y - camY);
ctx.stroke();
}
}
ctx.restore();
}

// ==============================================================================
// 2. CINEMA-GRADE 23 VECTOR PROJECTILES (BLOOM + MULTI-LAYER CORE + MOTION!)
// ==============================================================================
function drawProjectile(ctx,p,sx,sy,ang,t) {
const fx=_getFxRank();
const col=p.color||"#7ef7f0";
if (fx===0) {
const r0=Math.max(4,Math.min(12,(p.radius||12)*0.55));
ctx.fillStyle=col;
ctx.beginPath();ctx.arc(sx,sy,r0,0,Math.PI*2);ctx.fill();
return;
}
const shape=p.vfxShape||(PATH_DEFAULTS[p.path]&&PATH_DEFAULTS[p.path].proj)||"moon_crescent";
const r=Math.max(7,p.radius||15);

ctx.save();
ctx.translate(sx,sy);

// Additive Energy Aura Bloom around projectile head
if (fx>=2) {
ctx.save();
if (fx>=3) ctx.globalCompositeOperation="lighter";
ctx.globalAlpha=fx>=2?0.36 :0.24;
ctx.fillStyle=col;
ctx.beginPath();ctx.arc(0,0,r*1.28,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=0.22;
ctx.fillStyle="#ffffff";
ctx.beginPath();ctx.arc(0,0,r*0.68,0,Math.PI*2);ctx.fill();
ctx.restore();
}

ctx.rotate(ang);

if (shape==="sword_qi") {
// Multi-layer Immortal Flying Sword + Trailing Edge Wake!
ctx.fillStyle=col;ctx.globalAlpha=0.35;
ctx.beginPath();ctx.moveTo(r*1.6,0);ctx.lineTo(-r*1.3,-r*0.58);ctx.lineTo(-r*0.7,0);ctx.lineTo(-r*1.3,r*0.58);ctx.closePath();ctx.fill();
ctx.globalAlpha=1;
ctx.fillStyle="#e8fbff";ctx.strokeStyle=col;ctx.lineWidth=1.6;
ctx.beginPath();
ctx.moveTo(r*1.55,0);ctx.lineTo(r*0.4,-r*0.30);ctx.lineTo(-r*0.85,-r*0.20);
ctx.lineTo(-r*0.85,r*0.20);ctx.lineTo(r*0.4,r*0.30);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";
ctx.beginPath();ctx.moveTo(-r*0.75,-r*0.56);ctx.lineTo(-r*0.98,-r*0.42);ctx.lineTo(-r*0.98,r*0.42);ctx.lineTo(-r*0.75,r*0.56);ctx.closePath();ctx.fill();
ctx.fillStyle="#24303e";ctx.fillRect(-r*1.32,-r*0.12,r*0.42,r*0.24);
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.arc(-r*1.36,0,r*0.18,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.5;
ctx.beginPath();ctx.moveTo(-r*0.68,0);ctx.lineTo(r*1.32,0);ctx.stroke();
} else if (shape==="bone_spear") {
// Jagged Ivory Bone Lance with Cyan Soulfire Wake
ctx.fillStyle="rgba(126,247,240,0.28)";
ctx.beginPath();ctx.moveTo(r*1.55,0);ctx.lineTo(-r*1.2,-r*0.52);ctx.lineTo(-r*1.2,r*0.52);ctx.closePath();ctx.fill();
ctx.fillStyle="#f2f6fa";ctx.strokeStyle="#6a7b8c";ctx.lineWidth=1.35;
ctx.beginPath();
ctx.moveTo(r*1.5,0);ctx.lineTo(r*0.4,-r*0.38);ctx.lineTo(0,-r*0.18);ctx.lineTo(-r*0.38,-r*0.42);
ctx.lineTo(-r*0.8,-r*0.22);ctx.lineTo(-r*1.25,0);ctx.lineTo(-r*0.8,r*0.22);ctx.lineTo(-r*0.38,r*0.42);
ctx.lineTo(0,r*0.18);ctx.lineTo(r*0.4,r*0.38);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.3;
ctx.beginPath();ctx.moveTo(-r*0.95,0);ctx.lineTo(r*1.28,0);ctx.stroke();
} else if (shape==="ice_lance") {
// Faceted Glacial Crystal Lance + Shatter Prisms
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.45;
ctx.beginPath();
ctx.moveTo(r*1.5,0);ctx.lineTo(r*0.35,-r*0.48);ctx.lineTo(-r*0.35,-r*0.26);ctx.lineTo(-r*1.15,-r*0.32);
ctx.lineTo(-r*1.35,0);ctx.lineTo(-r*1.15,r*0.32);ctx.lineTo(-r*0.35,r*0.26);ctx.lineTo(r*0.35,r*0.48);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="rgba(255,255,255,0.75)";
ctx.beginPath();ctx.moveTo(r*1.38,0);ctx.lineTo(r*0.25,-r*0.26);ctx.lineTo(-r*0.85,0);ctx.closePath();ctx.fill();
ctx.fillStyle="#ffffff";
ctx.beginPath();ctx.arc(-r*0.65,-r*0.58,2.2,0,Math.PI*2);ctx.arc(-r*0.5,r*0.56,1.8,0,Math.PI*2);ctx.fill();
} else if (shape==="fire_orb") {
// Dual-Layer Blazing Phoenix Fire Comet with Whipping Tail!
const fl=Math.sin(t*22 + sx*0.1)*r*0.24;
ctx.fillStyle="rgba(255,80,20,0.68)";
ctx.beginPath();
ctx.moveTo(-r*1.85,fl);
ctx.quadraticCurveTo(-r*0.5,-r*1.02,r*0.52,-r*0.62);
ctx.arc(r*0.38,0,r*0.64,-Math.PI*0.5,Math.PI*0.5);
ctx.quadraticCurveTo(-r*0.5,r*1.02,-r*1.85,fl);
ctx.closePath();ctx.fill();
ctx.fillStyle=col;
ctx.beginPath();
ctx.moveTo(-r*1.35,-fl*0.6);
ctx.quadraticCurveTo(-r*0.35,-r*0.72,r*0.45,-r*0.46);
ctx.arc(r*0.38,0,r*0.48,-Math.PI*0.5,Math.PI*0.5);
ctx.quadraticCurveTo(-r*0.35,r*0.72,-r*1.35,-fl*0.6);
ctx.closePath();ctx.fill();
ctx.fillStyle="#fffbe0";ctx.beginPath();ctx.arc(r*0.38,0,r*0.28,0,Math.PI*2);ctx.fill();
} else if (shape==="blood_drop") {
// Crimson Blood Crescent Scythe + Trailing Blood Droplets
ctx.fillStyle="rgba(160,10,24,0.55)";
ctx.beginPath();ctx.arc(0,0,r*1.05,-Math.PI*0.58,Math.PI*0.58,false);ctx.arc(-r*0.45,0,r*0.75,Math.PI*0.45,-Math.PI*0.45,true);ctx.closePath();ctx.fill();
ctx.fillStyle=col;ctx.strokeStyle="#ff99a8";ctx.lineWidth=1.35;
ctx.beginPath();
ctx.moveTo(r*1.25,0);
ctx.quadraticCurveTo(r*0.3,-r*0.88,-r*0.95,-r*0.45);
ctx.quadraticCurveTo(-r*0.35,0,-r*0.95,r*0.45);
ctx.quadraticCurveTo(r*0.3,r*0.88,r*1.25,0);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffe0e5";ctx.beginPath();ctx.arc(r*0.45,-r*0.14,r*0.18,0,Math.PI*2);ctx.fill();
ctx.fillStyle=col;ctx.beginPath();ctx.arc(-r*1.1,-r*0.3,2.3,0,Math.PI*2);ctx.arc(-r*1.25,r*0.25,1.8,0,Math.PI*2);ctx.fill();
} else if (shape==="wind_blade") {
// High-Speed Spinning 3-Scythe Emerald Cyclone Disc
ctx.rotate(t*13);
ctx.strokeStyle="rgba(180,255,230,0.45)";ctx.lineWidth=2.0;
ctx.beginPath();ctx.arc(0,0,r*0.92,0,Math.PI*2);ctx.stroke();
for (let k=0;k<3;k++) {
ctx.rotate((Math.PI*2)/3);
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.1;
ctx.beginPath();
ctx.moveTo(0,0);
ctx.quadraticCurveTo(r*0.8,-r*0.78,r*1.12,0);
ctx.quadraticCurveTo(r*0.52,-r*0.22,0,0);
ctx.closePath();ctx.fill();ctx.stroke();
}
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,0,r*0.22,0,Math.PI*2);ctx.fill();
} else if (shape==="lightning_bolt") {
// Multi-Segment Crackling Plasma Spear
const j1=Math.sin(t*36 + sy)*r*0.32;
const j2=Math.cos(t*42 + sx)*r*0.32;
ctx.lineCap="round";ctx.lineJoin="round";
ctx.strokeStyle=col;ctx.lineWidth=5.8;ctx.globalAlpha=0.55;
ctx.beginPath();ctx.moveTo(-r*1.35,0);ctx.lineTo(-r*0.55,j1);ctx.lineTo(r*0.15,-j2);ctx.lineTo(r*0.75,j1*0.6);ctx.lineTo(r*1.35,0);ctx.stroke();
ctx.globalAlpha=1;ctx.strokeStyle="#ffffff";ctx.lineWidth=2.1;ctx.stroke();
ctx.strokeStyle=col;ctx.lineWidth=1.4;
ctx.beginPath();ctx.moveTo(-r*0.55,j1);ctx.lineTo(-r*0.15,j1 + r*0.42);ctx.moveTo(r*0.15,-j2);ctx.lineTo(r*0.55,-j2 - r*0.38);ctx.stroke();
} else if (shape==="poison_dart") {
// Venom Fang Needle + Swirling Acid Bubbles
ctx.fillStyle=col;ctx.strokeStyle="#c8ff85";ctx.lineWidth=1.35;
ctx.beginPath();ctx.moveTo(r*1.35,0);ctx.lineTo(0,-r*0.38);ctx.lineTo(-r*1.05,0);ctx.lineTo(0,r*0.38);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#d6ff99";ctx.beginPath();ctx.moveTo(r*1.2,0);ctx.lineTo(r*0.1,-r*0.14);ctx.lineTo(-r*0.5,0);ctx.lineTo(r*0.1,r*0.14);ctx.closePath();ctx.fill();
ctx.fillStyle="#a3ff47";
ctx.beginPath();ctx.arc(-r*0.75,-r*0.42,2.8,0,Math.PI*2);ctx.arc(-r*1.12,r*0.32,2.2,0,Math.PI*2);ctx.arc(-r*1.38,-r*0.08,1.7,0,Math.PI*2);ctx.fill();
} else if (shape==="soul_skull") {
// Spectral Wraith Skull Comet with Glowing Eyes & Wispy Tail
const w=Math.sin(t*15 + sx*0.2)*4;
ctx.fillStyle="rgba(160,80,255,0.45)";
ctx.beginPath();ctx.moveTo(-r*1.75,w);ctx.quadraticCurveTo(-r*0.4,-r*0.95,r*0.48,-r*0.62);ctx.arc(r*0.35,0,r*0.65,-Math.PI*0.5,Math.PI*0.5);ctx.quadraticCurveTo(-r*0.4,r*0.95,-r*1.75,w);ctx.closePath();ctx.fill();
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(-r*1.25,-w*0.5);ctx.quadraticCurveTo(-r*0.25,-r*0.65,r*0.42,-r*0.48);ctx.arc(r*0.32,0,r*0.50,-Math.PI*0.5,Math.PI*0.5);ctx.quadraticCurveTo(-r*0.25,r*0.65,-r*1.25,-w*0.5);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#0d041a";
ctx.beginPath();ctx.arc(r*0.44,-r*0.18,r*0.15,0,Math.PI*2);ctx.arc(r*0.44,r*0.18,r*0.15,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#7ef7f0";
ctx.beginPath();ctx.arc(r*0.46,-r*0.18,r*0.07,0,Math.PI*2);ctx.arc(r*0.46,r*0.18,r*0.07,0,Math.PI*2);ctx.fill();
} else if (shape==="shadow_kunai") {
// Spinning Eclipse Star-Blade with Violet Core
ctx.fillStyle="#0e111a";ctx.strokeStyle=col;ctx.lineWidth=1.7;
ctx.beginPath();
ctx.moveTo(r*1.4,0);ctx.lineTo(r*0.22,-r*0.28);ctx.lineTo(0,-r*0.65);ctx.lineTo(-r*0.28,-r*0.22);
ctx.lineTo(-r*1.05,0);ctx.lineTo(-r*0.28,r*0.22);ctx.lineTo(0,r*0.65);ctx.lineTo(r*0.22,r*0.28);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#e0a8ff";ctx.beginPath();ctx.arc(0,0,r*0.22,0,Math.PI*2);ctx.fill();
} else if (shape==="water_wave") {
// Multi-Crest Surging Dragon-Tide Wave with Foam Sparkles
ctx.fillStyle=col;ctx.strokeStyle="#e6fbff";ctx.lineWidth=1.6;
ctx.beginPath();
ctx.arc(0,0,r*1.02,-Math.PI*0.56,Math.PI*0.56,false);
ctx.quadraticCurveTo(-r*0.1,r*0.42,-r*0.78,r*0.12);
ctx.quadraticCurveTo(-r*0.42,0,-r*0.78,-r*0.12);
ctx.quadraticCurveTo(-r*0.1,-r*0.42,0,-r*1.02);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.8;
ctx.beginPath();ctx.arc(r*0.12,0,r*0.78,-Math.PI*0.42,Math.PI*0.42);ctx.stroke();
} else if (shape==="earth_boulder") {
// Rotating Magma-Cracked Mountain Boulder
ctx.rotate(t*6.5);
ctx.fillStyle=col;ctx.strokeStyle="#2b1b0a";ctx.lineWidth=1.6;
ctx.beginPath();
for (let k=0;k<8;k++) {
const a=(k*Math.PI)/4;
const rr=r*(k%2===0?0.95 :0.70);
if (k===0) ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);else ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);
}
ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffd700";ctx.lineWidth=1.2;
ctx.beginPath();ctx.moveTo(-r*0.4,-r*0.3);ctx.lineTo(r*0.1,r*0.1);ctx.lineTo(r*0.45,-r*0.2);ctx.stroke();
} else if (shape==="sound_ring") {
// Quad Harmonic Sonic Shockwave Arcs
ctx.lineCap="round";
for (let k=0;k<4;k++) {
ctx.strokeStyle=(k % 2===0)?col :"#ffffff";
ctx.lineWidth=3.0 - k*0.45;
ctx.globalAlpha=1 - k*0.18;
ctx.beginPath();ctx.arc(-r*0.15 - k*r*0.28,0,r*(1.05 - k*0.18),-0.82,0.82);ctx.stroke();
}
ctx.globalAlpha=1;
} else if (shape==="star_comet") {
// Radiant 8-Ray Celestial Star Comet
ctx.rotate(t*4);
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.25;
ctx.beginPath();
for (let k=0;k<8;k++) {
const a=(k*Math.PI)/4;
const rr=(k%2===0)?r*1.12 :r*0.34;
if (k===0) ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);else ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);
}
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,0,r*0.26,0,Math.PI*2);ctx.fill();
} else if (shape==="space_rift") {
// Fracturing Dimensional Void Blade with Starlight Seams
ctx.fillStyle="#070414";ctx.strokeStyle=col;ctx.lineWidth=2.5;
ctx.beginPath();
ctx.moveTo(r*1.48,0);ctx.lineTo(r*0.3,-r*0.48);ctx.lineTo(-r*0.4,-r*0.25);ctx.lineTo(-r*1.32,0);
ctx.lineTo(-r*0.4,r*0.25);ctx.lineTo(r*0.3,r*0.48);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.3;
ctx.beginPath();ctx.moveTo(-r*1.05,0);ctx.lineTo(r*1.25,0);ctx.moveTo(0,-r*0.36);ctx.lineTo(r*0.22,r*0.36);ctx.stroke();
} else if (shape==="time_clock") {
// Rotating Golden Chrono-Gear & Twin Clock Hands
ctx.fillStyle="rgba(26,20,6,0.72)";ctx.strokeStyle=col;ctx.lineWidth=2.2;
ctx.beginPath();ctx.arc(0,0,r*0.82,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.2;
for (let k=0;k<6;k++) {
const a=t*2 + (k*Math.PI)/3;
ctx.beginPath();ctx.moveTo(Math.cos(a)*r*0.72,Math.sin(a)*r*0.72);ctx.lineTo(Math.cos(a)*r*0.96,Math.sin(a)*r*0.96);ctx.stroke();
}
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.6;
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(t*9)*r*0.64,Math.sin(t*9)*r*0.64);ctx.moveTo(0,0);ctx.lineTo(Math.cos(-t*3)*r*0.44,Math.sin(-t*3)*r*0.44);ctx.stroke();
} else if (shape==="wood_leaf") {
// Emerald Spirit Leaf Razor with Golden Veins
ctx.fillStyle=col;ctx.strokeStyle="#eafff5";ctx.lineWidth=1.3;
ctx.beginPath();ctx.moveTo(r*1.3,0);ctx.quadraticCurveTo(r*0.22,-r*0.68,-r*1.08,0);ctx.quadraticCurveTo(r*0.22,r*0.68,r*1.3,0);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#fff5b8";ctx.lineWidth=1.1;
ctx.beginPath();ctx.moveTo(-r*0.88,0);ctx.lineTo(r*1.08,0);ctx.moveTo(-r*0.2,0);ctx.lineTo(r*0.18,-r*0.32);ctx.moveTo(-r*0.2,0);ctx.lineTo(r*0.18,r*0.32);ctx.stroke();
} else if (shape==="gold_needle") {
// Piercing Golden Needle with Sonic Ring Collar
ctx.fillStyle="#ffd700";ctx.strokeStyle="#ffffff";ctx.lineWidth=1.15;
ctx.beginPath();ctx.moveTo(r*1.65,0);ctx.lineTo(-r*0.8,-r*0.24);ctx.lineTo(-r*1.2,0);ctx.lineTo(-r*0.8,r*0.24);ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#fff5b8";ctx.lineWidth=1.5;
ctx.beginPath();ctx.ellipse(r*0.2,0,r*0.18,r*0.52,0,0,Math.PI*2);ctx.stroke();
} else if (shape==="luck_coin") {
// Radiant Spinning Fortune Coin + 4 Golden Rays
ctx.rotate(t*8);
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.5;
ctx.beginPath();ctx.arc(0,0,r*0.82,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#4a2c04";ctx.fillRect(-r*0.24,-r*0.24,r*0.48,r*0.48);
ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.3;
for (let k=0;k<4;k++) {const a=(k*Math.PI)/2;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*0.84,Math.sin(a)*r*0.84);ctx.lineTo(Math.cos(a)*r*1.18,Math.sin(a)*r*1.18);ctx.stroke();}
} else if (shape==="butterfly_beam") {
// Luminous Flapping Jade Immortal Butterfly!
const fl=0.55 + Math.abs(Math.sin(t*16))*0.55;
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.2;
ctx.beginPath();
ctx.ellipse(r*0.22,-r*0.54*fl,r*0.66,r*0.40*fl,-0.32,0,Math.PI*2);
ctx.ellipse(r*0.22,r*0.54*fl,r*0.66,r*0.40*fl,0.32,0,Math.PI*2);
ctx.ellipse(-r*0.35,-r*0.36*fl,r*0.42,r*0.26*fl,0.4,0,Math.PI*2);
ctx.ellipse(-r*0.35,r*0.36*fl,r*0.42,r*0.26*fl,-0.4,0,Math.PI*2);
ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.beginPath();ctx.ellipse(0,0,r*0.65,r*0.16,0,0,Math.PI*2);ctx.fill();
} else if (shape==="refine_spark") {
// Blazing Cauldron Alchemy Star-Rune
ctx.rotate(t*6);
ctx.fillStyle=col;ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.45;
ctx.beginPath();ctx.moveTo(r*1.15,0);ctx.lineTo(0,-r*0.72);ctx.lineTo(-r*1.15,0);ctx.lineTo(0,r*0.72);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,0,r*0.28,0,Math.PI*2);ctx.fill();
} else if (shape==="beast_claw") {
// Savage Multi-Layer Energy Claw Slash
ctx.lineCap="round";
for (const oy of [-r*0.48,0,r*0.48]) {
ctx.strokeStyle=col;ctx.lineWidth=4.2;ctx.globalAlpha=0.58;
ctx.beginPath();ctx.moveTo(-r*0.75,oy);ctx.quadraticCurveTo(r*0.2,oy - r*0.18,r*1.12,oy*0.62);ctx.stroke();
ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.6;ctx.globalAlpha=1;ctx.stroke();
}
} else {
// High-Craft Luminous Twin-Rim Moonblade Crescent!
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.5;
ctx.beginPath();
ctx.arc(0,0,r*0.98,-Math.PI*0.54,Math.PI*0.54,false);
ctx.arc(-r*0.36,0,r*0.72,Math.PI*0.40,-Math.PI*0.40,true);
ctx.closePath();ctx.fill();ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=2.0;
ctx.beginPath();ctx.arc(r*0.08,0,r*0.86,-Math.PI*0.42,Math.PI*0.42);ctx.stroke();
}
ctx.restore();
}

// ==============================================================================
// 3. 4-LAYER ROTATING DAO MANDALA / AOE / GROUND DOMAIN (18 UNIQUE STYLES!)
// ==============================================================================
function _drawMandala(ctx,style,sx,sy,r,col,alpha,t,prog) {
const fx=_getFxRank();
if (fx===0) {
ctx.globalAlpha=alpha*0.20;
ctx.fillStyle=col;
ctx.beginPath();ctx.arc(sx,sy,r,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=alpha*0.55;
ctx.strokeStyle=col;ctx.lineWidth=1.2;
ctx.stroke();
ctx.globalAlpha=1;
return;
}
if (fx===1) {
ctx.globalAlpha=alpha*0.24;
ctx.fillStyle=col;
ctx.beginPath();ctx.arc(sx,sy,r,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=alpha*0.72;
ctx.strokeStyle=col;ctx.lineWidth=1.8;
ctx.stroke();
ctx.globalAlpha=1;
return;
}
ctx.save();
ctx.translate(sx,sy);

// Layer 1: Soft Luminous Energy Base + Expanding Shockwave Rim
ctx.globalAlpha=alpha*0.26;
ctx.fillStyle=col;
ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=alpha*0.18;
ctx.fillStyle="#ffffff";
ctx.beginPath();ctx.arc(0,0,r*0.56,0,Math.PI*2);ctx.fill();

if (fx>=3) ctx.globalCompositeOperation="lighter";

// Layer 2: Dual Counter-Rotating Outer Runic Ring with 8 Energy Nodes
ctx.globalAlpha=alpha*0.92;
ctx.strokeStyle=col;ctx.lineWidth=2.6;
ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.globalAlpha=alpha*0.55;ctx.lineWidth=1.2;
ctx.beginPath();ctx.arc(0,0,r*0.91,0,Math.PI*2);ctx.stroke();

if (fx>=1) {
ctx.save();
ctx.rotate(t*0.75);
ctx.fillStyle="#ffffff";ctx.globalAlpha=alpha*0.82;
for (let k=0;k<8;k++) {
const a=(k*Math.PI)/4;
ctx.beginPath();ctx.arc(Math.cos(a)*r*0.955,Math.sin(a)*r*0.955,2.4,0,Math.PI*2);ctx.fill();
}
ctx.restore();
}

// Layer 3: Bespoke Counter-Rotating Inner Dao Pattern!
ctx.save();
ctx.globalAlpha=alpha*0.90;
if (style==="lotus_bloom") {
ctx.rotate(t*0.65);
ctx.strokeStyle="#d8fff0";ctx.lineWidth=1.7;
for (let k=0;k<8;k++) {
ctx.rotate(Math.PI*0.25);
ctx.beginPath();ctx.moveTo(0,r*0.18);ctx.quadraticCurveTo(r*0.28,r*0.62,0,r*0.95);ctx.quadraticCurveTo(-r*0.28,r*0.62,0,r*0.18);ctx.stroke();
}
ctx.rotate(-t*1.2);
ctx.fillStyle="#ffd700";ctx.globalAlpha=alpha*0.65;
ctx.beginPath();ctx.arc(0,0,r*0.16,0,Math.PI*2);ctx.fill();
} else if (style==="frost_nova") {
ctx.rotate(-t*0.55);
ctx.strokeStyle="#e6fbff";ctx.lineWidth=2.0;
for (let k=0;k<6;k++) {
ctx.rotate(Math.PI/3);
ctx.beginPath();
ctx.moveTo(0,0);ctx.lineTo(0,r*0.96);
ctx.moveTo(-r*0.18,r*0.46);ctx.lineTo(0,r*0.62);ctx.lineTo(r*0.18,r*0.46);
ctx.moveTo(-r*0.15,r*0.70);ctx.lineTo(0,r*0.84);ctx.lineTo(r*0.15,r*0.70);
ctx.stroke();
}
ctx.beginPath();
for (let k=0;k<6;k++) {const a=(k*Math.PI)/3;if (k===0) ctx.moveTo(Math.cos(a)*r*0.46,Math.sin(a)*r*0.46);else ctx.lineTo(Math.cos(a)*r*0.46,Math.sin(a)*r*0.46);}
ctx.closePath();ctx.stroke();
} else if (style==="flame_inferno") {
ctx.rotate(t*1.4);
ctx.strokeStyle="#ffd700";ctx.lineWidth=2.1;
ctx.beginPath();
for (let k=0;k<16;k++) {
const a=(k*Math.PI)/8;
const rr=(k%2===0)?r*1.04 :r*0.64;
if (k===0) ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);else ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);
}
ctx.closePath();ctx.stroke();
ctx.rotate(-t*2.4);
ctx.strokeStyle="#ff5722";ctx.lineWidth=1.6;
ctx.beginPath();ctx.arc(0,0,r*0.48,0,Math.PI*2);ctx.stroke();
} else if (style==="blood_vortex"||style==="wind_vortex"||style==="dragon_tide") {
ctx.rotate(t*2.2);
ctx.strokeStyle="#ffffff";ctx.lineWidth=2.2;ctx.lineCap="round";
const arms=style==="dragon_tide"?2 :4;
for (let k=0;k<arms;k++) {
ctx.rotate((Math.PI*2)/arms);
ctx.beginPath();
ctx.moveTo(r*0.12,0);
ctx.bezierCurveTo(r*0.38,-r*0.48,r*0.78,-r*0.36,r*0.92,r*0.18);
ctx.stroke();
}
} else if (style==="sword_domain") {
ctx.rotate(t*0.9);
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.8;
for (let k=0;k<8;k++) {
ctx.rotate(Math.PI*0.25);
ctx.beginPath();
ctx.moveTo(r*0.28,0);ctx.lineTo(r*0.95,0);
ctx.moveTo(r*0.84,-r*0.07);ctx.lineTo(r*0.98,0);ctx.lineTo(r*0.84,r*0.07);
ctx.moveTo(r*0.42,-r*0.11);ctx.lineTo(r*0.42,r*0.11);
ctx.stroke();
}
} else if (style==="time_dial") {
ctx.strokeStyle="#ffd700";ctx.lineWidth=2.0;
ctx.beginPath();ctx.arc(0,0,r*0.80,0,Math.PI*2);ctx.stroke();
ctx.beginPath();ctx.arc(0,0,r*0.58,0,Math.PI*2);ctx.stroke();
for (let k=0;k<12;k++) {
const a=(k*Math.PI)/6;
ctx.beginPath();ctx.moveTo(Math.cos(a)*r*0.68,Math.sin(a)*r*0.68);ctx.lineTo(Math.cos(a)*r*0.84,Math.sin(a)*r*0.84);ctx.stroke();
}
ctx.strokeStyle="#ffffff";ctx.lineWidth=2.6;ctx.lineCap="round";
ctx.beginPath();
ctx.moveTo(0,0);ctx.lineTo(Math.cos(t*2.8)*r*0.68,Math.sin(t*2.8)*r*0.68);
ctx.moveTo(0,0);ctx.lineTo(Math.cos(-t*0.9)*r*0.44,Math.sin(-t*0.9)*r*0.44);
ctx.stroke();
} else if (style==="space_shatter") {
ctx.rotate(t*0.4);
ctx.strokeStyle="#e8ccff";ctx.lineWidth=1.8;
ctx.beginPath();
for (let k=0;k<6;k++) {const a=(k*Math.PI)/3;if (k===0) ctx.moveTo(Math.cos(a)*r*0.95,Math.sin(a)*r*0.95);else ctx.lineTo(Math.cos(a)*r*0.95,Math.sin(a)*r*0.95);}
ctx.closePath();ctx.stroke();
for (let k=0;k<6;k++) {
const a=(k*Math.PI)/3;
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a + 0.12)*r*0.5,Math.sin(a + 0.12)*r*0.5);ctx.lineTo(Math.cos(a)*r*0.96,Math.sin(a)*r*0.96);ctx.stroke();
}
} else if (style==="star_constellation") {
ctx.rotate(-t*0.55);
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.7;
for (let tri=0;tri<2;tri++) {
ctx.beginPath();
for (let k=0;k<3;k++) {
const a=(k*Math.PI*2)/3 + tri*(Math.PI/3);
if (k===0) ctx.moveTo(Math.cos(a)*r*0.92,Math.sin(a)*r*0.92);else ctx.lineTo(Math.cos(a)*r*0.92,Math.sin(a)*r*0.92);
}
ctx.closePath();ctx.stroke();
}
ctx.fillStyle="#7ef7f0";
for (let k=0;k<6;k++) {const a=(k*Math.PI)/3;ctx.beginPath();ctx.arc(Math.cos(a)*r*0.92,Math.sin(a)*r*0.92,3.0,0,Math.PI*2);ctx.fill();}
} else if (style==="sonic_ripple"||style==="soul_scream") {
for (let k=0;k<3;k++) {
const rr=r*((0.32 + k*0.28 + ((t*0.45) % 0.28)) % 0.96);
ctx.strokeStyle=(k===0)?"#ffffff" :col;ctx.lineWidth=2.0;
ctx.beginPath();ctx.arc(0,0,rr,0,Math.PI*2);ctx.stroke();
}
} else if (style==="thunder_storm") {
ctx.strokeStyle="#ffffff";ctx.lineWidth=2.1;
for (let k=0;k<6;k++) {
const a=(k*Math.PI)/3 + t*1.4;
const mx=Math.cos(a + 0.18)*r*0.48;const my=Math.sin(a + 0.18)*r*0.48;
const nx=Math.cos(a - 0.12)*r*0.75;const ny=Math.sin(a - 0.12)*r*0.75;
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(mx,my);ctx.lineTo(nx,ny);ctx.lineTo(Math.cos(a)*r*0.96,Math.sin(a)*r*0.96);ctx.stroke();
}
} else if (style==="bone_cage"||style==="earth_quake") {
ctx.strokeStyle="#fff5d6";ctx.lineWidth=2.1;
for (let k=0;k<8;k++) {
const a=(k*Math.PI)/4;
ctx.beginPath();ctx.moveTo(Math.cos(a)*r*0.32,Math.sin(a)*r*0.32);ctx.lineTo(Math.cos(a + 0.08)*r*0.65,Math.sin(a + 0.08)*r*0.65);ctx.lineTo(Math.cos(a)*r*1.02,Math.sin(a)*r*1.02);ctx.stroke();
}
} else if (style==="poison_cloud") {
ctx.fillStyle="#c8ff85";ctx.globalAlpha=alpha*0.52;
for (let k=0;k<6;k++) {
const a=(k*Math.PI)/3 + t*0.9;
const br=r*(0.08 + ((t*0.6 + k*0.3) % 0.11));
ctx.beginPath();ctx.arc(Math.cos(a)*r*0.54,Math.sin(a)*r*0.54,br,0,Math.PI*2);ctx.fill();
}
} else if (style==="shadow_eclipse") {
ctx.globalCompositeOperation="source-over";
ctx.fillStyle="rgba(6,4,16,0.72)";ctx.globalAlpha=alpha*0.82;
ctx.beginPath();ctx.arc(0,0,r*0.62,0,Math.PI*2);ctx.fill();
ctx.strokeStyle="#d48cff";ctx.lineWidth=2.4;ctx.stroke();
} else {
ctx.rotate(t*0.85);
ctx.strokeStyle="#fff5b8";ctx.lineWidth=1.9;
for (let k=0;k<8;k++) {
const a=(k*Math.PI)/4;
ctx.beginPath();ctx.moveTo(Math.cos(a)*r*0.42,Math.sin(a)*r*0.42);ctx.lineTo(Math.cos(a)*r*0.98,Math.sin(a)*r*0.98);ctx.stroke();
}
ctx.beginPath();ctx.arc(0,0,r*0.42,0,Math.PI*2);ctx.stroke();
}
ctx.restore();

// Layer 4: Rising 2.5D Energy Pillars / Sparks inside Domain (for depth!)
if (fx>=2) {
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.4;ctx.globalAlpha=alpha*0.52;
for (let k=0;k<4;k++) {
const a=t*1.1 + k*1.57;
const px=Math.cos(a)*r*0.62;const py=Math.sin(a)*r*0.44;
const lift=((t*48 + k*19) % 28);
ctx.beginPath();ctx.moveTo(px,py - lift);ctx.lineTo(px,py - lift - 12);ctx.stroke();
}
}

// Expanding crisp white shockwave halo for fresh bursts
if (typeof prog==="number"&&prog<0.75) {
ctx.globalAlpha=(1 - prog/0.75)*alpha*0.85;
ctx.strokeStyle="#ffffff";ctx.lineWidth=3.2*(1 - prog*0.6);
ctx.beginPath();ctx.arc(0,0,r*(0.88 + prog*0.26),0,Math.PI*2);ctx.stroke();
}
ctx.restore();
}

function drawAoE(ctx,aoe,sx,sy,currentRadius,prog,alpha,t) {
const style=aoe.vfxStyle||(PATH_DEFAULTS[aoe.path]&&PATH_DEFAULTS[aoe.path].aoe)||"luck_sun";
_drawMandala(ctx,style,sx,sy,currentRadius,aoe.color||"#ffd700",alpha,t,prog);
}

function drawGroundZone(ctx,gz,sx,sy,t) {
const style=gz.vfxStyle||(PATH_DEFAULTS[gz.path]&&PATH_DEFAULTS[gz.path].aoe)||"wind_vortex";
const alpha=Math.min(0.82,Math.max(0.20,gz.duration*0.34));
_drawMandala(ctx,style,sx,sy,gz.radius,gz.color||"#38c992",alpha,t,null);
}

// ==============================================================================
// 4. CINEMA-GRADE BEAMS, SKY-STRIKES, FRACTAL LIGHTNING, CAST SIGILS & IMPACTS!
// ==============================================================================
function drawBeam(ctx,b,camX,camY,t) {
const fx=_getFxRank();
const x1=b.x1 - camX;const y1=b.y1 - camY;
const x2=b.x2 - camX;const y2=b.y2 - camY;
const ratio=Math.max(0.08,b.life / Math.max(0.01,b.maxLife));
if (fx===0) {
ctx.globalAlpha=ratio*0.8;
ctx.strokeStyle=b.color||"#7ef7f0";
ctx.lineWidth=Math.max(3,(b.width||16)*0.45*ratio);
ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
ctx.globalAlpha=1;
return;
}
const style=b.vfxStyle||"sword_beam";
const dx=x2 - x1;const dy=y2 - y1;
const len=Math.hypot(dx,dy)||1;
const ang=Math.atan2(dy,dx);
const w=(b.width||26)*(0.75 + Math.sin(t*36)*0.12)*ratio;

ctx.save();
ctx.translate(x1,y1);
ctx.rotate(ang);
if (fx>=3) ctx.globalCompositeOperation="lighter";
ctx.lineCap="round";

// Outer wide bloom sheath
ctx.globalAlpha=ratio*0.34;
ctx.strokeStyle=b.color||"#7ef7f0";
ctx.lineWidth=w*2.1;
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len,0);ctx.stroke();

// Main beam body
ctx.globalAlpha=ratio*0.92;
ctx.strokeStyle=b.color||"#7ef7f0";
ctx.lineWidth=w;
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len,0);ctx.stroke();

// Incandescent white core
ctx.globalAlpha=ratio;
ctx.strokeStyle="#ffffff";
ctx.lineWidth=Math.max(2.6,w*0.38);
ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(len,0);ctx.stroke();

// Origin charge flare + rotating seal
ctx.fillStyle=b.color||"#7ef7f0";ctx.globalAlpha=ratio*0.75;
ctx.beginPath();ctx.arc(0,0,w*0.95,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffffff";ctx.globalAlpha=ratio;
ctx.beginPath();ctx.arc(0,0,w*0.48,0,Math.PI*2);ctx.fill();

// Style-specific energy helix / chrono rings / lightning sheath
if (style==="dragon_beam"||style==="soul_beam"||style==="flame_beam") {
ctx.strokeStyle=style==="dragon_beam"?"#ffd700" :(style==="flame_beam"?"#fff2a6" :"#e8ccff");
ctx.lineWidth=2.8;ctx.globalAlpha=ratio*0.9;
for (const sign of [-1,1]) {
ctx.beginPath();
for (let s=0;s<=len;s+=20) {
const wy=Math.sin(s*0.048 - t*20)*w*0.62*sign;
if (s===0) ctx.moveTo(s,wy);else ctx.lineTo(s,wy);
}
ctx.stroke();
}
} else if (style==="time_beam") {
ctx.strokeStyle="#ffd700";ctx.lineWidth=2.0;
for (let s=55;s<len - 20;s+=85) {
ctx.beginPath();ctx.ellipse(s,0,9,w*0.85,0,0,Math.PI*2);ctx.stroke();
}
} else if (style==="thunder_beam") {
ctx.strokeStyle="#ffffff";ctx.lineWidth=2.6;
ctx.beginPath();ctx.moveTo(0,0);
for (let s=24;s<len;s+=24) ctx.lineTo(s,Math.sin(s*1.9 + t*48)*w*0.58);
ctx.lineTo(len,0);ctx.stroke();
} else if (style==="sword_beam") {
ctx.fillStyle="#ffffff";
ctx.beginPath();ctx.moveTo(len + 26,0);ctx.lineTo(len - 12,-w*0.7);ctx.lineTo(len - 12,w*0.7);ctx.closePath();ctx.fill();
}

// Tip impact starburst flare
ctx.fillStyle=b.color||"#7ef7f0";ctx.globalAlpha=ratio*0.65;
ctx.beginPath();ctx.arc(len,0,w*0.85,0,Math.PI*2);ctx.fill();
ctx.restore();
}

function drawFallingStrike(ctx,fs,tx,ty,t) {
const fx=_getFxRank();
const col=fs.color||"#ff6b35";
const cy=ty - (fs.currentYOffset||0);
const rad=fs.radius||65;
if (fx===0) {
ctx.globalAlpha=0.45;ctx.strokeStyle=col;ctx.lineWidth=1.2;
ctx.beginPath();ctx.arc(tx,ty,rad*0.55,0,Math.PI*2);ctx.stroke();
ctx.globalAlpha=0.9;ctx.fillStyle=col;
ctx.beginPath();ctx.arc(tx,cy,6,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=1;
return;
}
const style=fs.vfxStyle||"meteor";
const frac=Math.max(0,Math.min(1,1 - (fs.currentYOffset||0)/240));

ctx.save();
// Converging Ground Target Matrix (spins & shrinks as strike approaches!)
ctx.save();
ctx.translate(tx,ty);
ctx.strokeStyle=col;ctx.lineWidth=2.0;ctx.globalAlpha=0.35 + frac*0.55;
ctx.beginPath();ctx.arc(0,0,rad*0.72,0,Math.PI*2);ctx.stroke();
ctx.rotate(t*2.4);
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.3;
ctx.beginPath();ctx.arc(0,0,rad*(0.68 - frac*0.42),0,Math.PI*2);ctx.stroke();
for (let k=0;k<4;k++) {
const a=(k*Math.PI)/2;
ctx.beginPath();ctx.moveTo(Math.cos(a)*rad*0.25,Math.sin(a)*rad*0.25);ctx.lineTo(Math.cos(a)*rad*0.74,Math.sin(a)*rad*0.74);ctx.stroke();
}
ctx.restore();

// Faint Sky Guiding Pillar
if (fx>=1) {
ctx.save();
if (fx>=3) ctx.globalCompositeOperation="lighter";
ctx.strokeStyle=col;ctx.globalAlpha=0.26;ctx.lineWidth=14;
ctx.beginPath();ctx.moveTo(tx,cy - 40);ctx.lineTo(tx,ty);ctx.stroke();
ctx.restore();
}

// Detailed Descending Object
ctx.globalAlpha=0.98;
ctx.translate(tx,cy);
if (style==="sword_drop") {
ctx.fillStyle=col;ctx.globalAlpha=0.35;ctx.fillRect(-10,-52,20,76);
ctx.globalAlpha=1;
ctx.fillStyle="#e8fbff";ctx.strokeStyle=col;ctx.lineWidth=1.8;
ctx.beginPath();ctx.moveTo(0,28);ctx.lineTo(-9,6);ctx.lineTo(-6,-32);ctx.lineTo(6,-32);ctx.lineTo(9,6);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.fillRect(-16,-35,32,5);ctx.fillRect(-3.5,-48,7,13);
ctx.strokeStyle="#ffffff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-30);ctx.lineTo(0,22);ctx.stroke();
} else if (style==="ice_pillar") {
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.8;
ctx.beginPath();ctx.moveTo(0,26);ctx.lineTo(-11,-2);ctx.lineTo(-7,-32);ctx.lineTo(7,-32);ctx.lineTo(11,-2);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="rgba(255,255,255,0.65)";ctx.beginPath();ctx.moveTo(0,22);ctx.lineTo(-5,-4);ctx.lineTo(0,-28);ctx.closePath();ctx.fill();
} else if (style==="lightning_pillar") {
ctx.strokeStyle=col;ctx.lineWidth=10;ctx.globalAlpha=0.55;
ctx.beginPath();ctx.moveTo(0,-110);ctx.lineTo(-10,-65);ctx.lineTo(9,-32);ctx.lineTo(-6,-6);ctx.lineTo(0,18);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=3.2;ctx.globalAlpha=1;ctx.stroke();
} else if (style==="star_drop") {
ctx.strokeStyle=col;ctx.lineWidth=10;ctx.globalAlpha=0.4;ctx.beginPath();ctx.moveTo(0,-48);ctx.lineTo(0,0);ctx.stroke();
ctx.globalAlpha=1;
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=1.6;
ctx.beginPath();
for (let k=0;k<8;k++) {const a=(k*Math.PI)/4 + t*3;const rr=(k%2===0)?19 :7;if (k===0) ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr);else ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}
ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();
} else {
ctx.strokeStyle=col;ctx.lineWidth=14;ctx.globalAlpha=0.38;ctx.beginPath();ctx.moveTo(0,-54);ctx.lineTo(0,0);ctx.stroke();
ctx.strokeStyle="#fff2a6";ctx.lineWidth=6;ctx.globalAlpha=0.68;ctx.beginPath();ctx.moveTo(0,-34);ctx.lineTo(0,0);ctx.stroke();
ctx.globalAlpha=1;ctx.fillStyle=col;ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.8;
ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fill();ctx.stroke();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(0,2,6,0,Math.PI*2);ctx.fill();
}
ctx.restore();
}

function drawLightningArc(ctx,arc,camX,camY,t) {
const fx=_getFxRank();
const x1=arc.x1 - camX;const y1=arc.y1 - camY;
const x2=arc.x2 - camX;const y2=arc.y2 - camY;
if (fx===0) {
ctx.strokeStyle=arc.color||"#b75cff";ctx.lineWidth=1.6;
ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
return;
}
const dx=x2 - x1;const dy=y2 - y1;
const len=Math.hypot(dx,dy)||1;
const nx=-dy / len;const ny=dx / len;
const segs=6;
const pts=[{x:x1,y:y1}];
const seed=(arc.seed||Math.round(x1 + y2)) + Math.floor(t*14);
for (let k=1;k<segs;k++) {
const f=k / segs;
const jit=Math.sin(seed*1.7 + k*4.3)*Math.min(24,len*0.14);
pts.push({x:x1 + dx*f + nx*jit,y:y1 + dy*f + ny*jit});
}
pts.push({x:x2,y:y2});
ctx.save();
if (fx>=3) ctx.globalCompositeOperation="lighter";
ctx.lineCap="round";ctx.lineJoin="round";
// Outer plasma glow
ctx.strokeStyle=arc.color||"#b75cff";ctx.lineWidth=6.5;ctx.globalAlpha=0.45;
ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);
for (let k=1;k<pts.length;k++) ctx.lineTo(pts[k].x,pts[k].y);
ctx.stroke();
// Inner blinding white core
ctx.strokeStyle="#ffffff";ctx.lineWidth=2.1;ctx.globalAlpha=0.96;
ctx.stroke();
// Fork branches
if (fx>=1&&pts.length>=4) {
ctx.strokeStyle=arc.color||"#b75cff";ctx.lineWidth=1.5;ctx.globalAlpha=0.82;
const p2=pts[2];
ctx.beginPath();ctx.moveTo(p2.x,p2.y);ctx.lineTo(p2.x + nx*18 + dx*0.12,p2.y + ny*18 + dy*0.12);ctx.stroke();
const p4=pts[4];
ctx.beginPath();ctx.moveTo(p4.x,p4.y);ctx.lineTo(p4.x - nx*16 + dx*0.1,p4.y - ny*16 + dy*0.1);ctx.stroke();
}
// Electric impact flash at destination
ctx.fillStyle="#ffffff";ctx.globalAlpha=0.85;
ctx.beginPath();ctx.arc(x2,y2,5.5,0,Math.PI*2);ctx.fill();
ctx.restore();
}

function drawAfterimage(ctx,ai,sx,sy) {
if (_getFxRank()<=0) return;
ctx.save();
ctx.translate(sx,sy);
ctx.globalAlpha=(ai.alpha||0.5)*0.72;
const col=ai.color||"#7ef7f0";
ctx.fillStyle=col;
// Head
ctx.beginPath();ctx.arc(0,-14,4.8,0,Math.PI*2);ctx.fill();
// Flowing Hanfu silhouette
ctx.beginPath();
ctx.moveTo(-6,-8);ctx.lineTo(6,-8);ctx.quadraticCurveTo(9,2,10,12);
ctx.quadraticCurveTo(0,14,-10,12);ctx.quadraticCurveTo(-9,2,-6,-8);
ctx.closePath();ctx.fill();
// Wind speed streaks
ctx.strokeStyle="#ffffff";ctx.globalAlpha=(ai.alpha||0.5)*0.5;ctx.lineWidth=1.4;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-12,-4);ctx.lineTo(-22,-4);ctx.moveTo(-10,4);ctx.lineTo(-19,4);ctx.stroke();
ctx.restore();
}

function drawOrbiter(ctx,orb,px,py,t) {
const fx=_getFxRank();
const ox=px + Math.cos(orb.angle)*orb.radius;
const oy=py + Math.sin(orb.angle)*orb.radius;
const col=orb.color||"#7ef7f0";
if (fx===0) {
ctx.fillStyle=col;ctx.beginPath();ctx.arc(ox,oy,5,0,Math.PI*2);ctx.fill();
return;
}
ctx.save();
if (fx>=3) ctx.globalCompositeOperation="lighter";
// Curved motion-blur arc trail behind orbiter
ctx.strokeStyle=col;ctx.globalAlpha=0.52;ctx.lineWidth=4.2;ctx.lineCap="round";
ctx.beginPath();ctx.arc(px,py,orb.radius,orb.angle - 0.65,orb.angle);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.globalAlpha=0.7;ctx.lineWidth=1.6;
ctx.beginPath();ctx.arc(px,py,orb.radius,orb.angle - 0.35,orb.angle);ctx.stroke();
// Glowing Flying Sword / Blade Orbiter
ctx.translate(ox,oy);
ctx.rotate(orb.angle + Math.PI*0.5);
ctx.globalAlpha=1;
ctx.fillStyle="#e8fbff";ctx.strokeStyle=col;ctx.lineWidth=1.4;
ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-8,-3.5);ctx.lineTo(-11,0);ctx.lineTo(-8,3.5);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.fillRect(-9,-5.5,2.4,11);
ctx.restore();
}

function drawBeastPhantom(ctx,bp,sx,sy,iconSpr,t) {
const fx=_getFxRank();
const r=bp.radius||36;
const col=bp.color||"#ff9f43";
if (fx===0) {
ctx.globalAlpha=0.45;ctx.fillStyle=col;ctx.beginPath();ctx.arc(sx,sy,r*0.65,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
if (iconSpr) ctx.drawImage(iconSpr,sx - iconSpr.width*0.5,sy - iconSpr.height*0.5);
return;
}
const ang=bp.angle||0;
ctx.save();
ctx.translate(sx,sy);
// Aerodynamic Mach Shockwave Cone in direction of charge!
ctx.save();
ctx.rotate(ang);
if (fx>=3) ctx.globalCompositeOperation="lighter";
ctx.fillStyle=col;ctx.globalAlpha=0.22;
ctx.beginPath();ctx.moveTo(r*1.35,0);ctx.lineTo(-r*1.45,-r*1.05);ctx.lineTo(-r*0.95,0);ctx.lineTo(-r*1.45,r*1.05);ctx.closePath();ctx.fill();
ctx.strokeStyle=col;ctx.lineWidth=3.2;ctx.globalAlpha=0.88;ctx.lineCap="round";
ctx.beginPath();ctx.arc(r*0.18,0,r*0.96,-1.05,1.05);ctx.stroke();
ctx.strokeStyle="#fffbe0";ctx.lineWidth=1.8;
ctx.beginPath();ctx.arc(r*0.32,0,r*0.78,-0.85,0.85);ctx.stroke();
ctx.restore();

// Radiant Aura Core + Beast Icon
ctx.fillStyle="rgba(20,10,6,0.45)";
ctx.beginPath();ctx.arc(0,0,r*0.72,0,Math.PI*2);ctx.fill();
ctx.strokeStyle=col;ctx.lineWidth=2.4;ctx.stroke();
if (iconSpr) ctx.drawImage(iconSpr,-iconSpr.width*0.5,-iconSpr.height*0.5);
ctx.restore();
}

function drawParticle(ctx,pt,px,py) {
const fx=_getFxRank();
const col=pt.color||"#ffd700";
if (fx===0) {
if (pt.kind==="slash"||pt.kind==="ring") return;
ctx.globalAlpha=Math.max(0,Math.min(1,pt.alpha||0.8));
ctx.fillStyle=col;
ctx.fillRect(px,py,3,3);
ctx.globalAlpha=1;
return;
}
const kind=pt.kind||"spark";
const sz=Math.max(1.5,pt.size||3.5);
ctx.save();
ctx.globalAlpha=Math.max(0,Math.min(1,pt.alpha||1));
if (kind==="ring") {
const rr=pt.r||18;
ctx.strokeStyle=col;ctx.lineWidth=Math.max(1.2,3.2*(pt.alpha||0.5));
ctx.beginPath();ctx.arc(px,py,rr,0,Math.PI*2);ctx.stroke();
} else if (kind==="slash") {
ctx.translate(px,py);ctx.rotate(pt.rot||0);
ctx.strokeStyle=col;ctx.lineWidth=sz*1.3;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-sz*4.2,0);ctx.lineTo(sz*4.2,0);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=Math.max(1.2,sz*0.48);ctx.stroke();
} else if (kind==="spark") {
const ang=Math.atan2(pt.vy||0,pt.vx||1);
const spd=Math.min(16,Math.hypot(pt.vx||0,pt.vy||0)*0.055 + sz*1.4);
ctx.translate(px,py);ctx.rotate(ang);
ctx.strokeStyle=col;ctx.lineWidth=sz*0.75;ctx.lineCap="round";
ctx.beginPath();ctx.moveTo(-spd,0);ctx.lineTo(spd*0.65,0);ctx.stroke();
ctx.strokeStyle="#ffffff";ctx.lineWidth=Math.max(1,sz*0.32);ctx.stroke();
} else if (kind==="petal") {
ctx.translate(px,py);ctx.rotate(pt.rot||0);
ctx.fillStyle=col;
ctx.beginPath();ctx.ellipse(0,0,sz*1.25,sz*0.6,0,0,Math.PI*2);ctx.fill();
} else if (kind==="shard") {
ctx.translate(px,py);ctx.rotate(pt.rot||0);
ctx.fillStyle=col;ctx.strokeStyle="#ffffff";ctx.lineWidth=0.8;
ctx.beginPath();ctx.moveTo(sz*1.5,0);ctx.lineTo(0,-sz*0.75);ctx.lineTo(-sz*1.2,0);ctx.lineTo(0,sz*0.75);ctx.closePath();ctx.fill();ctx.stroke();
} else if (kind==="rune") {
ctx.translate(px,py);ctx.rotate(pt.rot||0);
ctx.strokeStyle=col;ctx.lineWidth=1.4;
ctx.strokeRect(-sz,-sz,sz*2,sz*2);
ctx.rotate(Math.PI*0.25);
ctx.strokeStyle="#ffffff";ctx.strokeRect(-sz*0.7,-sz*0.7,sz*1.4,sz*1.4);
} else if (kind==="smoke") {
ctx.globalAlpha*=0.45;
ctx.fillStyle=col;
ctx.beginPath();ctx.arc(px,py,sz*1.7,0,Math.PI*2);ctx.fill();
} else {
// ember: Glowing orb with white center
ctx.fillStyle=col;ctx.beginPath();ctx.arc(px,py,sz*0.95,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(px,py,sz*0.42,0,Math.PI*2);ctx.fill();
}
ctx.restore();
}

function drawCastSigil(ctx,sg,sx,sy,t) {
const fx=_getFxRank();
if (fx<=1) return;
const ratio=Math.max(0,sg.life / Math.max(0.01,sg.maxLife));
const prog=1 - ratio;
const col=sg.color||"#ffd700";
const r=(sg.maxR||56)*(0.38 + prog*0.62);
ctx.save();
ctx.translate(sx,sy);
if (fx>=3) ctx.globalCompositeOperation="lighter";

// Rotating Dao Seal Circle
ctx.globalAlpha=ratio*0.85;
ctx.strokeStyle=col;ctx.lineWidth=sg.isKiller?3.0 :2.0;
ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();

ctx.save();
ctx.rotate(t*(sg.isKiller?3.2 :2.2));
ctx.strokeStyle="#ffffff";ctx.lineWidth=1.3;ctx.globalAlpha=ratio*0.75;
const sides=sg.isKiller?6 :4;
ctx.beginPath();
for (let k=0;k<sides;k++) {
const a=(k*Math.PI*2)/sides;
if (k===0) ctx.moveTo(Math.cos(a)*r*0.86,Math.sin(a)*r*0.86);
else ctx.lineTo(Math.cos(a)*r*0.86,Math.sin(a)*r*0.86);
}
ctx.closePath();ctx.stroke();
ctx.restore();

// Brief luminous Gu Worm Phantom Silhouette rising above caster!
if (sg.guRef&&global.vanCoGuArt&&typeof global.vanCoGuArt.getCanvas==="function") {
const gCv=global.vanCoGuArt.getCanvas(sg.guRef,44);
if (gCv) {
ctx.globalCompositeOperation="source-over";
ctx.globalAlpha=ratio*0.92;
const lift=-26 - prog*18;
const sc=0.82 + prog*0.32;
ctx.drawImage(gCv,-22*sc,lift - 22*sc,44*sc,44*sc);
}
}
ctx.restore();
}

function drawKillerCutinBanner(ctx,cutin,viewW,dpr) {
if (!cutin||cutin.life<=0||_getFxRank()<=1) return;
const ratio=Math.max(0,cutin.life / Math.max(0.01,cutin.maxLife));
const prog=1 - ratio;
const slide=prog<0.18?(prog/0.18) :(ratio<0.22?(ratio/0.22) :1);
const col=cutin.color||"#ffd700";
ctx.save();
ctx.setTransform(dpr,0,0,dpr,0,0);
const cx=viewW*0.5;
const cy=92;
const bw=Math.min(viewW - 32,380)*slide;
const bh=40;
ctx.globalAlpha=Math.min(1,slide*0.94);

// Sweeping Manhua Calligraphy Slash Ribbon
ctx.fillStyle="rgba(8,12,20,0.86)";
ctx.beginPath();
ctx.moveTo(cx - bw*0.5 - 16,cy - bh*0.5);
ctx.lineTo(cx + bw*0.5 + 16,cy - bh*0.5);
ctx.lineTo(cx + bw*0.5,cy + bh*0.5);
ctx.lineTo(cx - bw*0.5,cy + bh*0.5);
ctx.closePath();ctx.fill();
ctx.strokeStyle=col;ctx.lineWidth=2.2;ctx.stroke();

ctx.strokeStyle="#ffffff";ctx.globalAlpha=slide*0.55;ctx.lineWidth=1.0;
ctx.beginPath();ctx.moveTo(cx - bw*0.46,cy - bh*0.5 + 4);ctx.lineTo(cx + bw*0.46,cy - bh*0.5 + 4);ctx.stroke();

ctx.globalAlpha=Math.min(1,slide);
ctx.textAlign="center";
ctx.font="bold 15px Georgia";
ctx.fillStyle="#000000";ctx.fillText(cutin.title,cx + 1,cy + 2);
ctx.fillStyle=col;ctx.fillText(cutin.title,cx,cy + 1);
if (cutin.sub) {
ctx.font="bold 10.5px Georgia";
ctx.fillStyle="#e8f6ff";
ctx.fillText(cutin.sub,cx,cy + 15);
}
ctx.restore();
}

// ==============================================================================
// 5. BESPOKE MULTI-LAYER IMMORTAL GU HOUSE LIVING AURA RENDERER (ALL 10 HOUSES!)
// ==============================================================================
function drawGuHouseAura(ctx,houseId,tpl,zH,t) {
const fx=_getFxRank();
if (fx<=0) return;
const vis=resolveGuHouseVisuals(houseId);
const aura=vis.aura;
ctx.save();
ctx.translate(0,-zH);
if (fx>=3) ctx.globalCompositeOperation="lighter";

// Ambient fortress radiant halo behind structure
ctx.fillStyle=tpl.color||"#ffd700";ctx.globalAlpha=0.16;
ctx.beginPath();ctx.ellipse(0,-10,74,50,0,0,Math.PI*2);ctx.fill();
ctx.globalAlpha=1;

if (aura==="sword_orbit") {
// 8 Orbiting Immortal Flying Swords with Luminous Motion Arcs + Starlight Sparks!
ctx.strokeStyle="rgba(168,240,255,0.45)";ctx.lineWidth=2.0;
ctx.beginPath();ctx.ellipse(0,-8,74,34,0,0,Math.PI*2);ctx.stroke();
for (let k=0;k<8;k++) {
const a=t*1.85 + (k*Math.PI)/4;
const ox=Math.cos(a)*74;const oy=-8 + Math.sin(a)*34;
ctx.save();ctx.translate(ox,oy);ctx.rotate(a + Math.PI*0.5);
ctx.strokeStyle="rgba(183,92,255,0.55)";ctx.lineWidth=2.6;
ctx.beginPath();ctx.moveTo(-14,0);ctx.lineTo(10,0);ctx.stroke();
ctx.fillStyle="#e6fbff";ctx.strokeStyle="#ffffff";ctx.lineWidth=1.0;
ctx.beginPath();ctx.moveTo(13,0);ctx.lineTo(-8,-2.8);ctx.lineTo(-8,2.8);ctx.closePath();ctx.fill();ctx.stroke();
ctx.fillStyle="#ffd700";ctx.fillRect(-9,-5,2.2,10);
ctx.restore();
}
} else if (aura==="sun_rays") {
// 16-Ray Rotating Solar Corona + Rising Fortune Talismans around Chân Dương Lâu!
ctx.save();ctx.translate(0,-16);ctx.rotate(t*0.48);
ctx.strokeStyle="rgba(255,224,102,0.68)";ctx.lineWidth=2.4;
for (let k=0;k<16;k++) {
const a=(k*Math.PI)/8;
const rOut=(k%2===0)?84 :64;
ctx.beginPath();ctx.moveTo(Math.cos(a)*44,Math.sin(a)*44);ctx.lineTo(Math.cos(a)*rOut,Math.sin(a)*rOut);ctx.stroke();
}
ctx.restore();
ctx.fillStyle="#ffe066";
for (let k=0;k<6;k++) {
const a=t*0.8 + k*1.05;
const fy=14 - ((t*32 + k*15) % 72);
ctx.beginPath();ctx.arc(Math.cos(a)*58,fy,3.2,0,Math.PI*2);ctx.fill();
}
} else if (aura==="soul_lanterns") {
// Swirling Violet Soul Vortex + 5 Trailing Spectral Lanterns around U Minh Hồn Điện!
ctx.strokeStyle="rgba(194,120,255,0.42)";ctx.lineWidth=2.2;
ctx.beginPath();ctx.ellipse(0,-12,68,28,Math.sin(t*0.8)*0.12,0,Math.PI*2);ctx.stroke();
for (let k=0;k<5;k++) {
const a=t*1.25 + (k*Math.PI*2)/5;
const lx=Math.cos(a)*68;const ly=-14 + Math.sin(a)*28 + Math.sin(t*3.5 + k)*6;
ctx.fillStyle="rgba(194,120,255,0.45)";ctx.beginPath();ctx.arc(lx,ly,9.5,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#d8a8ff";ctx.beginPath();ctx.arc(lx,ly,5.0,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(lx,ly,2.2,0,Math.PI*2);ctx.fill();
}
} else if (aura==="dragon_coil") {
// Twin Coiling Golden & Azure Dragon Ribbons + Rising Dragon Pearls!
for (const dIdx of [0,1]) {
ctx.strokeStyle=dIdx===0?"#ffd700" :"#4ce6ff";ctx.lineWidth=3.0;ctx.globalAlpha=0.78;
ctx.beginPath();
for (let k=0;k<=18;k++) {
const a=t*2.0 + dIdx*Math.PI + k*0.32;
const rx=Math.cos(a)*70;const ry=8 + Math.sin(a)*24 - k*2.4;
if (k===0) ctx.moveTo(rx,ry);else ctx.lineTo(rx,ry);
}
ctx.stroke();
}
} else if (aura==="thunder_fire") {
// Multi-Fork Violet Lightning Arcs + Rising Phoenix Flame Plumes!
ctx.strokeStyle="#c278ff";ctx.lineWidth=2.4;
for (let k=0;k<4;k++) {
const a=t*2.6 + (k*Math.PI)/2;
const x1=Math.cos(a)*56;const y1=-8 + Math.sin(a)*28;
const x2=Math.cos(a + 0.65)*68;const y2=-14 + Math.sin(a + 0.65)*32;
ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo((x1+x2)*0.5,(y1+y2)*0.5 - 9);ctx.lineTo(x2,y2);ctx.stroke();
}
ctx.fillStyle="#ff7b35";
for (let k=0;k<6;k++) {
const a=t*1.6 + k*1.05;
const fy=14 - ((t*38 + k*13) % 68);
ctx.beginPath();ctx.ellipse(Math.cos(a)*54,fy,3.5,6.0,0,0,Math.PI*2);ctx.fill();
}
} else if (aura==="frost_hex") {
// Dual Counter-Rotating Frost Crystal Fractals around Hàn Sương Băng Điện!
ctx.save();ctx.translate(0,-10);ctx.rotate(-t*0.65);
ctx.strokeStyle="rgba(185,248,255,0.82)";ctx.lineWidth=2.0;
for (let k=0;k<6;k++) {
const a=(k*Math.PI)/3;
const x1=Math.cos(a)*46;const y1=Math.sin(a)*24;
const x2=Math.cos(a)*76;const y2=Math.sin(a)*38;
ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
}
ctx.beginPath();ctx.ellipse(0,0,66,33,0,0,Math.PI*2);ctx.stroke();
ctx.restore();
} else if (aura==="blood_wake") {
// Twin Expanding Crimson Blood-Sea Waves + Orbiting Blood Orbs!
for (let w=0;w<2;w++) {
const r1=44 + ((t*26 + w*16) % 32);
ctx.strokeStyle="rgba(255,59,48,0.72)";ctx.lineWidth=2.6;
ctx.beginPath();ctx.ellipse(0,16,r1,r1*0.36,0,0,Math.PI*2);ctx.stroke();
}
for (let k=0;k<4;k++) {
const a=t*1.6 + k*Math.PI*0.5;
ctx.fillStyle="#ff3b30";ctx.beginPath();ctx.arc(Math.cos(a)*62,-4 + Math.sin(a)*24,4.5,0,Math.PI*2);ctx.fill();
}
} else if (aura==="leaf_drift") {
// Rising Luminous Emerald Petals + Blooming Lotus Halo!
ctx.strokeStyle="rgba(126,247,196,0.52)";ctx.lineWidth=1.8;
ctx.beginPath();ctx.ellipse(0,12,62,22,0,0,Math.PI*2);ctx.stroke();
ctx.fillStyle="#7ef7c4";
for (let k=0;k<8;k++) {
const a=t*1.05 + k*0.78;
const lx=Math.cos(a)*64;const ly=18 - ((t*30 + k*12) % 72);
ctx.beginPath();ctx.ellipse(lx,ly,4.8,2.2,a,0,Math.PI*2);ctx.fill();
}
} else if (aura==="water_mirror") {
// Rippling Mirror Halo + 6 Orbiting Azure Water Pearls!
ctx.strokeStyle="rgba(126,247,240,0.62)";ctx.lineWidth=2.0;
ctx.beginPath();ctx.ellipse(0,12,68,24,0,0,Math.PI*2);ctx.stroke();
for (let k=0;k<6;k++) {
const a=t*1.4 + (k*Math.PI)/3;
const wx=Math.cos(a)*66;const wy=-4 + Math.sin(a)*26;
ctx.fillStyle="#7ef7f0";ctx.beginPath();ctx.arc(wx,wy,4.8,0,Math.PI*2);ctx.fill();
ctx.fillStyle="#ffffff";ctx.beginPath();ctx.arc(wx,wy,2.0,0,Math.PI*2);ctx.fill();
}
} else {
// 6 Whirling Bone Blades + Cyan Soulfire Trail around Bạch Cốt Xa!
for (let k=0;k<6;k++) {
const a=t*2.1 + (k*Math.PI)/3;
const bx=Math.cos(a)*64;const by=-2 + Math.sin(a)*25;
ctx.save();ctx.translate(bx,by);ctx.rotate(a + Math.PI*0.5);
ctx.fillStyle="#edf4fa";ctx.strokeStyle="#7ef7f0";ctx.lineWidth=1.0;
ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-6,-3.4);ctx.lineTo(-6,3.4);ctx.closePath();ctx.fill();ctx.stroke();
ctx.restore();
}
}
ctx.restore();
}

global.VanCoSkillVfx={
PATH_DEFAULTS,
resolveGuProfile,
resolveKillerMoveVisuals,
resolveGuHouseVisuals,
drawProjectileTrail,
drawProjectile,
drawAoE,
drawGroundZone,
drawBeam,
drawFallingStrike,
drawLightningArc,
drawAfterimage,
drawOrbiter,
drawBeastPhantom,
drawParticle,
drawCastSigil,
drawKillerCutinBanner,
drawGuHouseAura
};
})(window);
