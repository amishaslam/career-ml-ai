export interface MLHyperparams {
  // Regression
  learningRate: number;
  epochs: number;
  ridgePenalty: number; // L2 regularization
  // K-means
  k: number;
  maxIterations: number;
  // Decision Tree
  maxDepth: number;
  minSamplesSplit: number;
}

// ==========================================
// 1. REGRESSION TYPES
// ==========================================
export interface RegressionPoint {
  x: number; // Feature (e.g., years relative to 2020)
  y: number; // Label (e.g., Salary in $k or index score)
  originalYear: number;
  domain: string;
}

export interface RegressionParams {
  slope: number;
  intercept: number;
  lossHistory: number[];
  finalWeight: number;
  finalBias: number;
}

// ==========================================
// 2. K-MEANS CLUSTERING TYPES
// ==========================================
export interface TechSkillPoint {
  id: string;
  name: string;
  category: string;
  demandIndex: number; // x: 1 to 10 scale (Industry demand)
  hiringGrowth: number; // y: 1 to 10 scale (Hiring team growth rate)
  salaryMultiplier: number;
  color?: string;
  clusterId?: number;
}

export interface ClusterCentroid {
  id: number;
  name: string;
  demandIndex: number;
  hiringGrowth: number;
  color: string;
}

export interface KMeansState {
  centroids: ClusterCentroid[];
  skillAssignments: TechSkillPoint[];
  iteration: number;
  converged: boolean;
  history: Array<{
    centroids: ClusterCentroid[];
    assignments: TechSkillPoint[];
  }>;
  wcss: number; // Within-Cluster Sum of Squares (metric of quality)
}

// ==========================================
// 3. DECISION TREE TYPES
// ==========================================
export interface StudentRecord {
  id: string;
  gpa: number;           // 2.0 to 4.0
  projectsCount: number; // 0 to 5
  hackathonsCount: number;// 0 to 3
  internshipsCount: number; // 0 or 1
  hiredOutcome: 'High Likelihood' | 'Moderate Prospects' | 'Needs Experience'; // Classification label
}

export interface DecisionTreeNode {
  id: string;
  feature?: 'gpa' | 'projectsCount' | 'hackathonsCount' | 'internshipsCount';
  threshold?: number;
  left?: DecisionTreeNode;
  right?: DecisionTreeNode;
  isLeaf: boolean;
  value?: 'High Likelihood' | 'Moderate Prospects' | 'Needs Experience';
  gini: number;
  samples: number;
  labelDistribution?: Record<string, number>;
}

// ==========================================
// GENERAL DATA FOR DASHBOARD
// ==========================================
export interface IndustryDemandTrend {
  year: number;
  aiML: number;
  webFullstack: number;
  cybersec: number;
  cloudDevops: number;
  dataScience: number;
  mobileDev: number;
}

export interface MarketSalaryTrend {
  domain: string;
  entryLevel: number; // in $k
  midLevel: number;
  seniorLevel: number;
  growthRate: number; // in %
  topSkills: string[];
}
