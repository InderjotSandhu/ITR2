# Requirements Document

## Introduction

This feature generates a comprehensive Excel report from the extracted mutual fund data. The system will read the portfolio_summary.json and fund_transactions.json files and create a multi-sheet Excel workbook containing portfolio summary, detailed transactions, and mutual fund holdings information.

## Glossary

- **Excel_Report_Generator**: The system component that creates Excel reports from JSON data
- **Portfolio_Summary_Sheet**: Excel sheet containing high-level portfolio information by fund
- **Transactions_Sheet**: Excel sheet containing detailed transaction history for all folios
- **MF_Holdings_Sheet**: Excel sheet containing folio-level holdings information
- **Workbook**: An Excel file containing multiple sheets
- **JSON_Source_Files**: The portfolio_summary.json and fund_transactions.json files

## Requirements

### Requirement 1

**User Story:** As a user, I want to generate an Excel report from the JSON data, so that I can analyze my portfolio in a spreadsheet application

#### Acceptance Criteria

1. THE Excel_Report_Generator SHALL read data from portfolio_summary.json and fund_transactions.json files
2. THE Excel_Report_Generator SHALL create an Excel workbook with three sheets
3. THE Excel_Report_Generator SHALL save the workbook as mutual_fund_report.xlsx
4. THE Excel_Report_Generator SHALL display a success message with the output file path
5. THE Excel_Report_Generator SHALL handle missing or invalid JSON files with clear error messages

### Requirement 2

**User Story:** As a user, I want a Portfolio Summary sheet in the Excel report, so that I can see the overall value of each mutual fund

#### Acceptance Criteria

1. THE Excel_Report_Generator SHALL create a sheet named "Portfolio Summary"
2. THE Excel_Report_Generator SHALL include column headers: "Mutual Fund", "Cost Value (INR)", "Market Value (INR)"
3. THE Excel_Report_Generator SHALL populate one row per mutual fund from the portfolio summary data
4. THE Excel_Report_Generator SHALL format numeric values with thousand separators and two decimal places
5. THE Excel_Report_Generator SHALL apply header formatting with bold text and background color

### Requirement 3

**User Story:** As a user, I want a Transactions sheet in the Excel report, so that I can see all transaction details including administrative entries

#### Acceptance Criteria

1. THE Excel_Report_Generator SHALL create a sheet named "Transactions"
2. THE Excel_Report_Generator SHALL include column headers: "Folio Number", "Scheme Name", "ISIN", "Date of Transaction", "Transaction Type", "Amount of Transaction", "NAV (Price per Unit)", "Units Transacted", "Unit Balance"
3. THE Excel_Report_Generator SHALL create one row per transaction from all folios
4. THE Excel_Report_Generator SHALL include all transaction types including administrative entries
5. THE Excel_Report_Generator SHALL format dates consistently in DD-MMM-YYYY format
6. THE Excel_Report_Generator SHALL format numeric values with thousand separators and appropriate decimal places
7. THE Excel_Report_Generator SHALL handle null values by displaying empty cells

### Requirement 4

**User Story:** As a user, I want an MF Holdings sheet in the Excel report, so that I can see the current holdings for each folio

#### Acceptance Criteria

1. THE Excel_Report_Generator SHALL create a sheet named "MF Holdings"
2. THE Excel_Report_Generator SHALL include column headers: "Folio Number", "Scheme Name", "ISIN", "Opening Unit Balance", "Closing Unit Balance", "NAV", "Total Cost Value", "Market Value", "Advisor", "PAN"
3. THE Excel_Report_Generator SHALL create one row per folio from the fund transactions data
4. THE Excel_Report_Generator SHALL format numeric values with thousand separators and appropriate decimal places
5. THE Excel_Report_Generator SHALL handle null values by displaying empty cells

### Requirement 5

**User Story:** As a user, I want the Excel report to be well-formatted, so that it is easy to read and analyze

#### Acceptance Criteria

1. THE Excel_Report_Generator SHALL apply auto-width to all columns based on content
2. THE Excel_Report_Generator SHALL freeze the header row in each sheet for easy scrolling
3. THE Excel_Report_Generator SHALL apply alternating row colors for better readability
4. THE Excel_Report_Generator SHALL align numeric columns to the right
5. THE Excel_Report_Generator SHALL align text columns to the left

### Requirement 6

**User Story:** As a user, I want the Excel generation to be fast and reliable, so that I can quickly generate reports

#### Acceptance Criteria

1. THE Excel_Report_Generator SHALL complete execution within 10 seconds for typical portfolio sizes
2. THE Excel_Report_Generator SHALL handle large portfolios with up to 1000 transactions
3. THE Excel_Report_Generator SHALL validate JSON data before processing
4. THE Excel_Report_Generator SHALL provide progress indicators during generation
5. THE Excel_Report_Generator SHALL handle errors gracefully without corrupting the output file
