import {
  IndustryDemandTrend,
  MarketSalaryTrend,
  TechSkillPoint,
  StudentRecord,
  RegressionPoint
} from './types';

// ==========================================
// 1. HISTORICAL DEMAND TREND DATA (2020 - 2026, Projected 2027-2030)
// ==========================================
export const INDUSTRY_DEMAND_DATA: IndustryDemandTrend[] = [
  { year: 2020, aiML: 65, webFullstack: 90, cybersec: 70, cloudDevops: 75, dataScience: 80, mobileDev: 85 },
  { year: 2021, aiML: 72, webFullstack: 95, cybersec: 74, cloudDevops: 82, dataScience: 84, mobileDev: 83 },
  { year: 2022, aiML: 78, webFullstack: 92, cybersec: 80, cloudDevops: 88, dataScience: 81, mobileDev: 76 },
  { year: 2023, aiML: 88, webFullstack: 88, cybersec: 86, cloudDevops: 90, dataScience: 85, mobileDev: 70 },
  { year: 2024, aiML: 98, webFullstack: 89, cybersec: 90, cloudDevops: 93, dataScience: 88, mobileDev: 68 },
  { year: 2025, aiML: 104, webFullstack: 92, cybersec: 94, cloudDevops: 95, dataScience: 90, mobileDev: 65 },
  { year: 2026, aiML: 112, webFullstack: 96, cybersec: 98, cloudDevops: 99, dataScience: 93, mobileDev: 62 },
];

export const SALARY_BY_DOMAIN: MarketSalaryTrend[] = [
  {
    domain: 'AI / ML Engineering',
    entryLevel: 115,
    midLevel: 165,
    seniorLevel: 230,
    growthRate: 14.8,
    topSkills: ['PyTorch', 'TensorFlow', 'LLMs', 'Python', 'Vector DBs', 'Transformer Architectures']
  },
  {
    domain: 'Web Fullstack & Platform',
    entryLevel: 92,
    midLevel: 135,
    seniorLevel: 185,
    growthRate: 6.2,
    topSkills: ['TypeScript', 'Next.js', 'PostgreSQL', 'React', 'Node.js', 'Tailwind CSS']
  },
  {
    domain: 'Cloud Infrastructure & DevOps',
    entryLevel: 100,
    midLevel: 148,
    seniorLevel: 205,
    growthRate: 8.9,
    topSkills: ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'CI/CD Pipelines', 'Bash']
  },
  {
    domain: 'Cybersecurity Analyst',
    entryLevel: 95,
    midLevel: 140,
    seniorLevel: 195,
    growthRate: 11.2,
    topSkills: ['Linux', 'Wireshark', 'IAM', 'Penetration Testing', 'SIEM', 'Network Protocols']
  },
  {
    domain: 'Data Science & Analytics',
    entryLevel: 88,
    midLevel: 128,
    seniorLevel: 175,
    growthRate: 5.4,
    topSkills: ['SQL', 'Pandas', 'Tableau', 'R', 'A/B Testing', 'Statistics']
  },
  {
    domain: 'Mobile Application Developer',
    entryLevel: 85,
    midLevel: 125,
    seniorLevel: 170,
    growthRate: 3.1,
    topSkills: ['Swift/Objective-C', 'Kotlin/Java', 'React Native', 'Flutter', 'Mobile UI Design']
  }
];

// Helper to convert general demand trends to regression vectors
export function getRegressionPointsForDomain(domainKey: 'aiML' | 'webFullstack' | 'cybersec' | 'cloudDevops' | 'dataScience' | 'mobileDev'): RegressionPoint[] {
  const labelNames: Record<string, string> = {
    aiML: 'AI/ML Engineering',
    webFullstack: 'Web Fullstack',
    cybersec: 'Cybersecurity',
    cloudDevops: 'Cloud & DevOps',
    dataScience: 'Data Science',
    mobileDev: 'Mobile Dev'
  };

  return INDUSTRY_DEMAND_DATA.map(point => {
    // Normalizing years relative to 2020 (so 2020=0, 2021=1, 2026=6)
    const normalizedYear = point.year - 2020;
    return {
      x: normalizedYear,
      y: point[domainKey],
      originalYear: point.year,
      domain: labelNames[domainKey]
    };
  });
}


// ==========================================
// 2. K-MEANS SKILL COORDINATES DATASET
// ==========================================
// Based on: x = demandIndex (1-10), y = hiringGrowth (1-10)
export const INDUSTRY_SKILLS_DATASET: TechSkillPoint[] = [
  // AI/ML - Expected to cluster into High-Demand/High-Growth
  { id: 'pytorch', name: 'PyTorch / JAX', category: 'AI', demandIndex: 9.5, hiringGrowth: 9.8, salaryMultiplier: 1.45 },
  { id: 'transformers', name: 'Transformers / LLMs', category: 'AI', demandIndex: 9.8, hiringGrowth: 10.0, salaryMultiplier: 1.55 },
  { id: 'python_ml', name: 'Python Data Ecosystem', category: 'AI', demandIndex: 9.0, hiringGrowth: 8.5, salaryMultiplier: 1.15 },
  { id: 'vector_db', name: 'Vector DBs (Milvus/Chroma)', category: 'AI', demandIndex: 8.2, hiringGrowth: 9.2, salaryMultiplier: 1.30 },

  // DevOps & Cloud Engineering - Expected to cluster in High-Demand/Moderate-Growth or Steady Foundation
  { id: 'k8s', name: 'Kubernetes', category: 'DevOps', demandIndex: 8.8, hiringGrowth: 7.8, salaryMultiplier: 1.28 },
  { id: 'docker', name: 'Docker / Containers', category: 'DevOps', demandIndex: 9.2, hiringGrowth: 7.2, salaryMultiplier: 1.12 },
  { id: 'terraform', name: 'Terraform (IaC)', category: 'DevOps', demandIndex: 8.0, hiringGrowth: 8.2, salaryMultiplier: 1.24 },
  { id: 'aws', name: 'AWS Cloud Architecture', category: 'DevOps', demandIndex: 9.0, hiringGrowth: 7.0, salaryMultiplier: 1.20 },

  // Web Engineering & Databases - Core Core Essentials
  { id: 'ts_js', name: 'TypeScript / JavaScript', category: 'Web', demandIndex: 9.4, hiringGrowth: 6.8, salaryMultiplier: 1.10 },
  { id: 'react_next', name: 'React / Next.js', category: 'Web', demandIndex: 9.1, hiringGrowth: 6.5, salaryMultiplier: 1.12 },
  { id: 'postgres', name: 'PostgreSQL / SQL', category: 'Backend', demandIndex: 8.9, hiringGrowth: 6.0, salaryMultiplier: 1.05 },
  { id: 'nodejs', name: 'Node.js Backends', category: 'Backend', demandIndex: 8.3, hiringGrowth: 5.5, salaryMultiplier: 1.02 },

  // Legacy or Specialized/Low-Growth - Core Systems
  { id: 'cpp', name: 'Modern C++ (HFT/Engines)', category: 'Systems', demandIndex: 7.5, hiringGrowth: 5.0, salaryMultiplier: 1.35 },
  { id: 'cobol', name: 'COBOL (Banking)', category: 'Corporate', demandIndex: 4.5, hiringGrowth: 2.0, salaryMultiplier: 1.40 },
  { id: 'fortran', name: 'Fortran (Sci-Computing)', category: 'Academic', demandIndex: 3.0, hiringGrowth: 1.8, salaryMultiplier: 0.95 },
  { id: 'perl', name: 'Perl Scripting', category: 'Legacy', demandIndex: 2.8, hiringGrowth: 1.2, salaryMultiplier: 0.85 },
  
  // Mobile & Game Industry
  { id: 'swift', name: 'Swift (iOS Dev)', category: 'Mobile', demandIndex: 7.0, hiringGrowth: 4.8, salaryMultiplier: 1.15 },
  { id: 'unity', name: 'Unity C# (Game Engine)', category: 'Gaming', demandIndex: 6.2, hiringGrowth: 3.5, salaryMultiplier: 0.98 },
  { id: 'flutter', name: 'Flutter for Cross-Platform', category: 'Mobile', demandIndex: 5.8, hiringGrowth: 4.2, salaryMultiplier: 1.00 }
];


// ==========================================
// 3. DECISION TREE DATASET: STUDENT RECORDS FOR HIRING LIKELIHOOD
// ==========================================
export const STUDENT_TRAINING_DB: StudentRecord[] = [
  // Active internships outcome usually maps directly to High Likelihood
  { id: 'u1', gpa: 3.8, projectsCount: 4, hackathonsCount: 2, internshipsCount: 1, hiredOutcome: 'High Likelihood' },
  { id: 'u2', gpa: 3.2, projectsCount: 3, hackathonsCount: 1, internshipsCount: 1, hiredOutcome: 'High Likelihood' },
  { id: 'u3', gpa: 3.9, projectsCount: 2, hackathonsCount: 0, internshipsCount: 1, hiredOutcome: 'High Likelihood' },
  { id: 'u4', gpa: 2.8, projectsCount: 4, hackathonsCount: 2, internshipsCount: 1, hiredOutcome: 'High Likelihood' },
  
  // No internship, but top marks with rich projects -> High/Moderate
  { id: 'u5', gpa: 3.7, projectsCount: 3, hackathonsCount: 2, internshipsCount: 0, hiredOutcome: 'High Likelihood' },
  { id: 'u6', gpa: 3.5, projectsCount: 4, hackathonsCount: 0, internshipsCount: 0, hiredOutcome: 'High Likelihood' },
  { id: 'u7', gpa: 3.9, projectsCount: 3, hackathonsCount: 0, internshipsCount: 0, hiredOutcome: 'High Likelihood' },
  
  // Moderate GPAs but excellent hands-on projects and hackathons
  { id: 'u8', gpa: 3.1, projectsCount: 3, hackathonsCount: 1, internshipsCount: 0, hiredOutcome: 'Moderate Prospects' },
  { id: 'u9', gpa: 3.4, projectsCount: 2, hackathonsCount: 1, internshipsCount: 0, hiredOutcome: 'Moderate Prospects' },
  { id: 'u10', gpa: 2.9, projectsCount: 3, hackathonsCount: 3, internshipsCount: 0, hiredOutcome: 'Moderate Prospects' },
  { id: 'u11', gpa: 3.6, projectsCount: 1, hackathonsCount: 1, internshipsCount: 0, hiredOutcome: 'Moderate Prospects' },
  
  // High GPA but empty profile (No projects, no hackathons, no internships) -> Needs Experience
  { id: 'u12', gpa: 3.8, projectsCount: 0, hackathonsCount: 0, internshipsCount: 0, hiredOutcome: 'Needs Experience' },
  // Low GPA + weak profile -> Needs Experience
  { id: 'u13', gpa: 2.4, projectsCount: 1, hackathonsCount: 0, internshipsCount: 0, hiredOutcome: 'Needs Experience' },
  { id: 'u14', gpa: 2.7, projectsCount: 2, hackathonsCount: 0, internshipsCount: 0, hiredOutcome: 'Needs Experience' },
  { id: 'u15', gpa: 3.1, projectsCount: 1, hackathonsCount: 0, internshipsCount: 0, hiredOutcome: 'Needs Experience' },
  
  // Additional border cases to create clean splits
  { id: 'u16', gpa: 3.3, projectsCount: 1, hackathonsCount: 2, internshipsCount: 0, hiredOutcome: 'Moderate Prospects' },
  { id: 'u17', gpa: 3.0, projectsCount: 4, hackathonsCount: 0, internshipsCount: 0, hiredOutcome: 'Moderate Prospects' },
  { id: 'u18', gpa: 2.5, projectsCount: 3, hackathonsCount: 1, internshipsCount: 1, hiredOutcome: 'High Likelihood' }
];
