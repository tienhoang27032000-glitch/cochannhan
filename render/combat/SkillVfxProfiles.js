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
global.VanCoSkillVfx={
PATH_DEFAULTS,
_hashStr,
_getFxRank,
resolveGuProfile,
resolveKillerMoveVisuals,
resolveGuHouseVisuals
};
})(window);
