/**
 * 外送專法與疊單收益精算系統 - 核心計算引擎 (Calc Engine)
 *
 * 網頁（js/app.js）與測試都只透過這個模組計算，確保「畫面上的數字」就是「測試保護的數字」。
 *
 * 共用選項 opts：
 *   - statutoryMode: 'table'（經驗倍率表，預設）| 'independent'（逐單起迄累加或服務時間 × 單數）
 *   - rateMode:      'custom'（用 opts.rate，預設）| 'auto'（依每筆訂單日期查最低工資表 × 1.25）
 *   - rate:          自訂保障時薪；清空或非正數時回退 DEFAULT_RATE
 *   - now:           auto 模式下，沒有日期的訂單使用的日期（預設今天）
 *
 * 所有載具（步行／腳踏車／機車）一律採同一套法定計酬標準計算，不另區分載具模式。
 * 支援瀏覽器原生 (window.DeliveryCalc / window.DSC.calc) 與 Node.js (CommonJS) 雙環境。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./config.js'));
  } else {
    if (!root.DeliveryConfig) throw new Error('calc.js 需要先載入 config.js');
    root.DeliveryCalc = factory(root.DeliveryConfig);
    root.DSC = Object.assign(root.DSC || {}, { calc: root.DeliveryCalc });
  }
})(typeof self !== 'undefined' ? self : this, function (config) {
  'use strict';

  const { stackMultiplierMap, DEFAULT_RATE, getStatutoryRateForDate } = config;

  const num = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  };
  const clampStacks = (stacks) => Math.min(10, Math.max(1, Math.round(num(stacks)) || 1));

  /** 正規化選項；不區分載具模式。 */
  function normalizeOpts(options) {
    const opts = options !== null && typeof options === 'object' ? options : { rate: options };
    return {
      rate: opts.rate,
      rateMode: opts.rateMode === 'auto' ? 'auto' : 'custom',
      statutoryMode: opts.statutoryMode === 'independent' ? 'independent' : 'table',
      now: opts.now
    };
  }

  function getEffectiveRate(rate) {
    const r = Number(rate);
    return Number.isFinite(r) && r > 0 ? r : DEFAULT_RATE;
  }

  /** 經驗倍率表：1 單 1.00x、2 疊 1.75x、3 疊 2.50x，之後每多 1 疊 +0.75x。 */
  function getTableMultiplier(stacks) {
    const s = clampStacks(stacks);
    return stackMultiplierMap[s] || (1.0 + (s - 1) * 0.75);
  }

  /** 依法定工時模式取得倍率。independent = 疊單數本身。 */
  function getStackMultiplier(stacks, statutoryMode) {
    const s = clampStacks(stacks);
    return statutoryMode === 'independent' ? s : getTableMultiplier(s);
  }

  /** 某筆訂單適用的保障時薪。 */
  function getTripRate(trip, options) {
    const opts = normalizeOpts(options);
    if (opts.rateMode === 'auto') {
      const date = trip && trip.date ? trip.date : (opts.now || new Date());
      return getStatutoryRateForDate(date);
    }
    return getEffectiveRate(opts.rate);
  }

  /**
   * 解析「逐單時間」：每張單從接單到送達的起迄，例如 "14:05-14:32, 14:10-14:40"。
   * 支援 - ~ ～ 至 到 分隔、全形冒號、跨午夜（迄 < 起 視為隔天）。
   * 單張超過 4 小時或為 0 分鐘視為打錯，整串不採用（回傳空陣列），避免算錯錢。
   */
  function parseOrderTimes(text) {
    if (!text) return [];
    const s = String(text).replace(/：/g, ':').replace(/[～〜]/g, '~');
    const re = /(\d{1,2}):(\d{2})\s*(?:-|~|至|到|—|–)\s*(\d{1,2}):(\d{2})/g;
    const out = [];
    let m;
    while ((m = re.exec(s))) {
      const a = +m[1] * 60 + +m[2];
      let b = +m[3] * 60 + +m[4];
      if (+m[1] > 23 || +m[3] > 23 || +m[2] > 59 || +m[4] > 59) return [];
      if (b < a) b += 24 * 60;
      const mins = b - a;
      if (mins <= 0 || mins > 240) return [];
      out.push({ start: a, end: b, mins });
    }
    return out;
  }

  /** 逐單區間的聯集長度（＝實際在路上的物理分鐘，重疊只算一次）。 */
  function unionMins(intervals) {
    if (!intervals.length) return 0;
    // 起點正規化：以第一張單為基準，早於它 12 小時以上的視為跨午夜
    const base = Math.min(...intervals.map((i) => i.start));
    const list = intervals
      .map((i) => (i.start - base > 12 * 60 ? { start: i.start - 1440, end: i.end - 1440 } : i))
      .sort((x, y) => x.start - y.start);
    let total = 0;
    let cs = list[0].start;
    let ce = list[0].end;
    for (const i of list.slice(1)) {
      if (i.start <= ce) ce = Math.max(ce, i.end);
      else { total += ce - cs; cs = i.start; ce = i.end; }
    }
    return total + (ce - cs);
  }

  /** 這筆訂單是否有可用的逐單起迄時間。 */
  function hasExactOrderTimes(trip) {
    return Boolean(trip && parseOrderTimes(trip.orderTimes).length);
  }

  function getTripStatutoryMins(trip, options) {
    return calcTrip(trip, options).statMins;
  }

  /**
   * 單筆法定工時、保底與差額。
   * 獨立累加模式下若有逐單時間，改用「每張單各自的起迄分鐘加總」精算（exact = true），
   * 不再用「整趟時間 × 疊單數」近似，重疊路段不會被高估。
   */
  function calcTrip(trip, options) {
    if (!trip) return { statMins: 0, legal: 0, basePay: 0, physicalMins: 0, subsidy: 0, gap: 0, rate: 0, multiplier: 1, exact: false };
    const opts = normalizeOpts(options);
    const rate = getTripRate(trip, opts);
    const orders = parseOrderTimes(trip.orderTimes);
    let physicalMins = Math.max(0, num(trip.duration));
    if (!physicalMins && orders.length) physicalMins = unionMins(orders);
    const basePay = num(trip.basePay);
    if (trip.isLogistics) {
      return { statMins: 0, legal: 0, basePay, physicalMins, subsidy: 0, gap: 0, rate, multiplier: 0, exact: false, isLogistics: true };
    }
    let statMins;
    let multiplier;
    let exact = false;
    if (opts.statutoryMode === 'independent' && orders.length) {
      statMins = orders.reduce((a, o) => a + o.mins, 0);
      multiplier = physicalMins > 0 ? statMins / physicalMins : orders.length;
      exact = true;
    } else {
      multiplier = getStackMultiplier(trip.stacks, opts.statutoryMode);
      statMins = physicalMins * multiplier;
    }
    const legal = (statMins / 60) * rate;
    const subsidy = Math.max(0, legal - basePay);
    return { statMins, legal, basePay, physicalMins, subsidy, gap: subsidy, rate, multiplier, exact, isLogistics: false };
  }

  /** 整期彙總：法定工時、保底、差額、總收入與各種效率指標（不分載具統一計算）。 */
  function calcSummary(trips, options) {
    const opts = normalizeOpts(options);
    const list = Array.isArray(trips) ? trips : [];

    let totalPhysicalMins = 0;
    let totalStatutoryMins = 0;
    let totalOrdersCount = 0;
    let totalLegal = 0;
    let totalBasePay = 0;
    let totalSubsidyBasePay = 0;
    let totalBoostFare = 0;
    let totalTips = 0;
    let totalIncentives = 0;
    let totalDistance = 0;
    const ratesUsed = new Set();
    let exactCount = 0;

    for (const t of list) {
      const c = calcTrip(t, opts);
      if (c.exact) exactCount += 1;
      totalPhysicalMins += c.physicalMins;
      totalStatutoryMins += c.statMins;
      totalOrdersCount += clampStacks(t.stacks);
      totalLegal += c.legal;
      totalBasePay += c.basePay;
      if (!c.isLogistics) {
        totalSubsidyBasePay += c.basePay;
        ratesUsed.add(c.rate);
      }
      totalBoostFare += num(t.boostFare);
      totalTips += num(t.tips);
      totalIncentives += num(t.incentives);
      totalDistance += num(t.distance);
    }

    const totalPhysicalHours = totalPhysicalMins / 60;
    const totalStatutoryHours = totalStatutoryMins / 60;
    // 有效費率：跨年混到兩種費率時取加權平均，單一費率時即該費率
    const effectiveRate = totalStatutoryHours > 0
      ? totalLegal / totalStatutoryHours
      : getTripRate(null, opts);

    const subsidy = Math.max(0, totalLegal - totalSubsidyBasePay);
    const totalIncome = totalBasePay + subsidy + totalTips + totalIncentives;
    const totalVehicleCost = 0;
    const netTotalIncome = totalIncome;
    const stackingMultiplier = totalPhysicalHours > 0 ? totalStatutoryHours / totalPhysicalHours : 1.0;

    return {
      totalPhysicalMins,
      totalPhysicalHours,
      totalStatutoryMins,
      totalStatutoryHours,
      totalOrdersCount,
      totalLegal,
      totalBasePay,
      totalBoostFare,
      totalTips,
      totalIncentives,
      totalDistance,
      avgBasePay: list.length ? totalBasePay / list.length : 0,
      avgDistance: list.length ? totalDistance / list.length : 0,
      avgBoostRate: totalBasePay > 0 ? (totalBoostFare / totalBasePay) * 100 : 0,
      subsidy,
      totalIncome,
      totalVehicleCost,
      netTotalIncome,
      netHourlyRate: totalPhysicalHours > 0 ? totalIncome / totalPhysicalHours : 0,
      perKmIncome: totalDistance > 0 ? totalIncome / totalDistance : 0,
      perKmBase: totalDistance > 0 ? totalBasePay / totalDistance : 0,
      tipPercentage: totalIncome > 0 ? (totalTips / totalIncome) * 100 : 0,
      stackingMultiplier,
      realHourlyRate: stackingMultiplier * effectiveRate,
      effectiveRate,
      exactCount,
      mixedRates: ratesUsed.size > 1,
      ratesUsed: [...ratesUsed].sort((a, b) => a - b)
    };
  }

  // 舊名稱保留（等同 calcSummary）
  const computeSummary = calcSummary;

  /** 單筆訂單類型標籤（不分載具統一評定）。 */
  function getTierLabel(trip, options, legacyRate) {
    if (!trip) return '⚡ 標準單';
    const opts = typeof options === 'string'
      ? normalizeOpts({ rate: legacyRate })
      : normalizeOpts(options);
    const dur = num(trip.duration);
    const dist = num(trip.distance);
    const stacks = clampStacks(trip.stacks);
    const { legal } = calcTrip(trip, opts);
    const kmRate = dist > 0 ? legal / dist : 0;
    const isMultiStack = stacks >= 2;

    if (isMultiStack) {
      if (stacks >= 3 || kmRate >= 80) return '👑 SSR 多單夾單';
      return '🌟 SSR 途中夾單';
    }
    if (stacks === 1 && dur >= 35) return '⚠️ 長耗時單發';
    if (dur > 0 && dur <= 20) return '🎯 SR 短時快單';
    return '⚡ 標準單';
  }

  function isWarningLabel(label) {
    return label.includes('雷單') || label.includes('長耗時') || label.includes('遠距') || label.includes('偏遠') || label.includes('跨區');
  }

  function getTierBadgeClass(trip, options, legacyRate) {
    const label = getTierLabel(trip, options, legacyRate);
    if (label.includes('SSR')) return 'bg-ochre-200/20 text-ochre-500 border border-ochre-200/40';
    if (label.includes('SR')) return 'bg-jade-500/20 text-jade-200 border border-jade-500/40';
    if (label.includes('雷單')) return 'bg-crimson-200/20 text-crimson-500 border border-crimson-200/40';
    if (isWarningLabel(label)) return 'bg-ochre-200/10 text-ochre-500 border border-ochre-200/20';
    return 'bg-ink-200 text-ink-800 border border-ink-300';
  }

  /** 每單摘要指標（不分載具統一計算）。 */
  function computeTripInsights(trips, options, legacyRate) {
    const list = Array.isArray(trips) ? trips : [];
    const opts = typeof options === 'string'
      ? normalizeOpts({ rate: legacyRate })
      : normalizeOpts(options);

    return list.map((t, idx) => {
      const dur = num(t.duration);
      const dist = num(t.distance);
      const stacks = clampStacks(t.stacks);
      const c = calcTrip(t, opts);
      const { statMins, legal, basePay, subsidy, rate } = c;
      const efficiency = dur > 0 ? statMins / dur : 1;
      const kmRate = dist > 0 ? legal / dist : 0;
      const tripCost = 0;
      const netPay = legal;
      const tips = [];
      const warnings = [];

      if (stacks >= 2) {
        tips.push({ type: 'stack_god', icon: '🌟', text: `${stacks} 單重疊夾單，工時倍率 ${efficiency.toFixed(2)}x，法定保底 NT$${Math.round(legal)}。` });
      } else if (dur >= 35) {
        warnings.push({ type: 'dur_long', icon: '⚠️', text: `單發耗時 ${dur.toFixed(0)} 分偏長，留意是否影響熱區銜接。` });
      }

      if (stacks === 1) {
        const gain2 = (dur * getStackMultiplier(2, opts.statutoryMode) / 60) * rate - legal;
        const gain3 = (dur * getStackMultiplier(3, opts.statutoryMode) / 60) * rate - legal;
        warnings.push({ type: 'stack', icon: '⚡', text: `單發單，若遇雙單重疊最多可多計 NT$${Math.round(gain2)}，三單可多計 NT$${Math.round(gain3)}` });
      }

      if (dist > 0 && kmRate >= 80 && !tips.some((x) => x.type === 'stack_god')) {
        tips.push({ type: 'km_good', icon: '💎', text: `每公里法定產值 NT$${kmRate.toFixed(0)}，超高效率！` });
      }

      let grade = 'B';
      let gradeColor = 'text-mist-400';
      if (stacks >= 2 || efficiency >= 1.2) {
        grade = 'SSR';
        gradeColor = 'text-yellow-300';
      } else if (dur > 0 && dur <= 20) {
        grade = 'A';
        gradeColor = 'text-jade-500';
      } else if (dur >= 35) {
        grade = 'C';
        gradeColor = 'text-ink-700';
      }

      return { idx, t, dur, dist, stacks, basePay, statMins, legal, subsidy, rate, efficiency, kmRate, tripCost, netPay, tips, warnings, grade, gradeColor };
    });
  }

  /** 整體週期摘要建議（不分載具）。 */
  function computeGlobalInsights(trips, options, summaryOrLegacy) {
    const list = Array.isArray(trips) ? trips : [];
    if (!list.length) return [];
    const opts = typeof options === 'string' ? normalizeOpts({}) : normalizeOpts(options);
    const summary = summaryOrLegacy && typeof summaryOrLegacy === 'object'
      ? summaryOrLegacy
      : calcSummary(list, opts);
    const insights = computeTripInsights(list, opts);
    const results = [];

    const totalCount = insights.length;
    const avgEff = insights.reduce((s, i) => s + i.efficiency, 0) / totalCount;

    results.push({
      level: 'info',
      icon: '⚖️',
      title: '全載具統一法定計酬模式',
      desc: `本期共 ${totalCount} 趟，平均工時倍率 ${avgEff.toFixed(2)}x，實質時薪 NT$${num(summary.netHourlyRate).toFixed(1)}/時。`
    });
    if (avgEff >= 1.2) {
      results.push({
        level: 'success',
        icon: '🏆',
        title: '夾單重疊效益良好',
        desc: `平均工時倍率達 ${avgEff.toFixed(2)}x，實質時薪 NT$${num(summary.netHourlyRate).toFixed(1)}/時。`
      });
    }
    return results;
  }

  function computeTierStats(trips, options, legacyRate) {
    const list = Array.isArray(trips) ? trips : [];
    let ssr = 0, sr = 0, normal = 0, warning = 0;
    for (const t of list) {
      const l = getTierLabel(t, options, legacyRate);
      if (l.includes('SSR')) ssr++;
      else if (l.includes('SR')) sr++;
      else if (isWarningLabel(l)) warning++;
      else normal++;
    }
    return { ssr, sr, normal, warning };
  }

  /**
   * 跑單時薪模擬：以「一批」為單位推算每小時與整期收入（不分載具，預設不扣載具成本）。
   * 法定工時沿用與主計算器相同的 calcTrip（跟著 statutoryMode / 費率走）。
   */
  function simulateSession(params, options) {
    const opts = normalizeOpts(options);
    const p = params || {};
    const stacks = clampStacks(p.stacks);
    const physicalMins = Math.max(1, num(p.physicalMins));
    const rawService = Math.max(0, num(p.avgServiceMins));
    const avgServiceMins = Math.min(rawService, physicalMins);
    const idleMins = Math.max(0, num(p.idleMins));
    const distanceKm = Math.max(0, num(p.distanceKm));
    const costPerKm = Math.max(0, num(p.costPerKm));
    const hoursPerDay = Math.max(0, p.hoursPerDay == null ? 6 : num(p.hoursPerDay));
    const daysPerCycle = Math.max(0, p.daysPerCycle == null ? 12 : num(p.daysPerCycle));

    const warnings = [];
    if (rawService > physicalMins) {
      warnings.push(`每單服務時間（${rawService} 分）不可能超過整批實際耗時（${physicalMins} 分），已以 ${physicalMins} 分計算。`);
    }

    const batch = calcTrip({ duration: avgServiceMins, stacks, basePay: num(p.basePayPerOrder) * stacks, date: p.date }, opts);
    const basePay = batch.basePay;
    const tips = num(p.tipsPerOrder) * stacks;
    const payout = Math.max(batch.legal, basePay);
    const subsidy = Math.max(0, batch.legal - basePay);
    const cost = distanceKm * costPerKm;
    const cycleMins = physicalMins + idleMins;
    const batchesPerHour = 60 / cycleMins;

    const perHour = {
      legal: batch.legal * batchesPerHour,
      basePay: basePay * batchesPerHour,
      subsidy: subsidy * batchesPerHour,
      tips: tips * batchesPerHour,
      gross: (payout + tips) * batchesPerHour,
      cost: cost * batchesPerHour,
      net: (payout + tips - cost) * batchesPerHour
    };

    const cycleHours = hoursPerDay * daysPerCycle;
    const perCycle = {
      hours: cycleHours,
      batches: batchesPerHour * cycleHours,
      orders: batchesPerHour * cycleHours * stacks,
      legal: perHour.legal * cycleHours,
      basePay: perHour.basePay * cycleHours,
      subsidy: perHour.subsidy * cycleHours,
      tips: perHour.tips * cycleHours,
      cost: perHour.cost * cycleHours,
      net: perHour.net * cycleHours
    };

    return {
      stacks,
      avgServiceMins,
      physicalMins,
      idleMins,
      cycleMins,
      batchesPerHour,
      rate: batch.rate,
      multiplier: batch.multiplier,
      statMinsPerBatch: batch.statMins,
      leverageOnRoad: batch.statMins / physicalMins,
      leverageOverall: batch.statMins / cycleMins,
      legalPerBatch: batch.legal,
      basePayPerBatch: basePay,
      subsidyPerBatch: subsidy,
      payoutPerBatch: payout,
      tipsPerBatch: tips,
      costPerBatch: cost,
      perHour,
      perCycle,
      warnings
    };
  }

  /**
   * 目標時薪反推：列出 1～maxStacks 單各自的每小時實拿（不分載具）。
   */
  function solveTargetHourly(targetNet, params, options, maxStacks) {
    const target = Math.max(0, num(targetNet));
    const opts = normalizeOpts(options);
    const costPerKm = Math.max(0, num(params && params.costPerKm));
    const limit = Math.min(10, Math.max(1, Math.round(num(maxStacks)) || 5));
    const rows = [];
    for (let k = 1; k <= limit; k += 1) {
      const r = simulateSession({ ...(params || {}), stacks: k }, opts);
      const grossPerBatch = r.payoutPerBatch + r.tipsPerBatch;
      const needPerBatch = target / r.batchesPerHour;
      let maxKm;
      if (grossPerBatch < needPerBatch) maxKm = null;
      else if (costPerKm <= 0) maxKm = Infinity;
      else maxKm = (grossPerBatch - needPerBatch) / costPerKm;
      rows.push({
        stacks: k,
        netPerHour: r.perHour.net,
        reached: r.perHour.net >= target,
        maxKm,
        gap: target - r.perHour.net
      });
    }
    const first = rows.find((x) => x.reached) || null;
    return { target, rows, minStacks: first ? first.stacks : null, costPerKm };
  }

  return {
    solveTargetHourly,
    parseOrderTimes,
    unionMins,
    hasExactOrderTimes,
    simulateSession,
    normalizeOpts,
    getEffectiveRate,
    getTableMultiplier,
    getStackMultiplier,
    getTripRate,
    getTripStatutoryMins,
    calcTrip,
    calcSummary,
    computeSummary,
    getTierLabel,
    getTierBadgeClass,
    computeTripInsights,
    computeGlobalInsights,
    computeTierStats
  };
});
