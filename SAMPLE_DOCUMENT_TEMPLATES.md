# 📄 Sample Document Templates for Testing

## 🎯 Required Document Types

Your system expects **2 main document types**:

1. **Employee Forms** (Employee Info fields)
2. **Invoices/Finance Documents** (Finance Data fields)

---

## 📋 Template 1: Employee Form / Payslip

### **Fields to Include:**

Create a document (PDF/Image) with this text visible:

```
════════════════════════════════════════════════
           EMPLOYEE INFORMATION FORM
════════════════════════════════════════════════

Employee ID: EMP12345
Full Name: John Michael Doe
Email Address: john.doe@company.com
Department: Engineering
Designation: Senior Software Engineer

Date of Joining: January 15, 2023
Reporting Manager: Jane Smith
Location: New York Office

════════════════════════════════════════════════
```

### **Sample Payslip Format:**

```
════════════════════════════════════════════════
                  PAYSLIP
           ABC Corporation Ltd.
════════════════════════════════════════════════

Employee Details:
-----------------
Employee ID: EMP98765
Name: Sarah Johnson
Email: sarah.j@abccorp.com
Department: Human Resources
Designation: HR Manager

Salary Period: October 2023
Payment Date: October 31, 2023

Basic Salary: $5,000.00
Allowances: $1,200.00
Deductions: $850.00
Net Salary: $5,350.00

════════════════════════════════════════════════
```

---

## 📋 Template 2: Invoice (Finance Document)

### **Fields to Include:**

```
════════════════════════════════════════════════
                  INVOICE
         TechVendor Solutions Inc.
════════════════════════════════════════════════

Invoice Number: INV-2023-10567
Invoice Date: October 15, 2023
Due Date: November 15, 2023

Bill To:
--------
ABC Corporation
123 Business Street
New York, NY 10001

Items:
------
1. Software License - Annual          Qty: 10    $500.00    $5,000.00
2. Technical Support Package          Qty: 1     $800.00    $800.00
3. Cloud Hosting Services             Qty: 12    $150.00    $1,800.00

                                    Subtotal:    $7,600.00
                                    Tax (10%):   $760.00
                                    Total:       $8,360.00

Currency: USD
Payment Terms: Net 30 Days

════════════════════════════════════════════════
```

### **Simple Invoice Template:**

```
════════════════════════════════════════════════
INVOICE
════════════════════════════════════════════════

From: Global Supplies Ltd.
Invoice #: INV-2024-001
Date: January 20, 2024
Due Date: February 20, 2024

To: XYZ Company

Description                    Amount
Office Supplies                $1,200.00
Shipping                       $50.00
                              ----------
Subtotal                       $1,250.00
Tax (8%)                       $100.00
                              ----------
TOTAL                          $1,350.00

Currency: USD
Payment Status: Pending

════════════════════════════════════════════════
```

---

## 🎨 How to Create Test Documents

### **Option 1: Create in Microsoft Word**

1. **Open Word** → Blank Document
2. **Copy template** from above
3. **Use clear fonts**: Arial, Calibri (12-14pt)
4. **Add structure**: Use tables, bold headers
5. **Save as PDF**: File → Save As → PDF

### **Option 2: Create in Google Docs**

1. Open Google Docs
2. Paste template
3. Format: Use Courier New or Roboto Mono
4. Download as PDF: File → Download → PDF

### **Option 3: Use Online Invoice Generators**

**Free Invoice Generators:**
- https://www.invoicegenerator.com/
- https://invoice-generator.com/
- https://www.zoho.com/invoice/free-invoice-generator.html

Fill in all fields and download as PDF.

---

## 📸 Creating Image Documents (JPG/PNG)

### **Method 1: Screenshot from PDF**
1. Create PDF using templates above
2. Open PDF
3. Take screenshot (Windows: Win + Shift + S)
4. Save as JPG or PNG

### **Method 2: Create in Paint/Photoshop**
1. Create 1000x1400px canvas (white background)
2. Add text using text tool
3. Use readable font (Arial 16-20pt)
4. Include all required fields
5. Save as JPG/PNG

### **Method 3: Print to Image**
1. Create document in Word
2. File → Print → Microsoft Print to PDF
3. Convert PDF to image using online tool
4. Or screenshot the PDF

---

## ✅ Document Quality Guidelines

### **For Best OCR Results:**

1. **Resolution**: At least 300 DPI
2. **Font Size**: 12pt or larger
3. **Font Style**: Sans-serif (Arial, Calibri, Helvetica)
4. **Contrast**: Black text on white background
5. **No Handwriting**: Typed text only
6. **Clear Layout**: Proper spacing, aligned text
7. **No Background**: Avoid colored backgrounds
8. **File Size**: 100KB - 5MB

### **Avoid:**
- ❌ Blurry images
- ❌ Rotated/skewed documents
- ❌ Handwritten text
- ❌ Low contrast (gray on gray)
- ❌ Very small fonts (<10pt)
- ❌ Decorative fonts
- ❌ Watermarks over text

---

## 📦 Complete Test Document Set

### **Upload These 6 Documents for Full Testing:**

#### **1. Employee Form 1** (EMP001)
```
Employee ID: EMP001
Name: Alice Johnson
Email: alice.j@company.com
Department: Sales
Designation: Sales Manager
```

#### **2. Employee Form 2** (EMP002)
```
Employee ID: EMP002
Name: Bob Williams
Email: bob.w@company.com
Department: Marketing
Designation: Marketing Executive
```

#### **3. Invoice 1** (TechVendor)
```
Vendor: TechVendor Solutions
Invoice Number: INV-2023-001
Amount: $5,000.00
Currency: USD
Date: October 15, 2023
Due Date: November 15, 2023
Tax Amount: $500.00
Total Amount: $5,500.00
```

#### **4. Invoice 2** (Office Supplies)
```
Vendor: Global Supplies Ltd
Invoice Number: INV-2023-002
Amount: $1,200.00
Currency: USD
Date: October 20, 2023
Due Date: November 20, 2023
Tax Amount: $96.00
Total Amount: $1,296.00
```

#### **5. Invoice 3** (Consulting Services)
```
Vendor: Consulting Partners Inc
Invoice Number: INV-2023-003
Amount: $8,500.00
Currency: USD
Date: October 25, 2023
Due Date: November 25, 2023
Tax Amount: $850.00
Total Amount: $9,350.00
```

#### **6. Payslip**
```
Employee ID: EMP003
Name: Carol Davis
Email: carol.d@company.com
Department: Finance
Designation: Financial Analyst
Basic Salary: $6,000.00
Total Deductions: $800.00
Net Pay: $5,200.00
```

---

## 🎯 Field Mapping Reference

### **Employee Fields (Your System Expects):**
| Field Name | Example Value | Required |
|------------|---------------|----------|
| `employeeId` | EMP001 | ✅ |
| `name` | John Doe | ✅ |
| `email` | john@company.com | ✅ |
| `department` | Engineering | ✅ |
| `designation` | Software Engineer | ✅ |

### **Finance Fields (Your System Expects):**
| Field Name | Example Value | Required |
|------------|---------------|----------|
| `vendor` | TechVendor Solutions | ✅ |
| `invoiceNumber` | INV-2023-001 | ✅ |
| `amount` | 5000.00 | ✅ |
| `currency` | USD | ✅ |
| `date` | 2023-10-15 | ✅ |
| `dueDate` | 2023-11-15 | ✅ |
| `taxAmount` | 500.00 | ✅ |
| `totalAmount` | 5500.00 | ✅ |

---

## 🔧 Quick Test Document Generator

### **Copy-Paste Ready Invoices:**

#### **Invoice A: High Confidence (Simple Layout)**
```
INVOICE

Vendor: ABC Corporation
Invoice Number: INV-2024-100
Invoice Date: 2024-01-15
Due Date: 2024-02-15

Amount: $3,500.00
Tax Amount: $280.00
Total Amount: $3,780.00
Currency: USD
```

#### **Invoice B: Medium Confidence (More Details)**
```
════════════════════════════════════════
           TAX INVOICE
════════════════════════════════════════

Bill From: XYZ Services Ltd.
Invoice No: INV-2024-200
Invoice Date: January 20, 2024
Due Date: February 20, 2024

Services Rendered:
- Consulting: $2,000.00
- Development: $3,000.00

Subtotal: $5,000.00
Tax (10%): $500.00
Total: $5,500.00

Currency: USD
Payment Terms: Net 30
════════════════════════════════════════
```

---

## 📊 Expected Analytics After Upload

### **After uploading these 6 documents:**

**Dashboard Stats:**
- Total Documents: 6
- Employee Forms: 3
- Invoices: 3
- Average Confidence: ~85%

**Analytics Charts:**
- **Top Vendors**: 
  - TechVendor Solutions: 1
  - Global Supplies Ltd: 1
  - Consulting Partners: 1
- **Document Types**:
  - Employee Form: 50%
  - Invoice: 50%
- **Confidence Distribution**:
  - High (90-100%): 2 docs
  - Medium (70-89%): 3 docs
  - Low (<70%): 1 doc

---

## 🚀 Testing Steps

### **Step 1: Create Documents**
1. Choose 2-3 templates above
2. Create Word/PDF documents
3. Or screenshot templates directly
4. Save as PDF, JPG, or PNG

### **Step 2: Upload**
1. Go to Upload page
2. Drag & drop or select files
3. Wait for processing (100%)
4. Check toast notification

### **Step 3: Verify Extraction**
1. Go to Documents page
2. Click document card
3. Check all tabs:
   - ✅ Employee Info (if employee doc)
   - ✅ Finance Data (if invoice)
   - ✅ Validation Report
4. Verify confidence badges show %
5. Verify all fields populated

### **Step 4: Check Analytics**
1. Go to Analytics page
2. Should see charts populated:
   - ✅ Documents Processed (timeline)
   - ✅ Top Vendors (bar chart)
   - ✅ Document Types (pie chart)
   - ✅ Confidence Distribution
   - ✅ All new charts

---

## 📥 Download Sample Documents

### **Quick Links to Sample PDFs:**

**Free Invoice Templates:**
- https://templates.invoicehome.com/invoice-template-us-neat-750px.png
- https://www.vertex42.com/ExcelTemplates/invoice-template.html

**Free Payslip Templates:**
- https://www.payslipstemplates.com/
- https://www.template.net/business/payslip/

**Or Create Your Own:**
Use the text templates in this document → Copy to Word → Save as PDF

---

## ✅ Checklist for Perfect Test Document

- [ ] Clear, typed text (not handwritten)
- [ ] Font size 12pt or larger
- [ ] Black text on white background
- [ ] All required fields included
- [ ] Proper labels (Invoice Number, Employee ID, etc.)
- [ ] Numeric values clearly formatted
- [ ] Dates in readable format (Oct 15, 2023 or 2023-10-15)
- [ ] No blur, rotation, or skew
- [ ] File size between 100KB - 5MB
- [ ] Format: PDF (best), JPG, or PNG

---

## 🎉 Ready-to-Use Template

**Save this as invoice.txt, then convert to PDF:**

```
═══════════════════════════════════════════════════════════
                         INVOICE
                  ABC Company Services
         123 Business Street, New York, NY 10001
═══════════════════════════════════════════════════════════

INVOICE NUMBER: INV-2024-12345
INVOICE DATE: January 15, 2024
DUE DATE: February 15, 2024

BILL TO:
Client Name
456 Client Street
Los Angeles, CA 90001

═══════════════════════════════════════════════════════════

ITEM DESCRIPTION                       QTY    RATE      AMOUNT
───────────────────────────────────────────────────────────
Professional Services                   40   $150.00   $6,000.00
Software License                         5   $200.00   $1,000.00
Support & Maintenance                    1   $500.00     $500.00

───────────────────────────────────────────────────────────
                                      SUBTOTAL    $7,500.00
                                      TAX (8%)      $600.00
───────────────────────────────────────────────────────────
                                   TOTAL AMOUNT    $8,100.00
═══════════════════════════════════════════════════════════

CURRENCY: USD
PAYMENT TERMS: Net 30 Days
PAYMENT METHOD: Bank Transfer

Thank you for your business!
═══════════════════════════════════════════════════════════
```

---

**Copy any template above, create a PDF, and upload to test your system!** 🚀
