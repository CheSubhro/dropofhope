import Donor from '../models/Donor.js'
import Camp from '../models/Camp.js'
import BloodRequest from '../models/BloodRequest.js'
import Member from '../models/Member.js'
import Doctor from '../models/Doctor.js'
import DonationConfirmation from '../models/DonationConfirmation.js'

export async function getDashboardOverview(req, res) {
  try {
    const [
      totalDonors,
      pendingDonors,

      totalRequests,
      pendingRequests,

      totalCamps,
      pendingCamps,

      totalMembers,
      pendingMembers,

      totalDoctors,
      pendingDoctors,

      totalDonations,
      pendingDonations,

      verifiedDonationAmount,
      pendingDonationAmount,
    ] = await Promise.all([
      Donor.countDocuments(),
      Donor.countDocuments({ status: 'pending' }),

      BloodRequest.countDocuments(),
      BloodRequest.countDocuments({ status: 'pending' }),

      Camp.countDocuments(),
      Camp.countDocuments({ status: 'pending' }),

      Member.countDocuments(),
      Member.countDocuments({ status: 'pending' }),

      Doctor.countDocuments(),
      Doctor.countDocuments({ status: 'pending' }),

      DonationConfirmation.countDocuments(),
      DonationConfirmation.countDocuments({ status: 'pending' }),

      DonationConfirmation.aggregate([
        { $match: { status: 'verified' } },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' },
          },
        },
      ]),

      DonationConfirmation.aggregate([
        { $match: { status: 'pending' } },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' },
          },
        },
      ]),
    ])

    return res.status(200).json({
      success: true,
      dashboard: {
        donors: {
          total: totalDonors,
          pending: pendingDonors,
        },

        bloodRequests: {
          total: totalRequests,
          pending: pendingRequests,
        },

        camps: {
          total: totalCamps,
          pending: pendingCamps,
        },

        members: {
          total: totalMembers,
          pending: pendingMembers,
        },

        doctors: {
          total: totalDoctors,
          pending: pendingDoctors,
        },

        donations: {
          total: totalDonations,
          pending: pendingDonations,
          verifiedAmount: verifiedDonationAmount[0]?.total || 0,
          pendingAmount: pendingDonationAmount[0]?.total || 0,
        },

        generatedAt: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error('Admin dashboard overview error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to load dashboard overview',
    })
  }
}