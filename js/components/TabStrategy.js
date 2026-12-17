/* TabStrategy：腳踏車保底跑法實戰指南。共用狀態由 app.js 以 provide('dsc') 提供。 */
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
        <span>🚲</span> 腳踏車保底跑法實戰指南
      </h2>
      <p class="text-[11px] text-ink-700 mt-0.5">以「低耗能、不斷單、吃滿每分鐘 4.08 元保底」為核心的單車外送節奏策略。</p>
    </div>
    <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-jade-500/10 border border-jade-500/30 text-jade-600 font-semibold text-[11px] self-start sm:self-auto">
      目標時薪：約 210–225 元/小時
    </div>
  </div>

  <!-- 1. 時段配置 -->
  <section class="space-y-2.5 bg-ink-50 p-3.5 sm:p-4 rounded-xl border border-ink-200">
    <h3 class="text-xs sm:text-sm font-bold text-ink-950 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500/15 text-jade-600 inline-flex items-center justify-center text-[11px] font-bold">1</span>
      時段配置：兩段高密度出勤
    </h3>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      <div class="bg-ink-0 p-3 rounded-lg border border-ink-200 space-y-1">
        <div class="font-bold text-jade-600">建議高密度時段</div>
        <div class="text-sm font-mono font-bold text-ink-950">10:30–14:00 ＋ 17:00–20:30</div>
        <p class="text-[11px] text-ink-700">拆成午、晚兩段用餐尖峰，維持高單量密度，減少無單空等。</p>
      </div>
      <div class="bg-ink-0 p-3 rounded-lg border border-ink-200 space-y-1">
        <div class="font-bold text-amber-600">避開離峰與彈性調整</div>
        <div class="text-sm font-mono font-bold text-ink-950">避開 14:30–16:30 斷層</div>
        <p class="text-[11px] text-ink-700">下午離峰易斷單且體力耗損不划算；總時數可依個人體力彈性調整 <strong>5～8 小時</strong>。</p>
      </div>
    </div>
  </section>

  <!-- 2. 接單距離 -->
  <section class="space-y-2.5 bg-ink-50 p-3.5 sm:p-4 rounded-xl border border-ink-200">
    <h3 class="text-xs sm:text-sm font-bold text-ink-950 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500/15 text-jade-600 inline-flex items-center justify-center text-[11px] font-bold">2</span>
      接單距離：控距防空車
    </h3>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      <div class="bg-ink-0 p-3 rounded-lg border border-jade-500/40 space-y-1">
        <div class="text-[11px] font-bold text-jade-600">最佳甜蜜區</div>
        <div class="text-sm font-mono font-bold text-ink-950">0.8–1.8 km</div>
        <p class="text-[11px] text-ink-700">約 10–15 分鐘完成，幾乎零空車回程，最容易無縫接下一單。</p>
      </div>
      <div class="bg-ink-0 p-3 rounded-lg border border-ink-200 space-y-1">
        <div class="text-[11px] font-bold text-blue-600">接單上限</div>
        <div class="text-sm font-mono font-bold text-ink-950">≤ 2.5 km</div>
        <p class="text-[11px] text-ink-700">僅在<strong>終點位於熱區</strong>時接單，確保送達後能立刻續單。</p>
      </div>
      <div class="bg-ink-0 p-3 rounded-lg border border-rose-500/30 space-y-1">
        <div class="text-[11px] font-bold text-rose-600">建議跳過</div>
        <div class="text-sm font-mono font-bold text-ink-950">&gt; 2.5 km 偏僻遠單</div>
        <p class="text-[11px] text-ink-700">回程空車時間不計入保底工時，會直接拉低整體實質時薪。</p>
      </div>
    </div>
  </section>

  <!-- 3. 騎乘與節奏 -->
  <section class="space-y-2.5 bg-ink-50 p-3.5 sm:p-4 rounded-xl border border-ink-200">
    <h3 class="text-xs sm:text-sm font-bold text-ink-950 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500/15 text-jade-600 inline-flex items-center justify-center text-[11px] font-bold">3</span>
      騎乘與節奏：穩速吃滿保底
    </h3>
    <ul class="space-y-2 text-[11px] sm:text-xs text-ink-800">
      <li class="bg-ink-0 p-2.5 rounded-lg border border-ink-200 flex items-start gap-2">
        <span class="text-jade-500 font-bold">•</span>
        <span><strong>維持 15 km/h 輕鬆配速</strong>：不搶快、不硬衝，保留體力才能跑滿雙段高密度時段。</span>
      </li>
      <li class="bg-ink-0 p-2.5 rounded-lg border border-ink-200 flex items-start gap-2">
        <span class="text-jade-500 font-bold">•</span>
        <span><strong>55 元以下近單順順騎</strong>：順暢完成即可吃滿 <strong class="font-mono text-ink-950">4.08 元/分鐘</strong> 保底基準，不必為小單焦慮。</span>
      </li>
      <li class="bg-ink-0 p-2.5 rounded-lg border border-ink-200 flex items-start gap-2">
        <span class="text-jade-500 font-bold">•</span>
        <span><strong>偏僻點即刻回補熱區</strong>：一旦送達非熱區，立刻往最近餐廳熱區移動，邊騎邊等單縮短空窗。</span>
      </li>
    </ul>
  </section>

  <!-- 4. 心態定位 -->
  <section class="space-y-2 bg-jade-500/10 p-3.5 sm:p-4 rounded-xl border border-jade-500/30">
    <h3 class="text-xs sm:text-sm font-bold text-jade-700 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500 text-white inline-flex items-center justify-center text-[11px] font-bold">4</span>
      心態定位：不斷單就是贏
    </h3>
    <p class="text-xs text-ink-900 leading-relaxed">
      <strong>不斷單 ＝ 穩拿保底（約 210–225 元/小時）</strong>；遇到夾單／重疊單 ＝ <strong>額外紅利</strong>。把重心放在「維持熱區循環與穩定配速」，讓保底機制替你托底，夾單自然會成為淨賺加碼。
    </p>
  </section>
</div>
`
  };
})(window);
