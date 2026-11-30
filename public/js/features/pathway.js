if (typeof escapeHtml !== 'function') {
  escapeHtml = function (s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  };
}

// ==================== HSK 3.0 MASTER PROGRESS & LEARNING LOOP ====================
const HSK30_COMPLETED_KEY = 'yuhan_hsk30_completed_lessons';
const HSK30_LAST_LESSON_KEY = 'yuhan_hsk30_last_lesson';

function getHsk30CompletedLessons() {
  if (typeof storage !== 'undefined' && storage.get) {
    return storage.get(HSK30_COMPLETED_KEY, {}) || {};
  }
  try {
    return JSON.parse(((typeof localStorage !== 'undefined' && localStorage) ? localStorage.getItem(HSK30_COMPLETED_KEY) : null) || '{}');
  } catch (e) {
    return {};
  }
}

function isHsk30LessonCompleted(level, lessonNumber) {
  const completed = getHsk30CompletedLessons();
  return !!completed[`${level}_${lessonNumber}`];
}

function markHsk30LessonCompleted(level, lessonNumber) {
  const completed = getHsk30CompletedLessons();
  const key = `${level}_${lessonNumber}`;
  if (!completed[key]) {
    completed[key] = { completedAt: Date.now() };
    if (typeof storage !== 'undefined' && storage.set) {
      storage.set(HSK30_COMPLETED_KEY, completed);
    } else {
      if (typeof localStorage !== 'undefined' && localStorage) localStorage.setItem(HSK30_COMPLETED_KEY, JSON.stringify(completed));
    }
    }

  recordHsk30LessonVisited(level, lessonNumber, true);

  if (typeof renderHomeResume === 'function') renderHomeResume();
  const container = document.getElementById('hsk30DedicatedCardsContainer');
  if (container && document.getElementById('tab-hsk30') && !document.getElementById('tab-hsk30').classList.contains('hidden')) {
    renderHsk30DedicatedCards(container);
  }
}

function recordHsk30LessonVisited(level, lessonNumber, isCompleted = false) {
  const all = (typeof hsk30RoadmapData !== 'undefined' && hsk30RoadmapData && (hsk30RoadmapData.standardCourse68Lessons || hsk30RoadmapData.standardCourseLessons)) || [];
  const found = all.find(l => Number(l.hskLevel) === Number(level) && Number(l.lessonNumber) === Number(lessonNumber));
  const record = {
    level: Number(level),
    lessonNumber: Number(lessonNumber),
    titleZh: found ? found.titleZh : '',
    titleVi: found ? found.titleVi : '',
    titlePinyin: found ? found.titlePinyin : '',
    completed: isCompleted,
    timestamp: Date.now()
  };

  if (typeof storage !== 'undefined' && storage.set) {
    storage.set(HSK30_LAST_LESSON_KEY, record);
  } else {
    if (typeof localStorage !== 'undefined' && localStorage) localStorage.setItem(HSK30_LAST_LESSON_KEY, JSON.stringify(record));
  }

  if (typeof userProfile !== 'undefined' && userProfile) {
    userProfile.lastHsk30Lesson = record;
    if (typeof storage !== 'undefined' && storage.set && typeof PROFILE_STORAGE_KEY !== 'undefined') {
      storage.set(PROFILE_STORAGE_KEY, userProfile);
    }
  }

  if (typeof renderHomeResume === 'function') renderHomeResume();
}

function getNextHsk30Lesson(level, lessonNumber) {
  if (typeof hsk30RoadmapData === 'undefined' || !hsk30RoadmapData) return null;
  const all = hsk30RoadmapData.standardCourse68Lessons || hsk30RoadmapData.standardCourseLessons || [];
  const idx = all.findIndex(l => Number(l.hskLevel) === Number(level) && Number(l.lessonNumber) === Number(lessonNumber));
  if (idx >= 0 && idx < all.length - 1) {
    return all[idx + 1];
  }
  return null;
}

function getNextUncompletedHsk30Lesson() {
  if (typeof hsk30RoadmapData === 'undefined' || !hsk30RoadmapData) return null;
  const all = hsk30RoadmapData.standardCourse68Lessons || hsk30RoadmapData.standardCourseLessons || [];
  const completed = getHsk30CompletedLessons();
  for (const l of all) {
    if (!completed[`${l.hskLevel}_${l.lessonNumber}`]) {
      return l;
    }
  }
  return all[0] || null;
}

// Module state
let currentHskLevel = 1;
let currentPathwayLessonsTab = 'standard48'; // 'standard48' or 'all1040'
let currentExamMatrixLevel = 'HSK 1';
let currentHsk30CourseFilter = 0; // 0: all, 1: HSK 1, 2: HSK 2, 3: HSK 3
let currentHsk30SearchQuery = '';
let pathwayLessonsBatchSize = 10;
let currentPathwaySubTab = 'stages';
let currentPathwayGrammarLevel = 'HSK 1';
let pathwayLessonsRendered = 0;

// ---------------- TAB 4: LỘ TRÌNH HSK 3.0 TOÀN DIỆN (3 CẤP 9 BẬC) ----------------

function switchPathwaySubTab(subTab) {
  currentPathwaySubTab = subTab;
  const tabs = ['stages', 'standards', 'grammar', 'translation', 'lessons', 'resources'];
  tabs.forEach(tab => {
    const btn = document.getElementById(`btn-pathway-sub-${tab}`);
    if (!btn) return;
    if (tab === subTab) {
      btn.className = 'pathway-sub-btn px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap bg-gradient-to-r from-[#8B1E1E] to-[#A52A2A] text-white shadow-sm flex items-center gap-1.5 cursor-pointer border border-transparent';
    } else {
      btn.className = 'pathway-sub-btn px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap bg-white dark:bg-[#161B22] text-stone-700 dark:text-stone-200 hover:bg-amber-50 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700 flex items-center gap-1.5 cursor-pointer';
    }
  });
  renderPathwayTab();
}

async function renderPathwayTab() {
  const container = document.getElementById('pathwayDynamicContent');
  if (!container) return;

  if (!hsk30RoadmapData) await loadData('hsk30Roadmap');

  if (!hsk30RoadmapData) {
    container.innerHTML = `
      <div class="glass-card rounded-2xl p-8 text-center text-stone-500">
        <i data-lucide="loader-2" class="w-8 h-8 animate-spin mx-auto mb-3 text-amber-600"></i>
        <p>Đang tải dữ liệu Lộ Trình HSK 3.0...</p>
      </div>
    `;
    refreshIcons();
    return;
  }

  switch (currentPathwaySubTab) {
    case 'stages':
      renderPathwayStages(container);
      break;
    case 'standards':
      renderPathwayStandards(container);
      break;
    case 'grammar':
      renderPathwayGrammar(container);
      break;
    case 'translation':
      renderPathwayTranslation(container);
      break;
    case 'lessons':
      renderPathwayLessonsView(container);
      break;
    case 'resources':
      renderPathwayResources(container);
      break;
    default:
      renderPathwayStages(container);
  }
  refreshIcons();
}

function goToPathwayLevel(lvl) {
  currentHskLevel = lvl;
  switchPathwaySubTab('lessons');
}

function renderPathwayStages(container) {
  const data = hsk30RoadmapData;
  const stages = data.stages || [];

  let html = `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-50/90 via-[#FAF7F2] to-amber-50/50 dark:from-[#1c222d] dark:via-[#161B22] dark:to-[#1c222d] border border-amber-300/80 dark:border-stone-700 shadow-xs">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#8B1E1E] to-[#A52A2A] text-white flex items-center justify-center font-bold text-xl shadow-xs shrink-0">
            <i data-lucide="compass" class="w-6 h-6"></i>
          </div>
          <div>
            <h3 class="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 font-serif-luxury">Lộ Trình Tự Học 6 Giai Đoạn HSK 3.0 (Từ Con Số 0 Đến HSK 6 & 7–9)</h3>
            <p class="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              Phân kỳ khoa học theo phương pháp Tiếng Trung Thượng Hải: Thời lượng rõ ràng, giáo trình bám sát mục tiêu và quy tắc cuốn chiếu nhớ lâu.
            </p>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
  `;

  stages.forEach(st => {
    let actionBtnHtml = '';
    if (st.stageNumber === 1 || st.stageNumber === 2) {
      actionBtnHtml = `
        <button onclick="goToPathwayLevel(1)" class="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#8B1E1E] to-[#A52A2A] hover:opacity-95 text-white font-bold text-xs shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer">
          <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
          <span>Học Ngay Bài Học ${st.targetLevel}</span>
        </button>
      `;
    } else {
      actionBtnHtml = `
        <button onclick="switchTab('flashcards')" class="w-full py-2 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 font-bold text-xs border border-stone-200 dark:border-stone-700 flex items-center justify-center gap-1.5 transition-all cursor-pointer">
          <i data-lucide="layers" class="w-3.5 h-3.5 text-amber-600"></i>
          <span>Luyện Từ Vựng Flashcard</span>
        </button>
      `;
    }

    html += `
      <div class="glass-card rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#161B22] border border-stone-200 dark:border-stone-800 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <span class="px-2.5 py-1 rounded-lg text-xs font-black bg-gradient-to-r from-amber-500/20 to-rose-500/20 text-[#8B1E1E] dark:text-amber-400 border border-amber-300 dark:border-amber-700">
              Giai Đoạn ${st.stageNumber}
            </span>
            <span class="text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800">
              ${st.duration}
            </span>
          </div>

          <div>
            <h4 class="text-base font-bold font-serif-luxury text-stone-900 dark:text-stone-100">
              ${st.title}
            </h4>
            <div class="flex items-center gap-2 mt-1 flex-wrap text-2xs text-stone-500 dark:text-stone-400">
              <span class="font-bold text-[#8B1E1E] dark:text-red-400">Mục tiêu: ${st.targetLevel}</span>
              <span>•</span>
              <span>Từ vựng: ${st.targetWords}</span>
              <span>•</span>
              <span>Thời gian: ${st.dailyTime}</span>
            </div>
          </div>

          ${st.coreBook ? `
            <div class="p-2.5 rounded-xl bg-amber-50/70 dark:bg-stone-800/70 border border-amber-200/80 dark:border-stone-700 text-xs space-y-1">
              <span class="font-bold text-amber-900 dark:text-amber-300 flex items-center gap-1 text-[11px]">
                <i data-lucide="book" class="w-3.5 h-3.5 text-[#8B1E1E]"></i>
                <span>Giáo trình khuyến nghị:</span>
              </span>
              <p class="text-stone-700 dark:text-stone-300 font-medium text-[11px]">${st.coreBook}</p>
              ${st.lessonsCount ? `<p class="text-stone-500 dark:text-stone-400 text-[10px]">Quy mô: ${st.lessonsCount}</p>` : ''}
            </div>
          ` : ''}

          <div class="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700/60 text-xs space-y-1.5">
            <span class="font-bold text-stone-700 dark:text-stone-300 text-[11px] flex items-center gap-1">
              <i data-lucide="clock" class="w-3 h-3 text-amber-600"></i>
              <span>Lịch biểu tự học mỗi ngày:</span>
            </span>
            <div class="grid grid-cols-3 gap-1.5 text-center text-[10px] text-stone-600 dark:text-stone-400 pt-0.5">
              <div class="p-1 rounded bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <span class="font-bold block text-stone-800 dark:text-stone-200">Sáng (30p)</span>
                <span>Từ mới & phát âm</span>
              </div>
              <div class="p-1 rounded bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <span class="font-bold block text-stone-800 dark:text-stone-200">Trưa (15p)</span>
                <span>Ôn thẻ Flashcard</span>
              </div>
              <div class="p-1 rounded bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
                <span class="font-bold block text-stone-800 dark:text-stone-200">Tối (45p)</span>
                <span>Làm bài & luyện dịch</span>
              </div>
            </div>
          </div>

          <div class="text-2xs text-stone-500 dark:text-stone-400 border-l-2 border-emerald-500 pl-2 py-0.5">
            <strong>Cột mốc kiểm tra:</strong> ${st.milestone}
          </div>
        </div>

        ${actionBtnHtml}
      </div>
    `;
  });

  html += `
      </div>

      <!-- Expert Strategy Box -->
      <div class="glass-card rounded-2xl p-6 bg-gradient-to-r from-emerald-50/80 via-white to-teal-50/60 dark:from-[#16221c] dark:via-[#161B22] dark:to-[#16221c] border border-emerald-200 dark:border-emerald-800/60 shadow-xs space-y-3">
        <div class="flex items-center gap-2 text-emerald-900 dark:text-emerald-300">
          <i data-lucide="shield-check" class="w-5 h-5 text-emerald-600"></i>
          <h4 class="text-sm font-bold font-serif-luxury">Bí Kíp Tự Học "Quy Tắc Cuốn Chiếu 5 Bước" (Tiếng Trung Thượng Hải)</h4>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs text-stone-700 dark:text-stone-300">
          <div class="p-3 rounded-xl bg-white/90 dark:bg-stone-800/80 border border-emerald-100 dark:border-emerald-900/40 space-y-1">
            <span class="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center">1</span>
            <p class="font-bold text-stone-900 dark:text-stone-100">Chiết Tự 214 Bộ</p>
            <p class="text-[11px] text-stone-500 leading-relaxed">Hiểu ý nghĩa từng bộ thủ thay vì học vẹt từng nét chữ Hán.</p>
          </div>
          <div class="p-3 rounded-xl bg-white/90 dark:bg-stone-800/80 border border-emerald-100 dark:border-emerald-900/40 space-y-1">
            <span class="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center">2</span>
            <p class="font-bold text-stone-900 dark:text-stone-100">Từ Vựng Theo Cụm</p>
            <p class="text-[11px] text-stone-500 leading-relaxed">Học cả cụm Động-Tân (ngồi xe, đặt đồ ăn) thay vì học từ đơn lẻ.</p>
          </div>
          <div class="p-3 rounded-xl bg-white/90 dark:bg-stone-800/80 border border-emerald-100 dark:border-emerald-900/40 space-y-1">
            <span class="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center">3</span>
            <p class="font-bold text-stone-900 dark:text-stone-100">Toán Học Ngữ Pháp</p>
            <p class="text-[11px] text-stone-500 leading-relaxed">Ghi nhớ công thức nòng cốt S + Trạng ngữ + V + Bổ ngữ + Tân ngữ.</p>
          </div>
          <div class="p-3 rounded-xl bg-white/90 dark:bg-stone-800/80 border border-emerald-100 dark:border-emerald-900/40 space-y-1">
            <span class="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center">4</span>
            <p class="font-bold text-stone-900 dark:text-stone-100">Luyện Dịch Hai Chiều</p>
            <p class="text-[11px] text-stone-500 leading-relaxed">Thực hành dịch Trung-Việt và Việt-Trung ngay từ sơ cấp.</p>
          </div>
          <div class="p-3 rounded-xl bg-white/90 dark:bg-stone-800/80 border border-emerald-100 dark:border-emerald-900/40 space-y-1">
            <span class="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center">5</span>
            <p class="font-bold text-stone-900 dark:text-stone-100">Shadowing Bản Xứ</p>
            <p class="text-[11px] text-stone-500 leading-relaxed">Bật audio Bắc Kinh, nhắc lại ngay lập tức để rèn ngữ điệu.</p>
          </div>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;
}

function renderPathwayStandards(container) {
  const data = hsk30RoadmapData;
  const rows = data.standardsTable || [];
  const matrix = data.examMatrix || { levels: [] };
  const comparison = data.textbookComparison || { books: [] };

  let html = `
    <div class="space-y-8">
      <!-- Philosophy Banner -->
      <div class="glass-card rounded-2xl p-6 bg-gradient-to-r from-amber-50/80 to-white dark:from-[#161B22] dark:to-[#1c222d] border border-amber-300/80 dark:border-stone-700 shadow-sm">
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-900/50 text-[#8B1E1E] dark:text-amber-400 flex items-center justify-center shrink-0 shadow-2xs">
            <i data-lucide="scale" class="w-5 h-5"></i>
          </div>
          <div class="space-y-1.5">
            <h3 class="text-base font-bold text-stone-900 dark:text-stone-100 font-serif-luxury">Triết Lý Cải Cách HSK 3.0: Từ "Hiểu Thụ Động" Sang "Ứng Dụng Đa Chiều & Dịch Thuật"</h3>
            <p class="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
              HSK 3.0 chuyển từ cấu trúc 6 cấp truyền thống sang <strong>3 Cấp 9 Bậc</strong> (Sơ cấp 1–3, Trung cấp 4–6, Cao cấp 7–9). Khung chuẩn mới nâng tổng từ vựng lên <strong>11.092 từ</strong>, yêu cầu <strong>3.000 chữ Hán viết tay</strong> (nhận diện nét bút thuận, tránh lạm dụng gõ pinyin) và bổ sung kỹ năng <strong>Dịch thuật hai chiều</strong> từ HSK 4 trở lên.
            </p>
          </div>
        </div>
      </div>

      <!-- Standards Table -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <h4 class="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif-luxury flex items-center gap-2">
            <i data-lucide="table-2" class="w-4 h-4 text-[#8B1E1E]"></i>
            <span>1. Bảng Tiêu Chuẩn Định Lượng 3 Cấp 9 Bậc HSK 3.0 (Hanban / CTI)</span>
          </h4>
          <span class="text-2xs text-stone-500 font-medium">Đối chiếu CEFR Khung Châu Âu</span>
        </div>

        <div class="glass-card rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 shadow-sm bg-white dark:bg-[#161B22]">
          <div class="overflow-x-auto custom-scrollbar">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="bg-amber-100/70 dark:bg-[#21262D] text-stone-900 dark:text-stone-100 font-bold border-b border-amber-200 dark:border-stone-700">
                  <th class="p-3.5 whitespace-nowrap">Cấp Độ</th>
                  <th class="p-3.5 whitespace-nowrap">Bậc Năng Lực</th>
                  <th class="p-3.5 whitespace-nowrap text-stone-400">Từ Vựng HSK 2.0</th>
                  <th class="p-3.5 whitespace-nowrap text-[#8B1E1E] dark:text-amber-400 font-black">Từ Vựng HSK 3.0</th>
                  <th class="p-3.5 whitespace-nowrap">Chữ Viết Tay</th>
                  <th class="p-3.5 whitespace-nowrap">Điểm Ngữ Pháp</th>
                  <th class="p-3.5 whitespace-nowrap">Quy Đổi CEFR</th>
                  <th class="p-3.5 min-w-[200px]">Năng Lực Mục Tiêu</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-stone-100 dark:divide-stone-800 text-stone-700 dark:text-stone-300">
                ${rows.map((r, idx) => {
                  const isSpecial = r.level.includes('7');
                  const rowBg = idx % 2 === 0 ? 'bg-white dark:bg-[#161B22]' : 'bg-stone-50/50 dark:bg-[#1c222d]/40';
                  return `
                    <tr class="${rowBg} hover:bg-amber-50/50 dark:hover:bg-stone-800/50 transition-colors">
                      <td class="p-3.5 font-bold font-serif-luxury text-stone-900 dark:text-stone-100 whitespace-nowrap">
                        <span class="px-2 py-0.5 rounded ${isSpecial ? 'bg-purple-100 dark:bg-purple-950 text-purple-900 dark:text-purple-300 font-black' : 'bg-amber-100 dark:bg-amber-950 text-[#8B1E1E] dark:text-amber-400'}">
                          ${r.level}
                        </span>
                      </td>
                      <td class="p-3.5 font-semibold text-stone-800 dark:text-stone-200 whitespace-nowrap">${r.tier}</td>
                      <td class="p-3.5 text-stone-400 font-mono">${r.wordsOld} từ</td>
                      <td class="p-3.5 font-bold font-mono text-[#8B1E1E] dark:text-amber-400 whitespace-nowrap">
                        ${r.wordsNew.toLocaleString()} từ
                        <span class="text-[10px] font-normal text-stone-400 block">${r.wordsOld !== '/////' ? '+' + (r.wordsNew - r.wordsOld) + ' từ' : 'Bậc cao cấp'}</span>
                      </td>
                      <td class="p-3.5 font-mono">${r.charsNew} chữ</td>
                      <td class="p-3.5 font-mono">${r.grammarPoints} điểm</td>
                      <td class="p-3.5 font-bold text-amber-700 dark:text-amber-400 font-mono">${r.cefr}</td>
                      <td class="p-3.5 text-2xs leading-relaxed text-stone-600 dark:text-stone-400">${r.targetAbility}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Section 2: Exam Matrix Breakdown -->
      <div class="space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 class="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif-luxury flex items-center gap-2">
              <i data-lucide="layout-grid" class="w-4 h-4 text-[#8B1E1E]"></i>
              <span>2. Ma Trận Đổi Mới Cấu Trúc Đề Thi HSK 3.0 & HSKK (Tiếng Trung Thượng Hải)</span>
            </h4>
            <p class="text-xs text-stone-500">Bấm chọn từng cấp độ để xem phân tích số câu, thời gian và dạng bài thay đổi:</p>
          </div>
        </div>

        <!-- Level Pills -->
        <div class="flex items-center gap-2 overflow-x-auto custom-scrollbar p-1">
          ${matrix.levels.map(l => {
            const isActive = l.level === currentExamMatrixLevel;
            const btnClass = isActive 
              ? 'btn-matrix-lvl px-3.5 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-[#8B1E1E] to-[#A52A2A] text-white shadow-sm border border-transparent cursor-pointer whitespace-nowrap'
              : 'btn-matrix-lvl px-3.5 py-1.5 text-xs font-bold rounded-xl bg-white dark:bg-[#161B22] text-stone-700 dark:text-stone-300 hover:bg-amber-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700 cursor-pointer whitespace-nowrap';
            return `
              <button onclick="filterExamMatrixLevel(${jsArg(l.level)})" data-level="${l.level}" class="${btnClass}">
                ${l.level}
              </button>
            `;
          }).join('')}
        </div>

        <div id="examMatrixDetailCard"></div>
      </div>

      <!-- Section 3: Textbook Comparison -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h4 class="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif-luxury flex items-center gap-2">
              <i data-lucide="book-marked" class="w-4 h-4 text-[#8B1E1E]"></i>
              <span>3. Cẩm Nang So Sánh 4 Bộ Giáo Trình Học Tiếng Trung Phổ Biến Nhất</span>
            </h4>
            <p class="text-xs text-stone-500">Giúp người học tự chọn đúng giáo trình phù hợp nhất với năng lực và mục tiêu.</p>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${comparison.books.map(b => `
            <div class="glass-card rounded-2xl p-5 bg-white dark:bg-[#161B22] border border-amber-200/80 dark:border-stone-800 shadow-xs flex flex-col justify-between space-y-3">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <h5 class="font-bold text-sm text-[#8B1E1E] dark:text-amber-400 font-serif-luxury">${b.name}</h5>
                </div>
                <p class="text-2xs text-stone-400 font-medium">${b.publisher}</p>
                <p class="text-xs text-stone-600 dark:text-stone-300"><strong>Đối tượng:</strong> ${b.audience}</p>
                
                <div class="p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/40 text-2xs space-y-1">
                  <span class="font-bold text-emerald-900 dark:text-emerald-300">Ưu điểm:</span>
                  <p class="text-stone-700 dark:text-stone-300 leading-relaxed">${b.pros}</p>
                </div>

                <div class="p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 text-2xs space-y-1">
                  <span class="font-bold text-amber-900 dark:text-amber-300">Hạn chế:</span>
                  <p class="text-stone-700 dark:text-stone-300 leading-relaxed">${b.cons}</p>
                </div>
              </div>

              <div class="pt-2 border-t border-stone-100 dark:border-stone-800 text-2xs text-[#8B1E1E] dark:text-amber-300 font-semibold">
                💡 Lời khuyên: ${b.recommendation}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;
  filterExamMatrixLevel(currentExamMatrixLevel);
}

function filterExamMatrixLevel(lvl) {
  currentExamMatrixLevel = lvl;
  const container = document.getElementById('examMatrixDetailCard');
  const btns = document.querySelectorAll('.btn-matrix-lvl');
  btns.forEach(btn => {
    const isAct = btn.getAttribute('data-level') === lvl;
    if (isAct) {
      btn.className = 'btn-matrix-lvl px-3.5 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-[#8B1E1E] to-[#A52A2A] text-white shadow-sm border border-transparent cursor-pointer whitespace-nowrap';
    } else {
      btn.className = 'btn-matrix-lvl px-3.5 py-1.5 text-xs font-bold rounded-xl bg-white dark:bg-[#161B22] text-stone-700 dark:text-stone-300 hover:bg-amber-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700 cursor-pointer whitespace-nowrap';
    }
  });

  if (!container || !hsk30RoadmapData || !hsk30RoadmapData.examMatrix) return;
  const item = (hsk30RoadmapData.examMatrix.levels || []).find(l => l.level === lvl) || hsk30RoadmapData.examMatrix.levels[0];
  if (!item) return;

  container.innerHTML = `
    <div class="p-4 rounded-2xl bg-amber-50/70 dark:bg-stone-800/60 border border-amber-300/70 dark:border-stone-700 space-y-3 animate-fade-in">
      <div class="flex items-center justify-between flex-wrap gap-2 border-b border-amber-200 dark:border-stone-700 pb-2">
        <h5 class="font-bold text-sm text-[#8B1E1E] dark:text-amber-400 font-serif-luxury flex items-center gap-1.5">
          <span>🎯 Ma Trận Cấu Trúc Đề: ${item.level}</span>
        </h5>
        <div class="flex items-center gap-2 text-2xs">
          <span class="px-2 py-0.5 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 font-bold">⏱️ ${item.duration}</span>
          <span class="px-2 py-0.5 rounded-lg bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 font-bold">📝 ${item.totalQuestions}</span>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div class="p-2.5 rounded-xl bg-white dark:bg-[#161B22] border border-stone-200 dark:border-stone-800">
          <span class="text-stone-500 text-2xs block font-bold">Từ Vựng Yêu Cầu</span>
          <span class="font-bold text-stone-800 dark:text-stone-200">${item.vocabTarget}</span>
        </div>
        <div class="p-2.5 rounded-xl bg-white dark:bg-[#161B22] border border-stone-200 dark:border-stone-800">
          <span class="text-stone-500 text-2xs block font-bold">Ngữ Pháp Trọng Điểm</span>
          <span class="font-bold text-stone-800 dark:text-stone-200">${item.grammarTarget}</span>
        </div>
      </div>
      ${item.changes && item.changes.length > 0 ? `
        <div class="space-y-1">
          <span class="text-2xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider">Điểm Thay Đổi Cốt Lõi HSK 3.0:</span>
          <ul class="list-disc list-inside text-xs text-stone-700 dark:text-stone-300 space-y-1">
            ${item.changes.map(c => `<li>${c}</li>`).join('')}
          </ul>
        </div>
      ` : ''}
    </div>
  `;
}

function filterPathwayGrammarLevel(lvl) {
  currentPathwayGrammarLevel = lvl;
  const container = document.getElementById('pathwayDynamicContent');
  if (container) {
    renderPathwayGrammar(container);
    if (typeof refreshIcons === 'function') refreshIcons(container);
  }
}

function renderPathwayGrammar(container) {
  const data = hsk30RoadmapData || {};
  const sections = data.grammarSections || [];
  if (!sections.length) {
    container.innerHTML = '<div class="p-8 text-center text-stone-500">Đang tải dữ liệu trọng tâm ngữ pháp HSK 3.0...</div>';
    return;
  }
  const currentSection = sections.find(s => s.level === currentPathwayGrammarLevel) || sections[0];
  const items = currentSection.items || [];
  const totalCount = sections.reduce((acc, s) => acc + (s.items?.length || 0), 0);

  let html = `
    <div class="space-y-6">
      <div class="flex items-center justify-between flex-wrap gap-3 p-3 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-stone-700">
        <div class="flex items-center gap-2 overflow-x-auto custom-scrollbar">
          ${sections.map(s => {
            const isActive = s.level === currentSection.level;
            const btnClass = isActive 
              ? 'px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#8B1E1E] to-[#A52A2A] text-white shadow-sm border border-transparent'
              : 'px-4 py-2 text-xs font-bold rounded-xl bg-white dark:bg-[#161B22] text-stone-700 dark:text-stone-300 hover:bg-amber-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700';
            return `
              <button onclick="filterPathwayGrammarLevel(${jsArg(s.level)})" class="${btnClass} cursor-pointer transition-all whitespace-nowrap">
                <span>${escapeHtml(s.level)}</span>
                <span class="opacity-80 text-[11px] ml-1">(${(s.items || []).length} cấu trúc)</span>
              </button>
            `;
          }).join('')}
        </div>
        <div class="text-xs text-stone-500 dark:text-stone-400">
          Tổng cộng: <strong>${totalCount} trọng tâm ngữ pháp chuẩn HSK 3.0</strong>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${items.map((item, idx) => {
          const id = item.id || ('g_' + (idx + 1));
          const title = item.title || item.name || 'Cấu trúc ngữ pháp';
          const category = item.category || currentSection.level;
          const explanation = item.explanation || item.notes || 'Cấu trúc nòng cốt thường gặp trong đề thi HSK.';
          const formula = item.formula || item.pattern || 'Công thức chuẩn';
          const exampleZh = item.exampleZh || (item.example ? item.example.split(/[\(（]/)[0].trim() : '') || item.example || '';
          const examplePinyin = item.examplePinyin || item.pinyin || '';
          const exampleVi = item.exampleVi || item.translation || (item.example && item.example.includes('(') ? item.example.match(/[\(（]([^\)）]+)[\)）]/)?.[1] : '') || '';

          return `
            <div class="glass-card rounded-2xl p-5 bg-white dark:bg-[#161B22] border border-stone-200 dark:border-stone-800 shadow-xs flex flex-col justify-between space-y-3.5 hover:shadow-md transition-shadow">
              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-[#8B1E1E] dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                    ${escapeHtml(category)}
                  </span>
                  <span class="text-xs text-stone-400 font-mono">#${escapeHtml(String(id))}</span>
                </div>

                <h4 class="text-sm sm:text-base font-bold font-serif-luxury text-stone-900 dark:text-stone-100">
                  ${escapeHtml(title)}
                </h4>
                <p class="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                  ${escapeHtml(explanation)}
                </p>

                <div class="p-3 rounded-xl bg-amber-50/70 dark:bg-stone-800/60 border border-amber-200/80 dark:border-stone-700 font-mono text-xs text-amber-950 dark:text-amber-300 font-bold space-y-1">
                  <span class="text-[10px] text-stone-400 font-normal uppercase tracking-wider block font-sans">Công thức toán học hóa:</span>
                  <span>${escapeHtml(formula)}</span>
                </div>

                <div class="p-3 rounded-xl bg-[#FFFDF9] dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 text-xs space-y-1">
                  <div class="flex items-center justify-between">
                    <span class="text-[10px] text-stone-400 uppercase tracking-wider font-bold">Ví dụ thực chiến:</span>
                    ${exampleZh ? `
                      <button onclick="playChineseTTS(${jsArg(exampleZh)}, 'female')" class="text-amber-800 dark:text-amber-300 hover:underline text-[11px] flex items-center gap-1 cursor-pointer">
                        <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
                        <span>Nghe câu</span>
                      </button>
                    ` : ''}
                  </div>
                  <p class="font-hanzi text-sm font-semibold text-[#8B1E1E] dark:text-red-400">${escapeHtml(exampleZh)}</p>
                  ${examplePinyin ? `<p class="text-[11px] text-amber-900 dark:text-amber-300 font-mono">${escapeHtml(examplePinyin)}</p>` : ''}
                  ${exampleVi ? `<p class="text-xs text-stone-600 dark:text-stone-400">${escapeHtml(exampleVi)}</p>` : ''}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  container.innerHTML = html;
  if (typeof refreshIcons === 'function') {
    refreshIcons(container);
  }
}

function renderPathwayTranslation(container) {
  const data = hsk30RoadmapData;
  const transModule = data.translationModule || {};
  const vocabCats = data.modernVocabCategories || [];
  const exercises = transModule.interactiveExercises || [];

  let html = `
    <div class="space-y-8">
      <!-- Section 1: Translation Exam Structure -->
      <div class="space-y-4">
        <div class="glass-card rounded-2xl p-6 bg-gradient-to-r from-purple-50/80 to-white dark:from-[#1c192d] dark:to-[#161B22] border border-purple-200 dark:border-purple-800/40 shadow-sm">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="space-y-2">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 dark:bg-purple-950 text-purple-900 dark:text-purple-300 border border-purple-300 dark:border-purple-800 text-xs font-bold">
                <i data-lucide="languages" class="w-3.5 h-3.5 text-purple-600"></i>
                <span>Cải Cách Đột Phá HSK 3.0</span>
              </div>
              <h3 class="text-xl font-bold font-serif-luxury text-stone-900 dark:text-stone-100">
                ${transModule.title || 'Cấu Trúc Bài Thi Kỹ Năng Dịch Thuật (HSK 4 – 9)'}
              </h3>
              <p class="text-xs sm:text-sm text-stone-600 dark:text-stone-300 max-w-3xl leading-relaxed">
                ${transModule.description || 'Kỹ năng Dịch bắt đầu xuất hiện từ HSK 4 và trở thành môn thi bắt buộc từ HSK 7–9. Yêu cầu thí sinh vừa có khả năng biên dịch văn bản chính xác, vừa phải có phản xạ phiên dịch nói trực tiếp trôi chảy.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Section 2: Interactive Translation Lab -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h4 class="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif-luxury flex items-center gap-2">
              <i data-lucide="check-circle" class="w-4 h-4 text-purple-600"></i>
              <span>Phòng Luyện Dịch Thực Chiến 6 Tình Huống Thời Đại Số (HSK 3.0 Lab)</span>
            </h4>
            <p class="text-xs text-stone-500">Thử gõ bản dịch tiếng Trung và bấm kiểm tra để hệ thống chấm điểm và giải thích công thức nòng cốt:</p>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${exercises.map(ex => `
            <div class="glass-card rounded-2xl p-5 bg-white dark:bg-[#161B22] border border-purple-200/80 dark:border-stone-800 shadow-xs space-y-3.5">
              <div class="flex items-center justify-between">
                <span class="px-2.5 py-0.5 rounded-lg text-[10px] font-bold bg-purple-100 dark:bg-purple-950 text-purple-900 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                  ${ex.title}
                </span>
                <span class="text-xs text-stone-400 font-mono">#0${ex.id}</span>
              </div>

              <div class="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700/80 space-y-1">
                <span class="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">Câu tiếng Việt cần dịch:</span>
                <p class="text-xs font-bold text-stone-900 dark:text-stone-100 leading-relaxed">${ex.sourceVi}</p>
              </div>

              <!-- Input for translation -->
              <div class="space-y-2">
                <input 
                  type="text" 
                  id="trans-input-${ex.id}" 
                  placeholder="Nhập câu dịch tiếng Trung của bạn tại đây..." 
                  onkeydown="if(event.key==='Enter') checkHsk30Translation(${ex.id})"
                  class="w-full px-3 py-2 text-xs rounded-xl bg-amber-50/50 dark:bg-stone-900 border border-amber-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <div class="flex items-center justify-between gap-2">
                  <button 
                    onclick="checkHsk30Translation(${ex.id})" 
                    class="flex-1 py-1.5 px-3 rounded-xl bg-gradient-to-r from-purple-700 to-indigo-700 hover:opacity-95 text-white font-bold text-xs shadow-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <i data-lucide="check" class="w-3.5 h-3.5"></i>
                    <span>Kiểm Tra Bản Dịch</span>
                  </button>
                  <button 
                    onclick="revealHsk30Answer(${ex.id})" 
                    class="py-1.5 px-3 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 font-medium text-xs border border-stone-200 dark:border-stone-700 transition-all cursor-pointer"
                  >
                    Xem Đáp Án
                  </button>
                </div>
              </div>

              <!-- Result Container -->
              <div id="trans-result-${ex.id}" class="hidden"></div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Section 3: Modern Vocab in HSK 3.0 -->
      <div class="space-y-4">
        <div>
          <h4 class="text-sm font-bold text-stone-900 dark:text-stone-100 font-serif-luxury flex items-center gap-2">
            <i data-lucide="sparkles" class="w-4 h-4 text-amber-600"></i>
            <span>Các Nhóm Từ Vựng Mới Tiêu Biểu Trong Kỷ Nguyên Số HSK 3.0</span>
          </h4>
          <p class="text-xs text-stone-500">Cập nhật thuật ngữ hiện đại của mạng xã hội, livestream, công nghệ 4.0 và thương mại điện tử:</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${vocabCats.map(cat => `
            <div class="glass-card rounded-2xl p-5 bg-white dark:bg-[#161B22] border border-amber-200/80 dark:border-stone-800 shadow-xs space-y-3">
              <div class="flex items-center gap-2 text-stone-900 dark:text-stone-100">
                <span class="text-lg">${cat.icon}</span>
                <h5 class="font-bold text-sm font-serif-luxury">${cat.category}</h5>
              </div>

              <div class="divide-y divide-stone-100 dark:divide-stone-800 text-xs">
                ${cat.words.map(w => `
                  <div class="py-2.5 space-y-1">
                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <span class="font-hanzi text-base font-bold text-[#8B1E1E] dark:text-red-400">${w.hanzi}</span>
                        <span class="text-amber-900 dark:text-amber-300 font-mono text-2xs">${w.pinyin}</span>
                      </div>
                      <button onclick="playChineseTTS(${jsArg(w.hanzi)}, 'female')" class="text-stone-400 hover:text-amber-600 cursor-pointer" title="Nghe phát âm">
                        <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
                      </button>
                    </div>
                    <p class="text-stone-700 dark:text-stone-300 font-medium text-2xs">${w.meaning}</p>
                    <p class="text-stone-500 dark:text-stone-400 text-[11px] leading-relaxed">${w.example}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;
}

function checkHsk30Translation(id) {
  if (!hsk30RoadmapData || !hsk30RoadmapData.translationModule) return;
  const exercises = hsk30RoadmapData.translationModule.interactiveExercises || [];
  const ex = exercises.find(e => e.id === id);
  if (!ex) return;

  const inputEl = document.getElementById(`trans-input-${id}`);
  const resultEl = document.getElementById(`trans-result-${id}`);
  if (!inputEl || !resultEl) return;

  const userVal = inputEl.value.trim();
  if (!userVal) {
    showToast('Vui lòng nhập câu dịch tiếng Trung của bạn!', 'warning');
    return;
  }

  const cleanUser = userVal.replace(/[，。！？\s.,!?]/g, '');
  const cleanTarget = ex.targetZh.replace(/[，。！？\s.,!?]/g, '');
  const isExact = (cleanUser === cleanTarget);
  const matchedKeywords = (ex.keywords || []).filter(kw => userVal.includes(kw));

  resultEl.classList.remove('hidden');
  resultEl.innerHTML = `
    <div class="mt-3 p-3.5 rounded-2xl ${isExact ? 'bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300' : 'bg-amber-50 dark:bg-amber-950/40 border border-amber-300'} space-y-2 text-xs animate-fade-in">
      <div class="flex items-center justify-between">
        <span class="font-bold ${isExact ? 'text-emerald-800 dark:text-emerald-300' : 'text-amber-900 dark:text-amber-300'} flex items-center gap-1.5">
          <span>${isExact ? '🎉 Hoàn Hảo! Bản dịch rất chuẩn xác!' : '💡 Nhận Xét & Gợi Ý Đối Chiếu:'}</span>
        </span>
        <button onclick="playChineseTTS(${jsArg(ex.targetZh)})" class="px-2 py-0.5 rounded-full bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 text-2xs font-bold flex items-center gap-1 hover:bg-stone-100 cursor-pointer">
          <span>🔊 Nghe</span>
        </button>
      </div>
      <div class="p-2.5 rounded-xl bg-white dark:bg-[#161B22] border border-stone-200 dark:border-stone-800 space-y-1">
        <p class="font-hanzi font-bold text-sm text-[#8B1E1E] dark:text-rose-400">${ex.targetZh}</p>
        <p class="text-stone-500 dark:text-stone-400 italic text-2xs">${ex.targetPinyin}</p>
      </div>
      ${ex.grammarFormula ? `
        <div class="text-2xs text-stone-600 dark:text-stone-300">
          <strong>Cấu trúc ngữ pháp:</strong> ${ex.grammarFormula}
        </div>
      ` : ''}
      ${matchedKeywords.length > 0 ? `
        <div class="flex items-center gap-1 flex-wrap text-2xs">
          <span class="font-bold text-stone-500">Từ khóa nhận diện được:</span>
          ${matchedKeywords.map(kw => `<span class="px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200 font-bold">${kw}</span>`).join('')}
        </div>
      ` : ''}
    </div>
  `;
}

function revealHsk30Answer(id) {
  if (!hsk30RoadmapData || !hsk30RoadmapData.translationModule) return;
  const exercises = hsk30RoadmapData.translationModule.interactiveExercises || [];
  const ex = exercises.find(e => e.id === id);
  if (!ex) return;

  const resultEl = document.getElementById(`trans-result-${id}`);
  const inputEl = document.getElementById(`trans-input-${id}`);
  if (inputEl) inputEl.value = ex.targetZh;
  if (!resultEl) return;

  resultEl.classList.remove('hidden');
  resultEl.innerHTML = `
    <div class="mt-3 p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 space-y-2 text-xs animate-fade-in">
      <div class="flex items-center justify-between">
        <span class="font-bold text-amber-900 dark:text-amber-300">
          📖 Đáp Án Tiêu Chuẩn HSK 3.0:
        </span>
        <button onclick="playChineseTTS(${jsArg(ex.targetZh)})" class="px-2 py-0.5 rounded-full bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 text-2xs font-bold flex items-center gap-1 hover:bg-stone-100 cursor-pointer">
          <span>🔊 Nghe</span>
        </button>
      </div>
      <div class="p-2.5 rounded-xl bg-white dark:bg-[#161B22] border border-stone-200 dark:border-stone-800 space-y-1">
        <p class="font-hanzi font-bold text-sm text-[#8B1E1E] dark:text-rose-400">${ex.targetZh}</p>
        <p class="text-stone-500 dark:text-stone-400 italic text-2xs">${ex.targetPinyin}</p>
      </div>
      ${ex.grammarFormula ? `<p class="text-2xs text-stone-600 dark:text-stone-300"><strong>Cấu trúc:</strong> ${ex.grammarFormula}</p>` : ''}
      ${ex.cultureNote ? `<p class="text-2xs text-stone-500 dark:text-stone-400">💡 <em>${ex.cultureNote}</em></p>` : ''}
    </div>
  `;
}


function renderPathwayLessonsView(container) {
  let html = `
    <div class="space-y-6">
      <!-- Sub-Tab Toggle between Standard Course 48 and Expanded 1040 -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200 dark:border-stone-700">
        <div class="flex items-center gap-2">
          <button 
            onclick="switchPathwayLessonsTab('standard48')" 
            id="btn-sublesson-standard48" 
            class="px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${currentPathwayLessonsTab === 'standard48' ? 'bg-gradient-to-r from-[#8B1E1E] to-[#A52A2A] text-white shadow-sm' : 'bg-white dark:bg-[#161B22] text-stone-700 dark:text-stone-300 hover:bg-amber-100 border border-stone-200 dark:border-stone-700'}"
          >
            <span>📘 Giáo Trình Chuẩn HSK 3.0 (68 Bài Học HSK 1 - 4)</span>
          </button>
          <button 
            onclick="switchPathwayLessonsTab('all1040')" 
            id="btn-sublesson-all1040" 
            class="px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${currentPathwayLessonsTab === 'all1040' ? 'bg-gradient-to-r from-[#8B1E1E] to-[#A52A2A] text-white shadow-sm' : 'bg-white dark:bg-[#161B22] text-stone-700 dark:text-stone-300 hover:bg-amber-100 border border-stone-200 dark:border-stone-700'}"
          >
            <span>📚 Kho 1.040 Bài Học & Từ Vựng Mở Rộng</span>
          </button>
        </div>

        <div class="text-2xs text-stone-500 dark:text-stone-400">
          ${currentPathwayLessonsTab === 'standard48' ? 'Đầy đủ HSK 1 (15 bài), HSK 2 (15 bài), HSK 3 (18 bài) & HSK 4 (20 bài)' : 'Lọc từ vựng thực chiến HSK 1 – 6'}
        </div>
      </div>

      <!-- View 1: Standard Course 48 Lessons -->
      <div id="pathwayStandard48Section" class="${currentPathwayLessonsTab === 'standard48' ? 'space-y-5' : 'hidden'}">
        <div class="glass-card rounded-2xl p-4 bg-white dark:bg-[#161B22] border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
          <!-- Level Filters -->
          <div class="flex items-center gap-1.5 overflow-x-auto custom-scrollbar p-1">
            <button 
              onclick="filterHsk30CourseLevel(0)" 
              class="px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap ${currentHsk30CourseFilter === 0 ? 'bg-[#8B1E1E] text-white shadow-2xs' : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-amber-100'}"
            >
              Tất Cả 68 Bài
            </button>
            <button 
              onclick="filterHsk30CourseLevel(1)" 
              class="px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap ${currentHsk30CourseFilter === 1 ? 'bg-blue-600 text-white shadow-2xs' : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-blue-50'}"
            >
              HSK 1 (15 Bài)
            </button>
            <button 
              onclick="filterHsk30CourseLevel(2)" 
              class="px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap ${currentHsk30CourseFilter === 2 ? 'bg-emerald-600 text-white shadow-2xs' : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-emerald-50'}"
            >
              HSK 2 (15 Bài)
            </button>
            <button 
              onclick="filterHsk30CourseLevel(3)" 
              class="px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap ${currentHsk30CourseFilter === 3 ? 'bg-amber-600 text-white shadow-2xs' : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-amber-50'}"
            >
              HSK 3 (18 Bài)
            </button>
            <button 
              onclick="filterHsk30CourseLevel(4)" 
              class="px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap ${currentHsk30CourseFilter === 4 ? 'bg-purple-600 text-white shadow-2xs' : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-purple-50'}"
            >
              HSK 4 (20 Bài)
            </button>
          </div>

          <!-- Search input -->
          <div class="relative w-full md:w-72">
            <i data-lucide="search" class="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input 
              type="text" 
              placeholder="Tìm kiếm bài học, ngữ pháp..." 
              value="${currentHsk30SearchQuery}"
              oninput="searchHsk30Lessons(this.value)"
              class="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-amber-50/50 dark:bg-stone-900 border border-amber-200 dark:border-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-[#8B1E1E]"
            />
          </div>
        </div>

        <div id="hsk30LessonsListContainer"></div>
      </div>

      <!-- View 2: Expanded 1040 Lessons -->
      <div id="pathwayAll1040Section" class="${currentPathwayLessonsTab === 'all1040' ? 'space-y-5' : 'hidden'}">
        <div class="glass-card rounded-2xl p-4 bg-white dark:bg-[#161B22] border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="text-xs font-bold text-stone-600 dark:text-stone-400 flex items-center gap-1.5">
            <i data-lucide="layers" class="w-4 h-4 text-amber-600"></i>
            <span>Chọn cấp độ bài học mở rộng:</span>
          </div>
          <div class="flex items-center gap-1.5 overflow-x-auto custom-scrollbar p-1">
            ${[1, 2, 3, 4, 5, 6].map(lvl => {
              const isActive = lvl === currentHskLevel;
              const btnClass = isActive 
                ? 'px-3.5 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-[#8B1E1E] to-[#A52A2A] text-white shadow-sm border border-transparent'
                : 'px-3.5 py-1.5 text-xs font-bold rounded-xl bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-amber-100 dark:hover:bg-stone-700 border border-stone-200 dark:border-stone-700';
              return `
                <button onclick="filterPathwayLevel(${lvl})" id="btn-hsk-${lvl}" class="${btnClass} cursor-pointer transition-all whitespace-nowrap">
                  HSK ${lvl}
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <div id="pathwayLessonsContainer" class="space-y-4"></div>

        <div class="flex justify-center pt-2">
          <button id="loadMoreLessonsBtn" onclick="loadMoreLessons()" class="px-6 py-2.5 rounded-xl text-xs font-bold bg-white dark:bg-[#161B22] hover:bg-amber-50 dark:hover:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-300 dark:border-stone-700 shadow-sm transition-all flex items-center gap-2 cursor-pointer">
            <span>Xem thêm bài học tiếp theo</span>
            <i data-lucide="chevron-down" class="w-4 h-4"></i>
          </button>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;

  if (currentPathwayLessonsTab === 'standard48') {
    const listEl = document.getElementById('hsk30LessonsListContainer');
    if (listEl) renderHsk30StandardCourseCards(listEl);
  } else {
    renderPathwayLessonsList(true);
  }
}

function switchPathwayLessonsTab(tab) {
  currentPathwayLessonsTab = tab;
  const container = document.getElementById('pathwayTabContentContainer');
  if (container) {
    renderPathwayLessonsView(container);
  }
}

function filterHsk30CourseLevel(filter) {
  currentHsk30CourseFilter = filter;
  const listEl = document.getElementById('hsk30LessonsListContainer');
  if (listEl) renderHsk30StandardCourseCards(listEl);
}

function searchHsk30Lessons(query) {
  currentHsk30SearchQuery = (query || '').trim().toLowerCase();
  const listEl = document.getElementById('hsk30LessonsListContainer');
  if (listEl) renderHsk30StandardCourseCards(listEl);
}

function renderHsk30StandardCourseCards(container) {
  if (!container || !hsk30RoadmapData) return;
  const allLessons = hsk30RoadmapData.standardCourse68Lessons || hsk30RoadmapData.standardCourseLessons || hsk30RoadmapData.standardCourse48Lessons || [];

  const filtered = allLessons.filter(l => {
    const matchLevel = (currentHsk30CourseFilter === 0) || (l.hskLevel === currentHsk30CourseFilter);
    if (!matchLevel) return false;
    if (!currentHsk30SearchQuery) return true;
    const q = currentHsk30SearchQuery;
    return (l.titleZh && l.titleZh.toLowerCase().includes(q)) ||
           (l.titleVi && l.titleVi.toLowerCase().includes(q)) ||
           (l.grammar && l.grammar.toLowerCase().includes(q)) ||
           (l.vocabTheme && l.vocabTheme.toLowerCase().includes(q));
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="glass-card rounded-2xl p-8 text-center text-stone-500">
        Không tìm thấy bài học nào phù hợp với bộ lọc.
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      ${filtered.map(l => `
        <div onclick="openHsk30LessonModal(${l.hskLevel}, ${l.lessonNumber})" class="glass-card rounded-2xl p-4 bg-white dark:bg-[#161B22] border border-amber-200/80 dark:border-stone-800 shadow-xs flex flex-col justify-between space-y-3 hover:border-amber-400 hover:shadow-md transition-all cursor-pointer group">
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${l.hskLevel === 1 ? 'bg-blue-100 text-blue-800' : (l.hskLevel === 2 ? 'bg-emerald-100 text-emerald-800' : (l.hskLevel === 3 ? 'bg-amber-100 text-amber-800' : 'bg-purple-100 text-purple-800'))}">
                  HSK ${l.hskLevel} · Bài ${l.lessonNumber}
                </span>
                ${isHsk30LessonCompleted(l.hskLevel, l.lessonNumber) ? `
                  <span class="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-0.5">
                    <span>✓</span><span>Đã học</span>
                  </span>
                ` : ((() => {
                  const nt = getNextUncompletedHsk30Lesson();
                  return nt && Number(nt.hskLevel) === Number(l.hskLevel) && Number(nt.lessonNumber) === Number(l.lessonNumber);
                })() ? `
                  <span class="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-amber-500 text-white animate-pulse">
                    ⚡ Tiếp theo
                  </span>
                ` : '')}
              </div>
              <button onclick="event.stopPropagation(); playChineseTTS(${jsArg(l.titleZh)})" class="p-1 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 transition-colors" title="Nghe tiêu đề">
                <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
              </button>
            </div>
            <div>
              <h5 class="font-hanzi font-black text-base text-stone-900 dark:text-stone-100 group-hover:text-[#8B1E1E] dark:group-hover:text-amber-400 transition-colors">${l.titleZh}</h5>
              <p class="text-xs text-stone-500 dark:text-stone-400 italic">${l.titlePinyin || ''}</p>
              <p class="text-xs font-medium text-stone-700 dark:text-stone-300 mt-0.5">${l.titleVi}</p>
            </div>
            <div class="p-2 rounded-xl bg-amber-50/60 dark:bg-stone-800/60 border border-amber-200/60 dark:border-stone-700 text-2xs space-y-1">
              <p><strong>Ngữ pháp:</strong> ${l.grammar || l.focus || 'Trọng điểm ngữ pháp'}</p>
              <p><strong>Chủ đề từ:</strong> ${l.vocabTheme || l.vocabularyTheme || 'Từ vựng giao tiếp'}</p>
            </div>
            ${l.dialogueZh ? `
              <div class="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-2xs space-y-1">
                <p class="font-hanzi font-bold text-stone-800 dark:text-stone-200 whitespace-pre-line leading-relaxed">${l.dialogueZh}</p>
                <p class="text-stone-500 dark:text-stone-400 whitespace-pre-line">${l.dialogueVi}</p>
              </div>
            ` : ''}
          </div>
          
          <div class="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
            ${l.tip ? `
              <div class="text-[11px] text-amber-800 dark:text-amber-400 italic leading-snug">
                💡 ${l.tip}
              </div>
            ` : ''}
            <button onclick="event.stopPropagation(); openHsk30LessonModal(${l.hskLevel}, ${l.lessonNumber})" class="w-full py-2 px-3 rounded-xl text-xs font-bold bg-amber-100/80 hover:bg-gradient-to-r hover:from-amber-600 hover:to-amber-700 hover:text-white text-stone-800 dark:bg-stone-800 dark:hover:bg-amber-600 dark:text-stone-200 dark:hover:text-white border border-amber-300/80 dark:border-stone-700 shadow-2xs flex items-center justify-center gap-1.5 transition-all cursor-pointer">
              <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
              <span>Xem Chi Tiết Bài Học →</span>
            </button>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  refreshIcons(container);
}


let currentViewingHsk30Lesson = null;
let currentHsk30LessonTab = 'dialogues';
let hsk30LessonQuizState = {};
let currentInspectedWord = null;
let studyPinyinVisible = true;
let studyMeaningVisible = true;
let currentStudyWriter = null;
let isStudyWritingQuizActive = false;

// Smart Reading Toggles
function toggleStudyPinyin() {
  studyPinyinVisible = !studyPinyinVisible;
  const label = document.getElementById('toggleStudyPinyinLabel');
  if (label) label.textContent = studyPinyinVisible ? 'Pinyin' : 'Pinyin (Ẩn)';
  const btn = document.getElementById('btnToggleStudyPinyin');
  if (btn) {
    btn.classList.toggle('opacity-50', !studyPinyinVisible);
    btn.classList.toggle('line-through', !studyPinyinVisible);
  }
  const modal = document.getElementById('hsk30LessonDetailModal');
  if (modal) modal.classList.toggle('hide-study-pinyin', !studyPinyinVisible);
  if (typeof showToast === 'function') {
    showToast(studyPinyinVisible ? 'Đã bật hiển thị Pinyin' : 'Đã ẩn Pinyin để tự luyện nhớ mặt chữ Hán', 'info');
  }
}

function toggleStudyMeaning() {
  studyMeaningVisible = !studyMeaningVisible;
  const label = document.getElementById('toggleStudyMeaningLabel');
  if (label) label.textContent = studyMeaningVisible ? 'Dịch' : 'Dịch (Ẩn)';
  const btn = document.getElementById('btnToggleStudyMeaning');
  if (btn) {
    btn.classList.toggle('opacity-50', !studyMeaningVisible);
    btn.classList.toggle('line-through', !studyMeaningVisible);
  }
  const modal = document.getElementById('hsk30LessonDetailModal');
  if (modal) modal.classList.toggle('hide-study-meaning', !studyMeaningVisible);
  if (typeof showToast === 'function') {
    showToast(studyMeaningVisible ? 'Đã bật hiển thị Dịch nghĩa' : 'Đã ẩn Dịch nghĩa để tự phản xạ nghĩa', 'info');
  }
}

function updateStudyProgressBar() {
  if (!currentViewingHsk30Lesson) return;
  const quiz = currentViewingHsk30Lesson.practice || [];
  const totalQ = quiz.length || 1;
  let answeredQ = 0;
  let correctQ = 0;
  quiz.forEach((q, idx) => {
    if (hsk30LessonQuizState[idx] !== undefined) {
      answeredQ++;
      if (hsk30LessonQuizState[idx] === q.answer) correctQ++;
    }
  });

  let percent = 25;
  if (answeredQ > 0) percent += Math.round((answeredQ / totalQ) * 50);
  if (correctQ === totalQ && totalQ > 0) percent = 100;

  const bar = document.getElementById('hsk30StudyProgressBar');
  const txt = document.getElementById('hsk30StudyProgressPercent');
  if (bar) bar.style.width = `${percent}%`;
  if (txt) txt.textContent = `${percent}%`;
}

function getStudyHanViet(charOrWord) {
  if (!charOrWord) return '';
  if (typeof dictionaryData !== 'undefined' && Array.isArray(dictionaryData)) {
    const match = dictionaryData.find(d => d.title === charOrWord || (d.hanzi && d.hanzi === charOrWord));
    if (match && match.hanviet) return match.hanviet.toUpperCase();
  }
  if (typeof etymologyData !== 'undefined' && Array.isArray(etymologyData)) {
    const match = etymologyData.find(e => e.char === charOrWord || e.title === charOrWord);
    if (match && match.hanviet) return match.hanviet.toUpperCase();
  }
  return '';
}

function initStudyHanziWriter(char, containerId = 'studyHanziWriterCanvas') {
  const target = document.getElementById(containerId);
  if (!target) return;
  target.innerHTML = '';
  isStudyWritingQuizActive = false;

  if (typeof HanziWriter === 'undefined') {
    target.innerHTML = `<span class="font-hanzi text-7xl font-black text-[#8B1E1E] flex items-center justify-center h-full">${escapeHtml(char)}</span>`;
    return;
  }

  try {
    currentStudyWriter = HanziWriter.create(containerId, char, {
      width: 140,
      height: 140,
      padding: 8,
      showOutline: true,
      strokeAnimationSpeed: 1.2,
      delayBetweenStrokes: 160,
      strokeColor: '#8B1E1E',
      highlightColor: '#d97706',
      outlineColor: '#e2e8f0',
      drawingColor: '#059669',
      drawingWidth: 6,
      showHintAfterMisses: 2
    });

    setTimeout(() => {
      if (currentStudyWriter && !isStudyWritingQuizActive) {
        currentStudyWriter.animateCharacter();
      }
    }, 200);
  } catch (e) {
    console.warn('HanziWriter study init error:', e);
    target.innerHTML = `<span class="font-hanzi text-7xl font-black text-[#8B1E1E] flex items-center justify-center h-full">${escapeHtml(char)}</span>`;
  }
}

function playCurrentWriterAnimation() {
  if (currentStudyWriter) {
    isStudyWritingQuizActive = false;
    currentStudyWriter.animateCharacter();
  }
}

function startCurrentWriterQuiz() {
  if (currentStudyWriter) {
    isStudyWritingQuizActive = true;
    if (typeof showToast === 'function') {
      showToast('✍️ Hãy dùng chuột hoặc ngón tay để vẽ từng nét theo mẫu!', 'info');
    }
    currentStudyWriter.quiz({
      onComplete: function() {
        if (typeof showToast === 'function') {
          showToast('🎉 Tuyệt vời! Bạn đã viết đúng toàn bộ các nét!', 'success');
        }
      }
    });
  }
}

function inspectHsk30Word(hanzi) {
  if (!currentViewingHsk30Lesson) return;
  const vocab = currentViewingHsk30Lesson.vocabulary || [];
  const found = vocab.find(v => v.hanzi === hanzi) || { hanzi, pinyin: '', vi: '' };
  currentInspectedWord = found;

  // Highlight card in left column
  if (typeof document !== 'undefined') {
    const cards = document.querySelectorAll('.hsk30-vocab-card');
    cards.forEach(card => {
      const match = card.getAttribute('data-hanzi') === hanzi;
      card.classList.toggle('ring-2', match);
      card.classList.toggle('ring-amber-500', match);
      card.classList.toggle('bg-amber-50/70', match);
      card.classList.toggle('dark:bg-amber-950/30', match);
    });
  }

  renderHsk30StudyInspector(found);

  // If on mobile (screen < 1024), slide up bottom sheet
  if (typeof window !== 'undefined' && window.innerWidth < 1024) {
    const drawer = document.getElementById('hsk30MobileInspectorDrawer');
    if (drawer) drawer.classList.add('drawer-open');
  }
}

function closeHsk30MobileInspector() {
  const drawer = document.getElementById('hsk30MobileInspectorDrawer');
  if (drawer) drawer.classList.remove('drawer-open');
}

function renderHsk30StudyInspector(word) {
  const inspector = document.getElementById('hsk30StudyInspector');
  const mobileContent = document.getElementById('hsk30MobileInspectorContent');
  if (!word) return;

  const chars = Array.from(word.hanzi || '');
  const activeChar = chars[0] || '';
  const hanviet = getStudyHanViet(activeChar) || getStudyHanViet(word.hanzi);
  const isSaved = typeof isWordSaved === 'function' ? isWordSaved(word.hanzi) : false;

  const charPillsHtml = chars.length > 1 ? `
    <div class="flex items-center gap-1.5 pb-2 flex-wrap">
      <span class="text-xs font-semibold text-stone-500">Tập viết từng chữ:</span>
      ${chars.map((c, i) => `
        <button onclick="initStudyHanziWriter(${jsArg(c)}, 'studyHanziWriterCanvas')" class="w-7 h-7 rounded-lg text-xs font-hanzi font-bold bg-amber-100 hover:bg-amber-200 text-stone-800 dark:bg-stone-800 dark:text-stone-200 border border-amber-300 dark:border-stone-700 cursor-pointer">
          ${escapeHtml(c)}
        </button>
      `).join('')}
    </div>
  ` : '';

  const html = `
    <!-- Card 1: Hanzi Writer Canvas & Controls -->
    <div class="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-amber-200/90 dark:border-stone-800 shadow-xs space-y-3">
      <div class="flex items-center justify-between">
        <span class="text-xs font-black uppercase tracking-wider text-[#8B1E1E] dark:text-amber-400 flex items-center gap-1.5">
          <i data-lucide="pen-tool" class="w-3.5 h-3.5"></i>
          <span>Bút Thuận Viết Chữ</span>
        </span>
        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-stone-800 text-amber-900 dark:text-amber-300">
          Quy tắc chuẩn
        </span>
      </div>

      ${charPillsHtml}

      <!-- Canvas container with Tianzige / Mizige grid background -->
      <div class="flex justify-center py-1">
        <div class="relative w-[140px] h-[140px] rounded-2xl border-2 border-dashed border-amber-300 dark:border-stone-700 bg-amber-50/40 dark:bg-stone-800/40 flex items-center justify-center overflow-hidden shadow-inner">
          <!-- Cross lines -->
          <div class="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div class="w-full border-t border-amber-200/60 dark:border-stone-700/60"></div>
          </div>
          <div class="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div class="h-full border-l border-amber-200/60 dark:border-stone-700/60"></div>
          </div>
          <div id="studyHanziWriterCanvas" class="relative z-10 w-[140px] h-[140px]"></div>
        </div>
      </div>

      <!-- Controls -->
      <div class="grid grid-cols-2 gap-2 pt-1">
        <button onclick="playCurrentWriterAnimation()" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs">
          <i data-lucide="play" class="w-3.5 h-3.5 text-amber-600"></i>
          <span>Xem nét viết</span>
        </button>
        <button onclick="startCurrentWriterQuiz()" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#8B1E1E] hover:bg-rose-900 text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs">
          <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
          <span>Tự tập viết</span>
        </button>
      </div>
    </div>

    <!-- Card 2: Linguistic Breakdown -->
    <div class="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-amber-200/90 dark:border-stone-800 shadow-xs space-y-3">
      <div class="flex items-start justify-between gap-2">
        <div>
          <div class="flex items-baseline gap-2">
            <span class="font-hanzi font-black text-2xl text-stone-900 dark:text-stone-100">${escapeHtml(word.hanzi)}</span>
            <span class="text-xs text-stone-500 dark:text-stone-400 italic">${escapeHtml(word.pinyin || '')}</span>
          </div>
          ${hanviet ? `<p class="text-xs font-bold text-amber-800 dark:text-amber-400 mt-0.5">Hán Việt: [${escapeHtml(hanviet)}]</p>` : ''}
          <p class="text-xs font-semibold text-stone-800 dark:text-stone-200 mt-1">${escapeHtml(word.vi || '')}</p>
          ${word.pos ? `<span class="inline-block px-1.5 py-0.2 rounded text-[10px] bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 font-mono mt-1">${escapeHtml(word.pos)}</span>` : ''}
        </div>
        <div class="flex items-center gap-1">
          <button onclick="playChineseTTS(${jsArg(word.hanzi)})" class="p-2 rounded-xl bg-amber-100/70 hover:bg-amber-200 dark:bg-stone-800 text-amber-900 dark:text-amber-300 transition-colors cursor-pointer" title="Phát âm từ">
            <i data-lucide="volume-2" class="w-4 h-4"></i>
          </button>
          <button onclick="handleToggleHsk30Vocab(${jsArg(word.hanzi)}, ${jsArg(word.pinyin || '')}, ${jsArg(word.vi || '')}, ${currentViewingHsk30Lesson?.hskLevel || 1})" class="p-2 rounded-xl ${isSaved ? 'bg-amber-100 text-amber-700' : 'bg-stone-100 dark:bg-stone-800 text-stone-400 hover:text-stone-600'} transition-colors cursor-pointer" title="${isSaved ? 'Đã lưu' : 'Lưu vào sổ tay'}">
            <i data-lucide="${isSaved ? 'bookmark-check' : 'bookmark'}" class="w-4 h-4"></i>
          </button>
        </div>
      </div>

      ${word.exampleZh ? `
        <div class="p-3 rounded-xl bg-amber-50/50 dark:bg-stone-800/50 border border-amber-200/50 dark:border-stone-700/60 text-xs space-y-1">
          <div class="flex items-center justify-between">
            <span class="text-[10px] font-bold text-stone-500 uppercase">Câu Ví Dụ Thực Tế:</span>
            <button onclick="playChineseTTS(${jsArg(word.exampleZh)})" class="text-stone-400 hover:text-stone-600 cursor-pointer">
              <i data-lucide="volume-2" class="w-3 h-3"></i>
            </button>
          </div>
          <p class="font-hanzi font-bold text-stone-800 dark:text-stone-200">${escapeHtml(word.exampleZh)}</p>
          <p class="text-[11px] text-stone-500 dark:text-stone-400 italic">${escapeHtml(word.examplePinyin || '')}</p>
          <p class="text-[11px] text-stone-600 dark:text-stone-300">${escapeHtml(word.exampleVi || '')}</p>
        </div>
      ` : ''}
    </div>

    <!-- Card 3: Quick Lesson Guide Tips -->
    <div class="p-4 rounded-2xl bg-gradient-to-br from-amber-500/10 via-rose-500/5 to-amber-500/10 border border-amber-200/80 dark:border-stone-800 text-xs space-y-2">
      <div class="flex items-center gap-2 font-bold text-[#8B1E1E] dark:text-amber-300">
        <i data-lucide="lightbulb" class="w-4 h-4 text-amber-500"></i>
        <span>Mẹo Học Hiệu Quả:</span>
      </div>
      <p class="text-stone-600 dark:text-stone-400 leading-relaxed text-[11px]">
        Bấm nút <b>[Pinyin]</b> hoặc <b>[Dịch]</b> ở góc trên cùng để ẩn đi và tự kiểm tra khả năng nhận diện mặt chữ Hán.
      </p>
    </div>
  `;

  if (inspector) {
    inspector.innerHTML = html;
    if (typeof refreshIcons === 'function') refreshIcons(inspector);
  }
  if (mobileContent) {
    mobileContent.innerHTML = html.replace(/studyHanziWriterCanvas/g, 'studyHanziWriterCanvasMobile');
    if (typeof refreshIcons === 'function') refreshIcons(mobileContent);
  }

  // Initialize writer for the active character
  initStudyHanziWriter(activeChar, 'studyHanziWriterCanvas');
  if (mobileContent) {
    initStudyHanziWriter(activeChar, 'studyHanziWriterCanvasMobile');
  }
}

async function openHsk30LessonModal(level, lessonNumber, initialTab = 'vocabulary') {
  if (!hsk30RoadmapData && typeof loadData === 'function') {
    await loadData('hsk30Roadmap');
  }
  if (!hsk30RoadmapData) return;
  const allLessons = hsk30RoadmapData.standardCourse68Lessons || hsk30RoadmapData.standardCourseLessons || hsk30RoadmapData.standardCourse48Lessons || [];
  const lesson = allLessons.find(l => Number(l.hskLevel) === Number(level) && Number(l.lessonNumber) === Number(lessonNumber));
  if (!lesson) {
    if (typeof showToast === 'function') showToast('Không tìm thấy thông tin bài học.');
    return;
  }

  currentViewingHsk30Lesson = lesson;
  currentHsk30LessonTab = initialTab;
  recordHsk30LessonVisited(level, lessonNumber);
  hsk30LessonQuizState = {};

  const modal = document.getElementById('hsk30LessonDetailModal');
  if (!modal) return;

  const lvlBadge = document.getElementById('hsk30ModalLevelBadge');
  const themeBadge = document.getElementById('hsk30ModalThemeBadge');
  const titleZh = document.getElementById('hsk30ModalTitleZh');
  const titlePinyin = document.getElementById('hsk30ModalTitlePinyin');
  const titleVi = document.getElementById('hsk30ModalTitleVi');
  const ttsBtn = document.getElementById('hsk30ModalTtsBtn');

  if (lvlBadge) lvlBadge.textContent = `HSK ${lesson.hskLevel} · Bài ${lesson.lessonNumber}`;
  if (themeBadge) themeBadge.textContent = lesson.vocabTheme || lesson.vocabularyTheme || 'Giao tiếp thực tế';
  if (titleZh) titleZh.textContent = lesson.titleZh;
  if (titlePinyin) titlePinyin.textContent = lesson.titlePinyin || '';
  if (titleVi) titleVi.textContent = lesson.titleVi;
  if (ttsBtn) {
    ttsBtn.onclick = () => {
      if (typeof playChineseTTS === 'function') playChineseTTS(lesson.titleZh);
    };
  }

  updateHsk30LessonModalFooter();
  updateStudyProgressBar();
  renderHsk30LessonDetailContent();

  // Set default inspected word to 1st vocab
  if (lesson.vocabulary && lesson.vocabulary.length > 0) {
    currentInspectedWord = lesson.vocabulary[0];
    renderHsk30StudyInspector(currentInspectedWord);
  }

  modal.classList.remove('hidden');
  if (typeof refreshIcons === 'function') refreshIcons(modal);

  // Jump to requested section if not vocabulary
  if (initialTab && initialTab !== 'vocabulary') {
    switchHsk30LessonTab(initialTab);
  } else {
    switchHsk30LessonTab('vocabulary');
  }
}

function closeHsk30LessonModal() {
  const modal = document.getElementById('hsk30LessonDetailModal');
  if (modal) modal.classList.add('hidden');
  closeHsk30MobileInspector();
}

function updateHsk30LessonModalFooter() {
  if (!currentViewingHsk30Lesson || !hsk30RoadmapData) return;
  const all = hsk30RoadmapData.standardCourse68Lessons || hsk30RoadmapData.standardCourseLessons || hsk30RoadmapData.standardCourse48Lessons || [];
  const idx = all.findIndex(l => Number(l.hskLevel) === Number(currentViewingHsk30Lesson.hskLevel) && Number(l.lessonNumber) === Number(currentViewingHsk30Lesson.lessonNumber));

  const progressEl = document.getElementById('hsk30LessonProgressText');
  if (progressEl) progressEl.textContent = `Bài ${idx >= 0 ? idx + 1 : 1} / ${all.length}`;

  const prevBtn = document.getElementById('hsk30PrevLessonBtn');
  const nextBtn = document.getElementById('hsk30NextLessonBtn');

  if (prevBtn) {
    prevBtn.disabled = idx <= 0;
    prevBtn.classList.toggle('opacity-40', idx <= 0);
    prevBtn.classList.toggle('cursor-not-allowed', idx <= 0);
  }
  if (nextBtn) {
    nextBtn.disabled = idx < 0 || idx >= all.length - 1;
    nextBtn.classList.toggle('opacity-40', idx < 0 || idx >= all.length - 1);
    nextBtn.classList.toggle('cursor-not-allowed', idx < 0 || idx >= all.length - 1);
  }
}

function navigateHsk30Lesson(direction) {
  if (!currentViewingHsk30Lesson || !hsk30RoadmapData) return;
  const all = hsk30RoadmapData.standardCourse68Lessons || hsk30RoadmapData.standardCourseLessons || hsk30RoadmapData.standardCourse48Lessons || [];
  const idx = all.findIndex(l => Number(l.hskLevel) === Number(currentViewingHsk30Lesson.hskLevel) && Number(l.lessonNumber) === Number(currentViewingHsk30Lesson.lessonNumber));
  if (idx < 0) return;

  if (direction === 'prev' && idx > 0) {
    const prev = all[idx - 1];
    openHsk30LessonModal(prev.hskLevel, prev.lessonNumber);
  } else if (direction === 'next' && idx < all.length - 1) {
    const next = all[idx + 1];
    openHsk30LessonModal(next.hskLevel, next.lessonNumber);
  }
}

function switchHsk30LessonTab(tabName) {
  currentHsk30LessonTab = tabName;
  const tabs = ['vocabulary', 'grammar', 'dialogues', 'culture', 'practice'];
  tabs.forEach(t => {
    const btn = document.getElementById(`hsk30TabBtn-${t}`);
    if (!btn) return;
    if (t === tabName) {
      btn.className = 'h-8 px-3 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer bg-gradient-to-r from-[#8B1E1E] to-[#A52A2A] text-white shadow-2xs border border-transparent';
    } else {
      btn.className = 'h-8 px-3 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer bg-white hover:bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700 border border-stone-200 dark:border-stone-700';
    }
  });

  // Smooth in-page scroll to target section if element exists
  if (typeof document !== 'undefined') {
    const targetSection = document.getElementById(`section-${tabName}`);
    if (targetSection && typeof targetSection.scrollIntoView === 'function') {
      targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  updateStudyProgressBar();
}

function renderHsk30LessonDetailContent() {
  const container = document.getElementById('hsk30LessonModalBody');
  if (!container || !currentViewingHsk30Lesson) return;
  const l = currentViewingHsk30Lesson;
  const isL1B1 = Number(l.hskLevel) === 1 && Number(l.lessonNumber) === 1;
  const nextL = getNextHsk30Lesson(l.hskLevel, l.lessonNumber);

  const vocab = l.vocabulary || [];
  const grammar = l.grammarPoints || [];
  const dialogues = l.dialogues || [];
  const tips = l.cultureAndTips || {};
  const quiz = l.practice || [];

  // Beginner Tip for HSK 1 Lesson 1
  const beginnerPinyinTip = isL1B1 ? `
    <div class="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 dark:from-stone-900 dark:to-stone-800 border border-amber-300/80 dark:border-amber-700/60 shadow-2xs flex items-center justify-between gap-3 text-xs mb-4">
      <div class="flex items-center gap-3">
        <span class="text-2xl">🌱</span>
        <div>
          <p class="font-bold text-amber-950 dark:text-amber-200 text-sm">Bạn là người mới bắt đầu từ con số 0?</p>
          <p class="text-xs text-stone-600 dark:text-stone-400 mt-0.5">Nên khởi động bằng bảng 4 thanh điệu Pinyin để phát âm chuẩn các từ vựng này.</p>
        </div>
      </div>
      <button onclick="closeHsk30LessonModal(); switchTab('pinyin');" class="px-3.5 py-2 rounded-xl bg-[#8B1E1E] text-white font-bold text-xs hover:bg-rose-800 transition-colors shadow-2xs cursor-pointer whitespace-nowrap">
        Bảng Pinyin (2 Phút) →
      </button>
    </div>
  ` : '';

  // Calculate Quiz Status
  const totalQ = quiz.length;
  let answeredCount = 0;
  let correctCount = 0;
  quiz.forEach((q, idx) => {
    if (hsk30LessonQuizState[idx] !== undefined) {
      answeredCount++;
      if (hsk30LessonQuizState[idx] === q.answer) correctCount++;
    }
  });
  const isAllAnswered = answeredCount === totalQ && totalQ > 0;
  const isAllCorrect = isAllAnswered && correctCount === totalQ;

  container.innerHTML = `
    <!-- SECTION 1: VOCABULARY -->
    <section id="section-vocabulary" class="space-y-4 pt-2">
      ${beginnerPinyinTip}
      <div class="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
        <div>
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 uppercase tracking-wider">BƯỚC 1 / 5</span>
            <h3 class="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <i data-lucide="book-open" class="w-4 h-4 text-emerald-600"></i>
              <span>Từ Vựng Trọng Tâm (${vocab.length} từ)</span>
            </h3>
          </div>
          <p class="text-xs text-stone-500 mt-0.5">Nạp vốn từ vựng kèm phát âm chuẩn, từ loại và ví dụ câu thực tế (Bấm vào từ để xem chiết tự & tập viết)</p>
        </div>
        <button onclick="saveAllHsk30LessonVocab()" class="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 hover:bg-emerald-200 flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer">
          <i data-lucide="bookmark-plus" class="w-3.5 h-3.5"></i>
          <span>Lưu Toàn Bộ</span>
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        ${vocab.map(v => {
          const saved = typeof isWordSaved === 'function' ? isWordSaved(v.hanzi) : false;
          const isInspected = currentInspectedWord && currentInspectedWord.hanzi === v.hanzi;
          return `
            <div 
              onclick="inspectHsk30Word(${jsArg(v.hanzi)})" 
              data-hanzi="${escapeHtml(v.hanzi)}"
              class="hsk30-vocab-card p-4 rounded-2xl bg-white dark:bg-stone-900 border ${isInspected ? 'ring-2 ring-amber-500 bg-amber-50/70 border-amber-500 dark:bg-amber-950/30' : 'border-stone-200 dark:border-stone-800'} shadow-2xs space-y-2 flex flex-col justify-between hover:border-amber-400 hover:shadow-xs transition-all cursor-pointer group"
            >
              <div>
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <span class="font-hanzi font-black text-2xl text-stone-900 dark:text-stone-100 group-hover:text-[#8B1E1E] dark:group-hover:text-amber-400 transition-colors">${escapeHtml(v.hanzi)}</span>
                    <span class="study-pinyin-item text-xs text-stone-500 dark:text-stone-400 italic ml-2">${escapeHtml(v.pinyin || '')}</span>
                  </div>
                  <div class="flex items-center gap-1" onclick="event.stopPropagation()">
                    <button onclick="playChineseTTS(${jsArg(v.hanzi)})" class="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-500 transition-colors cursor-pointer" title="Nghe phát âm">
                      <i data-lucide="volume-2" class="w-4 h-4"></i>
                    </button>
                    <button onclick="handleToggleHsk30Vocab(${jsArg(v.hanzi)}, ${jsArg(v.pinyin || '')}, ${jsArg(v.vi || '')}, ${l.hskLevel || 1})" class="p-1.5 rounded-lg ${saved ? 'text-amber-600 bg-amber-50 dark:bg-stone-800' : 'text-stone-400 hover:text-stone-600'} transition-colors cursor-pointer" title="${saved ? 'Bỏ lưu' : 'Lưu vào sổ tay'}">
                      <i data-lucide="${saved ? 'bookmark-check' : 'bookmark'}" class="w-4 h-4"></i>
                    </button>
                  </div>
                </div>
                <p class="study-meaning-item text-xs font-semibold text-stone-800 dark:text-stone-200 mt-1">${escapeHtml(v.vi || '')}</p>
                ${v.pos ? `<span class="inline-block px-1.5 py-0.2 rounded text-[10px] bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 font-mono mt-1">${escapeHtml(v.pos)}</span>` : ''}
              </div>

              ${v.exampleZh ? `
                <div class="p-2.5 rounded-xl bg-amber-50/50 dark:bg-stone-800/50 border border-amber-200/50 dark:border-stone-700/60 text-xs space-y-0.5 mt-2">
                  <p class="font-hanzi font-bold text-stone-800 dark:text-stone-200">${escapeHtml(v.exampleZh)}</p>
                  <p class="study-pinyin-item text-[11px] text-stone-500 dark:text-stone-400 italic">${escapeHtml(v.examplePinyin || '')}</p>
                  <p class="study-meaning-item text-[11px] text-stone-600 dark:text-stone-300">${escapeHtml(v.exampleVi || '')}</p>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>

      <!-- Quick Step Nav -->
      <div class="pt-4 flex items-center justify-between border-t border-stone-200 dark:border-stone-800">
        <span class="text-xs text-stone-500">Đã nắm vững từ mới? Tiếp tục học công thức ngữ pháp</span>
        <button onclick="switchHsk30LessonTab('grammar')" class="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-purple-700 to-indigo-700 hover:opacity-95 text-white flex items-center gap-1.5 shadow-xs transition-all cursor-pointer">
          <span>Bước 2: Học Ngữ Pháp →</span>
        </button>
      </div>
    </section>

    <!-- SECTION 2: GRAMMAR -->
    <section id="section-grammar" class="space-y-4 pt-4 border-t-2 border-stone-100 dark:border-stone-800/80">
      <div class="pb-3 border-b border-stone-200 dark:border-stone-800">
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded-md text-[10px] font-black bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 uppercase tracking-wider">BƯỚC 2 / 5</span>
          <h3 class="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <i data-lucide="compass" class="w-4 h-4 text-purple-600"></i>
            <span>Trọng Điểm Ngữ Pháp Cốt Lõi (${grammar.length} điểm)</span>
          </h3>
        </div>
        <p class="text-xs text-stone-500 mt-0.5">Phân tích công thức, quy tắc ứng dụng và ví dụ song ngữ chuẩn Hanban</p>
      </div>

      <div class="space-y-4">
        ${grammar.map(g => `
          <div class="p-4 sm:p-5 rounded-2xl bg-white dark:bg-stone-900 border border-purple-200/80 dark:border-stone-800 shadow-2xs space-y-3">
            <h4 class="text-sm sm:text-base font-bold text-purple-950 dark:text-purple-300 font-serif-luxury">${escapeHtml(g.title)}</h4>
            <div class="p-3 rounded-xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/40 text-xs font-mono font-semibold text-purple-900 dark:text-purple-300">
              📌 Công thức: ${escapeHtml(g.formula)}
            </div>
            <div class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
              ${escapeHtml(g.explanation)}
            </div>
            ${g.examples && g.examples.length ? `
              <div class="space-y-2 pt-2 border-t border-purple-100/60 dark:border-stone-800">
                <span class="text-2xs font-bold uppercase tracking-wider text-purple-800 dark:text-purple-400">Ví Dụ Thực Tế:</span>
                ${g.examples.map(ex => `
                  <div class="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200/60 dark:border-stone-700 flex items-start justify-between gap-2 text-xs">
                    <div class="space-y-0.5">
                      <p class="font-hanzi font-bold text-stone-900 dark:text-stone-100">${escapeHtml(ex.zh)}</p>
                      <p class="study-pinyin-item text-stone-500 text-[11px] italic">${escapeHtml(ex.pinyin || '')}</p>
                      <p class="study-meaning-item text-stone-700 dark:text-stone-300 font-medium text-[11px]">${escapeHtml(ex.vi)}</p>
                    </div>
                    <button onclick="playChineseTTS(${jsArg(ex.zh)})" class="p-1 rounded text-stone-400 hover:text-stone-700 cursor-pointer shrink-0" title="Nghe câu này">
                      <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
                    </button>
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>

      <!-- Quick Step Nav -->
      <div class="pt-4 flex items-center justify-between border-t border-stone-200 dark:border-stone-800">
        <button onclick="switchHsk30LessonTab('vocabulary')" class="px-3 py-1.5 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors">
          ← Quay lại Từ Vựng
        </button>
        <button onclick="switchHsk30LessonTab('dialogues')" class="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-[#8B1E1E] to-[#A52A2A] hover:opacity-95 text-white flex items-center gap-1.5 shadow-xs transition-all cursor-pointer">
          <span>Bước 3: Luyện Bài Khóa →</span>
        </button>
      </div>
    </section>

    <!-- SECTION 3: DIALOGUES -->
    <section id="section-dialogues" class="space-y-4 pt-4 border-t-2 border-stone-100 dark:border-stone-800/80">
      <div class="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
        <div>
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded-md text-[10px] font-black bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 uppercase tracking-wider">BƯỚC 3 / 5</span>
            <h3 class="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <i data-lucide="message-square" class="w-4 h-4 text-amber-600"></i>
              <span>Văn Bản Hội Thoại Chuẩn HSK 3.0</span>
            </h3>
          </div>
          <p class="text-xs text-stone-500 mt-0.5">Đối thoại ngữ cảnh sinh động chuẩn mực phát âm Bắc Kinh</p>
        </div>
        <button onclick="playHsk30AllDialogues()" class="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-100 hover:bg-amber-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer">
          <i data-lucide="headphones" class="w-3.5 h-3.5 text-amber-600"></i>
          <span>Nghe Toàn Bài</span>
        </button>
      </div>

      <div class="space-y-3">
        ${dialogues.map((d, idx) => `
          <div class="p-4 rounded-2xl ${idx % 2 === 0 ? 'bg-amber-50/60 dark:bg-stone-900/60 border border-amber-200/60 dark:border-stone-800' : 'bg-stone-50/90 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-700'} flex items-start gap-3">
            <div class="w-9 h-9 rounded-full ${idx % 2 === 0 ? 'bg-amber-600 text-white' : 'bg-stone-600 text-white'} flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
              ${escapeHtml((d.speaker || 'A').slice(0, 1))}
            </div>
            <div class="flex-1 space-y-1">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-stone-600 dark:text-stone-400">${escapeHtml(d.speaker)}</span>
                <button onclick="playChineseTTS(${jsArg(d.hanzi)})" class="p-1 rounded-lg hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 transition-colors cursor-pointer" title="Phát âm câu này">
                  <i data-lucide="volume-2" class="w-4 h-4"></i>
                </button>
              </div>
              <p class="font-hanzi font-bold text-lg text-stone-900 dark:text-stone-100 leading-relaxed">${escapeHtml(d.hanzi)}</p>
              ${d.pinyin ? `<p class="study-pinyin-item text-xs text-stone-500 dark:text-stone-400 italic">${escapeHtml(d.pinyin)}</p>` : ''}
              <p class="study-meaning-item text-xs text-stone-700 dark:text-stone-300 font-medium">${escapeHtml(d.vi)}</p>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Quick Step Nav -->
      <div class="pt-4 flex items-center justify-between border-t border-stone-200 dark:border-stone-800">
        <button onclick="switchHsk30LessonTab('grammar')" class="px-3 py-1.5 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors">
          ← Quay lại Ngữ Pháp
        </button>
        <button onclick="switchHsk30LessonTab('culture')" class="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-600 to-amber-700 hover:opacity-95 text-white flex items-center gap-1.5 shadow-xs transition-all cursor-pointer">
          <span>Bước 4: Mẹo Văn Hóa & Thi →</span>
        </button>
      </div>
    </section>

    <!-- SECTION 4: CULTURE & TIPS -->
    <section id="section-culture" class="space-y-4 pt-4 border-t-2 border-stone-100 dark:border-stone-800/80">
      <div class="pb-3 border-b border-stone-200 dark:border-stone-800">
        <div class="flex items-center gap-2">
          <span class="px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 uppercase tracking-wider">BƯỚC 4 / 5</span>
          <h3 class="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <i data-lucide="lightbulb" class="w-4 h-4 text-amber-500"></i>
            <span>Văn Hóa Đời Sống & Chiến Thuật Thi HSK 3.0</span>
          </h3>
        </div>
        <p class="text-xs text-stone-500 mt-0.5">Bí kíp thực chiến từ giáo viên bản xứ và chuyên gia khảo thí</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="p-4 rounded-2xl bg-amber-50/70 dark:bg-[#1f2420] border border-amber-200 dark:border-amber-900/50 space-y-2">
          <div class="flex items-center gap-2 text-amber-900 dark:text-amber-300 font-bold text-xs">
            <i data-lucide="sparkles" class="w-4 h-4 text-amber-600"></i>
            <span>Văn Hóa Giao Tiếp & Đời Sống Trung Hoa</span>
          </div>
          <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            ${escapeHtml(tips.culture || l.tip || 'HSK 3.0 chú trọng giao tiếp thực chiến và hòa nhập văn hóa bản xứ.')}
          </p>
        </div>

        <div class="p-4 rounded-2xl bg-blue-50/70 dark:bg-[#1a2333] border border-blue-200 dark:border-blue-900/50 space-y-2">
          <div class="flex items-center gap-2 text-blue-900 dark:text-blue-300 font-bold text-xs">
            <i data-lucide="shield-check" class="w-4 h-4 text-blue-600"></i>
            <span>Bí Quyết Tránh Bẫy Trong Đề Thi Chuẩn</span>
          </div>
          <p class="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
            ${escapeHtml(tips.examTip || 'Lưu ý trật tự từ và trợ từ ngữ khí trong các câu hỏi giao tiếp.')}
          </p>
        </div>
      </div>

      <!-- Quick Step Nav -->
      <div class="pt-4 flex items-center justify-between border-t border-stone-200 dark:border-stone-800">
        <button onclick="switchHsk30LessonTab('dialogues')" class="px-3 py-1.5 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors">
          ← Quay lại Bài Khóa
        </button>
        <button onclick="switchHsk30LessonTab('practice')" class="px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-rose-700 to-amber-700 hover:opacity-95 text-white flex items-center gap-1.5 shadow-xs transition-all cursor-pointer">
          <span>Bước 5: Làm Bài Tập Vượt Ải (+20 EXP) →</span>
        </button>
      </div>
    </section>

    <!-- SECTION 5: PRACTICE / VƯỢT ẢI -->
    <section id="section-practice" class="space-y-4 pt-4 border-t-2 border-stone-100 dark:border-stone-800/80">
      <div class="flex items-center justify-between pb-3 border-b border-stone-200 dark:border-stone-800">
        <div>
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded-md text-[10px] font-black bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 uppercase tracking-wider">BƯỚC 5 / 5 (VƯỢT ẢI)</span>
            <h3 class="text-base font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <i data-lucide="pencil" class="w-4 h-4 text-rose-600"></i>
              <span>Luyện Tập Củng Cố Kiến Thức (${totalQ} câu hỏi)</span>
            </h3>
          </div>
          <p class="text-xs text-stone-500 mt-0.5">Trả lời đúng toàn bộ nhận ngay +20 EXP và tự động mở khóa bài kế tiếp</p>
        </div>
        <span class="px-3 py-1 rounded-full text-xs font-bold ${isAllCorrect ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300'}">
          Đúng ${correctCount}/${totalQ} câu
        </span>
      </div>

      ${isAllCorrect ? `
        <div class="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white shadow-lg space-y-4 animate-scale-up">
          <div class="flex items-center justify-between flex-wrap gap-3">
            <div class="flex items-center gap-3.5">
              <div class="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center font-bold text-2xl shadow-inner">🎉</div>
              <div>
                <h4 class="text-lg font-black">XUẤT SẮC! BẠN ĐÃ HOÀN THÀNH BÀI ${l.lessonNumber}!</h4>
                <p class="text-xs opacity-90 mt-0.5">+20 EXP đã được cộng và tiến độ bài học đã lưu vào Lộ trình cá nhân.</p>
              </div>
            </div>
            <span class="px-3.5 py-1.5 rounded-full text-xs font-black bg-white text-emerald-800 shadow-xs">
              ĐẠT CHUẨN 100%
            </span>
          </div>
          <div class="pt-2 flex items-center justify-end gap-3 flex-wrap">
            <button onclick="closeHsk30LessonModal()" class="px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer">
              Đóng Phòng Học
            </button>
            ${nextL ? `
              <button onclick="navigateHsk30Lesson('next')" class="px-5 py-2.5 rounded-xl text-xs font-black bg-white hover:bg-amber-50 text-emerald-900 shadow-md flex items-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer">
                <span>HOÀN THÀNH & SANG BÀI KẾ TIẾP (BÀI ${nextL.lessonNumber}: ${nextL.titleZh})</span>
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            ` : ''}
          </div>
        </div>
      ` : ''}

      <div class="space-y-4">
        ${quiz.map((q, idx) => {
          const userPick = hsk30LessonQuizState[idx];
          const isAnswered = userPick !== undefined;
          return `
            <div class="p-4 rounded-2xl bg-stone-50 dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 space-y-3">
              <div class="flex items-start justify-between gap-2">
                <h5 class="text-xs sm:text-sm font-bold text-stone-800 dark:text-stone-200">
                  Câu ${idx + 1}: ${escapeHtml(q.question)}
                </h5>
                <button onclick="playChineseTTS(${jsArg(q.question)})" class="p-1 rounded text-stone-400 hover:text-stone-600 cursor-pointer">
                  <i data-lucide="volume-2" class="w-3.5 h-3.5"></i>
                </button>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                ${(q.options || []).map((opt, optIdx) => {
                  let optClass = 'bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:border-amber-400';
                  if (isAnswered) {
                    if (optIdx === q.answer) {
                      optClass = 'bg-emerald-100 dark:bg-emerald-950/80 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-bold';
                    } else if (userPick === optIdx) {
                      optClass = 'bg-rose-100 dark:bg-rose-950/80 border-rose-500 text-rose-900 dark:text-rose-200 line-through';
                    } else {
                      optClass = 'opacity-40 border-stone-200 dark:border-stone-700';
                    }
                  }

                  return `
                    <button 
                      onclick="checkHsk30LessonQuiz(${idx}, ${optIdx})" 
                      ${isAnswered ? 'disabled' : ''}
                      class="p-3 rounded-xl border text-xs text-left transition-all flex items-center justify-between cursor-pointer ${optClass}"
                    >
                      <span>${escapeHtml(opt)}</span>
                      ${isAnswered && optIdx === q.answer ? '<i data-lucide="check" class="w-3.5 h-3.5 text-emerald-600"></i>' : ''}
                      ${isAnswered && userPick === optIdx && optIdx !== q.answer ? '<i data-lucide="x" class="w-3.5 h-3.5 text-rose-600"></i>' : ''}
                    </button>
                  `;
                }).join('')}
              </div>

              ${isAnswered ? `
                <div class="p-3 rounded-xl ${userPick === q.answer ? 'bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/40 text-emerald-900 dark:text-emerald-300' : 'bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-rose-900 dark:text-rose-300'} text-xs space-y-1">
                  <p class="font-bold flex items-center gap-1">
                    <i data-lucide="${userPick === q.answer ? 'check-circle-2' : 'alert-circle'}" class="w-3.5 h-3.5"></i>
                    <span>${userPick === q.answer ? 'Chính xác!' : 'Chưa chính xác.'}</span>
                  </p>
                  <p class="text-[11px] leading-relaxed opacity-95">${escapeHtml(q.explain || '')}</p>
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `;

  if (typeof refreshIcons === 'function') refreshIcons(container);
}

function checkHsk30LessonQuiz(qIdx, optIdx) {
  if (!currentViewingHsk30Lesson) return;
  hsk30LessonQuizState[qIdx] = optIdx;

  const quiz = currentViewingHsk30Lesson.practice || [];
  const totalQ = quiz.length;
  let allCorrect = true;
  let allAnswered = true;

  for (let i = 0; i < totalQ; i++) {
    if (hsk30LessonQuizState[i] === undefined) {
      allAnswered = false;
      allCorrect = false;
      break;
    }
    if (hsk30LessonQuizState[i] !== quiz[i].answer) {
      allCorrect = false;
    }
  }

  if (allAnswered && allCorrect && !hsk30LessonQuizState.__awarded) {
    hsk30LessonQuizState.__awarded = true;
    if (typeof addExp === 'function') addExp(20, 'Hoàn thành bài tập HSK 3.0');
    if (typeof showToast === 'function') showToast('Chúc mừng! Bạn đã hoàn thành bài học và nhận được +20 EXP!');
    markHsk30LessonCompleted(currentViewingHsk30Lesson.hskLevel, currentViewingHsk30Lesson.lessonNumber);
  }

  updateStudyProgressBar();
  renderHsk30LessonDetailContent();
}

function handleToggleHsk30Vocab(hanzi, pinyin, meaning, level) {
  if (typeof toggleSaveWord === 'function') {
    toggleSaveWord(hanzi, pinyin, meaning, level);
    renderHsk30LessonDetailContent();
    if (currentInspectedWord && currentInspectedWord.hanzi === hanzi) {
      renderHsk30StudyInspector(currentInspectedWord);
    }
  }
}

function saveAllHsk30LessonVocab() {
  if (!currentViewingHsk30Lesson) return;
  const vocab = currentViewingHsk30Lesson.vocabulary || [];
  let savedCount = 0;
  vocab.forEach(v => {
    if (typeof isWordSaved === 'function' && !isWordSaved(v.hanzi)) {
      if (typeof toggleSaveWord === 'function') {
        toggleSaveWord(v.hanzi, v.pinyin || '', v.vi || '', currentViewingHsk30Lesson.hskLevel || 1);
        savedCount++;
      }
    }
  });

  if (typeof showToast === 'function') {
    showToast(`Đã lưu ${savedCount > 0 ? savedCount : 'toàn bộ'} từ vựng vào Sổ tay ôn tập!`);
  }
  renderHsk30LessonDetailContent();
}

function playHsk30AllDialogues() {
  if (!currentViewingHsk30Lesson) return;
  const dialogues = currentViewingHsk30Lesson.dialogues || [];
  if (dialogues.length === 0) {
    if (currentViewingHsk30Lesson.titleZh && typeof playChineseTTS === 'function') {
      playChineseTTS(currentViewingHsk30Lesson.titleZh);
    }
    return;
  }
  const fullText = dialogues.map(d => d.hanzi).join('，');
  if (typeof playChineseTTS === 'function') {
    playChineseTTS(fullText);
  }
}

function getCurrentlyViewingHsk30Lesson() {
  return currentViewingHsk30Lesson;
}




function filterPathwayLevel(level) {
  currentHskLevel = level;
  for (let l = 1; l <= 6; l++) {
    const btn = document.getElementById(`btn-hsk-${l}`);
    if (btn) {
      if (l === level) {
        btn.className = 'px-3.5 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-[#8B1E1E] to-[#A52A2A] text-white shadow-sm border border-transparent whitespace-nowrap';
      } else {
        btn.className = 'px-3.5 py-1.5 text-xs font-bold rounded-xl bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-amber-100 dark:hover:bg-stone-700 border border-stone-200 dark:border-stone-700 whitespace-nowrap';
      }
    }
  }
  renderPathwayLessonsList(true);
}

function renderPathwayLessonsList(reset = false) {
  const container = document.getElementById('pathwayLessonsContainer');
  if (!container || !lessonsData) return;

  if (reset) {
    container.innerHTML = '';
    pathwayLessonsRendered = 0;
  }

  const filtered = lessonsData.filter(item => item.level === currentHskLevel);
  const nextBatch = filtered.slice(pathwayLessonsRendered, pathwayLessonsRendered + pathwayLessonsBatchSize);

  if (nextBatch.length === 0 && pathwayLessonsRendered === 0) {
    container.innerHTML = '<div class="glass-card rounded-2xl p-8 text-center text-stone-500">Không có bài học nào ở cấp độ này.</div>';
    const loadMoreBtn = document.getElementById('loadMoreLessonsBtn');
    if (loadMoreBtn) loadMoreBtn.classList.add('hidden');
    return;
  }

  nextBatch.forEach(lesson => {
    const card = document.createElement('div');
    card.className = 'glass-card rounded-2xl p-4 sm:p-5 bg-white dark:bg-[#161B22] border border-amber-200/80 dark:border-stone-800 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row md:items-center justify-between gap-4';
    card.innerHTML = `
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-stone-800 text-[#8B1E1E] dark:text-amber-400 border border-amber-300 dark:border-stone-700 flex items-center justify-center font-hanzi text-2xl font-black shrink-0 shadow-2xs">
          ${lesson.hanzi ? lesson.hanzi[0] : '字'}
        </div>
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <h4 class="font-hanzi text-lg font-bold text-stone-900 dark:text-stone-100">${lesson.hanzi || 'Tiêu đề'}</h4>
            <span class="text-xs text-amber-900 dark:text-amber-300 font-mono font-medium">${lesson.pinyin || ''}</span>
          </div>
          <p class="text-xs text-stone-600 dark:text-stone-400">${lesson.meaning || lesson.vietnamese || ''}</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <button onclick="playChineseTTS(${jsArg(lesson.hanzi)}, 'female')" class="p-2 rounded-xl bg-amber-50 dark:bg-stone-800 text-[#8B1E1E] dark:text-amber-400 hover:bg-amber-100 transition-colors cursor-pointer" title="Nghe phát âm">
          <i data-lucide="volume-2" class="w-4 h-4"></i>
        </button>
        <button onclick="openWritingModal(${jsArg(lesson.hanzi ? lesson.hanzi[0] : '字')})" class="px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-200 text-xs font-bold hover:bg-amber-200 transition-colors cursor-pointer">
          Tập viết
        </button>
      </div>
    `;
    container.appendChild(card);
  });

  pathwayLessonsRendered += nextBatch.length;
  const loadMoreBtn = document.getElementById('loadMoreLessonsBtn');
  if (loadMoreBtn) {
    if (pathwayLessonsRendered >= filtered.length) {
      loadMoreBtn.classList.add('hidden');
    } else {
      loadMoreBtn.classList.remove('hidden');
    }
  }

  refreshIcons(container);
}

function loadMoreLessons() {
  renderPathwayLessonsList(false);
}


function renderPathwayResources(container) {
  const data = hsk30RoadmapData;
  const resources = data.freeResources || [];

  let html = `
    <div class="space-y-6">
      <div class="flex items-center gap-3 p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-stone-700">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8B1E1E] to-[#A52A2A] text-white flex items-center justify-center font-bold text-lg shadow-xs">
          <i data-lucide="download-cloud" class="w-5 h-5"></i>
        </div>
        <div>
          <h3 class="text-base font-bold text-stone-900 dark:text-stone-100 font-serif-luxury">Kho Tài Liệu & Đề Thi HSK 3.0 Chuẩn Miễn Phí</h3>
          <p class="text-xs text-stone-600 dark:text-stone-400">Tổng hợp giáo trình chính thống, đề thi thử mô phỏng 4 kỹ năng và sổ tay từ vựng từ Tiếng Trung Thượng Hải.</p>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        ${resources.map(res => `
          <div class="glass-card rounded-2xl p-6 bg-white dark:bg-[#161B22] border border-stone-200 dark:border-stone-800 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <span class="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 dark:bg-amber-950 text-[#8B1E1E] dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  ${res.badge}
                </span>
                <span class="text-xs font-mono font-medium text-stone-500 dark:text-stone-400">
                  ${res.format}
                </span>
              </div>

              <h4 class="text-base font-bold font-serif-luxury text-stone-900 dark:text-stone-100">
                ${res.name}
              </h4>

              <p class="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
                ${res.desc}
              </p>
            </div>

            <div class="pt-4 mt-3 border-t border-stone-100 dark:border-stone-800">
              <a href="${res.linkUrl}" target="_blank" rel="noopener noreferrer" class="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-amber-50 dark:bg-stone-800 hover:bg-amber-100 dark:hover:bg-stone-700 text-[#8B1E1E] dark:text-amber-300 border border-amber-200 dark:border-stone-700 shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-all">
                <span>Tải xuống & Xem tài liệu gốc</span>
                <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
              </a>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  container.innerHTML = html;
}


// =========================================================================
// TAB: GIÁO TRÌNH CHUẨN HSK 3.0 TOÀN TẬP (DEDICATED TOP-LEVEL VIEW)
// =========================================================================
let currentHsk30DedicatedFilter = 0;
let currentHsk30DedicatedSearchQuery = '';

async function renderHsk30DedicatedTab() {
  if (!hsk30RoadmapData && typeof loadData === 'function') {
    await loadData('hsk30Roadmap');
  }
  const bannerContainer = document.getElementById('hsk30DedicatedLevelBanner');
  if (bannerContainer) renderHsk30LevelHighlightBanner(currentHsk30DedicatedFilter);
  const container = document.getElementById('hsk30DedicatedCardsContainer');
  if (!container) return;
  renderHsk30DedicatedCards(container);
  if (window.lucide) lucide.createIcons();
}

const HSK_LEVEL_THEMES = {
  1: {
    name: 'HSK 1',
    levelLabel: 'Nhập Môn Căn Bản',
    badgeClass: 'bg-blue-600 bg-gradient-to-r from-sky-500 to-blue-600 text-white shadow-2xs',
    cardBorder: 'border-blue-200/90 dark:border-blue-900/40 hover:border-blue-400 dark:hover:border-blue-500',
    headerBg: 'bg-blue-500',
    accentText: 'text-blue-700 dark:text-blue-400',
    ctaBtn: 'bg-blue-600 bg-gradient-to-r from-blue-600 via-sky-600 to-blue-700 hover:from-blue-700 hover:to-sky-800 text-white shadow-blue-500/20',
    avatarA: '李',
    avatarB: '语'
  },
  2: {
    name: 'HSK 2',
    levelLabel: 'Sơ Cấp Thực Chiến',
    badgeClass: 'bg-emerald-600 bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-2xs',
    cardBorder: 'border-emerald-200/90 dark:border-emerald-900/40 hover:border-emerald-400 dark:hover:border-emerald-500',
    headerBg: 'bg-emerald-500',
    accentText: 'text-emerald-700 dark:text-emerald-400',
    ctaBtn: 'bg-emerald-600 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-700 hover:to-teal-800 text-white shadow-emerald-500/20',
    avatarA: '王',
    avatarB: '语'
  },
  3: {
    name: 'HSK 3',
    levelLabel: 'Trung Cấp 1 • Độc Lập',
    badgeClass: 'bg-rose-700 bg-gradient-to-r from-rose-600 to-red-700 text-white shadow-2xs',
    cardBorder: 'border-rose-200/90 dark:border-rose-900/40 hover:border-rose-400 dark:hover:border-rose-500',
    headerBg: 'bg-rose-600',
    accentText: 'text-rose-700 dark:text-rose-400',
    ctaBtn: 'bg-[#8B1E1E] bg-gradient-to-r from-[#8B1E1E] via-rose-700 to-[#A52A2A] hover:from-[#721818] hover:to-rose-800 text-white shadow-rose-900/20',
    avatarA: '张',
    avatarB: '语'
  },
  4: {
    name: 'HSK 4',
    levelLabel: 'Trung Cấp 2 • Học Thuật & Thương Mại',
    badgeClass: 'bg-amber-600 bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-2xs',
    cardBorder: 'border-amber-200/90 dark:border-amber-900/40 hover:border-amber-400 dark:hover:border-amber-500',
    headerBg: 'bg-amber-500',
    accentText: 'text-amber-700 dark:text-amber-400',
    ctaBtn: 'bg-amber-600 bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 hover:from-amber-700 hover:to-orange-800 text-white shadow-amber-500/20',
    avatarA: '刘',
    avatarB: '语'
  }
};

const HSK_LEVEL_HIGHLIGHTS = {
  1: {
    badge: '📘 Cấp Độ Nhập Môn • HSK 1',
    title: 'HSK 1: Làm Quen Trợ Lý AI Xiaoyu & Nền Tảng Giao Tiếp (15 Bài)',
    desc: 'Bắt đầu từ con số 0: Tự tin chào hỏi, giới thiệu bản thân, số đếm, thời gian, gia đình, sở thích và các sinh hoạt hàng ngày.',
    pills: ['15 Bài Học Căn Bản', '500 Từ Vựng Cốt Lõi', 'Đại Từ & Con Số', 'Mẫu Câu S-V-O Chuẩn'],
    bg: 'from-blue-500/10 via-sky-500/5 to-transparent border-blue-300 dark:border-blue-800'
  },
  2: {
    badge: '📗 Cấp Độ Sơ Cấp • HSK 2',
    title: 'HSK 2: Nâng Tầm Đàm Thoại Đời Sống Thực Chiến (15 Bài)',
    desc: 'Mở rộng ngữ cảnh giao tiếp: Đi mua sắm, trả giá, gọi món ăn, hỏi đường, đặt phòng khách sạn, khám bệnh và diễn đạt cảm xúc.',
    pills: ['15 Bài Học Đời Sống', '772 Từ Vựng Tích Lũy', 'So Sánh Chữ 比', 'Trợ Từ 着, 了, 过'],
    bg: 'from-emerald-500/10 via-teal-500/5 to-transparent border-emerald-300 dark:border-emerald-800'
  },
  3: {
    badge: '📕 Cấp Độ Trung Cấp 1 • HSK 3',
    title: 'HSK 3: Độc Lập Giao Tiếp & Nắm Vững Ngữ Pháp Trọng Điểm (18 Bài)',
    desc: 'Bước nhảy vọt lên trung cấp: Làm chủ câu chữ 把, câu bị động chữ 被, các bổ ngữ xu hướng phức hợp, tự tin thảo luận công việc và xã hội.',
    pills: ['18 Bài Học Chuyên Sâu', '973 Từ Vựng Trung Cấp', 'Câu Chữ 把 & 被', 'Bổ Ngữ Xu Hướng'],
    bg: 'from-rose-500/10 via-red-500/5 to-transparent border-rose-300 dark:border-rose-800'
  },
  4: {
    badge: '📙 Cấp Độ Trung Cấp 2 • HSK 4',
    title: 'HSK 4: Học Thuật, Thương Mại & Đọc Báo Chí (20 Bài · 4A & 4B)',
    desc: 'Chinh phục năng lực tiếng Trung toàn diện: Đọc hiểu tin tức báo chí, phỏng vấn tuyển dụng, đàm phán thương mại và viết luận ngắn chuẩn HSK.',
    pills: ['20 Bài Toàn Tập 4A & 4B', '1,000+ Từ Vựng Cao Cấp', 'Đàm Phán Thương Mại', 'Văn Hóa Đương Đại'],
    bg: 'from-amber-500/10 via-orange-500/5 to-transparent border-amber-300 dark:border-amber-800'
  }
};

function renderHsk30LevelHighlightBanner(level) {
  const container = document.getElementById('hsk30DedicatedLevelBanner');
  if (!container) return;
  if (!level || level === 0) {
    container.innerHTML = '';
    return;
  }
  const info = HSK_LEVEL_HIGHLIGHTS[level];
  if (!info) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = `
    <div class="glass-card rounded-2xl p-4 sm:p-5 bg-gradient-to-r ${info.bg} border border-stone-200 dark:border-stone-800 shadow-xs space-y-2.5 animate-fade-in">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="space-y-1 max-w-2xl">
          <div class="flex items-center gap-2">
            <span class="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-2xs font-black uppercase tracking-wider bg-white/95 dark:bg-stone-800 text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-700 shadow-2xs">
              ${escapeHtml(info.badge)}
            </span>
            <span class="text-xs font-bold text-stone-500">• Mục tiêu then chốt</span>
          </div>
          <h3 class="text-base font-black font-serif-luxury text-stone-900 dark:text-stone-100">
            ${escapeHtml(info.title)}
          </h3>
          <p class="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
            ${escapeHtml(info.desc)}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 shrink-0 pt-1 md:pt-0">
          ${info.pills.map(p => `
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-2xs font-bold bg-white/95 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-200/90 dark:border-stone-700 shadow-2xs">
              <i data-lucide="check-circle-2" class="w-3.5 h-3.5 text-emerald-600"></i>
              <span>${escapeHtml(p)}</span>
            </span>
          `).join('')}
        </div>
      </div>
    </div>
  `;
  if (window.lucide) lucide.createIcons();
}

function filterHsk30DedicatedLevel(level) {
  currentHsk30DedicatedFilter = level;
  const levels = [0, 1, 2, 3, 4];
  const activeClasses = {
    0: 'bg-[#8B1E1E] bg-gradient-to-r from-[#8B1E1E] to-[#A52A2A] text-white shadow-xs',
    1: 'bg-blue-600 bg-gradient-to-r from-sky-600 to-blue-700 text-white shadow-xs',
    2: 'bg-emerald-600 bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-xs',
    3: 'bg-rose-700 bg-gradient-to-r from-rose-600 to-red-700 text-white shadow-xs',
    4: 'bg-amber-600 bg-gradient-to-r from-amber-600 to-orange-700 text-white shadow-xs'
  };

  levels.forEach(lvl => {
    const btn = document.getElementById(`btn-hsk30-dedicated-${lvl}`);
    if (!btn) return;
    if (lvl === level) {
      btn.className = `px-3.5 py-2 text-xs font-bold rounded-xl ${activeClasses[lvl]} transition-all whitespace-nowrap cursor-pointer hover:scale-105 active:scale-95 flex items-center gap-1.5`;
    } else {
      btn.className = 'px-3.5 py-2 text-xs font-bold rounded-xl bg-white dark:bg-stone-800 hover:bg-stone-100 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 transition-all whitespace-nowrap cursor-pointer hover:scale-105 active:scale-95 flex items-center gap-1.5';
    }
  });

  renderHsk30LevelHighlightBanner(level);
  const container = document.getElementById('hsk30DedicatedCardsContainer');
  if (container) renderHsk30DedicatedCards(container);
}

function searchHsk30DedicatedLessons(query) {
  currentHsk30DedicatedSearchQuery = (query || '').trim().toLowerCase();
  const container = document.getElementById('hsk30DedicatedCardsContainer');
  if (container) renderHsk30DedicatedCards(container);
}

function renderHsk30DedicatedCards(container) {
  if (!container || !hsk30RoadmapData) return;
  const allLessons = hsk30RoadmapData.standardCourse68Lessons || hsk30RoadmapData.standardCourseLessons || hsk30RoadmapData.standardCourse48Lessons || [];

  const filtered = allLessons.filter(l => {
    const matchLevel = (currentHsk30DedicatedFilter === 0) || (Number(l.hskLevel) === Number(currentHsk30DedicatedFilter));
    if (!matchLevel) return false;
    if (!currentHsk30DedicatedSearchQuery) return true;
    const q = currentHsk30DedicatedSearchQuery;
    return (l.titleZh && l.titleZh.toLowerCase().includes(q)) ||
           (l.titleVi && l.titleVi.toLowerCase().includes(q)) ||
           (l.grammar && l.grammar.toLowerCase().includes(q)) ||
           (l.vocabTheme && l.vocabTheme.toLowerCase().includes(q));
  });

  const totalEl = document.getElementById('hsk30DedicatedTotalCount');
  if (totalEl) totalEl.textContent = allLessons.length;

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="glass-card rounded-3xl p-12 text-center text-stone-500 space-y-3 bg-white dark:bg-[#161B22] border-2 border-stone-200 dark:border-stone-800">
        <div class="text-4xl">🔍</div>
        <h4 class="text-base font-bold text-stone-800 dark:text-stone-200">Không tìm thấy bài học phù hợp</h4>
        <p class="text-xs text-stone-500 max-w-md mx-auto">Không có bài học nào khớp với từ khóa "${escapeHtml(currentHsk30DedicatedSearchQuery)}". Hãy thử tìm theo số bài, tên bài, hoặc điểm ngữ pháp khác.</p>
        <button onclick="document.getElementById('hsk30DedicatedSearchInput').value=''; searchHsk30DedicatedLessons('');" class="px-4 py-2 rounded-xl text-xs font-bold bg-[#8B1E1E] text-white hover:bg-rose-800 transition-all cursor-pointer">
          Xóa tìm kiếm & Hiện tất cả
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      ${filtered.map(l => {
        const theme = HSK_LEVEL_THEMES[l.hskLevel] || HSK_LEVEL_THEMES[1];
        const vocabCount = (l.vocabulary && l.vocabulary.length) || 0;
        const grammarCount = (l.grammarPoints && l.grammarPoints.length) || 0;
        const quizCount = (l.practice && l.practice.length) || 0;
        const isCompleted = isHsk30LessonCompleted(l.hskLevel, l.lessonNumber);
        const nextTarget = getNextUncompletedHsk30Lesson();
        const isNextTarget = nextTarget && Number(nextTarget.hskLevel) === Number(l.hskLevel) && Number(nextTarget.lessonNumber) === Number(l.lessonNumber);

        // Structured speech preview (First 2 dialogue lines with avatars)
        let dialoguePreviewHtml = '';
        if (l.dialogues && l.dialogues.length >= 2) {
          const d1 = l.dialogues[0];
          const d2 = l.dialogues[1];
          dialoguePreviewHtml = `
            <div class="space-y-2 p-3 rounded-2xl bg-stone-50/90 dark:bg-stone-900/70 border border-stone-200/70 dark:border-stone-800 text-xs">
              <!-- Bubble 1 -->
              <div class="flex items-start gap-2">
                <div class="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                  ${escapeHtml(d1.speaker ? d1.speaker.slice(0, 1) : theme.avatarA)}
                </div>
                <div class="bg-white dark:bg-stone-800 rounded-2xl rounded-tl-xs px-3 py-1.5 border border-stone-200/80 dark:border-stone-700 shadow-2xs flex-1">
                  <div class="font-hanzi font-bold text-stone-900 dark:text-stone-100 leading-snug">${escapeHtml(d1.hanzi)}</div>
                  <div class="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 line-clamp-1 truncate">${escapeHtml(d1.vi)}</div>
                </div>
              </div>
              <!-- Bubble 2 -->
              <div class="flex items-start gap-2">
                <div class="w-6 h-6 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                  ${escapeHtml(d2.speaker ? d2.speaker.slice(0, 1) : theme.avatarB)}
                </div>
                <div class="bg-amber-50/70 dark:bg-stone-800/90 rounded-2xl rounded-tl-xs px-3 py-1.5 border border-amber-200/70 dark:border-stone-700 shadow-2xs flex-1">
                  <div class="font-hanzi font-bold text-stone-900 dark:text-stone-100 leading-snug">${escapeHtml(d2.hanzi)}</div>
                  <div class="text-[11px] text-amber-900 dark:text-amber-300 mt-0.5 line-clamp-1 truncate">${escapeHtml(d2.vi)}</div>
                </div>
              </div>
            </div>
          `;
        } else if (l.dialogueZh) {
          dialoguePreviewHtml = `
            <div class="p-3 rounded-2xl bg-stone-50/90 dark:bg-stone-900/70 border border-stone-200/70 dark:border-stone-800 text-xs space-y-1">
              <p class="font-hanzi font-bold text-stone-800 dark:text-stone-200 line-clamp-2 leading-relaxed">${escapeHtml(l.dialogueZh)}</p>
              <p class="text-stone-500 dark:text-stone-400 text-[11px] line-clamp-1 truncate">${escapeHtml(l.dialogueVi || '')}</p>
            </div>
          `;
        }

        return `
          <div onclick="openHsk30LessonModal(${l.hskLevel}, ${l.lessonNumber})" class="glass-card rounded-3xl p-5 bg-white dark:bg-[#161B22] border-2 ${theme.cardBorder} shadow-xs flex flex-col justify-between space-y-4 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer group relative overflow-hidden">
            <!-- Subtle Level Gradient Top Accent Strip -->
            <div class="absolute top-0 left-0 right-0 h-1 ${theme.headerBg}"></div>

            <div class="space-y-3.5">
              <!-- Top Row: Badge & Audio Player -->
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="px-3 py-1 rounded-xl text-xs font-black ${theme.badgeClass}">
                    HSK ${l.hskLevel} • BÀI ${String(l.lessonNumber).padStart(2, '0')}
                  </span>
                  <span class="px-2 py-0.5 rounded-lg text-2xs font-bold bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400">
                    ${escapeHtml(theme.levelLabel)}
                  </span>
                  ${isCompleted ? `
                    <span class="px-2 py-0.5 rounded-lg text-2xs font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1 shadow-2xs">
                      <span>✓</span>
                      <span>Đã Hoàn Thành</span>
                    </span>
                  ` : (isNextTarget ? `
                    <span class="px-2 py-0.5 rounded-lg text-2xs font-black bg-amber-500 text-white animate-pulse flex items-center gap-1 shadow-2xs">
                      <span>⚡</span>
                      <span>Bài Kế Tiếp</span>
                    </span>
                  ` : '')}
                </div>
                <button onclick="event.stopPropagation(); playChineseTTS(${jsArg(l.titleZh)})" class="p-2 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-stone-800 dark:hover:bg-stone-700 text-amber-800 dark:text-amber-300 hover:scale-110 active:scale-95 transition-all shadow-2xs cursor-pointer" title="Phát âm tiêu đề chuẩn Bắc Kinh">
                  <i data-lucide="volume-2" class="w-4 h-4"></i>
                </button>
              </div>

              <!-- Title Block -->
              <div class="space-y-1">
                <h4 class="font-hanzi font-black text-xl sm:text-2xl text-stone-900 dark:text-stone-100 group-hover:text-[#8B1E1E] dark:group-hover:text-amber-400 transition-colors leading-snug">
                  ${escapeHtml(l.titleZh)}
                </h4>
                <div class="flex items-center gap-2 flex-wrap pt-0.5">
                  <span class="inline-block font-mono text-xs font-bold text-amber-900 dark:text-amber-300 bg-amber-50/90 dark:bg-stone-800 px-2 py-0.5 rounded-md border border-amber-200/60 dark:border-stone-700">
                    ${escapeHtml(l.titlePinyin || '')}
                  </span>
                  <span class="text-xs font-semibold text-stone-600 dark:text-stone-300">
                    ${escapeHtml(l.titleVi)}
                  </span>
                </div>
              </div>

              <!-- Key Focus Tags (Trực quan & Bắt mắt) -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-2xs">
                <div class="p-2 rounded-xl bg-amber-50/70 dark:bg-stone-800/60 border border-amber-200/60 dark:border-stone-700 flex items-start gap-1.5">
                  <span class="text-amber-700 dark:text-amber-400 text-xs shrink-0">💬</span>
                  <div class="truncate">
                    <span class="font-bold text-amber-950 dark:text-amber-200 block truncate">${escapeHtml(l.vocabTheme || 'Từ vựng giao tiếp')}</span>
                    <span class="text-[10px] text-stone-500">Chủ đề bài học</span>
                  </div>
                </div>
                <div class="p-2 rounded-xl bg-blue-50/70 dark:bg-stone-800/60 border border-blue-200/60 dark:border-stone-700 flex items-start gap-1.5">
                  <span class="text-blue-700 dark:text-blue-400 text-xs shrink-0">⚡</span>
                  <div class="truncate">
                    <span class="font-bold text-blue-950 dark:text-blue-200 block truncate">${escapeHtml(l.grammar || 'Ngữ pháp then chốt')}</span>
                    <span class="text-[10px] text-stone-500">Điểm ngữ pháp</span>
                  </div>
                </div>
              </div>

              <!-- Live Dialogue Sneak Peek (Chat Preview) -->
              ${dialoguePreviewHtml}

              <!-- Educational Tip Box -->
              ${l.tip ? `
                <div class="p-2.5 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50/60 dark:from-stone-800/80 dark:to-stone-800/40 border border-amber-200/80 dark:border-stone-700 text-2xs leading-relaxed text-amber-950 dark:text-amber-300 flex items-start gap-2">
                  <span class="text-amber-600 text-xs shrink-0">💡</span>
                  <p class="italic line-clamp-2">${escapeHtml(l.tip)}</p>
                </div>
              ` : ''}
            </div>

            <!-- Footer: Curriculum Scope & CTA -->
            <div class="space-y-3 pt-3 border-t border-stone-100 dark:border-stone-800">
              <div class="flex items-center justify-between text-2xs text-stone-500 dark:text-stone-400">
                <div class="flex items-center gap-2 flex-wrap font-medium">
                  <span class="inline-flex items-center gap-1 text-stone-700 dark:text-stone-300 font-bold">
                    <i data-lucide="book-open" class="w-3 h-3 text-amber-600"></i>
                    <span>${vocabCount} từ vựng</span>
                  </span>
                  <span>•</span>
                  <span class="inline-flex items-center gap-1 text-stone-700 dark:text-stone-300 font-bold">
                    <i data-lucide="compass" class="w-3 h-3 text-blue-600"></i>
                    <span>${grammarCount} ngữ pháp</span>
                  </span>
                  <span>•</span>
                  <span class="inline-flex items-center gap-1 text-stone-700 dark:text-stone-300 font-bold">
                    <i data-lucide="check-square" class="w-3 h-3 text-emerald-600"></i>
                    <span>${quizCount} trắc nghiệm</span>
                  </span>
                </div>
                <span class="font-black text-amber-600 dark:text-amber-400 shrink-0 bg-amber-50 dark:bg-stone-800 px-2 py-0.5 rounded-md border border-amber-200/50 dark:border-stone-700">+20 EXP</span>
              </div>

              <button onclick="event.stopPropagation(); openHsk30LessonModal(${l.hskLevel}, ${l.lessonNumber})" class="w-full py-2.5 px-4 rounded-xl text-xs font-bold ${theme.ctaBtn} shadow-xs hover:shadow-md hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer group-hover:brightness-105">
                <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
                <span>${isCompleted ? '✓ Đã Hoàn Thành • Ôn Lại →' : (isNextTarget ? '▶ Tiếp Tục Học Bài Này →' : 'Vào Học Bài Này • Chi Tiết →')}</span>
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  if (window.lucide) lucide.createIcons();
}

if (typeof window !== 'undefined') {
  window.toggleStudyPinyin = toggleStudyPinyin;
  window.toggleStudyMeaning = toggleStudyMeaning;
  window.inspectHsk30Word = inspectHsk30Word;
  window.closeHsk30MobileInspector = closeHsk30MobileInspector;
  window.playCurrentWriterAnimation = playCurrentWriterAnimation;
  window.startCurrentWriterQuiz = startCurrentWriterQuiz;
  window.initStudyHanziWriter = initStudyHanziWriter;
  window.renderHsk30DedicatedTab = renderHsk30DedicatedTab;
  window.filterHsk30DedicatedLevel = filterHsk30DedicatedLevel;
  window.openHsk30LessonModal = openHsk30LessonModal;
}
