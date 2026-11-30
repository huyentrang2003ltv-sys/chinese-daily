// public/js/features/topic_visuals.js
// Hệ Thống Hình Ảnh Minh Họa Chuyên Biệt Cho Từ Vựng Theo Chủ Đề (Thematic Visual Illustration Engine)

(function(window) {
  'use strict';

  // State
  let showVisualImages = localStorage.getItem('thematicVocabShowImages') !== 'false'; // default: true

  // 1. TOPIC COVER BANNERS: 125 Chủ Đề & 6 Super Categories
  const DEFAULT_SUPER_COVERS = {
    all: {
      url: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1200&q=80',
      titleZh: '主题分类词汇大全',
      titleVi: 'Bách Khoa 125 Chủ Đề Từ Vựng Thực Chiến',
      desc: 'Kho từ vựng 14,605+ từ kèm hình ảnh trực quan, chuẩn hóa phát âm Bắc Kinh và tập viết nét.'
    },
    daily: {
      url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
      titleZh: '日常生活与个人',
      titleVi: 'Đời Sống Hàng Ngày & Cá Nhân',
      desc: 'Gia đình, trường học, ăn uống, trang phục, nhà cửa, sức khỏe và thói quen thường nhật.'
    },
    business: {
      url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
      titleZh: '商务金融与贸易',
      titleVi: 'Kinh Doanh, Tài Chính & Thương Mại',
      desc: 'Xuất nhập khẩu, kế toán thuế, hợp đồng, ngân hàng, đàm phán thương vụ và đầu tư quốc tế.'
    },
    industry: {
      url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80',
      titleZh: '工业制造与技术',
      titleVi: 'Công Nghiệp, Kỹ Thuật & Nhà Xưởng',
      desc: 'Cơ khí, điện - điện tử, hàn xì, giày da, may mặc, xây dựng và quản lý sản xuất hiện đại.'
    },
    social: {
      url: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1200&q=80',
      titleZh: '社会文化与艺术',
      titleVi: 'Xã Hội, Văn Hóa & Nghệ Thuật',
      desc: 'Lễ hội Trung Hoa, điện ảnh, âm nhạc, du lịch, phong tục tập quán và giao tiếp đời sống.'
    },
    academic: {
      url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
      titleZh: '学术自然与科技',
      titleVi: 'Học Thuật, Tự Nhiên & Khoa Học',
      desc: 'Môi trường khí hậu, địa lý quốc gia, công nghệ thông tin, vũ trụ và sinh thái học.'
    }
  };

  // Curated High-Definition Cover Photos for Major Topics
  const TOPIC_COVER_MAP = {
    'tu_vung_chu_de_truong_hoc': {
      url: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1000&q=80',
      titleZh: '学校与教育词汇',
      accent: 'from-amber-700 to-amber-900'
    },
    'tu_vung_chu_de_am_nhac': {
      url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=80',
      titleZh: '音乐与乐器词汇',
      accent: 'from-purple-800 to-indigo-950'
    },
    'tu_vung_chuyen_nganh_ke_toan': {
      url: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1000&q=80',
      titleZh: '会计与财务专词',
      accent: 'from-emerald-800 to-teal-950'
    },
    'tu_vung_thiet_bi_dien_nghanh_dien': {
      url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80',
      titleZh: '电力与电气设备',
      accent: 'from-amber-600 to-orange-950'
    },
    'thuat_ngu_chuyen_nganh_thuong_mai': {
      url: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=80',
      titleZh: '商务与国际贸易',
      accent: 'from-blue-800 to-slate-900'
    },
    'tu_vung_chuyen_nganh_giay_da': {
      url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1000&q=80',
      titleZh: '皮革与鞋履制造',
      accent: 'from-amber-900 to-stone-900'
    },
    'tu_vung_chu_de_may_tinh': {
      url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80',
      titleZh: '计算机与互联网',
      accent: 'from-cyan-900 to-blue-950'
    },
    'tu_vung_chuyen_nganh_y_te': {
      url: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1000&q=80',
      titleZh: '医疗卫生与医药',
      accent: 'from-rose-800 to-red-950'
    },
    'tu_vung_chu_de_quan_ao': {
      url: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1000&q=80',
      titleZh: '服装服饰与时尚',
      accent: 'from-pink-800 to-rose-950'
    },
    'tu_vung_chu_de_phim_anh_dien_anh': {
      url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1000&q=80',
      titleZh: '电影与影视艺术',
      accent: 'from-slate-900 to-amber-950'
    },
    'ten_cac_nuoc_tren_the_gioi': {
      url: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1000&q=80',
      titleZh: '世界各国与地理',
      accent: 'from-teal-800 to-sky-950'
    },
    'tu_vung_cac_bo_phan_co_the_nguoi': {
      url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=1000&q=80',
      titleZh: '人体器官与生理',
      accent: 'from-rose-700 to-amber-900'
    },
    'tu_vung_cac_loai_trai_cay': {
      url: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=1000&q=80',
      titleZh: '水果与鲜果品类',
      accent: 'from-emerald-700 to-amber-900'
    },
    'tu_vung_chu_de_ngoai_thuong': {
      url: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1000&q=80',
      titleZh: '对外贸易与货运',
      accent: 'from-blue-900 to-slate-950'
    },
    'tu_vung_thuc_pham_pham': {
      url: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=1000&q=80',
      titleZh: '美食佳肴与食材',
      accent: 'from-amber-800 to-red-950'
    },
    'tu_vung_chu_de_con_vat_dong_vat': {
      url: 'https://images.unsplash.com/photo-1535268647677-300dbf3d78d1?auto=format&fit=crop&w=1000&q=80',
      titleZh: '飞禽走兽与动物',
      accent: 'from-emerald-800 to-stone-900'
    },
    'tu_vung_khi_hau_khi_tuong_thuy_van': {
      url: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=1000&q=80',
      titleZh: '气象气候与天象',
      accent: 'from-sky-700 to-blue-950'
    },
    'tu_vung_vui_choi_giai_tri': {
      url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=1000&q=80',
      titleZh: '休闲娱乐与游戏',
      accent: 'from-violet-800 to-purple-950'
    },
    'tu_vung_nha_ga_tau_hoa': {
      url: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1000&q=80',
      titleZh: '铁路客运与车站',
      accent: 'from-stone-800 to-blue-950'
    },
    'tu_vung_ve_tet_nguyen_dan': {
      url: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1000&q=80',
      titleZh: '春节年俗与喜庆',
      accent: 'from-red-800 to-[#8B1E1E]'
    },
    'tu_cung_chu_de_quan_su_quan_doi': {
      url: 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1000&q=80',
      titleZh: '军事国防与武装',
      accent: 'from-stone-800 to-emerald-950'
    },
    'tu_vung_chuyen_nganh_xuat_nhap_khau': {
      url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1000&q=80',
      titleZh: '进出口报关物流',
      accent: 'from-blue-800 to-indigo-950'
    },
    'tu_vung_chuyen_nganh_han_xi': {
      url: 'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=1000&q=80',
      titleZh: '焊接工艺与机械',
      accent: 'from-orange-700 to-stone-900'
    },
    'tu_vung_chu_de_cac_loai_chim': {
      url: 'https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=1000&q=80',
      titleZh: '鸟类与飞禽世界',
      accent: 'from-teal-700 to-emerald-950'
    },
    'tu_vung_chu_de_bao_hiem': {
      url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1000&q=80',
      titleZh: '人身财产与保险',
      accent: 'from-blue-800 to-cyan-950'
    },
    'tu_vung_chu_de_cac_loai_gia_vi': {
      url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=1000&q=80',
      titleZh: '调味品与香料',
      accent: 'from-amber-800 to-red-950'
    },
    'tu_vung_chu_de_thue_nha': {
      url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80',
      titleZh: '租房与房屋租赁',
      accent: 'from-stone-800 to-amber-900'
    },
    'tu_vung_chu_de_nau_an': {
      url: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1000&q=80',
      titleZh: '烹饪与厨房烹调',
      accent: 'from-orange-800 to-amber-950'
    },
    'tu_vung_chu_de_goi_do_uong': {
      url: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1000&q=80',
      titleZh: '饮品与酒水点单',
      accent: 'from-teal-800 to-emerald-950'
    },
    'tu_vung_ve_mon_an': {
      url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80',
      titleZh: '菜肴与中华美食',
      accent: 'from-amber-700 to-red-950'
    },
    'tu_vung_rau_cu_qua': {
      url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1000&q=80',
      titleZh: '蔬菜与生鲜果蔬',
      accent: 'from-emerald-700 to-teal-900'
    },
    'tu_vung_ve_cac_loai_thit': {
      url: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=1000&q=80',
      titleZh: '肉类与生鲜食材',
      accent: 'from-rose-800 to-red-950'
    },
    'tu_vung_chu_de_hai_san': {
      url: 'https://images.unsplash.com/photo-1615141982883-c7ad0e69fd62?auto=format&fit=crop&w=1000&q=80',
      titleZh: '海鲜与水产水味',
      accent: 'from-blue-800 to-cyan-950'
    },
    'tu_vung_noi_that_ngoai_that': {
      url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80',
      titleZh: '家具与室内软装',
      accent: 'from-amber-800 to-stone-900'
    },
    'tu_vung_chu_de_phong_tam': {
      url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1000&q=80',
      titleZh: '卫浴与洗漱空间',
      accent: 'from-sky-800 to-slate-900'
    },
    'tu_vung_chu_de_gia_dinh': {
      url: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1000&q=80',
      titleZh: '家庭家庭成员与亲属',
      accent: 'from-amber-700 to-rose-950'
    },
    'tu_vung_chu_de_banh_keo': {
      url: 'https://images.unsplash.com/photo-1582293041079-7814c2f12063?auto=format&fit=crop&w=1000&q=80',
      titleZh: '甜品点心与糖果',
      accent: 'from-pink-800 to-purple-950'
    },
    'tu_vung_chu_de_my_pham': {
      url: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80',
      titleZh: '美妆与护肤品',
      accent: 'from-rose-800 to-pink-950'
    },
    'tu_vung_ten_cac_loai_hoa': {
      url: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1000&q=80',
      titleZh: '花卉与植物花朵',
      accent: 'from-pink-700 to-rose-950'
    },
    'tu_vung_chu_de_mau_sac': {
      url: 'https://images.unsplash.com/photo-1500462918059-b1a0cb512f1d?auto=format&fit=crop&w=1000&q=80',
      titleZh: '色彩与视觉颜色',
      accent: 'from-indigo-800 to-purple-950'
    },
    'tu_vung_chu_de_giao_thong': {
      url: 'https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=1000&q=80',
      titleZh: '城市交通与出行',
      accent: 'from-blue-700 to-slate-950'
    },
    'tu_vung_chu_de_the_thao': {
      url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1000&q=80',
      titleZh: '体育运动与竞赛',
      accent: 'from-emerald-700 to-sky-950'
    },
    'tu_vung_nha_hang_khach_san': {
      url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80',
      titleZh: '酒店与餐饮服务',
      accent: 'from-amber-700 to-stone-900'
    },
    'tu_vung_ve_dien_thoai': {
      url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=80',
      titleZh: '智能手机与通信',
      accent: 'from-indigo-800 to-blue-950'
    },
    'tu_vung_chu_de_bat_dong_san': {
      url: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1000&q=80',
      titleZh: '房地产与楼盘物业',
      accent: 'from-teal-800 to-slate-900'
    },
    'tu_vung_o_to_phu_tung_o_to': {
      url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80',
      titleZh: '汽车与汽配零件',
      accent: 'from-red-800 to-stone-900'
    },
    'tu_vung_linh_kien_phu_tung_xe_may': {
      url: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1000&q=80',
      titleZh: '摩托车与机车配件',
      accent: 'from-orange-800 to-stone-900'
    },
    'tu_vung_chuyen_nganh_co_khi': {
      url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80',
      titleZh: '机械加工与模具',
      accent: 'from-stone-800 to-amber-950'
    },
    'tu_vung_van_phong_pham': {
      url: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=1000&q=80',
      titleZh: '办公用品与文具',
      accent: 'from-amber-700 to-stone-800'
    },
    'tu_vung_chu_de_chup_anh': {
      url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80',
      titleZh: '摄影与照相器材',
      accent: 'from-slate-800 to-stone-950'
    },
    'tu_vung_chu_de_bong_da': {
      url: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&w=1000&q=80',
      titleZh: '足球运动与比赛',
      accent: 'from-emerald-700 to-stone-900'
    },
    'tu_vung_chu_de_bong_ro': {
      url: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1000&q=80',
      titleZh: '篮球运动与赛事',
      accent: 'from-amber-600 to-orange-950'
    },
    'tu_vung_chu_de_du_lich': {
      url: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1000&q=80',
      titleZh: '环球旅行与度假',
      accent: 'from-sky-700 to-blue-950'
    },
    'tu_vung_chu_de_may_bay_san_bay': {
      url: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1000&q=80',
      titleZh: '民航客机与机场',
      accent: 'from-blue-700 to-indigo-950'
    },
    'tu_vung_chu_de_ben_xe_khach': {
      url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1000&q=80',
      titleZh: '客运总站与长途车',
      accent: 'from-amber-700 to-stone-900'
    },
    'tu_vung_chuyen_nghanh_spa': {
      url: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1000&q=80',
      titleZh: '水疗养生与按摩',
      accent: 'from-teal-800 to-emerald-950'
    },
    'tu_vung_vat_lieu_xay_dung': {
      url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1000&q=80',
      titleZh: '建筑工程与建材',
      accent: 'from-amber-800 to-stone-900'
    },
    'tu_vung_chuyen_nganh_sat_thep': {
      url: 'https://images.unsplash.com/photo-1535813547-99c456a41d4a?auto=format&fit=crop&w=1000&q=80',
      titleZh: '钢铁冶炼与型材',
      accent: 'from-slate-800 to-stone-950'
    },
    'tu_vung_chu_de_tinh_yeu_ngon_tinh': {
      url: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1000&q=80',
      titleZh: '恋爱甜蜜与情感',
      accent: 'from-pink-700 to-rose-950'
    },
    'tu_vung_ve_tinh_cach_cam_xuc': {
      url: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=1000&q=80',
      titleZh: '心境情绪与性格',
      accent: 'from-amber-700 to-purple-950'
    },
    'tu_vung_cuoi_hoi': {
      url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
      titleZh: '婚礼婚庆与良缘',
      accent: 'from-red-700 to-rose-950'
    },
    'tu_vung_chu_de_giang_sinh': {
      url: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=1000&q=80',
      titleZh: '圣诞佳节与冬日',
      accent: 'from-emerald-800 to-red-950'
    },
    'tu_vung_picnic_da_ngoai': {
      url: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&w=1000&q=80',
      titleZh: '野餐露营与郊游',
      accent: 'from-emerald-700 to-amber-900'
    },
    'tu_vung_ten_cac_loai_nam': {
      url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1000&q=80',
      titleZh: '食用菌类与鲜蕈',
      accent: 'from-stone-800 to-amber-950'
    },
    'tu_vung_ten_cac_loai_gao': {
      url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1000&q=80',
      titleZh: '五谷稻谷与大米',
      accent: 'from-amber-600 to-yellow-950'
    },
    'tu_vung_chu_de_cat_toc': {
      url: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1000&q=80',
      titleZh: '理发美发与造型',
      accent: 'from-stone-800 to-amber-950'
    },
    'tu_vung_chuyen_nghanh_luat': {
      url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1000&q=80',
      titleZh: '法律条文与司法',
      accent: 'from-slate-800 to-stone-950'
    },
    'tu_vung_ve_moi_truong': {
      url: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1000&q=80',
      titleZh: '生态环保与自然',
      accent: 'from-emerald-700 to-teal-950'
    },
    'tu_vung_chu_de_thoi_gian_va_thoi_tiet': {
      url: 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=1000&q=80',
      titleZh: '时令四季与天气',
      accent: 'from-sky-700 to-blue-950'
    },
    'separable_verbs': {
      url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1000&q=80',
      titleZh: '离合词与语法专练',
      accent: 'from-amber-700 to-indigo-950'
    },
    'thanh_ngu_tuc_ngu_tieng_trung': {
      url: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=1000&q=80',
      titleZh: '成语俗语与中华典故',
      accent: 'from-amber-800 to-red-950'
    },
    'tu_vung_ho_ten_tieng_trung': {
      url: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=80',
      titleZh: '中文百家姓与人名',
      accent: 'from-rose-800 to-stone-900'
    },
    'measure_words': {
      url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1000&q=80',
      titleZh: '量词搭配与实用范例',
      accent: 'from-blue-800 to-indigo-950'
    },
    'tu_vung_chu_de_dau_mo_dau_khi': {
      url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
      titleZh: '石油天然气与能源',
      accent: 'from-stone-800 to-amber-950'
    },
    'tu_vung_chu_de_om_dau': {
      url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=1000&q=80',
      titleZh: '疾病症状与就医问诊',
      accent: 'from-teal-800 to-slate-900'
    },
    'tu_vung_nganh_nong_nghiep': {
      url: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1000&q=80',
      titleZh: '农业耕作与现代田园',
      accent: 'from-emerald-700 to-amber-900'
    },
    'tu_vung_chuyen_nganh_kinh_te': {
      url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=80',
      titleZh: '宏观经济与金融市场',
      accent: 'from-blue-800 to-indigo-950'
    },
    'tu_vung_chuyen_nganh_nhan_su': {
      url: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1000&q=80',
      titleZh: '人力资源与企业管理',
      accent: 'from-indigo-800 to-slate-900'
    },
    'tu_vung_chu_de_du_tiec': {
      url: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1000&q=80',
      titleZh: '商务宴会与社交礼仪',
      accent: 'from-amber-700 to-purple-950'
    },
    'tu_vung_cong_viec_nghe_nghiep': {
      url: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1000&q=80',
      titleZh: '职场百业与专业职务',
      accent: 'from-blue-800 to-teal-950'
    },
    'tu_vung_thue_va_hai_quan': {
      url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1000&q=80',
      titleZh: '海关通关与税收监管',
      accent: 'from-blue-900 to-slate-950'
    },
    'tu_vung_chu_de_co_khi': {
      url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80',
      titleZh: '机械传动与零件加工',
      accent: 'from-stone-800 to-amber-950'
    },
    'tu_vung_chu_de_toi_pham': {
      url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1000&q=80',
      titleZh: '刑侦司法与警务安全',
      accent: 'from-stone-900 to-slate-950'
    },
    'tu_vung_chuyen_nganh_det_soi_det_may': {
      url: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1000&q=80',
      titleZh: '纺织织造与纺纱面料',
      accent: 'from-rose-800 to-stone-900'
    },
    'tu_vung_phim_co_trang': {
      url: 'https://images.unsplash.com/photo-1508807526345-15e9b5f4eaff?auto=format&fit=crop&w=1000&q=80',
      titleZh: '古装影视与宫廷传统',
      accent: 'from-red-800 to-amber-950'
    },
    'tu_vung_hop_dong_mua_ban': {
      url: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=1000&q=80',
      titleZh: '商务合同与购销协议',
      accent: 'from-slate-800 to-blue-950'
    },
    'tu_vung_so_yeu_ly_lich': {
      url: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?auto=format&fit=crop&w=1000&q=80',
      titleZh: '个人履历与求职申请',
      accent: 'from-teal-800 to-indigo-950'
    },
    'tu_vung_dien_tu_dien_lanh': {
      url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80',
      titleZh: '电子元器件与制冷机电',
      accent: 'from-cyan-900 to-blue-950'
    },
    'tu_vung_phong_van_xin_viec': {
      url: 'https://images.unsplash.com/photo-1565688534245-05d6b5be184a?auto=format&fit=crop&w=1000&q=80',
      titleZh: '求职面试与应聘问答',
      accent: 'from-blue-800 to-slate-900'
    },
    'tu_vung_thuong_hieu_noi_tieng': {
      url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80',
      titleZh: '全球名牌与知名商标',
      accent: 'from-amber-800 to-stone-900'
    },
    'tu_vung_chuyen_nganh_cac_loai_vai': {
      url: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=80',
      titleZh: '面料质地与布料大全',
      accent: 'from-pink-800 to-purple-950'
    },
    'tu_vung_quang_cao_marketing': {
      url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=80',
      titleZh: '广告策划与整合营销',
      accent: 'from-indigo-700 to-purple-950'
    },
    'tu_vung_chu_de_to_tung_hinh_su': {
      url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1000&q=80',
      titleZh: '刑事诉讼与庭审辩护',
      accent: 'from-stone-900 to-slate-950'
    },
    'tu_vung_phong_chay_chua_chay': {
      url: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1000&q=80',
      titleZh: '消防救援与应急减灾',
      accent: 'from-red-700 to-orange-950'
    },
    'tu_vung_to_chuc_chinh_tri_nha_nuoc': {
      url: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1000&q=80',
      titleZh: '国家机构与政治体制',
      accent: 'from-slate-800 to-blue-950'
    },
    'tu_vung_bo_phan_chuc_vu_phong_ban': {
      url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80',
      titleZh: '企业职能部门与职级',
      accent: 'from-blue-800 to-indigo-950'
    },
    'tu_vung_de_buu_dien_buu_chinh': {
      url: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1000&q=80',
      titleZh: '邮政快递与寄件派送',
      accent: 'from-amber-700 to-emerald-950'
    },
    'tu_vung_the_thao_duoi_nuoc': {
      url: 'https://images.unsplash.com/photo-1530549387789-4c1017266635?auto=format&fit=crop&w=1000&q=80',
      titleZh: '水上竞技与游泳运动',
      accent: 'from-cyan-700 to-blue-950'
    },
    'tu_vung_nhua_cao_su': {
      url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80',
      titleZh: '橡胶高分子与塑料制造',
      accent: 'from-slate-800 to-stone-900'
    },
    'tu_vung_chu_de_tennis': {
      url: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=1000&q=80',
      titleZh: '网球运动与大满贯赛事',
      accent: 'from-emerald-700 to-sky-950'
    },
    'tu_vung_chu_de_danh_golf': {
      url: 'https://images.unsplash.com/photo-1535131749006-b7f58c99034b?auto=format&fit=crop&w=1000&q=80',
      titleZh: '高尔夫球场与挥杆球艺',
      accent: 'from-emerald-800 to-teal-950'
    },
    'tu_vung_chu_de_tang_le': {
      url: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1000&q=80',
      titleZh: '白事祭奠与追思礼仪',
      accent: 'from-stone-800 to-slate-950'
    },
    'tu_vung_chu_de_cat_may_quan_ao': {
      url: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1000&q=80',
      titleZh: '成衣剪裁与手工缝纫',
      accent: 'from-amber-800 to-rose-950'
    },
    'tu_vung_chuyen_nganh_go': {
      url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80',
      titleZh: '木材原木与木器加工',
      accent: 'from-amber-900 to-stone-900'
    },
    'tu_vung_cac_nganh_cong_nghiep': {
      url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80',
      titleZh: '重工制造与产业集群',
      accent: 'from-slate-800 to-zinc-950'
    },
    'tu_vung_mua_ban_hang_online': {
      url: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=1000&q=80',
      titleZh: '网络电商与网购快递',
      accent: 'from-orange-700 to-amber-950'
    },
    'tu_vung_chu_de_bong_chuyen': {
      url: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?auto=format&fit=crop&w=1000&q=80',
      titleZh: '排球竞技与垫球拦网',
      accent: 'from-blue-700 to-amber-950'
    },
    'tu_vung_ve_mon_dien': {
      url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1000&q=80',
      titleZh: '田径田赛与径赛奔跑',
      accent: 'from-red-700 to-stone-900'
    },
    'tu_vung_cach_doc_tien_te_trong_tieng_trung': {
      url: 'https://images.unsplash.com/photo-1580519542036-c47de6196ba5?auto=format&fit=crop&w=1000&q=80',
      titleZh: '人民币与外汇货币面额',
      accent: 'from-red-800 to-amber-950'
    },
    'tu_vung_chuyen_nghanh_sat_thep': {
      url: 'https://images.unsplash.com/photo-1535813547-99c456a41d4a?auto=format&fit=crop&w=1000&q=80',
      titleZh: '钢铁冶炼与轧钢型材',
      accent: 'from-slate-800 to-stone-950'
    },
    'tu_vung_chu_de_bong_chay': {
      url: 'https://images.unsplash.com/photo-1508344928928-7165b67de128?auto=format&fit=crop&w=1000&q=80',
      titleZh: '棒球运动与击球跑垒',
      accent: 'from-amber-800 to-stone-900'
    },
    'tu_vung_chuyen_nganh_may_mac': {
      url: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1000&q=80',
      titleZh: '服装制衣与流水车间',
      accent: 'from-pink-800 to-slate-900'
    },
    'tu_vung_ve_tu_ngoai_lai': {
      url: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1000&q=80',
      titleZh: '外来词与音译借词',
      accent: 'from-indigo-800 to-sky-950'
    },
    'tu_vung_khai_thac_khoang_san': {
      url: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?auto=format&fit=crop&w=1000&q=80',
      titleZh: '矿产资源与地质开采',
      accent: 'from-stone-800 to-amber-950'
    },
    'tu_vung_cac_loai_than_trong_tieng_trung': {
      url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
      titleZh: '煤炭开采与燃料能源',
      accent: 'from-stone-900 to-zinc-950'
    },
    'tu_vung_nganh_dien_nuoc_may_bom': {
      url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80',
      titleZh: '给排水与电机水泵',
      accent: 'from-sky-800 to-stone-900'
    },
    'tu_vung_xuat_nhap_canh': {
      url: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1000&q=80',
      titleZh: '出入境签证与边检查验',
      accent: 'from-blue-800 to-slate-950'
    },
    'tu_vung_tinh_yeu_ngon_tinh': {
      url: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1000&q=80',
      titleZh: '甜蜜爱恋与心动情话',
      accent: 'from-rose-700 to-pink-950'
    },
    'tu_vung_chu_de_cong_xuong': {
      url: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1000&q=80',
      titleZh: '现代工场与车间作业',
      accent: 'from-stone-800 to-blue-950'
    },
    'tu_vung_video_cassette_mau': {
      url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1000&q=80',
      titleZh: '影视录像与磁带影音',
      accent: 'from-slate-800 to-purple-950'
    },
    'tu_vung_ve_gioi_showbiz': {
      url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=80',
      titleZh: '演艺娱乐圈与明星风采',
      accent: 'from-purple-800 to-pink-950'
    },
    'tu_vung_chuyen_nghanh_kien_truc': {
      url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80',
      titleZh: '建筑规划与空间构筑',
      accent: 'from-slate-800 to-blue-950'
    },
    'tu_vung_word_excel_va_powerpoint': {
      url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1000&q=80',
      titleZh: '办公软件与电脑文档',
      accent: 'from-blue-800 to-emerald-950'
    },
    'tu_vung_chuyen_nganh_ve_oc_vit': {
      url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=1000&q=80',
      titleZh: '螺钉紧固件与五金标准件',
      accent: 'from-stone-800 to-slate-900'
    },
    'tu_vung_cac_loai_bot': {
      url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=1000&q=80',
      titleZh: '食用面粉与淀粉粮谷',
      accent: 'from-amber-700 to-yellow-950'
    },
    'tu_vung_ve_gia_cam_va_trung': {
      url: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=1000&q=80',
      titleZh: '家禽禽蛋与新鲜蛋品',
      accent: 'from-amber-800 to-stone-900'
    },
    'tu_vung_chu_de_doc_than': {
      url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80',
      titleZh: '独立生活与单身青年',
      accent: 'from-teal-800 to-slate-900'
    },
    'hoi_thoai_tieng_hoa_hang_ngay': {
      url: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1000&q=80',
      titleZh: '日常情境与实用口语',
      accent: 'from-amber-700 to-rose-950'
    }
  };

  // 2. WORD-SPECIFIC ILLUSTRATIVE IMAGES (Kho ảnh đối tượng cụ thể từng từ)
  const CONCRETE_WORD_IMAGES = {
    // Trái cây (Fruits)
    '苹果': 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',
    '香蕉': 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=600&q=80',
    '西瓜': 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=600&q=80',
    '草莓': 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=600&q=80',
    '葡萄': 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=600&q=80',
    '橘子': 'https://images.unsplash.com/photo-1557800636-894a64c1696f?auto=format&fit=crop&w=600&q=80',
    '菠萝': 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=600&q=80',
    '芒果': 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=600&q=80',
    '柠檬': 'https://images.unsplash.com/photo-1533038590840-1cde6e668a91?auto=format&fit=crop&w=600&q=80',
    '桃子': 'https://images.unsplash.com/photo-1629828874514-c1e5103f2150?auto=format&fit=crop&w=600&q=80',
    '荔枝': 'https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=600&q=80',
    '芭蕉': 'https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=600&q=80',

    // Ẩm thực (Food & Drink)
    '米饭': 'https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=600&q=80',
    '面条': 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80',
    '饺子': 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=600&q=80',
    '包子': 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80',
    '火锅': 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=600&q=80',
    '茶': 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
    '咖啡': 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80',
    '牛奶': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80',
    '啤酒': 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?auto=format&fit=crop&w=600&q=80',
    '牛肉': 'https://images.unsplash.com/photo-1558030006-450675393462?auto=format&fit=crop&w=600&q=80',
    '鸡肉': 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=600&q=80',
    '鱼': 'https://images.unsplash.com/photo-1534483509719-3feaee7c30da?auto=format&fit=crop&w=600&q=80',

    // Động vật (Animals)
    '猫': 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=600&q=80',
    '狗': 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80',
    '大熊猫': 'https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?auto=format&fit=crop&w=600&q=80',
    '熊猫': 'https://images.unsplash.com/photo-1564349683136-77e08dba1ef7?auto=format&fit=crop&w=600&q=80',
    '鸟': 'https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=600&q=80',
    '马': 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
    '牛': 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=600&q=80',
    '羊': 'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=600&q=80',
    '猴子': 'https://images.unsplash.com/photo-1540573133985-87b6da6d54a9?auto=format&fit=crop&w=600&q=80',
    '兔子': 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=600&q=80',
    '老虎': 'https://images.unsplash.com/photo-1534188753412-3e26d0d618d6?auto=format&fit=crop&w=600&q=80',
    '狮子': 'https://images.unsplash.com/photo-1614027164847-1b28cfe1df60?auto=format&fit=crop&w=600&q=80',
    '大象': 'https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?auto=format&fit=crop&w=600&q=80',

    // Phương tiện & Giao thông
    '汽车': 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80',
    '出租车': 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    '公共汽车': 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
    '自行车': 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=600&q=80',
    '火车': 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=600&q=80',
    '高铁': 'https://images.unsplash.com/photo-1532105956626-9569c03602f6?auto=format&fit=crop&w=600&q=80',
    '地铁': 'https://images.unsplash.com/photo-1555529771-835f59fc5efe?auto=format&fit=crop&w=600&q=80',
    '飞机': 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=600&q=80',
    '轮船': 'https://images.unsplash.com/photo-1505705694340-019e1e335916?auto=format&fit=crop&w=600&q=80',

    // Trường học & Thiết bị
    '学校': 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=600&q=80',
    '老师': 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=600&q=80',
    '学生': 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=600&q=80',
    '书': 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    '电脑': 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80',
    '手机': 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
    '笔': 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=600&q=80',

    // Y tế & Sức khỏe
    '医院': 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=600&q=80',
    '医生': 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80',
    '护士': 'https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=600&q=80',
    '药': 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80',

    // Trang phục & Đồ dùng
    '衣服': 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=600&q=80',
    '衬衫': 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=600&q=80',
    '裙子': 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=600&q=80',
    '鞋子': 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80',
    '帽子': 'https://images.unsplash.com/photo-1534215754734-18e55d13e346?auto=format&fit=crop&w=600&q=80',

    // Thiên nhiên & Thời tiết
    '太阳': 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80',
    '月亮': 'https://images.unsplash.com/photo-1532693322450-2cb5c511067d?auto=format&fit=crop&w=600&q=80',
    '雨': 'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?auto=format&fit=crop&w=600&q=80',
    '雪': 'https://images.unsplash.com/photo-1491002052546-bf38f186af56?auto=format&fit=crop&w=600&q=80',
    '花': 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=600&q=80',
    '树': 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=600&q=80',

    // Gia vị & Nguyên liệu nấu ăn
    '葱': 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=80',
    '洋葱': 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=600&q=80',
    '蒜': 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=600&q=80',
    '大蒜': 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?auto=format&fit=crop&w=600&q=80',
    '姜': 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=600&q=80',
    '生姜': 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=600&q=80',
    '辣椒': 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=600&q=80',
    '胡椒': 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=80',
    '盐': 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?auto=format&fit=crop&w=600&q=80',
    '糖': 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80',
    '白糖': 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=600&q=80',
    '油': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
    '食用油': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=600&q=80',
    '醋': 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
    '酱油': 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',

    // Phương pháp nấu ăn & Bếp núc
    '烤': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80',
    '烤肉': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80',
    '炒': 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=600&q=80',
    '炒菜': 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?auto=format&fit=crop&w=600&q=80',
    '煮': 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=80',
    '煎': 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80',
    '蒸': 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80',
    '切': 'https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?auto=format&fit=crop&w=600&q=80',

    // Nhà cửa, phòng ốc & Nội thất
    '房': 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
    '房子': 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
    '租房': 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
    '门': 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80',
    '窗': 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=600&q=80',
    '窗户': 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=600&q=80',
    '床': 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=600&q=80',
    '桌子': 'https://images.unsplash.com/photo-1530018607912-eff2daa1bac4?auto=format&fit=crop&w=600&q=80',
    '椅子': 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80',
    '沙发': 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80',
    '厨房': 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80',
    '阳台': 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80',
    '卫生间': 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80',
    '空调': 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&w=600&q=80',
    '冰箱': 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=600&q=80',
    '电视': 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=600&q=80',
    '洗衣机': 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=600&q=80',
    '旁': 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
    '旁边': 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
    '间': 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
    '倒': 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=600&q=80',
    '中间': 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',

    // Rau củ & Thịt tươi
    '白菜': 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80',
    '土豆': 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80',
    '西红柿': 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
    '番茄': 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
    '黄瓜': 'https://images.unsplash.com/photo-1449339854873-750e6913301b?auto=format&fit=crop&w=600&q=80',
    '胡萝卜': 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=600&q=80',
    '蘑菇': 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80',
    '玉米': 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=600&q=80',
    '猪肉': 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=600&q=80',
    '羊肉': 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
    '鸭肉': 'https://images.unsplash.com/photo-1518492104633-130d0cc84637?auto=format&fit=crop&w=600&q=80',
    '鸡蛋': 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=600&q=80',
    '虾': 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=600&q=80',
    '螃蟹': 'https://images.unsplash.com/photo-1559742811-822873691df8?auto=format&fit=crop&w=600&q=80',

    // Đồ uống & Thời trang
    '水': 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80',
    '果汁': 'https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=600&q=80',
    '可乐': 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=600&q=80',
    '红酒': 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=600&q=80',
    '豆浆': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80',
    '裤子': 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80',
    '外套': 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
    '袜子': 'https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?auto=format&fit=crop&w=600&q=80',
    '手套': 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=600&q=80',
    '围巾': 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=600&q=80'
  };

  /** Lấy thông tin ảnh minh họa cho một từ vựng bất kỳ */
  function getWordIllustration(item) {
    if (!item) return null;
    const title = (item.title || '').trim();
    const cleanTitle = title.replace(/[^\u4e00-\u9fa5]/g, '');

    // 1. Check exact word match
    if (CONCRETE_WORD_IMAGES[cleanTitle]) {
      return {
        url: CONCRETE_WORD_IMAGES[cleanTitle],
        isSpecific: true,
        caption: `${item.title} (${item.meaning || ''})`
      };
    }

    // 2. Check semantic substring match
    for (const [kw, imgUrl] of Object.entries(CONCRETE_WORD_IMAGES)) {
      if (kw.length >= 2 && cleanTitle.includes(kw)) {
        return {
          url: imgUrl,
          isSpecific: true,
          caption: `${item.title} - ${item.meaning || ''}`
        };
      }
      if (cleanTitle.length >= 2 && kw.includes(cleanTitle) && kw.length <= cleanTitle.length + 1) {
        return {
          url: imgUrl,
          isSpecific: true,
          caption: `${item.title} - ${item.meaning || ''}`
        };
      }
    }

    // 3. Fallback to Topic Context Illustration
    const topicCover = TOPIC_COVER_MAP[item.topicId];
    if (topicCover && topicCover.url) {
      return {
        url: topicCover.url,
        isSpecific: false,
        caption: topicCover.titleZh || 'Hình ảnh chủ đề'
      };
    }

    // 4. Fallback to Super Category Cover
    let superKey = 'daily';
    if (typeof window.getTopicSuperCategory === 'function') {
      superKey = window.getTopicSuperCategory(item.topicId) || 'daily';
    }
    const superCover = DEFAULT_SUPER_COVERS[superKey] || DEFAULT_SUPER_COVERS.all;

    return {
      url: superCover.url,
      isSpecific: false,
      caption: superCover.titleVi || 'Minh họa chủ đề'
    };
  }

  /** Lấy ảnh bìa chủ đề */
  function getTopicCoverInfo(topicId, superCategory) {
    if (topicId && topicId !== 'all' && TOPIC_COVER_MAP[topicId]) {
      return TOPIC_COVER_MAP[topicId];
    }
    const sKey = superCategory || 'all';
    return DEFAULT_SUPER_COVERS[sKey] || DEFAULT_SUPER_COVERS.all;
  }

  /** Render Topic Hero Banner with Visual Cover */
  function renderTopicHeroBanner() {
    const bannerContainer = document.getElementById('topicHeroBanner');
    if (!bannerContainer) return;

    const topicId = window.currentDictTopic || 'all';
    const superCat = window.currentSuperCategory || 'all';
    const isAll = topicId === 'all';
    const coverInfo = getTopicCoverInfo(topicId, superCat);

    let topicNameVi = 'Tất Cả 125 Chủ Đề';
    let topicNameZh = coverInfo.titleZh || '主题词汇库';
    let topicIcon = '🌟';
    let topicCount = 14605;
    let topicDesc = coverInfo.desc || 'Hệ thống từ vựng phân loại theo chủ đề đời sống, kỹ thuật và thương mại chuẩn quốc tế.';

    if (!isAll && typeof window.getTopicInfo === 'function') {
      const tInfo = window.getTopicInfo(topicId);
      if (tInfo && tInfo.name) {
        topicNameVi = tInfo.fullName || tInfo.name;
        topicIcon = tInfo.icon || '🏷️';
        topicCount = tInfo.count || 300;
        topicDesc = tInfo.desc || `Toàn bộ ${topicCount} từ vựng chuyên sâu về ${topicNameVi}.`;
      }
    }

    bannerContainer.innerHTML = `
      <div class="relative overflow-hidden rounded-3xl bg-stone-900 text-white min-h-[180px] sm:min-h-[220px] flex items-end p-5 sm:p-7 shadow-lg group">
        <!-- Background Image with Gradient Overlay -->
        <img 
          src="${coverInfo.url}" 
          alt="${topicNameVi}" 
          loading="lazy"
          class="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 opacity-40 dark:opacity-30"
        />
        <div class="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/70 to-transparent"></div>

        <!-- Banner Content -->
        <div class="relative z-10 w-full flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div class="space-y-1.5 max-w-2xl">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-3 py-1 rounded-full text-xs font-black bg-amber-500/90 text-stone-950 shadow-xs flex items-center gap-1.5">
                <span>${topicIcon}</span>
                <span>${isAll ? 'Đại Danh Mục' : 'Chủ Đề Trọng Tâm'}</span>
              </span>
              <span class="px-2.5 py-0.5 rounded-full text-2xs font-bold bg-white/20 backdrop-blur-md text-amber-200 border border-white/20">
                ${topicCount.toLocaleString()} từ vựng có ảnh minh họa
              </span>
            </div>

            <div class="flex items-baseline gap-3 flex-wrap pt-1">
              <h2 class="text-2xl sm:text-3xl font-black font-serif-luxury tracking-tight text-white drop-shadow-sm">
                ${topicNameVi}
              </h2>
              ${topicNameZh ? `<span class="font-hanzi text-lg sm:text-xl font-bold text-amber-300/90">${topicNameZh}</span>` : ''}
            </div>

            <p class="text-xs sm:text-sm text-stone-300 font-medium leading-relaxed drop-shadow-sm">
              ${topicDesc}
            </p>
          </div>

          <div class="flex items-center gap-2 flex-wrap shrink-0">
            <button 
              onclick="startTopicFlashcards()" 
              class="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 shadow-md flex items-center gap-2 transition-all cursor-pointer font-sans"
              title="Mở chế độ Flashcard ôn tập kèm hình ảnh">
              <i data-lucide="layers" class="w-4 h-4"></i>
              <span>Luyện Flashcard Hình Ảnh</span>
            </button>
            <button 
              onclick="toggleTopicImages()" 
              class="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/20 hover:bg-white/30 backdrop-blur-md text-white border border-white/30 shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="Bật hoặc tắt hình ảnh trên các thẻ từ vựng">
              <i data-lucide="image" class="w-4 h-4 text-amber-300"></i>
              <span>${showVisualImages ? 'Tắt ảnh thẻ' : 'Hiện ảnh thẻ'}</span>
            </button>
          </div>
        </div>
      </div>
    `;

    if (typeof refreshIcons === 'function') refreshIcons(bannerContainer);
  }

  /** Bật / Tắt hiển thị ảnh minh họa trên các thẻ từ vựng */
  function toggleTopicImages() {
    showVisualImages = !showVisualImages;
    localStorage.setItem('thematicVocabShowImages', showVisualImages);
    
    const label = document.getElementById('topicToggleImagesLabel');
    if (label) {
      label.innerText = showVisualImages ? 'Ảnh: BẬT' : 'Ảnh: TẮT';
    }

    renderTopicHeroBanner();
    if (typeof window.renderTopicDictionary === 'function') {
      window.renderTopicDictionary(true);
    }

    if (typeof showToast === 'function') {
      showToast(showVisualImages ? 'Đã bật chế độ thẻ có ảnh minh họa trực quan 🖼️' : 'Đã chuyển sang chế độ thẻ tinh gọn (text-only)', 'info');
    }
  }

  /** Mở Lightbox xem ảnh minh họa toàn cảnh & phát âm */
  function openVisualLightbox(title, pinyin, meaning, imageUrl, topicName) {
    if (typeof window.openWordModal === 'function') {
      window.openWordModal(title, pinyin, meaning);
      return;
    }
  }

  // Export functions to window
  window.showVisualImages = () => showVisualImages;
  window.getWordIllustration = getWordIllustration;
  window.getTopicCoverInfo = getTopicCoverInfo;
  window.renderTopicHeroBanner = renderTopicHeroBanner;
  window.toggleTopicImages = toggleTopicImages;
  window.openVisualLightbox = openVisualLightbox;

})(window);
