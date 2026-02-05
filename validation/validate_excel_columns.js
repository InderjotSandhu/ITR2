const ExcelJS = require('exceljs');
const path = require('path');

async function validateExcelColumns() {
  const excelPath = path.join(__dirname, '../output/mutual_fund_report.xlsx');
  
  console.log('Validating Excel report structure...\n');
  
  try {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(excelPath);
    
    // Get the Transactions sheet
    const transactionsSheet = workbook.getWorksheet('Transactions');
    
    if (!transactionsSheet) {
      console.error('❌ Transactions sheet not found!');
      return;
    }
    
    // Get the header row
    const headerRow = transactionsSheet.getRow(1);
    const headers = [];
    
    headerRow.eachCell((cell, colNumber) => {
      headers.push({ col: colNumber, value: cell.value });
    });
    
    console.log('=== Transactions Sheet Column Headers ===');
    headers.forEach(h => {
      console.log(`Column ${h.col}: ${h.value}`);
    });
    
    // Expected headers
    const expectedHeaders = [
      'Folio Number',
      'Scheme Name',
      'ISIN',
      'Date of Transaction',
      'Transaction Type',
      'Amount of Transaction',
      'NAV (Price per Unit)',
      'Units Transacted',
      'Unit Balance'
    ];
    
    console.log('\n=== Validation Results ===');
    
    // Check if we have 9 columns
    if (headers.length === 9) {
      console.log('✓ Correct number of columns (9)');
    } else {
      console.log(`✗ Expected 9 columns, found ${headers.length}`);
    }
    
    // Check each header
    let allHeadersCorrect = true;
    expectedHeaders.forEach((expected, index) => {
      const actual = headers[index]?.value;
      if (actual === expected) {
        console.log(`✓ Column ${index + 1}: "${expected}"`);
      } else {
        console.log(`✗ Column ${index + 1}: Expected "${expected}", found "${actual}"`);
        allHeadersCorrect = false;
      }
    });
    
    // Check a sample transaction row
    console.log('\n=== Sample Transaction Data ===');
    const sampleRow = transactionsSheet.getRow(2);
    
    if (sampleRow) {
      console.log(`Folio Number: ${sampleRow.getCell(1).value}`);
      console.log(`Scheme Name: ${sampleRow.getCell(2).value}`);
      console.log(`Date: ${sampleRow.getCell(4).value}`);
      console.log(`Transaction Type: ${sampleRow.getCell(5).value}`);
      console.log(`Amount: ${sampleRow.getCell(6).value}`);
      console.log(`NAV (Price per Unit): ${sampleRow.getCell(7).value}`);
      console.log(`Units Transacted: ${sampleRow.getCell(8).value}`);
      console.log(`Unit Balance: ${sampleRow.getCell(9).value}`);
    }
    
    console.log('\n=== Summary ===');
    if (allHeadersCorrect && headers.length === 9) {
      console.log('✓ Excel report structure is correct!');
      console.log('✓ All new columns (NAV, Units Transacted, Unit Balance) are present');
    } else {
      console.log('✗ Excel report structure has issues');
    }
    
  } catch (error) {
    console.error('Error reading Excel file:', error.message);
  }
}

validateExcelColumns();
