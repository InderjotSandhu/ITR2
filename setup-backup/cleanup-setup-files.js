#!/usr/bin/env node

/**
 * Cleanup Script
 * Moves one-time setup files to a backup folder
 */

const fs = require('fs');
const path = require('path');

console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║   CLEANUP - Move Setup Files to Backup                    ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

// Create backup folder
const BACKUP_FOLDER = 'setup-backup';

if (!fs.existsSync(BACKUP_FOLDER)) {
  fs.mkdirSync(BACKUP_FOLDER, { recursive: true });
  console.log(`✓ Created backup folder: ${BACKUP_FOLDER}/\n`);
} else {
  console.log(`ℹ Backup folder already exists: ${BACKUP_FOLDER}/\n`);
}

// Files to move to backup
const filesToBackup = [
  // Setup scripts
  { file: 'reorganize.js', desc: 'File reorganization script' },
  { file: 'update-paths.js', desc: 'Path update script' },
  { file: 'setup-clean-structure.js', desc: 'Main setup script' },
  { file: 'create-runner.js', desc: 'Runner creation script' },
  
  // Setup documentation
  { file: 'REORGANIZATION_PLAN.md', desc: 'Reorganization plan document' },
  { file: 'REORGANIZATION_SUMMARY.md', desc: 'Reorganization summary' },
  { file: 'START_HERE.md', desc: 'Setup start guide' },
  
  // This cleanup script itself (will be moved last)
  { file: 'cleanup-setup-files.js', desc: 'This cleanup script' }
];

console.log('📦 Moving files to backup...\n');

let movedCount = 0;
let skippedCount = 0;

filesToBackup.forEach(({ file, desc }) => {
  const sourcePath = path.join(__dirname, file);
  const destPath = path.join(__dirname, BACKUP_FOLDER, file);
  
  // Skip this script until the end
  if (file === 'cleanup-setup-files.js') {
    return;
  }
  
  if (fs.existsSync(sourcePath)) {
    try {
      fs.renameSync(sourcePath, destPath);
      console.log(`  ✓ Moved: ${file}`);
      console.log(`    ${desc}`);
      movedCount++;
    } catch (error) {
      console.log(`  ✗ Error moving ${file}: ${error.message}`);
    }
  } else {
    console.log(`  ⊘ Skipped: ${file} (not found)`);
    skippedCount++;
  }
});

console.log('\n📊 Summary:');
console.log(`  ✓ Files moved: ${movedCount}`);
console.log(`  ⊘ Files skipped: ${skippedCount}`);

console.log('\n✨ Cleanup complete!\n');

console.log('📁 Your project structure is now clean:');
console.log('  ✓ src/          - Source scripts');
console.log('  ✓ input/        - Input PDFs');
console.log('  ✓ output/       - Generated reports');
console.log('  ✓ docs/         - Documentation');
console.log('  ✓ validation/   - Validation scripts');
console.log('  ✓ reports/      - Reports');
console.log(`  ✓ ${BACKUP_FOLDER}/  - Setup files (backed up)\n`);

console.log('🚀 To analyze your portfolio:');
console.log('  node run.js\n');

console.log('💡 The backup folder contains all setup files.');
console.log('   You can delete it later if you want, or keep it for reference.\n');

// Move this script itself to backup
console.log('📝 Moving this cleanup script to backup...');
const thisScript = 'cleanup-setup-files.js';
const thisScriptSource = path.join(__dirname, thisScript);
const thisScriptDest = path.join(__dirname, BACKUP_FOLDER, thisScript);

try {
  // Create a copy first, then delete original
  fs.copyFileSync(thisScriptSource, thisScriptDest);
  fs.unlinkSync(thisScriptSource);
  console.log('  ✓ Cleanup script moved to backup\n');
} catch (error) {
  console.log('  ℹ Could not move cleanup script (it may be in use)\n');
}

console.log('╔════════════════════════════════════════════════════════════╗');
console.log('║   ✅ ALL DONE! Your project is clean and organized!       ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');
