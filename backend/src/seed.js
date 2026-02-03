require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Institution = require('./models/Institution');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Institution.deleteMany({});

    // Create Super Admin
    console.log('Creating Super Admin...');
    const superAdmin = await User.create({
      firstName: 'Super',
      lastName: 'Admin',
      email: 'admin@skillsage.com',
      password: 'admin123',
      role: 'superadmin',
      status: 'active'
    });
    console.log('✓ Super Admin created:', superAdmin.email);

    // Create Institution 1
    console.log('\nCreating ABC University...');
    const institution1 = await Institution.create({
      name: 'ABC University',
      code: 'ABCU',
      email: 'info@abcu.edu',
      phone: '1234567890',
      address: {
        street: '123 Main Street',
        city: 'New York',
        state: 'NY',
        country: 'USA',
        zipCode: '10001'
      },
      status: 'active',
      subscriptionPlan: 'premium',
      maxUsers: 500
    });
    console.log('✓ Institution created:', institution1.name);

    // Create Institution Admin for ABC University
    console.log('Creating Institution Admin...');
    const instAdmin1 = await User.create({
      firstName: 'John',
      lastName: 'Admin',
      email: 'john.admin@abcu.edu',
      password: 'admin123',
      role: 'institutionadmin',
      institution: institution1._id,
      phone: '9876543210',
      status: 'active'
    });
    console.log('✓ Institution Admin created:', instAdmin1.email);

    // Create Faculty for ABC University
    console.log('Creating Faculty members...');
    const faculty1 = await User.create({
      firstName: 'Dr. Sarah',
      lastName: 'Johnson',
      email: 'sarah.johnson@abcu.edu',
      password: 'faculty123',
      role: 'faculty',
      institution: institution1._id,
      employeeId: 'FAC001',
      department: 'Computer Science',
      phone: '5551234567',
      joiningDate: new Date('2024-01-15'),
      status: 'active'
    });
    console.log('✓ Faculty created:', faculty1.email);

    const faculty2 = await User.create({
      firstName: 'Dr. Michael',
      lastName: 'Brown',
      email: 'michael.brown@abcu.edu',
      password: 'faculty123',
      role: 'faculty',
      institution: institution1._id,
      employeeId: 'FAC002',
      department: 'Mathematics',
      phone: '5559876543',
      joiningDate: new Date('2023-08-20'),
      status: 'active'
    });
    console.log('✓ Faculty created:', faculty2.email);

    // Create Students for ABC University
    console.log('Creating Students...');
    const student1 = await User.create({
      firstName: 'Alice',
      lastName: 'Smith',
      email: 'alice.smith@abcu.edu',
      password: 'student123',
      role: 'student',
      institution: institution1._id,
      studentId: 'STU001',
      department: 'Computer Science',
      course: 'B.Tech',
      semester: 3,
      phone: '5551112222',
      joiningDate: new Date('2023-08-01'),
      status: 'active'
    });
    console.log('✓ Student created:', student1.email);

    const student2 = await User.create({
      firstName: 'Bob',
      lastName: 'Wilson',
      email: 'bob.wilson@abcu.edu',
      password: 'student123',
      role: 'student',
      institution: institution1._id,
      studentId: 'STU002',
      department: 'Computer Science',
      course: 'B.Tech',
      semester: 3,
      phone: '5553334444',
      joiningDate: new Date('2023-08-01'),
      status: 'active'
    });
    console.log('✓ Student created:', student2.email);

    const student3 = await User.create({
      firstName: 'Carol',
      lastName: 'Davis',
      email: 'carol.davis@abcu.edu',
      password: 'student123',
      role: 'student',
      institution: institution1._id,
      studentId: 'STU003',
      department: 'Mathematics',
      course: 'B.Sc',
      semester: 5,
      phone: '5555556666',
      joiningDate: new Date('2022-08-01'),
      status: 'active'
    });
    console.log('✓ Student created:', student3.email);

    // Create Institution 2
    console.log('\nCreating XYZ College...');
    const institution2 = await Institution.create({
      name: 'XYZ College',
      code: 'XYZC',
      email: 'contact@xyzc.edu',
      phone: '9998887777',
      address: {
        street: '456 College Ave',
        city: 'Boston',
        state: 'MA',
        country: 'USA',
        zipCode: '02101'
      },
      status: 'active',
      subscriptionPlan: 'basic',
      maxUsers: 200
    });
    console.log('✓ Institution created:', institution2.name);

    // Create Institution Admin for XYZ College
    const instAdmin2 = await User.create({
      firstName: 'Emily',
      lastName: 'Taylor',
      email: 'emily.taylor@xyzc.edu',
      password: 'admin123',
      role: 'institutionadmin',
      institution: institution2._id,
      phone: '7778889999',
      status: 'active'
    });
    console.log('✓ Institution Admin created:', instAdmin2.email);

    // Create Faculty for XYZ College
    const faculty3 = await User.create({
      firstName: 'Prof. David',
      lastName: 'Lee',
      email: 'david.lee@xyzc.edu',
      password: 'faculty123',
      role: 'faculty',
      institution: institution2._id,
      employeeId: 'FAC101',
      department: 'Physics',
      phone: '6665554444',
      joiningDate: new Date('2024-02-01'),
      status: 'active'
    });
    console.log('✓ Faculty created:', faculty3.email);

    // Create Students for XYZ College
    const student4 = await User.create({
      firstName: 'Diana',
      lastName: 'Martinez',
      email: 'diana.martinez@xyzc.edu',
      password: 'student123',
      role: 'student',
      institution: institution2._id,
      studentId: 'STU101',
      department: 'Physics',
      course: 'B.Sc',
      semester: 2,
      phone: '4443332222',
      joiningDate: new Date('2024-01-15'),
      status: 'active'
    });
    console.log('✓ Student created:', student4.email);

    console.log('\n========================================');
    console.log('Database seeded successfully!');
    console.log('========================================');
    console.log('\nLogin Credentials:');
    console.log('\nSuper Admin:');
    console.log('  Email: admin@skillsage.com');
    console.log('  Password: admin123');
    console.log('\nABC University - Institution Admin:');
    console.log('  Email: john.admin@abcu.edu');
    console.log('  Password: admin123');
    console.log('\nABC University - Faculty:');
    console.log('  Email: sarah.johnson@abcu.edu');
    console.log('  Password: faculty123');
    console.log('\nABC University - Student:');
    console.log('  Email: alice.smith@abcu.edu');
    console.log('  Password: student123');
    console.log('\nXYZ College - Institution Admin:');
    console.log('  Email: emily.taylor@xyzc.edu');
    console.log('  Password: admin123');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
