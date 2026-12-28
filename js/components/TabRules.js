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

  <!-- 2027/01/01 基本報酬保障依法調整（官方公告整理） -->
  <section class="space-y-2 bg-jade-0/50 p-3.5 sm:p-4 rounded-xl border border-jade-500/30">
    <h3 class="text-xs sm:text-sm font-bold text-jade-700">📣 2027/01/01 起基本報酬保障依法調整（Uber Eats 官方公告）</h3>
    <div class="text-[11px] text-ink-800 space-y-1.5 leading-relaxed">
      <p>
        勞動部公告自 <strong>2027 年 1 月 1 日 00:00</strong> 起，最低工資時薪由 NT$196 調升至 <strong>NT$205</strong>：
      </p>
      <ul class="list-disc list-inside space-y-0.5 pl-1">
        <li><strong>每趟基本報酬下限</strong>：由 NT$45 調升至 <strong>NT$48</strong>（疊單逐趟獨立適用，如兩趟疊單合計不低於 <strong>NT$96</strong>）。</li>
        <li><strong>法定時薪保障（× 1.25）</strong>：由 NT$245／時調升至 <strong>NT$256.25／時</strong>。</li>
        <li><strong>新舊制判定</strong>：以<strong>「接受派單時間」</strong>為準；2026/12/31 23:59 前接單仍適用舊制（即使 1/1 00:00 後才完成）。</li>
        <li><strong>跨年雙週期（2026/12/21–2027/01/04）</strong>：系統依每趟接單時間分別套用舊制或新制，逐趟列於差額明細。</li>
        <li><strong>官方試算對照（實際 18 分鐘、基本費 NT$50）</strong>：舊制 <code class="font-mono">18÷60×245 = NT$73.5</code>（補 <strong>NT$23.5</strong>）；新制 <code class="font-mono">18÷60×256.25 ≈ NT$76.9</code>（補 <strong>NT$26.9</strong>）。</li>
        <li><strong>例外提醒</strong>：<strong>優物流、優快送</strong>原則上<strong>不適用外送專法</strong>。若於新增行程時勾選「優物流／優快送」，系統會自動排除於專法工時與差額計算之外。</li>
      </ul>
    </div>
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

  <!-- ── 以下合併自原「保底跑法」分頁 ── -->
  <div class="pt-4 border-t border-ink-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
    <div>
      <h2 class="text-base sm:text-lg font-bold text-jade-500 flex items-center gap-2">
        <span>🎯</span> 保底跑法實戰指南
      </h2>
      <p class="text-[11px] text-ink-700 mt-0.5">不依賴小費，核心在於拉高載單率、吃下途中夾單、專攻免扣抵趟次獎勵。</p>
    </div>
    <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-jade-500/10 border border-jade-500/30 text-jade-600 font-semibold text-[11px] self-start sm:self-auto whitespace-nowrap">
      零小費目標：210–300 元/時
    </div>
  </div>

  <!-- 核心時薪公式（零小費基準） -->
  <div class="bg-ink-50 px-3.5 py-2.5 rounded-xl border border-ink-200 text-[11px] sm:text-xs font-mono text-ink-900">
    <span class="font-sans font-bold text-jade-600 mr-1">零小費公式</span>
    實質時薪 ＝ 載單率 × 工時重疊倍率 × \$245 ＋ 每小時趟次獎勵（免扣抵）
  </div>

  <!-- 3. 時段與新流量熱區 -->
  <section class="space-y-2.5 bg-ink-50 p-3.5 sm:p-4 rounded-xl border border-ink-200">
    <h3 class="text-xs sm:text-sm font-bold text-ink-950 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500/15 text-jade-600 inline-flex items-center justify-center text-[11px] font-bold">3</span>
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
        <p class="text-[11px] text-ink-700">非餐期可往 <strong>24 小時「優市」</strong>（撿貨出餐節奏穩、離峰不斷單）或節慶花店／商場靠攏；專法下不必再硬撐 12 小時。</p>
      </div>
    </div>
  </section>

  <!-- 4. 接單原則：拚載單率＋必吃途中夾單 -->
  <section class="space-y-2.5 bg-ink-50 p-3.5 sm:p-4 rounded-xl border border-ink-200">
    <h3 class="text-xs sm:text-sm font-bold text-ink-950 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500/15 text-jade-600 inline-flex items-center justify-center text-[11px] font-bold">4</span>
      接單原則：拚載單率（85%+）、必吃途中夾單
    </h3>
    <p class="text-[11px] text-ink-700">取消傳統疊單後，平台平均每單耗時增約 30%、里程增 20% 以上；挑單標準從「等大疊單」改為「終點不離開熱區」。</p>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      <div class="bg-ink-0 p-3 rounded-lg border border-jade-500/40 space-y-1">
        <div class="text-[11px] font-bold text-jade-600">熱區短單（穩載單率）</div>
        <div class="text-sm font-mono font-bold text-ink-950">約 10–15 分鐘</div>
        <p class="text-[11px] text-ink-700">終點仍在商圈內、1～2 分鐘內續單，載單率撐上 88%（有單 53 分），單發即可穩拿 \$216/時打底。</p>
      </div>
      <div class="bg-ink-0 p-3 rounded-lg border border-blue-500/30 space-y-1">
        <div class="text-[11px] font-bold text-blue-600">途中順路夾單（必接）</div>
        <div class="text-sm font-mono font-bold text-ink-950">每重疊 10 分 +\$41</div>
        <p class="text-[11px] text-ink-700">每小時累積 11～12 分鐘重疊（物理倍率 ~1.22x）即可推上 \$260+/時；跳出順路夾單立刻按上方打卡器「＋ 接單」。</p>
      </div>
      <div class="bg-ink-0 p-3 rounded-lg border border-rose-500/30 space-y-1">
        <div class="text-[11px] font-bold text-rose-600">建議跳過</div>
        <div class="text-sm font-mono font-bold text-ink-950">偏僻單向遠單</div>
        <p class="text-[11px] text-ink-700">回程空車不計入保底工時；且外帶自取分食冷門小店，送達非熱區須立即回補商圈。</p>
      </div>
    </div>
  </section>

  <!-- 5. 看懂結算與風控：雙週抵扣、純加薪與紅線 -->
  <section class="space-y-2.5 bg-ink-50 p-3.5 sm:p-4 rounded-xl border border-ink-200">
    <h3 class="text-xs sm:text-sm font-bold text-ink-950 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500/15 text-jade-600 inline-flex items-center justify-center text-[11px] font-bold">5</span>
      結算數學與風控：零小費衝上時薪 300 的關鍵
    </h3>
    <ul class="space-y-2 text-[11px] sm:text-xs text-ink-800">
      <li class="bg-ink-0 p-2.5 rounded-lg border border-ink-200 flex items-start gap-2">
        <span class="text-jade-500 font-bold">•</span>
        <span><strong>看懂「每單起跳 \$45」與雙週合併抵扣</strong>：若整期處於領補貼狀態，單筆超標車資會與其他低車資單互抵，最終仍按總工時算 <strong class="font-mono text-ink-950">4.08 元/分</strong>——不用焦慮單筆低價單，重點是全程不斷單。</span>
      </li>
      <li class="bg-ink-0 p-2.5 rounded-lg border border-ink-200 flex items-start gap-2">
        <span class="text-jade-500 font-bold">•</span>
        <span><strong>趟次活動獎勵 ＝ 零小費下衝破 \$300 的臨門一腳</strong>：基本車資與加成會先跟保底對沖，只有趟次活動獎勵 100% 免扣抵；鎖定有開趟次獎的尖峰（+\$35～45/時），搭配 88% 載單率與 ~1.22x 夾單重疊即可穩定站上 \$300/時。</span>
      </li>
      <li class="bg-ink-0 p-2.5 rounded-lg border border-ink-200 flex items-start gap-2">
        <span class="text-crimson-500 font-bold">•</span>
        <span><strong>絕不刻意拖單（避開平台風控紅線）</strong>：平台已監測店家與顧客端停留時間，送達後故意多等恐觸發警告、降權或停權；尖峰拖 5 分鐘只是延後接下一單、幾乎沒多賺，正常交餐立刻接下一單才安全划算。</span>
      </li>
    </ul>
  </section>

  <!-- 6. 心態定位 -->
  <section class="space-y-2 bg-jade-500/10 p-3.5 sm:p-4 rounded-xl border border-jade-500/30">
    <h3 class="text-xs sm:text-sm font-bold text-jade-700 flex items-center gap-1.5">
      <span class="w-5 h-5 rounded-md bg-jade-500 text-white inline-flex items-center justify-center text-[11px] font-bold">6</span>
      心態定位：高載單率打底 ＋ 途中夾單 ＋ 趟次獎勵
    </h3>
    <p class="text-xs text-ink-900 leading-relaxed">
      不把小費當常態、也不再空等已取消的大疊單。<strong>高載單率（88%）＝ 保底打底（\$216）</strong>；<strong>途中夾單重疊 ＝ 推上 \$260+</strong>；<strong>有開趟次獎才全力衝刺 ＝ 穩破 \$300</strong>。沒獎勵的平日尖峰，若同時持有 foodpanda（未全面取消疊單）帳號，亦可視疊單密度彈性切換補倍率。
    </p>
  </section>

</div>
`
  };
})(window);
