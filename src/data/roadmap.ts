import { RoadmapStage } from '../types/sql';

export const roadmapStages: RoadmapStage[] = [
  {
    id: 'stage-1',
    stageNumber: 1,
    title: 'Foundations & Projections',
    subtitle: 'Data retrieval, filtering, distinct sets, and ordering',
    description:
      'Master core SELECT queries, projecting specific columns, logical WHERE filtering with AND/OR/NOT, DISTINCT values, and deterministic ORDER BY with LIMIT and OFFSET.',
    topics: ['Fundamentals & SELECT', 'WHERE & Filtering', 'Sorting & Pagination'],
    keySkills: [
      'Projection with aliases (AS)',
      'Range & set predicates (BETWEEN, IN, LIKE)',
      'Compound conditional logic',
      'Deterministic ordering (ASC/DESC) & pagination',
    ],
    benchmarkQuestionId: 'q-038',
  },
  {
    id: 'stage-2',
    stageNumber: 2,
    title: 'Aggregations & Group Summaries',
    subtitle: 'Mathematical metrics, bucketing, and group filtering',
    description:
      'Learn how to summarize thousands of rows into actionable business metrics using COUNT, SUM, AVG, MIN, MAX, grouping with GROUP BY, and filtering aggregates with HAVING.',
    topics: ['Aggregate Functions', 'GROUP BY & HAVING'],
    keySkills: [
      'COUNT(*) vs COUNT(column)',
      'Multi-column grouping buckets',
      'Post-aggregation filtering with HAVING',
      'Rounding, arithmetic, and null handling in math',
    ],
    benchmarkQuestionId: 'q-075',
  },
  {
    id: 'stage-3',
    stageNumber: 3,
    title: 'Relational Joins & Set Operations',
    subtitle: 'Connecting entities across multi-table schemas',
    description:
      'Bridge relationships across tables using INNER JOIN, LEFT OUTER JOIN, multi-table joins, self-joins, cross joins, and mathematical set combinations with UNION and EXCEPT.',
    topics: [
      'INNER & Multi-Table Joins',
      'LEFT & Outer Joins',
      'Set Operations (UNION/EXCEPT)',
    ],
    keySkills: [
      'Foreign key join predicates (ON)',
      'Preserving unmatched records with LEFT JOIN',
      'Self-referential joins (manager-employee hierarchies)',
      'Combining queries with UNION ALL vs UNION',
    ],
    benchmarkQuestionId: 'q-095',
  },
  {
    id: 'stage-4',
    stageNumber: 4,
    title: 'Subqueries, CTEs & Conditional Logic',
    subtitle: 'Modular query structure, correlated queries, and branching',
    description:
      'Write elegant, maintainable SQL pipelines using Common Table Expressions (WITH), scalar subqueries, correlated EXISTS predicates, and branching CASE WHEN statements.',
    topics: [
      'Subqueries & EXISTS',
      'Common Table Expressions',
      'CASE & Conditionals',
      'NULL Handling & Coalesce',
    ],
    keySkills: [
      'Readable multi-step CTE pipelines (WITH ...)',
      'Correlated anti-joins with NOT EXISTS',
      'Conditional pivoting and categorization with CASE',
      'Robust fallback handling with COALESCE and NULLIF',
    ],
    benchmarkQuestionId: 'q-148',
  },
  {
    id: 'stage-5',
    stageNumber: 5,
    title: 'Window Functions & Analytical Offsets',
    subtitle: 'Row ranking, moving averages, and time-series lookups',
    description:
      'Perform advanced analytics without collapsing row detail. Master PARTITION BY, ORDER BY frames, ranking (ROW_NUMBER, DENSE_RANK, NTILE), and temporal offsets with LEAD and LAG.',
    topics: ['Window Functions & Ranking', 'Window Offsets (LEAD/LAG)'],
    keySkills: [
      'Partitioned ranking (ROW_NUMBER vs RANK vs DENSE_RANK)',
      'Finding Top N records per category',
      'Period-over-period growth with LAG() and LEAD()',
      'Running totals and cumulative moving averages',
    ],
    benchmarkQuestionId: 'q-255',
  },
  {
    id: 'stage-6',
    stageNumber: 6,
    title: 'Enterprise Analytics & Interview Prep',
    subtitle: 'Data cleansing, retention cohorts, LTV, and interview challenges',
    description:
      'Tackle complex real-world database interview problems: identifying duplicate records, deduplication logic, calculating user churn, customer lifetime value, and multi-step reporting.',
    topics: [
      'Duplicates & Data Cleansing',
      'Business Analytics',
      'String Functions',
      'Date & Time Functions',
      'Interview Challenges',
    ],
    keySkills: [
      'Identifying & isolating duplicates without primary keys',
      'Cohort retention and active user ratios',
      'Date arithmetic with strftime and julianday',
      'End-to-end technical interview problem solving',
    ],
    benchmarkQuestionId: 'q-315',
  },
];
