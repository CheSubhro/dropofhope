
import { z } from 'zod'
import Camp from '../models/Camp.js'

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(150).optional().default(''),
  district: z.string().trim().max(100).optional(),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  sortBy: z
    .enum(['createdAt', 'updatedAt', 'date', 'orgName', 'expectedDonors'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

const statusSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']),
})

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// GET /api/admin/camps
export async function getAllCamps(req, res, next) {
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
        { applicationId: searchRegex },
        { orgName: searchRegex },
        { orgType: searchRegex },
        { contactName: searchRegex },
        { mobile: searchRegex },
        { campName: searchRegex },
        { city: searchRegex },
        { venue: searchRegex },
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

    const [camps, total] = await Promise.all([
      Camp.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Camp.countDocuments(filter),
    ])

    return res.status(200).json({
      success: true,
      camps,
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

// GET /api/admin/camps/:applicationId
export async function getCampById(req, res, next) {
  try {
    const camp = await Camp.findOne({
      applicationId: req.params.applicationId,
    }).lean()

    if (!camp) {
      return res.status(404).json({
        success: false,
        message: 'Camp application not found',
      })
    }

    return res.status(200).json({
      success: true,
      camp,
    })
  } catch (error) {
    next(error)
  }
}

// PATCH /api/admin/camps/:applicationId/status
export async function updateCampStatus(req, res, next) {
  try {
    const parsed = statusSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status',
        errors: parsed.error.flatten(),
      })
    }

    const camp = await Camp.findOneAndUpdate(
      { applicationId: req.params.applicationId },
      { $set: { status: parsed.data.status } },
      { returnDocument: 'after', runValidators: true }
    ).lean()

    if (!camp) {
      return res.status(404).json({
        success: false,
        message: 'Camp application not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Camp status updated successfully',
      camp,
    })
  } catch (error) {
    next(error)
  }
}

// DELETE /api/admin/camps/:applicationId
export async function deleteCamp(req, res, next) {
  try {
    const camp = await Camp.findOneAndDelete({
      applicationId: req.params.applicationId,
    }).lean()

    if (!camp) {
      return res.status(404).json({
        success: false,
        message: 'Camp application not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Camp application deleted successfully',
      applicationId: camp.applicationId,
    })
  } catch (error) {
    next(error)
  }
}
