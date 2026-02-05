# Requirements Document

## Introduction

This feature extracts detailed transaction-level data for each mutual fund from the consolidated account statement text file (output.txt). The system will parse individual folio information including PAN, ISIN details, opening balances, and complete transaction history for each fund, enabling detailed portfolio analysis and tax reporting.

## Glossary

- **Fund_Transaction_Parser**: The system component that extracts detailed transaction data for each mutual fund
- **Folio**: A unique account number assigned to an investor for a specific mutual fund scheme
- **PAN**: Permanent Account Number - a unique identifier issued by the Income Tax Department of India
- **ISIN**: International Securities Identification Number - a unique code that identifies a specific securities issue
- **Transaction_Entry**: A single transaction record containing date, type, amount, NAV, units, and balance
- **Opening_Unit_Balance**: The number of units held at the beginning of the statement period
- **Closing_Unit_Balance**: The number of units held at the end of the statement period
- **NAV**: Net Asset Value - the per-unit market value of the mutual fund
- **Output_File**: The text file (output.txt) containing the extracted PDF content with detailed transaction data

## Requirements

### Requirement 1

**User Story:** As a user, I want to extract all folio-level information for each mutual fund, so that I can track my investments across different accounts and family members

#### Acceptance Criteria

1. WHEN the Output_File contains fund details, THE Fund_Transaction_Parser SHALL identify and extract all unique folio numbers for each fund
2. THE Fund_Transaction_Parser SHALL extract the PAN associated with each folio
3. THE Fund_Transaction_Parser SHALL extract the complete ISIN line containing the scheme name and ISIN code
4. THE Fund_Transaction_Parser SHALL extract the investor name associated with each folio
5. THE Fund_Transaction_Parser SHALL extract nominee information when present in the folio details

### Requirement 2

**User Story:** As a user, I want to capture opening and closing unit balances for each folio, so that I can verify the accuracy of transaction records

#### Acceptance Criteria

1. THE Fund_Transaction_Parser SHALL extract the opening unit balance from each folio section
2. THE Fund_Transaction_Parser SHALL extract the closing unit balance from each folio section
3. THE Fund_Transaction_Parser SHALL extract the total cost value for each folio
4. THE Fund_Transaction_Parser SHALL extract the market value on the statement date for each folio
5. THE Fund_Transaction_Parser SHALL extract the NAV on the statement date for each folio

### Requirement 3

**User Story:** As a user, I want to extract all transaction details for each folio, so that I can analyze my investment patterns and calculate tax implications

#### Acceptance Criteria

1. THE Fund_Transaction_Parser SHALL extract the transaction date for each transaction entry
2. THE Fund_Transaction_Parser SHALL extract the transaction type (Purchase, Redemption, Switch-In, Switch-Out, Systematic Investment, Administrative, etc.)
3. THE Fund_Transaction_Parser SHALL extract the transaction amount in INR for each transaction (the monetary value of the transaction)
4. THE Fund_Transaction_Parser SHALL extract the NAV (price per unit) at which the transaction was executed
5. THE Fund_Transaction_Parser SHALL extract the number of units transacted in this specific transaction (positive for purchases, negative for redemptions)
6. THE Fund_Transaction_Parser SHALL extract the closing unit balance after each transaction (cumulative units held after this transaction)
7. THE Fund_Transaction_Parser SHALL capture ALL dated entries including administrative entries such as Stamp Duty, STT Paid, Registration, Address Updates, and other non-financial updates
8. THE Fund_Transaction_Parser SHALL create separate transaction records for each dated entry, even when multiple entries share the same date

### Requirement 4

**User Story:** As a user, I want the detailed transaction data organized by fund name, so that I can easily navigate and analyze specific fund holdings

#### Acceptance Criteria

1. THE Fund_Transaction_Parser SHALL group all folios by their parent fund name
2. THE Fund_Transaction_Parser SHALL use the fund names from the portfolio summary as the primary grouping key
3. THE Fund_Transaction_Parser SHALL maintain the hierarchical structure of Fund → Folios → Transactions
4. THE Fund_Transaction_Parser SHALL preserve the chronological order of transactions within each folio
5. THE Fund_Transaction_Parser SHALL handle cases where a single fund has multiple folios across different PAN holders

### Requirement 5

**User Story:** As a user, I want the detailed transaction data output as a structured JSON file, so that I can easily process it with other tools and applications

#### Acceptance Criteria

1. THE Fund_Transaction_Parser SHALL output the data as a structured JSON file
2. THE Fund_Transaction_Parser SHALL save the output to a file named fund_transactions.json
3. THE Fund_Transaction_Parser SHALL include metadata such as extraction date and total fund count
4. THE Fund_Transaction_Parser SHALL format the JSON with proper indentation for readability
5. THE Fund_Transaction_Parser SHALL display a success message with the count of funds and folios extracted

### Requirement 6

**User Story:** As a user, I want the parser to handle various transaction types and edge cases, so that all my transaction data is captured accurately

#### Acceptance Criteria

1. THE Fund_Transaction_Parser SHALL distinguish between monetary transactions and administrative entries by setting appropriate transaction types
2. THE Fund_Transaction_Parser SHALL handle transactions with partial data (e.g., administrative entries with only date and description)
3. THE Fund_Transaction_Parser SHALL handle multi-line transaction descriptions
4. THE Fund_Transaction_Parser SHALL capture administrative entries marked with triple asterisks (*** ... ***) as separate transaction records
5. THE Fund_Transaction_Parser SHALL handle numeric values with commas and convert them to proper numeric format
6. WHEN multiple entries exist for the same date, THE Fund_Transaction_Parser SHALL create separate transaction records for each entry
