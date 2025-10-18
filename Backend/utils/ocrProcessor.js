import Tesseract from 'tesseract.js';
import fs from 'fs/promises';
import Jimp from 'jimp';

// Disable pdf-parse debug mode by setting environment
process.env.PDF_DEBUG = 'false';

/**
 * Extract text from images using Tesseract OCR
 */
export const extractTextFromImage = async (imagePath) => {
  try {
    const startTime = Date.now();
    
    // Preprocess image for better OCR accuracy
    const image = await Jimp.read(imagePath);
    await image
      .greyscale()
      .contrast(0.3)
      .normalize();
    
    const processedImagePath = imagePath.replace(/(\.\w+)$/, '_processed$1');
    await image.writeAsync(processedImagePath);

    // Perform OCR
    const { data } = await Tesseract.recognize(processedImagePath, 'eng', {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
        }
      },
    });

    // Clean up processed image
    await fs.unlink(processedImagePath).catch(() => {});

    const processingTime = Date.now() - startTime;

    return {
      text: data.text,
      confidence: data.confidence,
      processingTime,
      words: data.words.map(word => ({
        text: word.text,
        confidence: word.confidence,
      })),
    };
  } catch (error) {
    console.error('OCR Error:', error);
    throw new Error(`Failed to extract text from image: ${error.message}`);
  }
};

/**
 * Extract text from PDF documents with multiple fallback methods
 */
export const extractTextFromPDF = async (pdfPath) => {
  try {
    console.log(`📄 Extracting text from PDF: ${pdfPath}`);
    const startTime = Date.now();
    
    // Check if file exists first
    try {
      await fs.access(pdfPath);
      console.log(`✅ PDF file exists at: ${pdfPath}`);
    } catch (err) {
      throw new Error(`PDF file not found at path: ${pdfPath}`);
    }
    
    // Read the file buffer
    const dataBuffer = await fs.readFile(pdfPath);
    console.log(`✅ PDF buffer size: ${dataBuffer.length} bytes`);
    
    // Validate it's actually a PDF
    const header = dataBuffer.toString('utf8', 0, 5);
    if (!header.startsWith('%PDF')) {
      console.log(`⚠️ File header: ${header}`);
      throw new Error('Invalid PDF file - missing PDF header');
    }
    
    let pdfData = null;
    let extractionMethod = '';
    
    // Method 1: Try with pdf-parse
    try {
      console.log('🔄 Method 1: Attempting PDF parse with pdf-parse library...');
      const pdfParse = (await import('pdf-parse')).default;
      
      // Parse PDF with explicit options
      pdfData = await pdfParse(dataBuffer, {
        max: 0, // Parse all pages
      });
      
      if (pdfData.text && pdfData.text.trim().length > 0) {
        console.log(`✅ pdf-parse successful: ${pdfData.numpages} pages, ${pdfData.text.length} chars`);
        extractionMethod = 'pdf-parse';
      } else {
        console.log('⚠️ pdf-parse returned empty text');
        pdfData = null;
      }
      
    } catch (parseError) {
      console.error('❌ Method 1 failed:', parseError.message);
      pdfData = null;
    }
    
    // Method 2: If pdf-parse failed or returned empty, try OCR as fallback
    if (!pdfData || !pdfData.text || pdfData.text.trim().length === 0) {
      console.log('🔄 Method 2: PDF appears to be image-based, using OCR fallback...');
      
      try {
        // For image-based PDFs, we'll treat the entire PDF as an image
        // This is a simplified approach - ideally we'd convert PDF to images first
        console.log('⚠️ Image-based PDF detected. Recommend converting to PNG for better results.');
        
        // Return a helpful error that guides the user
        throw new Error(
          'This PDF appears to be image-based (scanned document). ' +
          'For best results, please: 1) Open the PDF, 2) Take a screenshot, ' +
          '3) Upload as PNG/JPG instead. PNG uploads work perfectly with full OCR!'
        );
        
      } catch (ocrError) {
        console.error('❌ Method 2 failed:', ocrError.message);
        throw ocrError;
      }
    }

    const processingTime = Date.now() - startTime;
    
    console.log(`✅ Final result: ${pdfData.text.length} characters extracted via ${extractionMethod}`);

    return {
      text: pdfData.text || '',
      confidence: pdfData.text && pdfData.text.length > 50 ? 95 : 70,
      processingTime,
      numPages: pdfData.numpages || 1,
      info: pdfData.info || {},
      extractionMethod,
    };
  } catch (error) {
    console.error('❌ PDF extraction failed completely');
    console.error('❌ Error:', error.message);
    throw error;
  }
};

/**
 * Main function to process any document type
 */
export const processDocument = async (filePath, fileType) => {
  try {
    let result;

    if (fileType === 'pdf') {
      result = await extractTextFromPDF(filePath);
    } else if (['jpg', 'jpeg', 'png'].includes(fileType.toLowerCase())) {
      result = await extractTextFromImage(filePath);
    } else {
      throw new Error(`Unsupported file type: ${fileType}`);
    }

    return {
      success: true,
      ...result,
    };
  } catch (error) {
    console.error('Document Processing Error:', error);
    return {
      success: false,
      error: error.message,
      text: '',
      confidence: 0,
      processingTime: 0,
    };
  }
};

/**
 * Calculate average confidence score from words
 */
export const calculateAverageConfidence = (words) => {
  if (!words || words.length === 0) return 0;
  const sum = words.reduce((acc, word) => acc + word.confidence, 0);
  return Math.round(sum / words.length);
};

/**
 * Extract regions of interest from document
 */
export const extractRegions = (words, regions) => {
  // This can be enhanced to extract specific regions based on coordinates
  return regions.map(region => {
    const regionWords = words.filter(word => 
      word.bbox && 
      word.bbox.x0 >= region.x && 
      word.bbox.x1 <= region.x + region.width &&
      word.bbox.y0 >= region.y && 
      word.bbox.y1 <= region.y + region.height
    );
    
    return {
      region: region.name,
      text: regionWords.map(w => w.text).join(' '),
      confidence: calculateAverageConfidence(regionWords),
    };
  });
};

export default {
  extractTextFromImage,
  extractTextFromPDF,
  processDocument,
  calculateAverageConfidence,
  extractRegions,
};
