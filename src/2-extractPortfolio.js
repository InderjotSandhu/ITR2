const fs = require('fs');
const path = require('path');

// Configuration constants
const INPUT_FILE_PATH = path.join(__dirname, '../output/output.txt');
const OUTPUT_FILE_PATH = path.join(__dirname, '../output/portfolio_summary.json');

/**
 * Reads the output file and returns its content
 * @param {string} filePath - Path to the file to read
 * @returns {string} File content
 * @throws {Error} If file does not exist or cannot be read
 */
function readOutputFile(filePath) {
  // Check if file exists
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }

  try {
    // Read file content with utf8 encoding
    const fileContent = fs.readFileSync(filePath, 'utf8');
    return fileContent;
  } catch (error) {
    throw new Error(`Error reading file ${filePath}: ${error.message}`);
  }
}

/**
 * Locates the portfolio summary section in the file content
 * @param {string} fileContent - The content of the output file
 * @returns {object} Object containing startIndex, endIndex, and sectionText
 * @throws {Error} If portfolio summary section is not found
 */
function locatePortfolioSection(fileContent) {
  // Search for "PORTFOLIO SUMMARY" marker
  const portfolioMarker = 'PORTFOLIO SUMMARY';
  const startMarkerIndex = fileContent.indexOf(portfolioMarker);
  
  if (startMarkerIndex === -1) {
    throw new Error('PORTFOLIO SUMMARY section not found in the file');
  }
  
  // Find the start of data rows (after the header row)
  // The header row contains "Mutual Fund", "Cost Value", "Market Value"
  // Data starts on the next line after PORTFOLIO SUMMARY
  const afterMarker = fileContent.substring(startMarkerIndex + portfolioMarker.length);
  const firstNewlineAfterMarker = afterMarker.indexOf('\n');
  const dataStartIndex = startMarkerIndex + portfolioMarker.length + firstNewlineAfterMarker + 1;
  
  // Find the end marker (Total row)
  // Look for a line that starts with "Total" followed by numeric values
  const totalMarker = '\nTotal ';
  const totalIndex = fileContent.indexOf(totalMarker, dataStartIndex);
  
  if (totalIndex === -1) {
    throw new Error('Total row not found in PORTFOLIO SUMMARY section');
  }
  
  // Include the Total row in the section
  // Find the end of the Total row (next newline)
  const endOfTotalRow = fileContent.indexOf('\n', totalIndex + 1);
  const endIndex = endOfTotalRow !== -1 ? endOfTotalRow : fileContent.length;
  
  // Extract the section text (from data start to end of Total row)
  const sectionText = fileContent.substring(dataStartIndex, endIndex);
  
  return {
    startIndex: dataStartIndex,
    endIndex: endIndex,
    sectionText: sectionText.trim()
  };
}

/**
 * Parses portfolio entries from the section text
 * @param {string} sectionText - The portfolio summary section text
 * @returns {object} Object containing entries array and total object
 */
function parsePortfolioEntries(sectionText) {
  // Define regex pattern to match fund entries
  const entryPattern = /^(.+?)\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})$/;
  
  // Split section text into individual lines
  const lines = sectionText.split('\n');
  
  const entries = [];
  let total = null;
  
  // Loop through lines and apply regex matching
  for (const line of lines) {
    const trimmedLine = line.trim();
    
    // Skip empty lines
    if (!trimmedLine) {
      continue;
    }
    
    // Check if this is the Total row
    if (trimmedLine.startsWith('Total ')) {
      // Extract total values
      const totalMatch = trimmedLine.match(/Total\s+([\d,]+\.\d{2})\s+([\d,]+\.\d{2})/);
      if (totalMatch) {
        total = {
          costValue: parseFloat(totalMatch[1].replace(/,/g, '')),
          marketValue: parseFloat(totalMatch[2].replace(/,/g, ''))
        };
      }
      continue;
    }
    
    // Try to match the line with the entry pattern
    const match = trimmedLine.match(entryPattern);
    
    if (match) {
      // Extract fund name and trim whitespace
      const fundName = match[1].trim();
      
      // Extract cost value and market value, remove commas, parse as float
      const costValue = parseFloat(match[2].replace(/,/g, ''));
      const marketValue = parseFloat(match[3].replace(/,/g, ''));
      
      // Store parsed entry in array
      entries.push({
        fundName,
        costValue,
        marketValue
      });
    }
  }
  
  return {
    entries,
    total
  };
}

/**
 * Writes portfolio data to a JSON file
 * @param {object} data - The parsed portfolio data
 * @param {string} outputPath - Path to the output JSON file
 * @throws {Error} If write operation fails
 */
function writePortfolioJSON(data, outputPath) {
  try {
    // Construct output object with extractionDate, portfolioSummary, total, and fundCount
    const outputObject = {
      extractionDate: new Date().toISOString(),
      portfolioSummary: data.entries,
      total: data.total,
      fundCount: data.entries.length
    };
    
    // Convert object to JSON string with formatting (2-space indent)
    const jsonString = JSON.stringify(outputObject, null, 2);
    
    // Write JSON to output file using fs.writeFileSync
    fs.writeFileSync(outputPath, jsonString, 'utf8');
    
    return true;
  } catch (error) {
    // Add error handling for write failures
    throw new Error(`Error writing portfolio JSON to ${outputPath}: ${error.message}`);
  }
}

/**
 * Main orchestrator function that coordinates the extraction workflow
 * @param {string} inputPath - Path to the input text file
 * @param {string} outputPath - Path to the output JSON file
 */
function extractPortfolioSummary(inputPath, outputPath) {
  try {
    // Call readOutputFile with input path
    console.log(`Reading file: ${inputPath}`);
    const fileContent = readOutputFile(inputPath);
    
    // Call locatePortfolioSection with file content
    console.log('Locating portfolio summary section...');
    const section = locatePortfolioSection(fileContent);
    
    // Call parsePortfolioEntries with section text
    console.log('Parsing portfolio entries...');
    const parsedData = parsePortfolioEntries(section.sectionText);
    
    // Call writePortfolioJSON with parsed data and output path
    console.log(`Writing portfolio data to: ${outputPath}`);
    writePortfolioJSON(parsedData, outputPath);
    
    // Display success message with fund count and output file path
    console.log('\n✓ Portfolio extraction completed successfully!');
    console.log(`  - Extracted ${parsedData.entries.length} mutual fund(s)`);
    console.log(`  - Output saved to: ${outputPath}`);
    
    return {
      success: true,
      fundCount: parsedData.entries.length,
      outputPath: outputPath
    };
  } catch (error) {
    // Add try-catch wrapper for error handling
    console.error('\n✗ Portfolio extraction failed:');
    console.error(`  ${error.message}`);
    process.exit(1);
  }
}

// Entry point
if (require.main === module) {
  extractPortfolioSummary(INPUT_FILE_PATH, OUTPUT_FILE_PATH);
}

module.exports = {
  extractPortfolioSummary,
  readOutputFile,
  locatePortfolioSection,
  parsePortfolioEntries,
  writePortfolioJSON
};
