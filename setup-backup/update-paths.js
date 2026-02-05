const fs = require('fs');
const path = require('path');

console.log('🔧 Updating file paths in scripts...\n');

// Path updates for each file
const updates = [
  {
    file: 'src/1-readPDF.js',
    replacements: [
      {
        from: "path.join(__dirname, 'CAS_",
        to: "path.join(__dirname, '../input/CAS_",
        desc: 'Update PDF input path'
      },
      {
        from: "path.join(__dirname, 'output.txt')",
        to: "path.join(__dirname, '../output/output.txt')",
        desc: 'Update output.txt path'
      }
    ]
  },
  {
    file: 'src/2-extractPortfolio.js',
    replacements: [
      {
        from: "path.join(__dirname, 'output.txt')",
        to: "path.join(__dirname, '../output/output.txt')",
        desc: 'Update output.txt path'
      },
      {
        from: "path.join(__dirname, 'portfolio_summary.json')",
        to: "path.join(__dirname, '../output/portfolio_summary.json')",
        desc: 'Update portfolio_summary.json path'
      }
    ]
  },
  {
    file: 'src/3-extractFundTransactions.js',
    replacements: [
      {
        from: "path.join(__dirname, 'output.txt')",
        to: "path.join(__dirname, '../output/output.txt')",
        desc: 'Update output.txt path'
      },
      {
        from: "path.join(__dirname, 'portfolio_summary.json')",
        to: "path.join(__dirname, '../output/portfolio_summary.json')",
        desc: 'Update portfolio_summary.json path'
      },
      {
        from: "path.join(__dirname, 'fund_transactions.json')",
        to: "path.join(__dirname, '../output/fund_transactions.json')",
        desc: 'Update fund_transactions.json path'
      }
    ]
  },
  {
    file: 'src/4-generateExcelReport.js',
    replacements: [
      {
        from: "path.join(__dirname, 'portfolio_summary.json')",
        to: "path.join(__dirname, '../output/portfolio_summary.json')",
        desc: 'Update portfolio_summary.json path'
      },
      {
        from: "path.join(__dirname, 'fund_transactions.json')",
        to: "path.join(__dirname, '../output/fund_transactions.json')",
        desc: 'Update fund_transactions.json path'
      },
      {
        from: "path.join(__dirname, 'mutual_fund_report.xlsx')",
        to: "path.join(__dirname, '../output/mutual_fund_report.xlsx')",
        desc: 'Update mutual_fund_report.xlsx path'
      }
    ]
  },
  {
    file: 'validation/validate_excel_columns.js',
    replacements: [
      {
        from: "path.join(__dirname, 'mutual_fund_report.xlsx')",
        to: "path.join(__dirname, '../output/mutual_fund_report.xlsx')",
        desc: 'Update Excel path'
      }
    ]
  },
  {
    file: 'validation/validate_transaction_data.js',
    replacements: [
      {
        from: "path.join(__dirname, 'mutual_fund_report.xlsx')",
        to: "path.join(__dirname, '../output/mutual_fund_report.xlsx')",
        desc: 'Update Excel path'
      },
      {
        from: "path.join(__dirname, 'fund_transactions.json')",
        to: "path.join(__dirname, '../output/fund_transactions.json')",
        desc: 'Update JSON path'
      }
    ]
  }
];

let updatedCount = 0;
let errorCount = 0;

updates.forEach(({ file, replacements }) => {
  console.log(`\n📄 Processing: ${file}`);
  
  if (!fs.existsSync(file)) {
    console.log(`  ⊘ File not found, skipping`);
    return;
  }
  
  try {
    let content = fs.readFileSync(file, 'utf8');
    let modified = false;
    
    replacements.forEach(({ from, to, desc }) => {
      if (content.includes(from)) {
        content = content.replace(new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), to);
        console.log(`  ✓ ${desc}`);
        modified = true;
      } else {
        console.log(`  ℹ ${desc} - pattern not found`);
      }
    });
    
    if (modified) {
      fs.writeFileSync(file, content, 'utf8');
      updatedCount++;
      console.log(`  ✓ File updated`);
    } else {
      console.log(`  ℹ No changes needed`);
    }
    
  } catch (error) {
    console.log(`  ✗ Error: ${error.message}`);
    errorCount++;
  }
});

console.log('\n📊 Summary:');
console.log(`  ✓ Files updated: ${updatedCount}`);
console.log(`  ✗ Errors: ${errorCount}`);

console.log('\n✨ Path updates complete!');
console.log('\n📝 Next step: Create main runner script');
console.log('  Run: node create-runner.js');
