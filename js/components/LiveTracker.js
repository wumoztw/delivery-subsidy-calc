(function (root) {
  'use strict';
  const C = (root.DSCComponents = root.DSCComponents || {});
  C['live-tracker'] = {
    name: 'LiveTracker',
    setup() {
      const ctx = root.Vue.inject('dsc') || {};
      const activeOrders = ctx.activeOrders || root.Vue.ref([]);
      const completedOrders = ctx.completedOrders || root.Vue.ref([]);
      const nowTick = ctx.nowTick || root.Vue.ref(Date.now());
      const order25mAlert = ctx.order25mAlert || root.Vue.ref(null);
      const dismissOrder25mAlert = ctx.dismissOrder25mAlert || (() => {});
      const elapsedLabel = (startMs) => {
        const diff = Math.max(0, Math.floor((nowTick.value - startMs) / 60000));
        return diff + ' 分';
      };
      const showStrategy = root.Vue.ref(false);
      return Object.assign({}, ctx, { activeOrders, completedOrders, order25mAlert, dismissOrder25mAlert, elapsedLabel, showStrategy });
    },
    template: `
<section aria-label="即時接單打卡器" class="bg-ink-0/95 border border-ink-300 rounded-2xl p-3 sm:p-4 shadow-lg space-y-2.5">
  <div
    v-if="order25mAlert"
    role="alert"
    class="flex items-center justify-between gap-2 rounded-xl border-2 border-amber-400 bg-amber-500/20 px-3 py-2.5 text-xs shadow"
  >
    <div class="min-w-0 font-bold text-black">
      ⏰ 第一張單已達 25 分鐘！（{{ order25mAlert.startTime }} 接單）
    </div>
    <button
      @click="dismissOrder25mAlert"
      class="shrink-0 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-ink-950 font-bold text-xs transition shadow"
    >
      知道了
    </button>
  </div>
  <div class="flex items-center justify-between gap-2">
    <div class="flex items-center gap-2 min-w-0">
      <span class="text-base">🛵</span>
      <div class="min-w-0">
        <h2 class="text-xs sm:text-sm font-bold text-ink-950 truncate">即時接單／完成打卡器</h2>
        <p class="text-[11px] text-ink-600 truncate">
          <template v-if="activeOrders.length === 0 && completedOrders.length === 0">支援單張與多疊單，全部送達後自動結算</template>
          <template v-else-if="activeOrders.length > 0 && completedOrders.length > 0">進行中 {{ activeOrders.length }} 單 · 本批已完成 {{ completedOrders.length }} 單</template>
          <template v-else-if="activeOrders.length > 0">進行中 {{ activeOrders.length }} 單</template>
          <template v-else>本批已完成 {{ completedOrders.length }} 單</template>
        </p>
      </div>
    </div>
    <div class="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        @click="showStrategy = !showStrategy"
        :aria-expanded="showStrategy"
        class="px-2.5 py-2 rounded-xl border border-ink-300 bg-ink-50 hover:bg-ink-100 text-ink-800 font-semibold text-xs transition flex items-center gap-1"
      >
        <span>📖 跑法</span>
      </button>
      <button
        @click="trackerAcceptOrder"
        class="px-3.5 py-2 rounded-xl bg-jade-700 hover:bg-jade-500 active:bg-jade-500 text-ink-50 font-bold text-xs transition shadow flex items-center gap-1"
      >
        <span>＋ 接單</span>
      </button>
    </div>
  </div>

  <div
    v-if="showStrategy"
    class="rounded-xl border border-ink-200 bg-ink-50/90 px-3 py-2.5 text-[11px] sm:text-xs text-ink-800 space-y-1"
  >
    <div class="font-bold text-ink-950">📖 7 小時腳踏車不斷單跑法</div>
    <ul class="space-y-0.5 leading-relaxed">
      <li><span class="font-semibold text-ink-950">時段：</span><span class="font-mono">10:30–14:00</span> ＋ <span class="font-mono">17:00–20:30</span>（避開 14:30–16:30 離峰）</li>
      <li><span class="font-semibold text-ink-950">距離：</span>最佳 <span class="font-mono">0.8–1.8 km</span>（上限 <span class="font-mono">2.5 km</span> 內熱區），<span class="font-mono">&gt;2.5 km</span> 偏僻單跳過</li>
      <li><span class="font-semibold text-ink-950">配速：</span><span class="font-mono">15 km/h</span> 順順騎；55 元內不搶快、送達即往熱區移動</li>
      <li><span class="font-semibold text-ink-950">目標：</span>不斷單穩拿保底（<span class="font-mono">210–225 元/hr</span>），夾單／重疊單當紅利</li>
    </ul>
  </div>

  <div v-if="activeOrders.length > 0" class="space-y-1.5 pt-1 border-t border-ink-200">
    <div
      v-for="order in activeOrders"
      :key="order.id"
      class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-ink-50 border border-ink-200 rounded-xl px-3 py-2 text-xs"
    >
      <div class="flex items-center gap-2 font-mono whitespace-nowrap">
        <span class="px-1.5 py-0.5 rounded bg-jade-700/20 text-jade-500 font-bold">#{{ order.seq }}</span>
        <span class="text-ink-950 font-semibold">{{ order.startHHMM }} 接單</span>
        <span class="text-[11px] text-ink-600">已跑 {{ elapsedLabel(order.startMs) }}</span>
      </div>
      <div class="flex items-center justify-end gap-1.5 shrink-0">
        <button
          @click="trackerCompleteOrder(order.id)"
          class="px-2.5 py-1 rounded-lg bg-jade-700 hover:bg-jade-500 text-ink-50 font-bold text-[11px] transition"
        >
          完成
        </button>
        <button
          @click="trackerCancelOrder(order.id)"
          class="px-2.5 py-1 rounded-lg bg-ink-200 hover:bg-crimson-500/20 hover:text-crimson-500 text-ink-700 text-[11px] border border-ink-300 transition"
        >
          取消／轉單
        </button>
      </div>
    </div>
  </div>

  <div v-if="completedOrders.length >= 1" class="pt-2 border-t border-ink-200 space-y-2">
    <p class="text-xs font-semibold text-ink-900">已完成 {{ completedOrders.length }} 張訂單{{ completedOrders.length >= 2 ? '，請選擇結算方式：' : '：' }}</p>
    <div v-if="completedOrders.length === 1" class="flex flex-wrap gap-2">
      <button
        @click="settleAsStacked"
        class="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-jade-700 hover:bg-jade-500 text-ink-50 font-bold text-xs transition shadow"
      >
        結算已完成 (1 單)
      </button>
    </div>
    <div v-else class="flex flex-wrap gap-2">
      <button
        @click="settleAsStacked"
        class="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-jade-700 hover:bg-jade-500 text-ink-50 font-bold text-xs transition shadow"
      >
        合併為夾單 ({{ completedOrders.length }} 單)
      </button>
      <button
        @click="settleAsIndependent"
        class="flex-1 min-w-[140px] px-3 py-2 rounded-xl bg-ink-200 hover:bg-ink-300 text-ink-950 font-bold text-xs border border-ink-300 transition"
      >
        拆成獨立單 ({{ completedOrders.length }} 筆)
      </button>
    </div>
  </div>
</section>
`
  };
})(window);
