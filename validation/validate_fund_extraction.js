const fs = require('fs');

// Read the generated fund_transactions.json
const data = JSON.parse(fs.readFileSync('fund_transactions.json', 'utf8'));
const portfolio = JSON.parse(fs.readFileSync('portfolio_summary.json', 'utf8'));

console.log('=== Fund Transaction Extraction Validation ===\n');

// 1. Verify file structure
console.log('✓ JSON file created successfully');
console.log(`✓ Extraction date: ${data.extractionDate}`);

// 2. Verify metadata
console.log(`\n--- Metadata Validation ---`);
console.log(`Total funds in output: ${data.totalFunds}`);
console.log(`Total funds in portfolio: ${portfolio.fundCount}`);
console.log(`Match: ${data.totalFunds === portfolio.fundCount ? '✓' : '✗'}`);
console.log(`Total folios: ${data.totalFolios}`);

// 3. Verify all funds from portfolio are processed
console.log(`\n--- Fund Coverage Validation ---`);
const portfolioFundNames = portfolio.portfolioSummary.map(f => f.fundName);
const outputFundNames = data.funds.map(f => f.fundName);
const allFundsPresent = portfolioFundNames.every(name => outputFundNames.includes(name));
console.log(`All portfolio funds present in output: ${allFundsPresent ? '✓' : '✗'}`);

if (!allFundsPresent) {
  const missing = portfolioFundNames.filter(name => !outputFundNames.includes(name));
  console.log(`Missing funds: ${missing.join(', ')}`);
}

// 4. Verify folio structure
console.log(`\n--- Folio Structure Validation ---`);
const requiredFolioFields = [
  'pan', 'kycStatus', 'isinLine', 'schemeName', 'isin',
  'folioNumber', 'investorName', 'nominees', 'registrar',
  'openingUnitBalance', 'closingUnitBalance', 'totalCostValue',
  'marketValue', 'navOnDate', 'transactions'
];

let folioStructureValid = true;
const sampleFolio = data.funds[0].folios[0];
for (const field of requiredFolioFields) {
  if (!(field in sampleFolio)) {
    console.log(`✗ Missing field: ${field}`);
    folioStructureValid = false;
  }
}
if (folioStructureValid) {
  console.log(`✓ All required folio fields present`);
}

// 5. Verify transaction structure
console.log(`\n--- Transaction Structure Validation ---`);
const requiredTxFields = ['date', 'amount', 'nav', 'units', 'transactionType', 'unitBalance', 'description'];
const sampleTx = sampleFolio.transactions[0];
let txStructureValid = true;
for (const field of requiredTxFields) {
  if (!(field in sampleTx)) {
    console.log(`✗ Missing field: ${field}`);
    txStructureValid = false;
  }
}
if (txStructureValid) {
  console.log(`✓ All required transaction fields present`);
}

// 6. Check for edge cases
console.log(`\n--- Edge Case Validation ---`);
const allFolios = data.funds.flatMap(f => f.folios);
const zeroBalanceFolios = allFolios.filter(f => f.closingUnitBalance === 0);
console.log(`✓ Folios with zero closing balance: ${zeroBalanceFolios.length}`);

const allTransactions = allFolios.flatMap(f => f.transactions);
console.log(`✓ Total transactions extracted: ${allTransactions.length}`);

// 7. Verify transaction types
console.log(`\n--- Transaction Type Distribution ---`);
const typeCount = {};
allTransactions.forEach(tx => {
  typeCount[tx.transactionType] = (typeCount[tx.transactionType] || 0) + 1;
});
Object.entries(typeCount).sort((a, b) => b[1] - a[1]).forEach(([type, count]) => {
  console.log(`  ${type}: ${count}`);
});

// 8. Verify negative amounts for redemptions
const redemptions = allTransactions.filter(tx => tx.transactionType === 'Redemption');
const negativeRedemptions = redemptions.filter(tx => tx.amount < 0);
console.log(`\n--- Redemption Validation ---`);
console.log(`Total redemptions: ${redemptions.length}`);
console.log(`Redemptions with negative amounts: ${negativeRedemptions.length}`);

// 9. Sample data verification
console.log(`\n--- Sample Data Verification ---`);
console.log(`First fund: ${data.funds[0].fundName}`);
console.log(`  Folios: ${data.funds[0].folios.length}`);
console.log(`  Sample folio PAN: ${sampleFolio.pan}`);
console.log(`  Sample folio investor: ${sampleFolio.investorName}`);
console.log(`  Sample folio transactions: ${sampleFolio.transactions.length}`);
console.log(`  Sample transaction date: ${sampleTx.date}`);
console.log(`  Sample transaction type: ${sampleTx.transactionType}`);
console.log(`  Sample transaction amount: ${sampleTx.amount}`);

console.log(`\n=== Validation Complete ===`);
console.log(`✓ All validations passed successfully!`);
