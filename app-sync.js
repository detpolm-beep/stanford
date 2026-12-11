(function () {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  if (window.location && window.location.protocol === 'file:') return;

  var SHARED_KEYS = [
    'sUsers',
    'sScores',
    'admStaff',
    'admN',
    'admAnn',
    'sCZ',
    'siteTeachers',
    'admApps',
    'sNewsletter',
    'teachersUpdated',
    'siteUpdated'
  ];
  var SHARED_SET = {};
  SHARED_KEYS.forEach(function (k) { SHARED_SET[k] = true; });

  var origSetItem = Storage.prototype.setItem;
  var origRemoveItem = Storage.prototype.removeItem;
  var serverVersion = 0;

  function notifyKeyChanged(key) {
    try {
      window.dispatchEvent(new StorageEvent('storage', { key: key }));
    } catch (e) {
      try {
        window.dispatchEvent(new CustomEvent('serverSync', { detail: { key: key } }));
      } catch (e2) {}
    }
  }

  function applyState(stateObj, emitEvents) {
    if (!stateObj || typeof stateObj !== 'object') return;
    var ver = Number(stateObj.version) || 0;
    var data = stateObj.data && typeof stateObj.data === 'object' ? stateObj.data : {};
    if (ver === 0 && Object.keys(data).length === 0) return;

    serverVersion = ver;
    var changedKeys = [];

    SHARED_KEYS.forEach(function (k) {
      var hasKey = Object.prototype.hasOwnProperty.call(data, k) && data[k] !== null && data[k] !== undefined;
      if (hasKey) {
        var nextVal = typeof data[k] === 'string' ? data[k] : JSON.stringify(data[k]);
        if (localStorage.getItem(k) !== nextVal) {
          origSetItem.call(localStorage, k, nextVal);
          changedKeys.push(k);
        }
      } else if (ver > 0 && localStorage.getItem(k) !== null) {
        origRemoveItem.call(localStorage, k);
        changedKeys.push(k);
      }
    });

    if (emitEvents && changedKeys.length) {
      changedKeys.forEach(notifyKeyChanged);
    }
  }

  if (window.__INITIAL_STATE__) {
    applyState(window.__INITIAL_STATE__, false);
  }

  function pushUpdate(payload) {
    try {
      fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true
      })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (res) {
          if (res && typeof res.version === 'number') {
            serverVersion = res.version;
          }
        })
        .catch(function () {});
    } catch (e) {}
  }

  Storage.prototype.setItem = function (key, value) {
    origSetItem.apply(this, arguments);
    if (this === window.localStorage && SHARED_SET[key]) {
      pushUpdate({ key: key, value: String(value) });
    }
  };

  Storage.prototype.removeItem = function (key) {
    origRemoveItem.apply(this, arguments);
    if (this === window.localStorage && SHARED_SET[key]) {
      pushUpdate({ remove: key });
    }
  };

  function pullState() {
    try {
      fetch('/api/state', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (res) {
          if (res && typeof res.version === 'number' && res.version !== serverVersion) {
            applyState(res, true);
          }
        })
        .catch(function () {});
    } catch (e) {}
  }

  window.addEventListener('focus', pullState);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) pullState();
  });
  setInterval(function () {
    if (!document.hidden) pullState();
  }, 5000);
})();
