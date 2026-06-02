import {
  RegressionPoint,
  RegressionParams,
  TechSkillPoint,
  ClusterCentroid,
  KMeansState,
  StudentRecord,
  DecisionTreeNode
} from './types';

// ==========================================
// 1. RIDGE REGRESSION ENGINE (L2 REGULARIZED LINEAR REGRESSION)
// ==========================================

export function trainRidgeRegression(
  data: RegressionPoint[],
  learningRate: number,
  epochs: number,
  lambda: number // Ridge Penalty
): RegressionParams {
  // Initialize parameters
  let w = 0.5; // weight
  let b = 10.0; // bias
  const lossHistory: number[] = [];
  const n = data.length;

  if (n === 0) {
    return { slope: w, intercept: b, lossHistory: [], finalWeight: w, finalBias: b };
  }

  // Feature Scaling of inputs is sometimes done, but for simple year indices (0-10) we can run raw
  // Let's run Batch Gradient Descent with Ridge regularization
  for (let s = 0; s < epochs; s++) {
    let gradientW = 0;
    let gradientB = 0;
    let totalSqError = 0;

    for (let i = 0; i < n; i++) {
      const x = data[i].x;
      const y = data[i].y;
      
      // Predict
      const pred = w * x + b;
      const error = pred - y;
      
      totalSqError += error * error;
      
      // Gradients
      gradientW += error * x;
      gradientB += error;
    }

    // Mean gradients + L2 penalty term for w
    const meanGradW = (2 / n) * gradientW + lambda * w;
    const meanGradB = (2 / n) * gradientB;

    // Update weights
    w -= learningRate * meanGradW;
    b -= learningRate * meanGradB;

    // Loss = MSE + (lambda/2) * w^2
    const mse = totalSqError / n;
    const ridgeLoss = mse + (lambda / 2) * (w * w);
    lossHistory.push(parseFloat(ridgeLoss.toFixed(4)));
  }

  return {
    slope: parseFloat(w.toFixed(4)),
    intercept: parseFloat(b.toFixed(4)),
    lossHistory,
    finalWeight: w,
    finalBias: b
  };
}

export function predictRidge(w: number, b: number, x: number): number {
  return w * x + b;
}


// ==========================================
// 2. K-MEANS CLUSTERING ENGINE
// ==========================================

// Predefined colors for clusters
const CLUSTER_COLORS = [
  '#f43f5e', // Rose/Red
  '#3b82f6', // Indigo/Blue
  '#10b981', // Emerald/Green
  '#f59e0b', // Amber/Yellow
  '#8b5cf6', // Purple
  '#06b6d4', // Cyan
];

const CLUSTER_NAMES = [
  'Emerging High-Demand Tech',
  'Core Engineering Essentials',
  'Legacy & Specialized Rails',
  'Strategic Enterprise Enablers',
  'High-Growth Niche Domains',
  'Secondary Supporting Frameworks',
];

export function initializeKMeans(
  skills: TechSkillPoint[],
  k: number
): KMeansState {
  const n = skills.length;
  const centroids: ClusterCentroid[] = [];

  // Initialize centroids spread out across data bounds
  // Find min and max values to disperse centers
  let minX = 10, maxX = 1, minY = 10, maxY = 1;
  skills.forEach(s => {
    minX = Math.min(minX, s.demandIndex);
    maxX = Math.max(maxX, s.demandIndex);
    minY = Math.min(minY, s.hiringGrowth);
    maxY = Math.max(maxY, s.hiringGrowth);
  });

  // Pick random points or assign dispersed grid coordinates
  for (let i = 0; i < k; i++) {
    // Select seed point from existing skills to prevent empty initial clusters
    const selectionIndex = Math.floor((i / k) * n) % n;
    const seed = skills[selectionIndex];
    
    centroids.push({
      id: i,
      name: CLUSTER_NAMES[i % CLUSTER_NAMES.length],
      demandIndex: parseFloat((seed?.demandIndex ?? (minX + (maxX - minX) * Math.random())).toFixed(2)),
      hiringGrowth: parseFloat((seed?.hiringGrowth ?? (minY + (maxY - minY) * Math.random())).toFixed(2)),
      color: CLUSTER_COLORS[i % CLUSTER_COLORS.length]
    });
  }

  // Pre-assign skills to dummy cluster id
  const skillAssignments = skills.map(skill => ({
    ...skill,
    clusterId: undefined,
    color: '#94a3b8' // Slate gray for raw outline
  }));

  return {
    centroids,
    skillAssignments,
    iteration: 0,
    converged: false,
    history: [],
    wcss: 0
  };
}

export function runKMeansStep(
  skills: TechSkillPoint[],
  centroids: ClusterCentroid[]
): { centroids: ClusterCentroid[]; skillAssignments: TechSkillPoint[]; converged: boolean; wcss: number } {
  const k = centroids.length;
  let converged = true;

  // 1. Assign points to nearest centroid using Euclidean distance
  const nextAssignments = skills.map(skill => {
    let minDistance = Infinity;
    let closestCentroidIndex = 0;

    for (let i = 0; i < k; i++) {
      const c = centroids[i];
      // Euclidean distance formula: sqrt((x1 - x2)^2 + (y1 - y2)^2)
      const dist = Math.sqrt(
        Math.pow(skill.demandIndex - c.demandIndex, 2) +
        Math.pow(skill.hiringGrowth - c.hiringGrowth, 2)
      );

      if (dist < minDistance) {
        minDistance = dist;
        closestCentroidIndex = i;
      }
    }

    if (skill.clusterId !== closestCentroidIndex) {
      converged = false; // centroids have updated assignments
    }

    return {
      ...skill,
      clusterId: closestCentroidIndex,
      color: centroids[closestCentroidIndex].color
    };
  });

  // 2. Recalculate centroids based on mean of assigned points
  const nextCentroids = centroids.map((c, idx) => {
    const assignedPoints = nextAssignments.filter(s => s.clusterId === idx);
    
    if (assignedPoints.length === 0) {
      // If a centroid becomes orphaned, keep its positions or nudge it slightly
      return c;
    }

    const sumX = assignedPoints.reduce((sum, p) => sum + p.demandIndex, 0);
    const sumY = assignedPoints.reduce((sum, p) => sum + p.hiringGrowth, 0);
    const meanX = sumX / assignedPoints.length;
    const meanY = sumY / assignedPoints.length;

    const centroidDelta = Math.sqrt(
      Math.pow(c.demandIndex - meanX, 2) + Math.pow(c.hiringGrowth - meanY, 2)
    );

    if (centroidDelta > 0.01) {
      converged = false; // centroid moved significantly
    }

    return {
      ...c,
      demandIndex: parseFloat(meanX.toFixed(2)),
      hiringGrowth: parseFloat(meanY.toFixed(2))
    };
  });

  // 3. Compute WCSS (Within-Cluster Sum of Squares)
  let wcss = 0;
  nextAssignments.forEach(skill => {
    const assignedCentroid = nextCentroids[skill.clusterId!];
    const distSq =
      Math.pow(skill.demandIndex - assignedCentroid.demandIndex, 2) +
      Math.pow(skill.hiringGrowth - assignedCentroid.hiringGrowth, 2);
    wcss += distSq;
  });

  return {
    centroids: nextCentroids,
    skillAssignments: nextAssignments,
    converged,
    wcss: parseFloat(wcss.toFixed(2))
  };
}


// ==========================================
// 3. DECISION TREE CLASSIFIER ENGINE
// ==========================================

// Compute Gini Impurity of a list of student records
export function calculateGiniImpurity(records: StudentRecord[]): number {
  if (records.length === 0) return 0;
  const total = records.length;
  const labelCounts: Record<string, number> = {};

  records.forEach(r => {
    labelCounts[r.hiredOutcome] = (labelCounts[r.hiredOutcome] || 0) + 1;
  });

  let sumSqProbabilities = 0;
  for (const label in labelCounts) {
    const prob = labelCounts[label] / total;
    sumSqProbabilities += prob * prob;
  }

  return 1 - sumSqProbabilities;
}

// Split dataset on a specific split criterion
interface SplitData {
  left: StudentRecord[];
  right: StudentRecord[];
}

function partitionData(
  records: StudentRecord[],
  feature: 'gpa' | 'projectsCount' | 'hackathonsCount' | 'internshipsCount',
  threshold: number
): SplitData {
  const left: StudentRecord[] = [];
  const right: StudentRecord[] = [];

  records.forEach(r => {
    const val = r[feature];
    if (val <= threshold) {
      left.push(r);
    } else {
      right.push(r);
    }
  });

  return { left, right };
}

// Recursive function to build Decision Tree
export function trainDecisionTree(
  records: StudentRecord[],
  currentDepth: number,
  maxDepth: number,
  minSamplesSplit: number,
  nodeId = 'root'
): DecisionTreeNode {
  const samplesCount = records.length;
  const currentGini = calculateGiniImpurity(records);
  
  // Create label distribution for visualization
  const labelDistribution: Record<string, number> = {};
  records.forEach(r => {
    labelDistribution[r.hiredOutcome] = (labelDistribution[r.hiredOutcome] || 0) + 1;
  });

  // Class assignment based on majority vote
  let majorityLabel: 'High Likelihood' | 'Moderate Prospects' | 'Needs Experience' = 'Needs Experience';
  let maxCount = -1;
  for (const label in labelDistribution) {
    if (labelDistribution[label] > maxCount) {
      maxCount = labelDistribution[label];
      majorityLabel = label as any;
    }
  }

  // Base cases: leaf nodes
  if (
    currentDepth >= maxDepth ||
    samplesCount < minSamplesSplit ||
    currentGini === 0
  ) {
    return {
      id: nodeId,
      isLeaf: true,
      value: majorityLabel,
      gini: parseFloat(currentGini.toFixed(4)),
      samples: samplesCount,
      labelDistribution
    };
  }

  // Find the optimal feature split
  let bestGain = -1;
  let bestFeature: 'gpa' | 'projectsCount' | 'hackathonsCount' | 'internshipsCount' | undefined = undefined;
  let bestThreshold = -1;
  let bestSplit: SplitData | null = null;

  const features: Array<'gpa' | 'projectsCount' | 'hackathonsCount' | 'internshipsCount'> = [
    'gpa',
    'projectsCount',
    'hackathonsCount',
    'internshipsCount'
  ];

  for (const feat of features) {
    // Collect all candidate thresholds (unique values)
    const values = records.map(r => r[feat]);
    const uniqueVals = Array.from(new Set(values)).sort((a, b) => a - b);

    // Test midpoints
    for (let idx = 0; idx < uniqueVals.length - 1; idx++) {
      const thresh = (uniqueVals[idx] + uniqueVals[idx + 1]) / 2;
      const { left, right } = partitionData(records, feat, thresh);

      if (left.length === 0 || right.length === 0) continue;

      // Weighted Gini impurity of current candidate split
      const lWeight = left.length / samplesCount;
      const rWeight = right.length / samplesCount;
      const splitGini = lWeight * calculateGiniImpurity(left) + rWeight * calculateGiniImpurity(right);
      
      const informationGain = currentGini - splitGini;

      if (informationGain > bestGain) {
        bestGain = informationGain;
        bestFeature = feat;
        bestThreshold = thresh;
        bestSplit = { left, right };
      }
    }
  }

  // Safely fallback to leaf if no meaningful split is found to lower impurity
  if (bestGain <= 0 || !bestFeature || !bestSplit) {
    return {
      id: nodeId,
      isLeaf: true,
      value: majorityLabel,
      gini: parseFloat(currentGini.toFixed(4)),
      samples: samplesCount,
      labelDistribution
    };
  }

  // Recursively build child branches
  const leftChild = trainDecisionTree(
    bestSplit.left,
    currentDepth + 1,
    maxDepth,
    minSamplesSplit,
    `${nodeId}-L`
  );

  const rightChild = trainDecisionTree(
    bestSplit.right,
    currentDepth + 1,
    maxDepth,
    minSamplesSplit,
    `${nodeId}-R`
  );

  return {
    id: nodeId,
    isLeaf: false,
    feature: bestFeature,
    threshold: parseFloat(bestThreshold.toFixed(2)),
    gini: parseFloat(currentGini.toFixed(4)),
    samples: samplesCount,
    left: leftChild,
    right: rightChild,
    labelDistribution
  };
}

// Prediction traversal
export function predictTree(
  node: DecisionTreeNode,
  record: { gpa: number; projectsCount: number; hackathonsCount: number; internshipsCount: number },
  path: DecisionTreeNode[] = []
): { value: 'High Likelihood' | 'Moderate Prospects' | 'Needs Experience'; path: DecisionTreeNode[] } {
  path.push(node);

  if (node.isLeaf) {
    return { value: node.value!, path };
  }

  const feat = node.feature!;
  const val = record[feat];
  const thresh = node.threshold!;

  if (val <= thresh) {
    return predictTree(node.left!, record, path);
  } else {
    return predictTree(node.right!, record, path);
  }
}
