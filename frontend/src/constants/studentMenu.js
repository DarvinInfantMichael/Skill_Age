import {
  LayoutDashboard,
  BookOpen,
  Award,
  Briefcase,
  FileText,
  Map,
  User,
  Target,
  MessageSquare,
} from "lucide-react";
import { Code2, GraduationCap } from "lucide-react";

// Standardized menu items for all student dashboard pages
export const studentMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/student" },
  { icon: BookOpen, label: "Academics", path: "/dashboard/student/academics" },
  { icon: GraduationCap, label: "Courses", path: "/dashboard/student/courses" },
  { icon: Code2, label: "Coding Practice", path: "/dashboard/student/coding" },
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
  {
    icon: Target,
    label: "Readiness",
    path: "/dashboard/student/readiness",
  },
  { icon: Map, label: "Roadmaps", path: "/dashboard/student/roadmaps" },
  {
    icon: MessageSquare,
    label: "AI Assistant",
    path: "/dashboard/student/assistant",
  },
  { icon: User, label: "Profile", path: "/dashboard/student/profile" },
];
