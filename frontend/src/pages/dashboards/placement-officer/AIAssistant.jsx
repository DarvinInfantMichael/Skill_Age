import BaseAIAssistant from "../student/AIAssistant";
import { placementOfficerMenuItems } from "../../../constants/placementOfficerMenu";

export default function PlacementOfficerAIAssistant() {
  return (
    <BaseAIAssistant
      sidebarRole="placement-officer"
      sidebarMenuItems={placementOfficerMenuItems}
      greeting="Hello. I am SkillSage AI for Placement Officers. Ask about institution students, placement drives, and applications."
      recommendationPrompts={[
        {
          label: "Drive Performance",
          prompt: "Show a summary of active drives and applications.",
        },
        {
          label: "Student Placement Status",
          prompt: "Give a quick placement status overview of students.",
        },
        {
          label: "Application Trends",
          prompt: "What are the most common application statuses right now?",
        },
      ]}
    />
  );
}
