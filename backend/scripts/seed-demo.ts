/**
 * Demo seed script — creates 4 demo users + realistic sample data.
 *
 * Usage (from backend/ directory):
 *   npx tsx scripts/seed-demo.ts
 *
 * Safe to re-run: skips users/data that already exist.
 */

import '../src/config/env.js'
import mongoose, { Types } from 'mongoose'
import { UserModel } from '../src/models/user.js'
import { ReportModel } from '../src/models/report.js'
import { DonationModel } from '../src/models/donation.js'
import { NotificationModel } from '../src/models/notification.js'
import { hashPassword } from '../src/auth/password.js'

const MONGO_URI = process.env.MONGODB_URI!

// ── Demo accounts ────────────────────────────────────────────────────────────

const DEMO_USERS = [
  { displayName: 'Arjun Mehta', email: 'citizen@test.com', role: 'citizen' as const, password: 'Test@1234567' },
  { displayName: 'Priya Sharma', email: 'donor@test.com', role: 'donor' as const, password: 'Test@1234567' },
  { displayName: 'Hope Relief NGO', email: 'ngo@test.com', role: 'ngo' as const, password: 'Test@1234567' },
  { displayName: 'Rahul Verma', email: 'volunteer@test.com', role: 'volunteer' as const, password: 'Test@1234567' },
]

async function upsertUser(u: typeof DEMO_USERS[number]) {
  const existing = await UserModel.findOne({ email: u.email }).lean()
  if (existing) {
    console.log(`  SKIP  user already exists: ${u.email}`)
    return existing._id as Types.ObjectId
  }

  const base: Record<string, unknown> = {
    displayName: u.displayName,
    email: u.email,
    role: u.role,
    accountStatus: 'active',
    emailVerified: true,
    auth: { passwordHash: await hashPassword(u.password) },
  }

  if (u.role === 'ngo') {
    base.organizationProfile = {
      name: 'Hope Relief Foundation',
      registrationNumber: 'NGO-2024-MH-00412',
      verificationStatus: 'verified',
    }
  }

  if (u.role === 'volunteer') {
    base.volunteerProfile = {
      phone: '+91-9876543210',
      skills: ['logistics', 'first-aid', 'driving'],
      availability: 'available',
      serviceRadiusKm: 15,
      areas: ['Mumbai', 'Thane'],
      verificationStatus: 'verified',
      currentWorkload: 1,
      affiliation: 'ngo',
    }
  }

  const created = await UserModel.create(base)
  console.log(`  CREATE user: ${u.email} (${u.role})`)
  return created._id as Types.ObjectId
}

// ── Reports ──────────────────────────────────────────────────────────────────

async function seedReports(citizenId: Types.ObjectId) {
  const count = await ReportModel.countDocuments({ reporter: citizenId })
  if (count > 0) {
    console.log(`  SKIP  reports already exist for citizen`)
    return
  }

  const reports = [
    {
      reporter: citizenId,
      title: 'Critical potable water shortage — Sector 7 Colony',
      description: 'Approximately 140 households in Sector 7 have had no access to clean drinking water for 3 days following the flood. Children and elderly residents are severely affected. Nearest water tanker point is 8 km away and inaccessible due to road damage.',
      needCategory: 'water',
      urgency: 'critical',
      status: 'submitted',
      affectedPersonCount: 560,
      location: { type: 'Point' as const, coordinates: [72.8777, 19.0760] },
      requestedResources: [
        { category: 'Bottled Water', quantity: 500, unit: 'litres' },
        { category: 'Water Purification Tablets', quantity: 200, unit: 'packets' },
      ],
    },
    {
      reporter: citizenId,
      title: 'Emergency food rations needed — Dharavi Relief Camp',
      description: 'Relief camp at Dharavi community hall is sheltering 85 displaced families. Current food stock will last only 1 more day. Urgent need for dry rations, ready-to-eat meals and infant formula.',
      needCategory: 'food',
      urgency: 'high',
      status: 'under_review',
      affectedPersonCount: 340,
      location: { type: 'Point' as const, coordinates: [72.8554, 19.0418] },
      requestedResources: [
        { category: 'Dry Rations', quantity: 85, unit: 'family kits' },
        { category: 'Infant Formula', quantity: 30, unit: 'tins' },
      ],
    },
    {
      reporter: citizenId,
      title: 'Medical assistance required — elderly residents',
      description: 'Several elderly residents in Building C, Andheri East are unable to evacuate and require blood pressure medication and insulin. No medical personnel have visited in 48 hours.',
      needCategory: 'medical',
      urgency: 'high',
      status: 'verified',
      affectedPersonCount: 12,
      location: { type: 'Point' as const, coordinates: [72.8697, 19.1136] },
    },
    {
      reporter: citizenId,
      title: 'Temporary shelter needed for flood-displaced families',
      description: 'Around 20 families from low-lying areas near Mithi River have lost their homes. They are currently staying in an open school corridor with no bedding or sanitation access.',
      needCategory: 'shelter',
      urgency: 'medium',
      status: 'draft',
      affectedPersonCount: 80,
      location: { type: 'Point' as const, coordinates: [72.8479, 19.0596] },
    },
    {
      reporter: citizenId,
      title: 'Resolved: Blankets distributed to Kurla shelter',
      description: 'Blankets and warm clothing were needed for 60 people at the Kurla night shelter. This request has been fulfilled by the NGO team.',
      needCategory: 'shelter',
      urgency: 'low',
      status: 'resolved',
      affectedPersonCount: 60,
      location: { type: 'Point' as const, coordinates: [72.8826, 19.0728] },
    },
  ]

  await ReportModel.insertMany(reports)
  console.log(`  CREATE ${reports.length} reports for citizen`)
}

// ── Donations ─────────────────────────────────────────────────────────────────

async function seedDonations(donorId: Types.ObjectId) {
  const count = await DonationModel.countDocuments({ donor: donorId })
  if (count > 0) {
    console.log(`  SKIP  donations already exist for donor`)
    return
  }

  const donations = [
    {
      donor: donorId,
      resourceCategory: 'Bottled Water',
      description: 'Sealed 1-litre mineral water bottles from certified supplier. Stored in dry warehouse, no cold chain required. Available for immediate pickup from Andheri West depot.',
      quantity: 1000,
      quantityReserved: 200,
      quantityAllocated: 0,
      unit: 'litres',
      condition: 'new' as const,
      availabilityStatus: 'reserved' as const,
      location: { type: 'Point' as const, coordinates: [72.8369, 19.1197] },
      expiryDate: new Date('2026-03-01'),
    },
    {
      donor: donorId,
      resourceCategory: 'Dry Ration Kits',
      description: 'Pre-packed family ration kits containing rice (5kg), dal (2kg), cooking oil (1L), salt and spices. Each kit feeds a family of 4 for one week. Packed and labelled.',
      quantity: 150,
      quantityReserved: 0,
      quantityAllocated: 0,
      unit: 'kits',
      condition: 'new' as const,
      availabilityStatus: 'available' as const,
      location: { type: 'Point' as const, coordinates: [72.8479, 19.0760] },
      expiryDate: new Date('2025-12-31'),
    },
    {
      donor: donorId,
      resourceCategory: 'First Aid Kits',
      description: 'Standard Red Cross first aid kits with bandages, antiseptic, gloves, scissors and basic medicines. Sealed and within expiry. Suitable for field deployment.',
      quantity: 50,
      quantityReserved: 0,
      quantityAllocated: 50,
      unit: 'kits',
      condition: 'new' as const,
      availabilityStatus: 'allocated' as const,
      location: { type: 'Point' as const, coordinates: [72.8777, 19.0760] },
    },
    {
      donor: donorId,
      resourceCategory: 'Tarpaulin Sheets',
      description: 'Heavy-duty 12x15 ft waterproof tarpaulin sheets for emergency shelter. UV resistant, with reinforced eyelets. Good condition, used once for a previous relief camp.',
      quantity: 80,
      quantityReserved: 0,
      quantityAllocated: 0,
      unit: 'sheets',
      condition: 'good' as const,
      availabilityStatus: 'available' as const,
      location: { type: 'Point' as const, coordinates: [72.8554, 19.1300] },
    },
    {
      donor: donorId,
      resourceCategory: 'Infant Formula',
      description: 'Stage 1 and Stage 2 infant formula tins. All within expiry date (checked). Donated by a supermarket chain after a store closure. Stored in climate-controlled facility.',
      quantity: 120,
      quantityReserved: 30,
      quantityAllocated: 0,
      unit: 'tins',
      condition: 'new' as const,
      availabilityStatus: 'partially_allocated' as const,
      location: { type: 'Point' as const, coordinates: [72.8697, 19.0596] },
      expiryDate: new Date('2025-09-15'),
    },
  ]

  await DonationModel.insertMany(donations)
  console.log(`  CREATE ${donations.length} donations for donor`)
}

// ── Notifications ─────────────────────────────────────────────────────────────

async function seedNotifications(citizenId: Types.ObjectId, donorId: Types.ObjectId) {
  const count = await NotificationModel.countDocuments({
    recipient: { $in: [citizenId, donorId] },
  })
  if (count > 0) {
    console.log(`  SKIP  notifications already exist`)
    return
  }

  const fakeEntityId = new Types.ObjectId()

  const notifications = [
    {
      recipient: citizenId,
      eventType: 'report_status_changed',
      title: 'Your relief request is under review',
      message: 'Hope Relief NGO has started reviewing your food ration request for Dharavi Relief Camp. You will be notified when a decision is made.',
      relatedEntityType: 'Report',
      relatedEntityId: fakeEntityId,
      createdAt: new Date(Date.now() - 1000 * 60 * 30),
    },
    {
      recipient: citizenId,
      eventType: 'report_status_changed',
      title: 'Relief request verified ✓',
      message: 'Your medical assistance request for elderly residents in Andheri East has been verified by a coordinator. Resources are being allocated.',
      relatedEntityType: 'Report',
      relatedEntityId: fakeEntityId,
      readAt: new Date(Date.now() - 1000 * 60 * 10),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
    },
    {
      recipient: citizenId,
      eventType: 'report_resolved',
      title: 'Relief delivered — request resolved',
      message: 'Your blanket request for Kurla shelter has been marked as resolved. 60 beneficiaries received supplies. Thank you for reporting.',
      relatedEntityType: 'Report',
      relatedEntityId: fakeEntityId,
      readAt: new Date(Date.now() - 1000 * 60 * 60 * 5),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
    },
    {
      recipient: donorId,
      eventType: 'donation_reserved',
      title: 'Your water donation has been reserved',
      message: '200 litres of your Bottled Water listing have been reserved by Hope Relief NGO for the Sector 7 water shortage operation.',
      relatedEntityType: 'Donation',
      relatedEntityId: fakeEntityId,
      createdAt: new Date(Date.now() - 1000 * 60 * 45),
    },
    {
      recipient: donorId,
      eventType: 'donation_allocated',
      title: 'First Aid Kits fully allocated',
      message: 'All 50 First Aid Kits you listed have been fully allocated to an active relief operation. A volunteer has been assigned for pickup.',
      relatedEntityType: 'Donation',
      relatedEntityId: fakeEntityId,
      readAt: new Date(Date.now() - 1000 * 60 * 20),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    },
  ]

  await NotificationModel.insertMany(notifications)
  console.log(`  CREATE ${notifications.length} notifications`)
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\nReliefGrid Demo Seed Script')
  console.log('─'.repeat(40))

  await mongoose.connect(MONGO_URI)
  console.log('Connected to MongoDB\n')

  console.log('Users:')
  const ids: Record<string, Types.ObjectId> = {}
  for (const u of DEMO_USERS) {
    ids[u.role] = await upsertUser(u)
  }

  console.log('\nReports:')
  await seedReports(ids.citizen)

  console.log('\nDonations:')
  await seedDonations(ids.donor)

  console.log('\nNotifications:')
  await seedNotifications(ids.citizen, ids.donor)

  console.log('\n─'.repeat(40))
  console.log('Done! Demo accounts ready:\n')
  console.log('  citizen@test.com   / Test@1234567')
  console.log('  donor@test.com     / Test@1234567')
  console.log('  ngo@test.com       / Test@1234567')
  console.log('  volunteer@test.com / Test@1234567')
  console.log('')

  await mongoose.disconnect()
}

main().catch((err: unknown) => {
  console.error('Seed failed:', err instanceof Error ? err.message : err)
  process.exit(1)
})
