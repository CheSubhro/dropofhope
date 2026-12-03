import express from 'express'
import rateLimit from 'express-rate-limit'

import {
  adminLogin,
  getAdminProfile,
  adminLogout,
  changeAdminPassword,
} from '../controllers/adminAuthController.js'

import { requireAdmin } from '../middleware/adminAuth.js'

const router = express.Router()

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again later.',
  },
})

router.post('/login', adminLoginLimiter, adminLogin)

router.get('/me', requireAdmin, getAdminProfile)

router.post('/logout', requireAdmin, adminLogout)

router.patch('/change-password', requireAdmin, changeAdminPassword)

export default router