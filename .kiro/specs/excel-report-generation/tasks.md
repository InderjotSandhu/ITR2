# Implementation Plan

- [x] 1. Set up project and install dependencies




  - [x] 1.1 Install ExcelJS library


    - Run `npm install exceljs`
    - Verify installation in package.json
    - _Requirements: 1.1_

  - [x] 1.2 Create generateExcelReport.js file


    - Create new file in project root
    - Set up basic Node.js structure with required imports
    - Add configuration constants for input/output file paths
    - _Requirements: 1.3_
-

- [x] 2. Implement JSON file reading functionality




  - [x] 2.1 Create readJSONFiles function


    - Check if portfolio_summary.json exists
    - Check if fund_transactions.json exists
    - Read and parse both JSON files
    - Return object with both datasets
    - Add error handling for missing or invalid files
    - _Requirements: 1.1, 1.5_
-

- [x] 3. Implement Portfolio Summary sheet generation





  - [x] 3.1 Create generatePortfolioSummarySheet function


    - Add sheet named "Portfolio Summary" to workbook
    - Add column headers: "Mutual Fund", "Cost Value (INR)", "Market Value (INR)"
    - Iterate through portfolio summary data and add rows
    - _Requirements: 2.1, 2.2, 2.3_

  - [x] 3.2 Apply formatting to Portfolio Summary sheet


    - Format header row with bold text and background color
    - Format numeric columns with thousand separators and 2 decimal places
    - Apply auto-width to columns
    - Freeze header row
    - _Requirements: 2.4, 2.5, 5.1, 5.2, 5.4_

- [x] 4. Implement Transactions sheet generation




  - [ ] 4.1 Update generateTransactionsSheet function to include NAV and Unit Balance columns


    - Update column headers to: "Folio Number", "Scheme Name", "ISIN", "Date of Transaction", "Transaction Type", "Amount of Transaction", "NAV (Price per Unit)", "Units Transacted", "Unit Balance"
    - Add NAV column (Column G) with transaction.nav value
    - Rename Units column to "Units Transacted" (Column H) with transaction.units value
    - Add Unit Balance column (Column I) with transaction.unitBalance value
    - Handle null values for amount, nav, units, and unitBalance
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.7_

  - [ ] 4.2 Update formatting for Transactions sheet with new columns


    - Format header row with bold text and background color
    - Format date column in DD-MMM-YYYY format
    - Format Amount column with thousand separators and 2 decimals
    - Format NAV column with thousand separators and 4 decimals
    - Format Units Transacted column with thousand separators and 4 decimals
    - Format Unit Balance column with thousand separators and 4 decimals
    - Apply auto-width to all columns including new ones
    - Freeze header row
    - _Requirements: 3.5, 3.6, 5.1, 5.2, 5.4_
-

- [x] 5. Implement MF Holdings sheet generation




  - [x] 5.1 Create generateMFHoldingsSheet function

    - Add sheet named "MF Holdings" to workbook
    - Add column headers: "Folio Number", "Scheme Name", "ISIN", "Opening Unit Balance", "Closing Unit Balance", "NAV", "Total Cost Value", "Market Value", "Advisor", "PAN"
    - Iterate through all funds and folios
    - Create one row per folio with all folio-level details
    - Handle null values for advisor
    - _Requirements: 4.1, 4.2, 4.3, 4.5_


  - [x] 5.2 Apply formatting to MF Holdings sheet






    - Format header row with bold text and background color
    - Format numeric columns with thousand separators and appropriate decimals
    - Apply auto-width to columns
    - Freeze header row
    - _Requirements: 4.4, 5.1, 5.2, 5.4_
-

- [x] 6. Implement sheet formatting utilities




  - [x] 6.1 Create formatHeaderRow function


    - Apply bold font to header row
    - Apply background color (#4472C4)
    - Apply white text color
    - Center align text
    - _Requirements: 2.5, 5.1_

  - [x] 6.2 Create applyColumnWidths function


    - Calculate optimal column width based on content
    - Apply minimum and maximum width constraints
    - Set column widths for all columns
    - _Requirements: 5.1_

  - [x] 6.3 Create applyAlternatingRowColors function


    - Apply light gray background (#F2F2F2) to even rows
    - Skip header row
    - _Requirements: 5.3_
-

- [x] 7. Implement main orchestrator




  - [x] 7.1 Create generateExcelReport function


    - Call readJSONFiles to load data
    - Create new ExcelJS workbook
    - Call generatePortfolioSummarySheet
    - Call generateTransactionsSheet
    - Call generateMFHoldingsSheet
    - Save workbook to mutual_fund_report.xlsx
    - Display success message with file path
    - Add try-catch wrapper for error handling
    - _Requirements: 1.2, 1.3, 1.4, 1.5_
-


- [ ] 8. Test and validate the updated Excel report with new transaction columns




  - [ ] 8.1 Execute and validate the updated script


    - Run the script: `node generateExcelReport.js`
    - Verify mutual_fund_report.xlsx is created
    - Open file in Excel/LibreOffice and verify all 3 sheets exist
    - Verify Transactions sheet now has 9 columns (including NAV, Units Transacted, Unit Balance)
    - Verify NAV values are displayed correctly with 4 decimal places
    - Verify Units Transacted values match the transaction.units field
    - Verify Unit Balance values match the transaction.unitBalance field
    - Verify null values are handled correctly (empty cells)
    - Verify formatting is applied correctly to all new columns
    - Spot check a few transactions against fund_transactions.json to ensure accuracy
    - _Requirements: 3.1, 3.2, 3.3, 3.5, 3.6, 3.7_
