/* 自動由 index.html 拆出：TabRules。共用狀態由 app.js 以 provide('dsc') 提供。 */
(function (root) {
  'use strict';
  const C = (root.DSCComponents = root.DSCComponents || {});
  C['tab-rules'] = {
    name: 'TabRules',
    setup() { return root.Vue.inject('dsc'); },
    template: `
<!-- 分頁 5: 專法公式與作戰守則說明 -->
<div v-show="activeTab === 'rules'" class="bg-ink-0 p-4 sm:p-6 rounded-2xl border border-ink-200 shadow-xl space-y-4 sm:space-y-6 text-ink-800 text-xs leading-relaxed">
  <div>
    <h2 class="text-base sm:text-lg font-bold text-jade-500 mb-1">外送專法收益與保底精算準則（Uber Eats）</h2>
    <p class="text-[11px] text-ink-700">本系統依 2026 年 7 月 21 日正式上路之「外送員權益保障及外送平台管理法」與雙週結算規則設計。</p>
  </div>

  <!-- 2026/09 平台派單現況更新 -->
  <section class="space-y-1.5 bg-ochre-0/40 p-3.5 sm:p-4 rounded-xl border border-ochre-200/60">
    <h3 class="text-xs sm:text-sm font-bold text-ochre-700">📌 現行派單實況：傳統疊單取消，改為「單發＋途中短重疊夾單」</h3>
    <p class="text-[11px] text-ink-800 leading-relaxed">
      依勞動部解釋，同時配送多筆訂單時，<strong>重疊時間須分別計入每筆報酬</strong>。Uber Eats 已於 <strong>2026 年 9 月起全面取消傳統招牌疊單</strong>，改採「單發為主、送單途中加派夾單」以縮短重疊時間（foodpanda 仍保有部分疊單）。<br>
      • <strong>對帳建議</strong>：舊有「2 疊 1.75x／3 疊 2.50x」經驗倍率已不再符合 Uber Eats 常態，請以頂部預設的<strong>「獨立累加（對帳）」＋打卡器／逐單時間</strong>精算每單實際起迄與重疊分鐘。
    </p>
  </section>

  <!-- 1. 核心結算三大基本公式 -->
  <section class="space-y-2.5 bg-ink-50 p-3.5 sm:p-4 rounded-xl border border-ink-200">
    <h3 class="text-xs sm:text-sm font-bold text-ink-950">1. 核心結算三大基本公式</h3>
    
    <div class="space-y-1.5">
      <div class="font-bold text-jade-200 bg-ink-0 p-2.5 rounded-lg border border-ink-200 text-xs">
        1.1 外送總工時 ＝ 第 1 單服務時間 ＋ 第 2 單服務時間 ＋ ... ＋ 第 n 單服務時間
      </div>
      <p class="text-ink-700 text-[11px] pl-1">
        • <strong>單筆定義</strong>：每筆訂單自「接受派單」起至「送達交付」為止之完整服務時間（每單基本報酬起跳 45 元）。<br>
        • <strong>兩種法定工時模式（頂部設定可切換）</strong>：<br>
        &nbsp;&nbsp;– <strong>獨立累加（對帳，推薦）</strong>：有填「逐單時間」或透過打卡器結算時，依各單起迄分鐘<strong>精算重疊工時</strong>；未填逐單時間時，則以「服務時間 × 夾單數」近似。<br>
        &nbsp;&nbsp;– <strong>經驗倍率表（參考）</strong>：1 單 1.00x、2 單 1.75x、3 單 2.50x（每多 1 單 +0.75x），僅供歷史或高重疊疊單粗估，不適用於現行途中短重疊夾單對帳。
      </p>
    </div>

    <div class="space-y-1.5">
      <div class="font-bold text-jade-200 bg-ink-0 p-2.5 rounded-lg border border-ink-200 text-xs">
        1.2 法定最低保障 ＝ 外送總工時 (小時) × 法定保障時薪費率
      </div>
      <p class="text-ink-700 text-[11px] pl-1">
        • <strong>保障時薪</strong>：當年最低工資時薪 × 1.25（2026 年 196 → NT$ 245，約 NT$ 4.08／分鐘）。頂部選「依日期自動」時，每筆訂單會依日期自動套用對應年度費率。
      </p>
    </div>

    <div class="space-y-1.5">
      <div class="font-bold text-jade-200 bg-ink-0 p-2.5 rounded-lg border border-ink-200 text-xs">
        1.3 基本差額補貼 ＝ 法定最低保障 － 實領行程費用總額（若大於 0 則全額補發）
      </div>
      <p class="text-ink-700 text-[11px] pl-1">
        • <strong>實領費用</strong>：雙週週期內實領之基本報酬（淨行程費 ＋ 基本加成）。<br>
        • <strong>排除項目</strong>：顧客小費與活動獎勵屬於免扣抵淨利，不計入實領費用抵扣。
      </p>
    </div>
  </section>

  <!-- 2. 跑單實質時薪產值模型 -->
  <section class="space-y-2.5 bg-ink-50 p-3.5 sm:p-4 rounded-xl border border-ink-200">
    <h3 class="text-xs sm:text-sm font-bold text-ink-950">2. 現行派單型態與保底時薪參考</h3>
    <div class="font-bold text-teal-300 bg-ink-0 p-2.5 rounded-lg border border-ink-200 text-xs">
      實質產值時薪 ＝（法定申報工時 ÷ 實際跑單耗時）× 法定保障時薪費率
    </div>
    <div class="overflow-x-auto">
      <table class="w-full text-left font-mono text-[11px]">
        <thead class="text-ink-700 border-b border-ink-200">
          <tr>
            <th class="py-1.5">派單型態</th>
            <th class="py-1.5">每小時申報工時</th>
            <th class="py-1.5">工時倍率</th>
            <th class="py-1.5">保底時薪 (@$245)</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-ink-200 text-ink-800">
          <tr>
            <td class="py-1.5 text-ink-700">單發常態（主力）</td>
            <td class="py-1.5">60 分鐘</td>
            <td class="py-1.5 text-mist-400">1.00x</td>
            <td class="py-1.5 text-jade-500">$245.00</td>
          </tr>
          <tr>
            <td class="py-1.5 text-ink-700">途中短重疊夾單（UE 現行）</td>
            <td class="py-1.5">65～85 分</td>
            <td class="py-1.5 text-mist-400">1.08～1.42x</td>
            <td class="py-1.5 text-jade-500">$265.42 ～ $347.08</td>
          </tr>
          <tr>
            <td class="py-1.5 text-ink-700">傳統雙疊（UE 已取消）</td>
            <td class="py-1.5">100～110 分</td>
            <td class="py-1.5 text-mist-400">1.67～1.83x</td>
            <td class="py-1.5 text-ink-600">$408.33 ～ $449.17</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p class="text-[10px] text-ink-600">※ 以上為滿載無空等之理論值；實際上線時薪須視接單空窗與回程空車比例而定。</p>
  </section>

</div>
`
  };
})(window);
