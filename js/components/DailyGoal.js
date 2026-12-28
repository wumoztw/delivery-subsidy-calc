/* 日收入目標進度條（含自訂目標、預估剩餘工時、連勝紀錄、本週達標天數）。 */
(function (root) {
  'use strict';
  const C = (root.DSCComponents = root.DSCComponents || {});
  const GOAL_KEY = 'dsc_daily_goal';
  const PRESETS = [1500, 2000, 2500, 3000];

  function pad2(n) {
    return String(n).padStart(2, '0');
  }
  function dateKey(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function parseDayKey(str) {
    if (!str || typeof str !== 'string') return '';
    const m = str.match(/^(\d{4}-\d{2}-\d{2})/);
    return m ? m[1] : '';
  }
  function shiftDate(d, days) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() + days);
    return x;
  }

  C['daily-goal'] = {
    name: 'DailyGoal',
    setup() {
      const { ref, computed, watch, inject } = root.Vue;
      const dsc = inject('dsc') || {};
      const trips = dsc.trips || ref([]);
      const statutoryMode = dsc.statutoryMode || ref('independent');
      const effectiveRate = dsc.effectiveRate || ref(245);

      let initial = 2000;
      try {
        const saved = Number(localStorage.getItem(GOAL_KEY));
        if (saved > 0) initial = Math.round(saved);
      } catch (e) {}

      const goal = ref(initial);
      const editing = ref(false);
      watch(goal, (v) => {
        const n = Number(v);
        if (n > 0) {
          try { localStorage.setItem(GOAL_KEY, String(Math.round(n))); } catch (e) {}
        }
      });

      const setPreset = (amt) => {
        goal.value = amt;
        editing.value = false;
      };

      const stats = computed(() => {
        const target = Math.max(1, Number(goal.value) || 2000);
        const rate = Number(effectiveRate.value) || 245;
        const calc = root.DeliveryCalc;
        const opts = { statutoryMode: statutoryMode.value || 'independent', rate };
        const dayTotals = Object.create(null);
        const dayLegal = Object.create(null);
        const dayBasePay = Object.create(null);
        const dayLogistics = Object.create(null);
        const dayLogisticsCount = Object.create(null);
        const dayStatMins = Object.create(null);
        const dayCount = Object.create(null);
        const allDays = Object.create(null);

        const list = Array.isArray(trips.value) ? trips.value : [];
        for (let i = 0; i < list.length; i++) {
          const t = list[i];
          const k = parseDayKey(t && t.date);
          if (!k) continue;
          allDays[k] = true;
          if (t && t.isLogistics) {
            const logPay = Number(t.basePay) || 0;
            dayLogistics[k] = (dayLogistics[k] || 0) + logPay;
            dayLogisticsCount[k] = (dayLogisticsCount[k] || 0) + 1;
            dayCount[k] = (dayCount[k] || 0) + 1;
            continue;
          }
          let sMins = Number(t.duration) || 0;
          let timeIncome = (sMins / 60) * rate;
          let basePay = Number(t.basePay) || 0;
          if (calc && typeof calc.calcTrip === 'function') {
            const c = calc.calcTrip(t, opts);
            sMins = Number(c.statMins) || 0;
            timeIncome = Number(c.legal) || 0;
            basePay = Number(c.basePay) || 0;
          }
          dayStatMins[k] = (dayStatMins[k] || 0) + sMins;
          dayLegal[k] = (dayLegal[k] || 0) + timeIncome;
          dayBasePay[k] = (dayBasePay[k] || 0) + basePay;
          dayCount[k] = (dayCount[k] || 0) + 1;
        }

        const keys = Object.keys(allDays);
        for (let i = 0; i < keys.length; i++) {
          const k = keys[i];
          const legalPart = Math.max(dayLegal[k] || 0, dayBasePay[k] || 0);
          dayTotals[k] = legalPart + (dayLogistics[k] || 0);
        }

        const now = new Date();
        const todayStr = dateKey(now);
        const todayLegalRaw = Math.round(dayLegal[todayStr] || 0);
        const todayBasePay = Math.round(dayBasePay[todayStr] || 0);
        const todayLegal = Math.max(todayLegalRaw, todayBasePay);
        const todayUsedBasePay = todayBasePay > todayLegalRaw;
        const todayLogistics = Math.round(dayLogistics[todayStr] || 0);
        const todayLogisticsCount = dayLogisticsCount[todayStr] || 0;
        const todayIncome = Math.round(dayTotals[todayStr] || 0);
        const todayStatMins = Math.round(dayStatMins[todayStr] || 0);
        const todayHours = (todayStatMins / 60).toFixed(2);
        const todayCount = dayCount[todayStr] || 0;
        const pctRaw = Math.round((todayIncome / target) * 100);
        const barPct = Math.min(100, Math.max(0, pctRaw));
        const reached = todayIncome >= target;
        const remaining = Math.max(0, target - todayIncome);
        const overflow = Math.max(0, todayIncome - target);

        const estHours = remaining > 0 && rate > 0 ? remaining / rate : 0;

        // 連勝紀錄：若今天已達標就從今天往回算；尚未達標則從昨天往回算（避免早上剛開工斷掉）
        let streak = 0;
        let cursor = reached ? now : shiftDate(now, -1);
        for (let i = 0; i < 365; i++) {
          if ((dayTotals[dateKey(cursor)] || 0) >= target) {
            streak += 1;
            cursor = shiftDate(cursor, -1);
          } else {
            break;
          }
        }

        // 本週（週一至週日）達標天數
        const dow = now.getDay(); // 0=Sun..6=Sat
        const offsetToMon = dow === 0 ? -6 : 1 - dow;
        const monday = shiftDate(now, offsetToMon);
        let weekHit = 0;
        for (let i = 0; i < 7; i++) {
          if ((dayTotals[dateKey(shiftDate(monday, i))] || 0) >= target) {
            weekHit += 1;
          }
        }

        return {
          target,
          todayIncome,
          todayLegal,
          todayUsedBasePay,
          todayLogistics,
          todayLogisticsCount,
          todayStatMins,
          todayHours,
          todayCount,
          pctRaw,
          barPct,
          reached,
          remaining,
          overflow,
          estHours: estHours.toFixed(1),
          hourlyBasis: Math.round(rate),
          streak,
          weekHit
        };
      });

      return { goal, editing, presets: PRESETS, setPreset, stats };
    },
    template: `
<section aria-label="日收入目標進度條" class="bg-white/90 border border-ink-200 rounded-2xl p-3 sm:p-4 shadow-sm space-y-2.5">
  <div class="flex items-center justify-between gap-2 flex-wrap">
    <div class="flex items-center gap-2 min-w-0">
      <span class="text-base">{{ stats.reached ? '🎉' : '🎯' }}</span>
      <h2 class="text-xs sm:text-sm font-bold text-ink-950 truncate">今日收入目標</h2>
      <span class="text-[11px] font-mono px-1.5 py-0.5 rounded-full border shrink-0"
        :class="stats.reached ? 'bg-amber-500/15 text-amber-800 border-amber-400/50 font-bold' : 'bg-jade-0 text-jade-700 border-jade-500/30 font-semibold'">
        {{ stats.pctRaw }}%
      </span>
    </div>
    <button type="button" @click="editing = !editing"
      class="text-[11px] px-2.5 py-1 rounded-lg bg-ink-100 hover:bg-ink-200 text-ink-800 border border-ink-200 font-medium transition shrink-0">
      {{ editing ? '完成' : '調整目標 (NT$ ' + stats.target + ')' }}
    </button>
  </div>

  <!-- 目標金額調整列 -->
  <div v-if="editing" class="flex flex-wrap items-center gap-1.5 p-2 rounded-xl bg-ink-50 border border-ink-200 text-xs">
    <button v-for="p in presets" :key="p" type="button" @click="setPreset(p)"
      :class="Number(goal) === p ? 'bg-jade-700 text-ink-0 border-jade-700 font-bold' : 'bg-white text-ink-800 border-ink-300 hover:bg-ink-100'"
      class="px-2.5 py-1 rounded-lg border font-mono text-[11px] transition">
      NT$ {{ p }}
    </button>
    <div class="flex items-center gap-1 ml-auto">
      <span class="text-[11px] text-ink-600">自訂</span>
      <input type="number" v-model.number="goal" min="100" step="100"
        class="w-20 px-2 py-1 rounded-lg border border-ink-300 bg-white text-right font-mono text-xs text-ink-950 focus:outline-none focus:border-jade-500">
    </div>
  </div>

  <!-- 進度條 -->
  <div class="w-full h-3 rounded-full bg-ink-200/80 overflow-hidden">
    <div class="h-full rounded-full transition-all duration-300"
      :class="stats.reached ? 'bg-amber-500' : 'bg-jade-500'"
      :style="{ width: stats.barPct + '%' }"></div>
  </div>

  <!-- 金額與預估工時 + 連勝與本週彙總 -->
  <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
    <div class="text-ink-800 font-medium space-y-0.5">
      <div>
        <span class="font-mono font-bold text-ink-950">NT$ {{ stats.todayIncome }}</span>
        <span class="text-ink-500"> / NT$ {{ stats.target }}</span>
        <span class="ml-1 text-ink-500 font-mono">（專法 {{ stats.todayHours }}h）</span>
        <template v-if="stats.reached">
          <span class="ml-1.5 font-bold text-amber-800">🎉 今日已達標，超額 NT$ {{ stats.overflow }}</span>
        </template>
        <template v-else>
          <span class="ml-1.5 text-ink-600">還差 <strong class="font-mono text-ink-900">NT$ {{ stats.remaining }}</strong> · 預估再跑 <strong class="font-mono text-jade-700">{{ stats.estHours }}h</strong></span>
        </template>
      </div>
      <div v-if="stats.todayLogisticsCount > 0" class="text-[10px] text-ink-600 font-mono">
        內含：{{ stats.todayUsedBasePay ? '專法實領車資' : '專法時間保底' }} NT$ {{ stats.todayLegal }}（{{ stats.todayHours }}h）＋ 優物流／優快送 NT$ {{ stats.todayLogistics }}（{{ stats.todayLogisticsCount }} 單，不計專法工時）
      </div>
      <div v-else-if="stats.todayUsedBasePay" class="text-[10px] text-ink-600 font-mono">
        今日實領車資高於時間保底，已取較高金額計算（整日取高）
      </div>
    </div>
    <div class="flex items-center gap-1.5 shrink-0 flex-wrap">
      <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-800 border border-amber-400/30 font-medium text-[10px] font-mono">
        🔥 連勝 {{ stats.streak }} 天
      </span>
      <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ink-100 text-ink-800 border border-ink-200 font-medium text-[10px] font-mono">
        📅 本週達標 {{ stats.weekHit }} / 7 天
      </span>
    </div>
  </div>
</section>
`
  };
})(window);
