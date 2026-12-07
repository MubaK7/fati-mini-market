(function (root) {
  'use strict';

  var DB_NAME = 'fati_mini_market_db';
  var DB_VERSION = 1;
  var STORE_NAME = 'shop_store';
  var STATE_KEY = 'shop_state_v1';
  var LS_KEY = 'fati_mini_market_state_v1';

  function openDb() {
    return new Promise(function (resolve, reject) {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB not available'));
        return;
      }
      var req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = function (evt) {
        var db = evt.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = function (evt) {
        resolve(evt.target.result);
      };
      req.onerror = function () {
        reject(req.error || new Error('Failed to open IndexedDB'));
      };
    });
  }

  function idbGet(key) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE_NAME, 'readonly');
        var store = tx.objectStore(STORE_NAME);
        var req = store.get(key);
        req.onsuccess = function () {
          db.close();
          resolve(req.result || null);
        };
        req.onerror = function () {
          db.close();
          reject(req.error);
        };
      });
    });
  }

  function idbSet(key, val) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE_NAME, 'readwrite');
        var store = tx.objectStore(STORE_NAME);
        var req = store.put(val, key);
        tx.oncomplete = function () {
          db.close();
          resolve();
        };
        tx.onerror = function () {
          db.close();
          reject(tx.error || req.error);
        };
      });
    });
  }

  function lsGet() {
    try {
      var raw = localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function lsSet(state) {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  function normalizeLoadedState(raw) {
    var Ledger = root.FatiLedger;
    var base = Ledger.createEmptyState();
    if (!raw || typeof raw !== 'object') return null;

    var merged = {
      version: 1,
      settings: Object.assign({}, base.settings, raw.settings || {}),
      auth: raw.auth && typeof raw.auth === 'object' ? { owner: raw.auth.owner || null } : { owner: null },
      categories: Array.isArray(raw.categories) ? raw.categories : [],
      products: Array.isArray(raw.products) ? raw.products : [],
      batches: Array.isArray(raw.batches) ? raw.batches : [],
      purchases: Array.isArray(raw.purchases) ? raw.purchases : [],
      sales: Array.isArray(raw.sales) ? raw.sales : [],
      adjustments: Array.isArray(raw.adjustments) ? raw.adjustments : [],
      imports: Array.isArray(raw.imports) ? raw.imports : []
    };
    merged.settings.language = merged.settings.language === 'am' ? 'am' : 'en';

    merged.settings.hasExampleData = Boolean(
      merged.products.some(function (p) { return p.isExample; }) ||
      merged.sales.some(function (s) { return s.isExample; }) ||
      merged.purchases.some(function (p) { return p.isExample; })
    );

    return merged;
  }

  function loadState() {
    return idbGet(STATE_KEY)
      .then(function (data) {
        if (data) return normalizeLoadedState(data);
        var ls = lsGet();
        return ls ? normalizeLoadedState(ls) : null;
      })
      .catch(function () {
        var ls = lsGet();
        return ls ? normalizeLoadedState(ls) : null;
      });
  }

  function saveState(state) {
    lsSet(state);
    return idbSet(STATE_KEY, state).catch(function () {
      // localStorage already attempted as fallback
      return Promise.resolve();
    });
  }

  function validateBackupObject(obj) {
    if (!obj || typeof obj !== 'object') {
      return { ok: false, error: 'This file does not look like a Fati Mini-Market backup.' };
    }
    var payload = obj.data && obj.app === 'Fati Mini-Market' ? obj.data : obj;
    if (
      !payload.settings ||
      !Array.isArray(payload.categories) ||
      !Array.isArray(payload.products) ||
      !Array.isArray(payload.batches) ||
      !Array.isArray(payload.purchases) ||
      !Array.isArray(payload.sales)
    ) {
      return {
        ok: false,
        error: 'This backup file is missing required shop records (categories, products, batches, purchases, or sales).'
      };
    }
    var normalized = normalizeLoadedState(payload);
    normalized.settings.initialized = true;
    return { ok: true, state: normalized };
  }

  function buildBackupPayload(state) {
    return {
      app: 'Fati Mini-Market',
      backupVersion: 1,
      exportedAt: new Date().toISOString(),
      data: state
    };
  }

  root.FatiStorage = {
    loadState: loadState,
    saveState: saveState,
    validateBackupObject: validateBackupObject,
    buildBackupPayload: buildBackupPayload
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
