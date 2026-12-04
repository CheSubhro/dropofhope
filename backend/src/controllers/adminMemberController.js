
import { z } from 'zod'
import Member from '../models/Member.js'

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(150).default(''),
  district: z.string().trim().max(100).optional(),
  membershipType: z.enum(['volunteer', 'associate', 'life']).optional(),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  sortBy: z
    .enum([
      'createdAt',
      'updatedAt',
      'fullName',
      'applicationId',
      'membershipType',
      'district',
      'status',
    ])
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
    const parsed = querySchema.safeParse(req.query)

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
      membershipType,
      status,
      sortBy,
      sortOrder,
    } = parsed.data

    const filter = {}

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i')

      filter.$or = [
        { applicationId: regex },
        { fullName: regex },
        { mobile: regex },
        { email: regex },
        { profession: regex },
        { locality: regex },
        { district: regex },
      ]
    }

    if (district) {
      filter.district = new RegExp(escapeRegex(district), 'i')
    }

    if (membershipType) {
      filter.membershipType = membershipType
    }

    if (status) {
      filter.status = status
    }

    const sort = {
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    }

    const skip = (page - 1) * limit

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

// GET /api/admin/members/:applicationId
export async function getMemberById(req, res, next) {
  try {
    const member = await Member.findOne({
      applicationId: req.params.applicationId,
    }).lean()

    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member application not found',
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

// PATCH /api/admin/members/:applicationId/status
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
      { applicationId: req.params.applicationId },
      { $set: { status: parsed.data.status } },
      { returnDocument: 'after', runValidators: true }
    ).lean()

    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member application not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: `Member application ${parsed.data.status} successfully`,
      member,
    })
  } catch (error) {
    next(error)
  }
}

// DELETE /api/admin/members/:applicationId
export async function deleteMember(req, res, next) {
  try {
    const member = await Member.findOneAndDelete({
      applicationId: req.params.applicationId,
    }).lean()

    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Member application not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Member application deleted successfully',
      deletedMember: member,
    })
  } catch (error) {
    next(error)
  }
}
