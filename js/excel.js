(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./ledger.js'), require('xlsx'));
  } else {
    root.FatiExcel = factory(root.FatiLedger, root.XLSX);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Ledger, XLSXLib) {
  'use strict';

  var TEMPLATE_HEADERS = [
    'Product Name',
    'Category',
    'Quantity',
    'Purchase Cost',
    'Selling Price',
    'Low-Stock Alert Quantity'
  ];

  function getXlsx() {
    return XLSXLib || (typeof globalThis !== 'undefined' ? globalThis.XLSX : null);
  }

  function computeFingerprint(buffer) {
    var bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
    var h1 = 0x811c9dc5;
    var h2 = 0x9e3779b9;
    for (var i = 0; i < bytes.length; i++) {
      var b = bytes[i];
      h1 ^= b;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= (b + i) & 0xff;
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return (
      bytes.length.toString(16) +
      '-' +
      (h1 >>> 0).toString(16).padStart(8, '0') +
      '-' +
      (h2 >>> 0).toString(16).padStart(8, '0')
    );
  }

  function normalizeHeader(h) {
    return String(h == null ? '' : h)
      .trim()
      .toLowerCase()
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ');
  }

  var HEADER_ALIASES = {
    'product name': 'productName',
    'product': 'productName',
    'name': 'productName',
    'category': 'category',
    'quantity': 'quantity',
    'qty': 'quantity',
    'quantity in stock': 'quantity',
    'stock': 'quantity',
    'purchase cost': 'purchaseCost',
    'cost': 'purchaseCost',
    'buying price': 'purchaseCost',
    'selling price': 'sellingPrice',
    'price': 'sellingPrice',
    'low stock alert quantity': 'lowStockAlert',
    'low stock alert': 'lowStockAlert',
    'alert quantity': 'lowStockAlert',
    'low stock': 'lowStockAlert'
  };

  function createTemplateWorkbook() {
    var XLSX = getXlsx();
    var rows = [
      TEMPLATE_HEADERS,
      ['Sugar (1kg)', 'Groceries', 40, 85, 110, 10],
      ['Bottled water', 'Drinks', 24, 20, 30, 12]
    ];
    var ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!cols'] = [
      { wch: 24 },
      { wch: 16 },
      { wch: 12 },
      { wch: 15 },
      { wch: 15 },
      { wch: 24 }
    ];
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Products');
    return wb;
  }

  function downloadTemplate() {
    var XLSX = getXlsx();
    var wb = createTemplateWorkbook();
    XLSX.writeFile(wb, 'fati-mini-market-template.xlsx');
  }

  function parseExcelArrayBuffer(arrayBuffer) {
    var XLSX = getXlsx();
    if (!XLSX) {
      return { ok: false, error: 'Excel library failed to load. Please reload the page.' };
    }
    var bytes = new Uint8Array(arrayBuffer);
    var fingerprint = computeFingerprint(bytes);
    var wb;
    try {
      wb = XLSX.read(bytes, { type: 'array' });
    } catch (e) {
      return {
        ok: false,
        error: 'Could not read this file. Please make sure it is a valid .xlsx Excel file.'
      };
    }
    if (!wb.SheetNames || wb.SheetNames.length === 0) {
      return { ok: false, error: 'This Excel file has no sheets.' };
    }

    var sheet = wb.Sheets[wb.SheetNames[0]];
    var matrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: true });
    if (!matrix || matrix.length === 0) {
      return { ok: false, error: 'The first sheet in this Excel file is empty.' };
    }

    var headerRow = matrix[0] || [];
    var colIndexMap = {};
    for (var c = 0; c < headerRow.length; c++) {
      var norm = normalizeHeader(headerRow[c]);
      var field = HEADER_ALIASES[norm];
      if (field && colIndexMap[field] === undefined) {
        colIndexMap[field] = c;
      }
    }

    var requiredFields = [
      { key: 'productName', label: 'Product Name' },
      { key: 'category', label: 'Category' },
      { key: 'quantity', label: 'Quantity' },
      { key: 'purchaseCost', label: 'Purchase Cost' },
      { key: 'sellingPrice', label: 'Selling Price' }
    ];
    var missingHeaders = [];
    for (var rf = 0; rf < requiredFields.length; rf++) {
      if (colIndexMap[requiredFields[rf].key] === undefined) {
        missingHeaders.push(requiredFields[rf].label);
      }
    }
    if (missingHeaders.length > 0) {
      return {
        ok: false,
        error:
          'This file does not match the template columns. Missing column(s): ' +
          missingHeaders.join(', ') +
          '. Download the sample template and use those headings.'
      };
    }

    var rows = [];
    for (var r = 1; r < matrix.length; r++) {
      var rowArr = matrix[r] || [];
      var isBlank = rowArr.every(function (cell) {
        return String(cell == null ? '' : cell).trim() === '';
      });
      if (isBlank) continue;

      rows.push({
        __rowNum: r + 1,
        productName: rowArr[colIndexMap.productName],
        category: rowArr[colIndexMap.category],
        quantity: rowArr[colIndexMap.quantity],
        purchaseCost: rowArr[colIndexMap.purchaseCost],
        sellingPrice: rowArr[colIndexMap.sellingPrice],
        lowStockAlert:
          colIndexMap.lowStockAlert !== undefined ? rowArr[colIndexMap.lowStockAlert] : ''
      });
    }

    if (rows.length === 0) {
      return {
        ok: false,
        error: 'The Excel file has column headings, but no product rows underneath.'
      };
    }

    return {
      ok: true,
      fingerprint: fingerprint,
      rows: rows
    };
  }

  function createExportWorkbook(state) {
    var XLSX = getXlsx();
    var catMap = Ledger.getCategoryMap(state);

    var productRows = [
      ['Product Name', 'Category', 'Quantity in Stock', 'Latest Purchase Cost', 'Selling Price', 'Low-Stock Alert', 'Status', 'Example']
    ];
    for (var i = 0; i < state.products.length; i++) {
      var p = state.products[i];
      var stock = Ledger.getProductStock(state, p.id);
      productRows.push([
        p.name,
        catMap[p.categoryId] ? catMap[p.categoryId].name : '',
        stock,
        p.latestCost,
        p.sellingPrice,
        p.lowStockAlert !== null && p.lowStockAlert !== undefined ? p.lowStockAlert : '',
        p.archived ? 'Archived' : 'Active',
        p.isExample ? 'Yes' : 'No'
      ]);
    }

    var purchaseRows = [
      ['Date', 'Product', 'Quantity', 'Cost Per Unit', 'Line Total', 'Note', 'Example']
    ];
    var sortedPurchases = state.purchases.slice().sort(function (a, b) {
      return a.date < b.date ? 1 : -1;
    });
    for (var pu = 0; pu < sortedPurchases.length; pu++) {
      var pur = sortedPurchases[pu];
      for (var pl = 0; pl < pur.lines.length; pl++) {
        var line = pur.lines[pl];
        purchaseRows.push([
          Ledger.toLocalDateKey(pur.date),
          line.productNameSnapshot,
          line.qty,
          line.costPerUnit,
          line.lineTotal,
          pur.note || '',
          pur.isExample ? 'Yes' : 'No'
        ]);
      }
    }

    var saleRows = [
      ['Date', 'Product', 'Quantity', 'Selling Price', 'Money In (Revenue)', 'Cost of Items Sold', 'Estimated Profit', 'Example']
    ];
    var sortedSales = state.sales.slice().sort(function (a, b) {
      return a.date < b.date ? 1 : -1;
    });
    for (var s = 0; s < sortedSales.length; s++) {
      var sale = sortedSales[s];
      for (var sl = 0; sl < sale.lines.length; sl++) {
        var sline = sale.lines[sl];
        saleRows.push([
          Ledger.toLocalDateKey(sale.date),
          sline.productNameSnapshot,
          sline.qty,
          sline.sellingPrice,
          sline.lineTotal,
          sline.totalCostOfGoods,
          sline.lineProfit,
          sale.isExample ? 'Yes' : 'No'
        ]);
      }
    }

    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(productRows), 'Products');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(purchaseRows), 'Purchases');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(saleRows), 'Sales');
    return wb;
  }

  function downloadShopExport(state) {
    var XLSX = getXlsx();
    var wb = createExportWorkbook(state);
    var dateKey = Ledger.toLocalDateKey();
    XLSX.writeFile(wb, 'fati-mini-market-records-' + dateKey + '.xlsx');
  }

  return {
    TEMPLATE_HEADERS: TEMPLATE_HEADERS,
    computeFingerprint: computeFingerprint,
    createTemplateWorkbook: createTemplateWorkbook,
    downloadTemplate: downloadTemplate,
    parseExcelArrayBuffer: parseExcelArrayBuffer,
    createExportWorkbook: createExportWorkbook,
    downloadShopExport: downloadShopExport
  };
});
