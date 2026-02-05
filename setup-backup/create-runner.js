const fs = require('fs');

console.log('🚀 Creating main runner script...\n');

const runnerContent = `#!/usr/bin/env node

/**
 * Mutual Fund Portfolio Analyzer - Main Runner
 * 
 * This script runs all 4 steps of the analysis pipeline:
 * 1. Extract PDF to text
 * 2. Extract portfolio summary
 * 3. Extract detailed transactions
 * 4. Generate Excel report
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// ANSI color codes for better output
const colors = {
  reset: '\\x1b[0m',
  bright: '\\x1b[1m',
  green: '\\x1b[32m',
  blue: '\\x1b[34m',
  yellow: '\\x1b[33m',
  red: '\\x1b[31m',
  cyan: '\\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(\`\${colors[color]}\${message}\${colors.reset}\`);
}

function runStep(stepNumber, scriptName, description) {
  log(\`\\n\${'='.repeat(60)}\`, 'cyan');
  log(\`STEP \${stepNumber}: \${description}\`, 'bright');
  log(\`\${'='.repeat(60)}\`, 'cyan');
  
  const scriptPath = path.join(__dirname, 'src', scriptName);
  
  if (!fs.existsSync(scriptPath)) {
    log(\`✗ Script not found: \${scriptPath}\`, 'red');
    process.exit(1);
  }
  
  try {
    log(\`Running: node src/\${scriptName}\`, 'blue');
    execSync(\`node "\${scriptPath}"\`, { stdio: 'inherit' });
    log(\`✓ Step \${stepNumber} completed successfully!\`, 'green');
  } catch (error) {
    log(\`✗ Step \${stepNumber} failed!\`, 'red');
    log(\`Error: \${error.message}\`, 'red');
    process.exit(1);
  }
}

// Main execution
async function main() {
  log(\`\\n\${'█'.repeat(60)}\`, 'cyan');
  log('  MUTUAL FUND PORTFOLIO ANALYZER', 'bright');
  log(\`\${'█'.repeat(60)}\\n\`, 'cyan');
  
  const startTime = Date.now();
  
  // Check if input PDF exists
  const inputDir = path.join(__dirname, 'input');
  if (!fs.existsSync(inputDir)) {
    log('✗ Input directory not found!', 'red');
    log('Please create input/ directory and place your CAS PDF there.', 'yellow');
    process.exit(1);
  }
  
  const pdfFiles = fs.readdirSync(inputDir).filter(f => f.endsWith('.pdf'));
  if (pdfFiles.length === 0) {
    log('✗ No PDF file found in input/ directory!', 'red');
    log('Please place your CAS PDF in the input/ directory.', 'yellow');
    process.exit(1);
  }
  
  log(\`Found PDF: \${pdfFiles[0]}\`, 'green');
  
  // Run all steps
  runStep(1, '1-readPDF.js', 'Extract PDF to Text');
  runStep(2, '2-extractPortfolio.js', 'Extract Portfolio Summary');
  runStep(3, '3-extractFundTransactions.js', 'Extract Fund Transactions');
  runStep(4, '4-generateExcelReport.js', 'Generate Excel Report');
  
  // Summary
  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);
  
  log(\`\\n\${'█'.repeat(60)}\`, 'cyan');
  log('  ✓ ALL STEPS COMPLETED SUCCESSFULLY!', 'green');
  log(\`\${'█'.repeat(60)}\`, 'cyan');
  
  log(\`\\nTotal execution time: \${duration} seconds\`, 'blue');
  
  log(\`\\n📊 Output files generated:\`, 'bright');
  log(\`  • output/output.txt - Extracted text\`, 'cyan');
  log(\`  • output/portfolio_summary.json - Portfolio summary\`, 'cyan');
  log(\`  • output/fund_transactions.json - Transaction details\`, 'cyan');
  log(\`  • output/mutual_fund_report.xlsx - Excel report ✨\`, 'green');
  
  log(\`\\n💡 Next steps:\`, 'bright');
  log(\`  1. Open output/mutual_fund_report.xlsx in Excel\`, 'yellow');
  log(\`  2. Review the 3 sheets: Portfolio Summary, Transactions, MF Holdings\`, 'yellow');
  log(\`  3. Use for tax planning, SIP analysis, or portfolio review\`, 'yellow');
  
  log(\`\\n📚 Documentation:\`, 'bright');
  log(\`  • docs/QUICK_REFERENCE.md - Quick command reference\`, 'cyan');
  log(\`  • docs/WORKFLOW_GUIDE.md - Detailed workflow guide\`, 'cyan');
  log(\`  • docs/WORKFLOW_DIAGRAM.md - Visual diagrams\`, 'cyan');
  
  log(\`\\n🔍 Validation:\`, 'bright');
  log(\`  Run: node validation/validate_excel_columns.js\`, 'cyan');
  log(\`  Run: node validation/validate_transaction_data.js\`, 'cyan');
  
  log('');
}

// Run main function
main().catch(error => {
  log(\`\\n✗ Fatal error: \${error.message}\`, 'red');
  process.exit(1);
});
`;

try {
  fs.writeFileSync('run.js', runnerContent, 'utf8');
  console.log('✓ Created: run.js');
  
  // Make it executable on Unix systems
  try {
    fs.chmodSync('run.js', '755');
    console.log('✓ Made executable');
  } catch (e) {
    // Windows doesn't need chmod
  }
  
  console.log('\n✨ Main runner script created!');
  console.log('\n📝 Usage:');
  console.log('  node run.js');
  console.log('\n  This will run all 4 steps automatically!');
  
} catch (error) {
  console.log(`✗ Error creating runner: ${error.message}`);
  process.exit(1);
}
