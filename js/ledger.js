(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.FatiLedger = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var CURRENCIES = [
    { code: 'ETB', label: 'ETB (Ethiopian Birr)' },
    { code: 'USD', label: 'USD (US Dollar)' },
    { code: 'KES', label: 'KES (Kenyan Shilling)' },
    { code: 'EUR', label: 'EUR (Euro)' },
    { code: 'GBP', label: 'GBP (British Pound)' }
  ];

  var _idCounter = 0;
  function createId(prefix) {
    _idCounter += 1;
    var rand = Math.random().toString(36).slice(2, 7);
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + _idCounter + '_' + rand;
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function normalizeText(value) {
    return String(value == null ? '' : value)
      .trim()
      .replace(/\s+/g, ' ')
      .toLowerCase();
  }

  function cleanLabel(value) {
    return String(value == null ? '' : value)
      .trim()
      .replace(/\s+/g, ' ');
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function toLocalDateKey(input) {
    if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input.trim())) {
      return input.trim();
    }
    var d = input ? new Date(input) : new Date();
    if (isNaN(d.getTime())) {
      d = new Date();
    }
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function dateKeyToLocalDate(dateKey) {
    var parts = String(dateKey || '').split('-');
    if (parts.length !== 3) return new Date();
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0, 0);
  }

  function shiftDateKey(dateKey, deltaDays) {
    var d = dateKeyToLocalDate(dateKey);
    d.setDate(d.getDate() + deltaDays);
    return toLocalDateKey(d);
  }

  function formatFriendlyDayHeader(dateKey) {
    var d = dateKeyToLocalDate(dateKey || toLocalDateKey());
    var weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return weekdays[d.getDay()] + ' ' + d.getDate() + ' ' + months[d.getMonth()];
  }

  function formatShortDate(input) {
    var key = toLocalDateKey(input);
    var d = dateKeyToLocalDate(key);
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
  }

  function formatDateTime(isoString) {
    if (!isoString) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(isoString)) {
      return formatShortDate(isoString);
    }
    var d = new Date(isoString);
    if (isNaN(d.getTime())) return String(isoString);
    var hours = d.getHours();
    var mins = pad2(d.getMinutes());
    var ampm = hours >= 12 ? 'PM' : 'AM';
    var h12 = hours % 12 || 12;
    return formatShortDate(d) + ' · ' + h12 + ':' + mins + ' ' + ampm;
  }

  function getDateRange(period, refKey) {
    var todayKey = refKey || toLocalDateKey();
    if (period === 'today') {
      return { startKey: todayKey, endKey: todayKey };
    }
    if (period === 'week') {
      var d = dateKeyToLocalDate(todayKey);
      var day = d.getDay(); // 0=Sun..6=Sat, treat Mon as start of week
      var diffToMon = day === 0 ? -6 : 1 - day;
      return { startKey: shiftDateKey(todayKey, diffToMon), endKey: todayKey };
    }
    if (period === 'month') {
      var parts = todayKey.split('-');
      return { startKey: parts[0] + '-' + parts[1] + '-01', endKey: todayKey };
    }
    return { startKey: '0000-01-01', endKey: '9999-12-31' };
  }

  function roundMoney(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  }

  function formatNumber(value) {
    var num = roundMoney(value || 0);
    var isWhole = Math.abs(num - Math.round(num)) < 0.005;
    return num.toLocaleString('en-US', {
      minimumFractionDigits: isWhole ? 0 : 2,
      maximumFractionDigits: isWhole ? 0 : 2
    });
  }

  function formatMoney(value, currency, opts) {
    var options = opts || {};
    var code = (currency || 'ETB').trim().toUpperCase();
    var numStr = formatNumber(value);
    if (options.includeCode === false) {
      return numStr;
    }
    if (code === 'USD') return '$' + numStr;
    if (code === 'EUR') return '€' + numStr;
    if (code === 'GBP') return '£' + numStr;
    return numStr + ' ' + code;
  }

  function isWholeNonNegative(val) {
    if (val === '' || val === null || val === undefined) return false;
    var n = Number(val);
    return Number.isFinite(n) && Number.isInteger(n) && n >= 0;
  }

  function isWholePositive(val) {
    if (val === '' || val === null || val === undefined) return false;
    var n = Number(val);
    return Number.isFinite(n) && Number.isInteger(n) && n > 0;
  }

  function isNonNegativeNumber(val) {
    if (val === '' || val === null || val === undefined) return false;
    var n = Number(val);
    return Number.isFinite(n) && n >= 0;
  }

  function createEmptyState(overrides) {
    var base = {
      version: 1,
      settings: {
        shopName: 'Fati Mini-Market',
        currency: 'ETB',
        language: 'en',
        theme: 'light',
        initialized: false,
        hasExampleData: false,
        lastBackupAt: null,
        backupReminderDismissedAt: null
      },
      auth: {
        owner: null
      },
      categories: [],
      products: [],
      batches: [],
      purchases: [],
      sales: [],
      adjustments: [],
      imports: []
    };
    if (overrides && overrides.settings) {
      Object.assign(base.settings, overrides.settings);
    }
    return base;
  }

  function getCategoryMap(state) {
    var map = {};
    for (var i = 0; i < state.categories.length; i++) {
      map[state.categories[i].id] = state.categories[i];
    }
    return map;
  }

  function getProductMap(state) {
    var map = {};
    for (var i = 0; i < state.products.length; i++) {
      map[state.products[i].id] = state.products[i];
    }
    return map;
  }

  function getProductBatches(state, productId, onlyWithStock) {
    var list = [];
    for (var i = 0; i < state.batches.length; i++) {
      var b = state.batches[i];
      if (b.productId === productId && (!onlyWithStock || b.qtyRemaining > 0)) {
        list.push(b);
      }
    }
    list.sort(function (a, b) {
      var da = toLocalDateKey(a.dateReceived);
      var db = toLocalDateKey(b.dateReceived);
      if (da !== db) return da < db ? -1 : 1;
      var ca = a.createdAt || a.dateReceived || '';
      var cb = b.createdAt || b.dateReceived || '';
      if (ca !== cb) return ca < cb ? -1 : 1;
      return (a.seq || 0) - (b.seq || 0);
    });
    return list;
  }

  function getProductStock(state, productId) {
    var total = 0;
    for (var i = 0; i < state.batches.length; i++) {
      if (state.batches[i].productId === productId) {
        total += Number(state.batches[i].qtyRemaining || 0);
      }
    }
    return total;
  }

  function getProductStockValue(state, productId) {
    var total = 0;
    for (var i = 0; i < state.batches.length; i++) {
      var b = state.batches[i];
      if (b.productId === productId && b.qtyRemaining > 0) {
        total += b.qtyRemaining * b.costPerUnit;
      }
    }
    return roundMoney(total);
  }

  function isLowStock(product, stockQty) {
    if (!product || product.archived) return false;
    if (product.lowStockAlert === null || product.lowStockAlert === undefined || product.lowStockAlert === '') {
      return false;
    }
    return stockQty <= Number(product.lowStockAlert);
  }

  function hasProductHistory(state, productId) {
    for (var i = 0; i < state.purchases.length; i++) {
      var lines = state.purchases[i].lines || [];
      for (var j = 0; j < lines.length; j++) {
        if (lines[j].productId === productId) return true;
      }
    }
    for (var s = 0; s < state.sales.length; s++) {
      var slines = state.sales[s].lines || [];
      for (var k = 0; k < slines.length; k++) {
        if (slines[k].productId === productId) return true;
      }
    }
    for (var a = 0; a < state.adjustments.length; a++) {
      if (state.adjustments[a].productId === productId) return true;
    }
    return false;
  }

  function addCategory(state, name, opts) {
    var label = cleanLabel(name);
    if (!label) {
      return { ok: false, error: 'Please enter a category name.' };
    }
    var norm = normalizeText(label);
    for (var i = 0; i < state.categories.length; i++) {
      if (normalizeText(state.categories[i].name) === norm) {
        return { ok: false, error: 'Category "' + state.categories[i].name + '" already exists.' };
      }
    }
    var next = clone(state);
    var category = {
      id: (opts && opts.id) || createId('cat'),
      name: label,
      isExample: Boolean(opts && opts.isExample)
    };
    next.categories.push(category);
    return { ok: true, state: next, category: category };
  }

  function renameCategory(state, categoryId, newName) {
    var label = cleanLabel(newName);
    if (!label) {
      return { ok: false, error: 'Please enter a category name.' };
    }
    var norm = normalizeText(label);
    var found = null;
    for (var i = 0; i < state.categories.length; i++) {
      var c = state.categories[i];
      if (c.id === categoryId) {
        found = c;
      } else if (normalizeText(c.name) === norm) {
        return { ok: false, error: 'Another category named "' + c.name + '" already exists.' };
      }
    }
    if (!found) {
      return { ok: false, error: 'Category not found.' };
    }
    var next = clone(state);
    for (var j = 0; j < next.categories.length; j++) {
      if (next.categories[j].id === categoryId) {
        next.categories[j].name = label;
        break;
      }
    }
    return { ok: true, state: next };
  }

  function deleteCategory(state, categoryId) {
    var productsInCat = state.products.filter(function (p) {
      return p.categoryId === categoryId && !p.archived;
    });
    if (productsInCat.length > 0) {
      return {
        ok: false,
        error: 'This category still has ' + productsInCat.length + ' product(s). Move or remove those products first.'
      };
    }
    var archivedInCat = state.products.filter(function (p) {
      return p.categoryId === categoryId && p.archived;
    });
    if (archivedInCat.length > 0) {
      return {
        ok: false,
        error: 'Archived products still use this category so past records stay accurate.'
      };
    }
    var next = clone(state);
    next.categories = next.categories.filter(function (c) {
      return c.id !== categoryId;
    });
    return { ok: true, state: next };
  }

  function addProduct(state, input) {
    var name = cleanLabel(input && input.name);
    if (!name) {
      return { ok: false, error: 'Please enter a product name.' };
    }
    var catMap = getCategoryMap(state);
    if (!input.categoryId || !catMap[input.categoryId]) {
      return { ok: false, error: 'Please choose a category for this product.' };
    }
    if (!isWholeNonNegative(input.quantity)) {
      return { ok: false, error: 'Quantity in stock must be a whole number (0 or more).' };
    }
    if (!isNonNegativeNumber(input.purchaseCost)) {
      return { ok: false, error: 'Purchase cost must be 0 or more.' };
    }
    if (!isNonNegativeNumber(input.sellingPrice)) {
      return { ok: false, error: 'Selling price must be 0 or more.' };
    }
    var alertQty = null;
    if (input.lowStockAlert !== '' && input.lowStockAlert !== null && input.lowStockAlert !== undefined) {
      if (!isWholeNonNegative(input.lowStockAlert)) {
        return { ok: false, error: 'Low-stock alert quantity must be a whole number (0 or more).' };
      }
      alertQty = Number(input.lowStockAlert);
    }

    var norm = normalizeText(name);
    for (var i = 0; i < state.products.length; i++) {
      if (!state.products[i].archived && normalizeText(state.products[i].name) === norm) {
        return { ok: false, error: 'A product named "' + state.products[i].name + '" already exists.' };
      }
    }

    var qty = Number(input.quantity);
    var cost = roundMoney(input.purchaseCost);
    var price = roundMoney(input.sellingPrice);
    var nowIso = (input.date && String(input.date)) || new Date().toISOString();

    var next = clone(state);
    var product = {
      id: input.id || createId('prod'),
      name: name,
      categoryId: input.categoryId,
      latestCost: cost,
      sellingPrice: price,
      lowStockAlert: alertQty,
      archived: false,
      isExample: Boolean(input.isExample),
      createdAt: nowIso,
      updatedAt: nowIso
    };
    next.products.push(product);

    if (qty > 0) {
      next.batches.push({
        id: createId('batch'),
        productId: product.id,
        dateReceived: toLocalDateKey(nowIso),
        createdAt: nowIso,
        seq: next.batches.length + 1,
        qtyReceived: qty,
        qtyRemaining: qty,
        costPerUnit: cost,
        source: input.source || 'opening',
        isExample: Boolean(input.isExample)
      });
    }

    var warning = price < cost ? 'Note: Selling price is lower than purchase cost.' : null;
    return { ok: true, state: next, product: product, warning: warning };
  }

  function updateProduct(state, productId, input) {
    var existing = getProductMap(state)[productId];
    if (!existing) {
      return { ok: false, error: 'Product not found.' };
    }
    var name = cleanLabel(input && input.name);
    if (!name) {
      return { ok: false, error: 'Please enter a product name.' };
    }
    var catMap = getCategoryMap(state);
    if (!input.categoryId || !catMap[input.categoryId]) {
      return { ok: false, error: 'Please choose a category.' };
    }
    if (!isNonNegativeNumber(input.purchaseCost)) {
      return { ok: false, error: 'Purchase cost must be 0 or more.' };
    }
    if (!isNonNegativeNumber(input.sellingPrice)) {
      return { ok: false, error: 'Selling price must be 0 or more.' };
    }
    var alertQty = null;
    if (input.lowStockAlert !== '' && input.lowStockAlert !== null && input.lowStockAlert !== undefined) {
      if (!isWholeNonNegative(input.lowStockAlert)) {
        return { ok: false, error: 'Low-stock alert quantity must be a whole number (0 or more).' };
      }
      alertQty = Number(input.lowStockAlert);
    }

    var norm = normalizeText(name);
    for (var i = 0; i < state.products.length; i++) {
      var p = state.products[i];
      if (p.id !== productId && !p.archived && normalizeText(p.name) === norm) {
        return { ok: false, error: 'Another product named "' + p.name + '" already exists.' };
      }
    }

    var cost = roundMoney(input.purchaseCost);
    var price = roundMoney(input.sellingPrice);
    var next = clone(state);
    for (var j = 0; j < next.products.length; j++) {
      if (next.products[j].id === productId) {
        next.products[j].name = name;
        next.products[j].categoryId = input.categoryId;
        next.products[j].latestCost = cost;
        next.products[j].sellingPrice = price;
        next.products[j].lowStockAlert = alertQty;
        next.products[j].updatedAt = new Date().toISOString();
        break;
      }
    }
    var warning = price < cost ? 'Note: Selling price is lower than purchase cost.' : null;
    return { ok: true, state: next, warning: warning };
  }

  function consumeFifoFromBatches(batches, productId, qtyNeeded) {
    var matching = [];
    for (var i = 0; i < batches.length; i++) {
      if (batches[i].productId === productId && batches[i].qtyRemaining > 0) {
        matching.push(batches[i]);
      }
    }
    matching.sort(function (a, b) {
      var da = toLocalDateKey(a.dateReceived);
      var db = toLocalDateKey(b.dateReceived);
      if (da !== db) return da < db ? -1 : 1;
      var ca = a.createdAt || a.dateReceived || '';
      var cb = b.createdAt || b.dateReceived || '';
      if (ca !== cb) return ca < cb ? -1 : 1;
      return (a.seq || 0) - (b.seq || 0);
    });

    var remainingToTake = qtyNeeded;
    var allocations = [];
    var totalCost = 0;

    for (var j = 0; j < matching.length && remainingToTake > 0; j++) {
      var batch = matching[j];
      var take = Math.min(batch.qtyRemaining, remainingToTake);
      batch.qtyRemaining -= take;
      remainingToTake -= take;
      allocations.push({
        batchId: batch.id,
        qty: take,
        costPerUnit: batch.costPerUnit
      });
      totalCost += take * batch.costPerUnit;
    }

    return {
      ok: remainingToTake === 0,
      allocations: allocations,
      totalCost: roundMoney(totalCost)
    };
  }

  function adjustStock(state, productId, input) {
    var product = getProductMap(state)[productId];
    if (!product) {
      return { ok: false, error: 'Product not found.' };
    }
    if (!isWholeNonNegative(input && input.newQuantity)) {
      return { ok: false, error: 'New stock quantity must be a whole number (0 or more).' };
    }
    var reason = cleanLabel(input && input.reason);
    if (!reason) {
      return { ok: false, error: 'Please write a short reason for changing stock (for example: "Recount" or "Damaged").' };
    }

    var currentStock = getProductStock(state, productId);
    var newQty = Number(input.newQuantity);
    var delta = newQty - currentStock;
    if (delta === 0) {
      return { ok: false, error: 'Stock is already ' + currentStock + '.' };
    }

    var nowIso = (input.date && String(input.date)) || new Date().toISOString();
    var next = clone(state);
    var adjustment = {
      id: createId('adj'),
      productId: productId,
      productNameSnapshot: product.name,
      delta: delta,
      previousQty: currentStock,
      newQty: newQty,
      reason: reason,
      date: nowIso,
      batchAllocations: [],
      isExample: Boolean(input.isExample)
    };

    if (delta > 0) {
      var unitCost = input.costPerUnit !== undefined && input.costPerUnit !== '' && isNonNegativeNumber(input.costPerUnit)
        ? roundMoney(input.costPerUnit)
        : product.latestCost;
      var batchId = createId('batch');
      next.batches.push({
        id: batchId,
        productId: productId,
        dateReceived: toLocalDateKey(nowIso),
        createdAt: nowIso,
        seq: next.batches.length + 1,
        qtyReceived: delta,
        qtyRemaining: delta,
        costPerUnit: unitCost,
        source: 'adjustment',
        adjustmentId: adjustment.id,
        isExample: Boolean(input.isExample)
      });
      adjustment.batchAllocations.push({ batchId: batchId, qty: delta, costPerUnit: unitCost });
    } else {
      var fifo = consumeFifoFromBatches(next.batches, productId, Math.abs(delta));
      if (!fifo.ok) {
        return { ok: false, error: 'Stock cannot go below zero.' };
      }
      adjustment.batchAllocations = fifo.allocations;
    }

    next.adjustments.push(adjustment);
    return { ok: true, state: next, adjustment: adjustment };
  }

  function archiveOrDeleteProduct(state, productId) {
    var product = getProductMap(state)[productId];
    if (!product) {
      return { ok: false, error: 'Product not found.' };
    }
    var next = clone(state);
    if (hasProductHistory(state, productId)) {
      for (var i = 0; i < next.products.length; i++) {
        if (next.products[i].id === productId) {
          next.products[i].archived = true;
          next.products[i].updatedAt = new Date().toISOString();
          break;
        }
      }
      return { ok: true, state: next, action: 'archived' };
    }
    next.products = next.products.filter(function (p) { return p.id !== productId; });
    next.batches = next.batches.filter(function (b) { return b.productId !== productId; });
    return { ok: true, state: next, action: 'deleted' };
  }

  function restoreProduct(state, productId) {
    var product = getProductMap(state)[productId];
    if (!product) {
      return { ok: false, error: 'Product not found.' };
    }
    var norm = normalizeText(product.name);
    for (var i = 0; i < state.products.length; i++) {
      var p = state.products[i];
      if (p.id !== productId && !p.archived && normalizeText(p.name) === norm) {
        return { ok: false, error: 'Cannot restore: an active product named "' + p.name + '" already exists.' };
      }
    }
    var next = clone(state);
    for (var j = 0; j < next.products.length; j++) {
      if (next.products[j].id === productId) {
        next.products[j].archived = false;
        next.products[j].updatedAt = new Date().toISOString();
        break;
      }
    }
    return { ok: true, state: next };
  }

  function recordPurchase(state, input) {
    var lines = (input && input.lines) || [];
    if (!lines.length) {
      return { ok: false, error: 'Please add at least one product to this purchase.' };
    }
    var pMap = getProductMap(state);
    var nowIso = (input && input.date) ? String(input.date) : new Date().toISOString();
    var dateKey = toLocalDateKey(nowIso);
    var note = cleanLabel(input && input.note);

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var prod = pMap[line.productId];
      if (!prod || prod.archived) {
        return { ok: false, error: 'Please choose a valid active product.' };
      }
      if (!isWholePositive(line.qty)) {
        return { ok: false, error: 'Quantity for "' + prod.name + '" must be a whole number greater than 0.' };
      }
      if (!isNonNegativeNumber(line.costPerUnit)) {
        return { ok: false, error: 'Purchase cost for "' + prod.name + '" must be 0 or more.' };
      }
    }

    var next = clone(state);
    var nextPMap = getProductMap(next);
    var purchaseId = (input && input.id) || createId('pur');
    var purchaseLines = [];
    var totalCost = 0;
    var costChanges = [];

    for (var j = 0; j < lines.length; j++) {
      var src = lines[j];
      var product = nextPMap[src.productId];
      var qty = Number(src.qty);
      var cost = roundMoney(src.costPerUnit);
      var lineTotal = roundMoney(qty * cost);
      var batchId = createId('batch');

      if (Math.abs(product.latestCost - cost) >= 0.005) {
        costChanges.push({
          productId: product.id,
          productName: product.name,
          oldCost: product.latestCost,
          newCost: cost
        });
        product.latestCost = cost;
        product.updatedAt = new Date().toISOString();
      }

      next.batches.push({
        id: batchId,
        productId: product.id,
        dateReceived: dateKey,
        createdAt: nowIso,
        seq: next.batches.length + 1,
        qtyReceived: qty,
        qtyRemaining: qty,
        costPerUnit: cost,
        source: 'purchase',
        purchaseId: purchaseId,
        isExample: Boolean(input && input.isExample)
      });

      purchaseLines.push({
        id: createId('pline'),
        productId: product.id,
        productNameSnapshot: product.name,
        qty: qty,
        costPerUnit: cost,
        lineTotal: lineTotal,
        batchId: batchId
      });
      totalCost += lineTotal;
    }

    var purchase = {
      id: purchaseId,
      date: nowIso,
      dateKey: dateKey,
      note: note,
      lines: purchaseLines,
      totalCost: roundMoney(totalCost),
      isExample: Boolean(input && input.isExample),
      createdAt: nowIso
    };
    next.purchases.push(purchase);

    return {
      ok: true,
      state: next,
      purchase: purchase,
      costChanges: costChanges
    };
  }

  function recordSale(state, input) {
    var lines = (input && input.lines) || [];
    if (!lines.length) {
      return { ok: false, error: 'Please add at least one product before saving the sale.' };
    }
    var pMap = getProductMap(state);
    var requestedByProduct = {};

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var prod = pMap[line.productId];
      if (!prod || prod.archived) {
        return { ok: false, error: 'One of the selected products is no longer active.' };
      }
      if (!isWholePositive(line.qty)) {
        return { ok: false, error: 'Quantity for "' + prod.name + '" must be a whole number greater than 0.' };
      }
      if (!isNonNegativeNumber(line.sellingPrice)) {
        return { ok: false, error: 'Selling price for "' + prod.name + '" must be 0 or more.' };
      }
      requestedByProduct[prod.id] = (requestedByProduct[prod.id] || 0) + Number(line.qty);
    }

    var productIds = Object.keys(requestedByProduct);
    for (var pIdx = 0; pIdx < productIds.length; pIdx++) {
      var pid = productIds[pIdx];
      var available = getProductStock(state, pid);
      if (requestedByProduct[pid] > available) {
        return {
          ok: false,
          error: 'Only ' + available + ' ' + pMap[pid].name + ' left in stock.'
        };
      }
    }

    var nowIso = (input && input.date) ? String(input.date) : new Date().toISOString();
    var dateKey = toLocalDateKey(nowIso);
    var next = clone(state);
    var saleLines = [];
    var totalRevenue = 0;
    var totalCostOfGoods = 0;

    for (var j = 0; j < lines.length; j++) {
      var src = lines[j];
      var product = pMap[src.productId];
      var qty = Number(src.qty);
      var price = roundMoney(src.sellingPrice);
      var lineTotal = roundMoney(qty * price);

      var fifo = consumeFifoFromBatches(next.batches, product.id, qty);
      if (!fifo.ok) {
        return {
          ok: false,
          error: 'Only ' + getProductStock(state, product.id) + ' ' + product.name + ' left in stock.'
        };
      }

      var lineProfit = roundMoney(lineTotal - fifo.totalCost);
      saleLines.push({
        id: createId('sline'),
        productId: product.id,
        productNameSnapshot: product.name,
        qty: qty,
        sellingPrice: price,
        lineTotal: lineTotal,
        batchAllocations: fifo.allocations,
        totalCostOfGoods: fifo.totalCost,
        lineProfit: lineProfit
      });

      totalRevenue += lineTotal;
      totalCostOfGoods += fifo.totalCost;
    }

    var roundedRev = roundMoney(totalRevenue);
    var roundedCogs = roundMoney(totalCostOfGoods);
    var sale = {
      id: (input && input.id) || createId('sale'),
      date: nowIso,
      dateKey: dateKey,
      lines: saleLines,
      totalRevenue: roundedRev,
      totalCostOfGoods: roundedCogs,
      totalProfit: roundMoney(roundedRev - roundedCogs),
      isExample: Boolean(input && input.isExample),
      createdAt: nowIso
    };
    next.sales.push(sale);

    return { ok: true, state: next, sale: sale };
  }

  function deleteSale(state, saleId) {
    var target = null;
    for (var i = 0; i < state.sales.length; i++) {
      if (state.sales[i].id === saleId) {
        target = state.sales[i];
        break;
      }
    }
    if (!target) {
      return { ok: false, error: 'Sale record not found.' };
    }
    var next = clone(state);
    var batchMap = {};
    for (var b = 0; b < next.batches.length; b++) {
      batchMap[next.batches[b].id] = next.batches[b];
    }

    for (var l = 0; l < target.lines.length; l++) {
      var allocs = target.lines[l].batchAllocations || [];
      for (var a = 0; a < allocs.length; a++) {
        var alloc = allocs[a];
        if (batchMap[alloc.batchId]) {
          batchMap[alloc.batchId].qtyRemaining += alloc.qty;
        }
      }
    }

    next.sales = next.sales.filter(function (s) { return s.id !== saleId; });
    return { ok: true, state: next };
  }

  function deletePurchase(state, purchaseId) {
    var target = null;
    for (var i = 0; i < state.purchases.length; i++) {
      if (state.purchases[i].id === purchaseId) {
        target = state.purchases[i];
        break;
      }
    }
    if (!target) {
      return { ok: false, error: 'Purchase record not found.' };
    }

    var batchMap = {};
    for (var b = 0; b < state.batches.length; b++) {
      batchMap[state.batches[b].id] = state.batches[b];
    }

    var batchIdsToRemove = {};
    for (var l = 0; l < target.lines.length; l++) {
      var line = target.lines[l];
      var batch = batchMap[line.batchId];
      if (batch) {
        if (batch.qtyRemaining < batch.qtyReceived) {
          return {
            ok: false,
            error: 'Some units of "' + line.productNameSnapshot + '" from this purchase have already been sold or adjusted, so it cannot be deleted without breaking past profit records.'
          };
        }
        batchIdsToRemove[batch.id] = true;
      }
    }

    var next = clone(state);
    next.batches = next.batches.filter(function (bItem) {
      return !batchIdsToRemove[bItem.id];
    });
    next.purchases = next.purchases.filter(function (pItem) {
      return pItem.id !== purchaseId;
    });
    return { ok: true, state: next };
  }

  function getDashboardMetrics(state, todayKey) {
    var today = todayKey || toLocalDateKey();
    var salesTodayRevenue = 0;
    var profitToday = 0;
    var salesTodayCount = 0;

    for (var i = 0; i < state.sales.length; i++) {
      var s = state.sales[i];
      var dk = s.dateKey || toLocalDateKey(s.date);
      if (dk === today) {
        salesTodayRevenue += s.totalRevenue;
        profitToday += s.totalProfit;
        salesTodayCount += 1;
      }
    }

    var purchasesTodaySpend = 0;
    var purchasesTodayCount = 0;
    for (var j = 0; j < state.purchases.length; j++) {
      var p = state.purchases[j];
      var pdk = p.dateKey || toLocalDateKey(p.date);
      if (pdk === today) {
        purchasesTodaySpend += p.totalCost;
        purchasesTodayCount += 1;
      }
    }

    var productsInStockCount = 0;
    var totalUnitsInStock = 0;
    var lowStockProducts = [];

    for (var k = 0; k < state.products.length; k++) {
      var prod = state.products[k];
      if (prod.archived) continue;
      var stock = getProductStock(state, prod.id);
      if (stock > 0) productsInStockCount += 1;
      totalUnitsInStock += stock;
      if (isLowStock(prod, stock)) {
        lowStockProducts.push({
          product: prod,
          stock: stock
        });
      }
    }

    lowStockProducts.sort(function (a, b) {
      if (a.stock !== b.stock) return a.stock - b.stock;
      return a.product.name.localeCompare(b.product.name);
    });

    var last7DaysSales = [];
    for (var offset = -6; offset <= 0; offset++) {
      var dayKey = shiftDateKey(today, offset);
      var dayRev = 0;
      var dayProfit = 0;
      for (var sIdx = 0; sIdx < state.sales.length; sIdx++) {
        var sale = state.sales[sIdx];
        if ((sale.dateKey || toLocalDateKey(sale.date)) === dayKey) {
          dayRev += sale.totalRevenue;
          dayProfit += sale.totalProfit;
        }
      }
      last7DaysSales.push({
        dateKey: dayKey,
        revenue: roundMoney(dayRev),
        profit: roundMoney(dayProfit)
      });
    }

    return {
      todayKey: today,
      salesTodayRevenue: roundMoney(salesTodayRevenue),
      purchasesTodaySpend: roundMoney(purchasesTodaySpend),
      profitToday: roundMoney(profitToday),
      salesTodayCount: salesTodayCount,
      purchasesTodayCount: purchasesTodayCount,
      productsInStockCount: productsInStockCount,
      totalUnitsInStock: totalUnitsInStock,
      lowStockProducts: lowStockProducts,
      last7DaysSales: last7DaysSales
    };
  }

  function getProfitSummary(state, range) {
    var startKey = (range && range.startKey) || '0000-01-01';
    var endKey = (range && range.endKey) || '9999-12-31';

    var totalRevenue = 0;
    var totalCostOfGoods = 0;
    var totalProfit = 0;
    var saleCount = 0;
    var unitsSold = 0;
    var byProductMap = {};
    var pMap = getProductMap(state);

    for (var i = 0; i < state.sales.length; i++) {
      var sale = state.sales[i];
      var dk = sale.dateKey || toLocalDateKey(sale.date);
      if (dk < startKey || dk > endKey) continue;

      saleCount += 1;
      totalRevenue += sale.totalRevenue;
      totalCostOfGoods += sale.totalCostOfGoods;
      totalProfit += sale.totalProfit;

      for (var j = 0; j < sale.lines.length; j++) {
        var line = sale.lines[j];
        unitsSold += line.qty;
        if (!byProductMap[line.productId]) {
          var prod = pMap[line.productId];
          byProductMap[line.productId] = {
            productId: line.productId,
            productName: prod ? prod.name : line.productNameSnapshot,
            archived: prod ? Boolean(prod.archived) : false,
            unitsSold: 0,
            revenue: 0,
            costOfGoods: 0,
            profit: 0
          };
        }
        var entry = byProductMap[line.productId];
        entry.unitsSold += line.qty;
        entry.revenue = roundMoney(entry.revenue + line.lineTotal);
        entry.costOfGoods = roundMoney(entry.costOfGoods + line.totalCostOfGoods);
        entry.profit = roundMoney(entry.profit + line.lineProfit);
      }
    }

    var purchasesSpend = 0;
    for (var p = 0; p < state.purchases.length; p++) {
      var pur = state.purchases[p];
      var pdk = pur.dateKey || toLocalDateKey(pur.date);
      if (pdk >= startKey && pdk <= endKey) {
        purchasesSpend += pur.totalCost;
      }
    }

    var byProduct = Object.keys(byProductMap).map(function (id) {
      return byProductMap[id];
    });
    byProduct.sort(function (a, b) {
      if (b.profit !== a.profit) return b.profit - a.profit;
      return b.revenue - a.revenue;
    });

    return {
      totalRevenue: roundMoney(totalRevenue),
      totalCostOfGoods: roundMoney(totalCostOfGoods),
      totalProfit: roundMoney(totalProfit),
      purchasesSpend: roundMoney(purchasesSpend),
      saleCount: saleCount,
      unitsSold: unitsSold,
      byProduct: byProduct
    };
  }

  function removeExampleData(state) {
    var next = clone(state);
    var realProductIds = {};

    next.sales = next.sales.filter(function (s) { return !s.isExample; });
    next.purchases = next.purchases.filter(function (p) { return !p.isExample; });
    next.adjustments = next.adjustments.filter(function (a) { return !a.isExample; });

    var i;
    for (i = 0; i < next.sales.length; i++) {
      for (var sl = 0; sl < next.sales[i].lines.length; sl++) {
        realProductIds[next.sales[i].lines[sl].productId] = true;
      }
    }
    for (i = 0; i < next.purchases.length; i++) {
      for (var pl = 0; pl < next.purchases[i].lines.length; pl++) {
        realProductIds[next.purchases[i].lines[pl].productId] = true;
      }
    }
    for (i = 0; i < next.adjustments.length; i++) {
      realProductIds[next.adjustments[i].productId] = true;
    }
    for (i = 0; i < next.batches.length; i++) {
      if (!next.batches[i].isExample) {
        realProductIds[next.batches[i].productId] = true;
      }
    }

    var removedProducts = 0;
    var keptPromoted = 0;
    var keptProducts = [];
    var usedCategoryIds = {};

    for (i = 0; i < next.products.length; i++) {
      var prod = next.products[i];
      if (!prod.isExample) {
        keptProducts.push(prod);
        usedCategoryIds[prod.categoryId] = true;
      } else if (realProductIds[prod.id]) {
        prod.isExample = false;
        keptProducts.push(prod);
        usedCategoryIds[prod.categoryId] = true;
        keptPromoted += 1;
      } else {
        removedProducts += 1;
      }
    }
    next.products = keptProducts;

    var keptProductMap = {};
    for (i = 0; i < next.products.length; i++) {
      keptProductMap[next.products[i].id] = true;
    }

    next.batches = next.batches.filter(function (b) {
      if (!b.isExample) return true;
      if (keptProductMap[b.productId]) {
        // Keep only if remaining or referenced by a real sale, else drop untouched example batches?
        // Actually if the product had real sales, keep batches that supported those sales or remaining real stock.
        return realProductIds[b.productId];
      }
      return false;
    });

    for (i = 0; i < next.batches.length; i++) {
      if (next.batches[i].isExample && keptProductMap[next.batches[i].productId]) {
        next.batches[i].isExample = false;
      }
    }

    next.categories = next.categories.filter(function (c) {
      if (!c.isExample) return true;
      if (usedCategoryIds[c.id]) {
        c.isExample = false;
        return true;
      }
      return false;
    });

    next.settings.hasExampleData = false;
    return {
      ok: true,
      state: next,
      removedProducts: removedProducts,
      keptPromoted: keptPromoted
    };
  }

  function buildExcelImportPreview(state, rawRows, meta) {
    var fileInfo = meta || {};
    var existingImport = null;
    if (fileInfo.fingerprint) {
      for (var im = state.imports.length - 1; im >= 0; im--) {
        if (state.imports[im].fingerprint === fileInfo.fingerprint) {
          existingImport = state.imports[im];
          break;
        }
      }
    }

    var catMap = getCategoryMap(state);
    var activeProductsByNormName = {};
    for (var p = 0; p < state.products.length; p++) {
      var prod = state.products[p];
      if (prod.archived) continue;
      activeProductsByNormName[normalizeText(prod.name)] = prod;
    }

    var seenInFile = {};
    var previewRows = [];
    var counts = { newCount: 0, updateCount: 0, errorCount: 0 };

    for (var idx = 0; idx < rawRows.length; idx++) {
      var raw = rawRows[idx] || {};
      var rowNumber = raw.__rowNum || (idx + 2);
      var name = cleanLabel(raw.productName);
      var categoryName = cleanLabel(raw.category);
      var qtyRaw = raw.quantity;
      var costRaw = raw.purchaseCost;
      var priceRaw = raw.sellingPrice;
      var alertRaw = raw.lowStockAlert;

      var errors = [];
      if (!name) errors.push('Product name is missing');
      if (!categoryName) errors.push('Category is missing');

      if (qtyRaw === '' || qtyRaw === null || qtyRaw === undefined) {
        errors.push('Quantity is missing');
      } else if (!isWholeNonNegative(qtyRaw)) {
        errors.push('Quantity must be a whole number (0 or more)');
      }

      if (costRaw === '' || costRaw === null || costRaw === undefined) {
        errors.push('Purchase cost is missing');
      } else if (!isNonNegativeNumber(costRaw)) {
        errors.push('Purchase cost must be a number (0 or more)');
      }

      if (priceRaw === '' || priceRaw === null || priceRaw === undefined) {
        errors.push('Selling price is missing');
      } else if (!isNonNegativeNumber(priceRaw)) {
        errors.push('Selling price must be a number (0 or more)');
      }

      var alertVal = null;
      if (alertRaw !== '' && alertRaw !== null && alertRaw !== undefined) {
        if (!isWholeNonNegative(alertRaw)) {
          errors.push('Low-stock alert must be a whole number (0 or more)');
        } else {
          alertVal = Number(alertRaw);
        }
      }

      var normName = normalizeText(name);
      var normCat = normalizeText(categoryName);

      if (name) {
        if (seenInFile[normName]) {
          errors.push('Duplicate product name in this file (already on row ' + seenInFile[normName] + ')');
        } else {
          seenInFile[normName] = rowNumber;
        }
      }

      var status = 'new';
      var existingProduct = normName ? activeProductsByNormName[normName] : null;
      var oldValues = null;

      if (existingProduct) {
        var existingCatName = catMap[existingProduct.categoryId] ? catMap[existingProduct.categoryId].name : '';
        if (normCat && normalizeText(existingCatName) !== normCat) {
          errors.push('Product "' + existingProduct.name + '" already exists in category "' + existingCatName + '"');
        } else if (errors.length === 0) {
          status = 'update';
          oldValues = {
            productId: existingProduct.id,
            name: existingProduct.name,
            category: existingCatName,
            quantity: getProductStock(state, existingProduct.id),
            purchaseCost: existingProduct.latestCost,
            sellingPrice: existingProduct.sellingPrice,
            lowStockAlert: existingProduct.lowStockAlert
          };
        }
      }

      if (errors.length > 0) {
        status = 'error';
        counts.errorCount += 1;
      } else if (status === 'update') {
        counts.updateCount += 1;
      } else {
        counts.newCount += 1;
      }

      var newValues = {
        name: name,
        category: categoryName,
        quantity: isWholeNonNegative(qtyRaw) ? Number(qtyRaw) : qtyRaw,
        purchaseCost: isNonNegativeNumber(costRaw) ? roundMoney(costRaw) : costRaw,
        sellingPrice: isNonNegativeNumber(priceRaw) ? roundMoney(priceRaw) : priceRaw,
        lowStockAlert: alertVal
      };

      previewRows.push({
        rowNumber: rowNumber,
        status: status,
        errors: errors,
        oldValues: oldValues,
        newValues: newValues
      });
    }

    return {
      fileName: fileInfo.fileName || 'import.xlsx',
      fingerprint: fileInfo.fingerprint || '',
      duplicateWarning: existingImport
        ? 'This file looks like one you already imported on ' + formatDateTime(existingImport.date) + '.'
        : null,
      existingImport: existingImport,
      rows: previewRows,
      counts: counts
    };
  }

  function commitExcelImport(state, preview) {
    if (!preview || !preview.rows) {
      return { ok: false, error: 'Nothing to import.' };
    }
    var validRows = preview.rows.filter(function (r) {
      return r.status === 'new' || r.status === 'update';
    });
    if (validRows.length === 0) {
      return { ok: false, error: 'There are no valid rows to import. Please fix the problems in your file first.' };
    }

    var working = clone(state);
    var nowIso = new Date().toISOString();
    var todayKey = toLocalDateKey(nowIso);
    var importId = createId('imp');

    function ensureCategoryId(catName) {
      var norm = normalizeText(catName);
      for (var i = 0; i < working.categories.length; i++) {
        if (normalizeText(working.categories[i].name) === norm) {
          return working.categories[i].id;
        }
      }
      var res = addCategory(working, catName, { isExample: false });
      working = res.state;
      return res.category.id;
    }

    var addedCount = 0;
    var updatedCount = 0;
    var skippedCount = preview.counts.errorCount;

    for (var i = 0; i < validRows.length; i++) {
      var row = validRows[i];
      var nv = row.newValues;
      var categoryId = ensureCategoryId(nv.category);

      if (row.status === 'new') {
        var addRes = addProduct(working, {
          name: nv.name,
          categoryId: categoryId,
          quantity: nv.quantity,
          purchaseCost: nv.purchaseCost,
          sellingPrice: nv.sellingPrice,
          lowStockAlert: nv.lowStockAlert,
          source: 'import',
          date: nowIso,
          isExample: false
        });
        if (addRes.ok) {
          working = addRes.state;
          addedCount += 1;
        } else {
          skippedCount += 1;
        }
      } else if (row.status === 'update') {
        var prodId = row.oldValues.productId;
        var updRes = updateProduct(working, prodId, {
          name: row.oldValues.name,
          categoryId: categoryId,
          purchaseCost: nv.purchaseCost,
          sellingPrice: nv.sellingPrice,
          lowStockAlert: nv.lowStockAlert
        });
        if (!updRes.ok) {
          skippedCount += 1;
          continue;
        }
        working = updRes.state;

        var oldQty = getProductStock(working, prodId);
        var diff = nv.quantity - oldQty;
        if (diff > 0) {
          working.batches.push({
            id: createId('batch'),
            productId: prodId,
            dateReceived: todayKey,
            createdAt: nowIso,
            seq: working.batches.length + 1,
            qtyReceived: diff,
            qtyRemaining: diff,
            costPerUnit: nv.purchaseCost,
            source: 'import',
            importId: importId,
            isExample: false
          });
        } else if (diff < 0) {
          var adjRes = adjustStock(working, prodId, {
            newQuantity: nv.quantity,
            reason: 'Updated from Excel import (' + preview.fileName + ')',
            date: nowIso
          });
          if (adjRes.ok) {
            working = adjRes.state;
          }
        }
        updatedCount += 1;
      }
    }

    working.imports.push({
      id: importId,
      fileName: preview.fileName,
      fingerprint: preview.fingerprint,
      date: nowIso,
      addedCount: addedCount,
      updatedCount: updatedCount,
      skippedCount: skippedCount
    });

    return {
      ok: true,
      state: working,
      summary: {
        addedCount: addedCount,
        updatedCount: updatedCount,
        skippedCount: skippedCount
      }
    };
  }

  return {
    CURRENCIES: CURRENCIES,
    createId: createId,
    clone: clone,
    normalizeText: normalizeText,
    cleanLabel: cleanLabel,
    toLocalDateKey: toLocalDateKey,
    shiftDateKey: shiftDateKey,
    formatFriendlyDayHeader: formatFriendlyDayHeader,
    formatShortDate: formatShortDate,
    formatDateTime: formatDateTime,
    getDateRange: getDateRange,
    roundMoney: roundMoney,
    formatNumber: formatNumber,
    formatMoney: formatMoney,
    createEmptyState: createEmptyState,
    getCategoryMap: getCategoryMap,
    getProductMap: getProductMap,
    getProductBatches: getProductBatches,
    getProductStock: getProductStock,
    getProductStockValue: getProductStockValue,
    isLowStock: isLowStock,
    hasProductHistory: hasProductHistory,
    addCategory: addCategory,
    renameCategory: renameCategory,
    deleteCategory: deleteCategory,
    addProduct: addProduct,
    updateProduct: updateProduct,
    adjustStock: adjustStock,
    archiveOrDeleteProduct: archiveOrDeleteProduct,
    restoreProduct: restoreProduct,
    recordPurchase: recordPurchase,
    recordSale: recordSale,
    deleteSale: deleteSale,
    deletePurchase: deletePurchase,
    getDashboardMetrics: getDashboardMetrics,
    getProfitSummary: getProfitSummary,
    removeExampleData: removeExampleData,
    buildExcelImportPreview: buildExcelImportPreview,
    commitExcelImport: commitExcelImport
  };
});
