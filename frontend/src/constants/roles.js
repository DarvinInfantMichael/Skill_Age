// User Roles
export const USER_ROLES = {
  SUPER_ADMIN: "super_admin",
  INSTITUTION_ADMIN: "institution_admin",
  FACULTY: "faculty",
  STUDENT: "student",
  PLACEMENT_OFFICER: "placement_officer",
};

export const ROLE_LABELS = {
  [USER_ROLES.SUPER_ADMIN]: "Super Admin",
  [USER_ROLES.INSTITUTION_ADMIN]: "Institution Admin",
  [USER_ROLES.FACULTY]: "Faculty",
  [USER_ROLES.STUDENT]: "Student",
  [USER_ROLES.PLACEMENT_OFFICER]: "Placement Officer",
};

export const ROLE_PERMISSIONS = {
  [USER_ROLES.SUPER_ADMIN]: [
    "view_all",
    "manage_institutions",
    "manage_users",
    "system_settings",
  ],
  [USER_ROLES.INSTITUTION_ADMIN]: [
    "manage_faculty",
    "manage_students",
    "view_analytics",
    "institution_settings",
  ],
  [USER_ROLES.FACULTY]: [
    "view_students",
    "manage_assignments",
    "grade_assessments",
    "view_performance",
  ],
  [USER_ROLES.STUDENT]: [
    "view_academics",
    "manage_skills",
    "view_placements",
    "use_ai_assistant",
  ],
  [USER_ROLES.PLACEMENT_OFFICER]: [
    "manage_placements",
    "view_students",
    "manage_drives",
    "view_analytics",
  ],
};
