const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

// Configuration
const EXCEL_FILE = path.join(__dirname, 'mutual_fund_report.xlsx');
const PORTFOLIO_SUMMARY_PATH = path.join(__dirname, 'portfolio_summary.json');
const FUND_TRANSACTIONS_PATH = path.join(__dirname, 'fund_transactions.json');

async function validateExcelReport() {
  console.log('=== Excel Report Validation ===\n');
  
  try {
    // Load JSON source files
    const portfolioData = JSON.parse(fs.readFileSync(PORTFOLIO_SUMMARY_PATH, 'utf8'));
    const fundTransactionsData = JSON.parse(fs.readFileSync(FUND_TRANSACTIONS_PATH, 'utf8'));
    
    // Load Excel workbook
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(EXCEL_FILE);
    
    let allTestsPassed = true;
    
    // Test 1: Verify all 3 sheets exist
    console.log('Test 1: Verify all 3 sheets exist');
    const sheetNames = workbook.worksheets.map(ws => ws.name);
    const expectedSheets = ['Portfolio Summary', 'Transactions', 'MF Holdings'];
    const hasAllSheets = expectedSheets.every(name => sheetNames.includes(name));
    
    if (hasAllSheets) {
      console.log('✓ PASS: All 3 sheets exist:', sheetNames.join(', '));
    } else {
      console.log('✗ FAIL: Missing sheets. Found:', sheetNames.join(', '));
      allTestsPassed = false;
    }
    console.log();
    
    // Test 2: Verify Portfolio Summary data
    console.log('Test 2: Verify Portfolio Summary data matches portfolio_summary.json');
    const portfolioSheet = workbook.getWorksheet('Portfolio Summary');
    
    // Check headers
    const portfolioHeaders = portfolioSheet.getRow(1).values.slice(1); // Skip first empty cell
    const expectedPortfolioHeaders = ['Mutual Fund', 'Cost Value (INR)', 'Market Value (INR)'];
    const headersMatch = JSON.stringify(portfolioHeaders) === JSON.stringify(expectedPortfolioHeaders);
    
    if (headersMatch) {
      console.log('✓ PASS: Portfolio Summary headers are correct');
    } else {
      console.log('✗ FAIL: Portfolio Summary headers mismatch');
      console.log('  Expected:', expectedPortfolioHeaders);
      console.log('  Found:', portfolioHeaders);
      allTestsPassed = false;
    }
    
    // Check row count (excluding header)
    const portfolioRowCount = portfolioSheet.rowCount - 1;
    const expectedRowCount = portfolioData.portfolioSummary.length;
    
    if (portfolioRowCount === expectedRowCount) {
      console.log(`✓ PASS: Portfolio Summary has ${portfolioRowCount} data rows (matches JSON)`);
    } else {
      console.log(`✗ FAIL: Portfolio Summary row count mismatch. Expected: ${expectedRowCount}, Found: ${portfolioRowCount}`);
      allTestsPassed = false;
    }
    
    // Spot check first row
    const firstDataRow = portfolioSheet.getRow(2).values.slice(1);
    const firstJsonRow = portfolioData.portfolioSummary[0];
    
    if (firstDataRow[0] === firstJsonRow.fundName &&
        Math.abs(firstDataRow[1] - firstJsonRow.costValue) < 0.01 &&
        Math.abs(firstDataRow[2] - firstJsonRow.marketValue) < 0.01) {
      console.log('✓ PASS: First row data matches JSON');
      console.log(`  Fund: ${firstDataRow[0]}`);
      console.log(`  Cost: ${firstDataRow[1]}, Market: ${firstDataRow[2]}`);
    } else {
      console.log('✗ FAIL: First row data mismatch');
      allTestsPassed = false;
    }
    console.log();
    
    // Test 3: Verify Transactions sheet
    console.log('Test 3: Verify Transactions sheet');
    const transactionsSheet = workbook.getWorksheet('Transactions');
    
    // Check headers
    const transactionHeaders = transactionsSheet.getRow(1).values.slice(1);
    const expectedTransactionHeaders = ['Folio Number', 'Scheme Name', 'ISIN', 'Date of Transaction', 'Transaction Type', 'Amount of Transaction', 'Units'];
    const txHeadersMatch = JSON.stringify(transactionHeaders) === JSON.stringify(expectedTransactionHeaders);
    
    if (txHeadersMatch) {
      console.log('✓ PASS: Transactions headers are correct');
    } else {
      console.log('✗ FAIL: Transactions headers mismatch');
      console.log('  Expected:', expectedTransactionHeaders);
      console.log('  Found:', transactionHeaders);
      allTestsPassed = false;
    }
    
    // Count total transactions in JSON
    let totalTransactions = 0;
    fundTransactionsData.funds.forEach(fund => {
      fund.folios.forEach(folio => {
        totalTransactions += folio.transactions.length;
      });
    });
    
    const transactionRowCount = transactionsSheet.rowCount - 1;
    
    if (transactionRowCount === totalTransactions) {
      console.log(`✓ PASS: Transactions sheet has ${transactionRowCount} rows (matches JSON)`);
    } else {
      console.log(`✗ FAIL: Transactions row count mismatch. Expected: ${totalTransactions}, Found: ${transactionRowCount}`);
      allTestsPassed = false;
    }
    
    // Spot check first transaction
    const firstTxRow = transactionsSheet.getRow(2).values.slice(1);
    const firstFund = fundTransactionsData.funds[0];
    const firstFolio = firstFund.folios[0];
    const firstTransaction = firstFolio.transactions[0];
    
    if (firstTxRow[0] === firstFolio.folioNumber &&
        firstTxRow[1] === firstFolio.schemeName &&
        firstTxRow[3] === firstTransaction.date) {
      console.log('✓ PASS: First transaction row matches JSON');
      console.log(`  Folio: ${firstTxRow[0]}, Date: ${firstTxRow[3]}`);
    } else {
      console.log('✗ FAIL: First transaction row mismatch');
      allTestsPassed = false;
    }
    console.log();
    
    // Test 4: Verify MF Holdings sheet
    console.log('Test 4: Verify MF Holdings sheet');
    const holdingsSheet = workbook.getWorksheet('MF Holdings');
    
    // Check headers
    const holdingsHeaders = holdingsSheet.getRow(1).values.slice(1);
    const expectedHoldingsHeaders = ['Folio Number', 'Scheme Name', 'ISIN', 'Opening Unit Balance', 'Closing Unit Balance', 'NAV', 'Total Cost Value', 'Market Value', 'Advisor', 'PAN'];
    const holdingsHeadersMatch = JSON.stringify(holdingsHeaders) === JSON.stringify(expectedHoldingsHeaders);
    
    if (holdingsHeadersMatch) {
      console.log('✓ PASS: MF Holdings headers are correct');
    } else {
      console.log('✗ FAIL: MF Holdings headers mismatch');
      console.log('  Expected:', expectedHoldingsHeaders);
      console.log('  Found:', holdingsHeaders);
      allTestsPassed = false;
    }
    
    // Count total folios in JSON
    let totalFolios = 0;
    fundTransactionsData.funds.forEach(fund => {
      totalFolios += fund.folios.length;
    });
    
    const holdingsRowCount = holdingsSheet.rowCount - 1;
    
    if (holdingsRowCount === totalFolios) {
      console.log(`✓ PASS: MF Holdings sheet has ${holdingsRowCount} rows (matches JSON)`);
    } else {
      console.log(`✗ FAIL: MF Holdings row count mismatch. Expected: ${totalFolios}, Found: ${holdingsRowCount}`);
      allTestsPassed = false;
    }
    
    // Spot check first folio
    const firstHoldingRow = holdingsSheet.getRow(2).values.slice(1);
    
    if (firstHoldingRow[0] === firstFolio.folioNumber &&
        firstHoldingRow[1] === firstFolio.schemeName &&
        Math.abs(firstHoldingRow[4] - firstFolio.closingUnitBalance) < 0.001) {
      console.log('✓ PASS: First holdings row matches JSON');
      console.log(`  Folio: ${firstHoldingRow[0]}, Closing Balance: ${firstHoldingRow[4]}`);
    } else {
      console.log('✗ FAIL: First holdings row mismatch');
      allTestsPassed = false;
    }
    console.log();
    
    // Test 5: Verify formatting
    console.log('Test 5: Verify formatting');
    
    // Check header formatting on Portfolio Summary
    const headerRow = portfolioSheet.getRow(1);
    const headerCell = headerRow.getCell(1);
    
    const hasBoldHeader = headerCell.font && headerCell.font.bold;
    const hasHeaderColor = headerCell.fill && headerCell.fill.fgColor;
    
    if (hasBoldHeader) {
      console.log('✓ PASS: Headers are bold');
    } else {
      console.log('✗ FAIL: Headers are not bold');
      allTestsPassed = false;
    }
    
    if (hasHeaderColor) {
      console.log('✓ PASS: Headers have background color');
    } else {
      console.log('✗ FAIL: Headers missing background color');
      allTestsPassed = false;
    }
    
    // Check frozen panes
    const hasFrozenPane = portfolioSheet.views && portfolioSheet.views[0] && portfolioSheet.views[0].state === 'frozen';
    
    if (hasFrozenPane) {
      console.log('✓ PASS: Header row is frozen');
    } else {
      console.log('✗ FAIL: Header row is not frozen');
      allTestsPassed = false;
    }
    
    // Check number formatting
    const costValueCell = portfolioSheet.getRow(2).getCell(2);
    const hasNumberFormat = costValueCell.numFmt && costValueCell.numFmt.includes(',');
    
    if (hasNumberFormat) {
      console.log('✓ PASS: Numbers have thousand separators');
    } else {
      console.log('✗ FAIL: Numbers missing thousand separators');
      allTestsPassed = false;
    }
    console.log();
    
    // Final summary
    console.log('=== Validation Summary ===');
    if (allTestsPassed) {
      console.log('✓ ALL TESTS PASSED - Excel report is valid!');
      return true;
    } else {
      console.log('✗ SOME TESTS FAILED - Please review the report');
      return false;
    }
    
  } catch (error) {
    console.error('Error during validation:', error.message);
    return false;
  }
}

// Run validation
validateExcelReport().then(success => {
  process.exit(success ? 0 : 1);
});
