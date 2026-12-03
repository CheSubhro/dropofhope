import { z } from 'zod'

import BloodRequest from '../models/BloodRequest.js'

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

const requestStatuses = [
  'pending',
  'verified',
  'fulfilled',
  'rejected',
  'cancelled',
]

const urgencyLevels = ['immediate', 'scheduled']

const requestListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().max(100).optional(),

  bloodGroup: z.enum(bloodGroups).optional(),

  district: z.string().trim().min(1).max(100).optional(),

  status: z.enum(requestStatuses).optional(),

  urgency: z.enum(urgencyLevels).optional(),

  sortBy: z
    .enum([
      'createdAt',
      'updatedAt',
      'requiredDate',
      'patientName',
      'urgency',
      'status',
    ])
    .default('createdAt'),

  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

const requestStatusSchema = z.object({
  status: z.enum(requestStatuses),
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

// GET /api/admin/requests
export async function getAllRequests(req, res) {
  try {
    const validation = requestListQuerySchema.safeParse(req.query)

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blood request filters',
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
      urgency,
      sortBy,
      sortOrder,
    } = validation.data

    const filter = {}

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), 'i')

      filter.$or = [
        { requestId: searchRegex },
        { patientName: searchRegex },
        { mobile: searchRegex },
        { hospitalName: searchRegex },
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

    if (urgency) {
      filter.urgency = urgency
    }

    const skip = (page - 1) * limit

    const sort = {
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    }

    const [requests, total] = await Promise.all([
      BloodRequest.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),

      BloodRequest.countDocuments(filter),
    ])

    const totalPages = Math.ceil(total / limit)

    return res.status(200).json({
      success: true,
      requests,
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
    console.error('Get blood requests error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve blood requests',
    })
  }
}

// GET /api/admin/requests/:requestId
export async function getRequestById(req, res) {
  try {
    const request = await BloodRequest.findOne({
      requestId: req.params.requestId,
    }).lean()

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found',
      })
    }

    return res.status(200).json({
      success: true,
      request,
    })
  } catch (error) {
    console.error('Get blood request details error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve blood request details',
    })
  }
}

// PATCH /api/admin/requests/:requestId/status
export async function updateRequestStatus(req, res) {
  try {
    const validation = requestStatusSchema.safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid blood request status',
        errors: getValidationErrors(validation.error),
      })
    }

    const request = await BloodRequest.findOneAndUpdate(
      { requestId: req.params.requestId },
      { $set: { status: validation.data.status } },
      {
        new: true,
        runValidators: true,
      },
    ).lean()

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Blood request status updated successfully',
      request: {
        requestId: request.requestId,
        patientName: request.patientName,
        status: request.status,
        updatedAt: request.updatedAt,
      },
    })
  } catch (error) {
    console.error('Update blood request status error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update blood request status',
    })
  }
}

// DELETE /api/admin/requests/:requestId
export async function deleteRequest(req, res) {
  try {
    const request = await BloodRequest.findOneAndDelete({
      requestId: req.params.requestId,
    })

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Blood request not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Blood request deleted successfully',
      request: {
        requestId: request.requestId,
        patientName: request.patientName,
      },
    })
  } catch (error) {
    console.error('Delete blood request error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to delete blood request',
    })
  }
}