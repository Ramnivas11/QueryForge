import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-164",
  "description": "Map project status to an urgency indicator: 'Completed' -> 'Archive', 'In Progress' -> 'Urgent', 'Planning' -> 'Upcoming'. Return project_name and urgency.",
  "requiredColumns": [
    "project_name",
    "urgency"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Project Status Priority\n-- Database: Corporate HR & Projects | Target Table(s): projects\n-- Required Output Columns: project_name, urgency\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT project_name, CASE status WHEN 'Completed' THEN 'Archive' WHEN 'In Progress' THEN 'Urgent' WHEN 'Planning' THEN 'Upcoming' ELSE 'Unknown' END AS urgency FROM projects;",
  "hint": "Map each exact status string using a simple CASE expression with an ELSE fallback.",
  "explanation": "A simple CASE expression (CASE status WHEN ... THEN ... END) compares status for equality against each literal value and maps it to an urgency label, falling back to 'Unknown' via ELSE. Simple CASE is concise for exact equality checks, though a searched CASE WHEN status = ... works equivalently. Omitting the ELSE clause is a common oversight that yields NULL if an unexpected status value appears."
};

export default detail;
