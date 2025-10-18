# DocuSenseAI - Intelligent Document Processing

A modern, AI-powered document processing system for HR & Finance built with React, TypeScript, and Tailwind CSS.

## 🚀 Features

- **Smart Document Upload** - Drag-and-drop interface with real-time processing
- **AI Field Extraction** - Automated data extraction with confidence scoring
- **Inline Editing** - Quick corrections with inline field editing
- **Visual Rule Builder** - Create validation rules without code
- **Analytics Dashboard** - Comprehensive charts and insights
- **Audit Timeline** - Complete history of all document changes
- **Multi-language Support** - English, Hindi, Tamil
- **Dark Mode** - Light and dark theme support

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ui/             # Shadcn UI components
│   ├── Sidebar.tsx     # App navigation sidebar
│   ├── Navbar.tsx      # Top navigation bar
│   ├── StatCard.tsx    # Statistics display card
│   ├── UploadZone.tsx  # File upload component
│   └── ConfidenceBadge.tsx # Confidence score badge
├── pages/              # Application pages
│   ├── Login.tsx       # Authentication page
│   ├── Dashboard.tsx   # Main dashboard
│   ├── Upload.tsx      # Document upload & processing
│   ├── Documents.tsx   # Document list view
│   ├── Analytics.tsx   # Analytics and charts
│   ├── Rules.tsx       # Rule builder
│   ├── Audit.tsx       # Audit trail
│   └── Settings.tsx    # User settings
├── utils/
│   └── api.ts          # API utilities and mock data
├── assets/             # Images and static files
└── App.tsx             # Main app component with routing
```

## 🎨 Design System

### Color Palette
- **Primary**: `#007BFF` - Brand blue
- **Accent Teal**: `#22c1c3` - Secondary actions
- **Accent Violet**: `#6c63ff` - Highlights
- **Success**: `#28a745` - Positive states
- **Warning**: `#ffb020` - Caution states
- **Destructive**: `#e53e3e` - Error states

### Design Tokens
All colors, spacing, and styling are defined in:
- `src/index.css` - CSS variables and design tokens
- `tailwind.config.ts` - Tailwind theme configuration

## 🛠️ Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Recharts** - Data visualization
- **React Router** - Navigation
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **Shadcn UI** - Component library

## 📦 Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🔌 API Integration

The app currently uses mock data from `src/utils/api.ts`. To connect to your backend:

1. Update the `baseURL` in `src/utils/api.ts`
2. Replace mock functions with actual API calls
3. Add authentication headers as needed

### API Endpoints (to implement)

```typescript
POST   /api/upload              # Upload document
GET    /api/docs                # Get all documents
GET    /api/docs/:id            # Get document by ID
POST   /api/rules               # Create validation rule
PUT    /api/rules/:id           # Update rule
DELETE /api/rules/:id           # Delete rule
GET    /api/analytics           # Get analytics data
POST   /api/corrections         # Save field corrections
POST   /api/login               # User authentication
GET    /api/audit               # Get audit logs
```

## 🎯 Key Components

### UploadZone
Drag-and-drop file upload with:
- File type validation (PDF, JPG, PNG)
- Size limit checking (20MB)
- Animated upload state
- Progress indication

### StatCard
Dashboard statistics display:
- Icon integration
- Trend indicators
- Smooth animations
- Responsive grid layout

### ConfidenceBadge
Color-coded confidence scores:
- Green (≥90%): High confidence
- Yellow (70-89%): Medium confidence
- Red (<70%): Low confidence

## 🔐 Authentication

Login page with:
- Email/password authentication
- Remember me option
- Forgot password link
- Mock authentication (replace with real auth)

## 📊 Analytics

Four chart types:
- **Area Chart**: Documents processed over time
- **Bar Chart**: Top vendors by document count
- **Pie Chart**: Error category distribution
- **Line Chart**: Average processing time

## ⚙️ Settings

User preferences:
- Account management
- Language selection
- Theme toggle (light/dark)
- API key management

## 🎨 Customization

### Changing Colors
Edit `src/index.css` to modify color tokens:

```css
:root {
  --primary: 211 100% 50%;  /* Your brand color */
  --accent-teal: 181 70% 45%;
  /* ... other colors */
}
```

### Adding New Pages
1. Create page component in `src/pages/`
2. Add route in `src/App.tsx`
3. Add navigation item in `src/components/Sidebar.tsx`

## 🚧 Future Enhancements

- [ ] Real-time document processing with WebSockets
- [ ] PDF viewer integration
- [ ] OCR for scanned documents
- [ ] Multi-file batch upload
- [ ] Advanced search and filters
- [ ] Export to CSV/Excel
- [ ] Email notifications
- [ ] User roles and permissions

## 📝 Environment Variables

Create a `.env` file (when needed):

```bash
VITE_API_URL=https://your-api.com
VITE_API_KEY=your-api-key
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Built with [Lovable](https://lovable.dev)
- UI components from [Shadcn UI](https://ui.shadcn.com)
- Icons from [Lucide](https://lucide.dev)
- Charts powered by [Recharts](https://recharts.org)

---

**Note**: This is a frontend-only implementation. Backend integration is required for production use.
