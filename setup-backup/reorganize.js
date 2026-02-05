const fs = require('fs');
const path = require('path');

console.log('🔄 Starting directory reorganization...\n');

// Create new directory structure
const directories = [
  'src',
  'input',
  'output',
  'docs',
  'validation',
  'reports'
];

console.log('📁 Creating directories...');
directories.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`  ✓ Created: ${dir}/`);
  } else {
    console.log(`  ℹ Already exists: ${dir}/`);
  }
});

console.log('\n📦 Moving files...\n');

// File movements
const moves = [
  // Source files
  { from: 'readPDF.js', to: 'src/1-readPDF.js', desc: 'PDF extraction script' },
  { from: 'extractPortfolio.js', to: 'src/2-extractPortfolio.js', desc: 'Portfolio extraction script' },
  { from: 'extractFundTransactions.js', to: 'src/3-extractFundTransactions.js', desc: 'Transaction extraction script' },
  { from: 'generateExcelReport.js', to: 'src/4-generateExcelReport.js', desc: 'Excel generation script' },
  
  // Input files
  { from: 'CAS_01042014-19072025_CP190362387_19072025010511015 (1).pdf', to: 'input/CAS_01042014-19072025.pdf', desc: 'CAS PDF file' },
  
  // Output files
  { from: 'output.txt', to: 'output/output.txt', desc: 'Extracted text' },
  { from: 'portfolio_summary.json', to: 'output/portfolio_summary.json', desc: 'Portfolio summary' },
  { from: 'fund_transactions.json', to: 'output/fund_transactions.json', desc: 'Transaction data' },
  { from: 'mutual_fund_report.xlsx', to: 'output/mutual_fund_report.xlsx', desc: 'Excel report' },
  
  // Documentation
  { from: 'WORKFLOW_GUIDE.md', to: 'docs/WORKFLOW_GUIDE.md', desc: 'Workflow guide' },
  { from: 'QUICK_REFERENCE.md', to: 'docs/QUICK_REFERENCE.md', desc: 'Quick reference' },
  { from: 'WORKFLOW_DIAGRAM.md', to: 'docs/WORKFLOW_DIAGRAM.md', desc: 'Workflow diagrams' },
  
  // Validation scripts
  { from: 'validate_excel_columns.js', to: 'validation/validate_excel_columns.js', desc: 'Excel column validator' },
  { from: 'validate_transaction_data.js', to: 'validation/validate_transaction_data.js', desc: 'Transaction data validator' },
  { from: 'validate_excel_report.js', to: 'validation/validate_excel_report.js', desc: 'Excel report validator' },
  { from: 'validate_extraction.js', to: 'validation/validate_extraction.js', desc: 'Extraction validator' },
  { from: 'validate_fund_extraction.js', to: 'validation/validate_fund_extraction.js', desc: 'Fund extraction validator' },
  { from: 'test_special_cases.js', to: 'validation/test_special_cases.js', desc: 'Special cases test' },
  
  // Reports
  { from: 'excel_validation_summary.md', to: 'reports/excel_validation_summary.md', desc: 'Excel validation report' },
  { from: 'excel_update_summary.md', to: 'reports/excel_update_summary.md', desc: 'Excel update report' },
  { from: 'extraction_validation_report.md', to: 'reports/extraction_validation_report.md', desc: 'Extraction validation report' }
];

let movedCount = 0;
let skippedCount = 0;

moves.forEach(({ from, to, desc }) => {
  if (fs.existsSync(from)) {
    try {
      fs.renameSync(from, to);
      console.log(`  ✓ Moved: ${from} → ${to}`);
      console.log(`    ${desc}`);
      movedCount++;
    } catch (error) {
      console.log(`  ✗ Error moving ${from}: ${error.message}`);
    }
  } else {
    console.log(`  ⊘ Skipped: ${from} (not found)`);
    skippedCount++;
  }
});

console.log('\n📊 Summary:');
console.log(`  ✓ Files moved: ${movedCount}`);
console.log(`  ⊘ Files skipped: ${skippedCount}`);

console.log('\n✨ Reorganization complete!');
console.log('\n📝 Next steps:');
console.log('  1. Review the new structure');
console.log('  2. Update file paths in scripts (run: node update-paths.js)');
console.log('  3. Create main runner script (run: node create-runner.js)');
console.log('  4. Test the new structure');
console.log('\n💡 Tip: Keep REORGANIZATION_PLAN.md for reference');
