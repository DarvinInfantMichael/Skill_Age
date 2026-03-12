import {
  LayoutDashboard,
  Briefcase,
  Search,
  Settings,
  MessageSquare,
} from "lucide-react";

export const recruiterMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/recruiter" },
  { icon: Briefcase, label: "My Jobs", path: "/dashboard/recruiter/jobs" },
  { icon: Search, label: "Talent Pool", path: "/dashboard/recruiter/talent" },
  {
    icon: MessageSquare,
    label: "AI Assistant",
    path: "/dashboard/recruiter/assistant",
  },
  { icon: Settings, label: "Settings", path: "/dashboard/recruiter/settings" },
];
