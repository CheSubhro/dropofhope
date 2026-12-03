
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
router.get('/:memberId', getMemberById)
router.patch('/:memberId/status', updateMemberStatus)
router.delete('/:memberId', deleteMember)

export default router
