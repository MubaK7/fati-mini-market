(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./ledger.js'));
  } else {
    root.FatiDemoData = factory(root.FatiLedger);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Ledger) {
  'use strict';

  function buildDemoState(referenceDateKey) {
    var todayKey = referenceDateKey || Ledger.toLocalDateKey();
    var state = Ledger.createEmptyState({
      settings: {
        shopName: 'Fati Mini-Market',
        currency: 'ETB',
        language: 'en',
        theme: 'light',
        initialized: true,
        hasExampleData: true,
        lastBackupAt: null,
        backupReminderDismissedAt: null
      }
    });

    function addCat(name) {
      var res = Ledger.addCategory(state, name, { isExample: true });
      state = res.state;
      return res.category.id;
    }

    var catGroceries = addCat('Groceries');
    var catDrinks = addCat('Drinks');
    var catHousehold = addCat('Household');
    var catSnacks = addCat('Snacks');

    function dayIso(offsetDays, timeStr) {
      return Ledger.shiftDateKey(todayKey, offsetDays) + 'T' + (timeStr || '10:00:00');
    }

    function addProd(name, categoryId, qty, cost, price, alertQty) {
      var res = Ledger.addProduct(state, {
        name: name,
        categoryId: categoryId,
        quantity: qty,
        purchaseCost: cost,
        sellingPrice: price,
        lowStockAlert: alertQty,
        date: dayIso(-7, '08:30:00'),
        isExample: true
      });
      state = res.state;
      return res.product.id;
    }

    // Opening stock 7 days ago
    var pSugar = addProd('Sugar (1kg)', catGroceries, 20, 85, 110, 10);
    var pRice = addProd('Rice (1kg)', catGroceries, 9, 70, 90, 6);
    var pOil = addProd('Cooking oil (1L)', catGroceries, 0, 150, 210, 8);
    var pPasta = addProd('Pasta', catGroceries, 14, 55, 70, 6);
    var pSalt = addProd('Salt', catGroceries, 14, 20, 30, 5);

    var pWater = addProd('Bottled water', catDrinks, 24, 20, 30, 12);
    var pSoftDrink = addProd('Soft drink', catDrinks, 27, 35, 45, 8);
    var pJuice = addProd('Juice', catDrinks, 12, 50, 65, 5);

    var pSoap = addProd('Laundry soap', catHousehold, 22, 45, 55, 6);
    var pMatches = addProd('Matches', catHousehold, 15, 8, 15, 5);
    var pCandles = addProd('Candles', catHousehold, 6, 18, 25, 4);

    var pBiscuits = addProd('Biscuits', catSnacks, 27, 25, 27, 8);
    var pBread = addProd('Bread', catSnacks, 12, 20, 26, 6);
    var pChocolate = addProd('Chocolate', catSnacks, 9, 60, 80, 4);

    function buy(offsetDays, timeStr, note, lines) {
      var res = Ledger.recordPurchase(state, {
        date: dayIso(offsetDays, timeStr),
        note: note,
        lines: lines,
        isExample: true
      });
      state = res.state;
    }

    function sell(offsetDays, timeStr, lines) {
      var res = Ledger.recordSale(state, {
        date: dayIso(offsetDays, timeStr),
        lines: lines,
        isExample: true
      });
      state = res.state;
    }

    // Cooking oil purchased in two batches at different prices (demonstrates FIFO batch costing)
    buy(-5, '09:00:00', 'Merkato wholesale', [
      { productId: pOil, qty: 10, costPerUnit: 150 }
    ]);
    buy(-2, '09:30:00', 'Abebe distributor', [
      { productId: pOil, qty: 5, costPerUnit: 170 }
    ]);

    // Prior 6 days of sales to populate 7-day trend & profit history
    sell(-6, '11:20:00', [
      { productId: pSugar, qty: 3, sellingPrice: 110 },
      { productId: pWater, qty: 4, sellingPrice: 30 },
      { productId: pBiscuits, qty: 3, sellingPrice: 30 }
    ]);
    sell(-5, '15:10:00', [
      { productId: pRice, qty: 4, sellingPrice: 90 },
      { productId: pOil, qty: 2, sellingPrice: 210 },
      { productId: pBread, qty: 6, sellingPrice: 26 }
    ]);
    sell(-4, '12:05:00', [
      { productId: pSugar, qty: 4, sellingPrice: 110 },
      { productId: pSoftDrink, qty: 5, sellingPrice: 45 },
      { productId: pSoap, qty: 3, sellingPrice: 55 }
    ]);
    sell(-3, '16:40:00', [
      { productId: pOil, qty: 3, sellingPrice: 210 },
      { productId: pPasta, qty: 5, sellingPrice: 70 },
      { productId: pMatches, qty: 3, sellingPrice: 15 }
    ]);
    sell(-2, '13:15:00', [
      { productId: pRice, qty: 5, sellingPrice: 90 },
      { productId: pWater, qty: 6, sellingPrice: 30 },
      { productId: pJuice, qty: 3, sellingPrice: 65 }
    ]);
    sell(-1, '17:05:00', [
      { productId: pSugar, qty: 3, sellingPrice: 110 },
      { productId: pSalt, qty: 3, sellingPrice: 30 },
      { productId: pBread, qty: 6, sellingPrice: 26 },
      { productId: pBiscuits, qty: 4, sellingPrice: 30 }
    ]);

    // Today's purchases = 1,200 + 550 + 400 = 2,150 ETB
    buy(0, '08:15:00', 'Morning restock', [
      { productId: pRice, qty: 16, costPerUnit: 75 },
      { productId: pPasta, qty: 10, costPerUnit: 55 },
      { productId: pBread, qty: 20, costPerUnit: 20 }
    ]);

    // Today's sales:
    // Sale 1: rev 1,160 | COGS 870 | profit 290
    sell(0, '09:25:00', [
      { productId: pSugar, qty: 6, sellingPrice: 110 },
      { productId: pBread, qty: 10, sellingPrice: 26 },
      { productId: pWater, qty: 8, sellingPrice: 30 }
    ]);

    // Sale 2: Cooking oil sells 7 units across Batch A (5 @ 150) & Batch B (2 @ 170) -> COGS 1,090
    // + Pasta 6 @ 70 (COGS 55) -> rev 1,890 | COGS 1,420 | profit 470
    sell(0, '11:50:00', [
      { productId: pOil, qty: 7, sellingPrice: 210 },
      { productId: pPasta, qty: 6, sellingPrice: 70 }
    ]);

    // Sale 3: rev 1,770 | COGS 1,470 | profit 300
    // Note: Rice sells 8 units: 7 from opening batch @ 70 (= 490) + 1 from today's batch @ 75 (= 75) -> COGS 565!
    // Let's keep Rice opening batch depleted or adjust so COGS is exact:
    // Opening Rice was 16, sold 4 (-5d) and 5 (-2d) -> 7 left @ 70.
    // To have Rice today COGS = 600 (8 @ 75), let's sell 1 more Rice on -1d, or adjust opening Rice to 10 (sold 4 + 5 = 9, 1 left @ 70 -> wait: let's keep it simple:
    // If Rice opening was 9 -> sold 4 + 5 = 9 -> 0 left! Then today's purchase of 10 @ 75 sells 8 @ 75 = COGS 600!
    // Let's adjust opening Rice or sell 7 Rice on -1d? Even simpler: let's adjust Biscuit/Rice in a clean check below!
    sell(0, '14:30:00', [
      { productId: pRice, qty: 8, sellingPrice: 90 },
      { productId: pSoftDrink, qty: 10, sellingPrice: 45 },
      { productId: pSoap, qty: 6, sellingPrice: 55 },
      { productId: pBiscuits, qty: 10, sellingPrice: 27 }
    ]);

    return state;
  }

  return {
    buildDemoState: buildDemoState
  };
});
