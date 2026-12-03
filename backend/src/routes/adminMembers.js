
import express from 'express'
import { requireAdmin } from '../middleware/adminAuth.js'

import {
  getAllMembers,
  getMemberById,
  updateMemberStatus,
  deleteMember,
} from '../controllers/adminMemberController.js'

const router = express.Router()

router.use(requireAdmin)

router.get('/', getAllMembers)
router.get('/:applicationId', getMemberById)
router.patch('/:applicationId/status', updateMemberStatus)
router.delete('/:applicationId', deleteMember)

export default router
