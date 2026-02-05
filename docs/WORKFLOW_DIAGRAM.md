# Mutual Fund Analysis Tool - Visual Workflow

## 📊 Complete Data Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         YOUR CAS PDF FILE                            │
│              (Consolidated Account Statement)                        │
│   Contains: All your mutual fund transactions & holdings            │
└────────────────────────────┬────────────────────────────────────────┘
                             │
                             ▼
                    ┌────────────────┐
                    │  STEP 1        │
                    │  readPDF.js    │
                    └────────┬───────┘
                             │
                             ▼
                    ┌────────────────┐
                    │  output.txt    │
                    │  (Plain Text)  │
                    └────┬───────┬───┘
                         │       │
         ┌───────────────┘       └───────────────┐
         ▼                                       ▼
┌────────────────┐                     ┌────────────────────┐
│  STEP 2        │                     │  STEP 3            │
│  extractPort   │                     │  extractFund       │
│  folio.js      │                     │  Transactions.js   │
└────────┬───────┘                     └──────────┬─────────┘
         │                                        │
         ▼                                        ▼
┌────────────────┐                     ┌────────────────────┐
│ portfolio_     │                     │ fund_              │
│ summary.json   │────────┐            │ transactions.json  │
│                │        │            │                    │
│ • Fund names   │        │            │ • All folios       │
│ • Cost values  │        │            │ • All transactions │
│ • Market values│        │            │ • Complete details │
└────────────────┘        │            └────────────────────┘
                          │                       │
                          └───────┬───────────────┘
                                  ▼
                         ┌────────────────┐
                         │  STEP 4        │
                         │  generateExcel │
                         │  Report.js     │
                         └────────┬───────┘
                                  │
                                  ▼
                    ┌──────────────────────┐
                    │ mutual_fund_report   │
                    │      .xlsx           │
                    │                      │
                    │  📊 3 Sheets:        │
                    │  1. Portfolio Summary│
                    │  2. Transactions     │
                    │  3. MF Holdings      │
                    └──────────────────────┘
```

---

## 🔄 Step-by-Step Breakdown

### STEP 1: PDF to Text Extraction
```
┌─────────────┐
│   CAS PDF   │  Your consolidated account statement
└──────┬──────┘
       │ node readPDF.js
       ▼
┌─────────────┐
│ output.txt  │  All text extracted from PDF
└─────────────┘  (99 pages → plain text)
```

**What happens:**
- Reads PDF page by page
- Extracts all text content
- Saves to a single text file

---

### STEP 2: Portfolio Summary Extraction
```
┌─────────────┐
│ output.txt  │
└──────┬──────┘
       │ node extractPortfolio.js
       ▼
┌──────────────────┐
│ portfolio_       │  High-level summary
│ summary.json     │
│                  │
│ {                │
│   "funds": [     │
│     {            │
│       "name": "HDFC MF",
│       "cost": 1084979.80,
│       "market": 1502317.23
│     },           │
│     ...          │
│   ]              │
│ }                │
└──────────────────┘
```

**What happens:**
- Finds "PORTFOLIO SUMMARY" section
- Extracts fund names and values
- Creates structured JSON

---

### STEP 3: Transaction Extraction
```
┌─────────────┐     ┌──────────────────┐
│ output.txt  │ +   │ portfolio_       │
└──────┬──────┘     │ summary.json     │
       │            └────────┬─────────┘
       │                     │
       └──────────┬──────────┘
                  │ node extractFundTransactions.js
                  ▼
       ┌────────────────────┐
       │ fund_transactions  │  Complete transaction history
       │ .json              │
       │                    │
       │ {                  │
       │   "funds": [       │
       │     {              │
       │       "fundName": "ABSL MF",
       │       "folios": [  │
       │         {          │
       │           "pan": "AAEPB2171R",
       │           "folioNumber": "1044948557",
       │           "transactions": [
       │             {      │
       │               "date": "18-Aug-2023",
       │               "type": "Purchase",
       │               "amount": 299985,
       │               "nav": 23.3062,
       │               "units": 12871.468,
       │               "unitBalance": 12871.468
       │             },     │
       │             ...    │
       │           ]        │
       │         }          │
       │       ]            │
       │     }              │
       │   ]                │
       │ }                  │
       └────────────────────┘
```

**What happens:**
- Parses each fund section
- Extracts folio details (PAN, ISIN, investor)
- Extracts all transactions with complete data
- Handles administrative entries

---

### STEP 4: Excel Report Generation
```
┌──────────────────┐     ┌────────────────────┐
│ portfolio_       │ +   │ fund_transactions  │
│ summary.json     │     │ .json              │
└────────┬─────────┘     └──────────┬─────────┘
         │                          │
         └──────────┬───────────────┘
                    │ node generateExcelReport.js
                    ▼
         ┌────────────────────┐
         │ mutual_fund_report │
         │      .xlsx         │
         └────────────────────┘
                    │
        ┌───────────┼───────────┐
        │           │           │
        ▼           ▼           ▼
   ┌────────┐  ┌────────┐  ┌────────┐
   │ Sheet1 │  │ Sheet2 │  │ Sheet3 │
   │Portfolio│  │Trans-  │  │  MF    │
   │Summary │  │actions │  │Holdings│
   └────────┘  └────────┘  └────────┘
```

**What happens:**
- Reads both JSON files
- Creates Excel workbook with 3 sheets
- Applies formatting (colors, numbers, headers)
- Saves as .xlsx file

---

## 📊 Excel Sheet Details

### Sheet 1: Portfolio Summary
```
┌──────────────────┬─────────────┬──────────────┐
│ Mutual Fund      │ Cost Value  │ Market Value │
├──────────────────┼─────────────┼──────────────┤
│ HDFC MF          │ 1,084,979.80│ 1,502,317.23 │
│ ICICI Prudential │   678,204.23│ 1,030,818.83 │
│ Tata MF          │ 1,012,112.07│ 1,592,798.52 │
│ ...              │         ... │          ... │
└──────────────────┴─────────────┴──────────────┘
```
**Use:** Quick portfolio overview, fund-wise performance

---

### Sheet 2: Transactions (★ Main Sheet)
```
┌──────┬────────┬──────┬──────┬──────┬────────┬──────┬──────┬────────┐
│Folio │ Scheme │ ISIN │ Date │ Type │ Amount │ NAV  │Units │Balance │
├──────┼────────┼──────┼──────┼──────┼────────┼──────┼──────┼────────┤
│104494│ABSL Arb│INF209│18-Aug│Purch │299,985 │23.306│12,871│12,871  │
│      │        │      │ 2023 │      │        │      │      │        │
├──────┼────────┼──────┼──────┼──────┼────────┼──────┼──────┼────────┤
│104494│ABSL Arb│INF209│18-Aug│Stamp │   15.00│  -   │  -   │   -    │
│      │        │      │ 2023 │ Duty │        │      │      │        │
├──────┼────────┼──────┼──────┼──────┼────────┼──────┼──────┼────────┤
│104494│ABSL Arb│INF209│27-Sep│Switch│-50,000 │23.467│-2,130│10,740  │
│      │        │      │ 2023 │ Out  │        │      │      │        │
└──────┴────────┴──────┴──────┴──────┴────────┴──────┴──────┴────────┘
```
**Use:** Tax calculations, SIP analysis, transaction verification

**Key Columns:**
- **Amount** = Money in/out (INR)
- **NAV** = Price per unit at transaction
- **Units** = Units bought/sold in THIS transaction
- **Balance** = Total units AFTER this transaction

---

### Sheet 3: MF Holdings
```
┌──────┬────────┬──────┬────────┬────────┬──────┬──────┬────────┬────────┬────┐
│Folio │ Scheme │ ISIN │Opening │Closing │ NAV  │ Cost │ Market │Advisor │PAN │
├──────┼────────┼──────┼────────┼────────┼──────┼──────┼────────┼────────┼────┤
│104494│ABSL Arb│INF209│  0.000 │10,740.8│26.640│250,33│286,139 │ARN-111 │AAEP│
│      │        │      │        │        │      │      │        │569     │B217│
└──────┴────────┴──────┴────────┴────────┴──────┴──────┴────────┴────────┴────┘
```
**Use:** Current holdings snapshot, gains/losses per folio

---

## 🎯 Usage Examples

### Example 1: Calculate Tax on Redemption
```
1. Open Transactions sheet
2. Find redemption row:
   Date: 27-Sep-2023
   Type: Switch-Out
   Amount: -50,000
   NAV: 23.4671
   Units: -2,130.664

3. Find original purchase:
   Date: 18-Aug-2023
   Type: Purchase
   NAV: 23.3062
   Units: 12,871.468

4. Calculate:
   Holding period: 40 days (STCG)
   Gain per unit: 23.4671 - 23.3062 = 0.1609
   Total gain: 0.1609 × 2,130.664 = ₹342.84
```

---

### Example 2: Track SIP Performance
```
1. Filter Transactions sheet:
   Type = "Systematic Investment"
   Scheme = "Axis Focused Fund"

2. Calculate:
   Total invested: Sum of Amount column
   Average NAV: Average of NAV column
   Units accumulated: Sum of Units column

3. Check current value:
   Go to MF Holdings sheet
   Find same folio
   Current value = Closing Balance × Current NAV

4. Returns:
   (Current Value - Total Invested) / Total Invested × 100
```

---

## 🔍 Data Validation Flow

```
┌────────────────────┐
│ mutual_fund_report │
│      .xlsx         │
└──────────┬─────────┘
           │
    ┌──────┴──────┐
    │             │
    ▼             ▼
┌─────────┐  ┌─────────┐
│validate │  │validate │
│_excel_  │  │_trans   │
│columns  │  │action_  │
│.js      │  │data.js  │
└────┬────┘  └────┬────┘
     │            │
     ▼            ▼
  ✓ Check     ✓ Verify
  structure   data
  (9 cols)    accuracy
```

---

## 💡 Quick Tips

### For Tax Filing
```
Transactions Sheet → Filter Redemptions → Match with Purchases → Calculate Gains
```

### For Portfolio Review
```
MF Holdings Sheet → Calculate Allocation % → Compare with Target
```

### For SIP Analysis
```
Transactions Sheet → Filter SIPs → Sum Invested → Check Current Value
```

### For Verification
```
Transactions Sheet → Check Unit Balance progression → Match with MF Holdings
```

---

**See `WORKFLOW_GUIDE.md` for detailed instructions**  
**See `QUICK_REFERENCE.md` for command cheat sheet**
