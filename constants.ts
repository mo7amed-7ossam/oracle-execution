
import { StudyDay } from './types';

export const SCHEDULE: StudyDay[] = [
  {
    id: 'day1',
    dayName: 'الجمعة',
    course: 'SQL',
    topics: [
      { title: 'Introduction to SQL' },
      { title: 'SELECT Statement' },
      { title: 'WHERE Clause' },
      { title: 'Logical Operators' },
      { title: 'ORDER BY' },
      { title: 'NULL Values' },
      { title: 'DDL vs DML' }
    ],
    expectedOutput: 'Table + CRUD + 10 Queries',
    source: 'Oracle Database',
    reference: 'المستوى الأساسي'
  },
  {
    id: 'day2',
    dayName: 'السبت',
    course: 'SQL',
    topics: [
      { title: 'JOIN (INNER / LEFT / RIGHT)' },
      { title: 'GROUP BY & HAVING' },
      { title: 'Aggregate Functions' },
      { title: 'Subquery' },
      { title: 'Constraints' },
      { title: 'Views & Indexes' }
    ],
    expectedOutput: '3 Tables + Join Query + View',
    source: 'Oracle Database',
    reference: 'المستوى المتقدم'
  },
  {
    id: 'day3',
    dayName: 'الأحد',
    course: 'PL/SQL',
    topics: [
      { title: 'Introduction & Block Structure' },
      { title: 'Variables & Data Types' },
      { title: 'IF / CASE Statements' },
      { title: 'Loops (For, While)' },
      { title: 'Exception Handling' }
    ],
    expectedOutput: 'Procedure شغالة + Exception',
    source: 'PL/SQL Engine',
    reference: 'أساسيات البرمجة'
  },
  {
    id: 'day4',
    dayName: 'الاثنين',
    course: 'PL/SQL',
    topics: [
      { title: 'Procedures vs Functions' },
      { title: 'Cursors (Implicit / Explicit)' },
      { title: 'Packages' },
      { title: 'Triggers (Before / After)' }
    ],
    expectedOutput: 'Package + Trigger منطقي',
    source: 'PL/SQL Engine',
    reference: 'البرمجة المتقدمة'
  },
  {
    id: 'day5',
    dayName: 'الثلاثاء',
    course: 'APEX',
    topics: [
      { title: 'Oracle APEX Architecture' },
      { title: 'Workspace & Setup' },
      { title: 'Create Application' },
      { title: 'Report Page Creation' },
      { title: 'Form Page (CRUD)' }
    ],
    expectedOutput: 'App + CRUD كامل',
    source: 'Oracle APEX (Offline)',
    reference: 'تطوير الويب'
  },
  {
    id: 'day6',
    dayName: 'الأربعاء',
    course: 'APEX',
    topics: [
      { title: 'Page Designer Mastery' },
      { title: 'Buttons & Static Content' },
      { title: 'Processes' },
      { title: 'Validations' },
      { title: 'Computations' }
    ],
    expectedOutput: 'Button + Validation + Process',
    source: 'Oracle APEX (Offline)',
    reference: 'تفاعلية الصفحات'
  },
  {
    id: 'day7',
    dayName: 'الخميس',
    course: 'APEX',
    topics: [
      { title: 'Authorization & Authentication' },
      { title: 'Calling PL/SQL inside APEX' },
      { title: 'Dynamic Actions' }
    ],
    expectedOutput: 'UI → PL/SQL → DB',
    source: 'Oracle APEX (Offline)',
    reference: 'الربط والأمان'
  },
  {
    id: 'day8',
    dayName: 'الجمعة (الختام)',
    course: 'Final',
    topics: [
      { title: 'Mini Project Implementation' },
      { title: 'Full Review' },
      { title: 'Self-Explanation' }
    ],
    expectedOutput: 'App كاملة + شرح من غير فيديو',
    source: 'Final Project',
    reference: 'التخرج'
  }
];

export const COURSE_COLORS: Record<string, string> = {
  'SQL': 'from-blue-500 to-indigo-600',
  'PL/SQL': 'from-rose-500 to-pink-600',
  'APEX': 'from-violet-500 to-purple-600',
  'Final': 'from-emerald-500 to-teal-600'
};
