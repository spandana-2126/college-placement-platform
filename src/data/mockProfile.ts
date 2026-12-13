import type { StudentFullProfile } from '@/types/profile';

/**
 * Initial mock profile aligned with `currentStudent` in `mockData.ts`.
 * Used to seed localStorage until the Spring Boot REST API is connected.
 */
export const initialStudentProfile: StudentFullProfile = {
  id: 'stu_2208',
  personal: {
    profilePictureDataUrl: null,
    fullName: 'Ananya Reddy',
    email: 'ananya.reddy@vvit.ac.in',
    phone: '+91 98480 12345',
    dateOfBirth: '2005-06-14',
    gender: 'Female',
    currentAddress: '42-18/2, Vidya Nagar, Ring Road',
    city: 'Vijayawada',
    state: 'Andhra Pradesh',
    country: 'India',
  },
  academic: {
    collegeName: 'Vasireddy Venkatadri Institute of Technology',
    universityName: 'Jawaharlal Nehru Technological University, Kakinada',
    rollNumber: '22BQ1A4217',
    branch: 'CSE (AI & ML)',
    degree: 'B.Tech',
    currentYear: 3,
    currentSemester: 6,
    graduationYear: 2027,
    cgpa: 8.4,
    tenthPercentage: 94.6,
    intermediatePercentage: 92.8,
    activeBacklogs: 0,
    historyOfBacklogs: 'No',
  },
  skills: [
    { id: 'sk_1', name: 'Java', category: 'Programming Languages', proficiency: 'Advanced' },
    { id: 'sk_2', name: 'Python', category: 'Programming Languages', proficiency: 'Advanced' },
    { id: 'sk_3', name: 'TypeScript', category: 'Programming Languages', proficiency: 'Intermediate' },
    { id: 'sk_4', name: 'React', category: 'Frameworks and Libraries', proficiency: 'Intermediate' },
    { id: 'sk_5', name: 'Spring Boot', category: 'Frameworks and Libraries', proficiency: 'Intermediate' },
    { id: 'sk_6', name: 'Tailwind CSS', category: 'Frameworks and Libraries', proficiency: 'Intermediate' },
    { id: 'sk_7', name: 'MySQL', category: 'Databases', proficiency: 'Advanced' },
    { id: 'sk_8', name: 'PostgreSQL', category: 'Databases', proficiency: 'Beginner' },
    { id: 'sk_9', name: 'Git & GitHub', category: 'Development Tools', proficiency: 'Advanced' },
    { id: 'sk_10', name: 'Docker', category: 'Development Tools', proficiency: 'Beginner' },
    { id: 'sk_11', name: 'Data Structures & Algorithms', category: 'Core Computer Science Subjects', proficiency: 'Advanced' },
    { id: 'sk_12', name: 'DBMS & Operating Systems', category: 'Core Computer Science Subjects', proficiency: 'Intermediate' },
    { id: 'sk_13', name: 'Technical Communication', category: 'Soft Skills', proficiency: 'Advanced' },
  ],
  projects: [
    {
      id: 'prj_1',
      title: 'Investment optimization plateform for retail investors',
      description:
        'Develped a react-based investment optmization plateform that hepls retial investors to make informed investment decisions provided their risk appertite and investment goals. the platform uses a combination of data visualization and ml alogorithms to provide personalized investment recommendations and portfolio optimization strategies.',
      technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Recharts'],
      githubUrl: 'https://github.com/ananyareddy/investment-optimization-platform',
      liveUrl: 'https://placeiq-demo.vercel.app',
      startDate: '2026-08',
      endDate: '2026-11',
      status: 'Completed',
    },
    {
      id: 'prj_2',
      title: 'SmartQuery – SQL Performance Analyzer',
      description:
        'Developed a RESTful query plan inspector using Spring Boot and MySQL EXPLAIN output to flag full table scans and recommend composite indexes.',
      technologies: ['Java', 'Spring Boot', 'MySQL', 'REST APIs'],
      githubUrl: 'https://github.com/ananyareddy/smartquery-analyzer',
      liveUrl: '',
      startDate: '2026-02',
      endDate: '2026-05',
      status: 'Completed',
    },
  ],
  experiences: [
    {
      id: 'exp_1',
      companyName: 'CloudPulse Labs',
      role: 'Software Engineering Intern',
      employmentType: 'Internship',
      startDate: '2026-05',
      endDate: '2026-07',
      currentlyWorking: false,
      description:
        'Implemented paginated REST endpoints for telemetry ingestion in Spring Boot, added JUnit integration tests, and reduced dashboard table load latency by 28%.',
      technologies: ['Java', 'Spring Boot', 'MySQL', 'React', 'Git'],
    },
  ],
  certifications: [
    {
      id: 'cert_1',
      name: 'AWS Certified Cloud Practitioner',
      issuingOrganization: 'Amazon Web Services',
      issueDate: '2026-04',
      credentialId: 'AWS-CCP-2026-8841',
      credentialUrl: 'https://aws.amazon.com/verification',
      certificateFile: null,
    },
  ],
  achievements: [
    {
      id: 'ach_1',
      title: 'Smart India Hackathon – Regional Finalist',
      category: 'Hackathons',
      date: '2025-11',
      issuerOrEvent: 'Ministry of Education Innovation Cell',
      description:
        'Led a 4-member team to build an automated attendance and timetable conflict resolver selected among top 5% regional entries.',
    },
  ],
  uploadedResume: null,
  social: {
    linkedinUrl: 'https://www.linkedin.com/in/ananya-reddy-dev',
    githubUrl: 'https://github.com/ananyareddy',
    portfolioUrl: 'https://ananyareddy.dev',
    otherLinks: [],
  },
  updatedAt: '2026-12-10T10:00:00.000Z',
};
