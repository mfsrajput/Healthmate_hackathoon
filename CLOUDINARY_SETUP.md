# Cloudinary AI Integration Setup

This guide will help you set up Cloudinary AI for medical report analysis in your HealthMate application.

## What is Cloudinary AI?

Cloudinary provides powerful AI capabilities including:
- **OCR (Optical Character Recognition)** - Extract text from images and PDFs
- **Image Analysis** - Automatic tagging and categorization
- **Text Extraction** - Convert medical reports to analyzable text
- **AI-Powered Analysis** - Generate insights from medical data

## Step 1: Create Cloudinary Account

1. Go to [Cloudinary Console](https://cloudinary.com/console)
2. Sign up for a free account (includes 25 credits/month)
3. Verify your email address

## Step 2: Get Your API Credentials

1. After logging in, you'll see your **Cloud Name**, **API Key**, and **API Secret**
2. Copy these values - you'll need them for the .env file

## Step 3: Configure Environment Variables

Update your `backend/.env` file with your Cloudinary credentials:

```env
# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your-cloud-name-here
CLOUDINARY_API_KEY=your-api-key-here
CLOUDINARY_API_SECRET=your-api-secret-here

# Other existing configurations...
PORT=5000
FRONTEND_URL=http://localhost:3000
JWT_SECRET=your-super-secret-jwt-key-change-in-production-2024
```

## Step 4: Test the Integration

1. **Start the backend server:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Check the health endpoint:**
   ```bash
   curl http://localhost:5000/api/health
   ```
   
   You should see:
   ```json
   {
     "status": "OK",
     "message": "HealthMate Backend is running",
     "aiService": {
       "name": "Cloudinary AI",
       "status": "Available",
       "features": ["OCR", "Text Extraction", "Medical Analysis"]
     }
   }
   ```

## Step 5: Test Medical Report Analysis

1. **Start the frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

2. **Upload a medical report:**
   - Go to `http://localhost:3000`
   - Login/Register
   - Upload a medical report (image or PDF)
   - Click "View Report" to see the AI analysis

## Features

### OCR Text Extraction
- Automatically extracts text from medical reports
- Supports images (JPG, PNG) and PDFs
- Handles various medical report formats

### Medical Value Analysis
- Extracts blood pressure, glucose, cholesterol levels
- Identifies hemoglobin, blood cell counts
- Analyzes other medical parameters

### Multi-language Support
- English and Urdu analysis
- Automatic translation capabilities
- Localized medical terminology

### Smart Fallbacks
- Uses mock data if Cloudinary is not configured
- Graceful error handling
- Automatic retry mechanisms

## API Endpoints

### Health Check
```
GET /api/health
```
Returns Cloudinary AI service status

### AI Analysis
```
POST /api/ai-summary
Authorization: Bearer <token>
Content-Type: application/json

{
  "id": "report_filename",
  "lang": "en" // or "ur"
}
```

## Troubleshooting

### Common Issues

1. **"Cloudinary not configured" error:**
   - Check your .env file has correct credentials
   - Restart the server after updating .env
   - Verify credentials in Cloudinary console

2. **"Could not extract text" error:**
   - Ensure the uploaded file is readable
   - Check if the file format is supported
   - Try with a different medical report

3. **API rate limits:**
   - Free tier includes 25 credits/month
   - Upgrade plan for higher limits
   - Monitor usage in Cloudinary console

### Debug Mode

Enable debug logging by setting:
```env
NODE_ENV=development
```

## Pricing

- **Free Tier:** 25 credits/month
- **Pay-as-you-go:** $0.10 per credit
- **Pro Plan:** $89/month for 1,000 credits

## Security

- API keys are stored in environment variables
- Never commit .env file to version control
- Use different credentials for production
- Enable Cloudinary security settings

## Production Deployment

1. Set up production Cloudinary account
2. Update environment variables in production
3. Enable Cloudinary security features
4. Monitor usage and costs
5. Set up webhook notifications

## Support

- [Cloudinary Documentation](https://cloudinary.com/documentation)
- [Cloudinary Support](https://support.cloudinary.com)
- [HealthMate Issues](https://github.com/your-repo/issues)

---

**Note:** This integration provides basic medical report analysis. For production use, consider additional validation and medical professional review of AI-generated insights.
