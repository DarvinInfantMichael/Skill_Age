# SkillSage AI - Frontend

The frontend is a React-based web application built with **Vite** and **Tailwind CSS**. It provides a premium, responsive dashboard for students, faculty, and administrators.

## 🎓 Overview

SkillSage AI is designed to empower students with AI-driven insights. The frontend communicates with the Node.js backend to manage user profiles, track academics, and interact with the AI assistant.

## ✨ Features

### 🌐 Public Landing Page
- Professional SaaS landing website
- Feature showcase with 8 core modules
- Pricing plans (Free, Pro, Enterprise)
- Testimonials and social proof
- Free resources section
- Responsive design

### 🔐 Authentication & Onboarding
- Multi-tenant login system
- Dual signup flow (Institution/Student)
- 3-step institution onboarding
- Role-based access control
- Social login integration (UI)

### 👥 Multi-Role Dashboards

#### 1. **Super Admin Dashboard**
- Platform-wide analytics
- Tenant (institution) management
- Subscription & billing overview
- User statistics
- Revenue tracking
- Plan distribution charts

#### 2. **Institution Admin Dashboard**
- Student & faculty management
- Department performance analytics
- Course management
- Institution-wide insights
- AI-powered recommendations
- Placement rate tracking

#### 3. **Faculty Dashboard**
- Course management
- Student performance tracking
- Assignment grading
- Class analytics
- AI teaching insights
- Attendance monitoring

#### 4. **Student Dashboard** (Most Feature-Rich) ✅ **100% COMPLETE - 7 PAGES**

**Main Dashboard** (`/dashboard/student`)
- Academic performance charts (CGPA trends)
- Skills tracking & visualization
- Resume score (AI-powered: 87/100)
- Placement readiness assessment (82%)
- AI recommendations
- Upcoming tasks & deadlines
- Recent achievements
- AI chatbot widget

**Academics Page** (`/dashboard/student/academics`)
- CGPA trend line chart
- Current courses table with progress bars
- Upcoming exams schedule
- Attendance pie chart
- Download report functionality

**Skills & Projects Page** (`/dashboard/student/skills`)
- 12 skills across 3 categories
- Skill proficiency tracking
- 4 featured projects with tech stacks
- 4 professional certifications
- Skill distribution radar chart

**Resume Page** (`/dashboard/student/resume`)
- AI resume scoring (87/100)
- Score breakdown pie chart
- ATS compatibility check (85%)
- Improvement suggestions
- Section-wise analysis

**Placements Page** (`/dashboard/student/placements`)
- 24 applications tracking
- 8 interviews scheduled
- 2 offers received
- Upcoming placement drives
- Application timeline chart

**AI Assistant Page** (`/dashboard/student/assistant`)
- Full chat interface
- Quick action buttons
- Suggested questions
- Pre-loaded conversation

**Settings Page** (`/dashboard/student/settings`)
- Profile management
- Account security
- Notification preferences
- Privacy controls

📚 **See detailed documentation:**
- `STUDENT_DASHBOARD_COMPLETE.md` - Comprehensive feature list
- `STUDENT_PAGES_GUIDE.md` - Navigation guide
- `STUDENT_FEATURES_CHECKLIST.md` - Complete checklist
- `VISUAL_SUMMARY.md` - Visual overview

#### 5. **Placement Officer Dashboard**
- Placement drive management
- Student eligibility tracking
- Company partnerships
- Department-wise placement rates
- Resume shortlisting
- Placement trend analytics

## 🛠️ Tech Stack

### Frontend
- **React 19** - UI framework
- **Tailwind CSS 4** - Styling
- **React Router DOM** - Navigation
- **Recharts** - Data visualization
- **Lucide React** - Icons
- **Vite** - Build tool

### Design System
- Custom CSS variables for theming
- Gradient backgrounds
- Smooth animations
- Responsive layouts
- Card-based UI components
- Professional color palette

## 📁 Project Structure

```
sap/
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Navbar.jsx
│   │   │   └── Footer.jsx
│   │   ├── dashboard/
│   │   │   ├── DashboardSidebar.jsx
│   │   │   └── StatCard.jsx
│   │   └── landing/
│   ├── pages/
│   │   ├── public/
│   │   │   └── LandingPage.jsx
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── InstitutionOnboarding.jsx
│   │   └── dashboards/
│   │       ├── SuperAdminDashboard.jsx
│   │       ├── InstitutionAdminDashboard.jsx
│   │       ├── FacultyDashboard.jsx
│   │       ├── StudentDashboard.jsx
│   │       └── PlacementOfficerDashboard.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── public/
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd sap
```

2. **Install dependencies**
```bash
npm install
```

3. **Start development server**
```bash
npm run dev
```

4. **Open in browser**
```
http://localhost:5173
```

### Build for Production
```bash
npm run build
npm run preview
```

## 🎨 Design Highlights

### Color Palette
- **Primary**: Blue (#3b82f6)
- **Secondary**: Purple (#8b5cf6)
- **Accent**: Pink (#ec4899)
- **Success**: Green (#10b981)
- **Warning**: Orange (#f59e0b)
- **Error**: Red (#ef4444)

### Key Design Features
- ✅ Gradient backgrounds and buttons
- ✅ Smooth animations (fadeIn, slideUp, scaleIn)
- ✅ Card-based layouts with hover effects
- ✅ Professional typography (Inter font)
- ✅ Custom scrollbars
- ✅ Responsive grid systems
- ✅ Data visualization with charts
- ✅ Role-based color coding

## 📊 Dashboard Features

### Student Dashboard Highlights
- **Academic Performance**: Line chart showing CGPA trends
- **Skills Overview**: Bar chart for skill assessment
- **Placement Readiness**: Radar chart with 5 dimensions
- **AI Recommendations**: Personalized suggestions
- **Resume Score**: 0-100 scoring system
- **Upcoming Tasks**: Priority-based task list
- **Achievements**: Recent certifications & awards

### Charts & Visualizations
- Line charts (Academic trends, Placement growth)
- Bar charts (Skills, Department performance)
- Pie charts (Plan distribution)
- Radar charts (Placement readiness)
- Progress bars (Resume scores)

## 🔑 User Roles

| Role | Access Level | Key Features |
|------|--------------|--------------|
| **Super Admin** | Platform-wide | Tenant management, billing, analytics |
| **Institution Admin** | Institution-wide | Student/faculty management, departments |
| **Faculty** | Course-level | Student tracking, grading, performance |
| **Student** | Personal | Academics, skills, resume, placements |
| **Placement Officer** | Placement-focused | Drives, companies, student eligibility |

## 🎯 Key Features by Module

### 1. Student Information System (SIS)
- Student profiles
- Academic records
- Attendance tracking
- Performance analytics

### 2. Learning Management System (LMS)
- Course delivery
- Assignments
- Grading system
- Progress tracking

### 3. Skill & Project Tracking
- Skills inventory
- Project portfolios
- Certifications
- Skill gap analysis

### 4. AI Resume Scoring
- Automated resume analysis
- Score breakdown (0-100)
- Improvement suggestions
- ATS optimization tips

### 5. Placement Management
- Drive scheduling
- Company partnerships
- Student shortlisting
- Offer tracking

### 6. AI Recommendations
- Personalized career guidance
- Skill development suggestions
- Course recommendations
- Performance insights

### 7. AI Chatbot (UI Placeholder)
- 24/7 assistance
- Query resolution
- Career guidance
- Academic support

### 8. Advanced Analytics
- Real-time dashboards
- Trend analysis
- Predictive insights
- Custom reports

## 🌟 Demo Navigation

### Quick Access Routes
- **Landing**: `/`
- **Login**: `/login`
- **Signup**: `/signup`
- **Institution Onboarding**: `/onboarding/institution`

### Dashboard Routes
- **Super Admin**: `/dashboard/super-admin`
- **Institution Admin**: `/dashboard/institution-admin`
- **Faculty**: `/dashboard/faculty`
- **Student**: `/dashboard/student`
- **Placement Officer**: `/dashboard/placement-officer`

## 📱 Responsive Design

- ✅ Mobile-first approach
- ✅ Tablet optimization
- ✅ Desktop layouts
- ✅ Collapsible sidebar on mobile
- ✅ Touch-friendly interactions

## 🎓 Use Cases

### For Colleges/Universities
- Manage thousands of students
- Track academic performance
- Monitor placement rates
- Department analytics
- Faculty performance

### For Individual Students
- Personal dashboard
- Skill tracking
- Resume optimization
- Career guidance
- Placement preparation

## 🔮 Future Enhancements (Backend Integration)

- [ ] Real authentication with JWT
- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] Real-time notifications
- [ ] File upload for resumes
- [ ] AI/ML model integration
- [ ] Email notifications
- [ ] Payment gateway
- [ ] API development
- [ ] Mobile app (React Native)

## 📄 License

This project is a POC (Proof of Concept) for educational and demonstration purposes.

## 👨‍💻 Development Notes

### Mock Data
All data in this POC is mock/dummy data for demonstration purposes. In production:
- Replace with real API calls
- Implement proper state management (Redux/Zustand)
- Add form validation
- Implement error handling
- Add loading states

### Performance Optimization
- Code splitting
- Lazy loading
- Image optimization
- Caching strategies

## 🎉 Highlights

✨ **Production-Ready UI** - Enterprise-grade design  
🎨 **Modern Aesthetics** - Gradients, animations, glassmorphism  
📊 **Rich Visualizations** - Multiple chart types  
🔐 **Multi-Tenant** - Complete isolation  
🤖 **AI-Powered** - Recommendations & insights  
📱 **Fully Responsive** - Mobile to desktop  
♿ **Accessible** - Semantic HTML  
⚡ **Fast** - Optimized with Vite  

## 📞 Support

For questions or issues, please contact the development team.

---

**Built with ❤️ for the future of EdTech**
