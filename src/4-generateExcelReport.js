const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

// Configuration constants for input/output file paths
const PORTFOLIO_SUMMARY_PATH = path.join(__dirname, '../output/portfolio_summary.json');
const FUND_TRANSACTIONS_PATH = path.join(__dirname, '../output/fund_transactions.json');
const OUTPUT_FILE_PATH = path.join(__dirname, '../output/mutual_fund_report.xlsx');

/**
 * Reads and validates JSON source files
 * @returns {{portfolioSummary: Object, fundTransactions: Object}}
 * @throws {Error} - If files don't exist or contain invalid JSON
 */
function readJSONFiles() {
  // Check if portfolio_summary.json exists
  if (!fs.existsSync(PORTFOLIO_SUMMARY_PATH)) {
    throw new Error(`Portfolio summary file not found: ${PORTFOLIO_SUMMARY_PATH}`);
  }

  // Check if fund_transactions.json exists
  if (!fs.existsSync(FUND_TRANSACTIONS_PATH)) {
    throw new Error(`Fund transactions file not found: ${FUND_TRANSACTIONS_PATH}`);
  }

  try {
    // Read and parse portfolio_summary.json
    const portfolioSummaryContent = fs.readFileSync(PORTFOLIO_SUMMARY_PATH, 'utf8');
    const portfolioSummary = JSON.parse(portfolioSummaryContent);

    // Read and parse fund_transactions.json
    const fundTransactionsContent = fs.readFileSync(FUND_TRANSACTIONS_PATH, 'utf8');
    const fundTransactions = JSON.parse(fundTransactionsContent);

    // Return object with both datasets
    return {
      portfolioSummary,
      fundTransactions
    };
  } catch (error) {
    // Handle JSON parse errors
    if (error instanceof SyntaxError) {
      throw new Error(`Invalid JSON format: ${error.message}`);
    }
    // Re-throw other errors
    throw error;
  }
}

/**
 * Generates the Portfolio Summary sheet
 * @param {ExcelJS.Worksheet} worksheet - The worksheet to populate
 * @param {Object} portfolioData - Portfolio summary data
 */
function generatePortfolioSummarySheet(worksheet, portfolioData) {
  // Set sheet name
  worksheet.name = 'Portfolio Summary';
  
  // Add column headers
  worksheet.columns = [
    { header: 'Mutual Fund', key: 'fundName', width: 40 },
    { header: 'Cost Value (INR)', key: 'costValue', width: 20 },
    { header: 'Market Value (INR)', key: 'marketValue', width: 20 }
  ];
  
  // Iterate through portfolio summary data and add rows
  if (portfolioData && portfolioData.portfolioSummary && Array.isArray(portfolioData.portfolioSummary)) {
    portfolioData.portfolioSummary.forEach(fund => {
      worksheet.addRow({
        fundName: fund.fundName,
        costValue: fund.costValue,
        marketValue: fund.marketValue
      });
    });
  }
  
  // Format header row with bold text and background color
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
  
  // Format numeric columns with thousand separators and 2 decimal places
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber > 1) { // Skip header row
      // Format Cost Value column (B)
      const costValueCell = row.getCell(2);
      costValueCell.numFmt = '#,##0.00';
      costValueCell.alignment = { horizontal: 'right' };
      
      // Format Market Value column (C)
      const marketValueCell = row.getCell(3);
      marketValueCell.numFmt = '#,##0.00';
      marketValueCell.alignment = { horizontal: 'right' };
      
      // Align text column to left
      const fundNameCell = row.getCell(1);
      fundNameCell.alignment = { horizontal: 'left' };
    }
  });
  
  // Apply auto-width to columns (already set in columns definition)
  // Adjust column widths based on content if needed
  worksheet.getColumn(1).width = 40; // Mutual Fund
  worksheet.getColumn(2).width = 20; // Cost Value
  worksheet.getColumn(3).width = 20; // Market Value
  
  // Freeze header row
  worksheet.views = [
    { state: 'frozen', xSplit: 0, ySplit: 1 }
  ];
}

/**
 * Generates the Transactions sheet
 * @param {ExcelJS.Worksheet} worksheet - The worksheet to populate
 * @param {Object} fundTransactionsData - Fund transactions data
 */
function generateTransactionsSheet(worksheet, fundTransactionsData) {
  // Set sheet name
  worksheet.name = 'Transactions';
  
  // Add column headers
  worksheet.columns = [
    { header: 'Folio Number', key: 'folioNumber', width: 15 },
    { header: 'Scheme Name', key: 'schemeName', width: 50 },
    { header: 'ISIN', key: 'isin', width: 15 },
    { header: 'Date of Transaction', key: 'date', width: 20 },
    { header: 'Transaction Type', key: 'transactionType', width: 20 },
    { header: 'Amount of Transaction', key: 'amount', width: 25 },
    { header: 'NAV (Price per Unit)', key: 'nav', width: 20 },
    { header: 'Units Transacted', key: 'units', width: 18 },
    { header: 'Unit Balance', key: 'unitBalance', width: 18 }
  ];
  
  // Iterate through all funds, folios, and transactions
  if (fundTransactionsData.funds && Array.isArray(fundTransactionsData.funds)) {
    fundTransactionsData.funds.forEach(fund => {
      if (fund.folios && Array.isArray(fund.folios)) {
        fund.folios.forEach(folio => {
          if (folio.transactions && Array.isArray(folio.transactions)) {
            folio.transactions.forEach(transaction => {
              // Create one row per transaction with folio and transaction details
              worksheet.addRow({
                folioNumber: folio.folioNumber || '',
                schemeName: folio.schemeName || '',
                isin: folio.isin || '',
                date: transaction.date || '',
                transactionType: transaction.transactionType || '',
                // Handle null values for amount, nav, units, and unitBalance
                amount: transaction.amount !== null && transaction.amount !== undefined ? transaction.amount : null,
                nav: transaction.nav !== null && transaction.nav !== undefined ? transaction.nav : null,
                units: transaction.units !== null && transaction.units !== undefined ? transaction.units : null,
                unitBalance: transaction.unitBalance !== null && transaction.unitBalance !== undefined ? transaction.unitBalance : null
              });
            });
          }
        });
      }
    });
  }
  
  // Format header row with bold text and background color
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
  
  // Format data rows
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber > 1) { // Skip header row
      // Format date column (D) in DD-MMM-YYYY format
      const dateCell = row.getCell(4);
      // Date is already in DD-MMM-YYYY format from JSON, just align it
      dateCell.alignment = { horizontal: 'left' };
      
      // Format Amount of Transaction column (F) with thousand separators and 2 decimals
      const amountCell = row.getCell(6);
      if (amountCell.value !== null && amountCell.value !== undefined) {
        amountCell.numFmt = '#,##0.00';
      }
      amountCell.alignment = { horizontal: 'right' };
      
      // Format NAV (Price per Unit) column (G) with thousand separators and 4 decimals
      const navCell = row.getCell(7);
      if (navCell.value !== null && navCell.value !== undefined) {
        navCell.numFmt = '#,##0.0000';
      }
      navCell.alignment = { horizontal: 'right' };
      
      // Format Units Transacted column (H) with thousand separators and 4 decimals
      const unitsCell = row.getCell(8);
      if (unitsCell.value !== null && unitsCell.value !== undefined) {
        unitsCell.numFmt = '#,##0.0000';
      }
      unitsCell.alignment = { horizontal: 'right' };
      
      // Format Unit Balance column (I) with thousand separators and 4 decimals
      const unitBalanceCell = row.getCell(9);
      if (unitBalanceCell.value !== null && unitBalanceCell.value !== undefined) {
        unitBalanceCell.numFmt = '#,##0.0000';
      }
      unitBalanceCell.alignment = { horizontal: 'right' };
      
      // Align text columns to left
      row.getCell(1).alignment = { horizontal: 'left' }; // Folio Number
      row.getCell(2).alignment = { horizontal: 'left' }; // Scheme Name
      row.getCell(3).alignment = { horizontal: 'left' }; // ISIN
      row.getCell(5).alignment = { horizontal: 'left' }; // Transaction Type
    }
  });
  
  // Apply auto-width to columns (already set in columns definition)
  worksheet.getColumn(1).width = 15; // Folio Number
  worksheet.getColumn(2).width = 50; // Scheme Name
  worksheet.getColumn(3).width = 15; // ISIN
  worksheet.getColumn(4).width = 20; // Date of Transaction
  worksheet.getColumn(5).width = 20; // Transaction Type
  worksheet.getColumn(6).width = 25; // Amount of Transaction
  worksheet.getColumn(7).width = 20; // NAV (Price per Unit)
  worksheet.getColumn(8).width = 18; // Units Transacted
  worksheet.getColumn(9).width = 18; // Unit Balance
  
  // Freeze header row
  worksheet.views = [
    { state: 'frozen', xSplit: 0, ySplit: 1 }
  ];
}

/**
 * Generates the MF Holdings sheet
 * @param {ExcelJS.Worksheet} worksheet - The worksheet to populate
 * @param {Object} fundTransactionsData - Fund transactions data
 */
function generateMFHoldingsSheet(worksheet, fundTransactionsData) {
  // Set sheet name
  worksheet.name = 'MF Holdings';
  
  // Add column headers
  worksheet.columns = [
    { header: 'Folio Number', key: 'folioNumber', width: 15 },
    { header: 'Scheme Name', key: 'schemeName', width: 50 },
    { header: 'ISIN', key: 'isin', width: 15 },
    { header: 'Opening Unit Balance', key: 'openingUnitBalance', width: 22 },
    { header: 'Closing Unit Balance', key: 'closingUnitBalance', width: 22 },
    { header: 'NAV', key: 'nav', width: 15 },
    { header: 'Total Cost Value', key: 'totalCostValue', width: 20 },
    { header: 'Market Value', key: 'marketValue', width: 20 },
    { header: 'Advisor', key: 'advisor', width: 15 },
    { header: 'PAN', key: 'pan', width: 15 }
  ];
  
  // Iterate through all funds and folios
  if (fundTransactionsData.funds && Array.isArray(fundTransactionsData.funds)) {
    fundTransactionsData.funds.forEach(fund => {
      if (fund.folios && Array.isArray(fund.folios)) {
        fund.folios.forEach(folio => {
          // Create one row per folio with all folio-level details
          worksheet.addRow({
            folioNumber: folio.folioNumber || '',
            schemeName: folio.schemeName || '',
            isin: folio.isin || '',
            openingUnitBalance: folio.openingUnitBalance !== null && folio.openingUnitBalance !== undefined ? folio.openingUnitBalance : null,
            closingUnitBalance: folio.closingUnitBalance !== null && folio.closingUnitBalance !== undefined ? folio.closingUnitBalance : null,
            nav: folio.navOnDate !== null && folio.navOnDate !== undefined ? folio.navOnDate : null,
            totalCostValue: folio.totalCostValue !== null && folio.totalCostValue !== undefined ? folio.totalCostValue : null,
            marketValue: folio.marketValue !== null && folio.marketValue !== undefined ? folio.marketValue : null,
            // Handle null values for advisor
            advisor: folio.advisor || null,
            pan: folio.pan || ''
          });
        });
      }
    });
  }
  
  // Format header row with bold text and background color
  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
  
  // Format data rows
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber > 1) { // Skip header row
      // Format Opening Unit Balance column (D) with thousand separators and 3 decimals
      const openingBalanceCell = row.getCell(4);
      if (openingBalanceCell.value !== null && openingBalanceCell.value !== undefined) {
        openingBalanceCell.numFmt = '#,##0.000';
      }
      openingBalanceCell.alignment = { horizontal: 'right' };
      
      // Format Closing Unit Balance column (E) with thousand separators and 3 decimals
      const closingBalanceCell = row.getCell(5);
      if (closingBalanceCell.value !== null && closingBalanceCell.value !== undefined) {
        closingBalanceCell.numFmt = '#,##0.000';
      }
      closingBalanceCell.alignment = { horizontal: 'right' };
      
      // Format NAV column (F) with thousand separators and 4 decimals
      const navCell = row.getCell(6);
      if (navCell.value !== null && navCell.value !== undefined) {
        navCell.numFmt = '#,##0.0000';
      }
      navCell.alignment = { horizontal: 'right' };
      
      // Format Total Cost Value column (G) with thousand separators and 2 decimals
      const costValueCell = row.getCell(7);
      if (costValueCell.value !== null && costValueCell.value !== undefined) {
        costValueCell.numFmt = '#,##0.00';
      }
      costValueCell.alignment = { horizontal: 'right' };
      
      // Format Market Value column (H) with thousand separators and 2 decimals
      const marketValueCell = row.getCell(8);
      if (marketValueCell.value !== null && marketValueCell.value !== undefined) {
        marketValueCell.numFmt = '#,##0.00';
      }
      marketValueCell.alignment = { horizontal: 'right' };
      
      // Align text columns to left
      row.getCell(1).alignment = { horizontal: 'left' }; // Folio Number
      row.getCell(2).alignment = { horizontal: 'left' }; // Scheme Name
      row.getCell(3).alignment = { horizontal: 'left' }; // ISIN
      row.getCell(9).alignment = { horizontal: 'left' }; // Advisor
      row.getCell(10).alignment = { horizontal: 'left' }; // PAN
    }
  });
  
  // Apply auto-width to columns (already set in columns definition)
  worksheet.getColumn(1).width = 15; // Folio Number
  worksheet.getColumn(2).width = 50; // Scheme Name
  worksheet.getColumn(3).width = 15; // ISIN
  worksheet.getColumn(4).width = 22; // Opening Unit Balance
  worksheet.getColumn(5).width = 22; // Closing Unit Balance
  worksheet.getColumn(6).width = 15; // NAV
  worksheet.getColumn(7).width = 20; // Total Cost Value
  worksheet.getColumn(8).width = 20; // Market Value
  worksheet.getColumn(9).width = 15; // Advisor
  worksheet.getColumn(10).width = 15; // PAN
  
  // Freeze header row
  worksheet.views = [
    { state: 'frozen', xSplit: 0, ySplit: 1 }
  ];
}

/**
 * Formats the header row with styling
 * @param {ExcelJS.Worksheet} worksheet - The worksheet to format
 */
function formatHeaderRow(worksheet) {
  const headerRow = worksheet.getRow(1);
  
  // Apply bold font to header row
  // Apply white text color
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  
  // Apply background color (#4472C4)
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  };
  
  // Center align text
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
}

/**
 * Applies optimal column widths
 * @param {ExcelJS.Worksheet} worksheet - The worksheet to format
 */
function applyColumnWidths(worksheet) {
  // Minimum and maximum width constraints
  const MIN_WIDTH = 10;
  const MAX_WIDTH = 60;
  
  // Iterate through all columns
  worksheet.columns.forEach(column => {
    let maxLength = 0;
    
    // Calculate optimal column width based on content
    column.eachCell({ includeEmpty: false }, cell => {
      const cellValue = cell.value ? cell.value.toString() : '';
      const cellLength = cellValue.length;
      
      if (cellLength > maxLength) {
        maxLength = cellLength;
      }
    });
    
    // Apply minimum and maximum width constraints
    // Add some padding (multiply by 1.1 for better readability)
    const calculatedWidth = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, maxLength * 1.1));
    
    // Set column widths for all columns
    column.width = calculatedWidth;
  });
}

/**
 * Applies alternating row colors
 * @param {ExcelJS.Worksheet} worksheet - The worksheet to format
 */
function applyAlternatingRowColors(worksheet) {
  // Iterate through all rows
  worksheet.eachRow((row, rowNumber) => {
    // Skip header row
    if (rowNumber === 1) {
      return;
    }
    
    // Apply light gray background (#F2F2F2) to even rows
    if (rowNumber % 2 === 0) {
      row.eachCell({ includeEmpty: true }, cell => {
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF2F2F2' }
        };
      });
    }
  });
}

/**
 * Main function to generate the Excel report
 */
async function generateExcelReport() {
  try {
    console.log('Starting Excel report generation...');
    console.log(`Portfolio summary: ${PORTFOLIO_SUMMARY_PATH}`);
    console.log(`Fund transactions: ${FUND_TRANSACTIONS_PATH}`);
    console.log(`Output file: ${OUTPUT_FILE_PATH}`);
    
    // Read JSON files
    const data = readJSONFiles();
    console.log('JSON files loaded successfully');
    
    // Create new Excel workbook
    const workbook = new ExcelJS.Workbook();
    
    // Add Portfolio Summary sheet
    const portfolioSheet = workbook.addWorksheet('Portfolio Summary');
    generatePortfolioSummarySheet(portfolioSheet, data.portfolioSummary);
    console.log('Portfolio Summary sheet created');
    
    // Add Transactions sheet
    const transactionsSheet = workbook.addWorksheet('Transactions');
    generateTransactionsSheet(transactionsSheet, data.fundTransactions);
    console.log('Transactions sheet created');
    
    // Add MF Holdings sheet
    const mfHoldingsSheet = workbook.addWorksheet('MF Holdings');
    generateMFHoldingsSheet(mfHoldingsSheet, data.fundTransactions);
    console.log('MF Holdings sheet created');
    
    // Save workbook
    await workbook.xlsx.writeFile(OUTPUT_FILE_PATH);
    
    console.log('\n=== Excel Report Generation Complete ===');
    console.log(`Output file: ${OUTPUT_FILE_PATH}`);
    
  } catch (error) {
    console.error('Error during Excel report generation:', error.message);
    process.exit(1);
  }
}

// Execute the generation if this script is run directly
if (require.main === module) {
  generateExcelReport();
}

// Export functions for testing and modular use
module.exports = {
  generateExcelReport,
  readJSONFiles,
  generatePortfolioSummarySheet,
  generateTransactionsSheet,
  generateMFHoldingsSheet,
  formatHeaderRow,
  applyColumnWidths,
  applyAlternatingRowColors
};
