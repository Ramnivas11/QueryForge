import { MockInterviewProfile } from '../types/sql';

export const mockInterviewProfiles: MockInterviewProfile[] = [
  {
    id: 'junior-analyst',
    title: 'Junior Data Analyst Screen',
    role: 'Product / BI Analyst',
    level: 'Junior',
    timeLimitMinutes: 30,
    description:
      'Tests foundational querying, conditional filtering, basic aggregations, and single inner joins commonly evaluated in entry-level analyst screening rounds.',
    targetCompanyTypes: 'Startups, Fintech, Retail & E-commerce',
    questionIds: ['q-005', 'q-023', 'q-076'],
  },
  {
    id: 'mid-engineer',
    title: 'Mid-Level Data Engineer Assessment',
    role: 'Analytics / Data Engineer',
    level: 'Mid',
    timeLimitMinutes: 45,
    description:
      'Evaluates multi-table joins, subqueries, grouping with HAVING clauses, and CTE pipeline construction on production schemas.',
    targetCompanyTypes: 'Mid-Market SaaS, Digital Health, Logistics',
    questionIds: ['q-098', 'q-132', 'q-152', 'q-245'],
  },
  {
    id: 'senior-analytics',
    title: 'Senior Analytics Architect Round',
    role: 'Senior Analytics Engineer / BI Architect',
    level: 'Senior',
    timeLimitMinutes: 60,
    description:
      'Rigorous 5-question evaluation testing window offsets, partition frames, complex deduplication logic, and enterprise revenue reporting.',
    targetCompanyTypes: 'Enterprise Tech, Tier-1 Fintech, Streaming Platforms',
    questionIds: ['q-155', 'q-258', 'q-275', 'q-292', 'q-320'],
  },
  {
    id: 'staff-screen',
    title: 'Staff / Principal Technical SQL Screen',
    role: 'Data Scientist / Business Analytics Specialist',
    level: 'Staff',
    timeLimitMinutes: 45,
    description:
      'Fast-paced 3-question interview simulation focused on complex CTEs, window ranking, and analytical SQL under time pressure.',
    targetCompanyTypes: 'Enterprise Tech, Tier-1 Fintech, Streaming Platforms',
    questionIds: ['q-260', 'q-316', 'q-328'],
  },
];
