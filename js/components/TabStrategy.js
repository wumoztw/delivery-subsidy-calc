/* TabStrategy：保底跑法實戰指南（全載具通用）。共用狀態由 app.js 以 provide('dsc') 提供。 */
(function (root) {
  'use strict';
  const C = (root.DSCComponents = root.DSCComponents || {});
  C['tab-strategy'] = {
    name: 'TabStrategy',
    setup() { return root.Vue.inject('dsc'); },
    template: `
<!-- 分頁：保底跑法 -->
<div v-show="activeTab === 'strategy'" class="bg-ink-0 p-4 sm:p-6 rounded-2xl border border-ink-200 shadow-xl space-y-4 sm:space-y-6 text-ink-800 text-xs leading-relaxed">
  <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-ink-200 pb-3">
    <div>
      <h2 class="text-base sm:text-lg font-bold text-jade-500 flex items-center gap-2">
        <span>🎯</span> 保底跑法實戰指南
      </h2>
      <p class="text-[11px] text-ink-700 mt-0.5">平台對所有載具採同一套法定計酬標準，且取消傳統疊單改為「單發＋途中夾單」；核心在於低耗能、不斷單、吃滿 4.08 元／分保底。</p>
    </div>
    <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-jade-500/10 border border-jade-500/30 text-jade-600 font-semibold text-[11px] self-start sm:self-auto">
      目標時薪：約 210–225 元/小時
    </div>
  </div>

  <!-- 1. 時段配置 -->
  <section class="space-y-2.5 bg-ink-50 p-3.5 sm:p-4 rounded-xl border border-ink-200">
    <h3 class="text-xs sm:text-sm font-bold text-ink-950 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500/15 text-jade-600 inline-flex items-center justify-center text-[11px] font-bold">1</span>
      時段配置：鎖定高密度尖峰與新熱區
    </h3>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      <div class="bg-ink-0 p-3 rounded-lg border border-ink-200 space-y-1">
        <div class="font-bold text-jade-600">建議高密度時段</div>
        <div class="text-sm font-mono font-bold text-ink-950">10:30–14:00 ＋ 17:00–20:30</div>
        <p class="text-[11px] text-ink-700">專法漲價後整體單量略減約一成，拆成午、晚兩段尖峰，並靠攏<strong>單人餐（199 超值選）商圈與優市</strong>，最能維持不斷單。</p>
      </div>
      <div class="bg-ink-0 p-3 rounded-lg border border-ink-200 space-y-1">
        <div class="font-bold text-amber-600">避開離峰與彈性調整</div>
        <div class="text-sm font-mono font-bold text-ink-950">避開 14:30–16:30 斷層</div>
        <p class="text-[11px] text-ink-700">下午離峰斷單風險更高；總時數依體力彈性跑 <strong>5～8 小時</strong>（專法下每單報酬提升，不必再硬撐 12 小時）。</p>
      </div>
    </div>
  </section>

  <!-- 2. 接單控距 -->
  <section class="space-y-2.5 bg-ink-50 p-3.5 sm:p-4 rounded-xl border border-ink-200">
    <h3 class="text-xs sm:text-sm font-bold text-ink-950 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500/15 text-jade-600 inline-flex items-center justify-center text-[11px] font-bold">2</span>
      接單控距：防拉離熱區、減少無薪回程
    </h3>
    <p class="text-[11px] text-ink-700">取消傳統疊單後，平台平均每單耗時增加約 30%、里程增加兩成以上，不論任何載具都應優先守住商圈熱區。</p>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      <div class="bg-ink-0 p-3 rounded-lg border border-jade-500/40 space-y-1">
        <div class="text-[11px] font-bold text-jade-600">短距熱區單</div>
        <div class="text-sm font-mono font-bold text-ink-950">約 10–15 分鐘</div>
        <p class="text-[11px] text-ink-700">送達點就在商圈內，幾乎零空車回程，最容易無縫接下一單或觸發途中順路夾單。</p>
      </div>
      <div class="bg-ink-0 p-3 rounded-lg border border-ink-200 space-y-1">
        <div class="text-[11px] font-bold text-blue-600">中長距原則</div>
        <div class="text-sm font-mono font-bold text-ink-950">終點必在熱區</div>
        <p class="text-[11px] text-ink-700">距離較遠的單，僅在<strong>終點鄰近下一商圈</strong>時承接，確保送達後能立刻續單。</p>
      </div>
      <div class="bg-ink-0 p-3 rounded-lg border border-rose-500/30 space-y-1">
        <div class="text-[11px] font-bold text-rose-600">建議跳過</div>
        <div class="text-sm font-mono font-bold text-ink-950">偏僻單向遠單</div>
        <p class="text-[11px] text-ink-700">回程空車時間不計入保底工時，會直接拉低整體實質時薪。</p>
      </div>
    </div>
  </section>

  <!-- 3. 跑單節奏 -->
  <section class="space-y-2.5 bg-ink-50 p-3.5 sm:p-4 rounded-xl border border-ink-200">
    <h3 class="text-xs sm:text-sm font-bold text-ink-950 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500/15 text-jade-600 inline-flex items-center justify-center text-[11px] font-bold">3</span>
      跑單節奏：穩速順送、精記夾單
    </h3>
    <ul class="space-y-2 text-[11px] sm:text-xs text-ink-800">
      <li class="bg-ink-0 p-2.5 rounded-lg border border-ink-200 flex items-start gap-2">
        <span class="text-jade-500 font-bold">•</span>
        <span><strong>穩定安全節奏，不搶快也不刻意拖單</strong>：專法每單起跳 45 元，平台也持續監測店家與顧客端停留時間；自然順暢送達、吃滿 <strong class="font-mono text-ink-950">4.08 元/分鐘</strong> 並快速銜接下一單，才最安全穩健。</span>
      </li>
      <li class="bg-ink-0 p-2.5 rounded-lg border border-ink-200 flex items-start gap-2">
        <span class="text-jade-500 font-bold">•</span>
        <span><strong>遇到途中加派夾單，立即按「＋ 接單」打卡</strong>：現行改為送單途中塞入短重疊夾單，重疊的每分鐘仍依法分別計入工時，用上方打卡器記下起迄即可精準對帳。</span>
      </li>
      <li class="bg-ink-0 p-2.5 rounded-lg border border-ink-200 flex items-start gap-2">
        <span class="text-jade-500 font-bold">•</span>
        <span><strong>送達偏僻點即刻回補熱區</strong>：一旦送達非熱區，立刻往最近餐廳或優市熱區移動，縮短無單空窗。</span>
      </li>
    </ul>
  </section>

  <!-- 4. 心態定位 -->
  <section class="space-y-2 bg-jade-500/10 p-3.5 sm:p-4 rounded-xl border border-jade-500/30">
    <h3 class="text-xs sm:text-sm font-bold text-jade-700 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500 text-white inline-flex items-center justify-center text-[11px] font-bold">4</span>
      心態定位：單發不斷單就是贏
    </h3>
    <p class="text-xs text-ink-900 leading-relaxed">
      傳統大疊單已取消，平台對所有載具一視同仁計酬，不必挑單空等。<strong>單發不斷單 ＝ 穩拿保底（約 210–225 元/小時）</strong>；送單途中跳出順路「夾單」＝ <strong>額外重疊工時紅利</strong>。守住熱區循環與穩定節奏，讓雙週補發機制替你托底。
    </p>
  </section>
</div>
`
  };
})(window);
