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
      <p class="text-[11px] text-ink-700 mt-0.5">平台對所有載具統一計酬，且取消傳統疊單改為「單發＋途中夾單」；核心在於拉高載單率、吃下途中夾單、賺免扣抵小費與獎勵。</p>
    </div>
    <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-jade-500/10 border border-jade-500/30 text-jade-600 font-semibold text-[11px] self-start sm:self-auto whitespace-nowrap">
      目標時薪：210–270+ 元/時
    </div>
  </div>

  <!-- 核心時薪公式 -->
  <div class="bg-ink-50 px-3.5 py-2.5 rounded-xl border border-ink-200 text-[11px] sm:text-xs font-mono text-ink-900">
    <span class="font-sans font-bold text-jade-600 mr-1">時薪公式</span>
    實質時薪 ≈ 載單率 × 工時重疊倍率 × \$245 ＋ 小費／活動獎勵（免扣抵）
  </div>

  <!-- 1. 時段與新流量熱區 -->
  <section class="space-y-2.5 bg-ink-50 p-3.5 sm:p-4 rounded-xl border border-ink-200">
    <h3 class="text-xs sm:text-sm font-bold text-ink-950 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500/15 text-jade-600 inline-flex items-center justify-center text-[11px] font-bold">1</span>
      時段與新流量熱區：對抗單量縮減一成
    </h3>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      <div class="bg-ink-0 p-3 rounded-lg border border-ink-200 space-y-1">
        <div class="font-bold text-jade-600">餐期主力熱區</div>
        <div class="text-sm font-mono font-bold text-ink-950">10:30–14:00 ＋ 17:00–20:30</div>
        <p class="text-[11px] text-ink-700">靠攏<strong>「199 超值選」單人餐商圈</strong>（免運導流主力）與<strong>已串接會員的大型連鎖餐飲</strong>（如王品等），單量最穩、最易觸發途中夾單。</p>
      </div>
      <div class="bg-ink-0 p-3 rounded-lg border border-ink-200 space-y-1">
        <div class="font-bold text-amber-600">離峰／宵夜＆彈性工時</div>
        <div class="text-sm font-mono font-bold text-ink-950">避開 14:30–16:30 · 跑 5～8 時</div>
        <p class="text-[11px] text-ink-700">非餐期可往 <strong>24 小時「優市」</strong>（中高端生鮮，撿貨穩且小費率高）或節慶花店／商場靠攏；專法下不必再硬撐 12 小時。</p>
      </div>
    </div>
  </section>

  <!-- 2. 接單原則：拚載單率＋必吃途中夾單 -->
  <section class="space-y-2.5 bg-ink-50 p-3.5 sm:p-4 rounded-xl border border-ink-200">
    <h3 class="text-xs sm:text-sm font-bold text-ink-950 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500/15 text-jade-600 inline-flex items-center justify-center text-[11px] font-bold">2</span>
      接單原則：拚載單率（85%+）、必吃途中夾單
    </h3>
    <p class="text-[11px] text-ink-700">取消傳統疊單後，平台平均每單耗時增約 30%、里程增 20% 以上；挑單標準從「等大疊單」改為「終點不離開熱區」。</p>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      <div class="bg-ink-0 p-3 rounded-lg border border-jade-500/40 space-y-1">
        <div class="text-[11px] font-bold text-jade-600">熱區短單（穩載單率）</div>
        <div class="text-sm font-mono font-bold text-ink-950">約 10–15 分鐘</div>
        <p class="text-[11px] text-ink-700">終點仍在商圈內、1～2 分鐘內續單，載單率撐上 85%～90%，單發即可穩拿 \$210–225/時。</p>
      </div>
      <div class="bg-ink-0 p-3 rounded-lg border border-blue-500/30 space-y-1">
        <div class="text-[11px] font-bold text-blue-600">途中順路夾單（必接）</div>
        <div class="text-sm font-mono font-bold text-ink-950">每重疊 10 分 +\$41</div>
        <p class="text-[11px] text-ink-700">現行唯一能突破 \$245/時天花板的加速器；跳出順路夾單立刻接，並按上方打卡器「＋ 接單」精算。</p>
      </div>
      <div class="bg-ink-0 p-3 rounded-lg border border-rose-500/30 space-y-1">
        <div class="text-[11px] font-bold text-rose-600">建議跳過</div>
        <div class="text-sm font-mono font-bold text-ink-950">偏僻單向遠單</div>
        <p class="text-[11px] text-ink-700">回程空車不計入保底工時；且外帶自取分食冷門小店，送達非熱區須立即回補商圈。</p>
      </div>
    </div>
  </section>

  <!-- 3. 看懂結算與風控：雙週抵扣、純加薪與紅線 -->
  <section class="space-y-2.5 bg-ink-50 p-3.5 sm:p-4 rounded-xl border border-ink-200">
    <h3 class="text-xs sm:text-sm font-bold text-ink-950 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500/15 text-jade-600 inline-flex items-center justify-center text-[11px] font-bold">3</span>
      結算數學與風控：拉開收入差距的關鍵
    </h3>
    <ul class="space-y-2 text-[11px] sm:text-xs text-ink-800">
      <li class="bg-ink-0 p-2.5 rounded-lg border border-ink-200 flex items-start gap-2">
        <span class="text-jade-500 font-bold">•</span>
        <span><strong>看懂「每單起跳 \$45」與雙週合併抵扣</strong>：若整期處於領補貼狀態，單筆超標車資會與其他低車資單互抵，最終仍按總工時算 <strong class="font-mono text-ink-950">4.08 元/分</strong>——不用焦慮單筆低價單，重點是全程不斷單；唯有極高密度熱區均分長期 &gt; 4.08 元/分才會跳脫保底。</span>
      </li>
      <li class="bg-ink-0 p-2.5 rounded-lg border border-ink-200 flex items-start gap-2">
        <span class="text-jade-500 font-bold">•</span>
        <span><strong>小費與趟次獎勵 ＝ 100% 免扣抵純加薪</strong>：基本車資與加成會先跟保底對沖，只有顧客小費與活動獎勵全額額外落袋；優先守住商辦、住宅社區、優市生鮮與品牌連鎖，並以短距單衝高趟次獎勵。</span>
      </li>
      <li class="bg-ink-0 p-2.5 rounded-lg border border-ink-200 flex items-start gap-2">
        <span class="text-crimson-500 font-bold">•</span>
        <span><strong>絕不刻意拖單（避開平台風控紅線）</strong>：平台已盯上店家與顧客端停留時間變長的現象，刻意耗時間恐觸發降權或停權；維持自然安全節奏送達、靠熱區無縫接下一單才最安全長久。</span>
      </li>
    </ul>
  </section>

  <!-- 4. 心態定位 -->
  <section class="space-y-2 bg-jade-500/10 p-3.5 sm:p-4 rounded-xl border border-jade-500/30">
    <h3 class="text-xs sm:text-sm font-bold text-jade-700 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500 text-white inline-flex items-center justify-center text-[11px] font-bold">4</span>
      心態定位：高載單率打底 ＋ 夾單／小費加碼
    </h3>
    <p class="text-xs text-ink-900 leading-relaxed">
      傳統大疊單已取消且全載具統一計酬，不再高拒單空等。<strong>單發不斷單 ＝ 穩拿保底</strong>；<strong>途中順路夾單 ＝ 突破時薪天花板</strong>；<strong>小費與獎勵 ＝ 免扣抵純落袋</strong>。若同時持有 foodpanda（未全面取消疊單）帳號，離峰或尖峰亦可視單況彈性切換降低空窗。
    </p>
  </section>
</div>
`
  };
})(window);
