import {
  LayoutDashboard,
  BookOpen,
  Users,
  FileText,
  BarChart,
  Settings,
  MessageSquare,
  CalendarCheck,
  HelpCircle,
} from "lucide-react";

export const facultyMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/faculty" },
  { icon: BookOpen, label: "My Courses", path: "/dashboard/faculty/courses" },
  { icon: Users, label: "Students", path: "/dashboard/faculty/students" },
  {
    icon: FileText,
    label: "Assignments",
    path: "/dashboard/faculty/assignments",
  },
  {
    icon: HelpCircle,
    label: "Quizzes",
    path: "/dashboard/faculty/quizzes",
  },
  {
    icon: CalendarCheck,
    label: "Attendance",
    path: "/dashboard/faculty/attendance",
  },
  {
    icon: BarChart,
    label: "Performance",
    path: "/dashboard/faculty/performance",
  },
  {
    icon: MessageSquare,
    label: "AI Assistant",
    path: "/dashboard/faculty/assistant",
  },
  { icon: Settings, label: "Settings", path: "/dashboard/faculty/settings" },
];
