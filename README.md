# 📊 Mutual Fund Portfolio Analyzer

A comprehensive tool to extract, analyze, and report on your mutual fund investments from Consolidated Account Statements (CAS).

## 🚀 Quick Start

### Prerequisites
- Node.js installed
- Your CAS PDF file

### Installation
```bash
npm install
```

### Usage
1. Place your CAS PDF in the `input/` folder
2. Run the analyzer:
```bash
node run.js
```

That's it! Your Excel report will be generated in `output/mutual_fund_report.xlsx`

## 📁 Project Structure

```
mutual-fund-analyzer/
├── src/                    # Source scripts (numbered by execution order)
│   ├── 1-readPDF.js
│   ├── 2-extractPortfolio.js
│   ├── 3-extractFundTransactions.js
│   └── 4-generateExcelReport.js
│
├── input/                  # Place your CAS PDF here
├── output/                 # Generated files (JSON, Excel)
├── docs/                   # Documentation
├── validation/             # Validation scripts
├── reports/                # Validation reports
│
├── run.js                  # Main runner (runs all steps)
└── package.json
```

## 📖 Documentation

- **[Quick Reference](docs/QUICK_REFERENCE.md)** - Command cheat sheet
- **[Workflow Guide](docs/WORKFLOW_GUIDE.md)** - Detailed step-by-step guide
- **[Workflow Diagram](docs/WORKFLOW_DIAGRAM.md)** - Visual diagrams and examples

## 🔄 The 4-Step Process

### Step 1: Extract PDF to Text
```bash
node src/1-readPDF.js
```
Converts your CAS PDF into readable text format.

### Step 2: Extract Portfolio Summary
```bash
node src/2-extractPortfolio.js
```
Extracts high-level portfolio overview by fund house.

### Step 3: Extract Detailed Transactions
```bash
node src/3-extractFundTransactions.js
```
Extracts complete transaction history for all folios.

### Step 4: Generate Excel Report
```bash
node src/4-generateExcelReport.js
```
Creates a formatted Excel workbook with 3 sheets.

## 📊 Excel Report Output

The generated Excel file contains 3 sheets:

### 1. Portfolio Summary
Overview of your portfolio by fund house with cost and market values.

### 2. Transactions ⭐
Complete transaction history with:
- Transaction Date
- Transaction Type
- Amount (INR)
- **NAV (Price per Unit)**
- **Units Transacted**
- **Unit Balance**

### 3. MF Holdings
Current holdings by folio with opening/closing balances and values.

## 🎯 Common Use Cases

### Tax Planning
Calculate capital gains for ITR filing by analyzing redemption transactions.

### SIP Performance Analysis
Track your SIP investments and calculate returns.

### Portfolio Rebalancing
Review allocation percentages and identify rebalancing opportunities.

### Statement Verification
Verify transaction accuracy and unit balances.

## 🔍 Validation

Validate the generated Excel report:

```bash
# Check Excel structure
node validation/validate_excel_columns.js

# Verify data accuracy
node validation/validate_transaction_data.js
```

## 🛠️ Development

### Directory Reorganization
If you need to reorganize the directory structure:

```bash
# 1. Reorganize files
node reorganize.js

# 2. Update file paths
node update-paths.js

# 3. Create runner script
node create-runner.js
```

### Specs
Technical specifications are available in `.kiro/specs/`:
- Portfolio Summary Extraction
- Fund Transaction Extraction
- Excel Report Generation

## 📝 File Descriptions

### Input Files
- `input/*.pdf` - Your CAS PDF file

### Output Files
- `output/output.txt` - Extracted text from PDF
- `output/portfolio_summary.json` - Portfolio summary data
- `output/fund_transactions.json` - Detailed transaction data
- `output/mutual_fund_report.xlsx` - **Final Excel report** ✨

### Source Scripts
- `src/1-readPDF.js` - PDF text extraction
- `src/2-extractPortfolio.js` - Portfolio summary extraction
- `src/3-extractFundTransactions.js` - Transaction extraction
- `src/4-generateExcelReport.js` - Excel report generation

### Validation Scripts
- `validation/validate_excel_columns.js` - Validates Excel structure
- `validation/validate_transaction_data.js` - Validates data accuracy
- `validation/validate_excel_report.js` - Comprehensive Excel validation
- `validation/validate_extraction.js` - Validates extraction process
- `validation/validate_fund_extraction.js` - Validates fund extraction

## 💡 Tips

1. **Regular Updates** - Run this tool every time you receive a new CAS
2. **Archive Reports** - Keep historical Excel files for comparison
3. **Use Filters** - Excel filters help analyze specific funds or time periods
4. **Backup Data** - Keep copies of JSON files for reference

## 🐛 Troubleshooting

### "File not found" error
Ensure you've run previous steps and files exist in the correct directories.

### Missing transactions
Check `output/fund_transactions.json` - if data is there, regenerate Excel.

### Incorrect values
Run validation scripts to identify mismatches.

### PDF extraction incomplete
Check if PDF is password-protected or corrupted.

## 📄 License

This project is for personal use in analyzing your mutual fund investments.

## 🤝 Contributing

This is a personal project, but suggestions and improvements are welcome!

---

**Version:** 2.0  
**Last Updated:** November 23, 2025  
**Features:** Complete transaction details with NAV, Units Transacted, and Unit Balance
