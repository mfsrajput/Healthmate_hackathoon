import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import { useAuth } from '@/contexts/AuthContext'
import Upload from '@/components/Upload'
import VitalsForm from '@/components/VitalsForm'

interface VitalsEntry {
  id: string
  date: string
  bloodPressure: string
  sugar: string
  weight: string
  notes: string
}

interface ReportEntry {
  id: string
  name: string
  date: string
}

export default function Dashboard() {
  const { isAuthenticated, isLoading, token } = useAuth()
  const router = useRouter()
  const [vitals, setVitals] = useState<VitalsEntry[]>([])
  const [reports, setReports] = useState<ReportEntry[]>([])
  const [isLoadingReports, setIsLoadingReports] = useState(false)

  useEffect(() => {
    // Redirect to auth if not authenticated
    if (!isLoading && !isAuthenticated) {
      router.push('/auth')
      return
    }

    // Load vitals from localStorage
    const savedVitals = localStorage.getItem('healthmate-vitals')
    if (savedVitals) {
      setVitals(JSON.parse(savedVitals))
    }
    
    // Load reports from API if authenticated
    if (isAuthenticated && token) {
      loadReports()
    }
  }, [isAuthenticated, isLoading, token, router])

  const loadReports = async () => {
    if (!token) return
    
    setIsLoadingReports(true)
    try {
      const response = await fetch('http://localhost:5000/api/reports', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
      
      if (response.ok) {
        const reportsData = await response.json()
        setReports(reportsData)
      }
    } catch (error) {
      console.error('Failed to load reports:', error)
    } finally {
      setIsLoadingReports(false)
    }
  }

  const handleVitalsSubmit = (newVitals: Omit<VitalsEntry, 'id'>) => {
    const entry: VitalsEntry = {
      ...newVitals,
      id: Date.now().toString()
    }
    const updatedVitals = [entry, ...vitals]
    setVitals(updatedVitals)
    localStorage.setItem('healthmate-vitals', JSON.stringify(updatedVitals))
  }

  const handleReportUpload = (reportId: string, fileName: string) => {
    const newReport: ReportEntry = {
      id: reportId,
      name: fileName,
      date: new Date().toISOString().split('T')[0]
    }
    const updatedReports = [newReport, ...reports]
    setReports(updatedReports)
    // Reload reports from API to get the latest data
    loadReports()
  }

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Don't render anything if not authenticated (will redirect)
  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Health Dashboard</h1>
        <p className="text-gray-600">Manage your health reports and track your vitals</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Upload Section */}
        <div>
          <Upload onUpload={handleReportUpload} />
        </div>

        {/* Vitals Form */}
        <div>
          <VitalsForm onSubmit={handleVitalsSubmit} />
        </div>
      </div>

      {/* Recent Vitals */}
      {vitals.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Recent Vitals</h2>
          <div className="space-y-3">
            {vitals.slice(0, 3).map((entry) => (
              <div key={entry.id} className="border-l-4 border-blue-500 pl-4 py-2">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{entry.date}</p>
                    <p className="text-sm text-gray-600">
                      BP: {entry.bloodPressure} | Sugar: {entry.sugar} | Weight: {entry.weight}
                    </p>
                    {entry.notes && (
                      <p className="text-sm text-gray-500 mt-1">{entry.notes}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reports Section */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-semibold mb-4">Health Reports</h2>
        {isLoadingReports ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : reports.length > 0 ? (
          <div className="space-y-3">
            {reports.map((report) => (
              <div key={report.id} className="flex justify-between items-center p-3 border rounded-lg hover:bg-gray-50">
                <div>
                  <h3 className="font-medium">{report.name}</h3>
                  <p className="text-sm text-gray-600">{report.date}</p>
                </div>
                <Link
                  href={`/report/${report.id}`}
                  className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm"
                >
                  View Report
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No reports uploaded yet. Upload your first health report above!</p>
        )}
      </div>
    </div>
  )
}
