const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const LiveTracker = require('../js/liveTracker.js');
const DeliveryCalc = require('../js/calc.js');

describe('即時接單／完成打卡器 (LiveTracker)', () => {
  it('formatHHMM 正確格式化補零時間', () => {
    const d = new Date(2026, 0, 1, 9, 5, 0);
    assert.equal(LiveTracker.formatHHMM(d.getTime()), '09:05');
  });

  it('單張訂單：接單 -> 完成 -> 自動結算', () => {
    const t1 = new Date(2026, 0, 1, 14, 5, 0).getTime();
    const t2 = new Date(2026, 0, 1, 14, 32, 0).getTime();

    const o1 = LiveTracker.createOrder(1, t1);
    assert.equal(o1.seq, 1);
    assert.equal(o1.startHHMM, '14:05');

    const { activeOrders, completedOrders } = LiveTracker.completeOrder([o1], [], o1.id, t2);
    assert.equal(activeOrders.length, 0);
    assert.equal(completedOrders.length, 1);
    assert.equal(LiveTracker.shouldAutoSettle(activeOrders, completedOrders), true);

    const settlement = LiveTracker.buildSettlement(completedOrders, DeliveryCalc);
    assert.equal(settlement.orderTimes, '14:05-14:32');
    assert.equal(settlement.stacks, 1);
    assert.equal(settlement.serviceMins, 27);
  });

  it('疊單模式：重疊區間取聯集工時，取消／轉單不計入完成數', () => {
    const t1Start = new Date(2026, 0, 1, 14, 5, 0).getTime();
    const t2Start = new Date(2026, 0, 1, 14, 10, 0).getTime();
    const t3Start = new Date(2026, 0, 1, 14, 15, 0).getTime();
    const t1End = new Date(2026, 0, 1, 14, 32, 0).getTime();
    const t2End = new Date(2026, 0, 1, 14, 40, 0).getTime();

    const o1 = LiveTracker.createOrder(1, t1Start);
    const o2 = LiveTracker.createOrder(2, t2Start);
    const o3 = LiveTracker.createOrder(3, t3Start);

    // 取消第 3 單
    let active = LiveTracker.cancelOrder([o1, o2, o3], o3.id);
    assert.equal(active.length, 2);

    // 完成第 1 單，尚未全部完成
    let completed = [];
    ({ activeOrders: active, completedOrders: completed } = LiveTracker.completeOrder(active, completed, o1.id, t1End));
    assert.equal(LiveTracker.shouldAutoSettle(active, completed), false);

    // 完成第 2 單，觸發自動結算
    ({ activeOrders: active, completedOrders: completed } = LiveTracker.completeOrder(active, completed, o2.id, t2End));
    assert.equal(LiveTracker.shouldAutoSettle(active, completed), true);

    const settlement = LiveTracker.buildSettlement(completed, DeliveryCalc);
    assert.equal(settlement.orderTimes, '14:05-14:32, 14:10-14:40');
    assert.equal(settlement.stacks, 2);
    assert.equal(settlement.serviceMins, 35);
  });

  it('settleIndividual：將多張已完成訂單拆成各自獨立的結算草稿', () => {
    const t1Start = new Date(2026, 0, 1, 14, 5, 0).getTime();
    const t2Start = new Date(2026, 0, 1, 14, 10, 0).getTime();
    const t1End = new Date(2026, 0, 1, 14, 32, 0).getTime();
    const t2End = new Date(2026, 0, 1, 14, 40, 0).getTime();

    const o1 = LiveTracker.createOrder(1, t1Start);
    const o2 = LiveTracker.createOrder(2, t2Start);
    let active = [o1, o2];
    let completed = [];
    ({ activeOrders: active, completedOrders: completed } = LiveTracker.completeOrder(active, completed, o1.id, t1End));
    ({ activeOrders: active, completedOrders: completed } = LiveTracker.completeOrder(active, completed, o2.id, t2End));

    const drafts = LiveTracker.settleIndividual(completed, DeliveryCalc);
    assert.equal(drafts.length, 2);
    assert.deepEqual(drafts[0], { orderTimes: '14:05-14:32', stacks: 1, serviceMins: 27, startGeo: null, endGeo: null, distanceKm: null });
    assert.deepEqual(drafts[1], { orderTimes: '14:10-14:40', stacks: 1, serviceMins: 30, startGeo: null, endGeo: null, distanceKm: null });
  });

  it('haversineKm 與 mapsUrl：計算兩點直線距離與地圖連結', () => {
    const start = { lat: 25.033964, lng: 121.564468, acc: 15 };
    const end = { lat: 25.04776, lng: 121.517058, acc: 20 };
    const km = LiveTracker.haversineKm(start, end);
    assert.ok(km > 4.5 && km < 5.5, 'Taipei 101 to Main Station ~5km');
    assert.equal(LiveTracker.haversineKm(start, null), null);
    assert.equal(LiveTracker.mapsUrl(start), 'https://www.google.com/maps?q=25.033964,121.564468');
    assert.equal(LiveTracker.mapsUrl(null), '');
  });

  it('reopenOrder：將誤按完成的訂單復原回進行中並保留接單 GPS', () => {
    const t1 = new Date(2026, 0, 1, 14, 5, 0).getTime();
    const t2 = new Date(2026, 0, 1, 14, 20, 0).getTime();
    const geo = { lat: 25.033964, lng: 121.564468, acc: 10 };
    const o1 = Object.assign(LiveTracker.createOrder(1, t1), { startGeo: geo });
    const done = LiveTracker.completeOrder([o1], [], o1.id, t2);
    assert.equal(done.activeOrders.length, 0);
    assert.equal(done.completedOrders.length, 1);

    const reopened = LiveTracker.reopenOrder(done.activeOrders, done.completedOrders, o1.id);
    assert.equal(reopened.activeOrders.length, 1);
    assert.equal(reopened.completedOrders.length, 0);
    assert.equal(reopened.activeOrders[0].startHHMM, '14:05');
    assert.deepEqual(reopened.activeOrders[0].startGeo, geo);
    assert.equal(reopened.activeOrders[0].endHHMM, undefined);
  });
});
