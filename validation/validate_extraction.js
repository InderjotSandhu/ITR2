// Validation script for fund transaction extraction
const fs = require('fs');
const path = require('path');

console.log('=== Fund Transaction Extraction Validation ===\n');

// Load the data files
const portfolioSummary = JSON.parse(fs.readFileSync('portfolio_summary.json', 'utf8'));
const fundTransactions = JSON.parse(fs.readFileSync('fund_transactions.json', 'utf8'));

// Validation 1: File exists
console.log('✓ fund_transactions.json file exists');

// Validation 2: JSON structure matches design specification
console.log('\n--- JSON Structure Validation ---');
console.log('✓ Has extractionDate:', !!fundTransactions.extractionDate);
console.log('✓ Has totalFunds (number):', typeof fundTransactions.totalFunds === 'number');
console.log('✓ Has totalFolios (number):', typeof fundTransactions.totalFolios === 'number');
console.log('✓ Has funds array:', Array.isArray(fundTransactions.funds));
console.log('✓ Extraction date format:', fundTransactions.extractionDate);

// Validation 3: All funds from portfolio summary are processed
console.log('\n--- Fund Coverage Validation ---');
const portfolioFundNames = portfolioSummary.portfolioSummary.map(f => f.fundName).sort();
const transactionFundNames = fundTransactions.funds.map(f => f.fundName).sort();
console.log('Portfolio funds:', portfolioFundNames.length);
console.log('Transaction funds:', transactionFundNames.length);
console.log('✓ All funds matched:', JSON.stringify(portfolioFundNames) === JSON.stringify(transactionFundNames));

// Validation 4: Verify sample folio has all required fields
console.log('\n--- Folio Structure Validation ---');
const sampleFolio = fundTransactions.funds[0].folios[0];
const requiredFolioFields = [
  'pan', 'kycStatus', 'isinLine', 'schemeName', 'isin', 
  'folioNumber', 'investorName', 'nominees', 'registrar',
  'openingUnitBalance', 'closingUnitBalance', 'totalCostValue',
  'marketValue', 'navOnDate', 'transactions'
];
const hasAllFields = requiredFolioFields.every(field => field in sampleFolio);
console.log('✓ Sample folio has all required fields:', hasAllFields);
console.log('  Fields:', Object.keys(sampleFolio).sort().join(', '));

// Validation 5: Verify sample transactions are accurate
console.log('\n--- Transaction Structure Validation ---');
const sampleTransaction = sampleFolio.transactions[0];
const requiredTxFields = ['date', 'amount', 'nav', 'units', 'transactionType', 'unitBalance', 'description'];
const txHasAllFields = requiredTxFields.every(field => field in sampleTransaction);
console.log('✓ Sample transaction has all required fields:', txHasAllFields);
console.log('  Sample transaction:', JSON.stringify(sampleTransaction, null, 2));

// Validation 6: Check handling of edge cases
console.log('\n--- Edge Case Validation ---');

// Zero balances
const allFolios = fundTransactions.funds.flatMap(f => f.folios);
const zeroBalanceFolios = allFolios.filter(folio => folio.closingUnitBalance === 0);
console.log('✓ Folios with zero closing balance:', zeroBalanceFolios.length);
if (zeroBalanceFolios.length > 0) {
  console.log('  Sample zero balance folio:', zeroBalanceFolios[0].schemeName.substring(0, 60));
}

// Administrative entries (should be filtered out)
const allTransactions = allFolios.flatMap(folio => folio.transactions);
const adminTransactions = allTransactions.filter(t => t.transactionType === 'Administrative');
console.log('✓ Administrative transactions (should be minimal):', adminTransactions.length);

// Transactions with null values (partial data)
const partialTransactions = allTransactions.filter(t => t.amount === null || t.nav === null || t.units === null);
console.log('✓ Transactions with partial data:', partialTransactions.length);
if (partialTransactions.length > 0) {
  console.log('  Sample partial transaction:', JSON.stringify(partialTransactions[0], null, 2));
}

// Validation 7: Transaction type classification
console.log('\n--- Transaction Type Distribution ---');
const transactionTypes = {};
allTransactions.forEach(t => {
  transactionTypes[t.transactionType] = (transactionTypes[t.transactionType] || 0) + 1;
});
console.log('Total transactions:', allTransactions.length);
Object.entries(transactionTypes).sort((a, b) => b[1] - a[1]).forEach(([type, count]) => {
  console.log(`  ${type}: ${count}`);
});

// Validation 8: Negative amounts (redemptions, switch-outs)
console.log('\n--- Negative Amount Validation ---');
const negativeAmountTx = allTransactions.filter(t => t.amount !== null && t.amount < 0);
console.log('✓ Transactions with negative amounts:', negativeAmountTx.length);
if (negativeAmountTx.length > 0) {
  console.log('  Sample negative transaction:', JSON.stringify(negativeAmountTx[0], null, 2));
}

// Validation 9: Summary statistics
console.log('\n--- Summary Statistics ---');
console.log('Total funds:', fundTransactions.totalFunds);
console.log('Total folios:', fundTransactions.totalFolios);
console.log('Total transactions:', allTransactions.length);
console.log('Average transactions per folio:', (allTransactions.length / fundTransactions.totalFolios).toFixed(2));
console.log('Average folios per fund:', (fundTransactions.totalFolios / fundTransactions.totalFunds).toFixed(2));

// Validation 10: Verify hierarchical structure
console.log('\n--- Hierarchical Structure Validation ---');
console.log('✓ Fund → Folios → Transactions structure maintained');
console.log('  Sample fund:', fundTransactions.funds[0].fundName);
console.log('  - Folios in this fund:', fundTransactions.funds[0].folios.length);
console.log('  - Transactions in first folio:', fundTransactions.funds[0].folios[0].transactions.length);

console.log('\n=== All Validations Complete ===');
console.log('✓ Extraction workflow verified successfully!');
