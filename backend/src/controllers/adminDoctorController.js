
import { z } from 'zod'
import Doctor from '../models/Doctor.js'

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(150).optional().default(''),
  district: z.string().trim().max(100).optional(),
  specialty: z.string().trim().max(100).optional(),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  sortBy: z
    .enum(['createdAt', 'updatedAt', 'fullName', 'applicationId'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
})

const statusSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']),
})

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// GET /api/admin/doctors
export async function getAllDoctors(req, res, next) {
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
      specialty,
      status,
      sortBy,
      sortOrder,
    } = parsed.data

    const filter = {}

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), 'i')

      filter.$or = [
        { applicationId: searchRegex },
        { fullName: searchRegex },
        { registrationNumber: searchRegex },
        { qualification: searchRegex },
        { specialty: searchRegex },
        { mobile: searchRegex },
        { email: searchRegex },
        { hospital: searchRegex },
      ]
    }

    if (district) {
      filter.district = new RegExp(`^${escapeRegex(district)}$`, 'i')
    }

    if (specialty) {
      filter.specialty = new RegExp(`^${escapeRegex(specialty)}$`, 'i')
    }

    if (status) {
      filter.status = status
    }

    const skip = (page - 1) * limit
    const sort = {
      [sortBy]: sortOrder === 'asc' ? 1 : -1,
    }

    const [doctors, total] = await Promise.all([
      Doctor.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Doctor.countDocuments(filter),
    ])

    return res.status(200).json({
      success: true,
      doctors,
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

// GET /api/admin/doctors/:applicationId
export async function getDoctorById(req, res, next) {
  try {
    const doctor = await Doctor.findOne({
      applicationId: req.params.applicationId,
    }).lean()

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor application not found',
      })
    }

    return res.status(200).json({
      success: true,
      doctor,
    })
  } catch (error) {
    next(error)
  }
}

// PATCH /api/admin/doctors/:applicationId/status
export async function updateDoctorStatus(req, res, next) {
  try {
    const parsed = statusSchema.safeParse(req.body)

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor status',
        errors: parsed.error.flatten(),
      })
    }

    const doctor = await Doctor.findOneAndUpdate(
      { applicationId: req.params.applicationId },
      { $set: { status: parsed.data.status } },
      { returnDocument: 'after', runValidators: true }
    ).lean()

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor application not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Doctor status updated successfully',
      doctor,
    })
  } catch (error) {
    next(error)
  }
}

// DELETE /api/admin/doctors/:applicationId
export async function deleteDoctor(req, res, next) {
  try {
    const doctor = await Doctor.findOneAndDelete({
      applicationId: req.params.applicationId,
    }).lean()

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor application not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Doctor application deleted successfully',
      applicationId: doctor.applicationId,
    })
  } catch (error) {
    next(error)
  }
}
