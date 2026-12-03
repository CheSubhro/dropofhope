import express from 'express'

import { requireAdmin } from '../middleware/adminAuth.js'

import {
  getAllDonors,
  getDonorById,
  updateDonorStatus,
  deleteDonor,
} from '../controllers/adminDonorController.js'

const router = express.Router()

// All donor management routes require Super Admin authentication.
router.use(requireAdmin)

router.get('/', getAllDonors)

router.get('/:donorId', getDonorById)

router.patch('/:donorId/status', updateDonorStatus)

router.delete('/:donorId', deleteDonor)

export default router