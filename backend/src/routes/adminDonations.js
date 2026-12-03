
import express from 'express'
import { requireAdmin } from '../middleware/adminAuth.js'

import {
  getAllDonations,
  getDonationById,
  updateDonationStatus,
  deleteDonation,
} from '../controllers/adminDonationController.js'

const router = express.Router()

// All donation management routes require Super Admin authentication.
router.use(requireAdmin)

router.get('/', getAllDonations)
router.get('/:confirmationId', getDonationById)
router.patch('/:confirmationId/status', updateDonationStatus)
router.delete('/:confirmationId', deleteDonation)

export default router
