import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

// Public Pages
import LandingPage from "./pages/public/LandingPage";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import InstitutionOnboarding from "./pages/auth/InstitutionOnboarding";
import ForgotPassword from "./pages/auth/ForgotPassword";
import PrivacyPolicy from "./pages/public/PrivacyPolicy";
import TermsOfService from "./pages/public/TermsOfService";
import CookiePolicy from "./pages/public/CookiePolicy";

// Main Dashboards
import SuperAdminDashboard from "./pages/dashboards/SuperAdminDashboard";
import InstitutionAdminDashboard from "./pages/dashboards/InstitutionAdminDashboard";
import FacultyDashboard from "./pages/dashboards/FacultyDashboard";
import StudentDashboard from "./pages/dashboards/StudentDashboard";
import PlacementOfficerDashboard from "./pages/dashboards/PlacementOfficerDashboard";

// Student Sub-pages
import StudentAcademics from "./pages/dashboards/student/Academics";
import StudentSkills from "./pages/dashboards/student/SkillsProjects";
import StudentResume from "./pages/dashboards/student/ResumeChecker";
import StudentResumeReport from "./pages/dashboards/student/ResumeReport";
import StudentAIAssistant from "./pages/dashboards/student/AIAssistant";
import StudentCourses from "./pages/dashboards/student/Courses";
import StudentCodingPractice from "./pages/dashboards/student/CodingPractice";
import FacultyAIAssistant from "./pages/dashboards/faculty/AIAssistant";
import PlacementOfficerAIAssistant from "./pages/dashboards/placement-officer/AIAssistant";
import RecruiterAIAssistant from "./pages/dashboards/recruiter/AIAssistant";
import StudentRoadmaps from "./pages/dashboards/student/Roadmaps";
import StudentRoadmapDetail from "./pages/dashboards/student/RoadmapDetail";
import StudentProfile from "./pages/dashboards/student/Profile";
import StudentSettings from "./pages/dashboards/student/StudentSettings";
import PlacementDrives from "./pages/dashboards/student/PlacementDrives";
import DriveDetails from "./pages/dashboards/student/DriveDetails";
import MyApplications from "./pages/dashboards/student/MyApplications";

// Faculty Sub-pages
import FacultyCourses from "./pages/dashboards/faculty/Courses";
import FacultyStudents from "./pages/dashboards/faculty/Students";
import FacultyAssignments from "./pages/dashboards/faculty/Assignments";
import FacultyPerformance from "./pages/dashboards/faculty/Performance";
import FacultySettings from "./pages/dashboards/faculty/FacultySettings";

// Super Admin Sub-pages
import SuperAdminInstitutions from "./pages/dashboards/superadmin/Institutions";
import SuperAdminUsers from "./pages/dashboards/superadmin/Users";
import SuperAdminRecruiters from "./pages/dashboards/superadmin/Recruiters";
import SuperAdminSubscriptionsPage from "./pages/dashboards/superadmin/Subscriptions";

// Institution Admin Sub-pages
import InstitutionAdminStudents from "./pages/dashboards/institutionadmin/Students";
import InstitutionAdminFacultyPage from "./pages/dashboards/institutionadmin/Faculty";
import InstitutionAdminCoursesPage from "./pages/dashboards/institutionadmin/Courses";
import InstitutionAdminDepartmentsPage from "./pages/dashboards/institutionadmin/Departments";
import InstitutionAdminAnalyticsPage from "./pages/dashboards/institutionadmin/Analytics";
import InstitutionAdminPlacementOfficersPage from "./pages/dashboards/institutionadmin/PlacementOfficers";
import InstitutionPlacementDashboard from "./pages/dashboards/placement-officer/PlacementDrives";
import InstitutionDriveDetails from "./pages/dashboards/placement-officer/InstitutionDriveDetails";
import PlacementOfficerStudentsPage from "./pages/dashboards/placement-officer/Students";
import PlacementOfficerCompaniesPage from "./pages/dashboards/placement-officer/Companies";
import PlacementOfficerCompanyDetailsPage from "./pages/dashboards/placement-officer/CompanyDetails";

// Recruiter Pages
import RecruiterDashboard from "./pages/dashboards/recruiter/RecruiterDashboard";
import RecruiterJobs from "./pages/dashboards/recruiter/RecruiterJobs";
import RecruiterTalentPool from "./pages/dashboards/recruiter/RecruiterTalentPool";
import PublicStudentProfile from "./pages/dashboards/recruiter/PublicStudentProfile";
import RecruiterJobApplicants from "./pages/dashboards/recruiter/RecruiterJobApplicants";
import RecruiterSettingsPage from "./pages/dashboards/recruiter/RecruiterSettings";

// Coming Soon Component for other pages
import ComingSoon from "./components/dashboard/ComingSoon";
import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  BarChart,
  Settings,
  UserCheck,
  BookOpen,
  Briefcase,
  MessageSquare,
} from "lucide-react";

// Helper components for other dashboards
function SuperAdminSubscriptions() {
  return <SuperAdminSubscriptionsPage />;
}

function SuperAdminAnalytics() {
  const menuItems = [
    {
      icon: LayoutDashboard,
      label: "Dashboard",
      path: "/dashboard/super-admin",
    },
    {
      icon: Building2,
      label: "Institutions",
      path: "/dashboard/super-admin/institutions",
    },
    { icon: Users, label: "Users", path: "/dashboard/super-admin/users" },
    {
      icon: Briefcase,
      label: "Recruiters",
      path: "/dashboard/super-admin/recruiters",
    },
    {
      icon: CreditCard,
      label: "Subscriptions",
      path: "/dashboard/super-admin/subscriptions",
    },
    {
      icon: BarChart,
      label: "Analytics",
      path: "/dashboard/super-admin/analytics",
    },
    {
      icon: Settings,
      label: "Settings",
      path: "/dashboard/super-admin/settings",
    },
  ];
  return (
    <ComingSoon
      role="super-admin"
      menuItems={menuItems}
      title="Analytics"
      description="View platform analytics"
    />
  );
}

function SuperAdminSettings() {
  const menuItems = [
    {
      icon: LayoutDashboard,
      label: "Dashboard",
      path: "/dashboard/super-admin",
    },
    {
      icon: Building2,
      label: "Institutions",
      path: "/dashboard/super-admin/institutions",
    },
    { icon: Users, label: "Users", path: "/dashboard/super-admin/users" },
    {
      icon: Briefcase,
      label: "Recruiters",
      path: "/dashboard/super-admin/recruiters",
    },
    {
      icon: CreditCard,
      label: "Subscriptions",
      path: "/dashboard/super-admin/subscriptions",
    },
    {
      icon: BarChart,
      label: "Analytics",
      path: "/dashboard/super-admin/analytics",
    },
    {
      icon: Settings,
      label: "Settings",
      path: "/dashboard/super-admin/settings",
    },
  ];
  return (
    <ComingSoon
      role="super-admin"
      menuItems={menuItems}
      title="Settings"
      description="Platform settings"
    />
  );
}

// Institution Admin pages
function InstitutionAdminFaculty() {
  return <InstitutionAdminFacultyPage />;
}

function InstitutionAdminDepartments() {
  return <InstitutionAdminDepartmentsPage />;
}

function InstitutionAdminCourses() {
  return <InstitutionAdminCoursesPage />;
}

function InstitutionAdminAnalytics() {
  return <InstitutionAdminAnalyticsPage />;
}

function InstitutionAdminSettings() {
  const menuItems = [
    {
      icon: LayoutDashboard,
      label: "Dashboard",
      path: "/dashboard/institution-admin",
    },
    {
      icon: Users,
      label: "Students",
      path: "/dashboard/institution-admin/students",
    },
    {
      icon: UserCheck,
      label: "Faculty",
      path: "/dashboard/institution-admin/faculty",
    },
    {
      icon: Briefcase,
      label: "Placement Officers",
      path: "/dashboard/institution-admin/placement-officers",
    },
    {
      icon: Building2,
      label: "Departments",
      path: "/dashboard/institution-admin/departments",
    },
    {
      icon: BookOpen,
      label: "Courses",
      path: "/dashboard/institution-admin/courses",
    },
    {
      icon: BarChart,
      label: "Analytics",
      path: "/dashboard/institution-admin/analytics",
    },
    {
      icon: Settings,
      label: "Settings",
      path: "/dashboard/institution-admin/settings",
    },
  ];
  return (
    <ComingSoon
      role="institution-admin"
      menuItems={menuItems}
      title="Settings"
      description="Institution settings"
    />
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/cookies" element={<CookiePolicy />} />
          <Route
            path="/onboarding/institution"
            element={<InstitutionOnboarding />}
          />

          {/* Super Admin Routes */}
          <Route
            path="/dashboard/super-admin"
            element={<SuperAdminDashboard />}
          />
          <Route
            path="/dashboard/super-admin/institutions"
            element={<SuperAdminInstitutions />}
          />
          <Route
            path="/dashboard/super-admin/users"
            element={<SuperAdminUsers />}
          />
          <Route
            path="/dashboard/super-admin/recruiters"
            element={<SuperAdminRecruiters />}
          />
          <Route
            path="/dashboard/super-admin/subscriptions"
            element={<SuperAdminSubscriptions />}
          />
          <Route
            path="/dashboard/super-admin/analytics"
            element={<SuperAdminAnalytics />}
          />
          <Route
            path="/dashboard/super-admin/settings"
            element={<SuperAdminSettings />}
          />

          {/* Institution Admin Routes */}
          <Route
            path="/dashboard/institution-admin"
            element={<InstitutionAdminDashboard />}
          />
          <Route
            path="/dashboard/institution-admin/students"
            element={<InstitutionAdminStudents />}
          />
          <Route
            path="/dashboard/institution-admin/faculty"
            element={<InstitutionAdminFaculty />}
          />
          <Route
            path="/dashboard/institution-admin/placement-officers"
            element={<InstitutionAdminPlacementOfficersPage />}
          />
          <Route
            path="/dashboard/institution-admin/departments"
            element={<InstitutionAdminDepartments />}
          />
          <Route
            path="/dashboard/institution-admin/courses"
            element={<InstitutionAdminCourses />}
          />
          <Route
            path="/dashboard/institution-admin/analytics"
            element={<InstitutionAdminAnalytics />}
          />
          <Route
            path="/dashboard/institution-admin/settings"
            element={<InstitutionAdminSettings />}
          />

          {/* Faculty Routes */}
          <Route path="/dashboard/faculty" element={<FacultyDashboard />} />
          <Route
            path="/dashboard/faculty/courses"
            element={<FacultyCourses />}
          />
          <Route
            path="/dashboard/faculty/students"
            element={<FacultyStudents />}
          />
          <Route
            path="/dashboard/faculty/assignments"
            element={<FacultyAssignments />}
          />
          <Route
            path="/dashboard/faculty/performance"
            element={<FacultyPerformance />}
          />
          <Route
            path="/dashboard/faculty/settings"
            element={<FacultySettings />}
          />
          <Route
            path="/dashboard/faculty/assistant"
            element={<FacultyAIAssistant />}
          />

          {/* Student Routes */}
          <Route path="/dashboard/student" element={<StudentDashboard />} />
          <Route
            path="/dashboard/student/academics"
            element={<StudentAcademics />}
          />
          <Route path="/dashboard/student/skills" element={<StudentSkills />} />
          <Route
            path="/dashboard/student/courses"
            element={<StudentCourses />}
          />
          <Route
            path="/dashboard/student/coding"
            element={<StudentCodingPractice />}
          />
          <Route path="/dashboard/student/resume" element={<StudentResume />} />
          <Route
            path="/dashboard/student/resume-report"
            element={<StudentResumeReport />}
          />
          <Route
            path="/dashboard/student/placements"
            element={<PlacementDrives />}
          />
          <Route
            path="/dashboard/student/placements/applications"
            element={<MyApplications />}
          />
          <Route
            path="/dashboard/student/placements/:id"
            element={<DriveDetails />}
          />
          <Route
            path="/dashboard/student/roadmaps"
            element={<StudentRoadmaps />}
          />
          <Route
            path="/dashboard/student/roadmaps/:track"
            element={<StudentRoadmapDetail />}
          />
          <Route
            path="/dashboard/student/assistant"
            element={<StudentAIAssistant />}
          />
          <Route
            path="/dashboard/student/profile"
            element={<StudentProfile />}
          />
          <Route
            path="/dashboard/student/settings"
            element={<StudentSettings />}
          />

          {/* Placement Officer Routes */}
          <Route
            path="/dashboard/placement-officer"
            element={<PlacementOfficerDashboard />}
          />
          <Route
            path="/dashboard/placement-officer/students"
            element={<PlacementOfficerStudentsPage />}
          />
          <Route
            path="/dashboard/placement-officer/drives"
            element={<InstitutionPlacementDashboard />}
          />
          <Route
            path="/dashboard/placement-officer/drives/:id"
            element={<InstitutionDriveDetails />}
          />
          <Route
            path="/dashboard/placement-officer/companies"
            element={<PlacementOfficerCompaniesPage />}
          />
          <Route
            path="/dashboard/placement-officer/companies/:companyName"
            element={<PlacementOfficerCompanyDetailsPage />}
          />
          <Route
            path="/dashboard/placement-officer/assistant"
            element={<PlacementOfficerAIAssistant />}
          />
          <Route
            path="/dashboard/placement-officer/settings"
            element={
              <ComingSoon
                role="placement-officer"
                menuItems={[
                  {
                    icon: LayoutDashboard,
                    label: "Dashboard",
                    path: "/dashboard/placement-officer",
                  },
                  {
                    icon: Users,
                    label: "Students",
                    path: "/dashboard/placement-officer/students",
                  },
                  {
                    icon: Briefcase,
                    label: "Placement Drives",
                    path: "/dashboard/placement-officer/drives",
                  },
                  {
                    icon: Building2,
                    label: "Companies",
                    path: "/dashboard/placement-officer/companies",
                  },
                  {
                    icon: MessageSquare,
                    label: "AI Assistant",
                    path: "/dashboard/placement-officer/assistant",
                  },
                  {
                    icon: Settings,
                    label: "Settings",
                    path: "/dashboard/placement-officer/settings",
                  },
                ]}
                title="Settings"
                description="Placement settings"
              />
            }
          />

          {/* Recruiter Routes */}
          <Route path="/dashboard/recruiter" element={<RecruiterDashboard />} />
          <Route path="/dashboard/recruiter/jobs" element={<RecruiterJobs />} />
          <Route
            path="/dashboard/recruiter/jobs/:id/applicants"
            element={<RecruiterJobApplicants />}
          />
          <Route
            path="/dashboard/recruiter/talent"
            element={<RecruiterTalentPool />}
          />
          <Route
            path="/dashboard/recruiter/talent/:id"
            element={<PublicStudentProfile />}
          />
          <Route
            path="/dashboard/recruiter/settings"
            element={<RecruiterSettingsPage />}
          />
          <Route
            path="/dashboard/recruiter/assistant"
            element={<RecruiterAIAssistant />}
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
