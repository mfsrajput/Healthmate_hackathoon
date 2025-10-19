const cloudinary = require('cloudinary').v2;
const fs = require('fs');
const path = require('path');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Check if Cloudinary is properly configured
const isCloudinaryConfigured = () => {
  return !!(process.env.CLOUDINARY_CLOUD_NAME && 
           process.env.CLOUDINARY_API_KEY && 
           process.env.CLOUDINARY_API_SECRET);
};

// Upload file to Cloudinary and get AI analysis
const uploadAndAnalyze = async (filePath, options = {}) => {
  try {
    if (!isCloudinaryConfigured()) {
      throw new Error('Cloudinary not configured. Please check your environment variables.');
    }

    // Upload file with AI analysis
    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: 'auto',
      folder: 'healthmate-reports',
      use_filename: true,
      unique_filename: true,
      // Enable AI analysis
      detection: 'ocr',
      categorization: 'google_tagging',
      moderation: 'aws_rek',
      ...options
    });

    return result;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw error;
  }
};

// Extract text from medical report using OCR
const extractTextFromReport = async (filePath) => {
  try {
    if (!isCloudinaryConfigured()) {
      throw new Error('Cloudinary not configured');
    }

    // First, try a simple upload without OCR to see if basic upload works
    let result;
    try {
      // Try simple upload first
      result = await cloudinary.uploader.upload(filePath, {
        resource_type: 'auto',
        folder: 'healthmate-reports',
        use_filename: true,
        unique_filename: true
      });
      
      console.log('Basic upload successful, attempting OCR...');
      
      // Now try to get OCR data using a separate API call
      try {
        const ocrResult = await cloudinary.uploader.explicit(result.public_id, {
          resource_type: 'image',
          type: 'upload',
          ocr: 'adv_ocr'
        });
        
        // Merge OCR data with upload result
        result.ocr = ocrResult.ocr;
        result.info = ocrResult.info;
        
      } catch (ocrError) {
        console.log('OCR failed, but upload successful:', ocrError.message);
        // Continue without OCR
      }
      
    } catch (uploadError) {
      console.error('Upload failed:', uploadError);
      throw uploadError;
    }

    // Extract text from OCR result
    let extractedText = '';
    
    // Check for OCR results in different possible locations
    if (result.ocr && result.ocr.adv_ocr && result.ocr.adv_ocr.data) {
      // Extract text from OCR data
      const ocrData = result.ocr.adv_ocr.data;
      if (Array.isArray(ocrData)) {
        extractedText = ocrData.map(item => item.text || '').join(' ');
      }
    } else if (result.ocr && result.ocr.text) {
      extractedText = result.ocr.text;
    } else if (result.ocr && result.ocr.raw_text) {
      extractedText = result.ocr.raw_text;
    } else if (result.info && result.info.ocr) {
      // Check info section for OCR data
      const ocrInfo = result.info.ocr;
      if (ocrInfo.adv_ocr && ocrInfo.adv_ocr.data) {
        const ocrData = ocrInfo.adv_ocr.data;
        if (Array.isArray(ocrData)) {
          extractedText = ocrData.map(item => item.text || '').join(' ');
        }
      } else if (ocrInfo.text) {
        extractedText = ocrInfo.text;
      }
    }

    // If no OCR text found, create a placeholder
    if (!extractedText || extractedText.trim().length === 0) {
      extractedText = `Medical report file: ${path.basename(filePath)}. File uploaded successfully but OCR text extraction was not available. The file is ready for manual review.`;
    }

    return {
      text: extractedText,
      cloudinaryUrl: result.secure_url,
      publicId: result.public_id,
      ocrData: result.ocr || result.info?.ocr
    };

  } catch (error) {
    console.error('OCR extraction error:', error);
    
    // If everything fails, return a fallback response
    return {
      text: `Medical report file: ${path.basename(filePath)}. File processing completed with limited functionality.`,
      cloudinaryUrl: null,
      publicId: null,
      ocrData: null,
      error: error.message
    };
  }
};

// Analyze medical report using Cloudinary AI
const analyzeMedicalReport = async (filePath, language = 'en') => {
  try {
    // Check if Cloudinary is configured
    if (!isCloudinaryConfigured()) {
      console.log('Cloudinary not configured, using fallback analysis');
      return getFallbackAnalysis(filePath, language, 'Cloudinary not configured');
    }

    // First, try to extract text from the report
    const { text, cloudinaryUrl, publicId, error: ocrError } = await extractTextFromReport(filePath);
    
    // If OCR failed, use fallback analysis
    if (ocrError || !text || text.trim().length === 0) {
      console.log('OCR failed or no text extracted, using fallback analysis');
      return getFallbackAnalysis(filePath, language, ocrError);
    }

    // Try to get additional AI analysis from Cloudinary if available
    let analysisResult = null;
    if (publicId) {
      try {
        analysisResult = await cloudinary.api.resource(publicId, {
          resource_type: 'image',
          max_results: 100
        });
      } catch (apiError) {
        console.log('Cloudinary API analysis failed, using text-only analysis');
      }
    }

    // Generate analysis based on extracted text and Cloudinary AI results
    const analysis = generateMedicalAnalysis(text, analysisResult, language);
    
    return {
      ...analysis,
      cloudinaryUrl,
      extractedText: text.substring(0, 500) + (text.length > 500 ? '...' : '')
    };

  } catch (error) {
    console.error('Medical report analysis error:', error);
    
    // Return fallback analysis if everything fails
    return getFallbackAnalysis(filePath, language, error.message);
  }
};

// Fallback analysis when OCR or AI fails
const getFallbackAnalysis = (filePath, language, error) => {
  const fileName = path.basename(filePath);
  const isUrdu = language === 'ur';
  
  const fallbackData = {
    en: {
      summary: `Medical report "${fileName}" has been uploaded successfully. The file is ready for analysis, but automated text extraction is currently unavailable. Please consult with your healthcare provider for detailed analysis of this report.`,
      summary_ur: `Medical report "${fileName}" successfully upload ho gaya hai. File analysis ke liye ready hai, lekin automated text extraction currently available nahi hai. Detailed analysis ke liye apne healthcare provider se consult karein.`,
      questions: [
        "What should I do with this medical report?",
        "How can I get this report analyzed?",
        "Should I consult a doctor about this report?",
        "What information does this report contain?"
      ]
    },
    ur: {
      summary: `Medical report "${fileName}" successfully upload ho gaya hai. File analysis ke liye ready hai, lekin automated text extraction currently available nahi hai. Detailed analysis ke liye apne healthcare provider se consult karein.`,
      summary_ur: `Medical report "${fileName}" successfully upload ho gaya hai. File analysis ke liye ready hai, lekin automated text extraction currently available nahi hai. Detailed analysis ke liye apne healthcare provider se consult karein.`,
      questions: [
        "Is medical report ke saath kya karna chahiye?",
        "Is report ka analysis kaise karwaya ja sakta hai?",
        "Kya mujhe doctor se consult karni chahiye?",
        "Is report mein kya information hai?"
      ]
    }
  };

  return {
    ...fallbackData[language] || fallbackData.en,
    extractedText: `File: ${fileName} (OCR unavailable)`,
    cloudinaryUrl: null,
    error: error
  };
};

// Generate medical analysis from extracted text and AI results
const generateMedicalAnalysis = (extractedText, cloudinaryResult, language = 'en') => {
  // Extract patient information and medical terms
  const patientInfo = extractPatientInfo(extractedText);
  const medicalTerms = extractMedicalTerms(extractedText);
  const analysis = generateAnalysisFromTerms(medicalTerms, language);
  const questions = generateQuestions(medicalTerms, language);

  // Generate comprehensive summary with patient details
  const comprehensiveSummary = generateComprehensiveSummary(patientInfo, medicalTerms, analysis, language);

  return {
    ...comprehensiveSummary,
    patientInfo: patientInfo,
    extractedValues: medicalTerms,
    questions: questions
  };
};

// Extract patient information from text
const extractPatientInfo = (text) => {
  const patientInfo = {
    name: null,
    age: null,
    gender: null,
    dateOfBirth: null,
    patientId: null,
    doctor: null,
    hospital: null,
    dateOfReport: null,
    phone: null,
    address: null
  };

  // Name patterns
  const namePatterns = [
    /(?:patient name|name|patient)[\s:]*([A-Za-z\s]+)/gi,
    /(?:mr\.?|mrs\.?|ms\.?|dr\.?)\s+([A-Za-z\s]+)/gi,
    /^([A-Za-z\s]+)$/gm
  ];

  // Age patterns
  const agePatterns = [
    /(?:age|years? old|y\/o)[\s:]*(\d+)/gi,
    /(\d+)\s*(?:years?|yrs?)\s*old/gi,
    /(?:age|age at time)[\s:]*(\d+)/gi
  ];

  // Gender patterns
  const genderPatterns = [
    /(?:gender|sex)[\s:]*([mf]|male|female)/gi,
    /(?:mr\.?|mrs\.?|ms\.?)/gi
  ];

  // Date of birth patterns
  const dobPatterns = [
    /(?:date of birth|dob|born)[\s:]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/gi,
    /(?:date of birth|dob|born)[\s:]*(\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2})/gi
  ];

  // Patient ID patterns
  const idPatterns = [
    /(?:patient id|id|patient number|mrn)[\s:]*([A-Za-z0-9\-]+)/gi,
    /(?:ref|reference)[\s:]*([A-Za-z0-9\-]+)/gi
  ];

  // Doctor patterns
  const doctorPatterns = [
    /(?:dr\.?|doctor)[\s:]*([A-Za-z\s]+)/gi,
    /(?:physician|consultant)[\s:]*([A-Za-z\s]+)/gi
  ];

  // Hospital patterns
  const hospitalPatterns = [
    /(?:hospital|clinic|medical center)[\s:]*([A-Za-z\s]+)/gi,
    /(?:department)[\s:]*([A-Za-z\s]+)/gi
  ];

  // Date patterns
  const datePatterns = [
    /(?:date|report date)[\s:]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/gi,
    /(?:date|report date)[\s:]*(\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2})/gi
  ];

  // Phone patterns
  const phonePatterns = [
    /(?:phone|mobile|contact)[\s:]*(\d{10,15})/gi,
    /(?:tel|telephone)[\s:]*(\d{10,15})/gi
  ];

  // Extract information using patterns
  const extractWithPatterns = (patterns, field) => {
    for (const pattern of patterns) {
      const matches = text.match(pattern);
      if (matches && matches[1]) {
        patientInfo[field] = matches[1].trim();
        break;
      }
    }
  };

  extractWithPatterns(namePatterns, 'name');
  extractWithPatterns(agePatterns, 'age');
  extractWithPatterns(genderPatterns, 'gender');
  extractWithPatterns(dobPatterns, 'dateOfBirth');
  extractWithPatterns(idPatterns, 'patientId');
  extractWithPatterns(doctorPatterns, 'doctor');
  extractWithPatterns(hospitalPatterns, 'hospital');
  extractWithPatterns(datePatterns, 'dateOfReport');
  extractWithPatterns(phonePatterns, 'phone');

  return patientInfo;
};

// Extract medical terms and values from text
const extractMedicalTerms = (text) => {
  const terms = {
    bloodPressure: [],
    glucose: [],
    cholesterol: [],
    hemoglobin: [],
    whiteBloodCells: [],
    redBloodCells: [],
    platelets: [],
    otherValues: []
  };

  // Common medical value patterns
  const patterns = {
    bloodPressure: /(?:blood pressure|bp|systolic|diastolic)[\s:]*(\d+\/\d+|\d+\s*\/\s*\d+)/gi,
    glucose: /(?:glucose|blood sugar|sugar)[\s:]*(\d+(?:\.\d+)?)\s*(?:mg\/dl|mmol\/l)?/gi,
    cholesterol: /(?:cholesterol|hdl|ldl|total cholesterol)[\s:]*(\d+(?:\.\d+)?)\s*(?:mg\/dl|mmol\/l)?/gi,
    hemoglobin: /(?:hemoglobin|hb|hgb)[\s:]*(\d+(?:\.\d+)?)\s*(?:g\/dl|g\/l)?/gi,
    whiteBloodCells: /(?:white blood cells|wbc|leukocytes)[\s:]*(\d+(?:\.\d+)?)\s*(?:×10\^9\/l|k\/ul)?/gi,
    redBloodCells: /(?:red blood cells|rbc|erythrocytes)[\s:]*(\d+(?:\.\d+)?)\s*(?:×10\^12\/l|m\/ul)?/gi,
    platelets: /(?:platelets|plt)[\s:]*(\d+(?:\.\d+)?)\s*(?:×10\^9\/l|k\/ul)?/gi
  };

  // Extract values using patterns
  Object.keys(patterns).forEach(key => {
    const matches = text.match(patterns[key]);
    if (matches) {
      terms[key] = matches;
    }
  });

  return terms;
};

// Generate comprehensive summary with patient details
const generateComprehensiveSummary = (patientInfo, medicalTerms, analysis, language = 'en') => {
  const isUrdu = language === 'ur';
  
  let summary = '';
  let summary_ur = '';

  // Patient information section
  const patientDetails = [];
  if (patientInfo.name) patientDetails.push(`Name: ${patientInfo.name}`);
  if (patientInfo.age) patientDetails.push(`Age: ${patientInfo.age} years`);
  if (patientInfo.gender) patientDetails.push(`Gender: ${patientInfo.gender}`);
  if (patientInfo.patientId) patientDetails.push(`Patient ID: ${patientInfo.patientId}`);
  if (patientInfo.doctor) patientDetails.push(`Doctor: ${patientInfo.doctor}`);
  if (patientInfo.hospital) patientDetails.push(`Hospital: ${patientInfo.hospital}`);
  if (patientInfo.dateOfReport) patientDetails.push(`Report Date: ${patientInfo.dateOfReport}`);

  // Medical values section
  const medicalDetails = [];
  if (medicalTerms.bloodPressure.length > 0) {
    medicalDetails.push(`Blood Pressure: ${medicalTerms.bloodPressure.join(', ')}`);
  }
  if (medicalTerms.glucose.length > 0) {
    medicalDetails.push(`Glucose Level: ${medicalTerms.glucose.join(', ')} mg/dl`);
  }
  if (medicalTerms.cholesterol.length > 0) {
    medicalDetails.push(`Cholesterol: ${medicalTerms.cholesterol.join(', ')} mg/dl`);
  }
  if (medicalTerms.hemoglobin.length > 0) {
    medicalDetails.push(`Hemoglobin: ${medicalTerms.hemoglobin.join(', ')} g/dl`);
  }

  if (isUrdu) {
    summary_ur = "مریض کی تفصیلات:\n";
    if (patientDetails.length > 0) {
      summary_ur += patientDetails.map(detail => `• ${detail}`).join('\n') + '\n\n';
    }
    
    summary_ur += "میڈیکل ٹیسٹ کے نتائج:\n";
    if (medicalDetails.length > 0) {
      summary_ur += medicalDetails.map(detail => `• ${detail}`).join('\n') + '\n\n';
    }
    
    summary_ur += "تجزیہ:\n";
    summary_ur += analysis.summary_ur || analysis.summary;
    
    // English version
    summary = "Patient Details:\n";
    if (patientDetails.length > 0) {
      summary += patientDetails.map(detail => `• ${detail}`).join('\n') + '\n\n';
    }
    
    summary += "Medical Test Results:\n";
    if (medicalDetails.length > 0) {
      summary += medicalDetails.map(detail => `• ${detail}`).join('\n') + '\n\n';
    }
    
    summary += "Analysis:\n";
    summary += analysis.summary;
  } else {
    summary = "Patient Details:\n";
    if (patientDetails.length > 0) {
      summary += patientDetails.map(detail => `• ${detail}`).join('\n') + '\n\n';
    }
    
    summary += "Medical Test Results:\n";
    if (medicalDetails.length > 0) {
      summary += medicalDetails.map(detail => `• ${detail}`).join('\n') + '\n\n';
    }
    
    summary += "Analysis:\n";
    summary += analysis.summary;
    
    // Urdu version
    summary_ur = "مریض کی تفصیلات:\n";
    if (patientDetails.length > 0) {
      summary_ur += patientDetails.map(detail => `• ${detail}`).join('\n') + '\n\n';
    }
    
    summary_ur += "میڈیکل ٹیسٹ کے نتائج:\n";
    if (medicalDetails.length > 0) {
      summary_ur += medicalDetails.map(detail => `• ${detail}`).join('\n') + '\n\n';
    }
    
    summary_ur += "تجزیہ:\n";
    summary_ur += analysis.summary_ur || analysis.summary;
  }

  return {
    summary: summary,
    summary_ur: summary_ur
  };
};

// Generate analysis from extracted medical terms
const generateAnalysisFromTerms = (terms, language = 'en') => {
  const hasValues = Object.values(terms).some(arr => arr.length > 0);
  
  if (!hasValues) {
    return getGenericAnalysis(language);
  }

  const analysis = analyzeValues(terms, language);
  const questions = generateQuestions(terms, language);

  return {
    summary: analysis.summary,
    summary_ur: analysis.summary_ur,
    questions: questions,
    extractedValues: terms
  };
};

// Analyze extracted medical values
const analyzeValues = (terms, language) => {
  const isUrdu = language === 'ur';
  
  let summary = '';
  let summary_ur = '';

  if (isUrdu) {
    summary_ur = "آپ کے میڈیکل رپورٹ کے تجزیے کے مطابق:\n\n";
    
    if (terms.bloodPressure.length > 0) {
      summary_ur += `• بلڈ پریشر: ${terms.bloodPressure.join(', ')}\n`;
    }
    if (terms.glucose.length > 0) {
      summary_ur += `• گلوکوز لیول: ${terms.glucose.join(', ')} mg/dl\n`;
    }
    if (terms.cholesterol.length > 0) {
      summary_ur += `• کولیسٹرول: ${terms.cholesterol.join(', ')} mg/dl\n`;
    }
    if (terms.hemoglobin.length > 0) {
      summary_ur += `• ہیموگلوبن: ${terms.hemoglobin.join(', ')} g/dl\n`;
    }
    
    summary_ur += "\nیہ نتائج آپ کے ڈاکٹر سے مشورہ کرنے کے لیے ہیں۔";
    
    summary = "Based on your medical report analysis:\n\n";
    if (terms.bloodPressure.length > 0) {
      summary += `• Blood Pressure: ${terms.bloodPressure.join(', ')}\n`;
    }
    if (terms.glucose.length > 0) {
      summary += `• Glucose Level: ${terms.glucose.join(', ')} mg/dl\n`;
    }
    if (terms.cholesterol.length > 0) {
      summary += `• Cholesterol: ${terms.cholesterol.join(', ')} mg/dl\n`;
    }
    if (terms.hemoglobin.length > 0) {
      summary += `• Hemoglobin: ${terms.hemoglobin.join(', ')} g/dl\n`;
    }
    
    summary += "\nPlease consult with your doctor about these results.";
  } else {
    summary = "Based on your medical report analysis:\n\n";
    
    if (terms.bloodPressure.length > 0) {
      summary += `• Blood Pressure: ${terms.bloodPressure.join(', ')}\n`;
    }
    if (terms.glucose.length > 0) {
      summary += `• Glucose Level: ${terms.glucose.join(', ')} mg/dl\n`;
    }
    if (terms.cholesterol.length > 0) {
      summary += `• Cholesterol: ${terms.cholesterol.join(', ')} mg/dl\n`;
    }
    if (terms.hemoglobin.length > 0) {
      summary += `• Hemoglobin: ${terms.hemoglobin.join(', ')} g/dl\n`;
    }
    
    summary += "\nPlease consult with your doctor about these results.";
    
    summary_ur = "آپ کے میڈیکل رپورٹ کے تجزیے کے مطابق:\n\n";
    if (terms.bloodPressure.length > 0) {
      summary_ur += `• بلڈ پریشر: ${terms.bloodPressure.join(', ')}\n`;
    }
    if (terms.glucose.length > 0) {
      summary_ur += `• گلوکوز لیول: ${terms.glucose.join(', ')} mg/dl\n`;
    }
    if (terms.cholesterol.length > 0) {
      summary_ur += `• کولیسٹرول: ${terms.cholesterol.join(', ')} mg/dl\n`;
    }
    if (terms.hemoglobin.length > 0) {
      summary_ur += `• ہیموگلوبن: ${terms.hemoglobin.join(', ')} g/dl\n`;
    }
    
    summary_ur += "\nیہ نتائج آپ کے ڈاکٹر سے مشورہ کرنے کے لیے ہیں۔";
  }

  return { summary, summary_ur };
};

// Generate follow-up questions
const generateQuestions = (terms, language) => {
  const isUrdu = language === 'ur';
  
  if (isUrdu) {
    return [
      "کیا میرے نتائج نارمل رینج میں ہیں؟",
      "مجھے کیا احتیاطی تدابیر اختیار کرنی چاہیے؟",
      "کب تک مجھے ڈاکٹر سے دوبارہ ملنا چاہیے؟",
      "کیا کوئی خاص غذا یا ورزش کی ضرورت ہے؟",
      "کیا مجھے کوئی اضافی ٹیسٹ کروانے چاہیے؟"
    ];
  } else {
    return [
      "Are my results within normal range?",
      "What precautions should I take?",
      "When should I see my doctor again?",
      "Do I need any special diet or exercise?",
      "Should I get any additional tests done?"
    ];
  }
};

// Generic analysis when no specific values are found
const getGenericAnalysis = (language) => {
  const isUrdu = language === 'ur';
  
  if (isUrdu) {
    return {
      summary: "آپ کا میڈیکل رپورٹ اپ لوڈ ہو گیا ہے۔ برائے کرم اپنے ڈاکٹر سے مشورہ کریں۔",
      summary_ur: "آپ کا میڈیکل رپورٹ اپ لوڈ ہو گیا ہے۔ برائے کرم اپنے ڈاکٹر سے مشورہ کریں۔",
      questions: [
        "کیا میرے نتائج نارمل رینج میں ہیں؟",
        "مجھے کیا احتیاطی تدابیر اختیار کرنی چاہیے؟",
        "کب تک مجھے ڈاکٹر سے دوبارہ ملنا چاہیے؟",
        "کیا کوئی خاص غذا یا ورزش کی ضرورت ہے؟"
      ]
    };
  } else {
    return {
      summary: "Your medical report has been uploaded. Please consult with your doctor for detailed analysis.",
      summary_ur: "آپ کا میڈیکل رپورٹ اپ لوڈ ہو گیا ہے۔ برائے کرم اپنے ڈاکٹر سے مشورہ کریں۔",
      questions: [
        "Are my results within normal range?",
        "What precautions should I take?",
        "When should I see my doctor again?",
        "Do I need any special diet or exercise?"
      ]
    };
  }
};

// Mock analysis for testing
const getMockAnalysis = (language = 'en') => {
  const mockData = {
    en: {
      summary: "Based on the medical report analysis, your blood test results show normal ranges for most parameters. Your glucose levels are within acceptable limits, and your lipid profile appears healthy. However, there are slight elevations in some markers that may require monitoring. It's recommended to maintain a balanced diet and regular exercise routine.",
      summary_ur: "Aap ke medical report ke analysis ke mutabiq, aap ke blood test ke results zyada tar parameters mein normal range mein hain. Aap ke glucose levels acceptable limits mein hain, aur aap ka lipid profile healthy lagta hai. Lekin kuch markers mein slight elevations hain jo monitoring ki zarurat ho sakti hai. Balanced diet aur regular exercise routine maintain karne ki salah di jaati hai.",
      questions: [
        "Should I be concerned about the elevated markers?",
        "What dietary changes should I make?",
        "How often should I get these tests repeated?",
        "Are there any supplements I should consider?"
      ]
    },
    ur: {
      summary: "Medical report ke analysis ke base par, aap ke blood test ke results zyada tar parameters mein normal range mein hain. Glucose levels acceptable limits mein hain, aur lipid profile healthy hai. Lekin kuch markers mein slight elevations hain jo monitoring ki zarurat ho sakti hai. Balanced diet aur regular exercise routine maintain karne ki salah di jaati hai.",
      summary_ur: "Medical report ke analysis ke base par, aap ke blood test ke results zyada tar parameters mein normal range mein hain. Glucose levels acceptable limits mein hain, aur lipid profile healthy hai. Lekin kuch markers mein slight elevations hain jo monitoring ki zarurat ho sakti hai. Balanced diet aur regular exercise routine maintain karne ki salah di jaati hai.",
      questions: [
        "Kya mujhe elevated markers ki chinta karni chahiye?",
        "Mujhe kya dietary changes karne chahiye?",
        "Mujhe ye tests kitni baar repeat karwane chahiye?",
        "Kya koi supplements lene chahiye?"
      ]
    }
  };

  return mockData[language] || mockData.en;
};

module.exports = {
  analyzeMedicalReport,
  extractTextFromReport,
  uploadAndAnalyze,
  getMockAnalysis,
  isCloudinaryConfigured
};
