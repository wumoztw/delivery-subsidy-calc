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
      const trips = ctx.trips || root.Vue.ref([]);
      const rate = ctx.rate || root.Vue.ref(null);
      const legalRate = ctx.legalRate || root.Vue.ref(245);
      const elapsedLabel = (startMs) => {
        const diff = Math.max(0, Math.floor((nowTick.value - startMs) / 60000));
        return diff + ' 分';
      };
      const SHIFT_END_KEY = 'dsc_shift_end_v1';
      const getTodayStr = (ms) => {
        const d = new Date(ms);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      };
      const readShiftEnd = () => {
        try {
          const raw = root.localStorage && root.localStorage.getItem(SHIFT_END_KEY);
          if (!raw) return null;
          const parsed = JSON.parse(raw);
          if (parsed && parsed.date === getTodayStr(Date.now()) && parsed.time) {
            return parsed;
          }
          return null;
        } catch (e) {
          return null;
        }
      };
      const shiftEnd = root.Vue.ref(readShiftEnd());
      const clockOut = () => {
        const now = Date.now();
        const d = new Date(now);
        const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        const payload = { date: getTodayStr(now), time };
        shiftEnd.value = payload;
        try {
          if (root.localStorage) root.localStorage.setItem(SHIFT_END_KEY, JSON.stringify(payload));
        } catch (e) {}
      };
      const resumeShift = () => {
        shiftEnd.value = null;
        try {
          if (root.localStorage) root.localStorage.removeItem(SHIFT_END_KEY);
        } catch (e) {}
      };
      const handleAcceptOrder = () => {
        if (shiftEnd.value) resumeShift();
        if (typeof ctx.trackerAcceptOrder === 'function') ctx.trackerAcceptOrder();
      };
      const isClockedOutToday = root.Vue.computed(() => {
        const se = shiftEnd.value;
        return !!(se && se.date === getTodayStr(nowTick.value));
      });
      const todayProgress = root.Vue.computed(() => {
        const now = nowTick.value;
        const todayStr = getTodayStr(now);
        const list = Array.isArray(trips.value) ? trips.value : [];
        let savedTodayMins = 0;
        let savedTodayOrders = 0;
        for (const t of list) {
          if (t && t.date === todayStr) {
            savedTodayMins += Number(t.duration ?? t.serviceMins ?? t.statutoryMins ?? 0) || 0;
            savedTodayOrders += Number(t.stacks || 1) || 1;
          }
        }
        const activeList = Array.isArray(activeOrders.value) ? activeOrders.value : [];
        let activeMins = 0;
        for (const o of activeList) {
          if (o && typeof o.startMs === 'number') {
            activeMins += Math.max(0, Math.floor((now - o.startMs) / 60000));
          }
        }
        const completedList = Array.isArray(completedOrders.value) ? completedOrders.value : [];
        let completedMins = 0;
        for (const o of completedList) {
          if (o) {
            if (typeof o.duration === 'number') completedMins += o.duration;
            else if (typeof o.endMs === 'number' && typeof o.startMs === 'number') {
              completedMins += Math.max(0, Math.floor((o.endMs - o.startMs) / 60000));
            }
          }
        }
        const totalTodayMins = savedTodayMins + activeMins + completedMins;
        const totalTodayOrders = savedTodayOrders + activeList.length + completedList.length;
        const hours = Math.floor(totalTodayMins / 60);
        const mins = totalTodayMins % 60;
        const effectiveRate = Number((rate && rate.value) || (legalRate && legalRate.value) || 245) || 245;
        const estGuarantee = Math.round(totalTodayMins * (effectiveRate / 60));
        return { totalTodayMins, totalTodayOrders, estGuarantee, hours, mins };
      });
      return Object.assign({}, ctx, { activeOrders, completedOrders, order25mAlert, dismissOrder25mAlert, elapsedLabel, todayProgress, shiftEnd, isClockedOutToday, clockOut, resumeShift, handleAcceptOrder });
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
        @click="handleAcceptOrder"
        class="px-3.5 py-2 rounded-xl bg-jade-700 hover:bg-jade-500 active:bg-jade-500 text-ink-50 font-bold text-xs transition shadow flex items-center gap-1"
      >
        <span>＋ 接單</span>
      </button>
    </div>
  </div>

  <div class="rounded-xl border border-ink-200 bg-ink-50/90 px-3 py-2 text-[11px] sm:text-xs text-ink-800 space-y-1.5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="font-bold text-ink-950">今日不斷單累積</span>
        <button
          v-if="!isClockedOutToday"
          @click="clockOut"
          class="px-2 py-0.5 rounded-md bg-ink-200 hover:bg-ink-300 text-ink-800 font-semibold text-[10px] border border-ink-300 transition"
        >
          下班
        </button>
      </div>
      <span class="font-mono text-ink-700">今日累積 {{ todayProgress.hours }} 小時 {{ todayProgress.mins }} 分（{{ todayProgress.totalTodayMins }} 分鐘）</span>
    </div>
    <div
      v-if="isClockedOutToday"
      class="flex items-center justify-between gap-2 rounded-lg bg-jade-700/10 border border-jade-700/25 px-2.5 py-1.5 text-[11px] text-jade-800"
    >
      <span class="font-semibold">✅ 今日已下班（{{ shiftEnd.time }}）</span>
      <button
        @click="resumeShift"
        class="px-2 py-0.5 rounded bg-ink-0 hover:bg-ink-100 text-ink-800 font-semibold text-[10px] border border-ink-300 transition shrink-0"
      >
        繼續跑單
      </button>
    </div>
    <div class="flex items-center justify-between text-[11px] text-ink-600 font-mono">
      <span>今日 {{ todayProgress.totalTodayOrders }} 單</span>
      <span>預估保底 \${{ todayProgress.estGuarantee }}</span>
    </div>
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
