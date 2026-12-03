
import { z } from 'zod'
import Member from '../models/Member.js'

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(150).optional().default(''),
  district: z.string().trim().max(100).optional(),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  sortBy: z
    .enum(['createdAt', 'updatedAt', 'fullName', 'memberId'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

const statusSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']),
})

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// GET /api/admin/members
export async function getAllMembers(req, res, next) {
  try {
    const parsed = listQuerySchema.safeParse(req.query)

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: parsed.error.flatten(),
      })
    }

    const {
      page,
      limit,
      search,
      district,
      status,
      sortBy,
      sortOrder,
    } = parsed.data

    const filter = {}

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), 'i')

      filter.$or = [
        { memberId: searchRegex },
        { fullName: searchRegex },
        { mobile: searchRegex },
        { email: searchRegex },
        { district: searchRegex },
      ]
    }

    if (district) {
      filter.district = new RegExp(`^${escapeRegex(district)}$`, 'i')
    }

    if (status) {
      filter.status = status
    }

    const skip = (page - 1) * limit
    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 }

    const [members, total] = await Promise.all([
      Member.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Member.countDocuments(filter),
    ])

    return res.status(200).json({
      success: true,
      members,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    })
  } catch (error) {
    next(error)
  }
}

// GET /api/admin/members/:memberId
export async function getMemberById(req, res, next) {
  try {
    const member = await Member.findOne({
      memberId: req.params.memberId,
    }).lean()

    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found',
      })
    }

    return res.status(200).json({
      success: true,
      member,
    })
  } catch (error) {
    next(error)
  }
}

// PATCH /api/admin/members/:memberId/status
export async function updateMemberStatus(req, res, next) {
  try {
    const parsed = statusSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid member status',
        errors: parsed.error.flatten(),
      })
    }

    const member = await Member.findOneAndUpdate(
      { memberId: req.params.memberId },
      { $set: { status: parsed.data.status } },
      { new: true, runValidators: true },
    ).lean()

    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Member status updated successfully',
      member,
    })
  } catch (error) {
    next(error)
  }
}

// DELETE /api/admin/members/:memberId
export async function deleteMember(req, res, next) {
  try {
    const member = await Member.findOneAndDelete({
      memberId: req.params.memberId,
    }).lean()

    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Member deleted successfully',
      memberId: member.memberId,
    })
  } catch (error) {
    next(error)
  }
}
