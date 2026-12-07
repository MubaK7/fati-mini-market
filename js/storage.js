(function (root) {
  'use strict';

  var DB_NAME = 'fati_mini_market_db';
  var DB_VERSION = 1;
  var STORE_NAME = 'shop_store';
  var LEGACY_STATE_KEY = 'shop_state_v1';
  var LEGACY_LS_KEY = 'fati_mini_market_state_v1';
  var ACCOUNTS_KEY = 'fati_accounts_v2';
  var USER_KEY_PREFIX = 'fati_shop_user_';
  var LEGACY_UNCLAIMED_KEY = 'fati_legacy_unclaimed_v1';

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

  function idbDelete(key) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE_NAME, 'readwrite');
        var store = tx.objectStore(STORE_NAME);
        var req = store.delete(key);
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

  function lsGetKey(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function lsSetKey(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) {
      return false;
    }
  }

  function lsRemoveKey(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      // ignore
    }
  }

  function getValue(key) {
    return idbGet(key)
      .then(function (data) {
        if (data !== null && data !== undefined) return data;
        return lsGetKey(key);
      })
      .catch(function () {
        return lsGetKey(key);
      });
  }

  function setValue(key, val) {
    lsSetKey(key, val);
    return idbSet(key, val).catch(function () {
      return Promise.resolve();
    });
  }

  function deleteValue(key) {
    lsRemoveKey(key);
    return idbDelete(key).catch(function () {
      return Promise.resolve();
    });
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

  function loadLegacyRaw() {
    return idbGet(LEGACY_STATE_KEY)
      .then(function (data) {
        if (data) return data;
        return lsGetKey(LEGACY_LS_KEY);
      })
      .catch(function () {
        return lsGetKey(LEGACY_LS_KEY);
      });
  }

  function loadAccounts() {
    var Auth = root.FatiAuth;
    return getValue(ACCOUNTS_KEY).then(function (existing) {
      if (existing && Array.isArray(existing.users)) {
        return existing;
      }
      // First time on v2 multi-user storage: check if legacy single-user shop exists
      return loadLegacyRaw().then(function (legacyRaw) {
        var accounts = Auth.createEmptyAccounts();
        var legacyState = legacyRaw ? normalizeLoadedState(legacyRaw) : null;
        if (!legacyState) {
          return setValue(ACCOUNTS_KEY, accounts).then(function () {
            return accounts;
          });
        }
        if (legacyState.auth && legacyState.auth.owner && legacyState.auth.owner.passwordHash) {
          var owner = legacyState.auth.owner;
          if (!owner.shopName) {
            owner.shopName = legacyState.settings.shopName || 'Fati Mini-Market';
          }
          accounts.users.push(owner);
          return setValue(USER_KEY_PREFIX + owner.id, legacyState)
            .then(function () { return setValue(ACCOUNTS_KEY, accounts); })
            .then(function () { return accounts; });
        }
        // Pre-auth shop data: park safely as unclaimed until first user registers
        return setValue(LEGACY_UNCLAIMED_KEY, legacyState)
          .then(function () { return setValue(ACCOUNTS_KEY, accounts); })
          .then(function () { return accounts; });
      });
    });
  }

  function saveAccounts(accounts) {
    return setValue(ACCOUNTS_KEY, accounts);
  }

  function loadUserState(userId) {
    if (!userId) return Promise.resolve(null);
    return getValue(USER_KEY_PREFIX + userId).then(function (raw) {
      return raw ? normalizeLoadedState(raw) : null;
    });
  }

  function saveUserState(userId, state) {
    if (!userId) return Promise.resolve();
    return setValue(USER_KEY_PREFIX + userId, state);
  }

  function deleteUserState(userId) {
    if (!userId) return Promise.resolve();
    return deleteValue(USER_KEY_PREFIX + userId);
  }

  function loadLegacyUnclaimedState() {
    return getValue(LEGACY_UNCLAIMED_KEY).then(function (raw) {
      return raw ? normalizeLoadedState(raw) : null;
    });
  }

  function clearLegacyUnclaimedState() {
    return deleteValue(LEGACY_UNCLAIMED_KEY);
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
    loadAccounts: loadAccounts,
    saveAccounts: saveAccounts,
    loadUserState: loadUserState,
    saveUserState: saveUserState,
    deleteUserState: deleteUserState,
    loadLegacyUnclaimedState: loadLegacyUnclaimedState,
    clearLegacyUnclaimedState: clearLegacyUnclaimedState,
    validateBackupObject: validateBackupObject,
    buildBackupPayload: buildBackupPayload
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
