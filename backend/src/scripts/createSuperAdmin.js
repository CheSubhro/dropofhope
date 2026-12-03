import 'dotenv/config'
import bcrypt from 'bcryptjs'

import { connectDB } from '../config/db.js'
import Admin from '../models/Admin.js'

async function createSuperAdmin() {
  try {
    const name = process.env.SUPER_ADMIN_NAME
    const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase()
    const password = process.env.SUPER_ADMIN_PASSWORD

    if (!name || !email || !password) {
      throw new Error(
        'SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD are required',
      )
    }

    if (password.length < 12 || password.length > 128) {
      throw new Error(
        'SUPER_ADMIN_PASSWORD must be between 12 and 128 characters',
      )
    }

    await connectDB()

    const existingAdmin = await Admin.findOne({ email })

    if (existingAdmin) {
      console.log('Super Admin already exists. No changes were made.')
      return
    }

    const passwordHash = await bcrypt.hash(password, 12)

    await Admin.create({
      name,
      email,
      passwordHash,
      role: 'super_admin',
      isActive: true,
    })

    console.log('Super Admin created successfully.')
    console.log('Email:', email)
  } catch (error) {
    console.error('Super Admin creation failed:', error.message)
    process.exitCode = 1
  } finally {
    const mongoose = await import('mongoose')
    await mongoose.default.disconnect().catch(() => {})
  }
}

createSuperAdmin()