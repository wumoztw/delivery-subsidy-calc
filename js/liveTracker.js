(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.LiveTracker = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatHHMM(ms) {
    const d = new Date(ms == null ? Date.now() : ms);
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function createOrder(seq, nowMs) {
    const ts = nowMs == null ? Date.now() : nowMs;
    return {
      id: 'ord_' + ts + '_' + seq,
      seq: seq,
      startMs: ts,
      startHHMM: formatHHMM(ts)
    };
  }

  function completeOrder(activeOrders, completedOrders, id, nowMs) {
    const ts = nowMs == null ? Date.now() : nowMs;
    const idx = activeOrders.findIndex(function (o) { return o.id === id; });
    if (idx === -1) {
      return { activeOrders: activeOrders.slice(), completedOrders: completedOrders.slice() };
    }
    const target = activeOrders[idx];
    const nextActive = activeOrders.slice(0, idx).concat(activeOrders.slice(idx + 1));
    const doneOrder = Object.assign({}, target, {
      endMs: ts,
      endHHMM: formatHHMM(ts)
    });
    return {
      activeOrders: nextActive,
      completedOrders: completedOrders.concat([doneOrder])
    };
  }

  function cancelOrder(activeOrders, id) {
    return activeOrders.filter(function (o) { return o.id !== id; });
  }

  function shouldAutoSettle(activeOrders, completedOrders) {
    return activeOrders.length === 0 && completedOrders.length > 0;
  }

  function buildSettlement(completedOrders, calcLib) {
    const orderTimes = completedOrders
      .map(function (o) { return o.startHHMM + '-' + o.endHHMM; })
      .join(', ');
    const stacks = completedOrders.length;
    let serviceMins = 0;
    if (calcLib && typeof calcLib.parseOrderTimes === 'function' && typeof calcLib.unionMins === 'function') {
      const intervals = calcLib.parseOrderTimes(orderTimes);
      if (intervals.length > 0) {
        serviceMins = calcLib.unionMins(intervals);
      }
    }
    return {
      orderTimes: orderTimes,
      stacks: stacks,
      serviceMins: serviceMins
    };
  }

  function settleIndividual(completedOrders, calcLib) {
    return completedOrders.map(function (o) {
      return buildSettlement([o], calcLib);
    });
  }

  return {
    formatHHMM: formatHHMM,
    createOrder: createOrder,
    completeOrder: completeOrder,
    cancelOrder: cancelOrder,
    shouldAutoSettle: shouldAutoSettle,
    buildSettlement: buildSettlement,
    settleBatch: buildSettlement,
    settleIndividual: settleIndividual
  };
});
