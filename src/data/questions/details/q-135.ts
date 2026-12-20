import { QuestionDetail } from '../../../types/sql';

export const detail: QuestionDetail = {
  "id": "q-135",
  "description": "Find professors whose salary is greater than the average salary of all professors.",
  "requiredColumns": [
    "name",
    "salary"
  ],
  "orderMatters": false,
  "starterQuery": "-- Problem: Professors Earning Above Average Salary\n-- Database: Academic University | Target Table(s): professors\n-- Required Output Columns: name, salary\n-- Write your SQL query below:\n",
  "solutionQuery": "SELECT name, salary FROM professors WHERE salary > (SELECT AVG(salary) FROM professors);",
  "hint": "Compare each professor's salary to a scalar subquery that computes the overall mean professor salary.",
  "explanation": "A scalar subquery calculates AVG(salary) across the professors table once and supplies that single threshold to the outer WHERE clause so above-average earners are selected. Placing AVG(salary) directly in WHERE without a subquery fails with a misuse-of-aggregate error because WHERE runs before aggregation. A CTE using AVG(salary) OVER () is an alternative way to attach the mean salary to each row before filtering."
};

export default detail;
