const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const XLSX = require('xlsx');

const Ledger = require('../js/ledger.js');
const Auth = require('../js/auth.js');
const DemoData = require('../js/demo-data.js');
const Excel = require('../js/excel.js');
const I18n = require('../js/i18n.js');

describe('Fati Mini-Market ledger & business rules', () => {
  it('1. Adds category and product with opening stock batch', () => {
    let state = Ledger.createEmptyState();
    const catRes = Ledger.addCategory(state, 'Groceries');
    assert.equal(catRes.ok, true);
    state = catRes.state;

    const prodRes = Ledger.addProduct(state, {
      name: 'Sugar (1kg)',
      categoryId: catRes.category.id,
      quantity: 10,
      purchaseCost: 85,
      sellingPrice: 110,
      lowStockAlert: 5
    });
    assert.equal(prodRes.ok, true);
    state = prodRes.state;

    assert.equal(Ledger.getProductStock(state, prodRes.product.id), 10);
    assert.equal(Ledger.getProductStockValue(state, prodRes.product.id), 850);
  });

  it('2 & 3 & 4. Purchase increases stock; sale reduces stock and refuses exceeding stock', () => {
    let state = Ledger.createEmptyState();
    state = Ledger.addCategory(state, 'Groceries').state;
    const catId = state.categories[0].id;
    const pRes = Ledger.addProduct(state, {
      name: 'Rice (1kg)',
      categoryId: catId,
      quantity: 5,
      purchaseCost: 70,
      sellingPrice: 90
    });
    state = pRes.state;
    const pid = pRes.product.id;

    // Purchase 20 units
    const purRes = Ledger.recordPurchase(state, {
      date: '2026-12-02T09:00:00',
      lines: [{ productId: pid, qty: 20, costPerUnit: 75 }]
    });
    assert.equal(purRes.ok, true);
    state = purRes.state;
    assert.equal(Ledger.getProductStock(state, pid), 25);

    // Sale within stock (12 units)
    const saleRes = Ledger.recordSale(state, {
      date: '2026-12-02T10:00:00',
      lines: [{ productId: pid, qty: 12, sellingPrice: 90 }]
    });
    assert.equal(saleRes.ok, true);
    state = saleRes.state;
    assert.equal(Ledger.getProductStock(state, pid), 13);

    // Sale exceeding stock (20 > 13) -> refused, stock unchanged
    const badSale = Ledger.recordSale(state, {
      date: '2026-12-02T11:00:00',
      lines: [{ productId: pid, qty: 20, sellingPrice: 90 }]
    });
    assert.equal(badSale.ok, false);
    assert.equal(badSale.error, 'Only 13 Rice (1kg) left in stock.');
    assert.equal(Ledger.getProductStock(state, pid), 13);
  });

  it('5. Worked FIFO example: two purchase prices, sell across both batches', () => {
    let state = Ledger.createEmptyState();
    state = Ledger.addCategory(state, 'Groceries').state;
    const catId = state.categories[0].id;
    const pRes = Ledger.addProduct(state, {
      name: 'Oil',
      categoryId: catId,
      quantity: 0,
      purchaseCost: 150,
      sellingPrice: 200
    });
    state = pRes.state;
    const pid = pRes.product.id;

    // Monday: 10 @ 150
    state = Ledger.recordPurchase(state, {
      date: '2026-11-30T09:00:00',
      lines: [{ productId: pid, qty: 10, costPerUnit: 150 }]
    }).state;

    // Wednesday: 10 @ 170
    state = Ledger.recordPurchase(state, {
      date: '2026-12-02T09:00:00',
      lines: [{ productId: pid, qty: 10, costPerUnit: 170 }]
    }).state;

    // Thursday: sell 14 @ 200
    const saleRes = Ledger.recordSale(state, {
      date: '2026-12-03T11:00:00',
      lines: [{ productId: pid, qty: 14, sellingPrice: 200 }]
    });
    assert.equal(saleRes.ok, true);
    state = saleRes.state;

    assert.equal(saleRes.sale.totalRevenue, 2800);
    assert.equal(saleRes.sale.totalCostOfGoods, 2180); // 10*150 + 4*170
    assert.equal(saleRes.sale.totalProfit, 620);
    assert.equal(Ledger.getProductStock(state, pid), 6);
    assert.equal(Ledger.getProductStockValue(state, pid), 1020);
  });

  it('6 & 7. Demo data dashboard and profit separation match specification', () => {
    const state = DemoData.buildDemoState('2026-12-02');
    const dash = Ledger.getDashboardMetrics(state, '2026-12-02');
    assert.equal(dash.salesTodayRevenue, 4820);
    assert.equal(dash.purchasesTodaySpend, 2150);
    assert.equal(dash.profitToday, 1060);
    assert.equal(dash.totalUnitsInStock, 126);
    assert.deepEqual(
      dash.lowStockProducts.map((x) => `${x.product.name}:${x.stock}`),
      ['Cooking oil (1L):3', 'Sugar (1kg):4', 'Bottled water:6']
    );

    const profit = Ledger.getProfitSummary(state, Ledger.getDateRange('today', '2026-12-02'));
    assert.equal(profit.totalRevenue, 4820);
    assert.equal(profit.totalProfit, 1060);
    assert.equal(profit.purchasesSpend, 2150);
  });

  it('8, 9, 10 & 11. Excel template, preview validation, duplicate detection, and no silent overwrite', () => {
    let state = Ledger.createEmptyState();
    state = Ledger.addCategory(state, 'Groceries').state;
    state = Ledger.addProduct(state, {
      name: 'Sugar (1kg)',
      categoryId: state.categories[0].id,
      quantity: 10,
      purchaseCost: 80,
      sellingPrice: 100,
      lowStockAlert: 5
    }).state;

    // Template generation parses cleanly
    const tplWb = Excel.createTemplateWorkbook();
    const tplBuf = XLSX.write(tplWb, { type: 'array', bookType: 'xlsx' });
    const parsedTpl = Excel.parseExcelArrayBuffer(tplBuf);
    assert.equal(parsedTpl.ok, true);
    assert.equal(parsedTpl.rows.length, 2);

    // Custom workbook with valid new, valid update, and invalid row
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      Excel.TEMPLATE_HEADERS,
      ['sugar (1kg) ', 'Groceries', 15, 85, 110, 6], // matches existing product ignoring case/spaces
      ['Tea (250g)', 'Drinks', 20, 60, 80, 5],       // new product + new category
      ['Bad Item', 'Groceries', 5.5, 10, '', 2]      // decimal qty + missing selling price
    ]);
    XLSX.utils.book_append_sheet(wb, ws, 'Products');
    const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });

    const parsed = Excel.parseExcelArrayBuffer(buf);
    assert.equal(parsed.ok, true);

    const preview = Ledger.buildExcelImportPreview(state, parsed.rows, {
      fileName: 'stock.xlsx',
      fingerprint: parsed.fingerprint
    });
    assert.equal(preview.counts.updateCount, 1);
    assert.equal(preview.counts.newCount, 1);
    assert.equal(preview.counts.errorCount, 1);
    assert.equal(preview.rows[0].oldValues.quantity, 10);
    assert.equal(preview.rows[0].newValues.quantity, 15);
    assert.equal(preview.rows[2].status, 'error');

    const commitRes = Ledger.commitExcelImport(state, preview);
    assert.equal(commitRes.ok, true);
    assert.equal(commitRes.summary.addedCount, 1);
    assert.equal(commitRes.summary.updatedCount, 1);
    assert.equal(commitRes.summary.skippedCount, 1);
    state = commitRes.state;

    const sugar = state.products.find((p) => p.name === 'Sugar (1kg)');
    assert.equal(Ledger.getProductStock(state, sugar.id), 15);

    // Re-uploading the exact same file triggers duplicate warning
    const dupPreview = Ledger.buildExcelImportPreview(state, parsed.rows, {
      fileName: 'stock.xlsx',
      fingerprint: parsed.fingerprint
    });
    assert.ok(dupPreview.duplicateWarning);
  });

  it('12 & 14. Archive/delete protection, sale deletion restores stock, and example removal keeps real records', () => {
    let state = DemoData.buildDemoState('2026-12-02');

    // Delete a category that still has products -> refused
    const badCatDel = Ledger.deleteCategory(state, state.categories[0].id);
    assert.equal(badCatDel.ok, false);

    // Add a real product and record a real sale on it
    const catId = state.categories[0].id;
    const realProd = Ledger.addProduct(state, {
      name: 'Coffee Beans (1kg)',
      categoryId: catId,
      quantity: 10,
      purchaseCost: 300,
      sellingPrice: 400,
      isExample: false
    });
    state = realProd.state;
    const realSale = Ledger.recordSale(state, {
      date: '2026-12-02T16:00:00',
      lines: [{ productId: realProd.product.id, qty: 2, sellingPrice: 400 }],
      isExample: false
    });
    state = realSale.state;
    assert.equal(Ledger.getProductStock(state, realProd.product.id), 8);

    // Archiving a product with history archives instead of deleting
    const archRes = Ledger.archiveOrDeleteProduct(state, realProd.product.id);
    assert.equal(archRes.ok, true);
    assert.equal(archRes.action, 'archived');
    state = Ledger.restoreProduct(archRes.state, realProd.product.id).state;

    // Remove example data -> removes example items, preserves real product & real sale
    const cleanRes = Ledger.removeExampleData(state);
    assert.equal(cleanRes.ok, true);
    state = cleanRes.state;
    assert.equal(state.settings.hasExampleData, false);
    assert.equal(state.products.some((p) => p.name === 'Coffee Beans (1kg)'), true);
    assert.equal(state.products.some((p) => p.isExample), false);
    assert.equal(state.sales.length, 1);

    // Deleting the real sale restores stock back to 10
    const delSaleRes = Ledger.deleteSale(state, realSale.sale.id);
    assert.equal(delSaleRes.ok, true);
    assert.equal(Ledger.getProductStock(delSaleRes.state, realProd.product.id), 10);
  });

  it('15. Amharic (am) and English (en) translations have full key parity and interpolation', () => {
    const enKeys = Object.keys(I18n.STRINGS.en);
    const amKeys = Object.keys(I18n.STRINGS.am);
    assert.deepEqual(amKeys.sort(), enKeys.sort());

    assert.equal(I18n.t('am', 'navHome'), 'መነሻ');
    assert.equal(I18n.t('am', 'nLeft', { count: 4 }), '4 ቀርቷል');
    assert.match(I18n.localizeMessage('am', 'Only 3 Sugar (1kg) left in stock.'), /3 Sugar \(1kg\)/);
    assert.equal(Ledger.createEmptyState().settings.language, 'en');
  });

  it('16. Owner registration, login verification, and password change', () => {
    let state = Ledger.createEmptyState();
    assert.equal(Auth.hasOwnerAccount(state), false);

    // Mismatched password refused
    const badReg = Auth.registerOwner(state, {
      fullName: 'Fati Kemal',
      shopName: 'Fati Mini-Market',
      username: '0911223344',
      password: '1234',
      confirmPassword: '9999'
    });
    assert.equal(badReg.ok, false);

    // Valid registration
    const reg = Auth.registerOwner(state, {
      fullName: 'Fati Kemal',
      shopName: 'Fati Mini-Market',
      username: ' 0911 223 344 ',
      password: 'secret12',
      confirmPassword: 'secret12'
    });
    assert.equal(reg.ok, true);
    state = reg.state;
    assert.equal(Auth.hasOwnerAccount(state), true);

    // Wrong password refused
    assert.equal(Auth.verifyLogin(state, { username: '0911223344', password: 'wrong' }).ok, false);

    // Correct login succeeds (normalized spaces/case)
    assert.equal(Auth.verifyLogin(state, { username: '0911223344', password: 'secret12' }).ok, true);

    // Change password
    const cpBad = Auth.changePassword(state, { currentPassword: 'wrong', newPassword: 'abcd', confirmPassword: 'abcd' });
    assert.equal(cpBad.ok, false);

    const cpOk = Auth.changePassword(state, { currentPassword: 'secret12', newPassword: 'newpass9', confirmPassword: 'newpass9' });
    assert.equal(cpOk.ok, true);
    state = cpOk.state;
    assert.equal(Auth.verifyLogin(state, { username: '0911223344', password: 'secret12' }).ok, false);
    assert.equal(Auth.verifyLogin(state, { username: '0911223344', password: 'newpass9' }).ok, true);
  });

  it('17. Multi-user accounts: multiple users can register, log in, and be removed independently', () => {
    let accounts = Auth.createEmptyAccounts();

    const r1 = Auth.registerUser(accounts, {
      fullName: 'Fati Kemal',
      shopName: 'Fati Mini-Market',
      username: '0911001100',
      password: 'pass1',
      confirmPassword: 'pass1'
    });
    assert.equal(r1.ok, true);
    accounts = r1.accounts;

    // Duplicate username rejected
    const dup = Auth.registerUser(accounts, {
      fullName: 'Other User',
      shopName: 'Other Shop',
      username: '0911 001 100',
      password: 'pass2',
      confirmPassword: 'pass2'
    });
    assert.equal(dup.ok, false);

    // Second user succeeds
    const r2 = Auth.registerUser(accounts, {
      fullName: 'Abebe Bikila',
      shopName: 'Abebe Kiosk',
      username: 'abebe',
      password: 'pass2',
      confirmPassword: 'pass2'
    });
    assert.equal(r2.ok, true);
    accounts = r2.accounts;
    assert.equal(accounts.users.length, 2);

    assert.equal(Auth.verifyUserLogin(accounts, { username: '0911001100', password: 'pass1' }).user.id, r1.user.id);
    assert.equal(Auth.verifyUserLogin(accounts, { username: 'ABEBE', password: 'pass2' }).user.id, r2.user.id);
    assert.equal(Auth.verifyUserLogin(accounts, { username: 'abebe', password: 'pass1' }).ok, false);

    // Removing user 1 leaves user 2 intact
    accounts = Auth.removeUser(accounts, r1.user.id);
    assert.equal(accounts.users.length, 1);
    assert.equal(Auth.verifyUserLogin(accounts, { username: 'abebe', password: 'pass2' }).ok, true);
  });
});
