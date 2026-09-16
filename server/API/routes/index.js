import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import connectToDatabase from './config/database.js'
import authRouter from './routes/authRoutes.js'
import onboardingRouter from './routes/onboardingRoutes.js'
import deviceRouter from './routes/deviceRoutes.js'
import learningCenterRouter from './routes/learningCenterRoutes.js'

// Load environment variables
dotenv.config()

// Connect to DB
connectToDatabase()

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.static('public/uploads'))

// Routes
app.use('/api/auth', authRouter)
app.use('/api/onboarding', onboardingRouter)
app.use('/api/devices', deviceRouter)
app.use('/api/learning-center', learningCenterRouter)

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
