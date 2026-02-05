# Quick Reference Card

## 🚀 4-Step Process

```
PDF → Text → JSON → Excel
```

### Step 1: Extract PDF
```bash
node readPDF.js
```
**Input:** CAS PDF file  
**Output:** `output.txt`

---

### Step 2: Extract Portfolio Summary
```bash
node extractPortfolio.js
```
**Input:** `output.txt`  
**Output:** `portfolio_summary.json`

---

### Step 3: Extract Transactions
```bash
node extractFundTransactions.js
```
**Input:** `output.txt`, `portfolio_summary.json`  
**Output:** `fund_transactions.json`

---

### Step 4: Generate Excel
```bash
node generateExcelReport.js
```
**Input:** `portfolio_summary.json`, `fund_transactions.json`  
**Output:** `mutual_fund_report.xlsx` ✨

---

## 📊 Excel Sheets

### 1. Portfolio Summary
Overview by fund house (cost vs market value)

### 2. Transactions (9 columns)
| Column | Description |
|--------|-------------|
| Folio Number | Account ID |
| Scheme Name | Fund name |
| ISIN | Security ID |
| Date | Transaction date |
| Type | Purchase/Redemption/SIP/etc |
| Amount | Money invested/redeemed (INR) |
| **NAV** | **Price per unit** |
| **Units Transacted** | **Units bought/sold** |
| **Unit Balance** | **Total units after transaction** |

### 3. MF Holdings
Current holdings by folio (opening/closing balance, NAV, values)

---

## 🎯 Common Tasks

### Tax Calculation
1. Open Transactions sheet
2. Filter: Type = "Redemption", Date = FY range
3. Match with purchase transactions (FIFO)
4. Calculate: (Sell NAV - Buy NAV) × Units

### SIP Analysis
1. Filter: Type = "Systematic Investment"
2. Sum Amount column = Total invested
3. Check current value in MF Holdings
4. Returns = (Current - Invested) / Invested × 100

### Portfolio Allocation
1. Open MF Holdings sheet
2. Calculate: Each fund's Market Value / Total × 100
3. Compare with target allocation

---

## ✅ Validation

```bash
# Check Excel structure
node validate_excel_columns.js

# Verify data accuracy
node validate_transaction_data.js
```

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `output.txt` | Extracted PDF text |
| `portfolio_summary.json` | Fund-wise summary |
| `fund_transactions.json` | All transaction details |
| `mutual_fund_report.xlsx` | **Final Excel report** |

---

## 💡 Pro Tips

✓ Run workflow after each new CAS  
✓ Archive Excel files by date  
✓ Use Excel filters for analysis  
✓ Keep JSON files as backup  
✓ Validate before tax filing  

---

## 🔄 Update Workflow

When you get a new CAS:
1. Replace PDF file
2. Run all 4 steps
3. Compare with previous Excel
4. Archive old reports

---

**Need detailed help?** See `WORKFLOW_GUIDE.md`
