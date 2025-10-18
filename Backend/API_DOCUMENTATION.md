# 📚 DocuSenseAI API Documentation

Complete API reference for all endpoints.

## 🔐 Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

---

## Auth Endpoints

### Register User
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Login
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "preferences": {
      "language": "en",
      "theme": "light"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Get User Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user",
    "preferences": {
      "language": "en",
      "theme": "light"
    },
    "lastLogin": "2025-01-17T10:30:00.000Z",
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

### Update Profile
```http
PUT /api/auth/profile
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "John Updated",
  "preferences": {
    "language": "hi",
    "theme": "dark"
  }
}
```

---

## Upload Endpoints

### Upload Single Document
```http
POST /api/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
- `document`: File (PDF, JPG, PNG - max 20MB)

**Response (201):**
```json
{
  "success": true,
  "message": "Document uploaded successfully and is being processed",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "filename": "invoice.pdf",
    "status": "processing"
  }
}
```

### Batch Upload
```http
POST /api/upload/batch
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Form Data:**
- `documents`: Multiple files (max 10 files)

**Response (201):**
```json
{
  "success": true,
  "message": "3 documents uploaded and are being processed",
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "filename": "invoice1.pdf",
      "status": "processing"
    },
    {
      "id": "507f1f77bcf86cd799439012",
      "filename": "invoice2.pdf",
      "status": "processing"
    }
  ]
}
```

---

## Document Endpoints

### Get All Documents
```http
GET /api/docs?status=processed&page=1&limit=10&sort=-createdAt
Authorization: Bearer <token>
```

**Query Parameters:**
- `status` (optional): Filter by status (processing, processed, pending, review, approved, rejected)
- `type` (optional): Filter by document type
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `sort` (optional): Sort field (default: -createdAt)

**Response (200):**
```json
{
  "success": true,
  "count": 10,
  "total": 45,
  "page": 1,
  "pages": 5,
  "data": [
    {
      "id": "507f1f77bcf86cd799439011",
      "type": "Invoice",
      "vendor": "Acme Corp",
      "date": "2025-10-10",
      "confidence": 95,
      "status": "processed",
      "thumbnail": null,
      "originalName": "invoice.pdf",
      "createdAt": "2025-01-17T10:30:00.000Z"
    }
  ]
}
```

### Get Document by ID
```http
GET /api/docs/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "type": "Invoice",
    "status": "processed",
    "confidence": 95,
    "fields": [
      {
        "name": "Invoice Number",
        "value": "INV-2025-001",
        "confidence": 98,
        "category": "Finance Data"
      },
      {
        "name": "amount",
        "value": "1245.50",
        "confidence": 95,
        "category": "Finance Data"
      },
      {
        "name": "vendor",
        "value": "Acme Corp",
        "confidence": 99,
        "category": "Finance Data"
      }
    ],
    "validationReport": {
      "isValid": true,
      "errors": [],
      "warnings": [],
      "validatedAt": "2025-01-17T10:30:05.000Z"
    },
    "processingTime": 2345,
    "createdAt": "2025-01-17T10:30:00.000Z"
  }
}
```

### Update Document Status
```http
PUT /api/docs/:id/status
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "approved"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Status updated successfully",
  "data": { ... }
}
```

### Save Corrections
```http
POST /api/docs/:id/corrections
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "corrections": [
    {
      "field": "amount",
      "originalValue": "1245.50",
      "correctedValue": "1245.00"
    }
  ]
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Corrections saved successfully",
  "data": { ... }
}
```

### Export Document
```http
GET /api/docs/:id/export?format=csv
Authorization: Bearer <token>
```

**Query Parameters:**
- `format`: csv or json (default: csv)

**Response (200):**
- CSV file download or JSON data

### Delete Document
```http
DELETE /api/docs/:id
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Document deleted successfully"
}
```

### Get Audit Trail
```http
GET /api/docs/:id/audit
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "action": "Document uploaded",
      "performedBy": {
        "_id": "507f1f77bcf86cd799439011",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "timestamp": "2025-01-17T10:30:00.000Z",
      "details": {
        "originalName": "invoice.pdf",
        "fileSize": 154231
      }
    }
  ]
}
```

---

## Analytics Endpoints

### Get Analytics
```http
GET /api/analytics?days=7
Authorization: Bearer <token>
```

**Query Parameters:**
- `days` (optional): Number of days to analyze (default: 7)

**Response (200):**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalDocs": 1248,
      "pendingValidations": 23,
      "automatedRate": 94.5,
      "errorRate": 2.1
    },
    "docsPerDay": [
      { "date": "2025-01-01", "count": 45 },
      { "date": "2025-01-02", "count": 52 }
    ],
    "topVendors": [
      { "vendor": "Acme Corp", "count": 145 },
      { "vendor": "Tech Solutions", "count": 98 }
    ],
    "errorCategories": [
      { "category": "Missing Fields", "count": 12 },
      { "category": "Invalid Format", "count": 8 }
    ],
    "avgProcessingTime": [
      { "date": "2025-01-01", "time": 2.3 },
      { "date": "2025-01-02", "time": 2.1 }
    ]
  }
}
```

### Get Dashboard Stats
```http
GET /api/analytics/dashboard
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalDocs": 1248,
    "pendingValidations": 23,
    "automatedRate": 94.5,
    "errorRate": 2.1
  }
}
```

---

## Validation Rules Endpoints

### Get All Rules
```http
GET /api/rules?documentType=Invoice&isActive=true
Authorization: Bearer <token>
```

**Query Parameters:**
- `documentType` (optional): Filter by document type
- `isActive` (optional): Filter by active status

**Response (200):**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Amount Required",
      "description": "Invoice must have an amount",
      "documentType": "Invoice",
      "fieldName": "amount",
      "validationType": "required",
      "isActive": true,
      "priority": 10,
      "appliedCount": 145,
      "failedCount": 3
    }
  ]
}
```

### Create Rule
```http
POST /api/rules
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "Amount Range Validation",
  "description": "Amount must be between 0 and 1000000",
  "documentType": "Invoice",
  "fieldName": "amount",
  "validationType": "range",
  "validationConfig": {
    "min": 0,
    "max": 1000000,
    "errorMessage": "Amount must be between 0 and 1,000,000"
  },
  "priority": 5
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Rule created successfully",
  "data": { ... }
}
```

### Update Rule
```http
PUT /api/rules/:id
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "isActive": false,
  "priority": 8
}
```

### Delete Rule
```http
DELETE /api/rules/:id
Authorization: Bearer <token>
```

### Toggle Rule Status
```http
PATCH /api/rules/:id/toggle
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Rule activated successfully",
  "data": { ... }
}
```

### Test Rule
```http
POST /api/rules/test
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "rule": {
    "fieldName": "amount",
    "validationType": "range",
    "validationConfig": {
      "min": 0,
      "max": 10000
    }
  },
  "sampleData": {
    "financeData": {
      "amount": { "value": "5000" }
    }
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "passed": true,
    "errors": [],
    "warnings": []
  }
}
```

### Get Rule Statistics
```http
GET /api/rules/stats
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalRules": 15,
      "activeRules": 12,
      "totalApplied": 1453,
      "totalFailed": 87
    },
    "rulesByType": [
      { "type": "required", "count": 5 },
      { "type": "range", "count": 3 },
      { "type": "pattern", "count": 4 }
    ]
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Please provide all required fields"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authorized, no token"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "Not authorized to access this resource"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Resource not found"
}
```

### 500 Server Error
```json
{
  "success": false,
  "message": "Internal server error",
  "stack": "..." // Only in development
}
```

---

## Validation Types

### Available Validation Types

1. **required**: Field must exist and not be empty
2. **pattern**: Field must match regex pattern
3. **range**: Numeric field must be within min/max
4. **minLength**: String must have minimum length
5. **maxLength**: String must have maximum length
6. **email**: Field must be valid email
7. **date**: Field must be valid date
8. **number**: Field must be numeric
9. **currency**: Field must be valid currency format
10. **custom**: Custom validation function

---

## Rate Limits

- **Authentication**: 5 requests per minute
- **Upload**: 10 files per hour per user
- **API Calls**: 100 requests per minute per user

---

## Webhook Support (Future)

Coming soon: Real-time notifications via webhooks when documents are processed.

---

## Support

For API issues or questions, contact support or create an issue on GitHub.
