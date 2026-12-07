(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.FatiI18n = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var LANGUAGES = [
    { code: 'en', label: 'English', nativeLabel: 'English', shortLabel: 'EN' },
    { code: 'am', label: 'Amharic (አማርኛ)', nativeLabel: 'አማርኛ', shortLabel: 'አማ' }
  ];

  var STRINGS = {
    en: {
      appTitleDefault: 'Fati Mini-Market',
      dailyShopTracker: 'Daily shop tracker',
      savedOnDevicePill: 'Saved on this device only',
      navHome: 'Home',
      navSell: 'Sell',
      navBuy: 'Buy',
      navStock: 'Stock',
      navMore: 'More',
      sideProfit: 'Profit report',
      sideImport: 'Import from Excel',
      sideSettings: 'Settings & Backup',
      backToMore: '← More',
      closeDialog: 'Close dialog',
      cancel: 'Cancel',
      confirm: 'Confirm',
      save: 'Save',
      saving: 'Saving...',
      remove: 'Remove',
      edit: 'Edit',
      delete: 'Delete',
      clear: 'Clear',
      all: 'All',
      exampleBadge: 'Example',
      exampleDataBadge: 'Example data',

      // Welcome modal
      welcomeTitle: 'Welcome to Fati Mini-Market',
      welcomeIntro: 'Welcome! Track your daily sales, stock, purchases, and estimated profit right from your phone.',
      welcomeLocalNotice: 'All records stay saved in this browser on this device only.',
      welcomeLoadDemo: 'Load example shop data',
      welcomeLoadDemoHint: 'See realistic sample products, purchases, and sales (labeled Example) that you can remove anytime.',
      welcomeStartEmpty: 'Start with an empty shop',
      toastDemoLoaded: 'Example shop data loaded.',
      toastEmptyStarted: 'Ready! Add categories and products or import from Excel.',

      // Dashboard
      todayPrefix: 'Today · {date}',
      switchToDark: 'Switch to dark theme',
      switchToLight: 'Switch to light theme',
      switchLangToAm: 'Switch language to Amharic',
      switchLangToEn: 'Switch language to English',
      backupReminderTitle: 'Reminder: Back up your records',
      backupReminderBody: 'Your data is saved only on this device. Download a backup file so nothing is lost.',
      backUpNow: 'Back up',
      later: 'Later',
      recordSaleCta: '+ Record a sale',
      recordPurchaseCta: 'Record a purchase',
      checkStockCta: 'Check stock',
      todaySoFar: 'Today so far',
      moneyInToday: 'Money in today (sales)',
      last7Days: 'Last 7 days',
      spentOnStockToday: 'Spent on stock today',
      purchasesCountToday: '{count} purchase(s) today',
      estimatedProfitToday: 'Estimated profit today',
      profitFormulaHint: 'Money in minus cost of items sold',
      runningLow: 'Running low',
      itemsInStockSummary: '{units} items in stock ({products} products)',
      noProductsYetTitle: 'No products yet',
      noProductsYetDash: 'Add your first products in Stock, or import them from Excel.',
      addProductsBtn: 'Add products',
      allStockedUp: 'All products look well stocked right now.',
      nLeft: '{count} left',

      // Sell
      sellTitle: 'Sell',
      sellSubtitle: 'Tap items to add them to a sale',
      tabRecordSale: 'Record a sale',
      tabSalesHistory: 'Sales history ({count})',
      searchProductsPlaceholder: 'Search products...',
      noProductsToSellTitle: 'No products to sell yet',
      noProductsToSellBody: 'Add products in Stock first, or import a spreadsheet.',
      goToStock: 'Go to Stock',
      noMatchingProductsTitle: 'No matching products',
      noMatchingProductsBody: 'Try another search word or clear the category filter.',
      inSaleCount: '{count} in sale',
      outOfStock: 'Out of stock',
      currentSale: 'Current sale',
      tapToBuildSale: 'Tap any product to start building a sale.',
      nInStock: '({count} in stock)',
      decreaseQty: 'Decrease quantity',
      increaseQty: 'Increase quantity',
      qtyFor: 'Quantity for {name}',
      priceFor: 'Selling price for {name}',
      onlyNLeft: 'Only {count} {name} left in stock.',
      belowCostWarning: 'Price is below latest cost ({cost}).',
      saleDate: 'Sale date',
      total: 'Total',
      saveSale: 'Save sale',
      toastSaleSaved: 'Sale saved ({amount}).',
      allDates: 'All dates',
      today: 'Today',
      thisWeek: 'This week',
      thisMonth: 'This month',
      customDates: 'Custom dates',
      fromDate: 'From',
      toDate: 'To',
      noSalesInPeriodTitle: 'No sales recorded for this period',
      noSalesInPeriodBody: 'Tap "Record a sale" to save your first sale.',
      estProfitLabel: 'Est. profit:',
      deleteSaleBtn: 'Delete sale',
      deleteSaleConfirmTitle: 'Delete this sale?',
      deleteSaleConfirmMsg: 'Deleting this sale will remove it from sales history and return the sold items back into stock.',
      deleteSaleConfirmBtn: 'Yes, delete sale',
      toastSaleDeleted: 'Sale deleted and stock restored.',

      // Buy
      buyTitle: 'Buy stock',
      buySubtitle: 'Record stock bought from suppliers',
      tabRecordPurchase: 'Record a purchase',
      tabPurchaseHistory: 'Purchase history ({count})',
      noProductsBuyBody: 'Add a product in Stock before recording a purchase.',
      addAProduct: 'Add a product',
      itemNumber: 'Item {num}',
      productLabel: 'Product',
      chooseProductOption: '-- Choose a product --',
      productStockOption: '{name} ({count} in stock)',
      quantityBought: 'Quantity bought',
      costPerUnit: 'Cost per unit ({currency})',
      costChangedNotice: 'Cost changed from {oldCost} to {newCost}. Older stock keeps its original cost; this new batch will use the new cost.',
      addAnotherItem: '+ Add another item to this purchase',
      purchaseDate: 'Purchase date',
      supplierNote: 'Supplier or note (optional)',
      supplierNotePlaceholder: 'e.g. Merkato supplier',
      totalSpentOnStock: 'Total spent on stock',
      savePurchase: 'Save purchase',
      toastPurchaseSaved: 'Purchase saved ({amount}). Stock updated.',
      toastCostUpdated: ' Latest product cost updated.',
      filterByProduct: 'Filter by product',
      allProducts: 'All products',
      noPurchasesTitle: 'No purchases recorded for this filter',
      noPurchasesBody: 'Record stock bought from suppliers using the "Record a purchase" tab.',
      addedToBatches: 'Added to stock batches',
      deletePurchaseBtn: 'Delete purchase',
      deletePurchaseConfirmTitle: 'Delete this purchase?',
      deletePurchaseConfirmMsg: 'This will remove the purchase record and subtract its stock batch (only allowed if none of its units were sold yet).',
      deletePurchaseConfirmBtn: 'Yes, delete purchase',
      toastPurchaseDeleted: 'Purchase deleted and stock updated.',

      // Stock
      stockTitle: 'Stock',
      stockSubtitle: 'Manage products, prices, categories, and stock',
      addProductBtn: '+ Add product',
      tabProducts: 'Products',
      tabCategories: 'Categories ({count})',
      tabStockLog: 'Stock log',
      filterActive: 'Active',
      filterLow: 'Running low',
      filterOut: 'Out of stock',
      filterArchived: 'Archived',
      allCategories: 'All categories',
      noProductsMatchViewTitle: 'No products match this view',
      noProductsMatchViewBody: 'Add a new product, import from Excel, or clear your filters.',
      importFromExcelBtn: 'Import from Excel',
      uncategorized: 'Uncategorized',
      sellingPriceLabel: 'Selling price',
      latestCostLabel: 'Latest cost',
      alertAtLabel: 'Alert at',
      alertOff: 'Off',
      restoreProduct: 'Restore product',
      adjustStock: 'Adjust stock',
      buyQuickBtn: 'Buy',
      archiveTitle: 'Archive "{name}"?',
      deleteProductTitle: 'Delete "{name}"?',
      archiveMsg: 'This product has past sales or purchases, so archiving hides it from daily selling while keeping your past profit and history accurate.',
      deleteProductMsg: 'This product has no sales or purchases yet and will be permanently removed.',
      archiveConfirmBtn: 'Archive product',
      deleteConfirmBtn: 'Delete product',
      toastProductArchived: 'Product archived.',
      toastProductDeleted: 'Product deleted.',
      toastProductRestored: 'Product restored to active stock.',
      newCategoryLabel: 'New category name',
      newCategoryPlaceholder: 'e.g. Bakery, Dairy, Drinks',
      addBtn: 'Add',
      noCategoriesTitle: 'No categories yet',
      noCategoriesBody: 'Create a category above (like Groceries or Drinks) before adding products.',
      activeProductsCount: '{count} active product(s)',
      rename: 'Rename',
      toastCategoryAdded: 'Category "{name}" added.',
      renameCategoryTitle: 'Rename category',
      categoryNameLabel: 'Category name',
      toastCategoryRenamed: 'Category renamed.',
      deleteCategoryTitle: 'Delete "{name}"?',
      deleteCategoryMsg: 'Categories can only be deleted when no products use them.',
      deleteCategoryBtn: 'Delete category',
      toastCategoryDeleted: 'Category deleted.',
      noAdjustmentsTitle: 'No manual stock adjustments yet',
      noAdjustmentsBody: 'When you correct stock (for example after a recount or damaged goods), the change and reason are logged here.',
      reasonPrefix: 'Reason: {reason}',

      // Product modal & Adjust stock modal
      toastCreateCategoryFirst: 'Please create a category first (e.g. Groceries).',
      productNameLabel: 'Product name',
      productNamePlaceholder: 'e.g. Sugar (1kg)',
      categoryLabel: 'Category',
      qtyInStockNowLabel: 'Quantity in stock now',
      editStockHint: 'To change stock quantity safely, use Adjust stock or record a purchase/sale.',
      purchaseCostLabel: 'Purchase cost ({currency})',
      sellingPriceModalLabel: 'Selling price ({currency})',
      lowStockAlertLabel: 'Low-stock alert quantity (optional)',
      lowStockAlertHint: 'You will see a warning when stock reaches this number or lower.',
      saveChanges: 'Save changes',
      editProductTitle: 'Edit product',
      addProductTitle: 'Add a product',
      toastProductUpdated: 'Product updated.',
      toastProductAdded: 'Product added.',
      adjustStockTitle: 'Adjust stock',
      currentStockFor: 'Current stock for {name}: {count}',
      correctStockQtyLabel: 'Correct stock quantity',
      reasonForChangeLabel: 'Reason for change',
      reasonPlaceholder: 'e.g. Shelf recount, damaged bag, expired',
      updateStockBtn: 'Update stock',
      toastStockAdjusted: 'Stock adjusted and logged.',

      // More Hub
      moreTitle: 'More',
      moreSubtitle: 'Reports, Excel import, settings & backups',
      moreProfitTitle: 'Profit tracking',
      moreProfitDesc: 'See money in, cost of items sold, and estimated profit',
      moreImportTitle: 'Import from Excel',
      moreImportDesc: 'Download template or upload .xlsx to add/update products',
      moreSettingsTitle: 'Settings & Backup',
      moreSettingsDesc: 'Currency, language, theme, sample data, backup & export',
      moreHelpTitle: 'How it works (Plain-language guide)',
      moreHelpDesc: 'Simple explanation of stock batches, profit, and backups',
      deviceOnlyTitle: 'Saved on this device only',
      deviceOnlyBody: 'Your shop records stay in this browser and do not sync between phones or computers. Back up regularly in Settings & Backup.',

      // Profit
      profitTitle: 'Profit tracking',
      profitSubtitle: 'Based on actual purchase batch costs (oldest stock sold first)',
      moneyInRevenue: 'Money in (sales revenue)',
      salesUnitsSummary: '{sales} sale(s) · {units} units sold',
      costOfItemsSold: 'Cost of items sold',
      originalBatchCostHint: 'Original batch cost of sold units',
      estimatedProfit: 'Estimated profit',
      spentInPeriodTitle: 'Spent on stock in this period: {amount}',
      spentInPeriodBody: 'Money spent buying new stock and unsold items still on your shelves are not treated as profit or loss. Shop expenses like rent or electricity are not included.',
      noSalesProfitTitle: 'No sales in this period',
      noSalesProfitBody: 'Record a sale to see profit broken down by product.',
      profitByProduct: 'Profit by product',
      colProduct: 'Product',
      colSold: 'Sold',
      colMoneyIn: 'Money in',
      colCost: 'Cost',
      colEstProfit: 'Est. profit',
      archivedTag: 'Archived',

      // Import
      importTitle: 'Import from Excel',
      importSubtitle: 'Add or update many products at once using an .xlsx file',
      importStep1Title: '1. Download the sample template',
      importStep1Body: 'Use these exact columns: Product Name, Category, Quantity, Purchase Cost, Selling Price, and optional Low-Stock Alert Quantity.',
      downloadTemplateBtn: 'Download sample template (.xlsx)',
      toastTemplateDownloaded: 'Sample Excel template downloaded.',
      importStep2Title: '2. Upload your Excel file',
      importStep2Body: 'Nothing is saved until you preview every row and tap Confirm.',
      toastFileReadError: 'Could not read that file. Please try again.',
      importCompleteTitle: 'Import complete!',
      importSummaryLine: 'Added: {added} · Updated: {updated} · Skipped (with problems): {skipped}',
      previewTitle: 'Preview: {fileName}',
      possibleDuplicateTitle: 'Possible duplicate import',
      possibleDuplicateHint: 'Only continue if you are sure you want to import it again.',
      badgeNew: 'New',
      badgeWillUpdate: 'Will update',
      badgeHasProblem: 'Has a problem',
      countNew: '{count} New',
      countWillUpdate: '{count} Will update',
      countHasProblem: '{count} Has a problem',
      rowLabel: 'Row {num}: {name}',
      missingNamePlaceholder: '(Missing name)',
      beforeLabel: 'Before',
      afterLabel: 'After',
      qtyShort: 'Qty: {val}',
      costShort: 'Cost: {val}',
      priceShort: 'Price: {val}',
      alertShort: 'Alert: {val}',
      categoryShort: 'Category: {val}',
      fixProblemsBtn: 'Fix file problems before importing',
      confirmImportBtn: 'Confirm import ({count} valid row(s))',
      toastImported: 'Imported {added} new and {updated} updated products.',
      pastImportsTitle: 'Past imports',

      // Settings
      settingsTitle: 'Settings & Backup',
      settingsSubtitle: 'Shop preferences, language, sample data & backups',
      shopDetailsTitle: 'Shop details, language & currency',
      shopNameLabel: 'Shop name',
      languageLabel: 'Language',
      currencyLabel: 'Currency',
      otherCurrencyOption: 'Other currency code...',
      customCurrencyLabel: 'Custom currency code',
      customCurrencyPlaceholder: 'e.g. UGX',
      currencyNote: 'Changing currency updates the label everywhere; it does not convert past numbers.',
      appearanceLabel: 'Appearance',
      themeLight: 'Light',
      themeDark: 'Dark',
      saveSettingsBtn: 'Save settings',
      toastEnterShopName: 'Please enter a shop name.',
      toastEnterCurrency: 'Please enter a currency code (e.g. ETB or USD).',
      toastSettingsSaved: 'Settings saved.',
      backupExportTitle: 'Back up & export',
      lastBackupLabel: 'Last backup: {date}',
      noBackupYet: 'No backup downloaded yet.',
      downloadBackupBtn: 'Download full backup (.json)',
      toastBackupDownloaded: 'Backup file downloaded.',
      exportExcelBtn: 'Export records to Excel (.xlsx)',
      toastExcelExported: 'Shop records exported to Excel.',
      restoreBackupLabel: 'Restore from backup file (.json)',
      restoreConfirmTitle: 'Restore from backup?',
      restoreConfirmMsg: 'Restoring "{fileName}" will replace all current products, stock, purchases, and sales on this device.',
      restoreConfirmWarn: 'Make sure you have backed up any recent entries before replacing.',
      restoreConfirmBtn: 'Replace & restore',
      toastBackupRestored: 'Backup restored.',
      toastInvalidBackupFile: 'Could not read this backup file. Make sure it is a valid .json backup.',
      exampleDataCardTitle: 'Example (demo) data',
      exampleDataActiveDesc: 'Example products, purchases, and sales are currently shown with an Example label.',
      exampleDataEmptyDesc: 'No example data is currently loaded.',
      removeExampleOnlyBtn: 'Remove example data only',
      resetDemoBtn: 'Reset shop & load example data',
      removeExampleTitle: 'Remove example data?',
      removeExampleMsg: 'This removes the sample products, purchases, and sales labeled "Example". Any real products, purchases, or sales you entered will be kept.',
      removeExampleConfirmBtn: 'Remove example data',
      toastExampleRemoved: 'Example data removed ({count} sample products cleared).',
      toastExampleKeptNote: ' {count} item(s) used in your real records were kept.',
      resetDemoTitle: 'Reset shop & load example data?',
      resetDemoMsg: 'This will replace all current records on this device with fresh example data.',
      resetDemoConfirmBtn: 'Reset & load example',
      whereDataLivesTitle: 'Where your data is saved',
      whereDataLivesBody: 'All records are stored locally in this browser on this device. They are not synced between different phones or computers. To move your records to another device, download a backup file here and restore it there.',

      // Help / Glossary
      helpTitle: 'How it works',
      helpSubtitle: 'Plain-language guide for daily shop use',
      glossary: [
        ['Stock', 'Items currently on your shelves ready to sell.'],
        ['Stock batch', 'A group of units bought together at one price.'],
        ['Oldest stock sold first', 'When you buy the same item at two prices, sales take from the older batch first so your profit stays accurate.'],
        ['Money in (sales)', 'Total money received from customers for sales.'],
        ['Spent on stock', 'Money paid to suppliers when buying stock.'],
        ['Cost of items sold', 'What the items you actually sold originally cost the shop.'],
        ['Estimated profit', 'Money in minus cost of items sold. Unsold stock is never counted as profit or loss.'],
        ['Running low', 'Stock at or below your chosen alert quantity.']
      ]
    },

    am: {
      appTitleDefault: 'ፋቲ ሚኒ-ማርኬት',
      dailyShopTracker: 'የዕለት ተዕለት የሱቅ መዝገብ',
      savedOnDevicePill: 'በዚህ መሣሪያ ላይ ብቻ የተቀመጠ',
      navHome: 'መነሻ',
      navSell: 'ሽያጭ',
      navBuy: 'ግዢ',
      navStock: 'ክምችት',
      navMore: 'ተጨማሪ',
      sideProfit: 'የትርፍ ሪፖርት',
      sideImport: 'ከኤክሴል አስገባ',
      sideSettings: 'ቅንብሮች እና ምትኬ',
      backToMore: '← ተጨማሪ',
      closeDialog: 'መዝጊያ',
      cancel: 'ተው',
      confirm: 'አረጋግጥ',
      save: 'አስቀምጥ',
      saving: 'በማስቀመጥ ላይ...',
      remove: 'አስወግድ',
      edit: 'አስተካክል',
      delete: 'አጥፋ',
      clear: 'አጽዳ',
      all: 'ሁሉም',
      exampleBadge: 'ምሳሌ',
      exampleDataBadge: 'የሙከራ መረጃ',

      // Welcome modal
      welcomeTitle: 'እንኳን ወደ ፋቲ ሚኒ-ማርኬት በደህና መጡ',
      welcomeIntro: 'የዕለት ተዕለት ሽያጭዎን፣ የእቃ ክምችትዎን፣ ግዢዎን እና ግምታዊ ትርፍዎን በቀላሉ በስልክዎ ይከታተሉ።',
      welcomeLocalNotice: 'ሁሉም መረጃዎች የሚቀመጡት በዚህ ስልክ ወይም ኮምፒውተር ብራውዘር ውስጥ ብቻ ነው።',
      welcomeLoadDemo: 'የሙከራ መረጃ ጫን',
      welcomeLoadDemoHint: 'በ "ምሳሌ" የተለዩ የናሙና እቃዎችን፣ ግዢዎችን እና ሽያጮችን ይመልከቱ (በፈለጉት ጊዜ ማጥፋት ይችላሉ)።',
      welcomeStartEmpty: 'በባዶ ሱቅ ጀምር',
      toastDemoLoaded: 'የሙከራ መረጃ ተጭኗል።',
      toastEmptyStarted: 'ዝግጁ ነው! ምድቦችንና እቃዎችን ያክሉ ወይም ከኤክሴል ያስገቡ።',

      // Dashboard
      todayPrefix: 'ዛሬ · {date}',
      switchToDark: 'ወደ ጥቁር ገጽታ ቀይር',
      switchToLight: 'ወደ ብርሃን ገጽታ ቀይር',
      switchLangToAm: 'ቋንቋውን ወደ አማርኛ ቀይር',
      switchLangToEn: 'ቋንቋውን ወደ እንግሊዝኛ ቀይር',
      backupReminderTitle: 'ማስታወሻ፡ የመረጃ ምትኬ (Backup) ያውርዱ',
      backupReminderBody: 'መረጃዎ የተቀመጠው በዚህ መሣሪያ ላይ ብቻ ነው። እንዳይጠፋብዎ ምትኬ ያውርዱ።',
      backUpNow: 'ምትኬ አውርድ',
      later: 'በኋላ',
      recordSaleCta: '+ ሽያጭ መዝግብ',
      recordPurchaseCta: 'ግዢ መዝግብ',
      checkStockCta: 'ክምችት እይ',
      todaySoFar: 'የዛሬ ውሎ',
      moneyInToday: 'ዛሬ የገባ ገንዘብ (ሽያጭ)',
      last7Days: 'ያለፉት 7 ቀናት',
      spentOnStockToday: 'ዛሬ ለእቃ ግዢ የወጣ',
      purchasesCountToday: 'ዛሬ {count} ግዢ(ዎች)',
      estimatedProfitToday: 'የዛሬ ግምታዊ ትርፍ',
      profitFormulaHint: 'ከሽያጭ የገባ ሲቀነስ የተሸጡ እቃዎች ዋጋ',
      runningLow: 'እያለቁ ያሉ እቃዎች',
      itemsInStockSummary: '{units} እቃዎች በክምችት ({products} ዓይነቶች)',
      noProductsYetTitle: 'ምንም እቃዎች የሉም',
      noProductsYetDash: 'መጀመሪያ በክምችት ውስጥ እቃዎችን ያክሉ ወይም ከኤክሴል ያስገቡ።',
      addProductsBtn: 'እቃዎችን አክል',
      allStockedUp: 'ሁሉም እቃዎች በበቂ ሁኔታ በክምችት ውስጥ አሉ።',
      nLeft: '{count} ቀርቷል',

      // Sell
      sellTitle: 'ሽያጭ',
      sellSubtitle: 'ወደ ሽያጭ ለመጨመር እቃውን ይንኩ',
      tabRecordSale: 'ሽያጭ መዝግብ',
      tabSalesHistory: 'የሽያጭ ታሪክ ({count})',
      searchProductsPlaceholder: 'እቃ ፈልግ...',
      noProductsToSellTitle: 'የሚሸጥ እቃ ገና የለም',
      noProductsToSellBody: 'መጀመሪያ በክምችት ክፍል እቃዎችን ያክሉ ወይም ከኤክሴል ያስገቡ።',
      goToStock: 'ወደ ክምችት ሂድ',
      noMatchingProductsTitle: 'ተዛማጅ እቃ አልተገኘም',
      noMatchingProductsBody: 'ሌላ ቃል ይፈልጉ ወይም የምድብ ማጣሪያውን ያጥፉ።',
      inSaleCount: '{count} ተመርጧል',
      outOfStock: 'አልቋል',
      currentSale: 'የአሁኑ ሽያጭ',
      tapToBuildSale: 'ሽያጭ ለመጀመር ከላይ ያሉትን እቃዎች ይንኩ።',
      nInStock: '({count} በክምችት)',
      decreaseQty: 'ብዛት ቀንስ',
      increaseQty: 'ብዛት ጨምር',
      qtyFor: 'የ{name} ብዛት',
      priceFor: 'የ{name} መሸጫ ዋጋ',
      onlyNLeft: 'በክምችት ውስጥ የቀረው {count} {name} ብቻ ነው።',
      belowCostWarning: 'ዋጋው ከመግዣ ዋጋው ({cost}) ያነሰ ነው።',
      saleDate: 'የሽያጭ ቀን',
      total: 'ጠቅላላ ድምር',
      saveSale: 'ሽያጭ አስቀምጥ',
      toastSaleSaved: 'ሽያጭ ተመዝግቧል ({amount})።',
      allDates: 'ሁሉም ቀናት',
      today: 'ዛሬ',
      thisWeek: 'በዚህ ሳምንት',
      thisMonth: 'በዚህ ወር',
      customDates: 'የቀን ክልል',
      fromDate: 'ከ',
      toDate: 'እስከ',
      noSalesInPeriodTitle: 'በዚህ ጊዜ ውስጥ የተመዘገበ ሽያጭ የለም',
      noSalesInPeriodBody: 'የመጀመሪያ ሽያጭዎን ለመመዝገብ "ሽያጭ መዝግብ" የሚለውን ይንኩ።',
      estProfitLabel: 'ግምታዊ ትርፍ፡',
      deleteSaleBtn: 'ሽያጩን አጥፋ',
      deleteSaleConfirmTitle: 'ይህን ሽያጭ ማጥፋት ይፈልጋሉ?',
      deleteSaleConfirmMsg: 'ይህን ሽያጭ ማጥፋት ከታሪክ ያስወግደዋል፤ የተሸጡት እቃዎችም ወደ ክምችት ይመለሳሉ።',
      deleteSaleConfirmBtn: 'አዎ፣ ሽያጩን አጥፋ',
      toastSaleDeleted: 'ሽያጭ ተሰርዟል፤ ክምችቱም ተመልሷል።',

      // Buy
      buyTitle: 'ግዢ',
      buySubtitle: 'ከአቅራቢዎች የተገዙ እቃዎችን ይመዝግቡ',
      tabRecordPurchase: 'ግዢ መዝግብ',
      tabPurchaseHistory: 'የግዢ ታሪክ ({count})',
      noProductsBuyBody: 'ግዢ ከመመዝገብዎ በፊት በክምችት ውስጥ እቃ ያክሉ።',
      addAProduct: 'እቃ አክል',
      itemNumber: 'እቃ {num}',
      productLabel: 'እቃ',
      chooseProductOption: '-- እቃ ይምረጡ --',
      productStockOption: '{name} ({count} በክምችት)',
      quantityBought: 'የተገዛው ብዛት',
      costPerUnit: 'የአንዱ መግዣ ዋጋ ({currency})',
      costChangedNotice: 'መግዣ ዋጋው ከ{oldCost} ወደ {newCost} ተቀይሯል። የቆየው ክምችት በቀድሞ ዋጋው ይቆያል፤ ይህ አዲስ ግዢ በአዲሱ ዋጋ ይመዘገባል።',
      addAnotherItem: '+ ሌላ እቃ ወደዚህ ግዢ ጨምር',
      purchaseDate: 'የግዢ ቀን',
      supplierNote: 'አቅራቢ ወይም ማስታወሻ (አማራጭ)',
      supplierNotePlaceholder: 'ለምሳሌ፡ መርካቶ አቅራቢ',
      totalSpentOnStock: 'ለግዢ የወጣ ጠቅላላ ገንዘብ',
      savePurchase: 'ግዢ አስቀምጥ',
      toastPurchaseSaved: 'ግዢ ተመዝግቧል ({amount})። ክምችት ጨምሯል።',
      toastCostUpdated: ' የእቃው የቅርብ ጊዜ መግዣ ዋጋ ተሻሽሏል።',
      filterByProduct: 'በእቃ አጣራ',
      allProducts: 'ሁሉም እቃዎች',
      noPurchasesTitle: 'በዚህ ማጣሪያ የተገኘ ግዢ የለም',
      noPurchasesBody: 'አዲስ ግዢ ለመመዝገብ "ግዢ መዝግብ" የሚለውን ይጠቀሙ።',
      addedToBatches: 'ወደ ክምችት ገብቷል',
      deletePurchaseBtn: 'ግዢውን አጥፋ',
      deletePurchaseConfirmTitle: 'ይህን ግዢ ማጥፋት ይፈልጋሉ?',
      deletePurchaseConfirmMsg: 'የግዢውን መዝገብ ያጠፋል እና እቃውን ከክምችት ይቀንሳል (የሚፈቀደው ከዚህ ግዢ ምንም እቃ ገና ካልተሸጠ ብቻ ነው)።',
      deletePurchaseConfirmBtn: 'አዎ፣ ግዢውን አጥፋ',
      toastPurchaseDeleted: 'ግዢ ተሰርዟል፤ ክምችቱም ተስተካክሏል።',

      // Stock
      stockTitle: 'ክምችት',
      stockSubtitle: 'እቃዎችን፣ ዋጋዎችን፣ ምድቦችን እና ክምችትን ያስተዳድሩ',
      addProductBtn: '+ እቃ አክል',
      tabProducts: 'እቃዎች',
      tabCategories: 'ምድቦች ({count})',
      tabStockLog: 'የክምችት ማስተካከያ',
      filterActive: 'ንቁ',
      filterLow: 'እያለቁ ያሉ',
      filterOut: 'ያለቁ',
      filterArchived: 'የተቀመጡ (Archived)',
      allCategories: 'ሁሉም ምድቦች',
      noProductsMatchViewTitle: 'በዚህ ማጣሪያ ውስጥ እቃ አልተገኘም',
      noProductsMatchViewBody: 'አዲስ እቃ ያክሉ፣ ከኤክሴል ያስገቡ ወይም ማጣሪያውን ያጽዱ።',
      importFromExcelBtn: 'ከኤክሴል አስገባ',
      uncategorized: 'ምድብ የለውም',
      sellingPriceLabel: 'መሸጫ ዋጋ',
      latestCostLabel: 'የመግዣ ዋጋ',
      alertAtLabel: 'ማስጠንቀቂያ',
      alertOff: 'የለም',
      restoreProduct: 'እቃውን መልስ',
      adjustStock: 'ክምችት አስተካክል',
      buyQuickBtn: 'ግዛ',
      archiveTitle: '"{name}" ይቀመጥ (Archive)?',
      deleteProductTitle: '"{name}" ይጥፋ?',
      archiveMsg: 'ይህ እቃ የቀድሞ የሽያጭ ወይም የግዢ ታሪክ ስላለው፣ ታሪኩና ትርፉ እንዳይዛባ ከዕለት ሽያጭ ብቻ ይደበቃል።',
      deleteProductMsg: 'ይህ እቃ ምንም የሽያጭ ወይም የግዢ ታሪክ ስለሌለው ሙሉ በሙሉ ይጠፋል።',
      archiveConfirmBtn: 'እቃውን ደብቅ',
      deleteConfirmBtn: 'እቃውን አጥፋ',
      toastProductArchived: 'እቃው ተደብቋል (Archived)።',
      toastProductDeleted: 'እቃው ተሰርዟል።',
      toastProductRestored: 'እቃው ወደ ንቁ ክምችት ተመልሷል።',
      newCategoryLabel: 'አዲስ የምድብ ስም',
      newCategoryPlaceholder: 'ለምሳሌ፡ ዳቦ፣ መጠጦች፣ ሸቀጣሸቀጥ',
      addBtn: 'አክል',
      noCategoriesTitle: 'ምንም ምድብ የለም',
      noCategoriesBody: 'እቃዎችን ከመጨመርዎ በፊት ከላይ ምድብ ይፍጠሩ (ለምሳሌ፡ ሸቀጣሸቀጥ ወይም መጠጦች)።',
      activeProductsCount: '{count} ንቁ እቃ(ዎች)',
      rename: 'ስም ቀይር',
      toastCategoryAdded: 'ምድብ "{name}" ታክሏል።',
      renameCategoryTitle: 'የምድብ ስም ቀይር',
      categoryNameLabel: 'የምድብ ስም',
      toastCategoryRenamed: 'የምድብ ስም ተቀይሯል።',
      deleteCategoryTitle: '"{name}" ይጥፋ?',
      deleteCategoryMsg: 'ምድብ ሊጠፋ የሚችለው በውስጡ ምንም እቃ ከሌለ ብቻ ነው።',
      deleteCategoryBtn: 'ምድቡን አጥፋ',
      toastCategoryDeleted: 'ምድብ ተሰርዟል።',
      noAdjustmentsTitle: 'ምንም የክምችት ማስተካከያ የለም',
      noAdjustmentsBody: 'ክምችትን በእጅ ሲያስተካክሉ (ለምሳሌ በቆጠራ ወይም በተበላሸ እቃ ምክንያት) ምክንያቱ እዚህ ይመዘገባል።',
      reasonPrefix: 'ምክንያት፡ {reason}',

      // Product modal & Adjust stock modal
      toastCreateCategoryFirst: 'እባክዎ መጀመሪያ ምድብ ይፍጠሩ (ለምሳሌ፡ ሸቀጣሸቀጥ)።',
      productNameLabel: 'የእቃው ስም',
      productNamePlaceholder: 'ለምሳሌ፡ ስኳር (1 ኪሎ)',
      categoryLabel: 'ምድብ',
      qtyInStockNowLabel: 'አሁን በክምችት ያለው ብዛት',
      editStockHint: 'የክምችት ብዛትን በትክክል ለመቀየር "ክምችት አስተካክል" የሚለውን ይጠቀሙ ወይም ግዢ/ሽያጭ ይመዝግቡ።',
      purchaseCostLabel: 'የመግዣ ዋጋ ({currency})',
      sellingPriceModalLabel: 'የመሸጫ ዋጋ ({currency})',
      lowStockAlertLabel: 'ዝቅተኛ ክምችት ማስጠንቀቂያ (አማራጭ)',
      lowStockAlertHint: 'ክምችቱ ከዚህ ቁጥር ወይም ከዚያ በታች ሲሆን ማስጠንቀቂያ ያያሉ።',
      saveChanges: 'ለውጦችን አስቀምጥ',
      editProductTitle: 'እቃ አስተካክል',
      addProductTitle: 'አዲስ እቃ አክል',
      toastProductUpdated: 'እቃው ተሻሽሏል።',
      toastProductAdded: 'እቃው ታክሏል።',
      adjustStockTitle: 'ክምችት አስተካክል',
      currentStockFor: 'የ{name} አሁን ያለው ክምችት፡ {count}',
      correctStockQtyLabel: 'ትክክለኛው የክምችት ብዛት',
      reasonForChangeLabel: 'የለውጡ ምክንያት',
      reasonPlaceholder: 'ለምሳሌ፡ የመደርደሪያ ቆጠራ፣ የተበላሸ እቃ',
      updateStockBtn: 'ክምችቱን አዘምን',
      toastStockAdjusted: 'ክምችቱ ተስተካክሎ ተመዝግቧል።',

      // More Hub
      moreTitle: 'ተጨማሪ',
      moreSubtitle: 'ሪፖርቶች፣ የኤክሴል ማስገቢያ፣ ቅንብሮች እና ምትኬ',
      moreProfitTitle: 'የትርፍ ክትትል',
      moreProfitDesc: 'የገባ ገንዘብ፣ የተሸጡ እቃዎች ዋጋ እና ግምታዊ ትርፍ ይመልከቱ',
      moreImportTitle: 'ከኤክሴል አስገባ',
      moreImportDesc: 'ናሙና ያውርዱ ወይም የ.xlsx ፋይል በመጫን እቃዎችን በብዛት ያክሉ',
      moreSettingsTitle: 'ቅንብሮች እና ምትኬ',
      moreSettingsDesc: 'ምንዛሬ፣ ቋንቋ፣ ገጽታ፣ የሙከራ መረጃ እና ምትኬ',
      moreHelpTitle: 'አጠቃቀም መመሪያ (ቀላል ማብራሪያ)',
      moreHelpDesc: 'ስለ ክምችት፣ ትርፍ እና ምትኬ ቀላል ማብራሪያ',
      deviceOnlyTitle: 'በዚህ መሣሪያ ላይ ብቻ የተቀመጠ',
      deviceOnlyBody: 'የሱቅዎ መረጃ የሚቀመጠው በዚህ ብራውዘር ውስጥ ብቻ ነው፤ በስልኮች ወይም ኮምፒውተሮች መካከል በራሱ አይጋራም። በቅንብሮች ውስጥ በመደበኛነት ምትኬ ያውርዱ።',

      // Profit
      profitTitle: 'የትርፍ ክትትል',
      profitSubtitle: 'በትክክለኛ የመግዣ ዋጋ ላይ የተመሠረተ (ቀድሞ የገባው እቃ ቀድሞ ይሸጣል)',
      moneyInRevenue: 'የገባ ገንዘብ (ሽያጭ)',
      salesUnitsSummary: '{sales} ሽያጭ(ዎች) · {units} እቃዎች ተሽጠዋል',
      costOfItemsSold: 'የተሸጡ እቃዎች መግዣ ዋጋ',
      originalBatchCostHint: 'የተሸጡት እቃዎች የመጀመሪያ መግዣ ዋጋ',
      estimatedProfit: 'ግምታዊ ትርፍ',
      spentInPeriodTitle: 'በዚህ ጊዜ ውስጥ ለግዢ የወጣ፡ {amount}',
      spentInPeriodBody: 'አዲስ እቃ ለመግዛት የወጣ ገንዘብ እና ገና ያልተሸጡ እቃዎች እንደ ትርፍ ወይም ኪሳራ አይቆጠሩም። እንደ ኪራይ፣ ደመወዝ እና መብራት ያሉ ወጪዎች አልተካተቱም።',
      noSalesProfitTitle: 'በዚህ ጊዜ ውስጥ ሽያጭ የለም',
      noSalesProfitBody: 'ትርፉን በእቃ ዓይነት ለማየት ሽያጭ ይመዝግቡ።',
      profitByProduct: 'ትርፍ በእቃ ዓይነት',
      colProduct: 'እቃ',
      colSold: 'የተሸጠ',
      colMoneyIn: 'ገቢ',
      colCost: 'ወጪ',
      colEstProfit: 'ግምታዊ ትርፍ',
      archivedTag: 'የተደበቀ',

      // Import
      importTitle: 'ከኤክሴል አስገባ',
      importSubtitle: 'የ.xlsx ፋይል በመጠቀም ብዙ እቃዎችን በአንድ ጊዜ ያክሉ ወይም ያሻሽሉ',
      importStep1Title: '1. የናሙና ፋይሉን ያውርዱ',
      importStep1Body: 'እነዚህን ርዕሶች ይጠቀሙ፡ Product Name, Category, Quantity, Purchase Cost, Selling Price እና አማራጭ Low-Stock Alert Quantity።',
      downloadTemplateBtn: 'የናሙና ፋይል አውርድ (.xlsx)',
      toastTemplateDownloaded: 'የናሙና ኤክሴል ፋይል ወርዷል።',
      importStep2Title: '2. የኤክሴል ፋይልዎን ይጫኑ',
      importStep2Body: 'እያንዳንዱን ረድፍ አይተው "አረጋግጥ" እስካልነኩ ድረስ ምንም ነገር አይቀመጥም።',
      toastFileReadError: 'ፋይሉን ማንበብ አልተቻለም። እባክዎ እንደገና ይሞክሩ።',
      importCompleteTitle: 'ማስገባቱ ተጠናቋል!',
      importSummaryLine: 'የታከሉ፡ {added} · የተሻሻሉ፡ {updated} · የታለፉ (ችግር ያለባቸው)፡ {skipped}',
      previewTitle: 'ቅድመ እይታ፡ {fileName}',
      possibleDuplicateTitle: 'ተደጋጋሚ ፋይል ሊሆን ይችላል',
      possibleDuplicateHint: 'እንደገና ማስገባት እንደሚፈልጉ እርግጠኛ ከሆኑ ብቻ ይቀጥሉ።',
      badgeNew: 'አዲስ',
      badgeWillUpdate: 'ይሻሻላል',
      badgeHasProblem: 'ችግር አለበት',
      countNew: '{count} አዲስ',
      countWillUpdate: '{count} የሚሻሻሉ',
      countHasProblem: '{count} ችግር ያለባቸው',
      rowLabel: 'ረድፍ {num}፡ {name}',
      missingNamePlaceholder: '(ስም የለም)',
      beforeLabel: 'በፊት',
      afterLabel: 'በኋላ',
      qtyShort: 'ብዛት፡ {val}',
      costShort: 'መግዣ፡ {val}',
      priceShort: 'መሸጫ፡ {val}',
      alertShort: 'ማስጠንቀቂያ፡ {val}',
      categoryShort: 'ምድብ፡ {val}',
      fixProblemsBtn: 'ከማስገባትዎ በፊት የፋይሉን ችግሮች ያስተካክሉ',
      confirmImportBtn: 'ማስገባቱን አረጋግጥ ({count} ትክክለኛ ረድፎች)',
      toastImported: '{added} አዲስ እና {updated} የተሻሻሉ እቃዎች ገብተዋል።',
      pastImportsTitle: 'ቀደም ሲል የገቡ ፋይሎች',

      // Settings
      settingsTitle: 'ቅንብሮች እና ምትኬ',
      settingsSubtitle: 'የሱቅ መረጃ፣ ቋንቋ፣ የሙከራ መረጃ እና ምትኬ',
      shopDetailsTitle: 'የሱቅ ስም፣ ቋንቋ እና ምንዛሬ',
      shopNameLabel: 'የሱቅ ስም',
      languageLabel: 'ቋንቋ (Language)',
      currencyLabel: 'ምንዛሬ',
      otherCurrencyOption: 'ሌላ የምንዛሬ መለያ...',
      customCurrencyLabel: 'ሌላ ምንዛሬ ኮድ',
      customCurrencyPlaceholder: 'ለምሳሌ፡ UGX',
      currencyNote: 'ምንዛሬ መቀየር የሚቀይረው መለያውን ብቻ ነው፤ የቀድሞ ቁጥሮችን አይቀይርም።',
      appearanceLabel: 'ገጽታ',
      themeLight: 'ብርሃን (Light)',
      themeDark: 'ጥቁር (Dark)',
      saveSettingsBtn: 'ቅንብሮችን አስቀምጥ',
      toastEnterShopName: 'እባክዎ የሱቅ ስም ያስገቡ።',
      toastEnterCurrency: 'እባክዎ የምንዛሬ ኮድ ያስገቡ (ለምሳሌ ETB ወይም USD)።',
      toastSettingsSaved: 'ቅንብሮች ተቀምጠዋል።',
      backupExportTitle: 'ምትኬ እና ወደ ውጭ ማውጣት',
      lastBackupLabel: 'የመጨረሻ ምትኬ፡ {date}',
      noBackupYet: 'እስካሁን ምትኬ አልወረደም።',
      downloadBackupBtn: 'ሙሉ ምትኬ አውርድ (.json)',
      toastBackupDownloaded: 'የምትኬ ፋይል ወርዷል።',
      exportExcelBtn: 'መረጃዎችን ወደ ኤክሴል አውጣ (.xlsx)',
      toastExcelExported: 'የሱቅ መረጃዎች ወደ ኤክሴል ወጥተዋል።',
      restoreBackupLabel: 'ከምትኬ ፋይል መልስ (.json)',
      restoreConfirmTitle: 'ከምትኬ ፋይል መመለስ ይፈልጋሉ?',
      restoreConfirmMsg: '"{fileName}" ን መመለስ በዚህ መሣሪያ ላይ ያሉትን የአሁኑን እቃዎች፣ ክምችት፣ ግዢዎች እና ሽያጮች በሙሉ ይተካል።',
      restoreConfirmWarn: 'ከመተካትዎ በፊት የቅርብ ጊዜ መረጃዎን ምትኬ ማውረድዎን ያረጋግጡ።',
      restoreConfirmBtn: 'ተካ እና መልስ',
      toastBackupRestored: 'መረጃው ከምትኬ ተመልሷል።',
      toastInvalidBackupFile: 'ይህን የምትኬ ፋይል ማንበብ አልተቻለም። ትክክለኛ የ.json ምትኬ መሆኑን ያረጋግጡ።',
      exampleDataCardTitle: 'የሙከራ (ናሙና) መረጃ',
      exampleDataActiveDesc: 'የሙከራ እቃዎች፣ ግዢዎች እና ሽያጮች በ "ምሳሌ" መለያ ታይተዋል።',
      exampleDataEmptyDesc: 'ምንም የሙከራ መረጃ አልተጫነም።',
      removeExampleOnlyBtn: 'የሙከራ መረጃውን ብቻ አጥፋ',
      resetDemoBtn: 'ሱቁን ዳግም ጀምር እና የሙከራ መረጃ ጫን',
      removeExampleTitle: 'የሙከራ መረጃውን ማጥፋት ይፈልጋሉ?',
      removeExampleMsg: 'ይህ በ "ምሳሌ" የተለዩ የናሙና እቃዎችን፣ ግዢዎችን እና ሽያጮችን ያስወግዳል። እርስዎ የመዘገቧቸው እውነተኛ መረጃዎች አይነኩም።',
      removeExampleConfirmBtn: 'የሙከራ መረጃ አጥፋ',
      toastExampleRemoved: 'የሙከራ መረጃው ጠፍቷል ({count} የናሙና እቃዎች ተወግደዋል)።',
      toastExampleKeptNote: ' በእውነተኛ መዝገብዎ ውስጥ ጥቅም ላይ የዋሉ {count} እቃ(ዎች) ተጠብቀዋል።',
      resetDemoTitle: 'ሱቁን ዳግም ጀምሮ የሙከራ መረጃ ይጫን?',
      resetDemoMsg: 'ይህ በዚህ መሣሪያ ላይ ያሉትን መረጃዎች በሙሉ በአዲስ የሙከራ መረጃ ይተካል።',
      resetDemoConfirmBtn: 'ዳግም ጀምር እና ጫን',
      whereDataLivesTitle: 'መረጃዎ የት እንደሚቀመጥ',
      whereDataLivesBody: 'ሁሉም መዝገቦች በዚህ መሣሪያ ላይ በዚህ ብራውዘር ውስጥ ብቻ ይቀመጣሉ። በተለያዩ ስልኮች ወይም ኮምፒውተሮች መካከል አይጋሩም። ወደ ሌላ መሣሪያ ለማዛወር እዚህ ምትኬ ያውርዱና እዚያ ይመልሱት።',

      // Help / Glossary
      helpTitle: 'አጠቃቀም መመሪያ',
      helpSubtitle: 'ለዕለት ተዕለት የሱቅ ስራ ቀላል ማብራሪያ',
      glossary: [
        ['ክምችት (Stock)', 'በአሁኑ ጊዜ በመደርደሪያዎ ላይ ለሽያጭ ዝግጁ የሆኑ እቃዎች።'],
        ['የክምችት ምድብ / ባች (Stock batch)', 'በአንድ ጊዜ በአንድ ዋጋ የተገዙ የእቃዎች ስብስብ።'],
        ['ቀድሞ የገባ ቀድሞ ይሸጣል (FIFO)', 'አንድን እቃ በሁለት የተለያየ ዋጋ ሲገዙ፣ ሽያጩ መጀመሪያ ከቀድሞው ግዢ ስለሚቀንስ ትርፍዎ ትክክል ይሆናል።'],
        ['የገባ ገንዘብ (ሽያጭ)', 'እቃ በመሸጥ ከደንበኞች የተቀበሉት ጠቅላላ ገንዘብ።'],
        ['ለእቃ ግዢ የወጣ', 'እቃ ለመግዛት ለአቅራቢዎች የተከፈለ ገንዘብ።'],
        ['የተሸጡ እቃዎች ዋጋ', 'የተሸጡት እቃዎች መጀመሪያ ሲገዙ የወጣባቸው ዋጋ።'],
        ['ግምታዊ ትርፍ', 'ከሽያጭ የገባ ገንዘብ ሲቀነስ የተሸጡ እቃዎች መግዣ ዋጋ። ያልተሸጠ ክምችት እንደ ትርፍ ወይም ኪሳራ አይቆጠርም።'],
        ['እያለቁ ያሉ', 'ክምችታቸው እርስዎ ካስቀመጡት የማስጠንቀቂያ ቁጥር ወይም ከዚያ በታች የሆነ እቃ።']
      ]
    }
  };

  function getStrings(lang) {
    return STRINGS[lang === 'am' ? 'am' : 'en'];
  }

  function t(lang, key, vars) {
    var dict = getStrings(lang);
    var template = Object.prototype.hasOwnProperty.call(dict, key)
      ? dict[key]
      : STRINGS.en[key];
    if (template === undefined) return key;
    if (typeof template !== 'string' || !vars) return template;
    return template.replace(/\{(\w+)\}/g, function (_, k) {
      return vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : '';
    });
  }

  function formatFriendlyDayHeader(dateKey, lang) {
    var parts = String(dateKey || '').split('-');
    var d = parts.length === 3
      ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0, 0)
      : new Date();
    if (lang === 'am') {
      var amDays = ['እሑድ', 'ሰኞ', 'ማክሰኞ', 'ረቡዕ', 'ሐሙስ', 'ዓርብ', 'ቅዳሜ'];
      var amMonths = [
        'ጃንዋሪ', 'ፌብሩዋሪ', 'ማርች', 'ኤፕሪል', 'ሜይ', 'ጁን',
        'ጁላይ', 'ኦገስት', 'ሴፕቴምበር', 'ኦክቶበር', 'ኖቬምበር', 'ዲሴምበር'
      ];
      return amDays[d.getDay()] + ' ' + d.getDate() + ' ' + amMonths[d.getMonth()];
    }
    var enDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var enMonths = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return enDays[d.getDay()] + ' ' + d.getDate() + ' ' + enMonths[d.getMonth()];
  }

  function formatShortDate(dateKey, lang) {
    var parts = String(dateKey || '').split('-');
    var d = parts.length === 3
      ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 12, 0, 0, 0)
      : new Date();
    if (lang === 'am') {
      var amMonths = [
        'ጃን', 'ፌብ', 'ማር', 'ኤፕ', 'ሜይ', 'ጁን',
        'ጁላ', 'ኦገ', 'ሴፕ', 'ኦክ', 'ኖቬ', 'ዲሴ'
      ];
      return d.getDate() + ' ' + amMonths[d.getMonth()] + ' ' + d.getFullYear();
    }
    var enMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return d.getDate() + ' ' + enMonths[d.getMonth()] + ' ' + d.getFullYear();
  }

  function localizeMessage(lang, msg) {
    if (lang !== 'am' || !msg) return msg;
    var exact = {
      'Please enter a category name.': 'እባክዎ የምድብ ስም ያስገቡ።',
      'Category not found.': 'ምድቡ አልተገኘም።',
      'Archived products still use this category so past records stay accurate.': 'የቀድሞ ታሪክ ትክክል እንዲሆን የተደበቁ (Archived) እቃዎች ይህን ምድብ አሁንም ይጠቀማሉ።',
      'Please enter a product name.': 'እባክዎ የእቃ ስም ያስገቡ።',
      'Please choose a category for this product.': 'እባክዎ ለዚህ እቃ ምድብ ይምረጡ።',
      'Please choose a category.': 'እባክዎ ምድብ ይምረጡ።',
      'Quantity in stock must be a whole number (0 or more).': 'በክምችት ያለው ብዛት ሙሉ ቁጥር (0 ወይም ከዚያ በላይ) መሆን አለበት።',
      'Purchase cost must be 0 or more.': 'የመግዣ ዋጋ 0 ወይም ከዚያ በላይ መሆን አለበት።',
      'Selling price must be 0 or more.': 'የመሸጫ ዋጋ 0 ወይም ከዚያ በላይ መሆን አለበት።',
      'Low-stock alert quantity must be a whole number (0 or more).': 'ዝቅተኛ ክምችት ማስጠንቀቂያ ሙሉ ቁጥር (0 ወይም ከዚያ በላይ) መሆን አለበት።',
      'Note: Selling price is lower than purchase cost.': 'ማስታወሻ፡ የመሸጫ ዋጋው ከመግዣ ዋጋው ያነሰ ነው።',
      'Product not found.': 'እቃው አልተገኘም።',
      'New stock quantity must be a whole number (0 or more).': 'አዲሱ የክምችት ብዛት ሙሉ ቁጥር (0 ወይም ከዚያ በላይ) መሆን አለበት።',
      'Please write a short reason for changing stock (for example: "Recount" or "Damaged").': 'እባክዎ ክምችቱን ለመቀየር አጭር ምክንያት ይጻፉ (ለምሳሌ፡ "ቆጠራ" ወይም "የተበላሸ")።',
      'Stock cannot go below zero.': 'ክምችት ከዜሮ በታች ሊወርድ አይችልም።',
      'Please add at least one product to this purchase.': 'እባክዎ ወደዚህ ግዢ ቢያንስ አንድ እቃ ያክሉ።',
      'Please choose a valid active product.': 'እባክዎ ትክክለኛ ንቁ እቃ ይምረጡ።',
      'Please add at least one product before saving the sale.': 'እባክዎ ሽያጩን ከማስቀመጥዎ በፊት ቢያንስ አንድ እቃ ያክሉ።',
      'One of the selected products is no longer active.': 'ከተመረጡት እቃዎች አንዱ ከንቁ ዝርዝር ወጥቷል።',
      'Sale record not found.': 'የሽያጭ መዝገቡ አልተገኘም።',
      'Purchase record not found.': 'የግዢ መዝገቡ አልተገኘም።',
      'Product name is missing': 'የእቃ ስም ጎድሏል',
      'Category is missing': 'ምድብ ጎድሏል',
      'Quantity is missing': 'ብዛት ጎድሏል',
      'Quantity must be a whole number (0 or more)': 'ብዛት ሙሉ ቁጥር (0 ወይም ከዚያ በላይ) መሆን አለበት',
      'Purchase cost is missing': 'የመግዣ ዋጋ ጎድሏል',
      'Purchase cost must be a number (0 or more)': 'የመግዣ ዋጋ ቁጥር (0 ወይም ከዚያ በላይ) መሆን አለበት',
      'Selling price is missing': 'የመሸጫ ዋጋ ጎድሏል',
      'Selling price must be a number (0 or more)': 'የመሸጫ ዋጋ ቁጥር (0 ወይም ከዚያ በላይ) መሆን አለበት',
      'Low-stock alert must be a whole number (0 or more)': 'ዝቅተኛ ክምችት ማስጠንቀቂያ ሙሉ ቁጥር (0 ወይም ከዚያ በላይ) መሆን አለበት',
      'Could not read this file. Please make sure it is a valid .xlsx Excel file.': 'ፋይሉን ማንበብ አልተቻለም። ትክክለኛ የ.xlsx ኤክሴል ፋይል መሆኑን ያረጋግጡ።',
      'This Excel file has no sheets.': 'ይህ የኤክሴል ፋይል ምንም ገጽ (Sheet) የለውም።',
      'The first sheet in this Excel file is empty.': 'በዚህ የኤክሴል ፋይል ውስጥ ያለው የመጀመሪያው ገጽ ባዶ ነው።',
      'The Excel file has column headings, but no product rows underneath.': 'የኤክሴል ፋይሉ ርዕሶች አሉት ነገር ግን ከስር ምንም የእቃ መረጃ የለውም።',
      'This file does not look like a Fati Mini-Market backup.': 'ይህ ፋይል የፋቲ ሚኒ-ማርኬት ምትኬ አይመስልም።',
      'This backup file is missing required shop records (categories, products, batches, purchases, or sales).': 'ይህ የምትኬ ፋይል አስፈላጊ የሱቅ መዝገቦችን (ምድቦች፣ እቃዎች፣ ግዢዎች ወይም ሽያጮች) አላካተተም።'
    };
    if (exact[msg]) return exact[msg];

    var m;
    if ((m = msg.match(/^Only (\d+) (.+) left in stock\.$/))) {
      return 'በክምችት ውስጥ የቀረው ' + m[1] + ' ' + m[2] + ' ብቻ ነው።';
    }
    if ((m = msg.match(/^Category "(.+)" already exists\.$/))) {
      return 'ምድብ "' + m[1] + '" ቀድሞውኑ አለ።';
    }
    if ((m = msg.match(/^Another category named "(.+)" already exists\.$/))) {
      return '"' + m[1] + '" የተባለ ሌላ ምድብ ቀድሞውኑ አለ።';
    }
    if ((m = msg.match(/^This category still has (\d+) product\(s\)\./))) {
      return 'ይህ ምድብ አሁንም ' + m[1] + ' እቃ(ዎች) አሉት። መጀመሪያ እቃዎቹን ያዛውሩ ወይም ያስወግዱ።';
    }
    if ((m = msg.match(/^A product named "(.+)" already exists\.$/))) {
      return '"' + m[1] + '" የተባለ እቃ ቀድሞውኑ አለ።';
    }
    if ((m = msg.match(/^Another product named "(.+)" already exists\.$/))) {
      return '"' + m[1] + '" የተባለ ሌላ እቃ ቀድሞውኑ አለ።';
    }
    if ((m = msg.match(/^Stock is already (\d+)\.$/))) {
      return 'ክምችቱ ቀድሞውኑ ' + m[1] + ' ነው።';
    }
    if ((m = msg.match(/^Quantity for "(.+)" must be a whole number greater than 0\.$/))) {
      return 'የ"' + m[1] + '" ብዛት ከ0 በላይ የሆነ ሙሉ ቁጥር መሆን አለበት።';
    }
    if ((m = msg.match(/^Purchase cost for "(.+)" must be 0 or more\.$/))) {
      return 'የ"' + m[1] + '" መግዣ ዋጋ 0 ወይም ከዚያ በላይ መሆን አለበት።';
    }
    if ((m = msg.match(/^Selling price for "(.+)" must be 0 or more\.$/))) {
      return 'የ"' + m[1] + '" መሸጫ ዋጋ 0 ወይም ከዚያ በላይ መሆን አለበት።';
    }
    if ((m = msg.match(/^Some units of "(.+)" from this purchase have already been sold or adjusted/))) {
      return 'ከዚህ ግዢ የተገኙ አንዳንድ የ"' + m[1] + '" እቃዎች ቀድሞውኑ ስለተሸጡ ወይም ስለተስተካከሉ የቀድሞ ትርፍ እንዳይዛባ ማጥፋት አይቻልም።';
    }
    if ((m = msg.match(/^Duplicate product name in this file \(already on row (\d+)\)$/))) {
      return 'በዚህ ፋይል ውስጥ ተደጋጋሚ የእቃ ስም (ቀድሞ በረድፍ ' + m[1] + ' ላይ አለ)';
    }
    if ((m = msg.match(/^Product "(.+)" already exists in category "(.+)"$/))) {
      return 'እቃው "' + m[1] + '" ቀድሞውኑ በ"' + m[2] + '" ምድብ ውስጥ አለ';
    }
    if ((m = msg.match(/^This file looks like one you already imported on (.+)\.$/))) {
      return 'ይህ ፋይል ቀድሞ በ' + m[1] + ' ያስገቡትን ፋይል ይመስላል።';
    }
    if ((m = msg.match(/^This file does not match the template columns\. Missing column\(s\): (.+)\. Download/))) {
      return 'ይህ ፋይል ከናሙና ርዕሶች ጋር አይዛመድም። የጎደሉ ርዕሶች፡ ' + m[1] + '። የናሙና ፋይሉን አውርደው ይጠቀሙ።';
    }
    return msg;
  }

  return {
    LANGUAGES: LANGUAGES,
    STRINGS: STRINGS,
    t: t,
    localizeMessage: localizeMessage,
    formatFriendlyDayHeader: formatFriendlyDayHeader,
    formatShortDate: formatShortDate
  };
});
