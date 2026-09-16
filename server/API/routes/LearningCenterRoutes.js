
import express from 'express'
import multer from 'multer'
import path from 'path'
import LearningModel from '../models/LearningCenter.js'
import { verifyRoleToken } from '../middleware/auth.js'
import checkRole from '../middleware/authorizeRole.js'

const router = express.Router()

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, unique + path.extname(file.originalname))
  }
})

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') cb(null, true)
  else cb(new Error('Only PDF files are allowed!'), false)
}
 
const upload = multer({ storage, fileFilter })

// Upload PDF
router.post('/pdfs',
  verifyRoleToken,
  checkRole(['Admin', 'IT']),
  upload.single('file'),
  async (req, res) => {
    console.log('🔍 BODY:', req.body)
    console.log('🔍 FILE:', req.file)

    try {
      if (!req.file) return res.status(400).json({ message: 'No file uploaded' })

      const newPdf = new LearningModel({
        title: req.body.title,
        category: req.body.category,
        filePath: req.file.path
      })
      await newPdf.save()

      res.status(201).json({ success: true, pdf: newPdf })
    } catch (err) {
      console.error('❌ Save failed:', err)
      res.status(500).json({ message: err.message })
    }
  }
)

// Get all PDFs
router.get('/pdfs', verifyRoleToken, async (req, res) => {
  const pdfs = await LearningModel.find({ filePath: { $exists: true, $ne: null } })
  res.json({ pdfs })
})

// Update PDF
router.put('/pdfs/:id',
  verifyRoleToken,
  checkRole(['Admin', 'IT']),
  async (req, res) => {
    const updated = await LearningModel.findByIdAndUpdate(
      req.params.id,
      { title: req.body.title, category: req.body.category },
      { new: true }
    )
    if (!updated) return res.status(404).json({ message: 'PDF not found' })
    res.json(updated)
  }
)

// Delete PDF
router.delete('/pdfs/:id',
  verifyRoleToken,
  checkRole(['Admin']),
  async (req, res) => {
    const deleted = await LearningModel.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: 'PDF not found' })
    res.json({ message: 'PDF deleted' })
  }
)

export default router
