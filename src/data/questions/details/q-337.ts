import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-337",
  "description": "Join employees and employee_projects to find employees with total hours_allocated > 40 across all assigned projects. Return first_name, last_name, project_count, and total_hours. Order by total_hours descending.",
  "requiredColumns": [
    "first_name",
    "last_name",
    "project_count",
    "total_hours"
  ],
  "orderMatters": true,
  "orderBy": [
    "total_hours",
    "last_name"
  ],
  "starterQuery": "-- Resource Planning SQL: Over-Allocated Engineers\nSELECT e.first_name, e.last_name\nFROM employees e\nJOIN employee_projects ep ON e.emp_id = ep.emp_id;",
  "solutionQuery": "SELECT\n  e.first_name,\n  e.last_name,\n  COUNT(ep.project_id) AS project_count,\n  SUM(ep.hours_allocated) AS total_hours\nFROM employees e\nJOIN employee_projects ep ON e.emp_id = ep.emp_id\nGROUP BY e.emp_id, e.first_name, e.last_name\nHAVING SUM(ep.hours_allocated) > 40\nORDER BY total_hours DESC, e.last_name ASC;",
  "hint": "Join employees with employee_projects, group by employee, and filter summed hours_allocated above 40 in HAVING.",
  "explanation": "Joining employees to employee_projects on emp_id pairs each staff member with their project hour allocations, and grouping by e.emp_id, e.first_name, and e.last_name aggregates project_count and total_hours. Applying HAVING SUM(ep.hours_allocated) > 40 filters overloaded staff after summation, unlike WHERE which only sees single project rows. Remember to order by total_hours descending and e.last_name ascending.",
  "scenario": "Engineering resource managers want to spot burnout risk by identifying employees assigned to multiple projects whose total weekly allocated hours exceed 40 hours."
};

export default detail;
