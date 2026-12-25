/* 時段收益分析（尖峰 vs. 離峰）：依訂單時間自動歸入早餐／午餐／下午茶／晚餐／宵夜。 */
(function (root) {
  'use strict';
  const C = (root.DSCComponents = root.DSCComponents || {});

  const SLOTS = [
    { key: 'breakfast', label: '早餐', range: '06:00–10:59', icon: '🌅', bar: 'bg-amber-400' },
    { key: 'lunch', label: '午餐', range: '11:00–13:59', icon: '☀️', bar: 'bg-jade-500' },
    { key: 'afternoon', label: '下午茶', range: '14:00–16:59', icon: '🍵', bar: 'bg-teal-400' },
    { key: 'dinner', label: '晚餐', range: '17:00–20:59', icon: '🌆', bar: 'bg-blue-500' },
    { key: 'latenight', label: '宵夜', range: '21:00–05:59', icon: '🌙', bar: 'bg-ink-600' }
  ];

  function extractHour(trip) {
    if (trip && typeof trip.date === 'string') {
      const m = trip.date.match(/[T\s](\d{1,2}):\d{2}/);
      if (m) return Number(m[1]);
    }
    if (trip && typeof trip.orderTimes === 'string') {
      const m = trip.orderTimes.match(/(\d{1,2}):\d{2}/);
      if (m) return Number(m[1]);
    }
    return null;
  }

  function slotKeyForHour(h) {
    if (h >= 6 && h <= 10) return 'breakfast';
    if (h >= 11 && h <= 13) return 'lunch';
    if (h >= 14 && h <= 16) return 'afternoon';
    if (h >= 17 && h <= 20) return 'dinner';
    return 'latenight';
  }

  C['time-slot-analysis'] = {
    name: 'TimeSlotAnalysis',
    setup() {
      const { computed, inject, ref } = root.Vue;
      const dsc = inject('dsc') || {};
      const activeTab = dsc.activeTab || ref('dashboard');
      const visibleTrips = dsc.visibleTrips || dsc.trips || ref([]);

      const analysis = computed(() => {
        const buckets = Object.create(null);
        SLOTS.forEach((s) => {
          buckets[s.key] = { key: s.key, label: s.label, range: s.range, icon: s.icon, bar: s.bar, count: 0, income: 0, mins: 0 };
        });

        let totalIncome = 0;
        let trackedCount = 0;
        const list = Array.isArray(visibleTrips.value) ? visibleTrips.value : [];
        for (let i = 0; i < list.length; i++) {
          const t = list[i];
          const h = extractHour(t);
          if (h === null || Number.isNaN(h) || h < 0 || h > 23) continue;
          const b = buckets[slotKeyForHour(h)];
          const inc = (Number(t.basePay) || 0) + (Number(t.tips) || 0) + (Number(t.incentives) || 0);
          b.count += 1;
          b.income += inc;
          b.mins += Number(t.duration) || 0;
          totalIncome += inc;
          trackedCount += 1;
        }

        let bestKey = null;
        let bestHourly = -1;
        const rows = SLOTS.map((s) => {
          const b = buckets[s.key];
          const hourly = b.mins > 0 ? Math.round((b.income / (b.mins / 60)) * 10) / 10 : 0;
          const share = totalIncome > 0 ? Math.round((b.income / totalIncome) * 100) : 0;
          if (b.count > 0 && b.mins > 0 && hourly > bestHourly) {
            bestHourly = hourly;
            bestKey = s.key;
          }
          return {
            key: s.key,
            label: s.label,
            range: s.range,
            icon: s.icon,
            bar: s.bar,
            count: b.count,
            income: Math.round(b.income),
            mins: Math.round(b.mins),
            hourly: hourly,
            share: share
          };
        });

        return { rows, totalIncome: Math.round(totalIncome), trackedCount, bestKey };
      });

      return { activeTab, analysis };
    },
    template: `
<section v-show="activeTab === 'dashboard' && analysis.trackedCount > 0" aria-label="時段收益分析"
  class="bg-white/80 p-4 sm:p-5 rounded-2xl ring-1 ring-ink-200/60 shadow-sm space-y-3">
  <div class="flex items-center justify-between gap-2">
    <div class="flex items-center gap-2 min-w-0">
      <span class="text-base">⏰</span>
      <h3 class="text-sm font-bold text-ink-900 truncate">時段收益分析</h3>
    </div>
    <span class="text-[10px] px-2 py-0.5 rounded bg-ink-200 text-ink-700 font-mono shrink-0">共 {{ analysis.trackedCount }} 趟</span>
  </div>

  <div class="space-y-2.5">
    <div v-for="r in analysis.rows" :key="r.key" class="space-y-1" :class="r.count === 0 ? 'opacity-50' : ''">
      <div class="flex items-center justify-between gap-2 text-xs">
        <div class="flex items-center gap-1.5 min-w-0">
          <span>{{ r.icon }}</span>
          <span class="font-bold text-ink-900">{{ r.label }}</span>
          <span class="text-[10px] text-ink-500 font-mono hidden sm:inline">{{ r.range }}</span>
          <span v-if="r.key === analysis.bestKey"
            class="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-800 border border-amber-400/40 font-bold shrink-0">
            🏆 最賺
          </span>
        </div>
        <div class="flex items-center gap-2 font-mono text-[11px] shrink-0">
          <span v-if="r.count > 0" class="text-ink-950 font-bold">NT$ {{ r.hourly.toFixed(1) }}/h</span>
          <span v-else class="text-ink-400">—</span>
          <span class="text-ink-600 w-16 text-right">NT$ {{ r.income }}</span>
          <span class="text-ink-500 w-9 text-right">{{ r.share }}%</span>
        </div>
      </div>
      <div class="w-full h-2 rounded-full bg-ink-100 overflow-hidden">
        <div class="h-full rounded-full transition-all duration-300" :class="r.bar" :style="{ width: r.share + '%' }"></div>
      </div>
    </div>
  </div>
</section>
`
  };
})(window);
