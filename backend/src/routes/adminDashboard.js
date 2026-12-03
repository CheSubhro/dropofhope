import express from 'express'

import { getDashboardOverview } from '../controllers/adminDashboardController.js'
import { requireAdmin } from '../middleware/adminAuth.js'

const router = express.Router()

router.get('/overview', requireAdmin, getDashboardOverview)

export default router