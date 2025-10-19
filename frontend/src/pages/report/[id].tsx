import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from '@/contexts/AuthContext'
import axios from 'axios'

interface AISummary {
  summary: string
  summary_ur: string
  questions: string[]
  patientInfo?: {
    name?: string
    age?: string
    gender?: string
    dateOfBirth?: string
    patientId?: string
    doctor?: string
    hospital?: string
    dateOfReport?: string
    phone?: string
    address?: string
  }
  extractedValues?: any
}

interface ReportDetails {
  id: string
  name: string
  date: string
  time: string
  type: string
  size: number
  sizeFormatted: string
  status: string
  url: string
}

export default function ReportViewer() {
  const router = useRouter()
  const { id } = router.query
  const { token, isAuthenticated, isLoading: authLoading } = useAuth()
  const [language, setLanguage] = useState<'en' | 'ur'>('en')
  const [summary, setSummary] = useState<AISummary | null>(null)
  const [reportDetails, setReportDetails] = useState<ReportDetails | null>(null)
  const [loading, setLoading] = useState(false)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const [imageZoom, setImageZoom] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load report details when component mounts
  useEffect(() => {
    if (id && isAuthenticated && token) {
      loadReportDetails()
    }
  }, [id, isAuthenticated, token])

  const loadReportDetails = async () => {
    if (!token || !id) return
    
    setLoadingDetails(true)
    setError(null)
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await axios.get(`${apiUrl}/api/reports/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      })
      setReportDetails(response.data)
    } catch (error: any) {
      console.error('Failed to load report details:', error)
      setError(error.response?.data?.error || 'Failed to load report details')
    } finally {
      setLoadingDetails(false)
    }
  }

  const handleGetSummary = async () => {
    if (!isAuthenticated || !token) {
      setError('Please login to get AI summary')
      return
    }

    setLoading(true)
    setError(null)
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await axios.post(`${apiUrl}/api/ai-summary`, {
        id,
        lang: language
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      setSummary(response.data)
    } catch (error: any) {
      console.error('Failed to get AI summary:', error)
      setError(error.response?.data?.error || 'Failed to get AI summary. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Show loading spinner while checking authentication
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Redirect to auth if not authenticated
  if (!isAuthenticated) {
    router.push('/auth')
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Report Viewer</h1>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium">Language:</label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'en' | 'ur')}
              className="border rounded px-2 py-1 text-sm"
            >
              <option value="en">English</option>
              <option value="ur">Roman Urdu</option>
            </select>
          </div>
          <button
            onClick={handleGetSummary}
            disabled={loading || !isAuthenticated}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Getting Summary...' : 'Get AI Summary'}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">
                <p>{error}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Report Preview */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Report Preview</h2>
          {loadingDetails ? (
            <div className="flex justify-center items-center p-8 bg-gray-50 min-h-[400px]">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : reportDetails ? (
            <div className="border rounded-lg overflow-hidden">
              {/\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(reportDetails.type) ? (
                <div className="flex justify-center items-center p-4 bg-gray-50 min-h-[400px]">
                  <div className="relative">
                    <img
                      src={`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'}${reportDetails.url}`}
                      alt={reportDetails.name}
                      className={`object-contain rounded shadow-lg cursor-pointer transition-transform duration-200 ${
                        imageZoom ? 'scale-150' : 'max-w-full max-h-[500px]'
                      }`}
                      style={{ 
                        maxWidth: imageZoom ? 'none' : '100%', 
                        height: 'auto',
                        maxHeight: imageZoom ? 'none' : '500px'
                      }}
                      onClick={() => setImageZoom(!imageZoom)}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const nextEl = e.currentTarget.nextElementSibling as HTMLElement | null;
                        if (nextEl) {
                          nextEl.style.display = 'block';
                        }
                      }}
                    />
                    <div className="hidden text-gray-500 text-center">
                      <p>Image could not be loaded</p>
                      <p className="text-sm">Please check the file format</p>
                    </div>
                    {imageZoom && (
                      <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                        Click to zoom out
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                // PDF or other files
                <iframe
                  src={`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'}${reportDetails.url}`}
                  width="100%"
                  height="500"
                  className="border-0"
                  title={reportDetails.name}
                />
              )}
            </div>
          ) : (
            <div className="flex justify-center items-center p-8 bg-gray-50 min-h-[400px]">
              <div className="text-center text-gray-500">
                <p>Report not found</p>
                <p className="text-sm">Please check the report ID</p>
              </div>
            </div>
          )}
        </div>

        {/* AI Summary */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">AI Summary</h2>
          {summary ? (
            <div className="space-y-4">
              {/* Patient Information */}
              {summary.patientInfo && Object.values(summary.patientInfo).some(value => value) && (
                <div>
                  <h3 className="font-medium mb-2 text-blue-600">
                    {language === 'en' ? 'Patient Information' : 'مریض کی معلومات'}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                    {summary.patientInfo.name && (
                      <div className="flex justify-between">
                        <span className="font-medium">{language === 'en' ? 'Name:' : 'نام:'}</span>
                        <span className="text-gray-700">{summary.patientInfo.name}</span>
                      </div>
                    )}
                    {summary.patientInfo.age && (
                      <div className="flex justify-between">
                        <span className="font-medium">{language === 'en' ? 'Age:' : 'عمر:'}</span>
                        <span className="text-gray-700">{summary.patientInfo.age} {language === 'en' ? 'years' : 'سال'}</span>
                      </div>
                    )}
                    {summary.patientInfo.gender && (
                      <div className="flex justify-between">
                        <span className="font-medium">{language === 'en' ? 'Gender:' : 'جنس:'}</span>
                        <span className="text-gray-700">{summary.patientInfo.gender}</span>
                      </div>
                    )}
                    {summary.patientInfo.patientId && (
                      <div className="flex justify-between">
                        <span className="font-medium">{language === 'en' ? 'Patient ID:' : 'مریض کا نمبر:'}</span>
                        <span className="text-gray-700 font-mono text-xs">{summary.patientInfo.patientId}</span>
                      </div>
                    )}
                    {summary.patientInfo.doctor && (
                      <div className="flex justify-between">
                        <span className="font-medium">{language === 'en' ? 'Doctor:' : 'ڈاکٹر:'}</span>
                        <span className="text-gray-700">{summary.patientInfo.doctor}</span>
                      </div>
                    )}
                    {summary.patientInfo.hospital && (
                      <div className="flex justify-between">
                        <span className="font-medium">{language === 'en' ? 'Hospital:' : 'ہسپتال:'}</span>
                        <span className="text-gray-700">{summary.patientInfo.hospital}</span>
                      </div>
                    )}
                    {summary.patientInfo.dateOfReport && (
                      <div className="flex justify-between">
                        <span className="font-medium">{language === 'en' ? 'Report Date:' : 'رپورٹ کی تاریخ:'}</span>
                        <span className="text-gray-700">{summary.patientInfo.dateOfReport}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Medical Summary */}
              <div>
                <h3 className="font-medium mb-2 text-green-600">
                  {language === 'en' ? 'Medical Analysis' : 'میڈیکل تجزیہ'}
                </h3>
                <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded whitespace-pre-line">
                  {language === 'en' ? summary.summary : summary.summary_ur}
                </div>
              </div>
              
              {/* Suggested Questions */}
              {summary.questions && summary.questions.length > 0 && (
                <div>
                  <h3 className="font-medium mb-2 text-purple-600">
                    {language === 'en' ? 'Suggested Questions:' : 'تجویز کردہ سوالات:'}
                  </h3>
                  <ul className="space-y-2">
                    {summary.questions.map((question, index) => (
                      <li key={index} className="text-sm text-gray-700 bg-blue-50 p-2 rounded">
                        {question}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              <p>{language === 'en' ? 'Click "Get AI Summary" to analyze this report' : 'اس رپورٹ کا تجزیہ کرنے کے لیے "Get AI Summary" پر کلک کریں'}</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow">
        <h2 className="text-lg font-semibold mb-4">Report Details</h2>
        {loadingDetails ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        ) : reportDetails ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="font-medium">Report Name:</span>
              <p className="text-gray-600">{reportDetails.name}</p>
            </div>
            <div>
              <span className="font-medium">File Type:</span>
              <p className="text-gray-600 uppercase">{reportDetails.type}</p>
            </div>
            <div>
              <span className="font-medium">Upload Date:</span>
              <p className="text-gray-600">{reportDetails.date}</p>
            </div>
            <div>
              <span className="font-medium">Upload Time:</span>
              <p className="text-gray-600">{reportDetails.time}</p>
            </div>
            <div>
              <span className="font-medium">File Size:</span>
              <p className="text-gray-600">{reportDetails.sizeFormatted}</p>
            </div>
            <div>
              <span className="font-medium">Status:</span>
              <p className="text-green-600">{reportDetails.status}</p>
            </div>
            <div>
              <span className="font-medium">Report ID:</span>
              <p className="text-gray-600 font-mono text-xs">{reportDetails.id}</p>
            </div>
            <div>
              <span className="font-medium">File URL:</span>
              <a 
                href={`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:5000'}${reportDetails.url}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 text-xs break-all"
              >
                View File
              </a>
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-500 py-8">
            <p>Failed to load report details</p>
          </div>
        )}
      </div>
    </div>
  )
}
