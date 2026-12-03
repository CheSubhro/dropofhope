
import express from 'express'
import { requireAdmin } from '../middleware/adminAuth.js'

import {
  getAllDoctors,
  getDoctorById,
  updateDoctorStatus,
  deleteDoctor,
} from '../controllers/adminDoctorController.js'

const router = express.Router()

router.use(requireAdmin)

router.get('/', getAllDoctors)
router.get('/:applicationId', getDoctorById)
router.patch('/:applicationId/status', updateDoctorStatus)
router.delete('/:applicationId', deleteDoctor)

export default router
