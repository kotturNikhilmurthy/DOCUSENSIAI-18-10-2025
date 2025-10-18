# DocuSenseAI Backend

Backend API for DocuSenseAI - An intelligent document processing system for HR & Finance documents.

## 🎯 Features

- **Document Upload & Processing**: OCR-based text extraction from PDF, JPG, PNG files
- **Smart Field Extraction**: Automated extraction of employee and finance data
- **Validation Engine**: Rule-based validation with custom rules support
- **Analytics Dashboard**: Comprehensive analytics and statistics
- **Audit Trail**: Complete history tracking for all documents
- **JWT Authentication**: Secure user authentication and authorization
- **MongoDB Integration**: Scalable document storage with Mongoose ODM

## 🛠️ Tech Stack

- **Node.js** + **Express.js** - REST API framework
- **MongoDB Atlas** - Cloud database via Mongoose
- **Tesseract.js** - OCR text extraction
- **Multer** - File upload handling
- **JWT** - Authentication & authorization
- **Joi** - Data validation
- **Bcrypt** - Password hashing
- **pdf-parse** - PDF text extraction

## 📁 Project Structure

```
Backend/
├── server.js                 # Main server file
├── config/
│   └── db.js                 # MongoDB connection
├── routes/
│   ├── authRoutes.js         # Authentication routes
│   ├── uploadRoutes.js       # File upload routes
│   ├── documentRoutes.js     # Document management
│   ├── analyticsRoutes.js    # Analytics endpoints
│   └── rulesRoutes.js        # Validation rules
├── controllers/
│   ├── authController.js     # Auth logic
│   ├── uploadController.js   # Upload & processing
│   ├── documentController.js # Document CRUD
│   ├── analyticsController.js# Analytics data
│   └── rulesController.js    # Rules management
├── models/
│   ├── User.js              # User schema
│   ├── Document.js          # Document schema
│   └── Rule.js              # Validation rule schema
├── middleware/
│   ├── authMiddleware.js    # JWT verification
│   ├── errorMiddleware.js   # Error handling
│   └── uploadMiddleware.js  # Multer config
├── utils/
│   ├── ocrProcessor.js      # Tesseract OCR
│   ├── parser.js            # Field extraction
│   └── validator.js         # Validation logic
└── uploads/                 # Uploaded files directory
```

## 🚀 Quick Start

### 1. Installation

```bash
cd Backend
npm install
```

### 2. Environment Setup

Create a `.env` file in the Backend directory:

```env
PORT=5000
NODE_ENV=development

# MongoDB Atlas connection string
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/docusense?retryWrites=true&w=majority

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# CORS Settings
CORS_ORIGIN=http://localhost:5173

# File Upload Limit (20MB)
MAX_FILE_SIZE=20971520
```

### 3. MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user
4. Whitelist your IP address (or use 0.0.0.0/0 for all IPs)
5. Get your connection string and add it to `.env`

### 4. Run Development Server

```bash
npm run dev
```

Server will start at `http://localhost:5000`

### 5. Run Production Server

```bash
npm start
```

## 📡 API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register` | Register new user | Public |
| POST | `/login` | Login user | Public |
| GET | `/profile` | Get user profile | Private |
| PUT | `/profile` | Update profile | Private |
| GET | `/users` | Get all users | Admin |

### Upload (`/api/upload`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/` | Upload single document | Private |
| POST | `/batch` | Upload multiple documents | Private |

### Documents (`/api/docs`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get all documents | Private |
| GET | `/:id` | Get document by ID | Private |
| DELETE | `/:id` | Delete document | Private |
| PUT | `/:id/status` | Update status | Private |
| POST | `/:id/corrections` | Save corrections | Private |
| GET | `/:id/export` | Export document (CSV/JSON) | Private |
| GET | `/:id/audit` | Get audit trail | Private |

### Analytics (`/api/analytics`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get analytics data | Private |
| GET | `/dashboard` | Get dashboard stats | Private |
| GET | `/admin` | Get admin analytics | Admin |

### Validation Rules (`/api/rules`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | Get all rules | Private |
| POST | `/` | Create new rule | Private |
| GET | `/:id` | Get rule by ID | Private |
| PUT | `/:id` | Update rule | Private |
| DELETE | `/:id` | Delete rule | Private |
| PATCH | `/:id/toggle` | Toggle rule status | Private |
| POST | `/test` | Test rule with sample data | Private |
| GET | `/stats` | Get rule statistics | Private |

## 📝 API Usage Examples

### Register User

```bash
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Login

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response:
{
  "success": true,
  "data": {
    "_id": "...",
    "name": "John Doe",
    "email": "john@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### Upload Document

```bash
POST /api/upload
Authorization: Bearer <token>
Content-Type: multipart/form-data

document: <file>
```

### Get Documents

```bash
GET /api/docs?status=processed&page=1&limit=10
Authorization: Bearer <token>
```

### Export Document

```bash
GET /api/docs/:id/export?format=csv
Authorization: Bearer <token>
```

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## 📊 Document Processing Flow

1. **Upload**: User uploads document via `/api/upload`
2. **OCR Processing**: Tesseract extracts text from PDF/image
3. **Field Extraction**: Parser identifies employee/finance fields
4. **Validation**: Rules engine validates extracted data
5. **Storage**: Document saved to MongoDB with metadata
6. **Status Update**: Document status set based on confidence
7. **Audit Trail**: All actions logged for tracking

## 🎨 Supported Document Types

- **Invoice**: Invoice number, amount, vendor, dates
- **Payslip**: Employee details, salary information
- **Purchase Order**: PO number, items, amounts
- **Receipt**: Transaction details, amounts
- **Employee Form**: Personal and employment information

## 🔧 Configuration

### File Upload Limits

Default: 20MB per file
Supported formats: PDF, JPG, JPEG, PNG

Modify in `.env`:
```env
MAX_FILE_SIZE=20971520
```

### CORS Configuration

Configure allowed origins in `.env`:
```env
CORS_ORIGIN=http://localhost:5173,https://yourdomain.com
```

## 🚢 Deployment

### Deploy to Render

1. Create account at [Render.com](https://render.com)

2. Create new **Web Service**

3. Connect your GitHub repository

4. Configure:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node

5. Add environment variables:
   ```
   NODE_ENV=production
   MONGO_URI=<your_mongodb_atlas_uri>
   JWT_SECRET=<your_secret_key>
   CORS_ORIGIN=https://your-frontend-url.vercel.app
   ```

6. Deploy!

### Deploy to Railway

1. Create account at [Railway.app](https://railway.app)

2. Create new project from GitHub repo

3. Add environment variables in Railway dashboard

4. Railway auto-detects Node.js and deploys

### MongoDB Atlas Production Setup

1. Update Network Access:
   - Add `0.0.0.0/0` for all IPs (or specific Render/Railway IPs)

2. Create production database

3. Update connection string in environment variables

## 🧪 Testing

### Test OCR Processing

Upload a test document:
```bash
curl -X POST http://localhost:5000/api/upload \
  -H "Authorization: Bearer <token>" \
  -F "document=@/path/to/invoice.pdf"
```

### Test Validation Rules

Create a rule:
```bash
POST /api/rules
Authorization: Bearer <token>

{
  "name": "Amount Required",
  "fieldName": "amount",
  "validationType": "required",
  "documentType": "Invoice"
}
```

## 📈 Performance

- **OCR Processing**: 2-5 seconds per document
- **PDF Parsing**: 1-2 seconds
- **Field Extraction**: < 100ms
- **Validation**: < 50ms

## 🐛 Troubleshooting

### MongoDB Connection Error
- Verify connection string in `.env`
- Check IP whitelist in MongoDB Atlas
- Ensure network connectivity

### File Upload Error
- Check file size limits
- Verify file type is supported
- Ensure `uploads/` directory exists

### OCR Low Accuracy
- Use higher quality images
- Ensure text is clear and readable
- Try PDF instead of scanned images

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [MongoDB Atlas Guide](https://docs.atlas.mongodb.com/)
- [Tesseract.js Documentation](https://tesseract.projectnaptha.com/)
- [JWT.io](https://jwt.io/)

## 🤝 Integration with Frontend

Update frontend API configuration in `docu-sense-aura-main/src/utils/api.ts`:

```typescript
const api = axios.create({
  baseURL: 'https://your-backend.onrender.com/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

## 📄 License

MIT License

## 👥 Support

For issues and questions, please create an issue in the repository.

---

**Built with ❤️ for DocuSenseAI**
