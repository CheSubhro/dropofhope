
import { z } from 'zod'
import DonationConfirmation from '../models/DonationConfirmation.js'

const querySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(150).default(''),
  status: z.enum(['pending', 'verified', 'rejected']).optional(),
  sortBy: z
    .enum(['createdAt', 'updatedAt', 'name', 'amount', 'status', 'verifiedAt'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

const statusSchema = z.object({
  status: z.enum(['pending', 'verified', 'rejected']),
})

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// GET /api/admin/donations
export async function getAllDonations(req, res, next) {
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
      status,
      sortBy,
      sortOrder,
    } = parsed.data

    const filter = {}

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i')

      filter.$or = [
        { confirmationId: regex },
        { name: regex },
        { mobile: regex },
        { utr: regex },
        { email: regex },
      ]
    }

    if (status) {
      filter.status = status
    }

    const sort = {
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    }

    const skip = (page - 1) * limit

    const [donations, total] = await Promise.all([
      DonationConfirmation.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),

      DonationConfirmation.countDocuments(filter),
    ])

    return res.status(200).json({
      success: true,
      donations,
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

// GET /api/admin/donations/:confirmationId
export async function getDonationById(req, res, next) {
  try {
    const donation = await DonationConfirmation.findOne({
      confirmationId: req.params.confirmationId,
    }).lean()

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation confirmation not found',
      })
    }

    return res.status(200).json({
      success: true,
      donation,
    })
  } catch (error) {
    next(error)
  }
}

// PATCH /api/admin/donations/:confirmationId/status
export async function updateDonationStatus(req, res, next) {
  try {
    const parsed = statusSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid donation status',
        errors: parsed.error.flatten(),
      })
    }

    const { status } = parsed.data

    const update = {
      status,
      verifiedAt: status === 'verified' ? new Date() : null,
    }

    const donation = await DonationConfirmation.findOneAndUpdate(
      { confirmationId: req.params.confirmationId },
      { $set: update },
      { returnDocument: 'after', runValidators: true }
    ).lean()

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation confirmation not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: `Donation confirmation ${status} successfully`,
      donation,
    })
  } catch (error) {
    next(error)
  }
}

// DELETE /api/admin/donations/:confirmationId
export async function deleteDonation(req, res, next) {
  try {
    const donation = await DonationConfirmation.findOneAndDelete({
      confirmationId: req.params.confirmationId,
    }).lean()

    if (!donation) {
      return res.status(404).json({
        success: false,
        message: 'Donation confirmation not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Donation confirmation deleted successfully',
      deletedDonation: donation,
    })
  } catch (error) {
    next(error)
  }
}
