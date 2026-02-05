# Directory Reorganization Plan

## 🎯 Goal
Create a clean, professional directory structure that separates:
- Source code (scripts)
- Input files (PDFs)
- Output files (JSON, Excel)
- Documentation
- Validation/testing scripts

## 📁 Proposed New Structure

```
mutual-fund-analyzer/
│
├── 📂 src/                          # Source code
│   ├── 1-readPDF.js                 # Step 1: PDF extraction
│   ├── 2-extractPortfolio.js        # Step 2: Portfolio summary
│   ├── 3-extractFundTransactions.js # Step 3: Transaction extraction
│   └── 4-generateExcelReport.js     # Step 4: Excel generation
│
├── 📂 input/                        # Input files
│   └── CAS_01042014-19072025.pdf    # Your CAS PDF (renamed)
│
├── 📂 output/                       # Generated output files
│   ├── output.txt                   # Extracted text
│   ├── portfolio_summary.json       # Portfolio summary
│   ├── fund_transactions.json       # Transaction details
│   └── mutual_fund_report.xlsx      # Final Excel report
│
├── 📂 docs/                         # Documentation
│   ├── README.md                    # Main documentation
│   ├── WORKFLOW_GUIDE.md            # Detailed workflow
│   ├── QUICK_REFERENCE.md           # Quick reference
│   └── WORKFLOW_DIAGRAM.md          # Visual diagrams
│
├── 📂 validation/                   # Validation & testing scripts
│   ├── validate_excel_columns.js
│   ├── validate_transaction_data.js
│   ├── validate_excel_report.js
│   ├── validate_extraction.js
│   ├── validate_fund_extraction.js
│   └── test_special_cases.js
│
├── 📂 reports/                      # Validation reports
│   ├── excel_validation_summary.md
│   ├── excel_update_summary.md
│   └── extraction_validation_report.md
│
├── 📂 .kiro/                        # Kiro specs (keep as is)
│   └── specs/
│
├── 📂 node_modules/                 # Dependencies (keep as is)
│
├── package.json                     # NPM configuration
├── package-lock.json                # NPM lock file
└── run.js                           # Main runner script (NEW)
```

## ✨ Benefits

1. **Clear Separation** - Easy to find what you need
2. **Professional** - Industry-standard structure
3. **Scalable** - Easy to add new features
4. **Clean Root** - Only essential files in root
5. **Easy Navigation** - Logical grouping

## 🚀 New Features

### 1. Main Runner Script (`run.js`)
Run all steps with a single command:
```bash
node run.js
```

### 2. Numbered Source Files
Scripts are numbered by execution order:
- `1-readPDF.js`
- `2-extractPortfolio.js`
- `3-extractFundTransactions.js`
- `4-generateExcelReport.js`

### 3. Centralized Documentation
All docs in one place under `docs/`

### 4. Separate Validation
Testing scripts isolated in `validation/`

### 5. Clean Output
All generated files in `output/`

## 📝 Migration Steps

1. Create new directory structure
2. Move files to appropriate folders
3. Update file paths in scripts
4. Create main runner script
5. Update documentation
6. Test the new structure

## 🔄 Updated Commands

### Old Way:
```bash
node readPDF.js
node extractPortfolio.js
node extractFundTransactions.js
node generateExcelReport.js
```

### New Way (Option 1 - Run All):
```bash
node run.js
```

### New Way (Option 2 - Individual Steps):
```bash
node src/1-readPDF.js
node src/2-extractPortfolio.js
node src/3-extractFundTransactions.js
node src/4-generateExcelReport.js
```

### Validation:
```bash
node validation/validate_excel_columns.js
node validation/validate_transaction_data.js
```

## 📋 File Mapping

| Current Location | New Location |
|-----------------|--------------|
| `readPDF.js` | `src/1-readPDF.js` |
| `extractPortfolio.js` | `src/2-extractPortfolio.js` |
| `extractFundTransactions.js` | `src/3-extractFundTransactions.js` |
| `generateExcelReport.js` | `src/4-generateExcelReport.js` |
| `CAS_*.pdf` | `input/CAS_*.pdf` |
| `output.txt` | `output/output.txt` |
| `portfolio_summary.json` | `output/portfolio_summary.json` |
| `fund_transactions.json` | `output/fund_transactions.json` |
| `mutual_fund_report.xlsx` | `output/mutual_fund_report.xlsx` |
| `WORKFLOW_GUIDE.md` | `docs/WORKFLOW_GUIDE.md` |
| `QUICK_REFERENCE.md` | `docs/QUICK_REFERENCE.md` |
| `WORKFLOW_DIAGRAM.md` | `docs/WORKFLOW_DIAGRAM.md` |
| `validate_*.js` | `validation/validate_*.js` |
| `test_*.js` | `validation/test_*.js` |
| `*_summary.md` | `reports/*_summary.md` |
| `*_report.md` | `reports/*_report.md` |

---

**Ready to proceed with reorganization?**
