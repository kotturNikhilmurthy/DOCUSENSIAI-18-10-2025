/**
 * Database Seeding Script
 * Creates initial test data for development
 * 
 * Usage: node scripts/seedDatabase.js
 */

import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Rule from '../models/Rule.js';

dotenv.config();

// Sample users
const users = [
  {
    name: 'Admin User',
    email: 'admin@docusense.com',
    password: 'admin123',
    role: 'admin',
  },
  {
    name: 'Test User',
    email: 'test@docusense.com',
    password: 'test123',
    role: 'user',
  },
  {
    name: 'Demo User',
    email: 'demo@docusense.com',
    password: 'demo123',
    role: 'user',
  },
];

// Sample validation rules
const rules = [
  {
    name: 'Invoice Number Required',
    description: 'Every invoice must have an invoice number',
    documentType: 'Invoice',
    fieldName: 'invoiceNumber',
    validationType: 'required',
    validationConfig: {
      errorMessage: 'Invoice number is required',
    },
    isActive: true,
    priority: 10,
  },
  {
    name: 'Amount Validation',
    description: 'Invoice amount must be positive',
    documentType: 'Invoice',
    fieldName: 'amount',
    validationType: 'range',
    validationConfig: {
      min: 0.01,
      max: 1000000,
      errorMessage: 'Amount must be between $0.01 and $1,000,000',
    },
    isActive: true,
    priority: 9,
  },
  {
    name: 'Vendor Name Required',
    description: 'Invoice must have vendor information',
    documentType: 'Invoice',
    fieldName: 'vendor',
    validationType: 'required',
    validationConfig: {
      errorMessage: 'Vendor name is required',
    },
    isActive: true,
    priority: 8,
  },
  {
    name: 'Employee ID Format',
    description: 'Employee ID must follow standard format',
    documentType: 'Employee Form',
    fieldName: 'employeeId',
    validationType: 'pattern',
    validationConfig: {
      pattern: '^[A-Z]{2,3}[0-9]{4,6}$',
      errorMessage: 'Employee ID must be in format: ABC1234',
    },
    isActive: true,
    priority: 7,
  },
  {
    name: 'Email Validation',
    description: 'Employee email must be valid',
    documentType: 'Employee Form',
    fieldName: 'email',
    validationType: 'email',
    validationConfig: {
      errorMessage: 'Please provide a valid email address',
    },
    isActive: true,
    priority: 6,
  },
  {
    name: 'Payslip Amount Check',
    description: 'Salary must be positive',
    documentType: 'Payslip',
    fieldName: 'amount',
    validationType: 'range',
    validationConfig: {
      min: 0,
      max: 500000,
      errorMessage: 'Salary must be a valid positive amount',
    },
    isActive: true,
    priority: 8,
  },
];

// Connect and seed
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB\n');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Rule.deleteMany({});
    console.log('✅ Existing data cleared\n');

    // Create users
    console.log('👥 Creating users...');
    const createdUsers = await User.create(users);
    console.log(`✅ Created ${createdUsers.length} users:`);
    createdUsers.forEach(user => {
      console.log(`   - ${user.name} (${user.email}) - ${user.role}`);
    });
    console.log('');

    // Create rules with first user as creator
    console.log('📋 Creating validation rules...');
    const rulesWithCreator = rules.map(rule => ({
      ...rule,
      createdBy: createdUsers[0]._id,
    }));
    const createdRules = await Rule.create(rulesWithCreator);
    console.log(`✅ Created ${createdRules.length} validation rules:`);
    createdRules.forEach(rule => {
      console.log(`   - ${rule.name} (${rule.documentType})`);
    });
    console.log('');

    // Display credentials
    console.log('═══════════════════════════════════════════════');
    console.log('🔐 Test User Credentials:');
    console.log('═══════════════════════════════════════════════');
    console.log('\n👤 Admin Account:');
    console.log('   Email: admin@docusense.com');
    console.log('   Password: admin123');
    console.log('\n👤 Test Account:');
    console.log('   Email: test@docusense.com');
    console.log('   Password: test123');
    console.log('\n👤 Demo Account:');
    console.log('   Email: demo@docusense.com');
    console.log('   Password: demo123');
    console.log('\n═══════════════════════════════════════════════');
    console.log('\n✨ Database seeding completed successfully!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run seeder
seedDatabase();
