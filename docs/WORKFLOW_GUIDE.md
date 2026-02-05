# Mutual Fund Portfolio Analysis Tool - Complete Workflow Guide

## 📋 Overview

This tool extracts data from your Consolidated Account Statement (CAS) PDF and generates detailed Excel reports for portfolio analysis, tax planning, and investment tracking.

## 🔄 Complete Workflow

### Step 1: Extract PDF Content to Text

**Purpose:** Convert your CAS PDF into a readable text format

**Input:** 
- Your CAS PDF file (e.g., `CAS_01042014-19072025_CP190362387_19072025010511015.pdf`)

**Command:**
```bash
node readPDF.js
```

**Output:**
- `output.txt` - Contains all text extracted from the PDF

**What it does:**
- Reads your mutual fund CAS PDF
- Extracts all text content page by page
- Saves it to a text file for further processing

---

### Step 2: Extract Portfolio Summary

**Purpose:** Get high-level overview of your mutual fund holdings by fund house

**Input:**
- `output.txt` (from Step 1)

**Command:**
```bash
node extractPortfolio.js
```

**Output:**
- `portfolio_summary.json` - Summary of all funds with cost and market values

**What it does:**
- Parses the portfolio summary section from the text file
- Extracts fund names, cost values, and market values
- Creates a JSON file with structured data

**Sample Output:**
```json
{
  "extractionDate": "2025-11-23T10:35:37.000Z",
  "totalFunds": 19,
  "portfolioSummary": [
    {
      "fundName": "HDFC Mutual Fund",
      "costValue": 1084979.80,
      "marketValue": 1502317.23
    },
    ...
  ]
}
```

---

### Step 3: Extract Detailed Fund Transactions

**Purpose:** Extract complete transaction history for all folios

**Input:**
- `output.txt` (from Step 1)
- `portfolio_summary.json` (from Step 2)

**Command:**
```bash
node extractFundTransactions.js
```

**Output:**
- `fund_transactions.json` - Detailed transaction data for all folios

**What it does:**
- Parses each fund section from the text file
- Extracts folio-level information (PAN, ISIN, investor name, etc.)
- Extracts all transactions with complete details:
  - Date
  - Transaction Type
  - Amount (monetary value)
  - NAV (price per unit)
  - Units Transacted
  - Unit Balance (cumulative)
- Handles administrative entries (stamp duty, address updates, etc.)
- Creates a comprehensive JSON file

**Sample Output:**
```json
{
  "extractionDate": "2025-11-23T10:07:15.237Z",
  "totalFunds": 19,
  "totalFolios": 130,
  "funds": [
    {
      "fundName": "Aditya Birla Sun Life Mutual Fund",
      "folios": [
        {
          "pan": "AAEPB2171R",
          "folioNumber": "1044948557",
          "schemeName": "Aditya Birla Sun Life Arbitrage Fund",
          "isin": "INF209K01264",
          "openingUnitBalance": 0,
          "closingUnitBalance": 10740.804,
          "transactions": [
            {
              "date": "18-Aug-2023",
              "transactionType": "Purchase",
              "amount": 299985,
              "nav": 23.3062,
              "units": 12871.468,
              "unitBalance": 12871.468
            },
            ...
          ]
        }
      ]
    }
  ]
}
```

---

### Step 4: Generate Excel Report

**Purpose:** Create a formatted Excel workbook for easy analysis

**Input:**
- `portfolio_summary.json` (from Step 2)
- `fund_transactions.json` (from Step 3)

**Command:**
```bash
node generateExcelReport.js
```

**Output:**
- `mutual_fund_report.xlsx` - Multi-sheet Excel workbook

**What it does:**
- Creates a professional Excel workbook with 3 sheets:
  1. **Portfolio Summary** - Overview by fund house
  2. **Transactions** - Complete transaction history
  3. **MF Holdings** - Current holdings by folio
- Applies formatting (colors, number formats, frozen headers)
- Makes data ready for analysis in Excel/Google Sheets

---

## 📊 Excel Report Structure

### Sheet 1: Portfolio Summary
Shows overall portfolio value by fund house

| Mutual Fund | Cost Value (INR) | Market Value (INR) |
|-------------|------------------|-------------------|
| HDFC Mutual Fund | 1,084,979.80 | 1,502,317.23 |
| ICICI Prudential | 678,204.23 | 1,030,818.83 |

**Use Cases:**
- Quick portfolio overview
- Compare performance across fund houses
- Calculate total gains/losses

---

### Sheet 2: Transactions
Complete transaction history with all details

| Folio Number | Scheme Name | ISIN | Date | Type | Amount | NAV | Units Transacted | Unit Balance |
|--------------|-------------|------|------|------|--------|-----|------------------|--------------|
| 1044948557 | ABSL Arbitrage Fund | INF209K01264 | 18-Aug-2023 | Purchase | 299,985.00 | 23.3062 | 12,871.468 | 12,871.468 |

**Use Cases:**
- Tax planning (LTCG/STCG calculations)
- Track investment patterns
- Verify transaction accuracy
- Calculate average purchase price
- Analyze SIP performance

**Key Columns Explained:**
- **Amount of Transaction** - Money invested/redeemed (INR)
- **NAV (Price per Unit)** - Price at which transaction occurred
- **Units Transacted** - Units bought/sold in this transaction
- **Unit Balance** - Total units held after this transaction

---

### Sheet 3: MF Holdings
Current holdings summary by folio

| Folio Number | Scheme Name | ISIN | Opening Balance | Closing Balance | NAV | Cost Value | Market Value | Advisor | PAN |
|--------------|-------------|------|-----------------|-----------------|-----|------------|--------------|---------|-----|
| 1044948557 | ABSL Arbitrage Fund | INF209K01264 | 0.000 | 10,740.804 | 26.6404 | 250,339.84 | 286,139.31 | ARN-111569 | AAEPB2171R |

**Use Cases:**
- Current portfolio snapshot
- Track holdings across family members (by PAN)
- Verify advisor codes
- Calculate current gains/losses per folio

---

## 🎯 Common Use Cases

### 1. Tax Planning (Capital Gains Calculation)

**Steps:**
1. Open `mutual_fund_report.xlsx`
2. Go to **Transactions** sheet
3. Filter by:
   - Transaction Type = "Redemption" or "Switch-Out"
   - Date range for the financial year
4. For each redemption:
   - Find corresponding purchase transactions (FIFO method)
   - Calculate holding period (for LTCG vs STCG)
   - Calculate gains = (Redemption NAV - Purchase NAV) × Units

### 2. SIP Performance Analysis

**Steps:**
1. Go to **Transactions** sheet
2. Filter by:
   - Transaction Type = "Systematic Investment"
   - Specific scheme name
3. Analyze:
   - Total amount invested (sum of Amount column)
   - Average NAV (average of NAV column)
   - Current value (from MF Holdings sheet)
   - Returns = (Current Value - Total Invested) / Total Invested × 100

### 3. Portfolio Rebalancing

**Steps:**
1. Go to **MF Holdings** sheet
2. Calculate allocation percentages:
   - Each fund's market value / Total portfolio value × 100
3. Compare with target allocation
4. Identify funds to buy/sell for rebalancing

### 4. Verify Statement Accuracy

**Steps:**
1. Go to **Transactions** sheet
2. For any folio, verify:
   - Opening Balance (first transaction's Unit Balance)
   - All transactions in sequence
   - Closing Balance (last transaction's Unit Balance)
3. Cross-check with **MF Holdings** sheet

---

## 🔍 Validation & Quality Checks

### Validate Excel Structure
```bash
node validate_excel_columns.js
```
Checks that all columns are present and correctly named.

### Validate Data Accuracy
```bash
node validate_transaction_data.js
```
Verifies that Excel data matches the source JSON files.

---

## 📁 File Structure

```
project/
├── CAS_PDF_FILE.pdf                    # Your input PDF
├── output.txt                          # Extracted text (Step 1)
├── portfolio_summary.json              # Portfolio summary (Step 2)
├── fund_transactions.json              # Detailed transactions (Step 3)
├── mutual_fund_report.xlsx             # Final Excel report (Step 4)
│
├── readPDF.js                          # Step 1 script
├── extractPortfolio.js                 # Step 2 script
├── extractFundTransactions.js          # Step 3 script
├── generateExcelReport.js              # Step 4 script
│
├── validate_excel_columns.js           # Validation script
├── validate_transaction_data.js        # Validation script
│
└── .kiro/specs/                        # Specification documents
    ├── portfolio-summary-extraction/
    ├── fund-transaction-extraction/
    └── excel-report-generation/
```

---

## 🚀 Quick Start (All Steps)

Run all steps in sequence:

```bash
# Step 1: Extract PDF to text
node readPDF.js

# Step 2: Extract portfolio summary
node extractPortfolio.js

# Step 3: Extract detailed transactions
node extractFundTransactions.js

# Step 4: Generate Excel report
node generateExcelReport.js

# Optional: Validate the output
node validate_excel_columns.js
node validate_transaction_data.js
```

After running these commands, open `mutual_fund_report.xlsx` in Excel or Google Sheets!

---

## 💡 Tips & Best Practices

### 1. Regular Updates
- Run this workflow every time you receive a new CAS
- Keep historical Excel files for comparison
- Track portfolio changes over time

### 2. Data Backup
- Keep copies of JSON files for reference
- Archive old Excel reports by date
- Maintain a backup of your CAS PDFs

### 3. Excel Analysis
- Use Excel pivot tables on the Transactions sheet
- Create charts for visual analysis
- Use filters to focus on specific funds or time periods

### 4. Tax Planning
- Run this before tax filing season
- Export filtered data for CA/tax consultant
- Keep transaction records for 7+ years

### 5. Performance Tracking
- Compare opening vs closing balances
- Track XIRR (Extended Internal Rate of Return)
- Monitor fund-wise allocation changes

---

## ❓ Troubleshooting

### Issue: "File not found" error
**Solution:** Ensure you've run previous steps and files exist

### Issue: Missing transactions in Excel
**Solution:** Check `fund_transactions.json` - if data is there, regenerate Excel

### Issue: Incorrect values
**Solution:** Run validation scripts to identify mismatches

### Issue: PDF extraction incomplete
**Solution:** Check if PDF is password-protected or corrupted

---

## 📞 Support

For issues or questions:
1. Check the spec documents in `.kiro/specs/`
2. Review validation script outputs
3. Verify input file formats

---

**Last Updated:** November 23, 2025
**Version:** 2.0 (with NAV and Unit Balance columns)
