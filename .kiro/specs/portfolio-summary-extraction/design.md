# Design Document

## Overview

The portfolio summary extraction feature will parse the output.txt file to locate and extract the "PORTFOLIO SUMMARY" section, then convert the tabular data into a structured JSON format. The solution will be implemented as a Node.js script that can be run independently or integrated with the existing PDF extraction workflow.

## Architecture

The system follows a simple pipeline architecture:

1. **File Reader** - Reads the output.txt file
2. **Section Locator** - Identifies the portfolio summary section boundaries
3. **Data Parser** - Extracts and structures individual portfolio entries
4. **Output Writer** - Saves the structured data to a JSON file

## Components and Interfaces

### 1. File Reader Module

**Purpose:** Read the content of output.txt file

**Interface:**
```javascript
function readOutputFile(filePath)
  Input: filePath (string)
  Output: fileContent (string) or throws error
```

### 2. Section Locator Module

**Purpose:** Find the portfolio summary section within the text

**Interface:**
```javascript
function locatePortfolioSection(fileContent)
  Input: fileContent (string)
  Output: { startIndex: number, endIndex: number, sectionText: string }
```

**Logic:**
- Search for "PORTFOLIO SUMMARY" marker
- Identify the start of data (after the header row with "Mutual Fund", "Cost Value", "Market Value")
- Identify the end (before "Total" row or next major section)

### 3. Data Parser Module

**Purpose:** Parse individual portfolio entries from the section text

**Interface:**
```javascript
function parsePortfolioEntries(sectionText)
  Input: sectionText (string)
  Output: {
    entries: Array<{
      fundName: string,
      costValue: number,
      marketValue: number
    }>,
    total: {
      costValue: number,
      marketValue: number
    }
  }
```

**Parsing Strategy:**
- Split section text into lines
- Use regex pattern to match lines with format: `FundName   CostValue   MarketValue`
- Pattern: `/^(.+?)\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})$/`
- Extract fund name (trim whitespace)
- Extract and convert numeric values (remove commas, parse as float)
- Identify and extract the "Total" row separately

### 4. Output Writer Module

**Purpose:** Write structured data to JSON file

**Interface:**
```javascript
function writePortfolioJSON(data, outputPath)
  Input: data (object), outputPath (string)
  Output: success (boolean) or throws error
```

**Output Format:**
```json
{
  "extractionDate": "2025-07-19T10:35:37.000Z",
  "portfolioSummary": [
    {
      "fundName": "HDFC Mutual Fund",
      "costValue": 1084979.80,
      "marketValue": 1502317.23
    }
  ],
  "total": {
    "costValue": 9457184.52,
    "marketValue": 12809323.67
  },
  "fundCount": 20
}
```

### 5. Main Orchestrator

**Purpose:** Coordinate the extraction workflow

**Interface:**
```javascript
function extractPortfolioSummary(inputPath, outputPath)
  Input: inputPath (string), outputPath (string)
  Output: result object with status and metadata
```

## Data Models

### PortfolioEntry
```javascript
{
  fundName: string,      // Name of the mutual fund
  costValue: number,     // Investment cost in INR
  marketValue: number    // Current market value in INR
}
```

### PortfolioSummary
```javascript
{
  extractionDate: string,           // ISO date string
  portfolioSummary: PortfolioEntry[], // Array of fund entries
  total: {
    costValue: number,
    marketValue: number
  },
  fundCount: number                 // Total number of funds
}
```

## Error Handling

1. **File Not Found**
   - Check if output.txt exists before reading
   - Display clear error message with file path
   - Exit with error code 1

2. **Section Not Found**
   - If "PORTFOLIO SUMMARY" text is not found
   - Display error message indicating the section is missing
   - Exit with error code 1

3. **Parse Errors**
   - If regex pattern fails to match expected format
   - Log warning for skipped lines
   - Continue processing remaining lines
   - Include warning count in final output

4. **Write Errors**
   - Catch file system errors during JSON write
   - Display error message with details
   - Exit with error code 1

## Testing Strategy

### Unit Tests
- Test regex pattern matching with various fund name formats
- Test numeric parsing with different comma placements
- Test section boundary detection with edge cases

### Integration Tests
- Test complete extraction with sample output.txt file
- Verify JSON output structure and data accuracy
- Test error handling with missing files and malformed data

### Manual Testing
- Run extraction on actual output.txt file
- Verify all 20 mutual funds are extracted correctly
- Compare extracted values with original text
- Verify total calculations match
