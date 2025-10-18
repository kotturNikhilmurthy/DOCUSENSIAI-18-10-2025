import fs from 'fs/promises';
import pdfParse from 'pdf-parse';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function testPDF() {
  try {
    console.log('🔍 Testing PDF parsing...\n');
    
    // Find a PDF file in uploads directory
    const uploadsDir = path.join(__dirname, 'uploads');
    const files = await fs.readdir(uploadsDir);
    const pdfFiles = files.filter(f => f.toLowerCase().endsWith('.pdf'));
    
    if (pdfFiles.length === 0) {
      console.log('❌ No PDF files found in uploads directory');
      console.log('📁 Uploads directory:', uploadsDir);
      console.log('📋 Files in directory:', files);
      return;
    }
    
    console.log(`✅ Found ${pdfFiles.length} PDF file(s)`);
    const pdfPath = path.join(uploadsDir, pdfFiles[0]);
    console.log(`📄 Testing with: ${pdfPath}\n`);
    
    // Check if file exists
    await fs.access(pdfPath);
    console.log('✅ File exists');
    
    // Read file
    const dataBuffer = await fs.readFile(pdfPath);
    console.log(`✅ File read successfully: ${dataBuffer.length} bytes\n`);
    
    // Parse PDF
    console.log('🔄 Parsing PDF...');
    const pdfData = await pdfParse(dataBuffer);
    
    console.log('\n✅ PDF parsed successfully!');
    console.log(`📄 Pages: ${pdfData.numpages}`);
    console.log(`📝 Text length: ${pdfData.text.length} characters`);
    console.log(`\n--- First 500 characters ---`);
    console.log(pdfData.text.substring(0, 500));
    console.log(`\n--- PDF Info ---`);
    console.log(JSON.stringify(pdfData.info, null, 2));
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('Stack:', error.stack);
  }
}

testPDF();
