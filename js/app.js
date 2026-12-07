(function () {
  'use strict';

  var Ledger = window.FatiLedger;
  var Auth = window.FatiAuth;
  var DemoData = window.FatiDemoData;
  var Storage = window.FatiStorage;
  var Excel = window.FatiExcel;
  var I18n = window.FatiI18n;

  var ICONS = {
    home: '<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/></svg>',
    sell: '<svg viewBox="0 0 24 24"><path d="M6 7h12l-1 13H7L6 7Z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/></svg>',
    buy: '<svg viewBox="0 0 24 24"><path d="M12 4v12"/><path d="m7 11 5 5 5-5"/><path d="M4 20h16"/></svg>',
    stock: '<svg viewBox="0 0 24 24"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>'
  };

  var accounts = Auth.createEmptyAccounts();
  var currentUserId = null;
  var legacyUnclaimedState = null;
  var state = Ledger.createEmptyState();

  function loadUiPrefs() {
    try {
      var raw = localStorage.getItem('fati_ui_prefs_v1');
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveUiPrefs(language, theme) {
    try {
      localStorage.setItem('fati_ui_prefs_v1', JSON.stringify({ language: language, theme: theme }));
    } catch (e) {
      // ignore
    }
  }

  var ui = {
    route: 'home',
    authTab: 'login', // 'login' | 'register'
    sellTab: 'new',
    sellSearch: '',
    sellCategory: 'all',
    sellDate: Ledger.toLocalDateKey(),
    sellCart: [],
    sellHistoryFilter: 'all',
    sellHistoryStart: Ledger.toLocalDateKey(),
    sellHistoryEnd: Ledger.toLocalDateKey(),

    buyTab: 'new',
    buyDate: Ledger.toLocalDateKey(),
    buyNote: '',
    buyLines: [{ productId: '', qty: '', costPerUnit: '' }],
    buyHistoryFilter: 'all',
    buyHistoryProduct: 'all',
    buyHistoryStart: Ledger.toLocalDateKey(),
    buyHistoryEnd: Ledger.toLocalDateKey(),

    stockTab: 'products',
    stockSearch: '',
    stockCategory: 'all',
    stockFilter: 'active',

    profitPeriod: 'today',
    profitStart: Ledger.toLocalDateKey(),
    profitEnd: Ledger.toLocalDateKey(),

    importPreview: null,
    importResult: null,
    justRegistered: false,
    prefillLoginUsername: '',
    isSaving: false
  };

  function lang() {
    return state.settings.language === 'am' ? 'am' : 'en';
  }

  function t(key, vars) {
    return I18n.t(lang(), key, vars);
  }

  function locErr(msg) {
    return I18n.localizeMessage(lang(), msg);
  }

  function fmtDate(input) {
    var dk = Ledger.toLocalDateKey(input);
    return I18n.formatShortDate(dk, lang());
  }

  function fmtDateTime(isoString) {
    if (!isoString) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(isoString)) {
      return fmtDate(isoString);
    }
    var d = new Date(isoString);
    if (isNaN(d.getTime())) return String(isoString);
    var hours = d.getHours();
    var mins = d.getMinutes() < 10 ? '0' + d.getMinutes() : String(d.getMinutes());
    var ampm = hours >= 12 ? 'PM' : 'AM';
    var h12 = hours % 12 || 12;
    return fmtDate(d) + ' · ' + h12 + ':' + mins + ' ' + ampm;
  }

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message, type) {
    var region = document.getElementById('toast-region');
    if (!region) return;
    var el = document.createElement('div');
    el.className = 'toast toast-' + (type || 'success');
    el.innerHTML = '<span>' + esc(message) + '</span>';
    region.appendChild(el);
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 4200);
  }

  function applyThemeAndLocale() {
    var theme = state.settings.theme === 'dark' ? 'dark' : 'light';
    var curLang = lang();
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('lang', curLang);
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0b1120' : '#1e4fa3');
    }
    var shopTitle = state.settings.shopName || t('appTitleDefault');
    var sideShop = document.getElementById('side-shop-name');
    if (sideShop) sideShop.textContent = shopTitle;
    document.title = shopTitle;

    var brandSub = document.querySelector('.brand-sub');
    if (brandSub) brandSub.textContent = t('dailyShopTracker');
    var devPill = document.querySelector('.device-note-pill');
    if (devPill) devPill.textContent = t('savedOnDevicePill');
    var modalClose = document.getElementById('modal-close-btn');
    if (modalClose) modalClose.setAttribute('aria-label', t('closeDialog'));

    var navMap = {
      home: t('navHome'),
      sell: t('navSell'),
      buy: t('navBuy'),
      stock: t('navStock'),
      more: t('navMore'),
      profit: t('sideProfit'),
      import: t('sideImport'),
      settings: t('sideSettings')
    };
    var navBtns = document.querySelectorAll('[data-nav]');
    for (var i = 0; i < navBtns.length; i++) {
      var btn = navBtns[i];
      var key = btn.getAttribute('data-nav');
      if (!navMap[key]) continue;
      if (btn.classList.contains('side-sub-btn')) {
        btn.textContent = navMap[key];
      } else {
        var labelSpan = btn.querySelector('span:last-child');
        if (labelSpan) labelSpan.textContent = navMap[key];
      }
    }
  }

  function commitState(nextState) {
    state = nextState;
    saveUiPrefs(state.settings.language, state.settings.theme);
    applyThemeAndLocale();
    if (!currentUserId) {
      return Promise.resolve();
    }
    var user = Auth.findUserById(accounts, currentUserId);
    var accountsChanged = false;
    if (user && state.settings.shopName && user.shopName !== state.settings.shopName) {
      user.shopName = state.settings.shopName;
      accountsChanged = true;
    }
    var saveShop = Storage.saveUserState(currentUserId, state);
    if (accountsChanged) {
      return Promise.all([saveShop, Storage.saveAccounts(accounts)]);
    }
    return saveShop;
  }

  function navigate(route, opts) {
    ui.route = route;
    if (opts && opts.buyProductId) {
      ui.buyTab = 'new';
      var prod = Ledger.getProductMap(state)[opts.buyProductId];
      ui.buyLines = [{
        productId: opts.buyProductId,
        qty: '',
        costPerUnit: prod ? String(prod.latestCost) : ''
      }];
    }
    if (opts && opts.stockFilter) {
      ui.stockTab = 'products';
      ui.stockFilter = opts.stockFilter;
    }
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function updateNavHighlight() {
    var mainTab = (ui.route === 'profit' || ui.route === 'import' || ui.route === 'settings' || ui.route === 'help')
      ? 'more'
      : ui.route;

    var navBtns = document.querySelectorAll('[data-nav]');
    for (var i = 0; i < navBtns.length; i++) {
      var btn = navBtns[i];
      var target = btn.getAttribute('data-nav');
      if (btn.classList.contains('side-sub-btn')) {
        btn.classList.toggle('active', target === ui.route);
      } else {
        btn.classList.toggle('active', target === mainTab);
      }
    }
  }

  function openModal(title, bodyHtml, options) {
    var backdrop = document.getElementById('modal-backdrop');
    var titleEl = document.getElementById('modal-title');
    var bodyEl = document.getElementById('modal-body');
    var closeBtn = document.getElementById('modal-close-btn');

    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHtml;
    backdrop.classList.remove('hidden');

    var locked = Boolean(options && options.locked);
    closeBtn.classList.toggle('hidden', locked);
    backdrop.dataset.locked = locked ? '1' : '0';
  }

  function closeModal() {
    var backdrop = document.getElementById('modal-backdrop');
    backdrop.classList.add('hidden');
    document.getElementById('modal-body').innerHTML = '';
  }

  function confirmDialog(opts) {
    var html =
      '<p style="margin-top:0">' + esc(opts.message) + '</p>' +
      (opts.warning ? '<div class="banner banner-warn">' + esc(opts.warning) + '</div>' : '') +
      '<div class="modal-actions">' +
      '<button type="button" class="btn btn-secondary" id="confirm-cancel-btn">' + esc(opts.cancelText || t('cancel')) + '</button>' +
      '<button type="button" class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" id="confirm-ok-btn">' + esc(opts.confirmText || t('confirm')) + '</button>' +
      '</div>';

    openModal(opts.title || t('confirm'), html);
    document.getElementById('confirm-cancel-btn').addEventListener('click', closeModal);
    document.getElementById('confirm-ok-btn').addEventListener('click', function () {
      closeModal();
      if (opts.onConfirm) opts.onConfirm();
    });
  }

  function openWelcomeModal() {
    var curLang = lang();
    var html =
      '<div class="sub-tabs" style="margin-bottom:14px">' +
      '<button type="button" class="sub-tab-btn ' + (curLang === 'en' ? 'active' : '') + '" data-wel-lang="en">English</button>' +
      '<button type="button" class="sub-tab-btn ' + (curLang === 'am' ? 'active' : '') + '" data-wel-lang="am">አማርኛ</button>' +
      '</div>' +
      '<p style="margin-top:0">' + esc(t('welcomeIntro')) + '</p>' +
      '<div class="banner banner-info">' + esc(t('welcomeLocalNotice')) + '</div>' +
      '<div class="stack-sm">' +
      '<button type="button" class="btn btn-primary btn-full" id="welcome-load-demo">' + esc(t('welcomeLoadDemo')) + '</button>' +
      '<p class="form-hint" style="margin:0 0 8px">' + esc(t('welcomeLoadDemoHint')) + '</p>' +
      '<button type="button" class="btn btn-secondary btn-full" id="welcome-start-empty">' + esc(t('welcomeStartEmpty')) + '</button>' +
      '</div>';

    openModal(t('welcomeTitle'), html, { locked: true });

    var langBtns = document.querySelectorAll('[data-wel-lang]');
    for (var i = 0; i < langBtns.length; i++) {
      langBtns[i].addEventListener('click', function () {
        state.settings.language = this.getAttribute('data-wel-lang');
        applyThemeAndLocale();
        openWelcomeModal();
      });
    }

    document.getElementById('welcome-load-demo').addEventListener('click', function () {
      var demo = DemoData.buildDemoState(Ledger.toLocalDateKey());
      demo.settings.language = lang();
      commitState(demo).then(function () {
        closeModal();
        showToast(t('toastDemoLoaded'), 'success');
        render();
      });
    });

    document.getElementById('welcome-start-empty').addEventListener('click', function () {
      var empty = Ledger.createEmptyState({ settings: { initialized: true, language: lang() } });
      commitState(empty).then(function () {
        closeModal();
        showToast(t('toastEmptyStarted'), 'success');
        render();
      });
    });
  }

  function renderSparklineSvg(days) {
    if (!days || !days.length) return '';
    var width = 300;
    var height = 52;
    var padX = 6;
    var padY = 8;
    var maxVal = 0;
    for (var i = 0; i < days.length; i++) {
      if (days[i].revenue > maxVal) maxVal = days[i].revenue;
    }
    if (maxVal <= 0) maxVal = 1;

    var points = days.map(function (d, idx) {
      var x = padX + (idx / Math.max(1, days.length - 1)) * (width - padX * 2);
      var y = height - padY - (d.revenue / maxVal) * (height - padY * 2);
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    });

    var linePts = points.map(function (p) { return p.x + ',' + p.y; }).join(' ');
    var areaPts = points[0].x + ',' + height + ' ' + linePts + ' ' + points[points.length - 1].x + ',' + height;
    var last = points[points.length - 1];
    var strokeColor = state.settings.theme === 'dark' ? '#38bdf8' : '#2563eb';
    var gradId = 'sparkGrad_' + state.settings.theme;

    return (
      '<div class="sparkline-wrap">' +
      '<svg class="sparkline-svg" viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + strokeColor + '" stop-opacity="0.28"/>' +
      '<stop offset="100%" stop-color="' + strokeColor + '" stop-opacity="0"/>' +
      '</linearGradient>' +
      '</defs>' +
      '<polygon points="' + areaPts + '" fill="url(#' + gradId + ')"/>' +
      '<polyline points="' + linePts + '" fill="none" stroke="' + strokeColor + '" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="' + last.x + '" cy="' + last.y + '" r="4" fill="' + strokeColor + '"/>' +
      '</svg>' +
      '<div class="sparkline-caption">' + esc(t('last7Days')) + '</div>' +
      '</div>'
    );
  }

  function shouldShowBackupReminder() {
    var hasRealData =
      state.sales.some(function (s) { return !s.isExample; }) ||
      state.purchases.some(function (p) { return !p.isExample; }) ||
      state.products.some(function (p) { return !p.isExample; });
    if (!hasRealData) return false;

    var now = Date.now();
    if (state.settings.backupReminderDismissedAt) {
      var dismissedAge = now - new Date(state.settings.backupReminderDismissedAt).getTime();
      if (dismissedAge < 3 * 24 * 60 * 60 * 1000) return false;
    }
    if (!state.settings.lastBackupAt) return true;
    var backupAge = now - new Date(state.settings.lastBackupAt).getTime();
    return backupAge > 7 * 24 * 60 * 60 * 1000;
  }

  function renderHome(container) {
    var todayKey = Ledger.toLocalDateKey();
    var m = Ledger.getDashboardMetrics(state, todayKey);
    var cur = state.settings.currency;
    var curLang = lang();
    var themeIcon = state.settings.theme === 'dark' ? '☀' : '🌙';
    var themeLabel = state.settings.theme === 'dark' ? t('switchToLight') : t('switchToDark');
    var langNextShort = curLang === 'am' ? 'EN' : 'አማ';
    var langAria = curLang === 'am' ? t('switchLangToEn') : t('switchLangToAm');

    var backupBanner = '';
    if (shouldShowBackupReminder()) {
      backupBanner =
        '<div class="banner banner-warn">' +
        '<div><strong>' + esc(t('backupReminderTitle')) + '</strong><br/>' + esc(t('backupReminderBody')) + '</div>' +
        '<div style="display:flex;gap:6px;flex-shrink:0">' +
        '<button type="button" class="btn btn-sm btn-secondary" id="dash-backup-btn">' + esc(t('backUpNow')) + '</button>' +
        '<button type="button" class="btn btn-sm btn-secondary" id="dash-dismiss-backup">' + esc(t('later')) + '</button>' +
        '</div></div>';
    }

    var lowRowsHtml = '';
    if (state.products.filter(function (p) { return !p.archived; }).length === 0) {
      lowRowsHtml =
        '<div class="empty-state" style="border:none;padding:14px 6px">' +
        '<div class="empty-state-title">' + esc(t('noProductsYetTitle')) + '</div>' +
        '<p style="margin:0 0 10px">' + esc(t('noProductsYetDash')) + '</p>' +
        '<button type="button" class="btn btn-sm btn-soft" id="dash-empty-stock">' + esc(t('addProductsBtn')) + '</button>' +
        '</div>';
    } else if (m.lowStockProducts.length === 0) {
      lowRowsHtml = '<p style="margin:4px 0 0;color:var(--text-soft)">' + esc(t('allStockedUp')) + '</p>';
    } else {
      lowRowsHtml = '<div class="list-rows">' + m.lowStockProducts.map(function (item) {
        return (
          '<button type="button" class="list-row list-row-btn" data-restock-id="' + esc(item.product.id) + '">' +
          '<span><strong>' + esc(item.product.name) + '</strong>' +
          (item.product.isExample ? ' <span class="pill-badge pill-example" style="padding:2px 8px;font-size:0.72rem">' + esc(t('exampleBadge')) + '</span>' : '') +
          '</span>' +
          '<span class="pill-badge ' + (item.stock === 0 ? 'pill-danger' : 'pill-warn') + ' tabular">' + esc(t('nLeft', { count: item.stock })) + '</span>' +
          '</button>'
        );
      }).join('') + '</div>';
    }

    container.innerHTML =
      '<header class="page-header">' +
      '<div>' +
      '<h1 class="page-title">' + esc(state.settings.shopName || t('appTitleDefault')) + '</h1>' +
      '<p class="page-subtitle">' + esc(t('todayPrefix', { date: I18n.formatFriendlyDayHeader(todayKey, curLang) })) + '</p>' +
      '</div>' +
      '<div class="header-actions">' +
      (state.settings.hasExampleData
        ? '<button type="button" class="pill-badge pill-example" id="dash-example-pill" style="border:none">' + esc(t('exampleDataBadge')) + '</button>'
        : '') +
      '<button type="button" class="icon-btn" id="lang-toggle-btn" style="font-size:0.9rem;font-weight:700" aria-label="' + esc(langAria) + '" title="' + esc(langAria) + '">' + esc(langNextShort) + '</button>' +
      '<button type="button" class="icon-btn" id="theme-toggle-btn" aria-label="' + esc(themeLabel) + '" title="' + esc(themeLabel) + '">' + themeIcon + '</button>' +
      '<button type="button" class="btn btn-sm btn-secondary" id="dash-lock-btn" style="min-height:48px" aria-label="' + esc(t('lockShopAria')) + '">' + esc(t('lockShopBtn')) + '</button>' +
      '</div>' +
      '</header>' +

      backupBanner +

      '<div class="hero-actions">' +
      '<button type="button" class="btn btn-primary btn-hero-sale btn-full" id="dash-sell-btn">' + esc(t('recordSaleCta')) + '</button>' +
      '<div class="grid-2">' +
      '<button type="button" class="btn btn-secondary" id="dash-buy-btn">' + esc(t('recordPurchaseCta')) + '</button>' +
      '<button type="button" class="btn btn-secondary" id="dash-stock-btn">' + esc(t('checkStockCta')) + '</button>' +
      '</div>' +
      '</div>' +

      '<h2 class="section-label">' + esc(t('todaySoFar')) + '</h2>' +
      '<div class="stack-md">' +
      '<div class="card">' +
      '<div class="kpi-label">' + esc(t('moneyInToday')) + '</div>' +
      '<div class="kpi-value kpi-value-lg tabular">' +
      esc(Ledger.formatNumber(m.salesTodayRevenue)) +
      '<span class="kpi-currency">' + esc(cur) + '</span>' +
      '</div>' +
      renderSparklineSvg(m.last7DaysSales) +
      '</div>' +

      '<div class="grid-2">' +
      '<div class="card">' +
      '<div class="kpi-label">' + esc(t('spentOnStockToday')) + '</div>' +
      '<div class="kpi-value tabular">' +
      esc(Ledger.formatNumber(m.purchasesTodaySpend)) +
      '<span class="kpi-currency">' + esc(cur) + '</span>' +
      '</div>' +
      '<div class="kpi-hint">' + esc(t('purchasesCountToday', { count: m.purchasesTodayCount })) + '</div>' +
      '</div>' +

      '<div class="card card-profit">' +
      '<div class="kpi-label">' + esc(t('estimatedProfitToday')) + '</div>' +
      '<div class="kpi-value tabular">' +
      esc(Ledger.formatNumber(m.profitToday)) +
      '<span class="kpi-currency">' + esc(cur) + '</span>' +
      '</div>' +
      '<div class="kpi-hint">' + esc(t('profitFormulaHint')) + '</div>' +
      '</div>' +
      '</div>' +

      '<div class="card">' +
      '<div class="card-header-row">' +
      '<h3 class="card-title">' + esc(t('runningLow')) + '</h3>' +
      '<span class="tabular" style="font-size:0.9rem;color:var(--text-muted);font-weight:600">' +
      esc(t('itemsInStockSummary', { units: m.totalUnitsInStock, products: m.productsInStockCount })) +
      '</span>' +
      '</div>' +
      lowRowsHtml +
      '</div>' +
      '</div>';

    document.getElementById('dash-sell-btn').addEventListener('click', function () {
      ui.sellTab = 'new';
      navigate('sell');
    });
    document.getElementById('dash-buy-btn').addEventListener('click', function () {
      ui.buyTab = 'new';
      navigate('buy');
    });
    document.getElementById('dash-stock-btn').addEventListener('click', function () {
      ui.stockTab = 'products';
      navigate('stock');
    });
    document.getElementById('theme-toggle-btn').addEventListener('click', function () {
      var next = Ledger.clone(state);
      next.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
      commitState(next).then(render);
    });
    document.getElementById('lang-toggle-btn').addEventListener('click', function () {
      var next = Ledger.clone(state);
      next.settings.language = lang() === 'am' ? 'en' : 'am';
      commitState(next).then(render);
    });
    document.getElementById('dash-lock-btn').addEventListener('click', function () {
      lockShopSession();
    });

    var exPill = document.getElementById('dash-example-pill');
    if (exPill) {
      exPill.addEventListener('click', function () {
        confirmRemoveExampleData();
      });
    }
    var emptyStockBtn = document.getElementById('dash-empty-stock');
    if (emptyStockBtn) {
      emptyStockBtn.addEventListener('click', function () {
        navigate('stock');
      });
    }
    var restockBtns = container.querySelectorAll('[data-restock-id]');
    for (var r = 0; r < restockBtns.length; r++) {
      restockBtns[r].addEventListener('click', function () {
        navigate('buy', { buyProductId: this.getAttribute('data-restock-id') });
      });
    }
    var dashBackup = document.getElementById('dash-backup-btn');
    if (dashBackup) {
      dashBackup.addEventListener('click', function () {
        performBackupDownload();
      });
    }
    var dashDismiss = document.getElementById('dash-dismiss-backup');
    if (dashDismiss) {
      dashDismiss.addEventListener('click', function () {
        var next = Ledger.clone(state);
        next.settings.backupReminderDismissedAt = new Date().toISOString();
        commitState(next).then(render);
      });
    }
  }

  /* ==================== SELL SCREEN ==================== */

  function getCartQty(productId) {
    for (var i = 0; i < ui.sellCart.length; i++) {
      if (ui.sellCart[i].productId === productId) return Number(ui.sellCart[i].qty || 0);
    }
    return 0;
  }

  function addProductToCart(productId) {
    var prod = Ledger.getProductMap(state)[productId];
    if (!prod || prod.archived) return;
    var avail = Ledger.getProductStock(state, productId);
    var currentInCart = getCartQty(productId);
    if (currentInCart + 1 > avail) {
      showToast(t('onlyNLeft', { count: avail, name: prod.name }), 'error');
      return;
    }
    var found = null;
    for (var i = 0; i < ui.sellCart.length; i++) {
      if (ui.sellCart[i].productId === productId) {
        found = ui.sellCart[i];
        break;
      }
    }
    if (found) {
      found.qty = Number(found.qty || 0) + 1;
    } else {
      ui.sellCart.push({
        productId: productId,
        qty: 1,
        sellingPrice: String(prod.sellingPrice)
      });
    }
    render();
  }

  function renderSell(container) {
    var cur = state.settings.currency;
    var header =
      '<header class="page-header">' +
      '<div>' +
      '<h1 class="page-title">' + esc(t('sellTitle')) + '</h1>' +
      '<p class="page-subtitle">' + esc(t('sellSubtitle')) + '</p>' +
      '</div>' +
      '</header>' +
      '<div class="sub-tabs">' +
      '<button type="button" class="sub-tab-btn ' + (ui.sellTab === 'new' ? 'active' : '') + '" data-sell-tab="new">' + esc(t('tabRecordSale')) + '</button>' +
      '<button type="button" class="sub-tab-btn ' + (ui.sellTab === 'history' ? 'active' : '') + '" data-sell-tab="history">' + esc(t('tabSalesHistory', { count: state.sales.length })) + '</button>' +
      '</div>';

    if (ui.sellTab === 'history') {
      renderSalesHistory(container, header);
      return;
    }

    var activeProducts = state.products.filter(function (p) { return !p.archived; });
    var normSearch = Ledger.normalizeText(ui.sellSearch);
    var filtered = activeProducts.filter(function (p) {
      if (ui.sellCategory !== 'all' && p.categoryId !== ui.sellCategory) return false;
      if (normSearch && Ledger.normalizeText(p.name).indexOf(normSearch) === -1) return false;
      return true;
    });

    var chipsHtml =
      '<div class="chips-row">' +
      '<button type="button" class="chip ' + (ui.sellCategory === 'all' ? 'active' : '') + '" data-sell-cat="all">' + esc(t('all')) + '</button>' +
      state.categories.map(function (c) {
        return '<button type="button" class="chip ' + (ui.sellCategory === c.id ? 'active' : '') + '" data-sell-cat="' + esc(c.id) + '">' + esc(c.name) + '</button>';
      }).join('') +
      '</div>';

    var pickerHtml = '';
    if (activeProducts.length === 0) {
      pickerHtml =
        '<div class="empty-state">' +
        '<div class="empty-state-title">' + esc(t('noProductsToSellTitle')) + '</div>' +
        '<p>' + esc(t('noProductsToSellBody')) + '</p>' +
        '<button type="button" class="btn btn-primary" id="sell-go-stock">' + esc(t('goToStock')) + '</button>' +
        '</div>';
    } else if (filtered.length === 0) {
      pickerHtml =
        '<div class="empty-state">' +
        '<div class="empty-state-title">' + esc(t('noMatchingProductsTitle')) + '</div>' +
        '<p>' + esc(t('noMatchingProductsBody')) + '</p>' +
        '</div>';
    } else {
      pickerHtml = '<div class="product-pick-grid">' + filtered.map(function (p) {
        var stock = Ledger.getProductStock(state, p.id);
        var inCart = getCartQty(p.id);
        var stockClass = stock === 0 ? 'pill-danger' : (Ledger.isLowStock(p, stock) ? 'pill-warn' : 'pill-neutral');
        return (
          '<button type="button" class="pick-card ' + (inCart > 0 ? 'in-cart' : '') + '" data-pick-prod="' + esc(p.id) + '" ' + (stock <= 0 ? 'disabled' : '') + '>' +
          '<div class="pick-card-top">' +
          '<span class="pick-name">' + esc(p.name) + '</span>' +
          (inCart > 0 ? '<span class="pill-badge pill-example tabular">' + esc(t('inSaleCount', { count: inCart })) + '</span>' : '') +
          '</div>' +
          '<div class="pick-meta">' +
          '<strong class="tabular">' + esc(Ledger.formatMoney(p.sellingPrice, cur)) + '</strong>' +
          '<span class="pill-badge ' + stockClass + ' tabular" style="padding:3px 9px;font-size:0.78rem">' +
          esc(stock === 0 ? t('outOfStock') : t('nLeft', { count: stock })) +
          '</span>' +
          '</div>' +
          '</button>'
        );
      }).join('') + '</div>';
    }

    var pMap = Ledger.getProductMap(state);
    var saleTotal = 0;
    var hasStockProblem = false;
    var cartLinesHtml = '';

    if (ui.sellCart.length === 0) {
      cartLinesHtml = '<p style="color:var(--text-soft);margin:4px 0">' + esc(t('tapToBuildSale')) + '</p>';
    } else {
      cartLinesHtml = ui.sellCart.map(function (line, idx) {
        var prod = pMap[line.productId];
        if (!prod) return '';
        var avail = Ledger.getProductStock(state, prod.id);
        var qtyNum = Number(line.qty || 0);
        var priceNum = Number(line.sellingPrice || 0);
        var lineSub = Ledger.roundMoney(qtyNum * priceNum);
        saleTotal += lineSub;
        var overStock = qtyNum > avail;
        if (overStock) hasStockProblem = true;
        var belowCost = priceNum < prod.latestCost;

        return (
          '<div class="cart-line">' +
          '<div class="cart-line-head">' +
          '<div>' +
          '<strong>' + esc(prod.name) + '</strong> ' +
          '<span style="font-size:0.84rem;color:var(--text-soft)">' + esc(t('nInStock', { count: avail })) + '</span>' +
          '</div>' +
          '<button type="button" class="btn btn-sm btn-secondary" data-cart-remove="' + idx + '">' + esc(t('remove')) + '</button>' +
          '</div>' +

          '<div class="stepper-row">' +
          '<div class="stepper">' +
          '<button type="button" class="stepper-btn" data-cart-dec="' + idx + '" aria-label="' + esc(t('decreaseQty')) + '">-</button>' +
          '<input type="number" inputmode="numeric" min="1" step="1" class="stepper-input tabular" data-cart-qty="' + idx + '" value="' + esc(line.qty) + '" aria-label="' + esc(t('qtyFor', { name: prod.name })) + '" />' +
          '<button type="button" class="stepper-btn" data-cart-inc="' + idx + '" aria-label="' + esc(t('increaseQty')) + '">+</button>' +
          '</div>' +

          '<div class="price-mini-wrap">' +
          '<span style="font-size:0.85rem;color:var(--text-soft)">@</span>' +
          '<input type="number" inputmode="decimal" min="0" step="any" class="price-mini-input tabular" data-cart-price="' + idx + '" value="' + esc(line.sellingPrice) + '" aria-label="' + esc(t('priceFor', { name: prod.name })) + '" />' +
          '<strong class="tabular" style="min-width:74px;text-align:right">' + esc(Ledger.formatMoney(lineSub, cur)) + '</strong>' +
          '</div>' +
          '</div>' +

          (overStock ? '<div class="banner banner-error" style="margin:0;padding:8px 12px">' + esc(t('onlyNLeft', { count: avail, name: prod.name })) + '</div>' : '') +
          (!overStock && belowCost ? '<div class="banner banner-warn" style="margin:0;padding:8px 12px">' + esc(t('belowCostWarning', { cost: Ledger.formatMoney(prod.latestCost, cur) })) + '</div>' : '') +
          '</div>'
        );
      }).join('');
    }

    var cartPanel =
      '<section class="card cart-panel" aria-label="' + esc(t('currentSale')) + '">' +
      '<div class="card-header-row">' +
      '<h2 class="card-title">' + esc(t('currentSale')) + '</h2>' +
      (ui.sellCart.length > 0 ? '<button type="button" class="btn btn-sm btn-secondary" id="cart-clear-btn">' + esc(t('clear')) + '</button>' : '') +
      '</div>' +
      cartLinesHtml +
      (ui.sellCart.length > 0
        ? '<div class="sale-total-bar">' +
          '<div class="form-group" style="margin-bottom:0">' +
          '<label class="form-label" for="sell-date-input">' + esc(t('saleDate')) + '</label>' +
          '<input id="sell-date-input" type="date" class="input" value="' + esc(ui.sellDate) + '" />' +
          '</div>' +
          '<div class="total-row">' +
          '<span style="font-weight:700;color:var(--text-muted)">' + esc(t('total')) + '</span>' +
          '<span class="total-amount tabular">' + esc(Ledger.formatMoney(saleTotal, cur)) + '</span>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-full" id="save-sale-btn" ' + (ui.isSaving || hasStockProblem ? 'disabled' : '') + '>' +
          esc(ui.isSaving ? t('saving') : t('saveSale')) +
          '</button>' +
          '</div>'
        : '') +
      '</section>';

    container.innerHTML =
      header +
      '<div class="sell-layout">' +
      '<div>' +
      '<div class="search-wrap">' +
      '<span class="search-icon">' + ICONS.search + '</span>' +
      '<input type="search" id="sell-search-input" class="input" placeholder="' + esc(t('searchProductsPlaceholder')) + '" value="' + esc(ui.sellSearch) + '" aria-label="' + esc(t('searchProductsPlaceholder')) + '" />' +
      '</div>' +
      chipsHtml +
      pickerHtml +
      '</div>' +
      cartPanel +
      '</div>';

    bindSellTabs(container);

    var goStock = document.getElementById('sell-go-stock');
    if (goStock) goStock.addEventListener('click', function () { navigate('stock'); });

    var searchEl = document.getElementById('sell-search-input');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        ui.sellSearch = this.value;
        var pos = this.selectionStart;
        render();
        var nextSearch = document.getElementById('sell-search-input');
        if (nextSearch) {
          nextSearch.focus();
          nextSearch.setSelectionRange(pos, pos);
        }
      });
    }

    var catBtns = container.querySelectorAll('[data-sell-cat]');
    for (var c = 0; c < catBtns.length; c++) {
      catBtns[c].addEventListener('click', function () {
        ui.sellCategory = this.getAttribute('data-sell-cat');
        render();
      });
    }

    var pickBtns = container.querySelectorAll('[data-pick-prod]');
    for (var p = 0; p < pickBtns.length; p++) {
      pickBtns[p].addEventListener('click', function () {
        addProductToCart(this.getAttribute('data-pick-prod'));
      });
    }

    var remBtns = container.querySelectorAll('[data-cart-remove]');
    for (var r = 0; r < remBtns.length; r++) {
      remBtns[r].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-cart-remove'));
        ui.sellCart.splice(idx, 1);
        render();
      });
    }

    var decBtns = container.querySelectorAll('[data-cart-dec]');
    for (var d = 0; d < decBtns.length; d++) {
      decBtns[d].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-cart-dec'));
        var curQty = Number(ui.sellCart[idx].qty || 1);
        if (curQty <= 1) {
          ui.sellCart.splice(idx, 1);
        } else {
          ui.sellCart[idx].qty = curQty - 1;
        }
        render();
      });
    }

    var incBtns = container.querySelectorAll('[data-cart-inc]');
    for (var inc = 0; inc < incBtns.length; inc++) {
      incBtns[inc].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-cart-inc'));
        var line = ui.sellCart[idx];
        var prod = Ledger.getProductMap(state)[line.productId];
        var avail = Ledger.getProductStock(state, line.productId);
        var nextQty = Number(line.qty || 0) + 1;
        if (nextQty > avail) {
          showToast(t('onlyNLeft', { count: avail, name: prod ? prod.name : '' }), 'error');
          return;
        }
        line.qty = nextQty;
        render();
      });
    }

    var qtyInputs = container.querySelectorAll('[data-cart-qty]');
    for (var qi = 0; qi < qtyInputs.length; qi++) {
      qtyInputs[qi].addEventListener('change', function () {
        var idx = Number(this.getAttribute('data-cart-qty'));
        ui.sellCart[idx].qty = this.value;
        render();
      });
    }

    var priceInputs = container.querySelectorAll('[data-cart-price]');
    for (var pi = 0; pi < priceInputs.length; pi++) {
      priceInputs[pi].addEventListener('change', function () {
        var idx = Number(this.getAttribute('data-cart-price'));
        ui.sellCart[idx].sellingPrice = this.value;
        render();
      });
    }

    var clearBtn = document.getElementById('cart-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        ui.sellCart = [];
        render();
      });
    }

    var dateInput = document.getElementById('sell-date-input');
    if (dateInput) {
      dateInput.addEventListener('change', function () {
        ui.sellDate = this.value || Ledger.toLocalDateKey();
      });
    }

    var saveBtn = document.getElementById('save-sale-btn');
    if (saveBtn) {
      saveBtn.addEventListener('click', function () {
        if (ui.isSaving) return;
        ui.isSaving = true;
        saveBtn.disabled = true;

        var todayKey = Ledger.toLocalDateKey();
        var saleDateIso = ui.sellDate === todayKey ? new Date().toISOString() : (ui.sellDate + 'T12:00:00');
        var res = Ledger.recordSale(state, {
          date: saleDateIso,
          lines: ui.sellCart.map(function (l) {
            return {
              productId: l.productId,
              qty: Number(l.qty),
              sellingPrice: Number(l.sellingPrice)
            };
          })
        });

        if (!res.ok) {
          ui.isSaving = false;
          saveBtn.disabled = false;
          showToast(locErr(res.error), 'error');
          return;
        }

        commitState(res.state).then(function () {
          ui.isSaving = false;
          ui.sellCart = [];
          ui.sellDate = Ledger.toLocalDateKey();
          showToast(t('toastSaleSaved', { amount: Ledger.formatMoney(res.sale.totalRevenue, state.settings.currency) }), 'success');
          render();
        });
      });
    }
  }

  function bindSellTabs(container) {
    var tabs = container.querySelectorAll('[data-sell-tab]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        ui.sellTab = this.getAttribute('data-sell-tab');
        render();
      });
    }
  }

  function renderSalesHistory(container, headerHtml) {
    var cur = state.settings.currency;
    var todayKey = Ledger.toLocalDateKey();
    var range = ui.sellHistoryFilter === 'custom'
      ? { startKey: ui.sellHistoryStart, endKey: ui.sellHistoryEnd }
      : Ledger.getDateRange(ui.sellHistoryFilter, todayKey);

    var filteredSales = state.sales
      .filter(function (s) {
        var dk = s.dateKey || Ledger.toLocalDateKey(s.date);
        return dk >= range.startKey && dk <= range.endKey;
      })
      .sort(function (a, b) {
        return a.date < b.date ? 1 : -1;
      });

    var filterLabels = { all: t('allDates'), today: t('today'), week: t('thisWeek'), custom: t('customDates') };
    var filterHtml =
      '<div class="chips-row">' +
      ['all', 'today', 'week', 'custom'].map(function (f) {
        return '<button type="button" class="chip ' + (ui.sellHistoryFilter === f ? 'active' : '') + '" data-sh-filter="' + f + '">' + esc(filterLabels[f]) + '</button>';
      }).join('') +
      '</div>' +
      (ui.sellHistoryFilter === 'custom'
        ? '<div class="grid-2" style="margin-bottom:12px">' +
          '<div class="form-group" style="margin:0"><label class="form-label" for="sh-start">' + esc(t('fromDate')) + '</label><input id="sh-start" type="date" class="input" value="' + esc(ui.sellHistoryStart) + '"/></div>' +
          '<div class="form-group" style="margin:0"><label class="form-label" for="sh-end">' + esc(t('toDate')) + '</label><input id="sh-end" type="date" class="input" value="' + esc(ui.sellHistoryEnd) + '"/></div>' +
          '</div>'
        : '');

    var listHtml = '';
    if (filteredSales.length === 0) {
      listHtml =
        '<div class="empty-state">' +
        '<div class="empty-state-title">' + esc(t('noSalesInPeriodTitle')) + '</div>' +
        '<p>' + esc(t('noSalesInPeriodBody')) + '</p>' +
        '</div>';
    } else {
      listHtml = '<div class="stack-sm">' + filteredSales.map(function (s) {
        var linesHtml = s.lines.map(function (l) {
          return (
            '<div class="history-line-row">' +
            '<span>' + l.qty + ' &times; ' + esc(l.productNameSnapshot) + ' @ ' + esc(Ledger.formatMoney(l.sellingPrice, cur)) + '</span>' +
            '<strong class="tabular">' + esc(Ledger.formatMoney(l.lineTotal, cur)) + '</strong>' +
            '</div>'
          );
        }).join('');

        return (
          '<div class="history-card">' +
          '<div class="history-head">' +
          '<div>' +
          '<strong>' + esc(fmtDateTime(s.date)) + '</strong>' +
          (s.isExample ? ' <span class="pill-badge pill-example" style="padding:2px 8px;font-size:0.72rem">' + esc(t('exampleBadge')) + '</span>' : '') +
          '</div>' +
          '<strong class="tabular" style="font-size:1.1rem">' + esc(Ledger.formatMoney(s.totalRevenue, cur)) + '</strong>' +
          '</div>' +
          '<div class="history-lines">' + linesHtml + '</div>' +
          '<div class="history-foot">' +
          '<span style="font-size:0.88rem;color:var(--text-soft)">' + esc(t('estProfitLabel')) + ' <strong class="tabular" style="color:var(--profit-text)">' + esc(Ledger.formatMoney(s.totalProfit, cur)) + '</strong></span>' +
          '<button type="button" class="btn btn-sm btn-danger-outline" data-del-sale="' + esc(s.id) + '">' + esc(t('deleteSaleBtn')) + '</button>' +
          '</div>' +
          '</div>'
        );
      }).join('') + '</div>';
    }

    container.innerHTML = headerHtml + filterHtml + listHtml;
    bindSellTabs(container);

    var fBtns = container.querySelectorAll('[data-sh-filter]');
    for (var i = 0; i < fBtns.length; i++) {
      fBtns[i].addEventListener('click', function () {
        ui.sellHistoryFilter = this.getAttribute('data-sh-filter');
        render();
      });
    }
    var shStart = document.getElementById('sh-start');
    var shEnd = document.getElementById('sh-end');
    if (shStart) shStart.addEventListener('change', function () { ui.sellHistoryStart = this.value; render(); });
    if (shEnd) shEnd.addEventListener('change', function () { ui.sellHistoryEnd = this.value; render(); });

    var delBtns = container.querySelectorAll('[data-del-sale]');
    for (var d = 0; d < delBtns.length; d++) {
      delBtns[d].addEventListener('click', function () {
        var saleId = this.getAttribute('data-del-sale');
        confirmDialog({
          title: t('deleteSaleConfirmTitle'),
          message: t('deleteSaleConfirmMsg'),
          confirmText: t('deleteSaleConfirmBtn'),
          danger: true,
          onConfirm: function () {
            var res = Ledger.deleteSale(state, saleId);
            if (!res.ok) {
              showToast(locErr(res.error), 'error');
              return;
            }
            commitState(res.state).then(function () {
              showToast(t('toastSaleDeleted'), 'success');
              render();
            });
          }
        });
      });
    }
  }

  /* ==================== BUY (PURCHASE) SCREEN ==================== */

  function renderBuy(container) {
    var cur = state.settings.currency;
    var header =
      '<header class="page-header">' +
      '<div>' +
      '<h1 class="page-title">' + esc(t('buyTitle')) + '</h1>' +
      '<p class="page-subtitle">' + esc(t('buySubtitle')) + '</p>' +
      '</div>' +
      '</header>' +
      '<div class="sub-tabs">' +
      '<button type="button" class="sub-tab-btn ' + (ui.buyTab === 'new' ? 'active' : '') + '" data-buy-tab="new">' + esc(t('tabRecordPurchase')) + '</button>' +
      '<button type="button" class="sub-tab-btn ' + (ui.buyTab === 'history' ? 'active' : '') + '" data-buy-tab="history">' + esc(t('tabPurchaseHistory', { count: state.purchases.length })) + '</button>' +
      '</div>';

    if (ui.buyTab === 'history') {
      renderPurchaseHistory(container, header);
      return;
    }

    var activeProducts = state.products
      .filter(function (p) { return !p.archived; })
      .sort(function (a, b) { return a.name.localeCompare(b.name); });

    if (activeProducts.length === 0) {
      container.innerHTML =
        header +
        '<div class="empty-state">' +
        '<div class="empty-state-title">' + esc(t('noProductsYetTitle')) + '</div>' +
        '<p>' + esc(t('noProductsBuyBody')) + '</p>' +
        '<button type="button" class="btn btn-primary" id="buy-go-stock">' + esc(t('addAProduct')) + '</button>' +
        '</div>';
      bindBuyTabs(container);
      document.getElementById('buy-go-stock').addEventListener('click', function () {
        navigate('stock');
      });
      return;
    }

    var pMap = Ledger.getProductMap(state);
    var totalSpend = 0;

    var linesHtml = ui.buyLines.map(function (line, idx) {
      var prod = pMap[line.productId];
      var qtyNum = Number(line.qty || 0);
      var costNum = Number(line.costPerUnit || 0);
      var lineTotal = qtyNum > 0 && costNum >= 0 ? Ledger.roundMoney(qtyNum * costNum) : 0;
      totalSpend += lineTotal;

      var costChanged = prod && line.costPerUnit !== '' && Number.isFinite(costNum) && Math.abs(costNum - prod.latestCost) >= 0.005;

      var optionsHtml = '<option value="">' + esc(t('chooseProductOption')) + '</option>' +
        activeProducts.map(function (p) {
          var st = Ledger.getProductStock(state, p.id);
          return '<option value="' + esc(p.id) + '" ' + (line.productId === p.id ? 'selected' : '') + '>' +
            esc(t('productStockOption', { name: p.name, count: st })) + '</option>';
        }).join('');

      return (
        '<div class="card" style="margin-bottom:12px">' +
        (ui.buyLines.length > 1
          ? '<div class="card-header-row"><strong>' + esc(t('itemNumber', { num: idx + 1 })) + '</strong><button type="button" class="btn btn-sm btn-secondary" data-buy-rem="' + idx + '">' + esc(t('remove')) + '</button></div>'
          : '') +
        '<div class="form-group">' +
        '<label class="form-label" for="buy-prod-' + idx + '">' + esc(t('productLabel')) + '</label>' +
        '<select id="buy-prod-' + idx + '" class="select" data-buy-prod="' + idx + '">' + optionsHtml + '</select>' +
        '</div>' +

        '<div class="grid-2">' +
        '<div class="form-group" style="margin-bottom:0">' +
        '<label class="form-label" for="buy-qty-' + idx + '">' + esc(t('quantityBought')) + '</label>' +
        '<input id="buy-qty-' + idx + '" type="number" inputmode="numeric" min="1" step="1" class="input tabular" placeholder="20" value="' + esc(line.qty) + '" data-buy-qty="' + idx + '" />' +
        '</div>' +

        '<div class="form-group" style="margin-bottom:0">' +
        '<label class="form-label" for="buy-cost-' + idx + '">' + esc(t('costPerUnit', { currency: cur })) + '</label>' +
        '<input id="buy-cost-' + idx + '" type="number" inputmode="decimal" min="0" step="any" class="input tabular" placeholder="85" value="' + esc(line.costPerUnit) + '" data-buy-cost="' + idx + '" />' +
        '</div>' +
        '</div>' +

        (costChanged
          ? '<div class="banner banner-info" style="margin:12px 0 0">' +
            esc(t('costChangedNotice', {
              oldCost: Ledger.formatMoney(prod.latestCost, cur),
              newCost: Ledger.formatMoney(costNum, cur)
            })) +
            '</div>'
          : '') +
        '</div>'
      );
    }).join('');

    container.innerHTML =
      header +
      linesHtml +
      '<button type="button" class="btn btn-secondary btn-full" id="buy-add-line" style="margin-bottom:14px">' + esc(t('addAnotherItem')) + '</button>' +

      '<div class="card">' +
      '<div class="grid-2">' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-date-input">' + esc(t('purchaseDate')) + '</label>' +
      '<input id="buy-date-input" type="date" class="input" value="' + esc(ui.buyDate) + '" />' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="buy-note-input">' + esc(t('supplierNote')) + '</label>' +
      '<input id="buy-note-input" type="text" class="input" placeholder="' + esc(t('supplierNotePlaceholder')) + '" value="' + esc(ui.buyNote) + '" />' +
      '</div>' +
      '</div>' +
      '<div class="total-row" style="margin-bottom:14px">' +
      '<span style="font-weight:700;color:var(--text-muted)">' + esc(t('totalSpentOnStock')) + '</span>' +
      '<span class="total-amount tabular" id="buy-total-display">' + esc(Ledger.formatMoney(totalSpend, cur)) + '</span>' +
      '</div>' +
      '<button type="button" class="btn btn-primary btn-full" id="save-purchase-btn" ' + (ui.isSaving ? 'disabled' : '') + '>' +
      esc(ui.isSaving ? t('saving') : t('savePurchase')) +
      '</button>' +
      '</div>';

    bindBuyTabs(container);

    var prodSelects = container.querySelectorAll('[data-buy-prod]');
    for (var ps = 0; ps < prodSelects.length; ps++) {
      prodSelects[ps].addEventListener('change', function () {
        var idx = Number(this.getAttribute('data-buy-prod'));
        var pid = this.value;
        ui.buyLines[idx].productId = pid;
        var prod = pMap[pid];
        if (prod) {
          ui.buyLines[idx].costPerUnit = String(prod.latestCost);
        }
        render();
      });
    }

    var qtyInputs = container.querySelectorAll('[data-buy-qty]');
    for (var qi = 0; qi < qtyInputs.length; qi++) {
      qtyInputs[qi].addEventListener('input', function () {
        var idx = Number(this.getAttribute('data-buy-qty'));
        ui.buyLines[idx].qty = this.value;
        updateBuyTotalPreview();
      });
    }

    var costInputs = container.querySelectorAll('[data-buy-cost]');
    for (var ci = 0; ci < costInputs.length; ci++) {
      costInputs[ci].addEventListener('input', function () {
        var idx = Number(this.getAttribute('data-buy-cost'));
        ui.buyLines[idx].costPerUnit = this.value;
        updateBuyTotalPreview();
      });
      costInputs[ci].addEventListener('blur', function () {
        render();
      });
    }

    var remBtns = container.querySelectorAll('[data-buy-rem]');
    for (var rb = 0; rb < remBtns.length; rb++) {
      remBtns[rb].addEventListener('click', function () {
        var idx = Number(this.getAttribute('data-buy-rem'));
        ui.buyLines.splice(idx, 1);
        render();
      });
    }

    document.getElementById('buy-add-line').addEventListener('click', function () {
      ui.buyLines.push({ productId: '', qty: '', costPerUnit: '' });
      render();
    });

    document.getElementById('buy-date-input').addEventListener('change', function () {
      ui.buyDate = this.value || Ledger.toLocalDateKey();
    });

    document.getElementById('buy-note-input').addEventListener('input', function () {
      ui.buyNote = this.value;
    });

    document.getElementById('save-purchase-btn').addEventListener('click', function () {
      if (ui.isSaving) return;
      var saveBtn = this;
      ui.isSaving = true;
      saveBtn.disabled = true;

      var todayKey = Ledger.toLocalDateKey();
      var dateIso = ui.buyDate === todayKey ? new Date().toISOString() : (ui.buyDate + 'T10:00:00');
      var res = Ledger.recordPurchase(state, {
        date: dateIso,
        note: ui.buyNote,
        lines: ui.buyLines.map(function (l) {
          return {
            productId: l.productId,
            qty: l.qty === '' ? NaN : Number(l.qty),
            costPerUnit: l.costPerUnit === '' ? NaN : Number(l.costPerUnit)
          };
        })
      });

      if (!res.ok) {
        ui.isSaving = false;
        saveBtn.disabled = false;
        showToast(locErr(res.error), 'error');
        return;
      }

      commitState(res.state).then(function () {
        ui.isSaving = false;
        ui.buyLines = [{ productId: '', qty: '', costPerUnit: '' }];
        ui.buyNote = '';
        ui.buyDate = Ledger.toLocalDateKey();
        var msg = t('toastPurchaseSaved', { amount: Ledger.formatMoney(res.purchase.totalCost, state.settings.currency) });
        if (res.costChanges && res.costChanges.length > 0) {
          msg += t('toastCostUpdated');
        }
        showToast(msg, 'success');
        render();
      });
    });
  }

  function updateBuyTotalPreview() {
    var total = 0;
    for (var i = 0; i < ui.buyLines.length; i++) {
      var q = Number(ui.buyLines[i].qty || 0);
      var c = Number(ui.buyLines[i].costPerUnit || 0);
      if (q > 0 && c >= 0) total += q * c;
    }
    var el = document.getElementById('buy-total-display');
    if (el) el.textContent = Ledger.formatMoney(total, state.settings.currency);
  }

  function bindBuyTabs(container) {
    var tabs = container.querySelectorAll('[data-buy-tab]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        ui.buyTab = this.getAttribute('data-buy-tab');
        render();
      });
    }
  }

  function renderPurchaseHistory(container, headerHtml) {
    var cur = state.settings.currency;
    var todayKey = Ledger.toLocalDateKey();
    var range = ui.buyHistoryFilter === 'custom'
      ? { startKey: ui.buyHistoryStart, endKey: ui.buyHistoryEnd }
      : Ledger.getDateRange(ui.buyHistoryFilter, todayKey);

    var filtered = state.purchases
      .filter(function (p) {
        var dk = p.dateKey || Ledger.toLocalDateKey(p.date);
        if (dk < range.startKey || dk > range.endKey) return false;
        if (ui.buyHistoryProduct !== 'all') {
          return p.lines.some(function (l) { return l.productId === ui.buyHistoryProduct; });
        }
        return true;
      })
      .sort(function (a, b) { return a.date < b.date ? 1 : -1; });

    var productOpts = '<option value="all">' + esc(t('allProducts')) + '</option>' +
      state.products.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).map(function (p) {
        return '<option value="' + esc(p.id) + '" ' + (ui.buyHistoryProduct === p.id ? 'selected' : '') + '>' + esc(p.name) + '</option>';
      }).join('');

    var filterLabels = { all: t('allDates'), today: t('today'), week: t('thisWeek'), custom: t('customDates') };
    var filterHtml =
      '<div class="chips-row">' +
      ['all', 'today', 'week', 'custom'].map(function (f) {
        return '<button type="button" class="chip ' + (ui.buyHistoryFilter === f ? 'active' : '') + '" data-bh-filter="' + f + '">' + esc(filterLabels[f]) + '</button>';
      }).join('') +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="bh-product-filter">' + esc(t('filterByProduct')) + '</label>' +
      '<select id="bh-product-filter" class="select">' + productOpts + '</select>' +
      '</div>' +
      (ui.buyHistoryFilter === 'custom'
        ? '<div class="grid-2" style="margin-bottom:12px">' +
          '<div class="form-group" style="margin:0"><label class="form-label" for="bh-start">' + esc(t('fromDate')) + '</label><input id="bh-start" type="date" class="input" value="' + esc(ui.buyHistoryStart) + '"/></div>' +
          '<div class="form-group" style="margin:0"><label class="form-label" for="bh-end">' + esc(t('toDate')) + '</label><input id="bh-end" type="date" class="input" value="' + esc(ui.buyHistoryEnd) + '"/></div>' +
          '</div>'
        : '');

    var listHtml = '';
    if (filtered.length === 0) {
      listHtml =
        '<div class="empty-state">' +
        '<div class="empty-state-title">' + esc(t('noPurchasesTitle')) + '</div>' +
        '<p>' + esc(t('noPurchasesBody')) + '</p>' +
        '</div>';
    } else {
      listHtml = '<div class="stack-sm">' + filtered.map(function (p) {
        var linesHtml = p.lines.map(function (l) {
          return (
            '<div class="history-line-row">' +
            '<span>' + l.qty + ' &times; ' + esc(l.productNameSnapshot) + ' @ ' + esc(Ledger.formatMoney(l.costPerUnit, cur)) + '</span>' +
            '<strong class="tabular">' + esc(Ledger.formatMoney(l.lineTotal, cur)) + '</strong>' +
            '</div>'
          );
        }).join('');

        return (
          '<div class="history-card">' +
          '<div class="history-head">' +
          '<div>' +
          '<strong>' + esc(fmtDate(p.date)) + '</strong>' +
          (p.note ? '<div style="font-size:0.86rem;color:var(--text-soft)">' + esc(p.note) + '</div>' : '') +
          (p.isExample ? ' <span class="pill-badge pill-example" style="padding:2px 8px;font-size:0.72rem;margin-top:4px">' + esc(t('exampleBadge')) + '</span>' : '') +
          '</div>' +
          '<strong class="tabular" style="font-size:1.08rem">' + esc(Ledger.formatMoney(p.totalCost, cur)) + '</strong>' +
          '</div>' +
          '<div class="history-lines">' + linesHtml + '</div>' +
          '<div class="history-foot">' +
          '<span style="font-size:0.84rem;color:var(--text-soft)">' + esc(t('addedToBatches')) + '</span>' +
          '<button type="button" class="btn btn-sm btn-danger-outline" data-del-pur="' + esc(p.id) + '">' + esc(t('deletePurchaseBtn')) + '</button>' +
          '</div>' +
          '</div>'
        );
      }).join('') + '</div>';
    }

    container.innerHTML = headerHtml + filterHtml + listHtml;
    bindBuyTabs(container);

    var fBtns = container.querySelectorAll('[data-bh-filter]');
    for (var i = 0; i < fBtns.length; i++) {
      fBtns[i].addEventListener('click', function () {
        ui.buyHistoryFilter = this.getAttribute('data-bh-filter');
        render();
      });
    }
    document.getElementById('bh-product-filter').addEventListener('change', function () {
      ui.buyHistoryProduct = this.value;
      render();
    });
    var bhStart = document.getElementById('bh-start');
    var bhEnd = document.getElementById('bh-end');
    if (bhStart) bhStart.addEventListener('change', function () { ui.buyHistoryStart = this.value; render(); });
    if (bhEnd) bhEnd.addEventListener('change', function () { ui.buyHistoryEnd = this.value; render(); });

    var delBtns = container.querySelectorAll('[data-del-pur]');
    for (var d = 0; d < delBtns.length; d++) {
      delBtns[d].addEventListener('click', function () {
        var purId = this.getAttribute('data-del-pur');
        confirmDialog({
          title: t('deletePurchaseConfirmTitle'),
          message: t('deletePurchaseConfirmMsg'),
          confirmText: t('deletePurchaseConfirmBtn'),
          danger: true,
          onConfirm: function () {
            var res = Ledger.deletePurchase(state, purId);
            if (!res.ok) {
              showToast(locErr(res.error), 'error');
              return;
            }
            commitState(res.state).then(function () {
              showToast(t('toastPurchaseDeleted'), 'success');
              render();
            });
          }
        });
      });
    }
  }

  /* ==================== STOCK SCREEN ==================== */

  function renderStock(container) {
    var header =
      '<header class="page-header">' +
      '<div>' +
      '<h1 class="page-title">' + esc(t('stockTitle')) + '</h1>' +
      '<p class="page-subtitle">' + esc(t('stockSubtitle')) + '</p>' +
      '</div>' +
      '<div class="header-actions">' +
      '<button type="button" class="btn btn-primary btn-sm" id="stock-add-prod-btn">' + esc(t('addProductBtn')) + '</button>' +
      '</div>' +
      '</header>' +
      '<div class="sub-tabs">' +
      '<button type="button" class="sub-tab-btn ' + (ui.stockTab === 'products' ? 'active' : '') + '" data-stock-tab="products">' + esc(t('tabProducts')) + '</button>' +
      '<button type="button" class="sub-tab-btn ' + (ui.stockTab === 'categories' ? 'active' : '') + '" data-stock-tab="categories">' + esc(t('tabCategories', { count: state.categories.length })) + '</button>' +
      '<button type="button" class="sub-tab-btn ' + (ui.stockTab === 'log' ? 'active' : '') + '" data-stock-tab="log">' + esc(t('tabStockLog')) + '</button>' +
      '</div>';

    if (ui.stockTab === 'categories') {
      renderCategoriesTab(container, header);
      return;
    }
    if (ui.stockTab === 'log') {
      renderStockLogTab(container, header);
      return;
    }

    var cur = state.settings.currency;
    var catMap = Ledger.getCategoryMap(state);
    var normSearch = Ledger.normalizeText(ui.stockSearch);

    var filtered = state.products.filter(function (p) {
      var stock = Ledger.getProductStock(state, p.id);
      if (ui.stockFilter === 'archived') {
        if (!p.archived) return false;
      } else {
        if (p.archived) return false;
        if (ui.stockFilter === 'low' && !Ledger.isLowStock(p, stock)) return false;
        if (ui.stockFilter === 'out' && stock !== 0) return false;
      }
      if (ui.stockCategory !== 'all' && p.categoryId !== ui.stockCategory) return false;
      if (normSearch && Ledger.normalizeText(p.name).indexOf(normSearch) === -1) return false;
      return true;
    }).sort(function (a, b) {
      return a.name.localeCompare(b.name);
    });

    var sfLabels = {
      active: t('filterActive'),
      low: t('filterLow'),
      out: t('filterOut'),
      archived: t('filterArchived')
    };

    var filtersHtml =
      '<div class="search-wrap">' +
      '<span class="search-icon">' + ICONS.search + '</span>' +
      '<input type="search" id="stock-search-input" class="input" placeholder="' + esc(t('searchProductsPlaceholder')) + '" value="' + esc(ui.stockSearch) + '" />' +
      '</div>' +
      '<div class="chips-row">' +
      ['active', 'low', 'out', 'archived'].map(function (f) {
        return '<button type="button" class="chip ' + (ui.stockFilter === f ? 'active' : '') + '" data-sf="' + f + '">' + esc(sfLabels[f]) + '</button>';
      }).join('') +
      '</div>' +
      '<div class="chips-row">' +
      '<button type="button" class="chip ' + (ui.stockCategory === 'all' ? 'active' : '') + '" data-sc="all">' + esc(t('allCategories')) + '</button>' +
      state.categories.map(function (c) {
        return '<button type="button" class="chip ' + (ui.stockCategory === c.id ? 'active' : '') + '" data-sc="' + esc(c.id) + '">' + esc(c.name) + '</button>';
      }).join('') +
      '</div>';

    var listHtml = '';
    if (filtered.length === 0) {
      listHtml =
        '<div class="empty-state">' +
        '<div class="empty-state-title">' + esc(t('noProductsMatchViewTitle')) + '</div>' +
        '<p>' + esc(t('noProductsMatchViewBody')) + '</p>' +
        '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
        '<button type="button" class="btn btn-primary btn-sm" id="empty-add-prod">' + esc(t('addProductBtn')) + '</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="empty-import-excel">' + esc(t('importFromExcelBtn')) + '</button>' +
        '</div></div>';
    } else {
      listHtml = '<div class="grid-auto">' + filtered.map(function (p) {
        var stock = Ledger.getProductStock(state, p.id);
        var catName = catMap[p.categoryId] ? catMap[p.categoryId].name : t('uncategorized');
        var isLow = Ledger.isLowStock(p, stock);
        var pillClass = stock === 0 ? 'pill-danger' : (isLow ? 'pill-warn' : 'pill-success');

        return (
          '<article class="product-card">' +
          '<div class="product-card-top">' +
          '<div>' +
          '<div class="product-title">' + esc(p.name) + '</div>' +
          '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">' +
          '<span class="pill-badge pill-neutral" style="padding:3px 9px;font-size:0.78rem">' + esc(catName) + '</span>' +
          (p.isExample ? '<span class="pill-badge pill-example" style="padding:3px 9px;font-size:0.78rem">' + esc(t('exampleBadge')) + '</span>' : '') +
          '</div></div>' +
          '<span class="pill-badge ' + pillClass + ' tabular">' + esc(t('nLeft', { count: stock })) + '</span>' +
          '</div>' +

          '<div class="product-metrics">' +
          '<div><div class="metric-cell-label">' + esc(t('sellingPriceLabel')) + '</div><div class="metric-cell-val tabular">' + esc(Ledger.formatMoney(p.sellingPrice, cur)) + '</div></div>' +
          '<div><div class="metric-cell-label">' + esc(t('latestCostLabel')) + '</div><div class="metric-cell-val tabular">' + esc(Ledger.formatMoney(p.latestCost, cur)) + '</div></div>' +
          '<div><div class="metric-cell-label">' + esc(t('alertAtLabel')) + '</div><div class="metric-cell-val tabular">' + esc(p.lowStockAlert !== null && p.lowStockAlert !== undefined ? p.lowStockAlert : t('alertOff')) + '</div></div>' +
          '</div>' +

          (p.archived
            ? '<div class="product-actions"><button type="button" class="btn btn-sm btn-primary" data-restore-prod="' + esc(p.id) + '">' + esc(t('restoreProduct')) + '</button></div>'
            : '<div class="product-actions">' +
              '<button type="button" class="btn btn-sm btn-secondary" data-edit-prod="' + esc(p.id) + '">' + esc(t('edit')) + '</button>' +
              '<button type="button" class="btn btn-sm btn-secondary" data-adj-prod="' + esc(p.id) + '">' + esc(t('adjustStock')) + '</button>' +
              '<button type="button" class="btn btn-sm btn-soft" data-buy-prod-btn="' + esc(p.id) + '">' + esc(t('buyQuickBtn')) + '</button>' +
              '<button type="button" class="btn btn-sm btn-danger-outline" data-del-prod="' + esc(p.id) + '">' + esc(t('remove')) + '</button>' +
              '</div>') +
          '</article>'
        );
      }).join('') + '</div>';
    }

    container.innerHTML = header + filtersHtml + listHtml;
    bindStockHeaderAndTabs(container);

    var searchEl = document.getElementById('stock-search-input');
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        ui.stockSearch = this.value;
        var pos = this.selectionStart;
        render();
        var next = document.getElementById('stock-search-input');
        if (next) {
          next.focus();
          next.setSelectionRange(pos, pos);
        }
      });
    }

    var sfBtns = container.querySelectorAll('[data-sf]');
    for (var s = 0; s < sfBtns.length; s++) {
      sfBtns[s].addEventListener('click', function () {
        ui.stockFilter = this.getAttribute('data-sf');
        render();
      });
    }
    var scBtns = container.querySelectorAll('[data-sc]');
    for (var c = 0; c < scBtns.length; c++) {
      scBtns[c].addEventListener('click', function () {
        ui.stockCategory = this.getAttribute('data-sc');
        render();
      });
    }

    var emptyAdd = document.getElementById('empty-add-prod');
    if (emptyAdd) emptyAdd.addEventListener('click', function () { openProductFormModal(null); });
    var emptyImp = document.getElementById('empty-import-excel');
    if (emptyImp) emptyImp.addEventListener('click', function () { navigate('import'); });

    var editBtns = container.querySelectorAll('[data-edit-prod]');
    for (var e = 0; e < editBtns.length; e++) {
      editBtns[e].addEventListener('click', function () {
        openProductFormModal(this.getAttribute('data-edit-prod'));
      });
    }

    var adjBtns = container.querySelectorAll('[data-adj-prod]');
    for (var a = 0; a < adjBtns.length; a++) {
      adjBtns[a].addEventListener('click', function () {
        openAdjustStockModal(this.getAttribute('data-adj-prod'));
      });
    }

    var buyBtns = container.querySelectorAll('[data-buy-prod-btn]');
    for (var b = 0; b < buyBtns.length; b++) {
      buyBtns[b].addEventListener('click', function () {
        navigate('buy', { buyProductId: this.getAttribute('data-buy-prod-btn') });
      });
    }

    var delBtns = container.querySelectorAll('[data-del-prod]');
    for (var d = 0; d < delBtns.length; d++) {
      delBtns[d].addEventListener('click', function () {
        var pid = this.getAttribute('data-del-prod');
        var prod = Ledger.getProductMap(state)[pid];
        var hasHist = Ledger.hasProductHistory(state, pid);
        confirmDialog({
          title: hasHist ? t('archiveTitle', { name: prod.name }) : t('deleteProductTitle', { name: prod.name }),
          message: hasHist ? t('archiveMsg') : t('deleteProductMsg'),
          confirmText: hasHist ? t('archiveConfirmBtn') : t('deleteConfirmBtn'),
          danger: true,
          onConfirm: function () {
            var res = Ledger.archiveOrDeleteProduct(state, pid);
            if (!res.ok) {
              showToast(locErr(res.error), 'error');
              return;
            }
            commitState(res.state).then(function () {
              showToast(res.action === 'archived' ? t('toastProductArchived') : t('toastProductDeleted'), 'success');
              render();
            });
          }
        });
      });
    }

    var restBtns = container.querySelectorAll('[data-restore-prod]');
    for (var rp = 0; rp < restBtns.length; rp++) {
      restBtns[rp].addEventListener('click', function () {
        var res = Ledger.restoreProduct(state, this.getAttribute('data-restore-prod'));
        if (!res.ok) {
          showToast(locErr(res.error), 'error');
          return;
        }
        commitState(res.state).then(function () {
          showToast(t('toastProductRestored'), 'success');
          render();
        });
      });
    }
  }

  function bindStockHeaderAndTabs(container) {
    document.getElementById('stock-add-prod-btn').addEventListener('click', function () {
      openProductFormModal(null);
    });
    var tabs = container.querySelectorAll('[data-stock-tab]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        ui.stockTab = this.getAttribute('data-stock-tab');
        render();
      });
    }
  }

  function renderCategoriesTab(container, headerHtml) {
    var counts = {};
    for (var i = 0; i < state.products.length; i++) {
      var p = state.products[i];
      if (!p.archived) counts[p.categoryId] = (counts[p.categoryId] || 0) + 1;
    }

    var addCard =
      '<div class="card" style="margin-bottom:14px">' +
      '<div class="form-group" style="margin-bottom:10px">' +
      '<label class="form-label" for="new-cat-input">' + esc(t('newCategoryLabel')) + '</label>' +
      '<div style="display:flex;gap:8px">' +
      '<input id="new-cat-input" type="text" class="input" placeholder="' + esc(t('newCategoryPlaceholder')) + '" />' +
      '<button type="button" class="btn btn-primary" id="add-cat-btn" style="flex-shrink:0">' + esc(t('addBtn')) + '</button>' +
      '</div></div></div>';

    var listHtml = '';
    if (state.categories.length === 0) {
      listHtml =
        '<div class="empty-state">' +
        '<div class="empty-state-title">' + esc(t('noCategoriesTitle')) + '</div>' +
        '<p>' + esc(t('noCategoriesBody')) + '</p>' +
        '</div>';
    } else {
      listHtml = '<div class="stack-sm">' + state.categories.map(function (c) {
        var n = counts[c.id] || 0;
        return (
          '<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px">' +
          '<div>' +
          '<strong>' + esc(c.name) + '</strong>' +
          '<div style="font-size:0.86rem;color:var(--text-soft)">' + esc(t('activeProductsCount', { count: n })) + '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px">' +
          '<button type="button" class="btn btn-sm btn-secondary" data-ren-cat="' + esc(c.id) + '">' + esc(t('rename')) + '</button>' +
          '<button type="button" class="btn btn-sm btn-danger-outline" data-del-cat="' + esc(c.id) + '">' + esc(t('delete')) + '</button>' +
          '</div>' +
          '</div>'
        );
      }).join('') + '</div>';
    }

    container.innerHTML = headerHtml + addCard + listHtml;
    bindStockHeaderAndTabs(container);

    document.getElementById('add-cat-btn').addEventListener('click', function () {
      var val = document.getElementById('new-cat-input').value;
      var res = Ledger.addCategory(state, val);
      if (!res.ok) {
        showToast(locErr(res.error), 'error');
        return;
      }
      commitState(res.state).then(function () {
        showToast(t('toastCategoryAdded', { name: res.category.name }), 'success');
        render();
      });
    });

    var renBtns = container.querySelectorAll('[data-ren-cat]');
    for (var r = 0; r < renBtns.length; r++) {
      renBtns[r].addEventListener('click', function () {
        var cid = this.getAttribute('data-ren-cat');
        var cat = Ledger.getCategoryMap(state)[cid];
        openModal(t('renameCategoryTitle'),
          '<div class="form-group">' +
          '<label class="form-label" for="ren-cat-input">' + esc(t('categoryNameLabel')) + '</label>' +
          '<input id="ren-cat-input" type="text" class="input" value="' + esc(cat.name) + '" />' +
          '</div>' +
          '<div class="modal-actions">' +
          '<button type="button" class="btn btn-secondary" id="ren-cat-cancel">' + esc(t('cancel')) + '</button>' +
          '<button type="button" class="btn btn-primary" id="ren-cat-save">' + esc(t('save')) + '</button>' +
          '</div>'
        );
        document.getElementById('ren-cat-cancel').addEventListener('click', closeModal);
        document.getElementById('ren-cat-save').addEventListener('click', function () {
          var res = Ledger.renameCategory(state, cid, document.getElementById('ren-cat-input').value);
          if (!res.ok) {
            showToast(locErr(res.error), 'error');
            return;
          }
          commitState(res.state).then(function () {
            closeModal();
            showToast(t('toastCategoryRenamed'), 'success');
            render();
          });
        });
      });
    }

    var delBtns = container.querySelectorAll('[data-del-cat]');
    for (var d = 0; d < delBtns.length; d++) {
      delBtns[d].addEventListener('click', function () {
        var cid = this.getAttribute('data-del-cat');
        var cat = Ledger.getCategoryMap(state)[cid];
        confirmDialog({
          title: t('deleteCategoryTitle', { name: cat.name }),
          message: t('deleteCategoryMsg'),
          confirmText: t('deleteCategoryBtn'),
          danger: true,
          onConfirm: function () {
            var res = Ledger.deleteCategory(state, cid);
            if (!res.ok) {
              showToast(locErr(res.error), 'error');
              return;
            }
            commitState(res.state).then(function () {
              showToast(t('toastCategoryDeleted'), 'success');
              render();
            });
          }
        });
      });
    }
  }

  function renderStockLogTab(container, headerHtml) {
    var sorted = state.adjustments.slice().sort(function (a, b) {
      return a.date < b.date ? 1 : -1;
    });
    var body = '';
    if (sorted.length === 0) {
      body =
        '<div class="empty-state">' +
        '<div class="empty-state-title">' + esc(t('noAdjustmentsTitle')) + '</div>' +
        '<p>' + esc(t('noAdjustmentsBody')) + '</p>' +
        '</div>';
    } else {
      body = '<div class="stack-sm">' + sorted.map(function (a) {
        var sign = a.delta > 0 ? '+' + a.delta : String(a.delta);
        return (
          '<div class="history-card">' +
          '<div class="history-head">' +
          '<div><strong>' + esc(a.productNameSnapshot) + '</strong><div style="font-size:0.84rem;color:var(--text-soft)">' + esc(fmtDateTime(a.date)) + '</div></div>' +
          '<span class="pill-badge ' + (a.delta > 0 ? 'pill-success' : 'pill-warn') + ' tabular">' + sign + ' (' + a.previousQty + ' &rarr; ' + a.newQty + ')</span>' +
          '</div>' +
          '<div style="font-size:0.92rem;color:var(--text-muted)">' + esc(t('reasonPrefix', { reason: a.reason })) + '</div>' +
          '</div>'
        );
      }).join('') + '</div>';
    }
    container.innerHTML = headerHtml + body;
    bindStockHeaderAndTabs(container);
  }

  function openProductFormModal(productId) {
    var existing = productId ? Ledger.getProductMap(state)[productId] : null;
    if (state.categories.length === 0) {
      showToast(t('toastCreateCategoryFirst'), 'warn');
      ui.stockTab = 'categories';
      navigate('stock');
      return;
    }

    var cur = state.settings.currency;
    var catOpts = state.categories.map(function (c) {
      var sel = existing ? existing.categoryId === c.id : false;
      return '<option value="' + esc(c.id) + '" ' + (sel ? 'selected' : '') + '>' + esc(c.name) + '</option>';
    }).join('');

    var html =
      '<div class="form-group">' +
      '<label class="form-label" for="pf-name">' + esc(t('productNameLabel')) + '</label>' +
      '<input id="pf-name" type="text" class="input" placeholder="' + esc(t('productNamePlaceholder')) + '" value="' + esc(existing ? existing.name : '') + '" />' +
      '</div>' +

      '<div class="form-group">' +
      '<label class="form-label" for="pf-cat">' + esc(t('categoryLabel')) + '</label>' +
      '<select id="pf-cat" class="select">' + catOpts + '</select>' +
      '</div>' +

      (!existing
        ? '<div class="form-group">' +
          '<label class="form-label" for="pf-qty">' + esc(t('qtyInStockNowLabel')) + '</label>' +
          '<input id="pf-qty" type="number" inputmode="numeric" min="0" step="1" class="input tabular" value="0" />' +
          '</div>'
        : '<div class="banner banner-info">' + esc(t('editStockHint')) + '</div>') +

      '<div class="grid-2">' +
      '<div class="form-group">' +
      '<label class="form-label" for="pf-cost">' + esc(t('purchaseCostLabel', { currency: cur })) + '</label>' +
      '<input id="pf-cost" type="number" inputmode="decimal" min="0" step="any" class="input tabular" value="' + esc(existing ? existing.latestCost : '') + '" placeholder="0" />' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="pf-price">' + esc(t('sellingPriceModalLabel', { currency: cur })) + '</label>' +
      '<input id="pf-price" type="number" inputmode="decimal" min="0" step="any" class="input tabular" value="' + esc(existing ? existing.sellingPrice : '') + '" placeholder="0" />' +
      '</div>' +
      '</div>' +

      '<div class="form-group">' +
      '<label class="form-label" for="pf-alert">' + esc(t('lowStockAlertLabel')) + '</label>' +
      '<input id="pf-alert" type="number" inputmode="numeric" min="0" step="1" class="input tabular" value="' + esc(existing && existing.lowStockAlert !== null && existing.lowStockAlert !== undefined ? existing.lowStockAlert : '') + '" placeholder="5" />' +
      '<span class="form-hint">' + esc(t('lowStockAlertHint')) + '</span>' +
      '</div>' +

      '<div class="modal-actions">' +
      '<button type="button" class="btn btn-secondary" id="pf-cancel">' + esc(t('cancel')) + '</button>' +
      '<button type="button" class="btn btn-primary" id="pf-save">' + esc(existing ? t('saveChanges') : t('addAProduct')) + '</button>' +
      '</div>';

    openModal(existing ? t('editProductTitle') : t('addProductTitle'), html);
    document.getElementById('pf-cancel').addEventListener('click', closeModal);
    document.getElementById('pf-save').addEventListener('click', function () {
      var payload = {
        name: document.getElementById('pf-name').value,
        categoryId: document.getElementById('pf-cat').value,
        purchaseCost: document.getElementById('pf-cost').value,
        sellingPrice: document.getElementById('pf-price').value,
        lowStockAlert: document.getElementById('pf-alert').value
      };
      var res;
      if (existing) {
        res = Ledger.updateProduct(state, existing.id, payload);
      } else {
        payload.quantity = document.getElementById('pf-qty').value;
        res = Ledger.addProduct(state, payload);
      }
      if (!res.ok) {
        showToast(locErr(res.error), 'error');
        return;
      }
      commitState(res.state).then(function () {
        closeModal();
        showToast(existing ? t('toastProductUpdated') : t('toastProductAdded'), 'success');
        if (res.warning) showToast(locErr(res.warning), 'warn');
        render();
      });
    });
  }

  function openAdjustStockModal(productId) {
    var prod = Ledger.getProductMap(state)[productId];
    if (!prod) return;
    var currentStock = Ledger.getProductStock(state, productId);

    var html =
      '<p style="margin-top:0">' + esc(t('currentStockFor', { name: prod.name, count: currentStock })) + '</p>' +
      '<div class="form-group">' +
      '<label class="form-label" for="adj-qty">' + esc(t('correctStockQtyLabel')) + '</label>' +
      '<input id="adj-qty" type="number" inputmode="numeric" min="0" step="1" class="input tabular" value="' + currentStock + '" />' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="adj-reason">' + esc(t('reasonForChangeLabel')) + '</label>' +
      '<input id="adj-reason" type="text" class="input" placeholder="' + esc(t('reasonPlaceholder')) + '" />' +
      '</div>' +
      '<div class="modal-actions">' +
      '<button type="button" class="btn btn-secondary" id="adj-cancel">' + esc(t('cancel')) + '</button>' +
      '<button type="button" class="btn btn-primary" id="adj-save">' + esc(t('updateStockBtn')) + '</button>' +
      '</div>';

    openModal(t('adjustStockTitle'), html);
    document.getElementById('adj-cancel').addEventListener('click', closeModal);
    document.getElementById('adj-save').addEventListener('click', function () {
      var res = Ledger.adjustStock(state, productId, {
        newQuantity: document.getElementById('adj-qty').value,
        reason: document.getElementById('adj-reason').value
      });
      if (!res.ok) {
        showToast(locErr(res.error), 'error');
        return;
      }
      commitState(res.state).then(function () {
        closeModal();
        showToast(t('toastStockAdjusted'), 'success');
        render();
      });
    });
  }

  /* ==================== MORE HUB & SUB-SCREENS ==================== */

  function renderMore(container) {
    container.innerHTML =
      '<header class="page-header">' +
      '<div>' +
      '<h1 class="page-title">' + esc(t('moreTitle')) + '</h1>' +
      '<p class="page-subtitle">' + esc(t('moreSubtitle')) + '</p>' +
      '</div>' +
      '</header>' +

      '<div class="stack-sm">' +
      '<button type="button" class="more-menu-card" id="more-profit-btn">' +
      '<div><div class="more-menu-title">' + esc(t('moreProfitTitle')) + '</div><div class="more-menu-desc">' + esc(t('moreProfitDesc')) + '</div></div>' +
      '<span aria-hidden="true" style="font-size:1.3rem;color:var(--text-soft)">&rsaquo;</span>' +
      '</button>' +

      '<button type="button" class="more-menu-card" id="more-import-btn">' +
      '<div><div class="more-menu-title">' + esc(t('moreImportTitle')) + '</div><div class="more-menu-desc">' + esc(t('moreImportDesc')) + '</div></div>' +
      '<span aria-hidden="true" style="font-size:1.3rem;color:var(--text-soft)">&rsaquo;</span>' +
      '</button>' +

      '<button type="button" class="more-menu-card" id="more-settings-btn">' +
      '<div><div class="more-menu-title">' + esc(t('moreSettingsTitle')) + '</div><div class="more-menu-desc">' + esc(t('moreSettingsDesc')) + '</div></div>' +
      '<span aria-hidden="true" style="font-size:1.3rem;color:var(--text-soft)">&rsaquo;</span>' +
      '</button>' +

      '<button type="button" class="more-menu-card" id="more-help-btn">' +
      '<div><div class="more-menu-title">' + esc(t('moreHelpTitle')) + '</div><div class="more-menu-desc">' + esc(t('moreHelpDesc')) + '</div></div>' +
      '<span aria-hidden="true" style="font-size:1.3rem;color:var(--text-soft)">&rsaquo;</span>' +
      '</button>' +
      '</div>' +

      '<div class="banner banner-info" style="margin-top:18px">' +
      '<div><strong>' + esc(t('deviceOnlyTitle')) + '</strong><br/>' + esc(t('deviceOnlyBody')) + '</div>' +
      '</div>';

    document.getElementById('more-profit-btn').addEventListener('click', function () { navigate('profit'); });
    document.getElementById('more-import-btn').addEventListener('click', function () { navigate('import'); });
    document.getElementById('more-settings-btn').addEventListener('click', function () { navigate('settings'); });
    document.getElementById('more-help-btn').addEventListener('click', function () { navigate('help'); });
  }

  function renderSubHeader(title, subtitle) {
    return (
      '<div style="margin-bottom:10px">' +
      '<button type="button" class="btn btn-sm btn-secondary" id="back-to-more-btn">' + esc(t('backToMore')) + '</button>' +
      '</div>' +
      '<header class="page-header">' +
      '<div><h1 class="page-title">' + esc(title) + '</h1>' +
      '<p class="page-subtitle">' + esc(subtitle) + '</p></div>' +
      '</header>'
    );
  }

  function bindBackToMore() {
    var btn = document.getElementById('back-to-more-btn');
    if (btn) btn.addEventListener('click', function () { navigate('more'); });
  }

  /* ==================== PROFIT SCREEN ==================== */

  function renderProfit(container) {
    var cur = state.settings.currency;
    var todayKey = Ledger.toLocalDateKey();
    var range = ui.profitPeriod === 'custom'
      ? { startKey: ui.profitStart, endKey: ui.profitEnd }
      : Ledger.getDateRange(ui.profitPeriod, todayKey);

    var summary = Ledger.getProfitSummary(state, range);
    var pLabels = { today: t('today'), week: t('thisWeek'), month: t('thisMonth'), custom: t('customDates') };

    var periodTabs =
      '<div class="chips-row">' +
      ['today', 'week', 'month', 'custom'].map(function (p) {
        return '<button type="button" class="chip ' + (ui.profitPeriod === p ? 'active' : '') + '" data-prof-p="' + p + '">' + esc(pLabels[p]) + '</button>';
      }).join('') +
      '</div>' +
      (ui.profitPeriod === 'custom'
        ? '<div class="grid-2" style="margin-bottom:14px">' +
          '<div class="form-group" style="margin:0"><label class="form-label" for="prof-start">' + esc(t('fromDate')) + '</label><input id="prof-start" type="date" class="input" value="' + esc(ui.profitStart) + '" /></div>' +
          '<div class="form-group" style="margin:0"><label class="form-label" for="prof-end">' + esc(t('toDate')) + '</label><input id="prof-end" type="date" class="input" value="' + esc(ui.profitEnd) + '" /></div>' +
          '</div>'
        : '');

    var kpis =
      '<div class="stack-md">' +
      '<div class="card">' +
      '<div class="kpi-label">' + esc(t('moneyInRevenue')) + '</div>' +
      '<div class="kpi-value kpi-value-lg tabular">' + esc(Ledger.formatMoney(summary.totalRevenue, cur)) + '</div>' +
      '<div class="kpi-hint">' + esc(t('salesUnitsSummary', { sales: summary.saleCount, units: summary.unitsSold })) + '</div>' +
      '</div>' +

      '<div class="grid-2">' +
      '<div class="card">' +
      '<div class="kpi-label">' + esc(t('costOfItemsSold')) + '</div>' +
      '<div class="kpi-value tabular">' + esc(Ledger.formatMoney(summary.totalCostOfGoods, cur)) + '</div>' +
      '<div class="kpi-hint">' + esc(t('originalBatchCostHint')) + '</div>' +
      '</div>' +
      '<div class="card card-profit">' +
      '<div class="kpi-label">' + esc(t('estimatedProfit')) + '</div>' +
      '<div class="kpi-value tabular">' + esc(Ledger.formatMoney(summary.totalProfit, cur)) + '</div>' +
      '<div class="kpi-hint">' + esc(t('profitFormulaHint')) + '</div>' +
      '</div>' +
      '</div>' +

      '<div class="banner banner-info" style="margin-bottom:0">' +
      '<div><strong>' + esc(t('spentInPeriodTitle', { amount: Ledger.formatMoney(summary.purchasesSpend, cur) })) + '</strong><br/>' +
      esc(t('spentInPeriodBody')) + '</div>' +
      '</div>' +
      '</div>';

    var breakdownHtml = '';
    if (summary.byProduct.length === 0) {
      breakdownHtml =
        '<div class="empty-state" style="margin-top:16px">' +
        '<div class="empty-state-title">' + esc(t('noSalesProfitTitle')) + '</div>' +
        '<p>' + esc(t('noSalesProfitBody')) + '</p>' +
        '</div>';
    } else {
      breakdownHtml =
        '<h2 class="section-label">' + esc(t('profitByProduct')) + '</h2>' +
        '<div class="card" style="padding:0;overflow:hidden">' +
        '<div class="table-scroll" style="border:none">' +
        '<table class="data-table">' +
        '<thead><tr><th>' + esc(t('colProduct')) + '</th><th class="num-col">' + esc(t('colSold')) + '</th><th class="num-col">' + esc(t('colMoneyIn')) + '</th><th class="num-col">' + esc(t('colCost')) + '</th><th class="num-col">' + esc(t('colEstProfit')) + '</th></tr></thead>' +
        '<tbody>' +
        summary.byProduct.map(function (row) {
          return (
            '<tr>' +
            '<td><strong>' + esc(row.productName) + '</strong>' + (row.archived ? ' <span class="pill-badge pill-neutral" style="padding:2px 6px;font-size:0.7rem">' + esc(t('archivedTag')) + '</span>' : '') + '</td>' +
            '<td class="num-col">' + row.unitsSold + '</td>' +
            '<td class="num-col">' + esc(Ledger.formatNumber(row.revenue)) + '</td>' +
            '<td class="num-col">' + esc(Ledger.formatNumber(row.costOfGoods)) + '</td>' +
            '<td class="num-col"><strong style="color:var(--profit-text)">' + esc(Ledger.formatNumber(row.profit)) + '</strong></td>' +
            '</tr>'
          );
        }).join('') +
        '</tbody></table></div></div>';
    }

    container.innerHTML =
      renderSubHeader(t('profitTitle'), t('profitSubtitle')) +
      periodTabs +
      kpis +
      breakdownHtml;

    bindBackToMore();

    var changePassBtn = document.getElementById('btn-change-password');
    if (changePassBtn) {
      changePassBtn.addEventListener('click', openChangePasswordModal);
    }
    var logoutLockBtn = document.getElementById('btn-logout-lock');
    if (logoutLockBtn) {
      logoutLockBtn.addEventListener('click', lockShopSession);
    }

    var pBtns = container.querySelectorAll('[data-prof-p]');
    for (var i = 0; i < pBtns.length; i++) {
      pBtns[i].addEventListener('click', function () {
        ui.profitPeriod = this.getAttribute('data-prof-p');
        render();
      });
    }
    var ps = document.getElementById('prof-start');
    var pe = document.getElementById('prof-end');
    if (ps) ps.addEventListener('change', function () { ui.profitStart = this.value; render(); });
    if (pe) pe.addEventListener('change', function () { ui.profitEnd = this.value; render(); });
  }

  /* ==================== EXCEL IMPORT SCREEN ==================== */

  function renderImport(container) {
    var cur = state.settings.currency;
    var previewHtml = '';

    if (ui.importResult) {
      previewHtml =
        '<div class="banner banner-success">' +
        '<div><strong>' + esc(t('importCompleteTitle')) + '</strong><br/>' +
        esc(t('importSummaryLine', {
          added: ui.importResult.addedCount,
          updated: ui.importResult.updatedCount,
          skipped: ui.importResult.skippedCount
        })) + '</div>' +
        '</div>';
    }

    if (ui.importPreview) {
      var prev = ui.importPreview;
      var validCount = prev.counts.newCount + prev.counts.updateCount;

      var rowsHtml = prev.rows.map(function (r) {
        var badge = r.status === 'new'
          ? '<span class="pill-badge pill-success">' + esc(t('badgeNew')) + '</span>'
          : (r.status === 'update'
            ? '<span class="pill-badge pill-example">' + esc(t('badgeWillUpdate')) + '</span>'
            : '<span class="pill-badge pill-danger">' + esc(t('badgeHasProblem')) + '</span>');

        var detailHtml = '';
        if (r.status === 'error') {
          detailHtml = '<div style="color:var(--danger-text);font-weight:600">' +
            r.errors.map(function (err) {
              return esc(t('rowLabel', { num: r.rowNumber, name: locErr(err) }));
            }).join('<br/>') +
            '</div>';
        } else if (r.status === 'update') {
          var o = r.oldValues;
          var n = r.newValues;
          detailHtml =
            '<div class="diff-box">' +
            '<div class="diff-col">' +
            '<div><strong>' + esc(t('beforeLabel')) + '</strong></div>' +
            '<div>' + esc(t('qtyShort', { val: o.quantity })) + '</div>' +
            '<div>' + esc(t('costShort', { val: Ledger.formatMoney(o.purchaseCost, cur) })) + '</div>' +
            '<div>' + esc(t('priceShort', { val: Ledger.formatMoney(o.sellingPrice, cur) })) + '</div>' +
            '<div>' + esc(t('alertShort', { val: o.lowStockAlert !== null && o.lowStockAlert !== undefined ? o.lowStockAlert : t('alertOff') })) + '</div>' +
            '</div>' +
            '<div class="diff-col">' +
            '<div><strong>' + esc(t('afterLabel')) + '</strong></div>' +
            '<div class="' + (o.quantity !== n.quantity ? 'diff-changed' : '') + '">' + esc(t('qtyShort', { val: n.quantity })) + '</div>' +
            '<div class="' + (o.purchaseCost !== n.purchaseCost ? 'diff-changed' : '') + '">' + esc(t('costShort', { val: Ledger.formatMoney(n.purchaseCost, cur) })) + '</div>' +
            '<div class="' + (o.sellingPrice !== n.sellingPrice ? 'diff-changed' : '') + '">' + esc(t('priceShort', { val: Ledger.formatMoney(n.sellingPrice, cur) })) + '</div>' +
            '<div class="' + (o.lowStockAlert !== n.lowStockAlert ? 'diff-changed' : '') + '">' + esc(t('alertShort', { val: n.lowStockAlert !== null && n.lowStockAlert !== undefined ? n.lowStockAlert : t('alertOff') })) + '</div>' +
            '</div>' +
            '</div>';
        } else {
          var nv = r.newValues;
          detailHtml =
            '<div style="font-size:0.88rem;color:var(--text-muted)">' +
            esc(t('categoryShort', { val: nv.category })) + ' &middot; ' +
            esc(t('qtyShort', { val: nv.quantity })) + ' &middot; ' +
            esc(t('costShort', { val: Ledger.formatMoney(nv.purchaseCost, cur) })) + ' &middot; ' +
            esc(t('priceShort', { val: Ledger.formatMoney(nv.sellingPrice, cur) })) +
            '</div>';
        }

        return (
          '<div class="card" style="padding:12px 14px">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px">' +
          '<strong>' + esc(t('rowLabel', { num: r.rowNumber, name: r.newValues.name || t('missingNamePlaceholder') })) + '</strong>' +
          badge +
          '</div>' +
          detailHtml +
          '</div>'
        );
      }).join('');

      previewHtml +=
        '<div class="card" style="margin-top:14px">' +
        '<div class="card-header-row">' +
        '<h2 class="card-title">' + esc(t('previewTitle', { fileName: prev.fileName })) + '</h2>' +
        '<button type="button" class="btn btn-sm btn-secondary" id="clear-preview-btn">' + esc(t('cancel')) + '</button>' +
        '</div>' +
        (prev.duplicateWarning
          ? '<div class="banner banner-warn"><div><strong>' + esc(t('possibleDuplicateTitle')) + '</strong><br/>' + esc(locErr(prev.duplicateWarning)) + ' ' + esc(t('possibleDuplicateHint')) + '</div></div>'
          : '') +
        '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">' +
        '<span class="pill-badge pill-success">' + esc(t('countNew', { count: prev.counts.newCount })) + '</span>' +
        '<span class="pill-badge pill-example">' + esc(t('countWillUpdate', { count: prev.counts.updateCount })) + '</span>' +
        '<span class="pill-badge pill-danger">' + esc(t('countHasProblem', { count: prev.counts.errorCount })) + '</span>' +
        '</div>' +
        '<div class="stack-sm" style="margin-bottom:14px">' + rowsHtml + '</div>' +
        '<button type="button" class="btn btn-primary btn-full" id="confirm-import-btn" ' + (validCount === 0 || ui.isSaving ? 'disabled' : '') + '>' +
        esc(validCount === 0 ? t('fixProblemsBtn') : t('confirmImportBtn', { count: validCount })) +
        '</button>' +
        '</div>';
    }

    var historyHtml = '';
    if (state.imports.length > 0) {
      historyHtml =
        '<h2 class="section-label">' + esc(t('pastImportsTitle')) + '</h2>' +
        '<div class="stack-sm">' +
        state.imports.slice().reverse().map(function (im) {
          return (
            '<div class="card" style="padding:12px 14px">' +
            '<div style="display:flex;justify-content:space-between;gap:8px">' +
            '<strong>' + esc(im.fileName) + '</strong>' +
            '<span style="font-size:0.84rem;color:var(--text-soft)">' + esc(fmtDateTime(im.date)) + '</span>' +
            '</div>' +
            '<div style="font-size:0.88rem;color:var(--text-muted);margin-top:4px">' +
            esc(t('importSummaryLine', { added: im.addedCount, updated: im.updatedCount, skipped: im.skippedCount })) +
            '</div></div>'
          );
        }).join('') +
        '</div>';
    }

    container.innerHTML =
      renderSubHeader(t('importTitle'), t('importSubtitle')) +
      '<div class="stack-md">' +
      '<div class="card">' +
      '<h2 class="card-title">' + esc(t('importStep1Title')) + '</h2>' +
      '<p style="color:var(--text-muted);margin:6px 0 12px">' + esc(t('importStep1Body')) + '</p>' +
      '<button type="button" class="btn btn-secondary btn-full" id="download-template-btn">' + esc(t('downloadTemplateBtn')) + '</button>' +
      '</div>' +

      '<div class="card">' +
      '<h2 class="card-title">' + esc(t('importStep2Title')) + '</h2>' +
      '<p style="color:var(--text-muted);margin:6px 0 12px">' + esc(t('importStep2Body')) + '</p>' +
      '<input type="file" id="excel-upload-input" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" class="input" style="padding:10px" />' +
      '</div>' +
      '</div>' +
      previewHtml +
      historyHtml;

    bindBackToMore();

    var changePassBtn = document.getElementById('btn-change-password');
    if (changePassBtn) {
      changePassBtn.addEventListener('click', openChangePasswordModal);
    }
    var logoutLockBtn = document.getElementById('btn-logout-lock');
    if (logoutLockBtn) {
      logoutLockBtn.addEventListener('click', lockShopSession);
    }

    document.getElementById('download-template-btn').addEventListener('click', function () {
      Excel.downloadTemplate();
      showToast(t('toastTemplateDownloaded'), 'success');
    });

    document.getElementById('excel-upload-input').addEventListener('change', function () {
      var file = this.files && this.files[0];
      if (!file) return;
      ui.importResult = null;
      var reader = new FileReader();
      reader.onload = function (evt) {
        var parsed = Excel.parseExcelArrayBuffer(evt.target.result);
        if (!parsed.ok) {
          ui.importPreview = null;
          showToast(locErr(parsed.error), 'error');
          render();
          return;
        }
        ui.importPreview = Ledger.buildExcelImportPreview(state, parsed.rows, {
          fileName: file.name,
          fingerprint: parsed.fingerprint
        });
        render();
      };
      reader.onerror = function () {
        showToast(t('toastFileReadError'), 'error');
      };
      reader.readAsArrayBuffer(file);
    });

    var clearPrev = document.getElementById('clear-preview-btn');
    if (clearPrev) {
      clearPrev.addEventListener('click', function () {
        ui.importPreview = null;
        render();
      });
    }

    var confirmBtn = document.getElementById('confirm-import-btn');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', function () {
        if (ui.isSaving || !ui.importPreview) return;
        ui.isSaving = true;
        confirmBtn.disabled = true;

        var res = Ledger.commitExcelImport(state, ui.importPreview);
        if (!res.ok) {
          ui.isSaving = false;
          confirmBtn.disabled = false;
          showToast(locErr(res.error), 'error');
          return;
        }
        commitState(res.state).then(function () {
          ui.isSaving = false;
          ui.importResult = res.summary;
          ui.importPreview = null;
          showToast(t('toastImported', { added: res.summary.addedCount, updated: res.summary.updatedCount }), 'success');
          render();
        });
      });
    }
  }

  /* ==================== SETTINGS & BACKUP ==================== */

  function performBackupDownload() {
    var payload = Storage.buildBackupPayload(state);
    var jsonStr = JSON.stringify(payload, null, 2);
    var blob = new Blob([jsonStr], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'fati-mini-market-backup-' + Ledger.toLocalDateKey() + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    var next = Ledger.clone(state);
    next.settings.lastBackupAt = new Date().toISOString();
    commitState(next).then(function () {
      showToast(t('toastBackupDownloaded'), 'success');
      render();
    });
  }

  function confirmRemoveExampleData() {
    confirmDialog({
      title: t('removeExampleTitle'),
      message: t('removeExampleMsg'),
      confirmText: t('removeExampleConfirmBtn'),
      danger: true,
      onConfirm: function () {
        var res = Ledger.removeExampleData(state);
        commitState(res.state).then(function () {
          var msg = t('toastExampleRemoved', { count: res.removedProducts });
          if (res.keptPromoted > 0) {
            msg += t('toastExampleKeptNote', { count: res.keptPromoted });
          }
          showToast(msg, 'success');
          render();
        });
      }
    });
  }

  function renderSettings(container) {
    var curOptions = Ledger.CURRENCIES.map(function (c) {
      return '<option value="' + esc(c.code) + '" ' + (state.settings.currency === c.code ? 'selected' : '') + '>' + esc(c.label) + '</option>';
    }).join('');
    var isCustomCur = !Ledger.CURRENCIES.some(function (c) { return c.code === state.settings.currency; });

    var langOptions = I18n.LANGUAGES.map(function (l) {
      return '<option value="' + esc(l.code) + '" ' + (lang() === l.code ? 'selected' : '') + '>' + esc(l.label) + '</option>';
    }).join('');

    container.innerHTML =
      renderSubHeader(t('settingsTitle'), t('settingsSubtitle')) +
      '<div class="stack-md">' +

      (Auth.hasOwnerAccount(state)
        ? '<div class="card">' +
          '<h2 class="card-title">' + esc(t('accountCardTitle')) + '</h2>' +
          '<p style="color:var(--text-muted);margin:6px 0 12px">' +
          esc(t('accountOwnerInfo', {
            name: state.auth.owner.fullName,
            username: state.auth.owner.usernameDisplay
          })) +
          '</p>' +
          '<div class="stack-sm">' +
          '<button type="button" class="btn btn-secondary btn-full" id="btn-change-password">' + esc(t('changePasswordBtn')) + '</button>' +
          '<button type="button" class="btn btn-danger-outline btn-full" id="btn-logout-lock">' + esc(t('logoutNowBtn')) + '</button>' +
          '</div></div>'
        : '') +

      '<div class="card">' +
      '<h2 class="card-title">' + esc(t('shopDetailsTitle')) + '</h2>' +
      '<div class="form-group" style="margin-top:12px">' +
      '<label class="form-label" for="set-shop-name">' + esc(t('shopNameLabel')) + '</label>' +
      '<input id="set-shop-name" type="text" class="input" value="' + esc(state.settings.shopName) + '" />' +
      '</div>' +

      '<div class="form-group">' +
      '<label class="form-label" for="set-language">' + esc(t('languageLabel')) + '</label>' +
      '<select id="set-language" class="select">' + langOptions + '</select>' +
      '</div>' +

      '<div class="form-group">' +
      '<label class="form-label" for="set-currency">' + esc(t('currencyLabel')) + '</label>' +
      '<select id="set-currency" class="select">' + curOptions +
      '<option value="__custom__" ' + (isCustomCur ? 'selected' : '') + '>' + esc(t('otherCurrencyOption')) + '</option>' +
      '</select>' +
      '</div>' +

      '<div class="form-group ' + (isCustomCur ? '' : 'hidden') + '" id="custom-cur-wrap">' +
      '<label class="form-label" for="set-custom-cur">' + esc(t('customCurrencyLabel')) + '</label>' +
      '<input id="set-custom-cur" type="text" maxlength="8" class="input" value="' + esc(state.settings.currency) + '" placeholder="' + esc(t('customCurrencyPlaceholder')) + '" />' +
      '</div>' +
      '<p class="form-hint" style="margin:0 0 12px">' + esc(t('currencyNote')) + '</p>' +

      '<div class="form-group">' +
      '<label class="form-label" for="set-theme">' + esc(t('appearanceLabel')) + '</label>' +
      '<select id="set-theme" class="select">' +
      '<option value="light" ' + (state.settings.theme === 'light' ? 'selected' : '') + '>' + esc(t('themeLight')) + '</option>' +
      '<option value="dark" ' + (state.settings.theme === 'dark' ? 'selected' : '') + '>' + esc(t('themeDark')) + '</option>' +
      '</select>' +
      '</div>' +

      '<button type="button" class="btn btn-primary btn-full" id="save-settings-btn">' + esc(t('saveSettingsBtn')) + '</button>' +
      '</div>' +

      '<div class="card">' +
      '<h2 class="card-title">' + esc(t('backupExportTitle')) + '</h2>' +
      '<p style="color:var(--text-muted);margin:6px 0 12px">' +
      esc(state.settings.lastBackupAt
        ? t('lastBackupLabel', { date: fmtDateTime(state.settings.lastBackupAt) })
        : t('noBackupYet')) +
      '</p>' +
      '<div class="stack-sm">' +
      '<button type="button" class="btn btn-primary btn-full" id="btn-backup-json">' + esc(t('downloadBackupBtn')) + '</button>' +
      '<button type="button" class="btn btn-secondary btn-full" id="btn-export-xlsx">' + esc(t('exportExcelBtn')) + '</button>' +
      '<div class="form-group" style="margin:8px 0 0">' +
      '<label class="form-label" for="restore-json-input">' + esc(t('restoreBackupLabel')) + '</label>' +
      '<input id="restore-json-input" type="file" accept=".json,application/json" class="input" style="padding:10px" />' +
      '</div>' +
      '</div></div>' +

      '<div class="card">' +
      '<h2 class="card-title">' + esc(t('exampleDataCardTitle')) + '</h2>' +
      '<p style="color:var(--text-muted);margin:6px 0 12px">' +
      esc(state.settings.hasExampleData ? t('exampleDataActiveDesc') : t('exampleDataEmptyDesc')) +
      '</p>' +
      '<div class="stack-sm">' +
      (state.settings.hasExampleData
        ? '<button type="button" class="btn btn-danger-outline btn-full" id="btn-remove-examples">' + esc(t('removeExampleOnlyBtn')) + '</button>'
        : '') +
      '<button type="button" class="btn btn-secondary btn-full" id="btn-reset-demo">' + esc(t('resetDemoBtn')) + '</button>' +
      '</div></div>' +

      '<div class="banner banner-info">' +
      '<div><strong>' + esc(t('whereDataLivesTitle')) + '</strong><br/>' + esc(t('whereDataLivesBody')) + '</div>' +
      '</div>' +
      '</div>';

    bindBackToMore();

    var changePassBtn = document.getElementById('btn-change-password');
    if (changePassBtn) {
      changePassBtn.addEventListener('click', openChangePasswordModal);
    }
    var logoutLockBtn = document.getElementById('btn-logout-lock');
    if (logoutLockBtn) {
      logoutLockBtn.addEventListener('click', lockShopSession);
    }

    var curSel = document.getElementById('set-currency');
    var customWrap = document.getElementById('custom-cur-wrap');
    curSel.addEventListener('change', function () {
      customWrap.classList.toggle('hidden', this.value !== '__custom__');
    });

    document.getElementById('save-settings-btn').addEventListener('click', function () {
      var shopName = Ledger.cleanLabel(document.getElementById('set-shop-name').value);
      if (!shopName) {
        showToast(t('toastEnterShopName'), 'error');
        return;
      }
      var curCode = curSel.value === '__custom__'
        ? Ledger.cleanLabel(document.getElementById('set-custom-cur').value).toUpperCase()
        : curSel.value;
      if (!curCode) {
        showToast(t('toastEnterCurrency'), 'error');
        return;
      }
      var next = Ledger.clone(state);
      next.settings.shopName = shopName;
      next.settings.language = document.getElementById('set-language').value === 'am' ? 'am' : 'en';
      next.settings.currency = curCode;
      next.settings.theme = document.getElementById('set-theme').value;
      commitState(next).then(function () {
        showToast(t('toastSettingsSaved'), 'success');
        render();
      });
    });

    document.getElementById('btn-backup-json').addEventListener('click', performBackupDownload);
    document.getElementById('btn-export-xlsx').addEventListener('click', function () {
      Excel.downloadShopExport(state);
      showToast(t('toastExcelExported'), 'success');
    });

    document.getElementById('restore-json-input').addEventListener('change', function () {
      var file = this.files && this.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (evt) {
        try {
          var parsed = JSON.parse(evt.target.result);
          var check = Storage.validateBackupObject(parsed);
          if (!check.ok) {
            showToast(locErr(check.error), 'error');
            return;
          }
          confirmDialog({
            title: t('restoreConfirmTitle'),
            message: t('restoreConfirmMsg', { fileName: file.name }),
            warning: t('restoreConfirmWarn'),
            confirmText: t('restoreConfirmBtn'),
            danger: true,
            onConfirm: function () {
              var activeUser = Auth.findUserById(accounts, currentUserId);
              if (activeUser) {
                check.state.auth = { owner: Ledger.clone(activeUser) };
              }
              commitState(check.state).then(function () {
                ui.sellCart = [];
                showToast(t('toastBackupRestored'), 'success');
                navigate('home');
              });
            }
          });
        } catch (e) {
          showToast(t('toastInvalidBackupFile'), 'error');
        }
      };
      reader.readAsText(file);
    });

    var remExBtn = document.getElementById('btn-remove-examples');
    if (remExBtn) {
      remExBtn.addEventListener('click', confirmRemoveExampleData);
    }

    document.getElementById('btn-reset-demo').addEventListener('click', function () {
      confirmDialog({
        title: t('resetDemoTitle'),
        message: t('resetDemoMsg'),
        confirmText: t('resetDemoConfirmBtn'),
        danger: true,
        onConfirm: function () {
          var demo = DemoData.buildDemoState(Ledger.toLocalDateKey());
          demo.settings.theme = state.settings.theme;
          demo.settings.language = lang();
          demo.settings.shopName = state.settings.shopName;
          demo.auth = Ledger.clone(state.auth);
          commitState(demo).then(function () {
            ui.sellCart = [];
            showToast(t('toastDemoLoaded'), 'success');
            navigate('home');
          });
        }
      });
    });
  }

  /* ==================== HELP / GLOSSARY ==================== */

  function renderHelp(container) {
    var rows = I18n.t(lang(), 'glossary');

    container.innerHTML =
      renderSubHeader(t('helpTitle'), t('helpSubtitle')) +
      '<div class="stack-sm">' +
      rows.map(function (r) {
        return '<div class="card"><strong>' + esc(r[0]) + '</strong><p style="margin:4px 0 0;color:var(--text-muted)">' + esc(r[1]) + '</p></div>';
      }).join('') +
      '</div>';

    bindBackToMore();
  }

  function lockShopSession() {
    Auth.setSessionUserId(null);
    currentUserId = null;
    var prefs = loadUiPrefs();
    state = Ledger.createEmptyState({
      settings: {
        language: prefs.language === 'am' ? 'am' : lang(),
        theme: prefs.theme === 'dark' ? 'dark' : state.settings.theme
      }
    });
    ui.sellCart = [];
    ui.route = 'home';
    ui.authTab = 'login';
    showToast(t('authToastLocked'), 'success');
    render();
  }

  function bindPasswordToggle(btnId, inputId) {
    var btn = document.getElementById(btnId);
    var input = document.getElementById(inputId);
    if (!btn || !input) return;
    btn.addEventListener('click', function () {
      var isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      btn.textContent = isHidden ? t('authHidePass') : t('authShowPass');
    });
  }

  function renderAuthHeaderBar() {
    var curLang = lang();
    var langNextShort = curLang === 'am' ? 'EN' : 'አማ';
    var langAria = curLang === 'am' ? t('switchLangToEn') : t('switchLangToAm');
    var themeIcon = state.settings.theme === 'dark' ? '☀' : '🌙';
    var themeLabel = state.settings.theme === 'dark' ? t('switchToLight') : t('switchToDark');

    return (
      '<div class="auth-top-bar">' +
      '<div class="auth-brand">' +
      '<div class="auth-brand-mark" aria-hidden="true">FM</div>' +
      '<div>' +
      '<div class="brand-title">' + esc(t('appTitleDefault')) + '</div>' +
      '<div class="brand-sub">' + esc(t('dailyShopTracker')) + '</div>' +
      '</div></div>' +
      '<div class="header-actions">' +
      '<button type="button" class="icon-btn" id="auth-lang-btn" style="font-size:0.9rem;font-weight:700" aria-label="' + esc(langAria) + '">' + esc(langNextShort) + '</button>' +
      '<button type="button" class="icon-btn" id="auth-theme-btn" aria-label="' + esc(themeLabel) + '">' + themeIcon + '</button>' +
      '</div></div>' +
      '<div class="sub-tabs" style="margin-bottom:14px">' +
      '<button type="button" class="sub-tab-btn ' + (ui.authTab === 'login' ? 'active' : '') + '" data-auth-tab="login">' + esc(t('authTabLogin')) + '</button>' +
      '<button type="button" class="sub-tab-btn ' + (ui.authTab === 'register' ? 'active' : '') + '" data-auth-tab="register">' + esc(t('authTabRegister')) + '</button>' +
      '</div>'
    );
  }

  function bindAuthHeaderBar() {
    var langBtn = document.getElementById('auth-lang-btn');
    var themeBtn = document.getElementById('auth-theme-btn');
    if (langBtn) {
      langBtn.addEventListener('click', function () {
        state.settings.language = lang() === 'am' ? 'en' : 'am';
        saveUiPrefs(state.settings.language, state.settings.theme);
        render();
      });
    }
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
        saveUiPrefs(state.settings.language, state.settings.theme);
        render();
      });
    }
    var authTabs = document.querySelectorAll('[data-auth-tab]');
    for (var i = 0; i < authTabs.length; i++) {
      authTabs[i].addEventListener('click', function () {
        ui.authTab = this.getAttribute('data-auth-tab');
        render();
      });
    }
  }

  function renderAuthRegister(container) {
    container.innerHTML =
      '<div class="auth-card">' +
      renderAuthHeaderBar() +
      '<h1 class="page-title" style="margin-bottom:4px">' + esc(t('authRegisterTitle')) + '</h1>' +
      '<p class="page-subtitle" style="margin-bottom:14px">' + esc(t('authRegisterSubtitle')) + '</p>' +
      (legacyUnclaimedState && legacyUnclaimedState.settings.initialized
        ? '<div class="banner banner-info">' + esc(t('authExistingProtectNote')) + '</div>'
        : '') +
      '<form id="auth-register-form" novalidate>' +
      '<div class="form-group">' +
      '<label class="form-label" for="reg-fullname">' + esc(t('authFullNameLabel')) + '</label>' +
      '<input id="reg-fullname" type="text" class="input" autocomplete="name" placeholder="' + esc(t('authFullNamePlaceholder')) + '" />' +
      '</div>' +

      '<div class="form-group">' +
      '<label class="form-label" for="reg-shopname">' + esc(t('shopNameLabel')) + '</label>' +
      '<input id="reg-shopname" type="text" class="input" value="' + esc(t('appTitleDefault')) + '" />' +
      '</div>' +

      '<div class="form-group">' +
      '<label class="form-label" for="reg-username">' + esc(t('authUsernameLabel')) + '</label>' +
      '<input id="reg-username" type="text" class="input" autocomplete="username" placeholder="' + esc(t('authUsernamePlaceholder')) + '" />' +
      '</div>' +

      '<div class="form-group">' +
      '<label class="form-label" for="reg-password">' + esc(t('authPasswordLabel')) + '</label>' +
      '<div class="password-wrap">' +
      '<input id="reg-password" type="password" class="input" autocomplete="new-password" />' +
      '<button type="button" class="password-toggle-btn" id="reg-pass-toggle">' + esc(t('authShowPass')) + '</button>' +
      '</div></div>' +

      '<div class="form-group">' +
      '<label class="form-label" for="reg-confirm">' + esc(t('authConfirmPasswordLabel')) + '</label>' +
      '<div class="password-wrap">' +
      '<input id="reg-confirm" type="password" class="input" autocomplete="new-password" />' +
      '<button type="button" class="password-toggle-btn" id="reg-confirm-toggle">' + esc(t('authShowPass')) + '</button>' +
      '</div></div>' +

      '<button type="submit" class="btn btn-primary btn-full">' + esc(t('authCreateAccountBtn')) + '</button>' +
      '</form>' +
      '<div style="display:flex;justify-content:center;margin-top:8px">' +
      '<button type="button" class="link-btn" id="go-login-link">' + esc(t('authSwitchToLogin')) + '</button>' +
      '</div>' +
      '<div class="banner banner-info" style="margin:10px 0 0">' + esc(t('authDevicePrivacyNote')) + '</div>' +
      '</div>';

    bindAuthHeaderBar();
    bindPasswordToggle('reg-pass-toggle', 'reg-password');
    bindPasswordToggle('reg-confirm-toggle', 'reg-confirm');

    document.getElementById('go-login-link').addEventListener('click', function () {
      ui.authTab = 'login';
      render();
    });

    document.getElementById('auth-register-form').addEventListener('submit', function (evt) {
      evt.preventDefault();
      var res = Auth.registerUser(accounts, {
        fullName: document.getElementById('reg-fullname').value,
        shopName: document.getElementById('reg-shopname').value,
        username: document.getElementById('reg-username').value,
        password: document.getElementById('reg-password').value,
        confirmPassword: document.getElementById('reg-confirm').value
      });
      if (!res.ok) {
        showToast(locErr(res.error), 'error');
        return;
      }

      accounts = res.accounts;
      var newUserState;
      var claimLegacy = Boolean(legacyUnclaimedState);
      if (claimLegacy) {
        newUserState = Ledger.clone(legacyUnclaimedState);
        newUserState.settings.shopName = res.user.shopName;
        newUserState.settings.language = lang();
        newUserState.settings.theme = state.settings.theme;
      } else {
        newUserState = Ledger.createEmptyState({
          settings: {
            shopName: res.user.shopName,
            language: lang(),
            theme: state.settings.theme
          }
        });
      }
      newUserState.auth = { owner: res.user };

      Promise.all([
        Storage.saveAccounts(accounts),
        Storage.saveUserState(res.user.id, newUserState),
        claimLegacy ? Storage.clearLegacyUnclaimedState() : Promise.resolve()
      ]).then(function () {
        legacyUnclaimedState = null;
        ui.justRegistered = true;
        ui.justRegisteredName = res.user.fullName;
        ui.prefillLoginUsername = res.user.usernameDisplay;
        ui.authTab = 'login';
        showToast(t('authToastRegistered'), 'success');
        render();
      });
    });
  }

  function renderAuthLogin(container) {
    var registeredBanner = ui.justRegistered
      ? '<div class="banner banner-success">' + esc(t('authRegisteredBanner', { name: ui.justRegisteredName || '' })) + '</div>'
      : '';
    var prefillUser = ui.prefillLoginUsername || '';

    container.innerHTML =
      '<div class="auth-card">' +
      renderAuthHeaderBar() +
      '<h1 class="page-title" style="margin-bottom:4px">' + esc(t('authLoginTitle')) + '</h1>' +
      '<p class="page-subtitle" style="margin-bottom:16px">' + esc(t('authLoginSubtitle')) + '</p>' +
      registeredBanner +

      '<form id="auth-login-form" novalidate>' +
      '<div class="form-group">' +
      '<label class="form-label" for="login-username">' + esc(t('authUsernameLabel')) + '</label>' +
      '<input id="login-username" type="text" class="input" autocomplete="username" value="' + esc(prefillUser) + '" placeholder="' + esc(t('authUsernamePlaceholder')) + '" />' +
      '</div>' +

      '<div class="form-group">' +
      '<label class="form-label" for="login-password">' + esc(t('authPasswordLabel')) + '</label>' +
      '<div class="password-wrap">' +
      '<input id="login-password" type="password" class="input" autocomplete="current-password" />' +
      '<button type="button" class="password-toggle-btn" id="login-pass-toggle">' + esc(t('authShowPass')) + '</button>' +
      '</div></div>' +

      '<button type="submit" class="btn btn-primary btn-full">' + esc(t('authLoginBtn')) + '</button>' +
      '</form>' +

      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-top:10px">' +
      '<button type="button" class="link-btn" id="go-register-link">' + esc(t('authSwitchToRegister')) + '</button>' +
      '<button type="button" class="link-btn" id="auth-forgot-btn">' + esc(t('authForgotLink')) + '</button>' +
      '</div>' +
      (accounts.users.length > 0
        ? '<p class="form-hint" style="margin:8px 0 0;text-align:center">' + esc(t('authUsersCountNote', { count: accounts.users.length })) + '</p>'
        : '') +
      '</div>';

    bindAuthHeaderBar();
    bindPasswordToggle('login-pass-toggle', 'login-password');

    document.getElementById('go-register-link').addEventListener('click', function () {
      ui.authTab = 'register';
      render();
    });

    document.getElementById('auth-login-form').addEventListener('submit', function (evt) {
      evt.preventDefault();
      var res = Auth.verifyUserLogin(accounts, {
        username: document.getElementById('login-username').value,
        password: document.getElementById('login-password').value
      });
      if (!res.ok) {
        showToast(locErr(res.error), 'error');
        return;
      }
      var user = res.user;
      Storage.loadUserState(user.id).then(function (loadedState) {
        currentUserId = user.id;
        Auth.setSessionUserId(user.id);
        state = loadedState || Ledger.createEmptyState({
          settings: {
            shopName: user.shopName,
            language: lang(),
            theme: state.settings.theme
          }
        });
        state.auth = { owner: user };
        ui.justRegistered = false;
        ui.justRegisteredName = '';
        ui.prefillLoginUsername = '';
        saveUiPrefs(state.settings.language, state.settings.theme);
        showToast(t('authToastLoggedIn', { name: user.fullName }), 'success');
        render();
        if (!state.settings.initialized) {
          openWelcomeModal();
        }
      });
    });

    document.getElementById('auth-forgot-btn').addEventListener('click', function () {
      var typedUser = document.getElementById('login-username').value;
      var html =
        '<p style="margin-top:0">' + esc(t('authForgotBody')) + '</p>' +
        '<div class="banner banner-warn">' + esc(t('authForgotResetHint')) + '</div>' +
        '<div class="form-group">' +
        '<label class="form-label" for="forgot-username-input">' + esc(t('authForgotWhichAccount')) + '</label>' +
        '<input id="forgot-username-input" type="text" class="input" value="' + esc(typedUser) + '" placeholder="' + esc(t('authUsernamePlaceholder')) + '" />' +
        '</div>' +
        '<div class="modal-actions">' +
        '<button type="button" class="btn btn-secondary" id="forgot-close-btn">' + esc(t('cancel')) + '</button>' +
        '<button type="button" class="btn btn-danger" id="forgot-reset-btn">' + esc(t('authResetAllBtn')) + '</button>' +
        '</div>';
      openModal(t('authForgotTitle'), html);
      document.getElementById('forgot-close-btn').addEventListener('click', closeModal);
      document.getElementById('forgot-reset-btn').addEventListener('click', function () {
        var targetName = document.getElementById('forgot-username-input').value;
        var targetUser = Auth.findUserByUsername(accounts, targetName);
        if (!targetUser) {
          showToast(t('authResetAccountMissing'), 'error');
          return;
        }
        confirmDialog({
          title: t('authResetOneTitle'),
          message: t('authResetOneMsg', { username: targetUser.usernameDisplay }),
          confirmText: t('authResetConfirmBtn'),
          danger: true,
          onConfirm: function () {
            accounts = Auth.removeUser(accounts, targetUser.id);
            Promise.all([
              Storage.saveAccounts(accounts),
              Storage.deleteUserState(targetUser.id)
            ]).then(function () {
              Auth.setSessionUserId(null);
              currentUserId = null;
              ui.prefillLoginUsername = '';
              ui.authTab = accounts.users.length > 0 ? 'login' : 'register';
              showToast(t('authToastAccountRemoved'), 'success');
              render();
            });
          }
        });
      });
    });
  }

  function openChangePasswordModal() {
    var html =
      '<div class="form-group">' +
      '<label class="form-label" for="cp-current">' + esc(t('currentPasswordLabel')) + '</label>' +
      '<input id="cp-current" type="password" class="input" autocomplete="current-password" />' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="cp-new">' + esc(t('newPasswordLabel')) + '</label>' +
      '<input id="cp-new" type="password" class="input" autocomplete="new-password" />' +
      '</div>' +
      '<div class="form-group">' +
      '<label class="form-label" for="cp-confirm">' + esc(t('confirmNewPasswordLabel')) + '</label>' +
      '<input id="cp-confirm" type="password" class="input" autocomplete="new-password" />' +
      '</div>' +
      '<div class="modal-actions">' +
      '<button type="button" class="btn btn-secondary" id="cp-cancel">' + esc(t('cancel')) + '</button>' +
      '<button type="button" class="btn btn-primary" id="cp-save">' + esc(t('save')) + '</button>' +
      '</div>';

    openModal(t('changePasswordTitle'), html);
    document.getElementById('cp-cancel').addEventListener('click', closeModal);
    document.getElementById('cp-save').addEventListener('click', function () {
      var res = Auth.changeUserPassword(accounts, currentUserId, {
        currentPassword: document.getElementById('cp-current').value,
        newPassword: document.getElementById('cp-new').value,
        confirmPassword: document.getElementById('cp-confirm').value
      });
      if (!res.ok) {
        showToast(locErr(res.error), 'error');
        return;
      }
      accounts = res.accounts;
      state.auth = { owner: res.user };
      Promise.all([
        Storage.saveAccounts(accounts),
        Storage.saveUserState(currentUserId, state)
      ]).then(function () {
        closeModal();
        showToast(t('toastPasswordChanged'), 'success');
      });
    });
  }

  function render() {
    applyThemeAndLocale();

    var appShell = document.getElementById('app');
    var main = document.getElementById('main-content');
    if (!main) return;

    if (!currentUserId || !Auth.findUserById(accounts, currentUserId)) {
      if (appShell) appShell.classList.add('auth-mode');
      if (ui.authTab === 'register') {
        renderAuthRegister(main);
      } else {
        renderAuthLogin(main);
      }
      return;
    }

    if (appShell) appShell.classList.remove('auth-mode');
    updateNavHighlight();

    if (ui.route === 'home') renderHome(main);
    else if (ui.route === 'sell') renderSell(main);
    else if (ui.route === 'buy') renderBuy(main);
    else if (ui.route === 'stock') renderStock(main);
    else if (ui.route === 'more') renderMore(main);
    else if (ui.route === 'profit') renderProfit(main);
    else if (ui.route === 'import') renderImport(main);
    else if (ui.route === 'settings') renderSettings(main);
    else if (ui.route === 'help') renderHelp(main);
    else renderHome(main);
  }

  function initNavIconsAndListeners() {
    var navBtns = document.querySelectorAll('[data-nav]');
    for (var i = 0; i < navBtns.length; i++) {
      var btn = navBtns[i];
      var key = btn.getAttribute('data-nav');
      var iconSpan = btn.querySelector('.nav-icon');
      if (iconSpan && ICONS[key]) {
        iconSpan.innerHTML = ICONS[key];
      }
      btn.addEventListener('click', function () {
        navigate(this.getAttribute('data-nav'));
      });
    }

    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('modal-backdrop').addEventListener('click', function (evt) {
      if (evt.target === this && this.dataset.locked !== '1') {
        closeModal();
      }
    });
  }

  function boot() {
    initNavIconsAndListeners();
    var prefs = loadUiPrefs();
    Promise.all([
      Storage.loadAccounts(),
      Storage.loadLegacyUnclaimedState()
    ]).then(function (results) {
      accounts = results[0] || Auth.createEmptyAccounts();
      legacyUnclaimedState = results[1] || null;
      var sessUserId = Auth.getSessionUserId();
      var sessUser = sessUserId ? Auth.findUserById(accounts, sessUserId) : null;

      if (sessUser) {
        currentUserId = sessUser.id;
        return Storage.loadUserState(sessUser.id).then(function (loaded) {
          state = loaded || Ledger.createEmptyState({
            settings: {
              shopName: sessUser.shopName,
              language: prefs.language === 'am' ? 'am' : 'en',
              theme: prefs.theme === 'dark' ? 'dark' : 'light'
            }
          });
          state.auth = { owner: sessUser };
          render();
          if (!state.settings.initialized) {
            openWelcomeModal();
          }
        });
      }

      currentUserId = null;
      state = Ledger.createEmptyState({
        settings: {
          language: prefs.language === 'am' ? 'am' : 'en',
          theme: prefs.theme === 'dark' ? 'dark' : 'light'
        }
      });
      ui.authTab = accounts.users.length > 0 ? 'login' : 'register';
      render();
      return Promise.resolve();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
