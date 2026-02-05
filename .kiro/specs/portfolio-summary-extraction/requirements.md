# Requirements Document

## Introduction

This feature extracts portfolio summary information from a text file (output.txt) that contains a consolidated account statement from mutual fund registrars (CAMS/KFintech). The system will parse the portfolio summary section and output the data in a structured list format for easy analysis and reporting.

## Glossary

- **Portfolio_Summary_Parser**: The system component that extracts mutual fund portfolio data from the text file
- **Output_File**: The text file (output.txt) containing the extracted PDF content with portfolio information
- **Portfolio_Entry**: A single mutual fund entry containing fund name, cost value, and market value
- **Structured_List**: A formatted output (JSON/CSV/Array) containing all portfolio entries

## Requirements

### Requirement 1

**User Story:** As a user, I want to extract the portfolio summary section from my output.txt file, so that I can see all my mutual fund holdings in a structured format

#### Acceptance Criteria

1. WHEN the Output_File exists and contains a "PORTFOLIO SUMMARY" section, THE Portfolio_Summary_Parser SHALL locate and extract the section
2. THE Portfolio_Summary_Parser SHALL identify the start of the portfolio summary by the text "PORTFOLIO SUMMARY"
3. THE Portfolio_Summary_Parser SHALL identify the end of the portfolio summary by the "Total" row or the next major section
4. IF the Output_File does not exist, THEN THE Portfolio_Summary_Parser SHALL display an error message indicating the file is missing
5. IF the "PORTFOLIO SUMMARY" section is not found, THEN THE Portfolio_Summary_Parser SHALL display an error message indicating the section is missing

### Requirement 2

**User Story:** As a user, I want each mutual fund entry to be parsed with its name, cost value, and market value, so that I can analyze my investments

#### Acceptance Criteria

1. THE Portfolio_Summary_Parser SHALL extract the mutual fund name from each portfolio entry
2. THE Portfolio_Summary_Parser SHALL extract the cost value in INR from each portfolio entry
3. THE Portfolio_Summary_Parser SHALL extract the market value in INR from each portfolio entry
4. THE Portfolio_Summary_Parser SHALL handle numeric values with commas (e.g., "1,084,979.80") and convert them to proper numeric format
5. THE Portfolio_Summary_Parser SHALL skip non-data rows such as headers and the total row during individual entry extraction

### Requirement 3

**User Story:** As a user, I want the portfolio data to be output in a structured list format, so that I can easily use it for further processing or display

#### Acceptance Criteria

1. THE Portfolio_Summary_Parser SHALL output the portfolio data as a structured list (array of objects)
2. WHILE outputting data, THE Portfolio_Summary_Parser SHALL include the total cost value and total market value as summary information
3. THE Portfolio_Summary_Parser SHALL format each Portfolio_Entry with clearly labeled fields (fundName, costValue, marketValue)
4. THE Portfolio_Summary_Parser SHALL save the structured list to a new file (e.g., portfolio_summary.json)
5. THE Portfolio_Summary_Parser SHALL display a success message with the count of mutual funds extracted and the output file location
