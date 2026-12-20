import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-281",
  "description": "Find office locations that house more than 1 department, returning location and dept_count.",
  "requiredColumns": [
    "location",
    "dept_count"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Find Locations Hosting Multiple Departments\n-- Database: Corporate HR & Projects | Target Table(s): departments\n-- Required Output Columns: location, dept_count\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT location, COUNT(*) AS dept_count FROM departments GROUP BY location HAVING COUNT(*) > 1;",
  "hint": "Group departments by location and use a post-aggregation filter for counts strictly above 1.",
  "explanation": "Grouping the departments table by location and applying HAVING COUNT(*) > 1 detects office cities hosting more than one department. Because COUNT(*) evaluates per location group, the filter belongs in HAVING rather than WHERE. A common alternative is computing COUNT(*) OVER (PARTITION BY location) in a CTE if individual department names were also needed alongside the hub count."
};

export default detail;
