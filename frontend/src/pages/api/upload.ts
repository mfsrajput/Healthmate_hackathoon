import { NextApiRequest, NextApiResponse } from 'next'
import formidable from 'formidable'
import fs from 'fs'
import path from 'path'

export const config = {
  api: {
    bodyParser: false,
  },
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const form = formidable({
      uploadDir: path.join(process.cwd(), 'public', 'uploads'),
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB
    })

    const [fields, files] = await form.parse(req)
    
    const file = Array.isArray(files.file) ? files.file[0] : files.file
    const customFileName = Array.isArray(fields.fileName) ? fields.fileName[0] : fields.fileName
    
    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' })
    }

    // Generate a unique filename
    const timestamp = Date.now()
    const extension = path.extname(file.originalFilename || '')
    const filename = `report_${timestamp}${extension}`
    const newPath = path.join(process.cwd(), 'public', 'uploads', filename)

    // Move file to final location
    fs.renameSync(file.filepath, newPath)

    return res.status(200).json({ 
      id: filename,
      fileName: customFileName || 'Untitled Report',
      message: 'File uploaded successfully' 
    })
  } catch (error) {
    console.error('Upload error:', error)
    return res.status(500).json({ error: 'Upload failed' })
  }
}
