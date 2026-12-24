/**
 * 外送專法與疊單收益精算系統 - 核心組態與常數
 * 支援瀏覽器原生 (window.DeliveryConfig) 與 Node.js (CommonJS) 雙環境
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DeliveryConfig = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // 本地儲存金鑰
  const STORAGE_KEY = 'delivery_subsidy_calc_v3';
  const LEGACY_STORAGE_KEY = 'delivery_subsidy_calc_v2';

  // 外送員保障時薪 = 當時最低工資時薪 × 1.25
  const RATE_FACTOR = 1.25;

  /**
   * 最低工資時薪歷程（依生效日排序）。每年秋天公告新數字後，在最後加一列即可。
   * - 2025：190（月薪 28,590）→ 保障時薪 237.5
   * - 2026：196（月薪 29,500）→ 保障時薪 245
   * - 2027：205 → 保障時薪 256.25（2027/01/01 起適用）
   */
  const MIN_WAGE_SCHEDULE = [
    { from: '2025-01-01', hourly: 190 },
    { from: '2026-01-01', hourly: 196 },
    { from: '2027-01-01', hourly: 205 }
  ];

  // 找不到可用日期時的回退費率（2026 年：196 × 1.25）
  const DEFAULT_RATE = 245;

  function toLocalDateKey(date) {
    const d = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(d.getTime())) return null;
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  /** 取得某日適用的最低工資時薪（早於表上第一筆時用第一筆）。 */
  function getMinWageForDate(date) {
    const key = toLocalDateKey(date == null ? new Date() : date);
    if (!key) return MIN_WAGE_SCHEDULE[MIN_WAGE_SCHEDULE.length - 1].hourly;
    let hourly = MIN_WAGE_SCHEDULE[0].hourly;
    for (const row of MIN_WAGE_SCHEDULE) {
      if (key >= row.from) hourly = row.hourly;
    }
    return hourly;
  }

  /** 取得某日適用的外送保障時薪（最低工資 × 1.25）。 */
  function getStatutoryRateForDate(date) {
    return getMinWageForDate(date) * RATE_FACTOR;
  }

  /**
   * 費率表年度檢查：每年 9 月審議、行政院核定後才能加下一年的數字。
   * - 11、12 月還沒有下一年的列 → level 'upcoming'（提醒記得等公告後更新）
   * - 已經跨年但沒有今年的列 → level 'missing'（目前沿用去年費率，數字可能偏低）
   * 都有的話回傳 null。
   */
  function checkRateSchedule(now) {
    const d = now instanceof Date ? now : new Date(now == null ? Date.now() : now);
    if (Number.isNaN(d.getTime())) return null;
    const year = d.getFullYear();
    const has = (y) => MIN_WAGE_SCHEDULE.some((r) => r.from.slice(0, 4) === String(y));
    if (!has(year)) {
      const last = MIN_WAGE_SCHEDULE[MIN_WAGE_SCHEDULE.length - 1];
      return { level: 'missing', year, lastYear: last.from.slice(0, 4), lastHourly: last.hourly };
    }
    if (d.getMonth() >= 10 && !has(year + 1)) {
      return { level: 'upcoming', year: year + 1 };
    }
    return null;
  }

  // 經驗倍率表 (每多一疊 +0.75x，10 疊為上限)
  const stackMultiplierMap = {
    1: 1.00,
    2: 1.75,
    3: 2.50,
    4: 3.25,
    5: 4.00,
    6: 4.75,
    7: 5.50,
    8: 6.25,
    9: 7.00,
    10: 7.75
  };

  /**
   * 預設試算情境（不區分載具，所有外送員適用同一套計酬基準）。
   */
  const DEFAULT_SIM_PARAMS = {
    stacks: 1,
    avgServiceMins: 18,
    physicalMins: 18,
    idleMins: 6,
    distanceKm: 1.5,
    basePayPerOrder: 50,
    tipsPerOrder: 0
  };

  return {
    DEFAULT_SIM_PARAMS,
    STORAGE_KEY,
    LEGACY_STORAGE_KEY,
    RATE_FACTOR,
    MIN_WAGE_SCHEDULE,
    DEFAULT_RATE,
    toLocalDateKey,
    getMinWageForDate,
    getStatutoryRateForDate,
    checkRateSchedule,
    stackMultiplierMap
  };
});
