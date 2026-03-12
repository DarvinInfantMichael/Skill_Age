import BaseAIAssistant from "../student/AIAssistant";
import { recruiterMenuItems } from "../../../constants/recruiterMenu";

export default function RecruiterAIAssistant() {
  return (
    <BaseAIAssistant
      sidebarRole="recruiter"
      sidebarMenuItems={recruiterMenuItems}
      greeting="Hello. I am SkillSage AI for Recruiters. Ask about your jobs and applicants."
      recommendationPrompts={[
        {
          label: "My Jobs",
          prompt: "Summarize my current jobs and applicant counts.",
        },
        {
          label: "Applicant Snapshot",
          prompt: "Give an overview of recent applicants.",
        },
        {
          label: "Status Breakdown",
          prompt: "Show application status breakdown for my postings.",
        },
      ]}
    />
  );
}
