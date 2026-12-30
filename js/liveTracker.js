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

  function reopenOrder(activeOrders, completedOrders, id) {
    const idx = completedOrders.findIndex(function (o) { return o.id === id; });
    if (idx === -1) {
      return { activeOrders: activeOrders.slice(), completedOrders: completedOrders.slice() };
    }
    const target = completedOrders[idx];
    const nextCompleted = completedOrders.slice(0, idx).concat(completedOrders.slice(idx + 1));
    const reopened = {
      id: target.id,
      seq: target.seq,
      startMs: target.startMs,
      startHHMM: target.startHHMM
    };
    if (target.startGeo) reopened.startGeo = target.startGeo;
    const nextActive = activeOrders.concat([reopened]).sort(function (a, b) {
      return (a.startMs || 0) - (b.startMs || 0);
    });
    return {
      activeOrders: nextActive,
      completedOrders: nextCompleted
    };
  }

  function shouldAutoSettle(activeOrders, completedOrders) {
    return activeOrders.length === 0 && completedOrders.length > 0;
  }

  function haversineKm(p1, p2) {
    if (!p1 || !p2 || typeof p1.lat !== 'number' || typeof p1.lng !== 'number' || typeof p2.lat !== 'number' || typeof p2.lng !== 'number') {
      return null;
    }
    const toRad = function (deg) { return (deg * Math.PI) / 180; };
    const R = 6371;
    const dLat = toRad(p2.lat - p1.lat);
    const dLng = toRad(p2.lng - p1.lng);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
      + Math.cos(toRad(p1.lat)) * Math.cos(toRad(p2.lat))
      * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 100) / 100;
  }

  function mapsUrl(geo) {
    if (!geo || typeof geo.lat !== 'number' || typeof geo.lng !== 'number') return '';
    return 'https://www.google.com/maps?q=' + geo.lat.toFixed(6) + ',' + geo.lng.toFixed(6);
  }

  function captureGeo(timeoutMs) {
    return new Promise(function (resolve) {
      if (typeof navigator === 'undefined' || !navigator.geolocation || typeof navigator.geolocation.getCurrentPosition !== 'function') {
        resolve(null);
        return;
      }
      let settled = false;
      const done = function (val) {
        if (settled) return;
        settled = true;
        resolve(val);
      };
      const ms = timeoutMs == null ? 5000 : timeoutMs;
      const timer = setTimeout(function () { done(null); }, ms + 500);
      try {
        navigator.geolocation.getCurrentPosition(
          function (pos) {
            clearTimeout(timer);
            const c = pos && pos.coords;
            if (!c || typeof c.latitude !== 'number' || typeof c.longitude !== 'number') {
              done(null);
              return;
            }
            done({
              lat: Math.round(c.latitude * 1e6) / 1e6,
              lng: Math.round(c.longitude * 1e6) / 1e6,
              acc: typeof c.accuracy === 'number' ? Math.round(c.accuracy) : null
            });
          },
          function () {
            clearTimeout(timer);
            done(null);
          },
          { enableHighAccuracy: true, timeout: ms, maximumAge: 10000 }
        );
      } catch (e) {
        clearTimeout(timer);
        done(null);
      }
    });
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
    let startGeo = null;
    let endGeo = null;
    for (let i = 0; i < completedOrders.length; i++) {
      if (!startGeo && completedOrders[i].startGeo) startGeo = completedOrders[i].startGeo;
      if (completedOrders[i].endGeo) endGeo = completedOrders[i].endGeo;
    }
    const distanceKm = haversineKm(startGeo, endGeo);
    return {
      orderTimes: orderTimes,
      stacks: stacks,
      serviceMins: serviceMins,
      startGeo: startGeo,
      endGeo: endGeo,
      distanceKm: distanceKm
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
    reopenOrder: reopenOrder,
    shouldAutoSettle: shouldAutoSettle,
    haversineKm: haversineKm,
    mapsUrl: mapsUrl,
    captureGeo: captureGeo,
    buildSettlement: buildSettlement,
    settleBatch: buildSettlement,
    settleIndividual: settleIndividual
  };
});
