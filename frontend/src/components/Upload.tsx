import { useState } from 'react'
import { useRouter } from 'next/router'
import { useAuth } from '@/contexts/AuthContext'
import axios from 'axios'

interface UploadProps {
  onUpload?: (reportId: string, fileName: string) => void
}

export default function Upload({ onUpload }: UploadProps) {
  const { token } = useAuth()
  const [file, setFile] = useState<File | null>(null)
  const [fileName, setFileName] = useState('')
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
      // Auto-fill file name from selected file
      const selectedFile = e.target.files[0]
      const nameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, "")
      setFileName(nameWithoutExt)
    }
  }

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || !fileName.trim()) return

    setUploading(true)
    setMessage('')

    const formData = new FormData()
    formData.append('file', file)
    formData.append('fileName', fileName.trim())

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await axios.post(`${apiUrl}/api/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
      })
      
      setMessage(`Upload successful! Report ID: ${response.data.id}`)
      setFile(null)
      setFileName('')
      // Reset file input
      const fileInput = document.getElementById('file-input') as HTMLInputElement
      if (fileInput) fileInput.value = ''
      
      // Notify parent component about the upload
      if (onUpload) {
        onUpload(response.data.id, response.data.fileName || fileName.trim())
      }
      
    } catch (error) {
      setMessage('Upload failed. Please try again.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-semibold mb-4">Upload Health Report</h2>
      
      <form onSubmit={handleUpload} className="space-y-4">
        <div>
          <label htmlFor="file-input" className="block text-sm font-medium text-gray-700 mb-2">
            Choose PDF or Image
          </label>
          <input
            id="file-input"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            required
          />
        </div>

        <div>
          <label htmlFor="file-name" className="block text-sm font-medium text-gray-700 mb-2">
            Report Name
          </label>
          <input
            id="file-name"
            type="text"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            placeholder="Enter report name (e.g., Blood Test Report)"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        
        <button
          type="submit"
          disabled={!file || !fileName.trim() || uploading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {uploading ? 'Uploading...' : 'Upload Report'}
        </button>
      </form>
      
      {message && (
        <div className={`mt-4 p-3 rounded-md ${
          message.includes('successful') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          <div className="flex justify-between items-center">
            <span>{message}</span>
            {message.includes('successful') && (
              <button
                onClick={() => {
                  const reportId = message.match(/Report ID: (.*)/)?.[1]
                  if (reportId) {
                    router.push(`/report/${reportId}`)
                  }
                }}
                className="ml-2 bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
              >
                View Report
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
