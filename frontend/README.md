# HealthMate – Health ka Smart Dost

A Next.js MVP for health report management and vitals tracking.

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Features

- 📄 Upload and view health reports (PDF/Images)
- 🤖 AI-powered report analysis with English/Roman Urdu support
- 📊 Track daily vitals (Blood Pressure, Sugar, Weight)
- 📱 Responsive design with Tailwind CSS
- 💾 Local storage for vitals data

## Tech Stack

- Next.js 14 (Pages Router)
- TypeScript
- Tailwind CSS
- React Hook Form
- Axios
- Formidable

## Project Structure

```
src/
├── components/
│   ├── Layout.tsx          # Main layout wrapper
│   ├── Upload.tsx          # File upload component
│   └── VitalsForm.tsx      # Vitals recording form
├── pages/
│   ├── api/
│   │   ├── upload.ts       # File upload API
│   │   └── ai-summary.ts   # Mock AI analysis API
│   ├── report/
│   │   └── [id].tsx        # Report viewer page
│   ├── _app.tsx            # App wrapper
│   └── index.tsx           # Dashboard
└── styles/
    └── globals.css         # Global styles
```

## Usage

1. **Dashboard**: View recent vitals and reports
2. **Upload**: Upload health reports (PDF/Images)
3. **Vitals**: Record daily health metrics
4. **Reports**: View uploaded reports with AI analysis
5. **AI Summary**: Get intelligent insights in English or Roman Urdu

## Development

The project uses mock APIs for demonstration. In production, you would integrate with:
- Real AI/ML services for report analysis
- Database for persistent storage
- Authentication system
- Cloud storage for file uploads
