import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'

import donorRoutes from './routes/donors.js'
import campRoutes from './routes/camps.js'
import requestRoutes from './routes/requests.js'
import memberRoutes from './routes/members.js'
import donationRoutes from './routes/donations.js'
import doctorRoutes from './routes/doctors.js'
import adminAuthRoutes from './routes/adminAuth.js'
import adminDashboardRoutes from './routes/adminDashboard.js'
import adminDonorRoutes from './routes/adminDonors.js'
import adminRequestRoutes from './routes/adminRequests.js'
import adminCampRoutes from './routes/adminCamps.js'
import adminMemberRoutes from './routes/adminMembers.js'
import adminDoctorRoutes from './routes/adminDoctors.js'
import adminDonationRoutes from './routes/adminDonations.js'


const app = express()

const allowedOrigins = (
  process.env.CLIENT_ORIGINS ||
  process.env.CLIENT_ORIGIN ||
  'http://localhost:5173'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(helmet())

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      return callback(new Error('Origin not allowed by CORS'))
    },
  }),
)

app.use(express.json({ limit: '100kb' }))

app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
  }),
)

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'DropOfHope API is running',
  })
})

// Public APIs
app.use('/api/donors', donorRoutes)
app.use('/api/camps', campRoutes)
app.use('/api/requests', requestRoutes)
app.use('/api/members', memberRoutes)
app.use('/api/donation-confirmations', donationRoutes)
app.use('/api/doctors', doctorRoutes)
// Admin APIs
app.use('/api/admin/auth', adminAuthRoutes)
app.use('/api/admin/dashboard', adminDashboardRoutes)
app.use('/api/admin/donors', adminDonorRoutes)
app.use('/api/admin/requests', adminRequestRoutes)
app.use('/api/admin/camps', adminCampRoutes)
app.use('/api/admin/members', adminMemberRoutes)
app.use('/api/admin/doctors', adminDoctorRoutes)
app.use('/api/admin/donations', adminDonationRoutes)




// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Not found',
  })
})

// Error handler
app.use((err, req, res, next) => {
  console.error(err)

  res.status(500).json({
    success: false,
    message: 'Something went wrong',
  })
})

export default app