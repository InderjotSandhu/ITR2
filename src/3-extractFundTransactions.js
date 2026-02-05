const fs = require('fs');
const path = require('path');

// Configuration constants for input/output file paths
const INPUT_FILE_PATH = path.join(__dirname, '../output/output.txt');
const PORTFOLIO_SUMMARY_PATH = path.join(__dirname, '../output/portfolio_summary.json');
const OUTPUT_FILE_PATH = path.join(__dirname, '../output/fund_transactions.json');

/**
 * Reads the output.txt file containing extracted PDF content
 * @param {string} filePath - Path to the output.txt file
 * @returns {string} - File content as string
 * @throws {Error} - If file does not exist or cannot be read
 */
function readOutputFile(filePath) {
  // Check if file exists
  if (!fs.existsSync(filePath)) {
    throw new Error(`Output file not found at path: ${filePath}`);
  }
  
  try {
    // Read file content with utf8 encoding
    const fileContent = fs.readFileSync(filePath, 'utf8');
    return fileContent;
  } catch (error) {
    throw new Error(`Failed to read output file: ${error.message}`);
  }
}

/**
 * Reads the portfolio_summary.json file and extracts fund names
 * @param {string} filePath - Path to the portfolio_summary.json file
 * @returns {string[]} - Array of fund names
 * @throws {Error} - If file does not exist, is invalid JSON, or missing funds array
 */
function readPortfolioSummary(filePath) {
  // Check if file exists
  if (!fs.existsSync(filePath)) {
    throw new Error(`Portfolio summary file not found at path: ${filePath}`);
  }
  
  try {
    // Read file content with utf8 encoding
    const fileContent = fs.readFileSync(filePath, 'utf8');
    
    // Parse JSON
    const portfolioData = JSON.parse(fileContent);
    
    // Extract fund names array
    if (!portfolioData.portfolioSummary || !Array.isArray(portfolioData.portfolioSummary)) {
      throw new Error('Invalid portfolio summary format: missing or invalid "portfolioSummary" array');
    }
    
    // Extract fund names from the portfolioSummary array
    const fundNames = portfolioData.portfolioSummary.map(fund => fund.fundName);
    
    if (fundNames.length === 0) {
      throw new Error('Portfolio summary contains no fund names');
    }
    
    return fundNames;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Invalid JSON in portfolio summary file: ${error.message}`);
    }
    throw error;
  }
}

/**
 * Locates and extracts individual fund sections from the file content
 * @param {string} fileContent - The complete content of output.txt
 * @param {string[]} fundNames - Array of fund names from portfolio summary
 * @returns {Array<{fundName: string, startIndex: number, endIndex: number, sectionText: string}>}
 */
function locateFundSections(fileContent, fundNames) {
  const fundSections = [];
  
  // For each fund name, find its location in the file
  for (let i = 0; i < fundNames.length; i++) {
    const fundName = fundNames[i];
    
    // Create a regex pattern to match the fund name as a standalone line
    // This helps avoid matching fund names that appear in transaction descriptions
    const fundNamePattern = new RegExp(`^${escapeRegex(fundName)}$`, 'gm');
    
    // Find all matches for this fund name
    const matches = [];
    let match;
    while ((match = fundNamePattern.exec(fileContent)) !== null) {
      matches.push(match.index);
    }
    
    // If no matches found, skip this fund
    if (matches.length === 0) {
      console.warn(`Warning: Fund "${fundName}" not found in output file`);
      continue;
    }
    
    // Use the first match as the start of the fund section
    // (fund names should typically appear once as section headers)
    const startIndex = matches[0];
    
    // Find the end of this fund section
    // It ends at the start of the next fund or at the end of file
    let endIndex = fileContent.length;
    
    // Look for the next fund name that appears after this one
    for (let j = 0; j < fundNames.length; j++) {
      if (i === j) continue; // Skip the current fund
      
      const nextFundName = fundNames[j];
      const nextFundPattern = new RegExp(`^${escapeRegex(nextFundName)}$`, 'gm');
      
      let nextMatch;
      while ((nextMatch = nextFundPattern.exec(fileContent)) !== null) {
        // Only consider matches that come after the current fund's start
        if (nextMatch.index > startIndex && nextMatch.index < endIndex) {
          endIndex = nextMatch.index;
        }
      }
    }
    
    // Extract the section text
    const sectionText = fileContent.substring(startIndex, endIndex);
    
    fundSections.push({
      fundName,
      startIndex,
      endIndex,
      sectionText
    });
  }
  
  // Sort sections by their start index to maintain document order
  fundSections.sort((a, b) => a.startIndex - b.startIndex);
  
  return fundSections;
}

/**
 * Helper function to escape special regex characters in a string
 * @param {string} str - String to escape
 * @returns {string} - Escaped string safe for use in regex
 */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Parses numeric values with commas and handles parentheses for negative values
 * @param {string} value - String representation of a number
 * @returns {number|null} - Parsed number or null if invalid
 */
function parseNumericValue(value) {
  if (!value || typeof value !== 'string') {
    return null;
  }
  
  // Remove whitespace
  value = value.trim();
  
  // Check if value is in parentheses (negative)
  const isNegative = value.startsWith('(') && value.endsWith(')');
  if (isNegative) {
    value = value.slice(1, -1);
  }
  
  // Remove commas
  value = value.replace(/,/g, '');
  
  // Parse to float
  const parsed = parseFloat(value);
  
  if (isNaN(parsed)) {
    return null;
  }
  
  return isNegative ? -parsed : parsed;
}

/**
 * Extracts PAN and KYC status from a folio block
 * @param {string} folioText - Text content of a folio block
 * @returns {{pan: string|null, kycStatus: string|null}} - Extracted PAN and KYC status
 */
function extractPANAndKYC(folioText) {
  // Pattern to extract PAN
  const panPattern = /PAN:\s*([A-Z0-9]+)/;
  const panMatch = folioText.match(panPattern);
  const pan = panMatch ? panMatch[1] : null;
  
  // Extract KYC status from the same line
  const kycPattern = /KYC:\s*([A-Z]+)/;
  const kycMatch = folioText.match(kycPattern);
  const kycStatus = kycMatch ? kycMatch[1] : null;
  
  return { pan, kycStatus };
}

/**
 * Extracts ISIN line information including scheme name, ISIN code, registrar, and advisor
 * @param {string} folioText - Text content of a folio block
 * @returns {{isinLine: string|null, schemeName: string|null, isin: string|null, registrar: string|null, advisor: string|null}}
 */
function extractISINInfo(folioText) {
  // Find the line containing "ISIN:" - may span multiple lines due to text extraction
  const lines = folioText.split('\n');
  let isinLineStart = -1;
  let isinLine = '';
  
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('ISIN:')) {
      isinLineStart = i;
      // Collect this line and potentially the next few lines until we hit "Folio No:"
      for (let j = i; j < Math.min(i + 3, lines.length); j++) {
        if (lines[j].includes('Folio No:')) break;
        isinLine += ' ' + lines[j].trim();
      }
      break;
    }
  }
  
  if (!isinLine) {
    return { isinLine: null, schemeName: null, isin: null, registrar: null };
  }
  
  isinLine = isinLine.trim();
  
  // Extract ISIN code
  const isinPattern = /ISIN:\s*([A-Z0-9]+)/;
  const isinMatch = isinLine.match(isinPattern);
  const isin = isinMatch ? isinMatch[1] : null;
  
  // Extract scheme name (text between scheme code and "ISIN:")
  // Pattern: code-scheme name-ISIN:
  const schemePattern = /^[A-Z0-9]+-(.+?)\s*-\s*ISIN:/;
  const schemeMatch = isinLine.match(schemePattern);
  const schemeName = schemeMatch ? schemeMatch[1].trim() : null;
  
  // Extract registrar (text after "Registrar")
  const registrarPattern = /Registrar\s*:\s*(.+?)(?:\s|$)/;
  const registrarMatch = isinLine.match(registrarPattern);
  const registrar = registrarMatch ? registrarMatch[1].trim() : null;
  
  // Extract advisor code (text after "Advisor:")
  const advisorPattern = /Advisor:\s*([A-Z]+-[\d]+)/;
  const advisorMatch = isinLine.match(advisorPattern);
  const advisor = advisorMatch ? advisorMatch[1].trim() : null;
  
  return { isinLine, schemeName, isin, registrar, advisor };
}

/**
 * Extracts folio number and investor details including name and nominees
 * @param {string} folioText - Text content of a folio block
 * @returns {{folioNumber: string|null, investorName: string|null, nominees: string[]}}
 */
function extractFolioAndInvestorDetails(folioText) {
  const lines = folioText.split('\n');
  
  // Extract folio number
  const folioPattern = /Folio No:\s*([\d\/\s]+)/;
  const folioMatch = folioText.match(folioPattern);
  const folioNumber = folioMatch ? folioMatch[1].trim() : null;
  
  // Find the line with "Folio No:" to get investor name from next line
  let investorName = null;
  let folioLineIndex = -1;
  
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('Folio No:')) {
      folioLineIndex = i;
      break;
    }
  }
  
  // Investor name is on the next line after "Folio No:"
  if (folioLineIndex >= 0 && folioLineIndex + 1 < lines.length) {
    investorName = lines[folioLineIndex + 1].trim();
  }
  
  // Extract nominees (lines starting with "Nominee")
  const nominees = [];
  
  for (const line of lines) {
    if (line.includes('Nominee')) {
      // Extract all nominees from this line
      const nomineeMatches = line.matchAll(/Nominee\s+\d+:\s*([A-Z][A-Z\s]+?)(?=\s+Nominee\s+\d+:|$)/g);
      for (const match of nomineeMatches) {
        const nomineeName = match[1].trim();
        // Only add if it's not empty and doesn't end with a colon
        if (nomineeName && nomineeName !== '' && !nomineeName.endsWith(':')) {
          nominees.push(nomineeName);
        }
      }
      break; // Nominees are typically on one line
    }
  }
  
  return { folioNumber, investorName, nominees };
}

/**
 * Extracts balance and value information from a folio block
 * @param {string} folioText - Text content of a folio block
 * @returns {{openingUnitBalance: number|null, closingUnitBalance: number|null, totalCostValue: number|null, marketValue: number|null, navOnDate: number|null}}
 */
function extractBalanceAndValue(folioText) {
  // Extract opening unit balance
  const openingPattern = /Opening Unit Balance:\s*([\d,]+\.?\d*)/;
  const openingMatch = folioText.match(openingPattern);
  const openingUnitBalance = openingMatch ? parseNumericValue(openingMatch[1]) : null;
  
  // Extract closing unit balance
  const closingPattern = /Closing Unit Balance:\s*([\d,]+\.?\d*)/;
  const closingMatch = folioText.match(closingPattern);
  const closingUnitBalance = closingMatch ? parseNumericValue(closingMatch[1]) : null;
  
  // Extract total cost value
  const costPattern = /Total Cost Value:\s*([\d,]+\.?\d*)/;
  const costMatch = folioText.match(costPattern);
  const totalCostValue = costMatch ? parseNumericValue(costMatch[1]) : null;
  
  // Extract market value
  const marketPattern = /Market Value on.*?INR\s*([\d,]+\.?\d*)/;
  const marketMatch = folioText.match(marketPattern);
  const marketValue = marketMatch ? parseNumericValue(marketMatch[1]) : null;
  
  // Extract NAV on date
  const navPattern = /NAV on.*?INR\s*([\d,]+\.?\d*)/;
  const navMatch = folioText.match(navPattern);
  const navOnDate = navMatch ? parseNumericValue(navMatch[1]) : null;
  
  return {
    openingUnitBalance,
    closingUnitBalance,
    totalCostValue,
    marketValue,
    navOnDate
  };
}

/**
 * Classifies transaction type based on description
 * @param {string} description - Transaction description text
 * @returns {string} - Transaction type classification
 */
function classifyTransactionType(description) {
  const desc = description.toLowerCase();
  
  // Check for specific administrative entries first (lines with ***)
  if (description.includes('***')) {
    // Check for specific types of administrative entries
    if (desc.includes('stamp duty')) {
      return 'Stamp Duty';
    }
    
    if (desc.includes('stt paid') || desc.includes('stt')) {
      return 'STT Paid';
    }
    
    // All other *** entries are general administrative
    return 'Administrative';
  }
  
  // Check for specific transaction types
  if (desc.includes('systematic investment') || desc.includes('sip')) {
    return 'Systematic Investment';
  }
  
  if (desc.includes('switch-out') || desc.includes('switchout')) {
    return 'Switch-Out';
  }
  
  if (desc.includes('switch-in') || desc.includes('switchin') || desc.includes('switch - from')) {
    return 'Switch-In';
  }
  
  if (desc.includes('redemption') || desc.includes('redeem')) {
    return 'Redemption';
  }
  
  if (desc.includes('dividend')) {
    return 'Dividend';
  }
  
  if (desc.includes('stamp duty')) {
    return 'Stamp Duty';
  }
  
  if (desc.includes('stt paid')) {
    return 'STT Paid';
  }
  
  if (desc.includes('purchase')) {
    return 'Purchase';
  }
  
  // Default to Purchase for transactions with positive amounts
  return 'Purchase';
}

/**
 * Parses individual transactions from folio text
 * @param {string} folioText - Text content of a folio block
 * @returns {Array<Object>} - Array of transaction objects
 */
function parseTransactions(folioText) {
  const transactions = [];
  const lines = folioText.split('\n');
  
  // Find the transaction section boundaries
  let transactionStartIndex = -1;
  let transactionEndIndex = -1;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    if (line.includes('Opening Unit Balance:')) {
      transactionStartIndex = i + 1;
    }
    
    if (line.includes('Closing Unit Balance:') || line.includes('NAV on')) {
      transactionEndIndex = i;
      break;
    }
  }
  
  // If no transaction section found, return empty array
  if (transactionStartIndex === -1 || transactionEndIndex === -1) {
    return transactions;
  }
  
  // Process transaction lines - may span multiple lines
  for (let i = transactionStartIndex; i < transactionEndIndex; i++) {
    const line = lines[i].trim();
    
    // Skip empty lines
    if (!line) {
      continue;
    }
    
    // Check if line starts with a date pattern (DD-MMM-YYYY)
    const datePattern = /^(\d{2}-[A-Za-z]{3}-\d{4})/;
    const dateMatch = line.match(datePattern);
    
    if (!dateMatch) {
      continue; // Skip lines that don't start with a date
    }
    
    const date = dateMatch[1];
    let restOfLine = line.substring(date.length).trim();
    
    // Check if the next line contains *** (administrative entry)
    // Administrative entries should be captured as separate transaction records
    let isAdministrative = false;
    let description = '';
    
    if (i + 1 < transactionEndIndex) {
      const nextLine = lines[i + 1].trim();
      if (nextLine.startsWith('***') && nextLine.endsWith('***')) {
        isAdministrative = true;
        description = nextLine;
        i++; // Skip the next line since we've processed it
      }
    }
    
    // Also check if current line contains *** markers (inline administrative entry)
    if (restOfLine.includes('***')) {
      isAdministrative = true;
      if (!description) {
        description = restOfLine;
      }
    }
    
    // Parse full transaction line according to task 5.2 requirements
    // Format: Date Amount NAV\tUnits\tDescription Balance
    // Fields are separated by spaces and tabs
    // Amount and Units can be in parentheses for negative values
    // Some transactions may have partial data (missing NAV or units)
    
    let amount = null;
    let nav = null;
    let units = null;
    let unitBalance = null;
    
    // If this is an administrative entry, handle it specially
    if (isAdministrative) {
      // For administrative entries, try to extract amount if present
      // Otherwise, set all financial fields to null
      const parts = restOfLine.split(/[\s\t]+/);
      
      // Check if first part is a number (amount for stamp duty, STT, etc.)
      if (parts.length > 0 && /^[\(\d,\.\)]+$/.test(parts[0])) {
        amount = parseNumericValue(parts[0]);
      }
      
      // Description is already set from the *** line
      // Classify transaction type and add to transactions array
      const transactionType = classifyTransactionType(description);
      
      transactions.push({
        date,
        amount,
        nav: null,
        units: null,
        transactionType,
        unitBalance: null,
        description: description.trim()
      });
      
      continue; // Move to next line
    }
    
    // Split by tabs and spaces to handle mixed separators
    // The format typically uses: Amount NAV\tUnits\tDescription Balance
    const parts = restOfLine.split(/[\s\t]+/);
    
    // Try to parse based on the number of parts and their patterns
    // Pattern 1: Amount NAV Units Description... Balance (full transaction)
    // Pattern 2: Amount Description (partial - stamp duty, STT)
    // Pattern 3: Just description (administrative with no amount on same line)
    
    if (parts.length >= 3) {
      // Check if first part is a number (amount)
      const firstPart = parts[0];
      if (/^[\(\d,\.\)]+$/.test(firstPart)) {
        amount = parseNumericValue(firstPart);
        
        // Check if second part is NAV (decimal number without parentheses)
        const secondPart = parts[1];
        if (/^[\d,\.]+$/.test(secondPart) && !secondPart.includes('(')) {
          nav = parseNumericValue(secondPart);
          
          // Check if third part is units (may have parentheses)
          const thirdPart = parts[2];
          if (/^[\(\d,\.\)]+$/.test(thirdPart)) {
            units = parseNumericValue(thirdPart);
            
            // Remaining parts are description and possibly balance
            const remaining = parts.slice(3);
            
            // Check if last part is balance (pure number)
            if (remaining.length > 0) {
              const lastPart = remaining[remaining.length - 1];
              if (/^[\d,\.]+$/.test(lastPart) && remaining.length > 1) {
                unitBalance = parseNumericValue(lastPart);
                description = remaining.slice(0, -1).join(' ');
              } else {
                description = remaining.join(' ');
              }
            }
          } else {
            // Third part is not units, so it's part of description
            // This handles transactions with missing units
            description = parts.slice(2).join(' ');
          }
        } else {
          // Second part is not NAV, so everything after amount is description
          // This handles transactions with missing NAV
          description = parts.slice(1).join(' ');
        }
      } else {
        // First part is not a number, so entire line is description
        description = restOfLine;
      }
    } else if (parts.length === 2) {
      // Two parts: could be Amount Description or just Description
      const firstPart = parts[0];
      if (/^[\(\d,\.\)]+$/.test(firstPart)) {
        amount = parseNumericValue(firstPart);
        description = parts[1];
      } else {
        description = restOfLine;
      }
    } else if (parts.length === 1) {
      // Single part: could be amount only or description only
      const firstPart = parts[0];
      if (/^[\(\d,\.\)]+$/.test(firstPart)) {
        amount = parseNumericValue(firstPart);
      } else {
        description = restOfLine;
      }
    } else {
      // Empty or no parts
      description = restOfLine;
    }
    
    // Handle multi-line transaction descriptions
    // Check if the next line is a continuation (doesn't start with date or ***)
    let continuationChecked = false;
    while (i + 1 < transactionEndIndex && !continuationChecked) {
      const nextLine = lines[i + 1].trim();
      
      // Stop if next line is empty, starts with date, or is administrative
      if (!nextLine || datePattern.test(nextLine) || nextLine.startsWith('***')) {
        continuationChecked = true;
        break;
      }
      
      // Check if it starts with * or - (common for descriptions like *Switch-Out)
      if (nextLine.startsWith('*') || nextLine.startsWith('-')) {
        // It's a description continuation
        // Also check if there's a balance at the end of this line
        const nextParts = nextLine.split(/\s+/);
        const lastPart = nextParts[nextParts.length - 1];
        
        if (/^[\d,\.]+$/.test(lastPart) && nextParts.length > 1 && !unitBalance) {
          // Last part is a balance and we haven't found one yet
          unitBalance = parseNumericValue(lastPart);
          description = (description ? description + ' ' : '') + nextParts.slice(0, -1).join(' ');
        } else {
          description = (description ? description + ' ' : '') + nextLine;
        }
        i++; // Skip the next line
      } else if (/^[\d,\.]+$/.test(nextLine) && !unitBalance) {
        // It's purely numeric, likely a balance (only if we haven't found one yet)
        unitBalance = parseNumericValue(nextLine);
        i++; // Skip the next line
        continuationChecked = true;
      } else {
        // Not a recognized continuation pattern, stop checking
        continuationChecked = true;
      }
    }
    
    // Classify transaction type based on description
    const transactionType = classifyTransactionType(description);
    
    // Only add transaction if it has meaningful data
    // Skip if it's purely descriptive with no financial data
    if (amount !== null || nav !== null || units !== null || description) {
      transactions.push({
        date,
        amount,
        nav,
        units,
        transactionType,
        unitBalance,
        description: description.trim()
      });
    }
  }
  
  return transactions;
}

/**
 * Parses folios from a fund section text
 * @param {string} fundSectionText - Text content of a fund section
 * @returns {Array<Object>} - Array of folio objects with all extracted information
 */
function parseFolios(fundSectionText) {
  const folios = [];
  
  // Split the fund section into individual folio blocks using PAN markers
  // Each folio starts with "PAN:" followed by an actual PAN number (10 alphanumeric characters)
  // Note: PAN format is AAAAA9999A (5 letters, 4 digits, 1 letter)
  // We need to avoid matching "PAN: OK" which appears on the same line
  const panPattern = /^PAN:\s*([A-Z]{5}[0-9]{4}[A-Z])/gm;
  const panMatches = [];
  let match;
  
  while ((match = panPattern.exec(fundSectionText)) !== null) {
    panMatches.push(match.index);
  }
  
  // If no PAN markers found, return empty array
  if (panMatches.length === 0) {
    return folios;
  }
  
  // Extract each folio block
  for (let i = 0; i < panMatches.length; i++) {
    const startIndex = panMatches[i];
    const endIndex = i < panMatches.length - 1 ? panMatches[i + 1] : fundSectionText.length;
    const folioText = fundSectionText.substring(startIndex, endIndex);
    

    
    // Extract all folio-level information
    const { pan, kycStatus } = extractPANAndKYC(folioText);
    const { isinLine, schemeName, isin, registrar, advisor } = extractISINInfo(folioText);
    const { folioNumber, investorName, nominees } = extractFolioAndInvestorDetails(folioText);
    const {
      openingUnitBalance,
      closingUnitBalance,
      totalCostValue,
      marketValue,
      navOnDate
    } = extractBalanceAndValue(folioText);
    
    // Parse transactions for this folio
    const transactions = parseTransactions(folioText);
    
    // Create folio object
    const folio = {
      pan,
      kycStatus,
      isinLine,
      schemeName,
      isin,
      folioNumber,
      investorName,
      nominees,
      registrar,
      advisor,
      openingUnitBalance,
      closingUnitBalance,
      totalCostValue,
      marketValue,
      navOnDate,
      transactions
    };
    
    folios.push(folio);
  }
  
  return folios;
}

/**
 * Aggregates folios by fund name and structures the output
 * @param {Array<{fundName: string, folios: Array<Object>}>} fundSections - Array of fund sections with parsed folios
 * @returns {{funds: Array<{fundName: string, folios: Array<Object>}>, totalFolios: number}} - Aggregated data structure
 */
function aggregateByFund(fundSections) {
  // Initialize the output structure
  const funds = [];
  let totalFolios = 0;
  
  // Process each fund section
  for (const section of fundSections) {
    // Create fund object with hierarchical structure: Fund → Folios → Transactions
    const fundData = {
      fundName: section.fundName,
      folios: section.folios // Folios already contain transactions in chronological order
    };
    
    // Add to funds array
    funds.push(fundData);
    
    // Calculate total folio count
    totalFolios += section.folios.length;
  }
  
  // Return aggregated data with metadata
  return {
    funds,
    totalFolios
  };
}

/**
 * Writes fund transaction data to a JSON file
 * @param {Object} data - Aggregated fund transaction data
 * @param {string} outputPath - Path to the output JSON file
 * @throws {Error} - If write operation fails
 */
function writeFundTransactionsJSON(data, outputPath) {
  try {
    // Construct output object with metadata
    const outputObject = {
      extractionDate: new Date().toISOString(),
      totalFunds: data.funds.length,
      totalFolios: data.totalFolios,
      funds: data.funds
    };
    
    // Convert object to JSON string with formatting (2-space indent)
    const jsonString = JSON.stringify(outputObject, null, 2);
    
    // Write JSON to output file using fs.writeFileSync
    fs.writeFileSync(outputPath, jsonString, 'utf8');
    
    console.log(`✓ Successfully wrote fund transactions to ${outputPath}`);
  } catch (error) {
    throw new Error(`Failed to write fund transactions JSON: ${error.message}`);
  }
}

// Main orchestrator function
function extractFundTransactions(inputPath, portfolioSummaryPath, outputPath) {
  try {
    console.log('Starting fund transaction extraction...');
    console.log(`Input file: ${inputPath}`);
    console.log(`Portfolio summary: ${portfolioSummaryPath}`);
    console.log(`Output file: ${outputPath}`);
    
    // Read the output file
    const fileContent = readOutputFile(inputPath);
    console.log(`✓ Read output file (${fileContent.length} characters)`);
    
    // Read portfolio summary to get fund names
    const fundNames = readPortfolioSummary(portfolioSummaryPath);
    console.log(`✓ Read portfolio summary (${fundNames.length} funds)`);
    
    // Locate fund sections
    const fundSections = locateFundSections(fileContent, fundNames);
    console.log(`✓ Located ${fundSections.length} fund sections`);
    
    // Parse folios from each fund section
    let totalFolios = 0;
    fundSections.forEach(section => {
      section.folios = parseFolios(section.sectionText);
      totalFolios += section.folios.length;
      console.log(`  - ${section.fundName}: ${section.folios.length} folios`);
    });
    
    console.log(`✓ Parsed ${totalFolios} folios across all funds`);
    
    // Aggregate data by fund
    const aggregatedData = aggregateByFund(fundSections);
    console.log(`✓ Aggregated data: ${aggregatedData.funds.length} funds, ${aggregatedData.totalFolios} total folios`);
    
    // Write fund transactions to JSON file
    writeFundTransactionsJSON(aggregatedData, outputPath);
    
    // Display success message with summary
    console.log('\n=== Extraction Complete ===');
    console.log(`Total funds extracted: ${aggregatedData.funds.length}`);
    console.log(`Total folios extracted: ${aggregatedData.totalFolios}`);
    console.log(`Output file: ${outputPath}`);
    
  } catch (error) {
    console.error('Error during fund transaction extraction:', error.message);
    process.exit(1);
  }
}

// Execute the extraction if this script is run directly
if (require.main === module) {
  extractFundTransactions(INPUT_FILE_PATH, PORTFOLIO_SUMMARY_PATH, OUTPUT_FILE_PATH);
}

// Export functions for testing and modular use
module.exports = {
  extractFundTransactions,
  readOutputFile,
  readPortfolioSummary,
  locateFundSections,
  parseFolios,
  parseTransactions,
  aggregateByFund,
  writeFundTransactionsJSON,
  classifyTransactionType,
  extractPANAndKYC,
  extractISINInfo,
  extractFolioAndInvestorDetails,
  extractBalanceAndValue,
  parseNumericValue
};
