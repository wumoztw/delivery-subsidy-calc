/* 自動由 index.html 拆出：ManualModal。共用狀態由 app.js 以 provide('dsc') 提供。 */
(function (root) {
  'use strict';
  const C = (root.DSCComponents = root.DSCComponents || {});
  C['manual-modal'] = {
    name: 'ManualModal',
    setup() {
      const ctx = root.Vue.inject('dsc') || {};
      const acceptOrder = ctx.acceptOrder || ctx.trackerAcceptOrder || (() => {});
      const activeOrders = ctx.activeOrders || root.Vue.ref([]);
      const lastSettledOrders = ctx.lastSettledOrders || root.Vue.ref([]);
      const undoSettledOrders = ctx.undoSettledOrders || (() => {});
      return Object.assign({}, ctx, { acceptOrder, activeOrders, lastSettledOrders, undoSettledOrders });
    },
    template: `
<!-- 彈窗 2：手動新增單筆彈窗 -->
<div v-if="showManualModal" v-cloak class="fixed inset-0 z-50 flex items-center justify-center p-3 bg-ink-0/50 backdrop-blur-sm">
  <div class="bg-ink-0 border border-ink-300 rounded-2xl w-full max-w-lg p-5 space-y-4 shadow-2xl overflow-y-auto max-h-[90vh]">
    <div class="flex items-center justify-between gap-2 border-b border-ink-200 pb-3">
      <div class="flex items-center gap-2 min-w-0">
        <span class="text-xl shrink-0">✏️</span>
        <h3 class="text-sm sm:text-base font-bold text-ink-950 truncate">手動新增單筆行程</h3>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <button type="button" @click="acceptOrder()" class="px-2.5 py-1.5 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/40 text-black font-bold text-xs transition flex items-center gap-1.5 whitespace-nowrap">
          <span>＋ 先接新單</span>
          <span v-if="activeOrders.length > 0" class="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-black text-[10px] font-mono">進行中 {{ activeOrders.length }} 單</span>
        </button>
        <button @click="showManualModal = false" class="text-ink-700 hover:text-ink-900 text-lg px-1">✕</button>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-3 text-xs">
      <div>
        <label class="text-[11px] text-ink-700 block mb-1">服務時間 (分鐘) *</label>
        <input type="number" step="0.01" inputmode="decimal" v-model.number="newTrip.duration" placeholder="例: 19.63" class="w-full bg-ink-50 border border-ink-300 p-2 rounded-xl text-ink-950 font-mono focus:border-jade-500 focus:outline-none">
      </div>
      <div>
        <label class="text-[11px] text-ink-700 block mb-1">基本行程費用 (NT$)</label>
        <input type="number" inputmode="numeric" v-model.number="newTrip.baseFare" @input="syncNewTripBasePay" placeholder="例: 93" class="w-full bg-ink-50 border border-ink-300 p-2 rounded-xl text-ink-950 font-mono focus:border-jade-500 focus:outline-none">
      </div>
      <div>
        <label class="text-[11px] text-ink-700 block mb-1">基本報酬加成 (NT$)</label>
        <input type="number" inputmode="numeric" v-model.number="newTrip.boostFare" @input="syncNewTripBasePay" placeholder="例: 20" class="w-full bg-ink-50 border border-ink-300 p-2 rounded-xl text-ink-950 font-mono focus:border-jade-500 focus:outline-none">
      </div>
      <div>
        <label class="text-[11px] text-ink-700 block mb-1">行程費用合計 (NT$) *</label>
        <input type="number" inputmode="numeric" v-model.number="newTrip.basePay" placeholder="例: 113" class="w-full bg-ink-50 border border-ink-300 p-2 rounded-xl text-jade-200 font-bold font-mono focus:border-jade-500 focus:outline-none">
      </div>
      <div>
        <label class="text-[11px] text-ink-700 block mb-1">派單型態 (夾單數)</label>
        <select v-model.number="newTrip.stacks" class="w-full bg-ink-50 border border-ink-300 p-2 rounded-xl text-ink-950 font-mono focus:border-jade-500 focus:outline-none">
          <option :value="1">1 單 (單發常態)</option>
          <option :value="2">2 單 (途中夾單 / 雙單)</option>
          <option :value="3">3 單 (三單夾單)</option>
          <option :value="4">4 單 (四單夾單)</option>
          <option :value="5">5 單 (五單夾單)</option>
          <option :value="6">6 單 (六單夾單)</option>
          <option :value="7">7 單 (七單夾單)</option>
          <option :value="8">8 單 (八單夾單)</option>
          <option :value="9">9 單 (九單夾單)</option>
          <option :value="10">10 單 (十單夾單)</option>
        </select>
      </div>
      <div>
        <label class="text-[11px] text-ink-700 block mb-1">顧客小費 (NT$)</label>
        <input type="number" inputmode="numeric" v-model.number="newTrip.tips" placeholder="無則留空" class="w-full bg-ink-50 border border-ink-300 p-2 rounded-xl text-ink-950 font-mono focus:border-jade-500 focus:outline-none">
      </div>
      <div class="col-span-2 space-y-1">
        <label class="text-[11px] text-ink-700 block mb-1">逐單時間（選填）</label>
        <input type="text" v-model.lazy="newTrip.orderTimes" @change="syncStacksFromOrderTimes(newTrip)" placeholder="14:05-14:32, 14:10-14:40" class="w-full bg-ink-50 border border-ink-300 p-2 rounded-xl text-ink-950 font-mono focus:border-jade-500 focus:outline-none">
        <p class="text-[10px] text-ink-600">每張單從接單到送達的起迄，逗號分隔。填了之後「獨立累加」模式會逐單精算，不再用「整趟 × 疊數」近似；沒填服務時間時以區間聯集當實際耗時。
          <span v-if="orderTimesInfo(newTrip).state === 'ok'" class="text-jade-500">✓ {{ orderTimesInfo(newTrip).count }} 單，合計 {{ orderTimesInfo(newTrip).sum }} 分，實際 {{ orderTimesInfo(newTrip).union }} 分</span>
          <span v-else-if="orderTimesInfo(newTrip).state === 'invalid'" class="text-crimson-500">格式不符</span>
        </p>
      </div>
      <div class="col-span-2">
        <label class="text-[11px] text-ink-700 block mb-1">日期時間（決定歸入哪一期、套用哪年費率）</label>
        <input type="datetime-local" v-model="newTrip.date" class="w-full bg-ink-50 border border-ink-300 p-2 rounded-xl text-ink-950 font-mono focus:border-jade-500 focus:outline-none">
      </div>
      <div class="col-span-2">
        <label class="flex items-start gap-2 p-2.5 rounded-xl bg-ochre-0/40 border border-ochre-200/70 cursor-pointer select-none">
          <input type="checkbox" v-model="newTrip.isLogistics" class="mt-0.5 rounded border-ink-300 text-jade-700 focus:ring-jade-500">
          <span class="text-[11px] leading-snug text-ink-800">
            <strong class="text-ink-950">優物流／優快送行程</strong>
            <span class="block text-[10px] text-ink-600 mt-0.5">開啟後，此單原則上不適用外送專法，不計入法定工時、保底金額與差額補貼抵扣。</span>
          </span>
        </label>
      </div>
    </div>

    <div class="flex gap-2 pt-2 flex-wrap">
      <button @click="addTripFromModal" class="flex-1 py-2.5 rounded-xl bg-jade-700 active:bg-jade-500 hover:bg-jade-500 text-ink-50 font-bold text-xs transition shadow">
        加入訂單清單
      </button>
      <button
        v-if="lastSettledOrders.length > 0"
        type="button"
        @click="undoSettledOrders"
        class="px-3.5 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 font-bold text-xs border border-amber-400/50 transition"
      >
        ↩ 復原完成
      </button>
      <button @click="showManualModal = false" class="px-4 py-2.5 rounded-xl bg-ink-200 hover:bg-ink-300 text-ink-800 text-xs border border-ink-300 transition">
        取消
      </button>
    </div>
  </div>
</div>
`
  };
})(window);
