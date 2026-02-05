const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

async function validateTransactionData() {
  const excelPath = path.join(__dirname, '../output/mutual_fund_report.xlsx');
  const jsonPath = path.join(__dirname, '../output/fund_transactions.json');
  
  console.log('Validating transaction data accuracy...\n');
  
  try {
    // Read the JSON source
    const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    
    // Read the Excel file
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(excelPath);
    
    const transactionsSheet = workbook.getWorksheet('Transactions');
    
    if (!transactionsSheet) {
      console.error('❌ Transactions sheet not found!');
      return;
    }
    
    console.log('=== Checking First 5 Transactions ===\n');
    
    // Get first folio's first few transactions from JSON
    const firstFund = jsonData.funds[0];
    const firstFolio = firstFund.folios[0];
    const firstTransactions = firstFolio.transactions.slice(0, 5);
    
    console.log(`Fund: ${firstFund.fundName}`);
    console.log(`Folio: ${firstFolio.folioNumber}`);
    console.log(`Scheme: ${firstFolio.schemeName}\n`);
    
    // Check each transaction
    firstTransactions.forEach((transaction, index) => {
      const rowNumber = index + 2; // +2 because row 1 is header, and we start from row 2
      const excelRow = transactionsSheet.getRow(rowNumber);
      
      console.log(`Transaction ${index + 1}:`);
      console.log(`  Date: ${transaction.date}`);
      console.log(`  Type: ${transaction.transactionType}`);
      console.log(`  Amount: ${transaction.amount !== null ? transaction.amount : 'null'}`);
      console.log(`  NAV: ${transaction.nav !== null ? transaction.nav : 'null'}`);
      console.log(`  Units: ${transaction.units !== null ? transaction.units : 'null'}`);
      console.log(`  Balance: ${transaction.unitBalance !== null ? transaction.unitBalance : 'null'}`);
      
      // Verify Excel values match JSON
      const excelAmount = excelRow.getCell(6).value;
      const excelNav = excelRow.getCell(7).value;
      const excelUnits = excelRow.getCell(8).value;
      const excelBalance = excelRow.getCell(9).value;
      
      let matches = true;
      
      if (transaction.amount !== excelAmount) {
        console.log(`  ⚠ Amount mismatch: JSON=${transaction.amount}, Excel=${excelAmount}`);
        matches = false;
      }
      if (transaction.nav !== excelNav) {
        console.log(`  ⚠ NAV mismatch: JSON=${transaction.nav}, Excel=${excelNav}`);
        matches = false;
      }
      if (transaction.units !== excelUnits) {
        console.log(`  ⚠ Units mismatch: JSON=${transaction.units}, Excel=${excelUnits}`);
        matches = false;
      }
      if (transaction.unitBalance !== excelBalance) {
        console.log(`  ⚠ Balance mismatch: JSON=${transaction.unitBalance}, Excel=${excelBalance}`);
        matches = false;
      }
      
      if (matches) {
        console.log(`  ✓ All values match!`);
      }
      
      console.log('');
    });
    
    // Count total rows
    let totalRows = 0;
    transactionsSheet.eachRow((row, rowNumber) => {
      if (rowNumber > 1) totalRows++;
    });
    
    console.log('=== Statistics ===');
    console.log(`Total transaction rows in Excel: ${totalRows}`);
    
    // Count total transactions in JSON
    let totalJsonTransactions = 0;
    jsonData.funds.forEach(fund => {
      fund.folios.forEach(folio => {
        totalJsonTransactions += folio.transactions.length;
      });
    });
    
    console.log(`Total transactions in JSON: ${totalJsonTransactions}`);
    
    if (totalRows === totalJsonTransactions) {
      console.log('✓ Row count matches!');
    } else {
      console.log(`⚠ Row count mismatch!`);
    }
    
    console.log('\n=== Validation Complete ===');
    
  } catch (error) {
    console.error('Error during validation:', error.message);
  }
}

validateTransactionData();
