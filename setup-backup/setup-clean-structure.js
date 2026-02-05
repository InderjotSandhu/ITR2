#!/usr/bin/env node

/**
 * Complete Setup Script
 * Runs all reorganization steps in sequence
 */

const { execSync } = require('child_process');
const fs = require('fs');

console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║   MUTUAL FUND ANALYZER - DIRECTORY REORGANIZATION         ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

function runScript(scriptName, description) {
  console.log(`\n${'─'.repeat(60)}`);
  console.log(`📋 ${description}`);
  console.log(`${'─'.repeat(60)}`);
  
  if (!fs.existsSync(scriptName)) {
    console.log(`⚠️  Script not found: ${scriptName}`);
    console.log('   Skipping this step...');
    return false;
  }
  
  try {
    execSync(`node ${scriptName}`, { stdio: 'inherit' });
    return true;
  } catch (error) {
    console.log(`\n❌ Error running ${scriptName}`);
    console.log(`   ${error.message}`);
    return false;
  }
}

async function main() {
  console.log('This script will reorganize your project into a clean structure.\n');
  console.log('📁 New structure:');
  console.log('   • src/          - Source scripts');
  console.log('   • input/        - Input files (PDFs)');
  console.log('   • output/       - Generated files');
  console.log('   • docs/         - Documentation');
  console.log('   • validation/   - Validation scripts');
  console.log('   • reports/      - Reports\n');
  
  console.log('⚠️  WARNING: This will move files around!');
  console.log('   Make sure you have a backup if needed.\n');
  
  // In a real scenario, you might want to add a confirmation prompt here
  // For now, we'll proceed automatically
  
  const steps = [
    { script: 'reorganize.js', desc: 'Step 1: Reorganize files into new structure' },
    { script: 'update-paths.js', desc: 'Step 2: Update file paths in scripts' },
    { script: 'create-runner.js', desc: 'Step 3: Create main runner script' }
  ];
  
  let successCount = 0;
  
  for (const step of steps) {
    if (runScript(step.script, step.desc)) {
      successCount++;
    }
  }
  
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  if (successCount === steps.length) {
    console.log('║   ✅ REORGANIZATION COMPLETE!                              ║');
  } else {
    console.log('║   ⚠️  REORGANIZATION PARTIALLY COMPLETE                    ║');
  }
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  
  console.log('📊 Summary:');
  console.log(`   ✓ Steps completed: ${successCount}/${steps.length}\n`);
  
  if (successCount === steps.length) {
    console.log('🎉 Your project is now organized!\n');
    console.log('📝 Next steps:');
    console.log('   1. Review the new structure');
    console.log('   2. Place your CAS PDF in input/ folder');
    console.log('   3. Run: node run.js\n');
    
    console.log('📚 Documentation:');
    console.log('   • README.md - Main documentation');
    console.log('   • docs/QUICK_REFERENCE.md - Quick reference');
    console.log('   • docs/WORKFLOW_GUIDE.md - Detailed guide\n');
    
    console.log('🚀 Quick start:');
    console.log('   node run.js\n');
  } else {
    console.log('⚠️  Some steps failed. Please check the errors above.\n');
    console.log('💡 You can run individual scripts manually:');
    console.log('   node reorganize.js');
    console.log('   node update-paths.js');
    console.log('   node create-runner.js\n');
  }
  
  console.log('📋 See REORGANIZATION_PLAN.md for details about the new structure.\n');
}

main().catch(error => {
  console.log(`\n❌ Fatal error: ${error.message}`);
  process.exit(1);
});
