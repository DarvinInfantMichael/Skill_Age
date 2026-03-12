import {
  LayoutDashboard,
  Users,
  Briefcase,
  Building2,
  Settings,
  MessageSquare,
} from "lucide-react";

export const placementOfficerMenuItems = [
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
];
