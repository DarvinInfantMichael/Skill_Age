require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import Models
const User = require('./models/User');
const Institution = require('./models/Institution');
const Department = require('./models/Department');
const Course = require('./models/Course');
const Assignment = require('./models/Assignment');
const AcademicRecord = require('./models/AcademicRecord');
const { Skill, Project } = require('./models/SkillProject');
const Placement = require('./models/Placement');
const PlacementDrive = require('./models/PlacementDrive');
const Application = require('./models/Application');
const StudentProfile = require('./models/StudentProfile');
const RecruiterProfile = require('./models/RecruiterProfile');
const InterviewExperience = require('./models/InterviewExperience');
const CompanyReview = require('./models/CompanyReview');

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

    // ==========================================
    // CLEAR EXISTING DATA
    // ==========================================
    console.log('🧹 Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Institution.deleteMany({}),
      Department.deleteMany({}),
      Course.deleteMany({}),
      Assignment.deleteMany({}),
      AcademicRecord.deleteMany({}),
      Skill.deleteMany({}),
      Project.deleteMany({}),
      Placement.deleteMany({}),
      PlacementDrive.deleteMany({}),
      Application.deleteMany({}),
      StudentProfile.deleteMany({}),
      RecruiterProfile.deleteMany({}),
      InterviewExperience.deleteMany({}),
      CompanyReview.deleteMany({})
    ]);

    // ==========================================
    // 1. INSTITUTIONS & DEPARTMENTS
    // ==========================================
    console.log('\nCreating Institutions...');
    
    const inst1 = await Institution.create({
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
      maxUsers: 5000
    });

    const inst2 = await Institution.create({
      name: 'XYZ Institute of Technology',
      code: 'XYZIT',
      email: 'contact@xyzit.edu',
      phone: '9876543210',
      address: {
        street: '456 Tech Park',
        city: 'San Francisco',
        state: 'CA',
        country: 'USA',
        zipCode: '94105'
      },
      status: 'active',
      subscriptionPlan: 'basic',
      maxUsers: 2000
    });

    console.log('Creating Departments...');
    const deptCS = await Department.create({
      name: 'Computer Science',
      code: 'CS',
      institution: inst1._id,
      description: 'Department of Computer Science & Engineering',
      status: 'active'
    });

    const deptECE = await Department.create({
      name: 'Electronics & Communication',
      code: 'ECE',
      institution: inst1._id,
      description: 'Department of Electronics',
      status: 'active'
    });

    // ==========================================
    // 2. USERS (ADMINS, FACULTY, PLACEMENT OFFICER)
    // ==========================================
    console.log('\nCreating Staff Users...');

    // Super Admin
    await User.create({
      firstName: 'Super',
      lastName: 'Admin',
      email: 'admin@skillsage.com',
      password: 'admin123',
      role: 'superadmin',
      status: 'active'
    });

    // Institution Admins
    const instAdmin1 = await User.create({
      firstName: 'John',
      lastName: 'Dean',
      email: 'admin@abcu.edu',
      password: 'admin123',
      role: 'institutionadmin',
      institution: inst1._id,
      phone: '555-0101',
      status: 'active'
    });

    // Placement Officer
    const placementOfficer = await User.create({
      firstName: 'Robert',
      lastName: 'Wilson',
      email: 'placement@abcu.edu',
      password: 'admin123',
      role: 'placement_officer',
      institution: inst1._id,
      phone: '555-0102',
      status: 'active'
    });

    // Faculty
    const faculty1 = await User.create({
      firstName: 'Dr. Sarah',
      lastName: 'Connor',
      email: 'sarah.connor@abcu.edu',
      password: 'faculty123',
      role: 'faculty',
      institution: inst1._id,
      department: 'Computer Science',
      employeeId: 'FAC001',
      status: 'active'
    });

    // ==========================================
    // 3. RECRUITERS
    // ==========================================
    console.log('\nCreating Recruiters...');
    
    // Google Recruiter
    const recruiter1 = await User.create({
      firstName: 'David',
      lastName: 'Chen',
      email: 'david.chen@google.com',
      password: 'recruiter123',
      role: 'recruiter',
      status: 'active',
      phone: '555-0201'
    });

    await RecruiterProfile.create({
      user: recruiter1._id,
      companyName: 'Google',
      companyLogo: 'https://logo.clearbit.com/google.com',
      website: 'https://careers.google.com',
      industry: 'Technology',
      description: 'Organizing the world\'s information.',
      location: 'Mountain View, CA',
      size: '10000+',
      isVerified: true,
      contactEmail: 'campus@google.com',
      linkedinUrl: 'https://linkedin.com/company/google'
    });

    // Microsoft Recruiter
    const recruiter2 = await User.create({
      firstName: 'Jennifer',
      lastName: 'Lopez',
      email: 'jennifer.l@microsoft.com',
      password: 'recruiter123',
      role: 'recruiter',
      status: 'active',
      phone: '555-0202'
    });

    await RecruiterProfile.create({
      user: recruiter2._id,
      companyName: 'Microsoft',
      companyLogo: 'https://logo.clearbit.com/microsoft.com',
      website: 'https://careers.microsoft.com',
      industry: 'Technology',
      description: 'Empowering every person on the planet.',
      location: 'Redmond, WA',
      size: '10000+',
      isVerified: true,
      contactEmail: 'campus@microsoft.com'
    });

    // ==========================================
    // 4. STUDENTS & PROFILES & ACADEMIC RECORDS
    // ==========================================
    console.log('\nCreating Students & Academic Records...');

    const students = [];
    
    // Create 10 Students
    for (let i = 1; i <= 10; i++) {
      const student = await User.create({
        firstName: `Student${i}`,
        lastName: 'User',
        email: `student${i}@abcu.edu`,
        password: 'student123',
        role: 'student',
        institution: inst1._id,
        department: i % 2 === 0 ? 'Computer Science' : 'Electronics & Communication',
        studentId: `STU2024${i.toString().padStart(3, '0')}`,
        course: 'B.Tech',
        semester: 7,
        phone: `555-030${i}`,
        joiningDate: new Date('2022-08-01'),
        status: 'active'
      });
      students.push(student);

      // Create Student Profile
      await StudentProfile.create({
        student: student._id,
        isPublic: true,
        overallCGPA: 7.5 + (i * 0.2), // Varying CGPA
        totalBacklogs: i === 9 ? 1 : 0, // Student 9 has a backlog
        semesters: [
          { semester: 1, sgpa: 7.0 + (i * 0.1), attendance: 85, grade: 'A', subjects: [] },
          { semester: 2, sgpa: 7.2 + (i * 0.1), attendance: 88, grade: 'A', subjects: [] },
          { semester: 3, sgpa: 7.4 + (i * 0.1), attendance: 90, grade: 'A', subjects: [] },
          { semester: 4, sgpa: 7.5 + (i * 0.1), attendance: 82, grade: 'A', subjects: [] },
          { semester: 5, sgpa: 7.8 + (i * 0.1), attendance: 95, grade: 'A+', subjects: [] },
          { semester: 6, sgpa: 8.0 + (i * 0.1), attendance: 92, grade: 'A+', subjects: [] }
        ],
        skills: [
          { name: 'JavaScript', category: 'Programming', proficiency: 4 },
          { name: 'React', category: 'Framework', proficiency: 3 },
          { name: 'Node.js', category: 'Framework', proficiency: 3 },
          { name: 'Python', category: 'Programming', proficiency: 4 },
          { name: 'SQL', category: 'Database', proficiency: 3 }
        ],
        projects: [
          {
            title: 'E-commerce App',
            description: 'Full stack shopping application',
            techStack: ['React', 'Node.js', 'MongoDB'],
            role: 'Full Stack Developer',
            duration: '3 months'
          }
        ],
        internships: i < 5 ? [{ 
          company: 'Tech StartUp',
          role: 'SDE Intern',
          description: 'Worked on backend API',
          duration: '2 months',
          location: 'Remote',
          stipend: 15000,
          startDate: new Date('2024-06-01'),
          endDate: new Date('2024-08-01')
        }] : [],
        careerPreferences: {
          targetRoles: ['Software Engineer', 'Full Stack Developer'],
          preferredLocations: ['Bangalore', 'Remote'],
          expectedSalary: '10 LPA+',
          willingToRelocate: true,
          noticePeriod: 'Immediate'
        }
      });

      // Create Academic Records (Separate Collection)
      const semesters = [1, 2, 3, 4, 5, 6];
      for (const sem of semesters) {
        await AcademicRecord.create({
          student: student._id,
          institution: inst1._id,
          semester: sem,
          year: `202${sem <= 2 ? '3' : sem <= 4 ? '4' : '5'}`,
          subjects: [
            { name: `Subject ${sem}A`, code: `CS${sem}01`, grade: 'A', credits: 4, score: 85 },
            { name: `Subject ${sem}B`, code: `CS${sem}02`, grade: 'A+', credits: 3, score: 88 }
          ],
          sgpa: 7.5 + (i * 0.05),
          cgpa: 7.5 + (i * 0.05),
          attendance: 85 + i,
          status: 'completed'
        });
      }
    }

    // ==========================================
    // 5. COURSES & ASSIGNMENTS
    // ==========================================
    console.log('\nCreating Courses & Assignments...');

    const courses = [
      { code: 'CS101', name: 'Intro to Programming' },
      { code: 'CS201', name: 'Data Structures' },
      { code: 'CS301', name: 'Database Systems' },
      { code: 'CS401', name: 'Artificial Intelligence' }
    ];

    for (const c of courses) {
      const course = await Course.create({
        code: c.code,
        name: c.name,
        description: 'Fundamental course for CS students',
        institution: inst1._id,
        department: 'Computer Science',
        faculty: faculty1._id,
        semester: 'Fall 2024',
        credits: 4,
        totalLectures: 40,
        completedLectures: 30,
        students: students.map(s => s._id),
        status: 'active'
      });

      // Assignment for this course
      await Assignment.create({
        title: `${c.name} - Assignment 1`,
        description: 'Complete the exercises in Chapter 1.',
        course: course._id,
        faculty: faculty1._id,
        institution: inst1._id,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        totalMarks: 50,
        submissions: [
          { student: students[0]._id, submittedAt: new Date(), score: 45, status: 'graded' },
          { student: students[1]._id, submittedAt: new Date(), status: 'submitted' }
        ],
        status: 'active'
      });
    }

    // ==========================================
    // 6. PLACEMENT DRIVES (New System)
    // ==========================================
    console.log('\nCreating Placement Drives (New System)...');

    // 1. Google (Active)
    const googleDrive = await PlacementDrive.create({
      institution: inst1._id,
      recruiter: recruiter1._id,
      companyName: 'Google',
      jobTitle: 'Software Engineer - Early Career',
      jobDescription: 'Join our team to build the future of technology.',
      jobType: 'Full-time',
      eligibilityCriteria: {
        minCGPA: 8.0,
        allowedBranches: ['Computer Science'],
        maxBacklogs: 0,
        skills: ['DSA', 'System Design']
      },
      salary: { min: 2500000, max: 4500000, currency: 'INR' },
      locations: ['Bangalore', 'Hyderabad'],
      workMode: 'Hybrid',
      applicationDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      driveDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      status: 'Active',
      stats: { totalApplications: 2, shortlisted: 0, selected: 0 }
    });

    // 2. Microsoft (Completed)
    const microsoftDrive = await PlacementDrive.create({
      institution: inst1._id,
      recruiter: recruiter2._id,
      companyName: 'Microsoft',
      jobTitle: 'SDE Intern',
      jobDescription: 'Internship opportunity for 3rd year students.',
      jobType: 'Internship',
      eligibilityCriteria: { minCGPA: 7.5, allowedBranches: ['Computer Science'], maxBacklogs: 0 },
      stipend: 50000,
      locations: ['Hyderabad'],
      applicationDeadline: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      driveDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      status: 'Completed',
      stats: { totalApplications: 8, shortlisted: 3, selected: 2 }
    });

    // ==========================================
    // 7. PLACEMENTS (Legacy System for Compatibility)
    // ==========================================
    console.log('\nCreating Placements (Legacy System)...');

    await Placement.create({
      institution: inst1._id,
      company: 'Amazon',
      role: 'SDE I',
      location: 'Bangalore',
      salary: '18 LPA',
      type: 'full-time',
      status: 'open',
      applicationDeadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
      driveDate: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      description: 'AWS team hiring freshers.',
      requirements: ['Java', 'Cloud knowledge']
    });

    await Placement.create({
      institution: inst1._id,
      company: 'Flipkart',
      role: 'Product Engineer',
      location: 'Bangalore',
      salary: '22 LPA',
      type: 'full-time',
      status: 'upcoming',
      applicationDeadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      description: 'Flipkart generic hiring drive.'
    });

    // ==========================================
    // 8. APPLICATIONS (New System)
    // ==========================================
    console.log('\nCreating Applications...');

    // Google Application (Applied)
    await Application.create({
      placementDrive: googleDrive._id,
      student: students[0]._id, // student1
      profileSnapshot: { academic: { cgpa: 9.0 } },
      status: 'Applied',
      appliedAt: new Date()
    });

    // Microsoft Applications (Completed workflow)
    // Student 0: Selected
    await Application.create({
      placementDrive: microsoftDrive._id,
      student: students[0]._id,
      profileSnapshot: { academic: { cgpa: 9.0 } },
      status: 'Selected',
      rounds: [
        { roundName: 'Online Assessment', status: 'Cleared', score: 95 },
        { roundName: 'Technical Interview', status: 'Cleared', score: 90 },
        { roundName: 'HR Interview', status: 'Cleared', score: 88 }
      ],
      offerDetails: {
        offered: true,
        salary: 50000,
        accepted: true,
        joiningDate: new Date('2024-05-15')
      }
    });

    // Student 2: Rejected in Interview
    await Application.create({
      placementDrive: microsoftDrive._id,
      student: students[2]._id,
      profileSnapshot: { academic: { cgpa: 8.5 } },
      status: 'Rejected',
      rounds: [
        { roundName: 'Online Assessment', status: 'Cleared', score: 85 },
        { roundName: 'Technical Interview', status: 'Rejected', score: 40 }
      ]
    });

    // ==========================================
    // 9. REVIEWS
    // ==========================================
    console.log('\nCreating Reviews...');

    await InterviewExperience.create({
      placementDrive: microsoftDrive._id,
      application: new mongoose.Types.ObjectId(), // Placeholder
      student: students[0]._id,
      companyName: 'Microsoft',
      jobRole: 'SDE Intern',
      interviewDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      mode: 'Virtual',
      overallDifficulty: 'Medium',
      overallExperience: 'Positive',
      rounds: [
        {
          roundName: 'Coding Round',
          roundType: 'Coding',
          difficulty: 'Medium',
          questions: [{ question: 'Rotate Matrix', topic: 'Arrays' }]
        }
      ],
      result: 'Selected',
      visible: true,
      helpfulCount: 5
    });

    await CompanyReview.create({
      placementDrive: microsoftDrive._id,
      application: new mongoose.Types.ObjectId(), // Placeholder
      student: students[0]._id,
      companyName: 'Microsoft',
      ratings: {
        overall: 5,
        workCulture: 5,
        compensation: 4,
        careerGrowth: 5,
        workLifeBalance: 4,
        interviewExperience: 4
      },
      title: 'Great internship process',
      pros: 'Good communication from HR.',
      cons: 'Process was a bit long.',
      isVerified: true
    });

    console.log('\n========================================');
    console.log('🎉 SEEDING COMPLETE!');
    console.log('========================================');
    console.log('Login Credentials:');
    console.log('ADMIN: admin@skillsage.com / admin123');
    console.log('INSTITUTION ADMIN: admin@abcu.edu / admin123');
    console.log('PLACEMENT OFFICER: placement@abcu.edu / admin123');
    console.log('FACULTY: sarah.connor@abcu.edu / faculty123');
    console.log('RECRUITER: david.chen@google.com / recruiter123');
    console.log('STUDENT: student1@abcu.edu / student123');
    console.log('========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
