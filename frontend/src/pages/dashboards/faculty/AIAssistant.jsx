import BaseAIAssistant from "../student/AIAssistant";
import { facultyMenuItems } from "../../../constants/facultyMenu";

export default function FacultyAIAssistant() {
  return (
    <BaseAIAssistant
      sidebarRole="faculty"
      sidebarMenuItems={facultyMenuItems}
      greeting="Hello. I am SkillSage AI for Faculty. Ask about your courses, assignments, and students in your classes."
      recommendationPrompts={[
        {
          label: "Course Summary",
          prompt: "Summarize my active courses and student count.",
        },
        {
          label: "Assignments Due",
          prompt: "What assignments are due soon in my courses?",
        },
        {
          label: "Student Insights",
          prompt: "Give me an overview of students in my classes.",
        },
      ]}
    />
  );
}
