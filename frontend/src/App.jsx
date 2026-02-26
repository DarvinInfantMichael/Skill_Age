import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

// Public Pages
import LandingPage from "./pages/public/LandingPage";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import InstitutionOnboarding from "./pages/auth/InstitutionOnboarding";

// Main Dashboards
import SuperAdminDashboard from "./pages/dashboards/SuperAdminDashboard";
import InstitutionAdminDashboard from "./pages/dashboards/InstitutionAdminDashboard";
import FacultyDashboard from "./pages/dashboards/FacultyDashboard";
import StudentDashboard from "./pages/dashboards/StudentDashboard";
import PlacementOfficerDashboard from "./pages/dashboards/PlacementOfficerDashboard";

// Student Sub-pages
import StudentAcademics from "./pages/dashboards/student/Academics";
import StudentSkills from "./pages/dashboards/student/SkillsProjects";
import StudentResume from "./pages/dashboards/student/Resume";
import StudentAIAssistant from "./pages/dashboards/student/AIAssistant";
import StudentRoadmaps from "./pages/dashboards/student/Roadmaps";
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

// Institution Admin Sub-pages
import InstitutionAdminStudents from "./pages/dashboards/institutionadmin/Students";
import InstitutionPlacementDashboard from "./pages/dashboards/placement-officer/PlacementDrives";
import InstitutionDriveDetails from "./pages/dashboards/placement-officer/InstitutionDriveDetails";

// Recruiter Pages
import RecruiterDashboard from "./pages/dashboards/recruiter/RecruiterDashboard";
import RecruiterJobs from "./pages/dashboards/recruiter/RecruiterJobs";
import RecruiterTalentPool from "./pages/dashboards/recruiter/RecruiterTalentPool";
import PublicStudentProfile from "./pages/dashboards/recruiter/PublicStudentProfile";
import RecruiterJobApplicants from "./pages/dashboards/recruiter/RecruiterJobApplicants";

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
  FileText,
} from "lucide-react";

// Helper components for other dashboards
function SuperAdminSubscriptions() {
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
      title="Subscriptions"
      description="Manage subscriptions and billing"
    />
  );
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
      title="Faculty"
      description="Manage faculty members"
    />
  );
}

function InstitutionAdminDepartments() {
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
      title="Departments"
      description="Manage departments"
    />
  );
}

function InstitutionAdminCourses() {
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
      title="Courses"
      description="Manage courses"
    />
  );
}

function InstitutionAdminAnalytics() {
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
      title="Analytics"
      description="View analytics"
    />
  );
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

// Placement Officer pages
function PlacementOfficerStudents() {
  const menuItems = [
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
      icon: FileText,
      label: "Resumes",
      path: "/dashboard/placement-officer/resumes",
    },
    {
      icon: Settings,
      label: "Settings",
      path: "/dashboard/placement-officer/settings",
    },
  ];
  return (
    <ComingSoon
      role="placement-officer"
      menuItems={menuItems}
      title="Students"
      description="Manage student placements"
    />
  );
}

function PlacementOfficerDrives() {
  const menuItems = [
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
      icon: FileText,
      label: "Resumes",
      path: "/dashboard/placement-officer/resumes",
    },
    {
      icon: Settings,
      label: "Settings",
      path: "/dashboard/placement-officer/settings",
    },
  ];
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="placement-officer" menuItems={menuItems} />
      <div className="dashboard-content w-full">
        <InstitutionPlacementDashboard />
      </div>
    </div>
  );
}

function PlacementOfficerDriveDetailsWrapped() {
  const menuItems = [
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
      icon: FileText,
      label: "Resumes",
      path: "/dashboard/placement-officer/resumes",
    },
    {
      icon: Settings,
      label: "Settings",
      path: "/dashboard/placement-officer/settings",
    },
  ];
  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="placement-officer" menuItems={menuItems} />
      <div className="dashboard-content w-full">
        <InstitutionDriveDetails />
      </div>
    </div>
  );
}

function PlacementOfficerCompanies() {
  const menuItems = [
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
      icon: FileText,
      label: "Resumes",
      path: "/dashboard/placement-officer/resumes",
    },
    {
      icon: Settings,
      label: "Settings",
      path: "/dashboard/placement-officer/settings",
    },
  ];
  return (
    <ComingSoon
      role="placement-officer"
      menuItems={menuItems}
      title="Companies"
      description="Manage company partnerships"
    />
  );
}

function PlacementOfficerResumes() {
  const menuItems = [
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
      icon: FileText,
      label: "Resumes",
      path: "/dashboard/placement-officer/resumes",
    },
    {
      icon: Settings,
      label: "Settings",
      path: "/dashboard/placement-officer/settings",
    },
  ];
  return (
    <ComingSoon
      role="placement-officer"
      menuItems={menuItems}
      title="Resumes"
      description="Review student resumes"
    />
  );
}

function PlacementOfficerSettings() {
  const menuItems = [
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
      icon: FileText,
      label: "Resumes",
      path: "/dashboard/placement-officer/resumes",
    },
    {
      icon: Settings,
      label: "Settings",
      path: "/dashboard/placement-officer/settings",
    },
  ];
  return (
    <ComingSoon
      role="placement-officer"
      menuItems={menuItems}
      title="Settings"
      description="Placement settings"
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

          {/* Student Routes */}
          <Route path="/dashboard/student" element={<StudentDashboard />} />
          <Route
            path="/dashboard/student/academics"
            element={<StudentAcademics />}
          />
          <Route path="/dashboard/student/skills" element={<StudentSkills />} />
          <Route path="/dashboard/student/resume" element={<StudentResume />} />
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
            element={<PlacementOfficerStudents />}
          />
          <Route
            path="/dashboard/placement-officer/drives"
            element={<PlacementOfficerDrives />}
          />
          <Route
            path="/dashboard/placement-officer/drives/:id"
            element={<PlacementOfficerDriveDetailsWrapped />}
          />
          <Route
            path="/dashboard/placement-officer/companies"
            element={<PlacementOfficerCompanies />}
          />
          <Route
            path="/dashboard/placement-officer/resumes"
            element={<PlacementOfficerResumes />}
          />
          <Route
            path="/dashboard/placement-officer/settings"
            element={<PlacementOfficerSettings />}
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
            element={
              <ComingSoon
                role="recruiter"
                title="Settings"
                description="Manage company profile and settings"
              />
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
