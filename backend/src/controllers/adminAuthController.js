import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'

import Admin from '../models/Admin.js'

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .max(150),

  password: z
    .string()
    .min(1, 'Password is required')
    .max(128),
})

const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, 'Current password is required')
    .max(128),

  newPassword: z
    .string()
    .min(12, 'New password must be at least 12 characters')
    .max(128),
})

function createAccessToken(admin) {
  const secret = process.env.JWT_SECRET

  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters')
  }

  return jwt.sign(
    {
      role: admin.role,
      tokenVersion: admin.tokenVersion,
    },
    secret,
    {
      subject: admin._id.toString(),
      expiresIn: '8h',
      issuer: 'dropofhope-api',
      audience: 'dropofhope-admin',
    },
  )
}

function publicAdmin(admin) {
  return {
    id: admin._id.toString(),
    name: admin.name,
    email: admin.email,
    role: admin.role,
    lastLoginAt: admin.lastLoginAt,
  }
}

export async function adminLogin(req, res) {
  try {
    const validation = loginSchema.safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Please check your login information',
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      })
    }

    const { email, password } = validation.data

    const admin = await Admin.findOne({
      email: email.toLowerCase(),
    }).select('+passwordHash +tokenVersion')

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    const passwordMatches = await bcrypt.compare(
      password,
      admin.passwordHash,
    )

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      })
    }

    admin.lastLoginAt = new Date()
    await admin.save()

    const token = createAccessToken(admin)

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      expiresIn: 28800,
      admin: publicAdmin(admin),
    })
  } catch (error) {
    console.error('Admin login error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to login. Please try again.',
    })
  }
}

export async function getAdminProfile(req, res) {
  try {
    const admin = await Admin.findById(req.admin.id)

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Admin account not found or inactive',
      })
    }

    return res.status(200).json({
      success: true,
      admin: publicAdmin(admin),
    })
  } catch (error) {
    console.error('Admin profile error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve admin profile',
    })
  }
}

export async function adminLogout(req, res) {
  try {
    const admin = await Admin.findByIdAndUpdate(
      req.admin.id,
      {
        $inc: { tokenVersion: 1 },
      },
      { new: true },
    )

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Admin account not found',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Logout successful',
    })
  } catch (error) {
    console.error('Admin logout error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to logout. Please try again.',
    })
  }
}

export async function changeAdminPassword(req, res) {
  try {
    const validation = changePasswordSchema.safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Please check your password information',
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      })
    }

    const { currentPassword, newPassword } = validation.data

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from current password',
      })
    }

    const admin = await Admin.findById(req.admin.id)
      .select('+passwordHash +tokenVersion')

    if (!admin || !admin.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Admin account not found or inactive',
      })
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      admin.passwordHash,
    )

    if (!passwordMatches) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect',
      })
    }

    admin.passwordHash = await bcrypt.hash(newPassword, 12)
    admin.passwordChangedAt = new Date()
    admin.tokenVersion += 1

    await admin.save()

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully. Please login again.',
    })
  } catch (error) {
    console.error('Admin password change error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to change password. Please try again.',
    })
  }
}