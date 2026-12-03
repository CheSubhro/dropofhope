import { z } from 'zod'

import Donor from '../models/Donor.js'

const bloodGroups = [
  'A+',
  'A-',
  'B+',
  'B-',
  'O+',
  'O-',
  'AB+',
  'AB-',
]

const donorStatuses = ['pending', 'approved', 'rejected']

const donorListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().max(100).optional(),

  bloodGroup: z.enum(bloodGroups).optional(),

  district: z.string().trim().min(1).max(100).optional(),

  status: z.enum(donorStatuses).optional(),

  sortBy: z
    .enum(['createdAt', 'updatedAt', 'fullName', 'donorId', 'lastDonation'])
    .default('createdAt'),

  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

const donorStatusSchema = z.object({
  status: z.enum(donorStatuses, {
    error: 'Status must be pending, approved or rejected',
  }),
})

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function getValidationErrors(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }))
}

// GET /api/admin/donors
export async function getAllDonors(req, res) {
  try {
    const validation = donorListQuerySchema.safeParse(req.query)

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid donor list filters',
        errors: getValidationErrors(validation.error),
      })
    }

    const {
      page,
      limit,
      search,
      bloodGroup,
      district,
      status,
      sortBy,
      sortOrder,
    } = validation.data

    const filter = {}

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), 'i')

      filter.$or = [
        { fullName: searchRegex },
        { mobile: searchRegex },
        { donorId: searchRegex },
      ]
    }

    if (bloodGroup) {
      filter.bloodGroup = bloodGroup
    }

    if (district) {
      filter.district = new RegExp(
        `^${escapeRegex(district)}$`,
        'i',
      )
    }

    if (status) {
      filter.status = status
    }

    const skip = (page - 1) * limit

    const sort = {
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    }

    const [donors, total] = await Promise.all([
      Donor.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),

      Donor.countDocuments(filter),
    ])

    const totalPages = Math.ceil(total / limit)

    return res.status(200).json({
      success: true,
      donors,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1 && total > 0,
      },
    })
  } catch (error) {
    console.error('Get donors error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve donors',
    })
  }
}

// GET /api/admin/donors/:donorId
export async function getDonorById(req, res) {
  try {
    const { donorId } = req.params

    const donor = await Donor.findOne({ donorId }).lean()

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found',
      })
    }

    return res.status(200).json({
      success: true,
      donor,
    })
  } catch (error) {
    console.error('Get donor details error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve donor details',
    })
  }
}

// PATCH /api/admin/donors/:donorId/status
export async function updateDonorStatus(req, res) {
  try {
    const validation = donorStatusSchema.safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid donor status',
        errors: getValidationErrors(validation.error),
      })
    }

    const donor = await Donor.findOneAndUpdate(
      { donorId: req.params.donorId },
      { $set: { status: validation.data.status } },
      {
        new: true,
        runValidators: true,
      },
    ).lean()

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Donor status updated successfully',
      donor: {
        donorId: donor.donorId,
        fullName: donor.fullName,
        status: donor.status,
        updatedAt: donor.updatedAt,
      },
    })
  } catch (error) {
    console.error('Update donor status error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update donor status',
    })
  }
}

// DELETE /api/admin/donors/:donorId
export async function deleteDonor(req, res) {
  try {
    const donor = await Donor.findOneAndDelete({
      donorId: req.params.donorId,
    })

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Donor deleted successfully',
      donor: {
        donorId: donor.donorId,
        fullName: donor.fullName,
      },
    })
  } catch (error) {
    console.error('Delete donor error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to delete donor',
    })
  }
}