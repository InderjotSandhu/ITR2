# Design Document

## Overview

The Excel report generation feature will read the portfolio_summary.json and fund_transactions.json files and create a multi-sheet Excel workbook. The system will use the ExcelJS library to create formatted Excel files with three sheets: Portfolio Summary, Transactions, and MF Holdings. Each sheet will have properly formatted headers, data, and styling for easy analysis.

## Architecture

The system follows a pipeline architecture:

1. **JSON Reader** - Reads portfolio_summary.json and fund_transactions.json
2. **Data Transformer** - Transforms JSON data into row format for Excel
3. **Excel Generator** - Creates Excel workbook with multiple sheets
4. **Sheet Formatter** - Applies formatting, styling, and column widths
5. **File Writer** - Saves the Excel file to disk

## Components and Interfaces

### 1. JSON Reader Module

**Purpose:** Read and validate JSON source files

**Interface:**
```javascript
function readJSONFiles()
  Input: none (uses predefined file paths)
  Output: {
    portfolioSummary: Object,
    fundTransactions: Object
  }
  Throws: Error if files don't exist or contain invalid JSON
```

### 2. Portfolio Summary Sheet Generator

**Purpose:** Create the Portfolio Summary sheet

**Interface:**
```javascript
function generatePortfolioSummarySheet(worksheet, portfolioData)
  Input: worksheet (ExcelJS Worksheet), portfolioData (Object)
  Output: void (modifies worksheet in place)
```

**Sheet Structure:**
- Column A: Mutual Fund (text, left-aligned)
- Column B: Cost Value (INR) (number, right-aligned, formatted with commas and 2 decimals)
- Column C: Market Value (INR) (number, right-aligned, formatted with commas and 2 decimals)

**Data Source:** portfolio_summary.json → portfolioSummary array

### 3. Transactions Sheet Generator

**Purpose:** Create the Transactions sheet with all transaction details

**Interface:**
```javascript
function generateTransactionsSheet(worksheet, fundTransactionsData)
  Input: worksheet (ExcelJS Worksheet), fundTransactionsData (Object)
  Output: void (modifies worksheet in place)
```

**Sheet Structure:**
- Column A: Folio Number (text, left-aligned)
- Column B: Scheme Name (text, left-aligned)
- Column C: ISIN (text, left-aligned)
- Column D: Date of Transaction (date, DD-MMM-YYYY format)
- Column E: Transaction Type (text, left-aligned)
- Column F: Amount of Transaction (number, right-aligned, formatted with commas and 2 decimals)
- Column G: NAV (Price per Unit) (number, right-aligned, formatted with commas and 4 decimals)
- Column H: Units Transacted (number, right-aligned, formatted with commas and 4 decimals)
- Column I: Unit Balance (number, right-aligned, formatted with commas and 4 decimals)

**Data Source:** fund_transactions.json → funds → folios → transactions (flattened)

**Logic:**
- Iterate through all funds
- For each fund, iterate through all folios
- For each folio, iterate through all transactions
- Create one row per transaction
- Include folio number, scheme name, and ISIN from folio data
- Include transaction details from transaction object

### 4. MF Holdings Sheet Generator

**Purpose:** Create the MF Holdings sheet with folio-level data

**Interface:**
```javascript
function generateMFHoldingsSheet(worksheet, fundTransactionsData)
  Input: worksheet (ExcelJS Worksheet), fundTransactionsData (Object)
  Output: void (modifies worksheet in place)
```

**Sheet Structure:**
- Column A: Folio Number (text, left-aligned)
- Column B: Scheme Name (text, left-aligned)
- Column C: ISIN (text, left-aligned)
- Column D: Opening Unit Balance (number, right-aligned, formatted with commas and 3 decimals)
- Column E: Closing Unit Balance (number, right-aligned, formatted with commas and 3 decimals)
- Column F: NAV (number, right-aligned, formatted with commas and 4 decimals)
- Column G: Total Cost Value (number, right-aligned, formatted with commas and 2 decimals)
- Column H: Market Value (number, right-aligned, formatted with commas and 2 decimals)
- Column I: Advisor (text, left-aligned)
- Column J: PAN (text, left-aligned)

**Data Source:** fund_transactions.json → funds → folios (flattened)

**Logic:**
- Iterate through all funds
- For each fund, iterate through all folios
- Create one row per folio
- Extract folio-level information

### 5. Sheet Formatter Module

**Purpose:** Apply consistent formatting across all sheets

**Interface:**
```javascript
function formatSheet(worksheet, options)
  Input: worksheet (ExcelJS Worksheet), options (Object)
  Output: void (modifies worksheet in place)
```

**Formatting Applied:**
- Header row: Bold text, background color (#4472C4), white text color, centered
- Freeze first row for scrolling
- Auto-width columns based on content (with min/max constraints)
- Alternating row colors (#F2F2F2 for even rows)
- Number formatting with thousand separators
- Border styling for all cells

### 6. Main Orchestrator

**Purpose:** Coordinate the Excel generation workflow

**Interface:**
```javascript
function generateExcelReport()
  Input: none
  Output: success message with file path
```

**Workflow:**
1. Read JSON files
2. Create new Excel workbook
3. Add Portfolio Summary sheet and populate
4. Add Transactions sheet and populate
5. Add MF Holdings sheet and populate
6. Apply formatting to all sheets
7. Save workbook to file
8. Display success message

## Data Models

### PortfolioSummaryRow
```javascript
{
  fundName: string,
  costValue: number,
  marketValue: number
}
```

### TransactionRow
```javascript
{
  folioNumber: string,
  schemeName: string,
  isin: string,
  date: string,
  transactionType: string,
  amount: number | null,        // Transaction amount in INR
  nav: number | null,            // Price per unit at which transaction was executed
  units: number | null,          // Units transacted in this specific transaction
  unitBalance: number | null     // Closing balance after this transaction
}
```

### MFHoldingRow
```javascript
{
  folioNumber: string,
  schemeName: string,
  isin: string,
  openingUnitBalance: number,
  closingUnitBalance: number,
  nav: number,
  totalCostValue: number,
  marketValue: number,
  advisor: string | null,
  pan: string
}
```

## Technology Stack

**Library:** ExcelJS (https://github.com/exceljs/exceljs)
- Mature, well-maintained library for Excel file generation
- Supports formatting, styling, and multiple sheets
- Works in Node.js environment
- No external dependencies on Excel installation

**Installation:**
```bash
npm install exceljs
```

## Error Handling

1. **File Not Found**
   - Check if portfolio_summary.json and fund_transactions.json exist
   - Display clear error message with expected file paths
   - Exit with error code 1

2. **Invalid JSON**
   - Catch JSON parse errors
   - Display error message with file name and error details
   - Exit with error code 1

3. **Missing Data Fields**
   - Handle null/undefined values gracefully
   - Display empty cells for missing data
   - Log warnings for unexpected data structure

4. **Write Errors**
   - Catch file system errors during Excel write
   - Display error message with details
   - Exit with error code 1

## Testing Strategy

### Unit Tests
- Test JSON file reading with valid and invalid files
- Test data transformation for each sheet type
- Test formatting functions
- Test handling of null/undefined values

### Integration Tests
- Test complete Excel generation with sample data
- Verify all three sheets are created
- Verify data accuracy in each sheet
- Verify formatting is applied correctly

### Manual Testing
- Generate Excel file with actual data
- Open in Microsoft Excel / LibreOffice Calc
- Verify all sheets are present and readable
- Verify formatting and styling
- Verify data accuracy by spot-checking values

## Output Example

**File:** mutual_fund_report.xlsx

**Sheet 1: Portfolio Summary**
```
| Mutual Fund                      | Cost Value (INR) | Market Value (INR) |
|----------------------------------|------------------|--------------------|
| HDFC Mutual Fund                 | 1,084,979.80     | 1,502,317.23       |
| ICICI Prudential Mutual Fund     | 678,204.23       | 1,030,818.83       |
| ...                              | ...              | ...                |
```

**Sheet 2: Transactions**
```
| Folio Number | Scheme Name                    | ISIN         | Date of Transaction | Transaction Type | Amount of Transaction | NAV (Price per Unit) | Units Transacted | Unit Balance |
|--------------|--------------------------------|--------------|---------------------|------------------|-----------------------|----------------------|------------------|--------------|
| 1044948557   | Aditya Birla Sun Life Arb...   | INF209K01264 | 18-Aug-2023         | Purchase         | 299,985.00            | 23.3062              | 12,871.468       | 12,871.468   |
| 1044948557   | Aditya Birla Sun Life Arb...   | INF209K01264 | 18-Aug-2023         | Stamp Duty       | 15.00                 |                      |                  |              |
| ...          | ...                            | ...          | ...                 | ...              | ...                   | ...                  | ...              | ...          |
```

**Sheet 3: MF Holdings**
```
| Folio Number | Scheme Name                    | ISIN         | Opening Unit Balance | Closing Unit Balance | NAV     | Total Cost Value | Market Value | Advisor     | PAN        |
|--------------|--------------------------------|--------------|----------------------|----------------------|---------|------------------|--------------|-------------|------------|
| 1044948557   | Aditya Birla Sun Life Arb...   | INF209K01264 | 0.000                | 10,740.804           | 26.6404 | 250,339.84       | 286,139.31   | ARN-111569  | AAEPB2171R |
| ...          | ...                            | ...          | ...                  | ...                  | ...     | ...              | ...          | ...         | ...        |
```
