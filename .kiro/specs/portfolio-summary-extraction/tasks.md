# Implementation Plan

- [x] 1. Create the portfolio extraction script file
  - Create a new file `extractPortfolio.js` in the project root
  - Set up basic Node.js structure with required imports (fs, path)
  - Add configuration constants for input/output file paths
  - _Requirements: 1.1, 1.4_

- [x] 2. Implement file reading functionality
  - [x] 2.1 Create readOutputFile function
    - Implement file existence check using fs.existsSync
    - Read file content using fs.readFileSync with utf8 encoding
    - Add error handling for file not found scenario
    - _Requirements: 1.1, 1.4_

- [x] 3. Implement section locator functionality
  - [x] 3.1 Create locatePortfolioSection function
    - Search for "PORTFOLIO SUMMARY" text in file content
    - Identify the start of data rows (after header row)
    - Identify the end marker (Total row)
    - Return section boundaries and extracted text
    - _Requirements: 1.1, 1.2, 1.3, 1.5_

- [x] 4. Implement data parser functionality
  - [x] 4.1 Create parsePortfolioEntries function
    - Define regex pattern to match fund entries: `/^(.+?)\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})$/`
    - Split section text into individual lines
    - Loop through lines and apply regex matching
    - Extract fund name and trim whitespace
    - Extract cost value and market value, remove commas, parse as float
    - Store parsed entries in array
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_
  
  - [x] 4.2 Extract total values
    - Identify the "Total" row in the section
    - Parse total cost value and total market value
    - Add total object to return data
    - _Requirements: 3.2_

- [x] 5. Implement output writer functionality




  - [x] 5.1 Create writePortfolioJSON function

    - Construct output object with extractionDate, portfolioSummary, total, and fundCount
    - Convert object to JSON string with formatting (2-space indent)
    - Write JSON to output file using fs.writeFileSync
    - Add error handling for write failures
    - _Requirements: 3.1, 3.3, 3.4, 3.5_

- [x] 6. Complete main orchestrator implementation




  - [x] 6.1 Implement extractPortfolioSummary function





    - Call readOutputFile with input path
    - Call locatePortfolioSection with file content
    - Call parsePortfolioEntries with section text
    - Call writePortfolioJSON with parsed data and output path
    - Add try-catch wrapper for error handling
    - Display success message with fund count and output file path
    - _Requirements: 3.5_

- [x] 7. Verify the complete extraction workflow




-

  - [x] 7.1 Execute and validate the script






    - Run the script: `node extractPortfolio.js`
    - Verify the portfolio_summary.json file is created
    - Validate JSON structure matches design specification
    - Confirm all fund entries are extracted correctly
    - Verify total values are accurate
    - _Requirements: 1.1, 2.1, 2.2, 2.3, 3.1, 3.2, 3.5_
