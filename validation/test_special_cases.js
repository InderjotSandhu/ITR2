const { parseTransactions, parseNumericValue } = require('./extractFundTransactions.js');

console.log('Testing Task 5.4: Handle special transaction cases\n');

// Test 1: Skip administrative entries that don't affect units
console.log('Test 1: Administrative entries should be skipped');
const folioWithAdmin = `
PAN: AAEPB2171R
Opening Unit Balance: 1000.000
01-Jan-2023
*** Stamp Duty ***
02-Jan-2023 10000.00 25.50 392.157 Purchase 1392.157
03-Jan-2023
***Registration of Nominee***
Closing Unit Balance: 1392.157
`;

const transactions1 = parseTransactions(folioWithAdmin);
console.log(`  Found ${transactions1.length} transaction(s)`);
console.log(`  Expected: 1 (administrative entries skipped)`);
console.log(`  Result: ${transactions1.length === 1 ? 'PASS' : 'FAIL'}`);
if (transactions1.length > 0) {
  console.log(`  Transaction: ${transactions1[0].date} - ${transactions1[0].description}`);
}
console.log();

// Test 2: Handle multi-line transaction descriptions
console.log('Test 2: Multi-line transaction descriptions');
const folioWithMultiLine = `
Opening Unit Balance: 1000.000
01-Jan-2023 50000.00 25.50 (1960.784) Switch-Out
*Switch-Out - To ABSL Small Cap Fund Growth , less STT 1000.000
Closing Unit Balance: 1000.000
`;

const transactions2 = parseTransactions(folioWithMultiLine);
console.log(`  Found ${transactions2.length} transaction(s)`);
if (transactions2.length > 0) {
  console.log(`  Description: "${transactions2[0].description}"`);
  console.log(`  Contains multi-line: ${transactions2[0].description.includes('Switch-Out - To ABSL') ? 'YES' : 'NO'}`);
  console.log(`  Result: ${transactions2[0].description.includes('Switch-Out - To ABSL') ? 'PASS' : 'FAIL'}`);
}
console.log();

// Test 3: Handle transactions with missing NAV
console.log('Test 3: Transactions with missing NAV');
const folioWithMissingNAV = `
Opening Unit Balance: 1000.000
01-Jan-2023 0.50 Stamp Duty
Closing Unit Balance: 1000.000
`;

const transactions3 = parseTransactions(folioWithMissingNAV);
console.log(`  Found ${transactions3.length} transaction(s)`);
if (transactions3.length > 0) {
  console.log(`  Amount: ${transactions3[0].amount}`);
  console.log(`  NAV: ${transactions3[0].nav}`);
  console.log(`  Units: ${transactions3[0].units}`);
  console.log(`  Result: ${transactions3[0].amount === 0.50 && transactions3[0].nav === null ? 'PASS' : 'FAIL'}`);
}
console.log();

// Test 4: Handle transactions with missing units
console.log('Test 4: Transactions with missing units');
const folioWithMissingUnits = `
Opening Unit Balance: 1000.000
01-Jan-2023 10000.00 Administrative Update
Closing Unit Balance: 1000.000
`;

const transactions4 = parseTransactions(folioWithMissingUnits);
console.log(`  Found ${transactions4.length} transaction(s)`);
if (transactions4.length > 0) {
  console.log(`  Amount: ${transactions4[0].amount}`);
  console.log(`  NAV: ${transactions4[0].nav}`);
  console.log(`  Units: ${transactions4[0].units}`);
  console.log(`  Result: ${transactions4[0].amount === 10000 && transactions4[0].units === null ? 'PASS' : 'FAIL'}`);
}
console.log();

// Test 5: Parse numeric values with commas
console.log('Test 5: Parse numeric values with commas');
const testValues = [
  { input: '1,234.56', expected: 1234.56 },
  { input: '(1,234.56)', expected: -1234.56 },
  { input: '10,00,000.00', expected: 1000000.00 },
  { input: '(50,000)', expected: -50000 }
];

let allPassed = true;
testValues.forEach(test => {
  const result = parseNumericValue(test.input);
  const passed = result === test.expected;
  console.log(`  ${test.input} => ${result} (expected ${test.expected}): ${passed ? 'PASS' : 'FAIL'}`);
  if (!passed) allPassed = false;
});
console.log(`  Overall: ${allPassed ? 'PASS' : 'FAIL'}`);
console.log();

// Test 6: Complex scenario with multiple special cases
console.log('Test 6: Complex scenario with all special cases');
const complexFolio = `
Opening Unit Balance: 5000.000
01-Jan-2023 2,99,985.00 23.3062 12,871.468 Purchase 17871.468
02-Jan-2023
*** Address Updated from KRA Data ***
03-Jan-2023 (50,000.00) 23.4671 (2,130.664) Switch-Out
*Switch-Out - To Another Fund, less STT 15740.804
04-Jan-2023 0.50 Stamp Duty
05-Jan-2023
***Registration of Nominee***
Closing Unit Balance: 15740.804
`;

const transactions6 = parseTransactions(complexFolio);
console.log(`  Found ${transactions6.length} transaction(s)`);
console.log(`  Expected: 3 (2 administrative entries skipped)`);
console.log(`  Result: ${transactions6.length === 3 ? 'PASS' : 'FAIL'}`);

if (transactions6.length >= 3) {
  console.log(`  Transaction 1: ${transactions6[0].date}, Amount: ${transactions6[0].amount}, Units: ${transactions6[0].units}`);
  console.log(`  Transaction 2: ${transactions6[1].date}, Multi-line desc: ${transactions6[1].description.includes('Another Fund')}`);
  console.log(`  Transaction 3: ${transactions6[2].date}, Missing NAV/Units: ${transactions6[2].nav === null && transactions6[2].units === null}`);
}
console.log();

console.log('=== All Tests Complete ===');
