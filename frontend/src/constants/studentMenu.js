import {
  LayoutDashboard,
  BookOpen,
  Award,
  Briefcase,
  MessageSquare,
  Settings,
  FileText,
  Map,
  User,
} from "lucide-react";

// Standardized menu items for all student dashboard pages
export const studentMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/student" },
  { icon: BookOpen, label: "Academics", path: "/dashboard/student/academics" },
  {
    icon: Award,
    label: "Skills & Projects",
    path: "/dashboard/student/skills",
  },
  { icon: FileText, label: "Resume", path: "/dashboard/student/resume" },
  {
    icon: Briefcase,
    label: "Placements",
    path: "/dashboard/student/placements",
  },
  { icon: Map, label: "Roadmaps", path: "/dashboard/student/roadmaps" },
  {
    icon: MessageSquare,
    label: "AI Assistant",
    path: "/dashboard/student/assistant",
  },
  { icon: User, label: "Profile", path: "/dashboard/student/profile" },
  { icon: Settings, label: "Settings", path: "/dashboard/student/settings" },
];
