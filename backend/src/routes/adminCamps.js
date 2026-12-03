
import express from 'express'
import { requireAdmin } from '../middleware/adminAuth.js'

import {
  getAllCamps,
  getCampById,
  updateCampStatus,
  deleteCamp,
} from '../controllers/adminCampController.js'

const router = express.Router()

router.use(requireAdmin)

router.get('/', getAllCamps)
router.get('/:applicationId', getCampById)
router.patch('/:applicationId/status', updateCampStatus)
router.delete('/:applicationId', deleteCamp)

export default router
