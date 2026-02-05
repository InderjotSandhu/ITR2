const { PDFParse: pdfParse } = require('pdf-parse');
const fs = require('fs');
const path = require('path');

// Configuration
const INPUT_DIR = path.join(__dirname, '../input');
const OUTPUT_DIR = path.join(__dirname, '../output');
const PASSWORD = '123456';

async function convertPdfToText() {
  try {
    // Find PDF file in input directory
    if (!fs.existsSync(INPUT_DIR)) {
      console.error(`✗ Input directory not found: ${INPUT_DIR}`);
      process.exit(1);
    }
    
    const files = fs.readdirSync(INPUT_DIR);
    const pdfFiles = files.filter(f => f.toLowerCase().endsWith('.pdf'));
    
    if (pdfFiles.length === 0) {
      console.error(`✗ No PDF file found in ${INPUT_DIR}`);
      console.error('  Please place your CAS PDF file in the input/ folder');
      process.exit(1);
    }
    
    if (pdfFiles.length > 1) {
      console.warn(`⚠ Multiple PDF files found. Using: ${pdfFiles[0]}`);
    }
    
    const PDF_PATH = path.join(INPUT_DIR, pdfFiles[0]);
    const TEXT_PATH = path.join(OUTPUT_DIR, 'output.txt');
    
    console.log(`📄 Processing: ${pdfFiles[0]}`);
    
    // Read PDF file
    if (!fs.existsSync(PDF_PATH)) {
      console.error(`✗ File not found: ${PDF_PATH}`);
      process.exit(1);
    }
    const pdfBuffer = fs.readFileSync(PDF_PATH);

    // Initialize parser with data and password, then load document
    const parser = new pdfParse({ data: pdfBuffer, password: PASSWORD });
    await parser.load();

    // Get document info (including total pages)
    const info = await parser.getInfo();
    console.log(`✓ PDF parsed successfully. Total pages: ${info.total}`);

    // Extract text from entire PDF
    let content = '';
    
    // Add header info
    content += `=== PDF CONTENT EXTRACTION ===\n`;
    content += `Total Pages: ${info.total}\n`;
    content += `Extraction Date: ${new Date().toLocaleString()}\n`;
    content += `${'='.repeat(50)}\n\n`;

    // Extract text from the document
    const textResult = await parser.getText();
    content += textResult.text;

    // Ensure output directory exists
    if (!fs.existsSync(OUTPUT_DIR)) {
      fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }

    // Write to text file
    fs.writeFileSync(TEXT_PATH, content, 'utf8');
    console.log(`✓ Text file created successfully: ${TEXT_PATH}`);
    console.log(`✓ File size: ${(fs.statSync(TEXT_PATH).size / 1024).toFixed(2)} KB`);

  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

// Run the conversion
convertPdfToText();