# Implementation Plan

- [x] 1. Create the fund transaction extraction script file





  - Create a new file `extractFundTransactions.js` in the project root
  - Set up basic Node.js structure with required imports (fs, path)
  - Add configuration constants for input/output file paths
  - _Requirements: 1.1, 5.2_
-

- [x] 2. Implement file reading functionality



  - [x] 2.1 Create readOutputFile function



  - [x] 2.1 Create readOutputFile function



    - Implement file existence check using fs.existsSync
    - Read file content using fs.readFileSync with utf8 encoding
    - Add error handling for file not found scenario
    - _Requirements: 1.1_
-

  - [x] 2.2 Create readPortfolioSummary function





    - Read portfolio_summary.json file
    - Parse JSON to extract fund names array
    - Add error handling for missing or invalid JSON
    - _Requirements: 4.2_

- [x] 3. Implement fund section locator functionality






  - [x] 3.1 Create locateFundSections function





    - Search for each fund name from portfolio summary in the file content
    - Identify section boundaries (start at fund name, end at next fund name or EOF)
    - Return array of fund sections with fundName, startIndex, endIndex, sectionText
    - Handle cases where fund names may appear in transaction descriptions
    - _Requirements: 4.1, 4.2_

- [x] 4. Implement folio parser functionality




-

  - [x] 4.1 Create parseFolios function





    - Split fund section into individual folio blocks using PAN markers
    - For each folio block, extract all folio-level information
    - Return array of folio objects
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

  - [x] 4.2 Implement PAN and KYC extraction





    - Use regex pattern to extract PAN: `/PAN:\s*([A-Z0-9]+)/`
    - Extract KYC status from the same line
    - _Requirements: 1.2_
-

  - [x] 4.3 Implement ISIN line extraction




    - Identify line containing "ISIN:" keyword
    - Extract complete ISIN line
    - Parse scheme name from ISIN line
    - Extract ISIN code using pattern: `/ISIN:\s*([A-Z0-9]+)/`
    - Extract registrar information
    - _Requirements: 1.3_
  - [x] 4.4 Implement folio number and investor details extraction



  - [x] 4.4 Implement folio number and investor details extraction


    - Extract folio number using pattern: `/Folio No:\s*([\d\/\s]+)/`
    - Extract investor name (line immediately after folio number)
    - Extract nominee information from lines starting with "Nominee"
    - _Requirements: 1.1, 1.4, 1.5_
-

  - [x] 4.5 Implement balance and value extraction





    - Extract opening unit balance using pattern: `/Opening Unit Balance:\s*([\d,]+\.?\d*)/`
    - Extract closing unit balance using pattern: `/Closing Unit Balance:\s*([\d,]+\.?\d*)/`
    - Extract total cost value using pattern: `/Total Cost Value:\s*([\d,]+\.?\d*)/`
    - Extract market value using pattern: `/Market Value on.*?INR\s*([\d,]+\.?\d*)/`
    - Extract NAV on date using pattern: `/NAV on.*?INR\s*([\d,]+\.?\d*)/`
    - Handle missing values by setting to null
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

- [x] 5. Implement transaction parser functionality




-

  - [x] 5.1 Create parseTransactions function






    - Identify transaction section between "Opening Unit Balance" and "Closing Unit Balance" or "NAV on" line
    - Split into individual lines
    - Parse each line to extract transaction details
    - Return array of transaction objects
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

  - [x] 5.2 Implement transaction line parsing






    - Define regex pattern for transaction lines with date, amount, NAV, units, description, balance
    - Handle different transaction formats (full data vs partial data)
    - Extract date in DD-MMM-YYYY format
    - Extract amount (handle parentheses for negative values)
    - Extract NAV value
    - Extract units (handle parentheses for negative values)
    - Extract transaction description
    - Extract unit balance
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_
-

  - [x] 5.3 Implement transaction type classification





    - Analyze transaction description to determine type
    - Classify as: Purchase, Systematic Investment, Redemption, Switch-In, Switch-Out, Dividend, Stamp Duty, STT Paid, Administrative
    - Handle administrative entries (lines with *** markers)
    - _Requirements: 3.2, 3.7_
-

  - [x] 5.4 Handle special transaction cases









    - Skip or flag administrative entries that don't affect units
    - Handle multi-line transaction descriptions
    - Handle transactions with missing NAV or units
    - Parse numeric values with commas
    - _Requirements: 6.1, 6.2, 6.3, 6.5_
-

- [x] 10. Update transaction parser to capture ALL dated entries including administrative ones






  - [ ] 10.1 Modify parseTransactions to capture administrative entries
    - Remove the logic that skips administrative entries (lines with ***)
    - Capture administrative entries as separate transaction records
    - Set transactionType appropriately (Stamp Duty, STT Paid, Administrative)
    - Set null values for fields like NAV, units, unitBalance when not applicable
    - Ensure multiple entries on the same date create separate transaction records


    - _Requirements: 3.7, 3.8, 6.4, 6.6_

  - [ ] 10.2 Update transaction type classification for administrative entries
    - Classify "*** Stamp Duty ***" as "Stamp Duty"
    - Classify "*** STT Paid ***" as "STT Paid"


    - Classify all other *** entries as "Administrative"
    - Preserve the full description including *** markers
    - _Requirements: 3.2, 6.1, 6.4_

  - [ ] 10.3 Test with sample data
    - Verify that dates with multiple entries (e.g., 18-Aug-2023) now have multiple transaction records
    - Verify administrative entries are captured with correct transaction types
    - Verify null values are set appropriately for administrative entries
    - Run the script and validate the output
    - _Requirements: 3.7, 3.8, 6.6_

- [x] 6. Implement data aggregator functionality


-

  - [x] 6.1 Create aggregateByFund function





    - Group all folios by their parent fund name
    - Maintain hierarchical structure: Fund → Folios → Transactions
    - Preserve chronological order of transactions
    - Calculate total folio count across all funds
    - _Requirements: 4.1, 4.3, 4.4_
- [x] 7. Implement output writer functionality



- [ ] 7. Implement output writer functionality

  - [x] 7.1 Create writeFundTransactionsJSON function







    - Construct output object with extractionDate, totalFunds, totalFolios, and funds array
    - Convert object to JSON string with formatting (2-space indent)
    - Write JSON to output file using fs.writeFileSync
    - Add error handling for write failures
    - _Requirements: 5.1, 5.2, 5.4_

- [x] 8. Complete main orchestrator implementation



-

  - [x] 8.1 Implement extractFundTransactions function






    - Call readOutputFile with input path
    - Call readPortfolioSummary to get fund names
    - Call locateFundSections with file content and fund names
    - For each fund section, call parseFolios
    - For each folio, call parseTransactions
    - Call aggregateByFund to structure the data
    - Call writeFundTransactionsJSON with aggregated data and output path
    - Add try-catch wrapper for error handling
    - Display success message with fund count, folio count, and output file path
    - Display warnings for any parse errors or skipped data
    - _Requirements: 5.5, 6.4_
-

- [x] 9. Verify the complete extraction workflow






  - [x] 9.1 Execute and validate the script





    - Run the script: `node extractFundTransactions.js`
    - Verify the fund_transactions.json file is created
    - Validate JSON structure matches design specification
    - Confirm all funds from portfolio summary are processed
    - Verify sample folios are extracted correctly with all details
    - Verify sample transactions are accurate
    - Check handling of edge cases (zero balances, administrative entries)
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 3.1, 3.2, 3.3, 4.1, 5.1, 5.5_

- [x] 11. Extract advisor code from ISIN line





  - [x] 11.1 Add advisor extraction to extractISINInfo function


    - Extract advisor code from ISIN line using pattern: `/Advisor:\s*([A-Z]+-[\d]+)/`
    - Return advisor code as part of the ISIN info object
    - Handle cases where advisor information is not present
    - _Requirements: 1.3_

  - [x] 11.2 Add advisor field to folio data model


    - Add advisor field to the folio object returned by parseFolios
    - Set to null if advisor information is not found
    - _Requirements: 1.3_

  - [x] 11.3 Test advisor extraction


    - Run the script and verify advisor field is present in JSON output
    - Verify advisor codes are correctly extracted (e.g., "ARN-111569")
    - Verify null is set when advisor is not present
    - _Requirements: 1.3_
