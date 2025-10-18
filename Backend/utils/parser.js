/**
 * Parse extracted text and identify HR and Finance fields
 */

/**
 * Extract employee information from text
 */
export const parseEmployeeInfo = (text) => {
  const employeeInfo = {};

  // Employee Name patterns
  const namePatterns = [
    /(?:Employee Name|Name|Employee)[\s:]+([A-Z][a-z]+(?:\s[A-Z][a-z]+)+)/i,
    /Name[\s:]+([A-Z][a-z]+(?:\s[A-Z][a-z]+)+)/i,
  ];

  // Employee ID patterns
  const idPatterns = [
    /(?:Employee ID|EMP ID|ID|Employee No)[\s:]+([A-Z0-9-]+)/i,
    /(?:Employee|EMP)[\s:]+([\dA-Z]{4,})/i,
  ];

  // Email patterns
  const emailPattern = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/;

  // Department patterns
  const deptPatterns = [
    /(?:Department|Dept)[\s:]+([A-Za-z\s&]+?)(?:\n|$)/i,
  ];

  // Designation patterns
  const designationPatterns = [
    /(?:Designation|Position|Title)[\s:]+([A-Za-z\s]+?)(?:\n|$)/i,
  ];

  // Extract name
  for (const pattern of namePatterns) {
    const match = text.match(pattern);
    if (match) {
      employeeInfo.name = {
        value: match[1].trim(),
        confidence: 85,
      };
      break;
    }
  }

  // Extract ID
  for (const pattern of idPatterns) {
    const match = text.match(pattern);
    if (match) {
      employeeInfo.employeeId = {
        value: match[1].trim(),
        confidence: 90,
      };
      break;
    }
  }

  // Extract email
  const emailMatch = text.match(emailPattern);
  if (emailMatch) {
    employeeInfo.email = {
      value: emailMatch[1],
      confidence: 95,
    };
  }

  // Extract department
  for (const pattern of deptPatterns) {
    const match = text.match(pattern);
    if (match) {
      employeeInfo.department = {
        value: match[1].trim(),
        confidence: 80,
      };
      break;
    }
  }

  // Extract designation
  for (const pattern of designationPatterns) {
    const match = text.match(pattern);
    if (match) {
      employeeInfo.designation = {
        value: match[1].trim(),
        confidence: 80,
      };
      break;
    }
  }

  return employeeInfo;
};

/**
 * Extract finance data from text
 */
export const parseFinanceData = (text) => {
  const financeData = {};

  // Invoice number patterns
  const invoicePatterns = [
    /(?:Invoice No|Invoice Number|Invoice #|INV)[\s:]+([A-Z0-9-]+)/i,
    /(?:Invoice)[\s:]+([A-Z]{3}-\d{4}-\d{3})/i,
  ];

  // Amount patterns
  const amountPatterns = [
    /(?:Total Amount|Total|Amount)[\s:]+\$?([0-9,]+\.?\d{0,2})/i,
    /\$\s?([0-9,]+\.\d{2})/,
  ];

  // Currency patterns
  const currencyPattern = /(?:Currency)[\s:]+([A-Z]{3})/i;

  // Date patterns
  const datePatterns = [
    /(?:Date|Invoice Date)[\s:]+(\d{4}-\d{2}-\d{2})/i,
    /(?:Date)[\s:]+(\d{2}\/\d{2}\/\d{4})/i,
    /(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4})/i,
  ];

  // Due date patterns
  const dueDatePatterns = [
    /(?:Due Date)[\s:]+(\d{4}-\d{2}-\d{2})/i,
    /(?:Due)[\s:]+(\d{2}\/\d{2}\/\d{4})/i,
  ];

  // Vendor patterns
  const vendorPatterns = [
    /(?:Vendor|Supplier|From|Bill From)[\s:]+([A-Za-z\s&.,]+?)(?:\n|$)/i,
  ];

  // Tax patterns
  const taxPatterns = [
    /(?:Tax|GST|VAT)[\s:]+\$?([0-9,]+\.?\d{0,2})/i,
  ];

  // Extract invoice number
  for (const pattern of invoicePatterns) {
    const match = text.match(pattern);
    if (match) {
      financeData.invoiceNumber = {
        value: match[1].trim(),
        confidence: 90,
      };
      break;
    }
  }

  // Extract amount
  for (const pattern of amountPatterns) {
    const match = text.match(pattern);
    if (match) {
      financeData.amount = {
        value: match[1].replace(/,/g, ''),
        confidence: 88,
      };
      break;
    }
  }

  // Extract currency
  const currencyMatch = text.match(currencyPattern);
  if (currencyMatch) {
    financeData.currency = {
      value: currencyMatch[1],
      confidence: 95,
    };
  } else {
    // Default to USD if dollar sign found
    if (text.includes('$')) {
      financeData.currency = {
        value: 'USD',
        confidence: 70,
      };
    }
  }

  // Extract date
  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      financeData.date = {
        value: match[1],
        confidence: 85,
      };
      break;
    }
  }

  // Extract due date
  for (const pattern of dueDatePatterns) {
    const match = text.match(pattern);
    if (match) {
      financeData.dueDate = {
        value: match[1],
        confidence: 85,
      };
      break;
    }
  }

  // Extract vendor
  for (const pattern of vendorPatterns) {
    const match = text.match(pattern);
    if (match) {
      financeData.vendor = {
        value: match[1].trim(),
        confidence: 80,
      };
      break;
    }
  }

  // Extract tax
  for (const pattern of taxPatterns) {
    const match = text.match(pattern);
    if (match) {
      financeData.taxAmount = {
        value: match[1].replace(/,/g, ''),
        confidence: 85,
      };
      break;
    }
  }

  return financeData;
};

/**
 * Classify document type based on content
 */
export const classifyDocumentType = (text) => {
  const lowerText = text.toLowerCase();

  if (lowerText.includes('invoice') || lowerText.includes('bill')) {
    return { type: 'Invoice', confidence: 90 };
  }
  
  if (lowerText.includes('payslip') || lowerText.includes('salary slip') || lowerText.includes('pay stub')) {
    return { type: 'Payslip', confidence: 90 };
  }
  
  if (lowerText.includes('purchase order') || lowerText.includes('p.o.')) {
    return { type: 'Purchase Order', confidence: 85 };
  }
  
  if (lowerText.includes('receipt')) {
    return { type: 'Receipt', confidence: 85 };
  }
  
  if (lowerText.includes('employee') && (lowerText.includes('form') || lowerText.includes('application'))) {
    return { type: 'Employee Form', confidence: 80 };
  }

  return { type: 'Other', confidence: 50 };
};

/**
 * Calculate overall confidence score
 */
export const calculateOverallConfidence = (employeeInfo, financeData, ocrConfidence) => {
  const fields = { ...employeeInfo, ...financeData };
  const fieldConfidences = Object.values(fields)
    .filter(field => field && field.confidence)
    .map(field => field.confidence);

  if (fieldConfidences.length === 0) {
    return Math.round(ocrConfidence * 0.5); // Lower confidence if no fields extracted
  }

  const avgFieldConfidence = fieldConfidences.reduce((sum, conf) => sum + conf, 0) / fieldConfidences.length;
  
  // Weighted average: 60% field extraction, 40% OCR
  return Math.round(avgFieldConfidence * 0.6 + ocrConfidence * 0.4);
};

/**
 * Main parser function
 */
export const parseDocument = (text, ocrConfidence = 85) => {
  const employeeInfo = parseEmployeeInfo(text);
  const financeData = parseFinanceData(text);
  const documentType = classifyDocumentType(text);
  const overallConfidence = calculateOverallConfidence(employeeInfo, financeData, ocrConfidence);

  return {
    employeeInfo,
    financeData,
    documentType: documentType.type,
    confidence: overallConfidence,
  };
};

export default {
  parseEmployeeInfo,
  parseFinanceData,
  classifyDocumentType,
  calculateOverallConfidence,
  parseDocument,
};
