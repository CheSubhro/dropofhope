import express from 'express'

import { requireAdmin } from '../middleware/adminAuth.js'

import {
  getAllRequests,
  getRequestById,
  updateRequestStatus,
  deleteRequest,
} from '../controllers/adminRequestController.js'

const router = express.Router()

// All request management routes require Super Admin authentication.
router.use(requireAdmin)

router.get('/', getAllRequests)

router.get('/:requestId', getRequestById)

router.patch('/:requestId/status', updateRequestStatus)

router.delete('/:requestId', deleteRequest)

export default router