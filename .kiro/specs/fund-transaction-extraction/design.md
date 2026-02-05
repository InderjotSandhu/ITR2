# Design Document

## Overview

The fund transaction extraction feature will parse the output.txt file to extract detailed folio-level information and transaction history for each mutual fund. The system will identify fund sections, extract folio details (PAN, ISIN, investor name), and parse all transactions with their complete details. The output will be a structured JSON file organized by fund name, containing all folios and their transaction histories.

## Architecture

The system follows a multi-stage pipeline architecture:

1. **File Reader** - Reads the output.txt file
2. **Fund Section Locator** - Identifies individual fund sections in the document
3. **Folio Parser** - Extracts folio-level information (PAN, ISIN, investor, nominees)
4. **Transaction Parser** - Extracts individual transaction details
5. **Data Aggregator** - Groups folios by fund name
6. **Output Writer** - Saves the structured data to a JSON file

## Components and Interfaces

### 1. File Reader Module

**Purpose:** Read the content of output.txt file

**Interface:**
```javascript
function readOutputFile(filePath)
  Input: filePath (string)
  Output: fileContent (string) or throws error
```

### 2. Fund Section Locator Module

**Purpose:** Identify and extract individual fund sections from the document

**Interface:**
```javascript
function locateFundSections(fileContent, fundNames)
  Input: fileContent (string), fundNames (array of strings from portfolio summary)
  Output: Array<{
    fundName: string,
    startIndex: number,
    endIndex: number,
    sectionText: string
  }>
```

**Logic:**
- Use fund names from portfolio_summary.json as markers
- Each fund section starts with the fund name (e.g., "Aditya Birla Sun Life Mutual Fund")
- Section ends when the next fund name is encountered or end of file
- Handle cases where fund names appear multiple times

### 3. Folio Parser Module

**Purpose:** Extract folio-level information from a fund section

**Interface:**
```javascript
function parseFolios(fundSectionText)
  Input: fundSectionText (string)
  Output: Array<{
    pan: string,
    kycStatus: string,
    isinLine: string,
    schemeName: string,
    isin: string,
    folioNumber: string,
    investorName: string,
    nominees: Array<string>,
    registrar: string,
    openingUnitBalance: number,
    closingUnitBalance: number,
    totalCostValue: number,
    marketValue: number,
    navOnDate: number,
    transactions: Array<Transaction>
  }>
```

**Parsing Strategy:**
- Identify folio blocks by "PAN:" marker
- Extract PAN using pattern: `/PAN:\s*([A-Z0-9]+)/`
- Extract ISIN line (complete line containing "ISIN:")
- Extract scheme name and ISIN code from ISIN line
- Extract folio number using pattern: `/Folio No:\s*([\d\/\s]+)/`
- Extract investor name (line after folio number)
- Extract nominees (lines starting with "Nominee")
- Extract registrar from ISIN line
- Extract opening balance: `/Opening Unit Balance:\s*([\d,]+\.?\d*)/`
- Extract closing balance: `/Closing Unit Balance:\s*([\d,]+\.?\d*)/`
- Extract total cost value: `/Total Cost Value:\s*([\d,]+\.?\d*)/`
- Extract market value: `/Market Value on.*?INR\s*([\d,]+\.?\d*)/`
- Extract NAV: `/NAV on.*?INR\s*([\d,]+\.?\d*)/`

### 4. Transaction Parser Module

**Purpose:** Parse individual transactions from folio text

**Interface:**
```javascript
function parseTransactions(folioText)
  Input: folioText (string)
  Output: Array<{
    date: string,
    amount: number | null,
    nav: number | null,
    units: number | null,
    transactionType: string,
    unitBalance: number | null,
    description: string
  }>
```

**Parsing Strategy:**
- Identify transaction lines between "Opening Unit Balance" and "Closing Unit Balance"
- Transaction pattern: `/^(\d{2}-[A-Za-z]{3}-\d{4})\s+([\(\d,\.\)]+)?\s*([\d\.]+)?\s*([\(\d,\.\)]+)?\s*(.+?)\s*([\d,\.]+)?$/`
- Handle different transaction formats:
  - Full transactions: Date, Amount, NAV, Units, Type, Balance
  - Administrative entries: Date only with description in *** markers
  - Stamp duty/STT: Date, small amount, description
- Extract transaction type from description field
- Handle negative amounts (in parentheses) for redemptions
- **Capture ALL dated entries including administrative entries (lines with ***) as separate transaction records**
- **Create separate transaction records for each dated entry, even when multiple entries share the same date**
- Preserve chronological order

**Transaction Type Classification:**
- "Purchase" - direct purchase
- "Systematic Investment" - SIP transactions
- "Redemption" - selling units
- "Switch-In" - switching from another fund
- "Switch-Out" - switching to another fund
- "Dividend" - dividend transactions
- "Stamp Duty" - stamp duty charges (entries with "*** Stamp Duty ***")
- "STT Paid" - securities transaction tax (entries with "*** STT Paid ***")
- "Administrative" - all other administrative updates (Registration, Address Updates, Mandate Changes, etc.)
- **Note:** Administrative entries marked with *** should be captured as separate transaction records with transactionType set appropriately

### 5. Data Aggregator Module

**Purpose:** Group folios by fund name and structure the output

**Interface:**
```javascript
function aggregateByFund(fundSections, folioData)
  Input: fundSections (array), folioData (array)
  Output: {
    funds: Array<{
      fundName: string,
      folios: Array<FolioData>
    }>
  }
```

### 6. Output Writer Module

**Purpose:** Write structured data to JSON file

**Interface:**
```javascript
function writeFundTransactionsJSON(data, outputPath)
  Input: data (object), outputPath (string)
  Output: success (boolean) or throws error
```

**Output Format:**
```json
{
  "extractionDate": "2025-11-23T10:35:37.000Z",
  "totalFunds": 19,
  "totalFolios": 45,
  "funds": [
    {
      "fundName": "Aditya Birla Sun Life Mutual Fund",
      "folios": [
        {
          "pan": "AAEPB2171R",
          "kycStatus": "OK",
          "isinLine": "B205RG-Aditya Birla Sun Life Arbitrage Fund - Growth-Regular Plan (Non-Demat) - ISIN: INF209K01264(Advisor: ARN-111569) Registrar : CAMS",
          "schemeName": "Aditya Birla Sun Life Arbitrage Fund - Growth-Regular Plan",
          "isin": "INF209K01264",
          "folioNumber": "1044948557",
          "investorName": "Suman Bhasin",
          "nominees": ["NARENDER ROHILLA"],
          "registrar": "CAMS",
          "advisor": "ARN-111569",
          "openingUnitBalance": 0.000,
          "closingUnitBalance": 10740.804,
          "totalCostValue": 250339.84,
          "marketValue": 286139.31,
          "navOnDate": 26.6404,
          "transactions": [
            {
              "date": "18-Aug-2023",
              "amount": 299985.00,
              "nav": 23.3062,
              "units": 12871.468,
              "transactionType": "Purchase",
              "unitBalance": 12871.468,
              "description": "Purchase"
            },
            {
              "date": "18-Aug-2023",
              "amount": 15.00,
              "nav": null,
              "units": null,
              "transactionType": "Stamp Duty",
              "unitBalance": null,
              "description": "*** Stamp Duty ***"
            },
            {
              "date": "19-Aug-2023",
              "amount": null,
              "nav": null,
              "units": null,
              "transactionType": "Administrative",
              "unitBalance": null,
              "description": "***Registration of Nominee***"
            },
            {
              "date": "27-Sep-2023",
              "amount": -50000.00,
              "nav": 23.4671,
              "units": -2130.664,
              "transactionType": "Switch-Out",
              "unitBalance": 10740.804,
              "description": "*Switch-Out - To ABSL Small Cap Fund Growth , less STT"
            },
            {
              "date": "27-Sep-2023",
              "amount": 0.50,
              "nav": null,
              "units": null,
              "transactionType": "STT Paid",
              "unitBalance": null,
              "description": "*** STT Paid ***"
            }
          ]
        }
      ]
    }
  ]
}
```

### 7. Main Orchestrator

**Purpose:** Coordinate the extraction workflow

**Interface:**
```javascript
function extractFundTransactions(inputPath, portfolioSummaryPath, outputPath)
  Input: inputPath (string), portfolioSummaryPath (string), outputPath (string)
  Output: result object with status and metadata
```

## Data Models

### FolioData
```javascript
{
  pan: string,
  kycStatus: string,
  isinLine: string,
  schemeName: string,
  isin: string,
  folioNumber: string,
  investorName: string,
  nominees: string[],
  registrar: string,
  advisor: string | null,
  openingUnitBalance: number,
  closingUnitBalance: number,
  totalCostValue: number,
  marketValue: number,
  navOnDate: number,
  transactions: Transaction[]
}
```

### Transaction
```javascript
{
  date: string,              // Format: DD-MMM-YYYY (e.g., "18-Aug-2023")
  amount: number | null,     // Transaction amount in INR (monetary value), negative for redemptions
  nav: number | null,        // NAV (price per unit) at which transaction was executed
  units: number | null,      // Number of units transacted in this specific transaction, negative for redemptions
  transactionType: string,   // Purchase, Redemption, Switch-In, Switch-Out, Systematic Investment, etc.
  unitBalance: number | null, // Closing unit balance after this transaction (cumulative units held)
  description: string        // Full transaction description
}
```

### FundTransactionData
```javascript
{
  extractionDate: string,
  totalFunds: number,
  totalFolios: number,
  funds: Array<{
    fundName: string,
    folios: FolioData[]
  }>
}
```

## Error Handling

1. **File Not Found**
   - Check if output.txt and portfolio_summary.json exist
   - Display clear error message with file paths
   - Exit with error code 1

2. **Fund Section Not Found**
   - Log warning if a fund from portfolio summary is not found in detail
   - Continue processing other funds
   - Include warning count in final output

3. **Parse Errors**
   - If regex pattern fails to match expected format
   - Log warning for skipped lines with line number
   - Continue processing remaining lines
   - Include parse error count in final output

4. **Incomplete Folio Data**
   - Handle missing optional fields (nominees, market value, etc.)
   - Set null for missing numeric values
   - Set empty array for missing nominees
   - Continue processing

5. **Transaction Parse Errors**
   - Skip transactions that cannot be parsed
   - Log warning with folio number and line content
   - Continue processing remaining transactions
   - Include skipped transaction count in output

6. **Write Errors**
   - Catch file system errors during JSON write
   - Display error message with details
   - Exit with error code 1

## Testing Strategy

### Unit Tests
- Test regex patterns for PAN, ISIN, folio number extraction
- Test transaction parsing with various formats
- Test numeric parsing with commas and parentheses
- Test fund section boundary detection
- Test handling of missing optional fields

### Integration Tests
- Test complete extraction with sample output.txt file
- Verify JSON output structure and data accuracy
- Test with multiple folios per fund
- Test with different transaction types
- Test error handling with malformed data

### Manual Testing
- Run extraction on actual output.txt file
- Verify all funds and folios are extracted
- Compare sample transactions with original text
- Verify numeric values match source data
- Check handling of edge cases (zero balances, administrative entries)
