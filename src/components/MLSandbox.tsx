import React, { useState, useEffect, useRef } from 'react';
import {
  trainRidgeRegression,
  predictRidge,
  initializeKMeans,
  runKMeansStep,
  trainDecisionTree
} from '../mlEngine';
import {
  getRegressionPointsForDomain,
  INDUSTRY_SKILLS_DATASET,
  STUDENT_TRAINING_DB
} from '../data';
import {
  KMeansState,
  DecisionTreeNode,
  RegressionParams,
  RegressionPoint
} from '../types';
import {
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { Play, RotateCcw, ArrowRight, Settings2, Sliders, ChevronDown, Award, TrendingUp, Info } from 'lucide-react';

export default function MLSandbox() {
  const [activeTab, setActiveTab] = useState<'regression' | 'kmeans' | 'tree'>('regression');

  // ==========================================
  // STATE 1: RIDGE REGRESSION SLIDERS & ENGINE
  // ==========================================
  const [lr, setLr] = useState<number>(0.03);
  const [epochs, setEpochs] = useState<number>(600);
  const [penalty, setPenalty] = useState<number>(0.1);
  const [selectedDomain, setSelectedDomain] = useState<'aiML' | 'webFullstack' | 'cybersec' | 'cloudDevops'>('aiML');
  const [regResult, setRegResult] = useState<RegressionParams | null>(null);
  const [regressionIsTraining, setRegressionIsTraining] = useState<boolean>(false);
  
  // Real-time animation trackers for training loop
  const [currentEpoch, setCurrentEpoch] = useState<number>(0);
  const [animatedW, setAnimatedW] = useState<number>(0.1);
  const [animatedB, setAnimatedB] = useState<number>(60);
  const [animatedLossHistory, setAnimatedLossHistory] = useState<number[]>([]);

  const regressionPoints = getRegressionPointsForDomain(selectedDomain);

  // Run Ridge Regression with real-time frame delays
  const runRegressionTraining = () => {
    if (regressionIsTraining) return;
    setRegressionIsTraining(true);
    setCurrentEpoch(0);
    setAnimatedLossHistory([]);

    // Initialize raw values
    let tempW = 0.1;
    let tempB = 50.0;
    const trackingLosses: number[] = [];
    const stepSize = Math.max(1, Math.floor(epochs / 40)); // speed up/down intervals

    let epochCounter = 0;
    const interval = setInterval(() => {
      // Run block of epochs
      for (let s = 0; s < stepSize && epochCounter < epochs; s++) {
        let gradientW = 0;
        let gradientB = 0;
        let sqErr = 0;
        const n = regressionPoints.length;

        for (let i = 0; i < n; i++) {
          const x = regressionPoints[i].x;
          const y = regressionPoints[i].y;
          const pred = tempW * x + tempB;
          const err = pred - y;
          sqErr += err * err;
          gradientW += err * x;
          gradientB += err;
        }

        const meanW = (2 / n) * gradientW + penalty * tempW;
        const meanB = (2 / n) * gradientB;

        tempW -= lr * meanW;
        tempB -= lr * meanB;
        
        const loss = (sqErr / n) + (penalty / 2) * (tempW * tempW);
        trackingLosses.push(parseFloat(loss.toFixed(3)));
        epochCounter++;
      }

      setAnimatedW(parseFloat(tempW.toFixed(4)));
      setAnimatedB(parseFloat(tempB.toFixed(4)));
      setCurrentEpoch(epochCounter);
      setAnimatedLossHistory([...trackingLosses]);

      if (epochCounter >= epochs) {
        clearInterval(interval);
        setRegressionIsTraining(false);
        setRegResult({
          slope: parseFloat(tempW.toFixed(4)),
          intercept: parseFloat(tempB.toFixed(4)),
          lossHistory: trackingLosses,
          finalWeight: tempW,
          finalBias: tempB
        });
      }
    }, 40);
  };

  // Reset regression
  const resetRegression = () => {
    setRegResult(null);
    setCurrentEpoch(0);
    setAnimatedW(0.1);
    setAnimatedB(50);
    setAnimatedLossHistory([]);
    setRegressionIsTraining(false);
  };

  // Pre-fetch some initial model state on domain toggle
  useEffect(() => {
    resetRegression();
  }, [selectedDomain]);


  // ==========================================
  // STATE 2: K-MEANS INTERACTIVE STEPS
  // ==========================================
  const [kValue, setKValue] = useState<number>(3);
  const [kmeansState, setKmeansState] = useState<KMeansState | null>(null);

  const initKmeans = () => {
    const initialized = initializeKMeans(INDUSTRY_SKILLS_DATASET, kValue);
    setKmeansState(initialized);
  };

  const stepKmeans = () => {
    if (!kmeansState) return;
    const { skillAssignments, centroids } = kmeansState;
    const stepResult = runKMeansStep(skillAssignments, centroids);

    setKmeansState({
      centroids: stepResult.centroids,
      skillAssignments: stepResult.skillAssignments,
      iteration: kmeansState.iteration + 1,
      converged: stepResult.converged,
      wcss: stepResult.wcss,
      history: [
        ...kmeansState.history,
        { centroids: kmeansState.centroids, assignments: kmeansState.skillAssignments }
      ]
    });
  };

  const autoRunKmeans = () => {
    if (!kmeansState || kmeansState.converged) return;
    let tempState = { ...kmeansState };
    
    const interval = setInterval(() => {
      const stepResult = runKMeansStep(tempState.skillAssignments, tempState.centroids);
      
      const nextState = {
        centroids: stepResult.centroids,
        skillAssignments: stepResult.skillAssignments,
        iteration: tempState.iteration + 1,
        converged: stepResult.converged,
        wcss: stepResult.wcss,
        history: [...tempState.history, { centroids: tempState.centroids, assignments: tempState.skillAssignments }]
      };

      setKmeansState(nextState);
      tempState = nextState;

      if (stepResult.converged || tempState.iteration >= 15) {
        clearInterval(interval);
      }
    }, 500);
  };

  useEffect(() => {
    initKmeans();
  }, [kValue]);


  // ==========================================
  // STATE 3: DECISION TREE CONFIG & RENDER
  // ==========================================
  const [maxDepth, setMaxDepth] = useState<number>(3);
  const [minSplit, setMinSplit] = useState<number>(2);
  const [decisionTreeRoot, setDecisionTreeRoot] = useState<DecisionTreeNode | null>(null);

  const compileDecisionTree = () => {
    const root = trainDecisionTree(STUDENT_TRAINING_DB, 0, maxDepth, minSplit);
    setDecisionTreeRoot(root);
  };

  useEffect(() => {
    compileDecisionTree();
  }, [maxDepth, minSplit]);


  // ==========================================
  // DATA PREPARATIONS FOR REGRESSION GRAPH
  // ==========================================
  // Generate regression line points
  const regressionLineData = Array.from({ length: 8 }).map((_, i) => {
    const xVal = i;
    const yVal = animatedW * xVal + animatedB;
    return {
      x: xVal,
      yAnimated: parseFloat(yVal.toFixed(3)),
      year: 2020 + i
    };
  });

  // Blend actual points and regression line for charting
  const finalRegPlotData = regressionPoints.map(point => {
    const linePt = regressionLineData.find(line => line.year === point.originalYear);
    return {
      year: point.originalYear,
      x: point.x,
      actual: point.y,
      regressionLine: linePt ? linePt.yAnimated : null
    };
  });


  // Helper node component to render Decision Tree recursively
  const renderTreeNode = (node: DecisionTreeNode) => {
    return (
      <div className="flex flex-col items-center select-none animate-fade-in" key={node.id}>
        {/* Node Box */}
        <div className={`p-4 rounded-none border-2 text-center w-56 transition-all shadow-[2px_2px_0px_#1a1a1a] ${
          node.isLeaf
            ? node.value === 'High Likelihood'
              ? 'bg-[#e2fbe9] border-[#1a1a1a] text-[#1a1a1a]'
              : node.value === 'Moderate Prospects'
              ? 'bg-[#fef3c7] border-[#1a1a1a] text-[#1a1a1a]'
              : 'bg-[#fee2e2] border-[#1a1a1a] text-[#1a1a1a]'
            : 'bg-white border-[#1a1a1a] hover:bg-gray-50'
        }`}>
          {/* Header ID */}
          <span className="text-[10px] font-mono text-gray-500 font-bold block mb-1 uppercase tracking-wider">Node ID: {node.id}</span>
          
          {node.isLeaf ? (
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold text-gray-500 bg-white border border-[#1a1a1a] px-1 py-0.2">CLASSIFIED LEAF</span>
              <div className="text-xs font-mono font-extrabold text-[#1a1a1a] uppercase mt-1">{node.value}</div>
            </div>
          ) : (
            <div className="space-y-1">
              <span className="text-[10px] text-gray-500 font-mono">Split criterion:</span>
              <div className="text-xs font-bold font-mono text-[#1a1a1a] bg-gray-100 py-1 px-1 border border-gray-300">
                {node.feature === 'gpa' ? 'GPA' : 
                 node.feature === 'projectsCount' ? 'Projects Count' :
                 node.feature === 'internshipsCount' ? 'Is Interned' : 'Hackathons'} &le; {node.threshold}
              </div>
            </div>
          )}

          {/* Diagnostics info */}
          <div className="mt-3 pt-2 border-t border-dashed border-[#1a1a1a] flex justify-between text-[10px] font-mono text-gray-600">
            <span>Gini: <b>{node.gini}</b></span>
            <span>Samples: <b>{node.samples}</b></span>
          </div>
        </div>

        {/* Children Rows */}
        {!node.isLeaf && (node.left || node.right) && (
          <div className="flex items-start gap-10 mt-8 relative">
            {/* Split lines using border and absolute positions */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[calc(100%-140px)] h-[2px] bg-[#1a1a1a] pointer-events-none" />
            
            {/* Left Child Branch (True / <= threshold) */}
            <div className="flex flex-col items-center relative">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-[#facc15] px-2 py-0.5 border-2 border-[#1a1a1a] font-mono text-[9px] text-[#1a1a1a] font-bold">
                TRUE
              </div>
              <div className="w-[2px] h-6 bg-[#1a1a1a] -mt-8 mb-2" />
              {renderTreeNode(node.left!)}
            </div>

            {/* Right Child Branch (False / > threshold) */}
            <div className="flex flex-col items-center relative">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-white px-2 py-0.5 border-2 border-[#1a1a1a] font-mono text-[9px] text-[#1a1a1a] font-bold">
                FALSE
              </div>
              <div className="w-[2px] h-6 bg-[#1a1a1a] -mt-8 mb-2" />
              {renderTreeNode(node.right!)}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      
      {/* LEFT SIDEBAR CONTROLS & PARAMS SETUP */}
      <div className="xl:col-span-4 bg-white border-2 border-[#1a1a1a] p-5 rounded-none shadow-[4px_4px_0px_#1a1a1a] flex flex-col justify-between">
        <div className="space-y-6">
          <div className="space-y-1 pb-4 border-b-2 border-dashed border-[#1a1a1a]">
            <span className="text-[10px] font-mono text-white bg-[#1a1a1a] uppercase tracking-widest font-extrabold px-1.5 py-0.5 border border-[#1a1a1a]">Tuning Suite</span>
            <h3 className="text-lg font-black uppercase text-[#1a1a1a] tracking-tight pt-1">Interactive ML Config</h3>
            <p className="text-xs text-gray-500 font-mono">Tune the direct hyperparameters mathematically governing classical algorithms trained from scratch.</p>
          </div>

          {/* TAB EXCLUSIVE CONTROLS */}
          {activeTab === 'regression' && (
            <div className="space-y-5 animate-fade-in">
              <div className="space-y-1">
                <label className="text-xs font-mono font-bold text-[#1a1a1a] uppercase flex justify-between">
                  <span>Target Industry Sector</span>
                </label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {(['aiML', 'webFullstack', 'cybersec', 'cloudDevops'] as const).map(k => (
                    <button
                      key={k}
                      onClick={() => setSelectedDomain(k)}
                      disabled={regressionIsTraining}
                      className={`px-3 py-2 text-xs font-mono font-bold border-2 text-left transition-all rounded-none cursor-pointer ${
                        selectedDomain === k 
                          ? 'border-[#1a1a1a] bg-[#1a1a1a] text-white shadow-none'
                          : 'border-gray-300 bg-[#fdfdfd] text-[#1a1a1a] hover:bg-gray-100 hover:border-[#1a1a1a]'
                      }`}
                    >
                      {k === 'aiML' ? 'AI/ML Core' : k === 'webFullstack' ? 'Web Fullstack' : k === 'cybersec' ? 'Cybersecurity' : 'DevOps & Cloud'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono font-bold uppercase">
                  <span>Learning Rate (&alpha;)</span>
                  <span className="text-[#1a1a1a] bg-[#facc15] px-1 border border-[#1a1a1a]">{lr}</span>
                </div>
                <input
                  type="range"
                  min="0.005"
                  max="0.100"
                  step="0.005"
                  value={lr}
                  onChange={(e) => setLr(parseFloat(e.target.value))}
                  disabled={regressionIsTraining}
                  className="w-full accent-[#1a1a1a] h-2 bg-gray-200 cursor-pointer rounded-none"
                />
                <span className="text-[10px] text-gray-400 font-mono block">Controls the corrective step size during gradient updates.</span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono font-bold uppercase">
                  <span>Training Epochs</span>
                  <span className="text-white bg-[#1a1a1a] px-1 border border-[#1a1a1a]">{epochs}</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="2000"
                  step="100"
                  value={epochs}
                  onChange={(e) => setEpochs(parseInt(e.target.value))}
                  disabled={regressionIsTraining}
                  className="w-full accent-[#1a1a1a] h-2 bg-gray-200 cursor-pointer rounded-none"
                />
                <span className="text-[10px] text-gray-400 font-mono block">Total sweeps over dataset during gradient updates.</span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono font-bold uppercase">
                  <span>L2 Regularization (&lambda;)</span>
                  <span className="text-[#1a1a1a] bg-blue-100 px-1 border border-blue-400">{penalty}</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="3.0"
                  step="0.1"
                  value={penalty}
                  onChange={(e) => setPenalty(parseFloat(e.target.value))}
                  disabled={regressionIsTraining}
                  className="w-full h-2 bg-gray-200 cursor-pointer accent-[#1a1a1a] rounded-none"
                />
                <span className="text-[10px] text-gray-400 font-mono block">L2 Ridge penalty weight on weights to minimize overfitting risk when parsing small sets.</span>
              </div>

              <div id="regression-status-box" className="bg-white border-2 border-[#1a1a1a] rounded-none p-4 space-y-2 text-xs font-mono shadow-[2px_2px_0px_#1a1a1a]">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest block font-bold">// Model weights</span>
                <div className="flex justify-between">
                  <span className="text-gray-500">Slope (w):</span>
                  <span className="font-bold text-slate-800">{currentEpoch > 0 ? animatedW : 'Not Trained'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Intercept (b):</span>
                  <span className="font-bold text-slate-800">{currentEpoch > 0 ? animatedB : 'Not Trained'}</span>
                </div>
                <div className="flex justify-between border-t border-dashed border-gray-300 pt-1 mt-1 text-xs">
                  <span className="text-[#1a1a1a] font-bold">Progress:</span>
                  <span className="font-bold text-indigo-700">{currentEpoch} / {epochs} runs</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'kmeans' && (
            <div className="space-y-5 animate-fade-in">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono font-bold uppercase">
                  <span>K Groups (Clusters)</span>
                  <span className="text-white bg-[#1a1a1a] px-1 border border-[#1a1a1a]">{kValue}</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="5"
                  step="1"
                  value={kValue}
                  onChange={(e) => setKValue(parseInt(e.target.value))}
                  className="w-full accent-[#1a1a1a] h-2 bg-gray-200 cursor-pointer rounded-none"
                />
                <span className="text-[10px] text-gray-400 font-mono block">Determines the number of cluster centroids to seed inside Euclidean bounds.</span>
              </div>

              <div id="kmeans-status-box" className="bg-white border-2 border-[#1a1a1a] rounded-none p-4 space-y-2 text-xs font-mono shadow-[2px_2px_0px_#1a1a1a]">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest block font-bold">// K-Means Cluster Metrics</span>
                <div className="flex justify-between">
                  <span className="text-gray-500">Current Iteration:</span>
                  <span className="font-bold text-[#1a1a1a]">{kmeansState?.iteration ?? 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Convergence:</span>
                  <span className={`font-bold uppercase text-[10px] px-1.5 py-0.2 border ${kmeansState?.converged ? 'bg-green-100 text-green-700 border-green-500' : 'bg-amber-100 text-amber-700 border-amber-500'}`}>
                    {kmeansState?.converged ? 'OPTIMIZED' : 'RUNNING'}
                  </span>
                </div>
                <div className="flex justify-between border-t border-dashed border-gray-300 pt-1 mt-1">
                  <span className="text-[#1a1a1a] font-bold">WCSS Score (Loss):</span>
                  <span className="font-bold text-indigo-700">{kmeansState?.wcss ?? 'N/A'}</span>
                </div>
              </div>

              <div className="bg-gray-50 rounded-none p-4 border-2 border-[#1a1a1a] text-[11px] leading-relaxed text-gray-600 font-mono space-y-2">
                <div className="font-extrabold text-[#1a1a1a] uppercase text-xs flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-indigo-700 font-black" />
                  <span>Centroid iterations:</span>
                </div>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Compute distance of each tech skill back to all {kValue} centroids.</li>
                  <li>Assign skills to their nearest color-coded cluster centroid.</li>
                  <li>Update centroid positions to represent the average coordinates of its assigned skills.</li>
                </ol>
              </div>
            </div>
          )}

          {activeTab === 'tree' && (
            <div className="space-y-5 animate-fade-in">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono font-bold uppercase">
                  <span>Max Tree Depth Limit</span>
                  <span className="text-white bg-[#1a1a1a] px-1 border border-[#1a1a1a]">{maxDepth}</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="4"
                  step="1"
                  value={maxDepth}
                  onChange={(e) => setMaxDepth(parseInt(e.target.value))}
                  className="w-full accent-[#1a1a1a] h-2 bg-gray-200 cursor-pointer rounded-none"
                />
                <span className="text-[10px] text-gray-400 font-mono block">Limits depth of recursive binary splits to prevent target overfitting models.</span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono font-bold uppercase">
                  <span>Min Samples to Split</span>
                  <span className="text-[#1a1a1a] bg-[#facc15] px-1 border border-[#1a1a1a]">{minSplit}</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="5"
                  step="1"
                  value={minSplit}
                  onChange={(e) => setMinSplit(parseInt(e.target.value))}
                  className="w-full accent-[#1a1a1a] h-2 bg-gray-200 cursor-pointer rounded-none"
                />
                <span className="text-[10px] text-gray-400 font-mono block">Minimum node records size required before attempting a split search.</span>
              </div>

              <div id="tree-status-box" className="bg-white border-2 border-[#1a1a1a] rounded-none p-4 space-y-2 text-xs font-mono shadow-[2px_2px_0px_#1a1a1a]">
                <span className="text-[10px] text-gray-500 uppercase tracking-widest block font-bold">// Gini Index Analytics</span>
                <div className="flex justify-between">
                  <span className="text-gray-500">Split Criterion:</span>
                  <span className="font-extrabold text-[#1a1a1a]">GINI IMPURITY COST</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Student sample database count:</span>
                  <span className="font-bold text-[#1a1a1a]">{STUDENT_TRAINING_DB.length} rows</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CONTROLLER ACTION BAR */}
        <div className="pt-4 border-t-2 border-dashed border-[#1a1a1a] mt-6 flex gap-2">
          {activeTab === 'regression' && (
            <>
              <button
                onClick={runRegressionTraining}
                disabled={regressionIsTraining}
                className="flex-1 bg-[#1a1a1a] hover:bg-gray-800 text-white py-2.5 px-4 rounded-none text-xs font-mono font-bold uppercase flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer border-2 border-[#1a1a1a]"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>{regressionIsTraining ? 'Fitting...' : 'Train SGD'}</span>
              </button>
              <button
                onClick={resetRegression}
                className="bg-white border-2 border-gray-300 hover:border-[#1a1a1a] text-black p-2.5 rounded-none transition-all cursor-pointer"
                title="Reset Parameters"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}

          {activeTab === 'kmeans' && (
            <>
              <button
                onClick={stepKmeans}
                disabled={kmeansState?.converged}
                className="flex-1 bg-white border-2 border-[#1a1a1a] text-black hover:bg-gray-100 py-2.5 px-3 rounded-none text-xs font-mono font-bold uppercase flex items-center justify-center gap-1 transition-all disabled:opacity-40 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                <span>Iterate Step</span>
              </button>
              <button
                onClick={autoRunKmeans}
                disabled={kmeansState?.converged}
                className="flex-1 bg-[#1a1a1a] hover:bg-gray-800 text-white border-2 border-[#1a1a1a] py-2.5 px-3 rounded-none text-xs font-mono font-bold uppercase flex items-center justify-center gap-1 transition-all disabled:opacity-40 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Auto Run</span>
              </button>
              <button
                onClick={initKmeans}
                className="bg-white border-2 border-gray-300 hover:border-[#1a1a1a] text-black p-2.5 rounded-none transition-all cursor-pointer"
                title="Re-Initialize Centroids"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </>
          )}

          {activeTab === 'tree' && (
            <button
              onClick={compileDecisionTree}
              className="w-full bg-[#1a1a1a] hover:bg-gray-800 text-white py-2.5 px-4 border-2 border-[#1a1a1a] rounded-none text-xs font-mono font-bold uppercase flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Sliders className="w-4 h-4" />
              <span>Compile Tree Branches</span>
            </button>
          )}
        </div>
      </div>

      {/* RIGHT SIDE INTERACTIVE SANDBOX PLAYGROUND VISUALIZATIONS */}
      <div className="xl:col-span-8 bg-white border-2 border-[#1a1a1a] p-5 rounded-none flex flex-col min-h-[500px] shadow-[4px_4px_0px_#1a1a1a]">
        {/* TAB CONTROLLERS */}
        <div id="sandbox-tabs" className="bg-[#f0f0f0] border-2 border-[#1a1a1a] p-1 rounded-none flex gap-1 mb-5 md:max-w-md">
          <button
            onClick={() => setActiveTab('regression')}
            className={`flex-1 text-center py-2 text-xs font-mono font-bold uppercase transition-all rounded-none cursor-pointer ${
              activeTab === 'regression' ? 'bg-[#1a1a1a] text-white' : 'text-gray-700 hover:text-black hover:bg-white'
            }`}
          >
            Ridge Regression
          </button>
          <button
            onClick={() => setActiveTab('kmeans')}
            className={`flex-1 text-center py-2 text-xs font-mono font-bold uppercase transition-all rounded-none cursor-pointer ${
              activeTab === 'kmeans' ? 'bg-[#1a1a1a] text-white' : 'text-gray-700 hover:text-black hover:bg-white'
            }`}
          >
            K-Means Clustering
          </button>
          <button
            onClick={() => setActiveTab('tree')}
            className={`flex-1 text-center py-2 text-xs font-mono font-bold uppercase transition-all rounded-none cursor-pointer ${
              activeTab === 'tree' ? 'bg-[#1a1a1a] text-white' : 'text-gray-700 hover:text-black hover:bg-white'
            }`}
          >
            Decision Tree
          </button>
        </div>

        {/* VIEW REGRESSION AREA */}
        {activeTab === 'regression' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 flex-1 select-none animate-fade-in">
            {/* REGRESSION COMPREHENSIVE DISPLAY */}
            <div className="bg-white border-2 border-[#1a1a1a] p-4 rounded-none flex flex-col justify-between shadow-[2px_2px_0px_#1a1a1a]">
              <div>
                <span className="text-[10px] font-mono text-gray-500 block uppercase font-bold">// VISUAL SCATTER & FIT</span>
                <span className="text-md font-black uppercase tracking-tight text-[#1a1a1a] mt-0.5 block">Slope Optimization Graph</span>
              </div>

              <div className="h-64 w-full mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={finalRegPlotData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="1 1" stroke="#ccc" />
                    <XAxis dataKey="year" fontSize={11} stroke="#1a1a1a" tickLine={true} className="font-mono" />
                    <YAxis fontSize={11} stroke="#1a1a1a" tickLine={true} className="font-mono" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a1a', border: '2px solid #1a1a1a', borderRadius: '0px', color: '#ffffff' }}
                      labelStyle={{ color: '#facc15', fontWeight: 'bold', fontFamily: 'monospace' }}
                      itemStyle={{ fontFamily: 'monospace', fontSize: 11 }}
                    />
                    <Legend iconType="square" wrapperStyle={{ fontSize: 11, fontFamily: 'monospace' }} />
                    <Line type="monotone" dataKey="regressionLine" name="Optimized Fit (y = wx+b)" stroke="#4f46e5" strokeWidth={3} dot={false} strokeDasharray={regressionIsTraining ? "3 3" : undefined} />
                    <Line type="linear" dataKey="actual" name="Original Market Metric" stroke="#e11d48" strokeWidth={0} dot={{ r: 6, fill: '#e11d48', strokeWidth: 2 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <p className="text-[11px] text-[#1a1a1a] font-mono leading-relaxed mt-4 bg-gray-50 p-2.5 rounded-none border border-gray-300">
                The <b className="text-[#e11d48]">Red Dots</b> reflect actual industry demand indices over years. The <b className="text-indigo-700">Blue Line</b> shows how our Gradient Descent solver adjusts slope of the mathematical formula in real-time.
              </p>
            </div>

            {/* LOSS HISTORY PLOT */}
            <div className="bg-white border-2 border-[#1a1a1a] p-4 rounded-none flex flex-col justify-between shadow-[2px_2px_0px_#1a1a1a]">
              <div>
                <span className="text-[10px] font-mono text-gray-500 block uppercase font-bold">// LOSS FUNCTION EVALUATION</span>
                <span className="text-md font-black uppercase tracking-tight text-[#1a1a1a] mt-0.5 block">Stochastic SGD Learning Curve</span>
              </div>

              <div id="loss-chart" className="h-64 w-full mt-4">
                {animatedLossHistory.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={animatedLossHistory.map((loss, idx) => ({ epoch: idx + 1, loss }))} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="1 1" stroke="#ccc" />
                      <XAxis dataKey="epoch" stroke="#1a1a1a" fontSize={10} tickLine={true} className="font-mono" />
                      <YAxis stroke="#1a1a1a" fontSize={10} tickLine={true} className="font-mono" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1a1a1a', border: '2px solid #1a1a1a', borderRadius: '0px', color: '#ffffff' }}
                        itemStyle={{ fontFamily: 'monospace', fontSize: 11 }}
                      />
                      <Line type="monotone" dataKey="loss" name="Ridge MSE + Penalty" stroke="#10b981" strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-2 border-2 border-dashed border-[#1a1a1a] rounded-none p-4">
                    <TrendingUp className="w-8 h-8 opacity-40 text-black" />
                    <span className="text-xs font-mono font-bold uppercase tracking-wider bg-[#facc15] text-[#1a1a1a] px-2 py-0.5 border border-[#1a1a1a]">No model trained yet</span>
                    <span className="text-[10px] text-gray-500 text-center font-mono max-w-xs block">Click &apos;Train SGD Model&apos; to view learning rate decrement loops.</span>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-[#1a1a1a] font-mono leading-relaxed mt-4 bg-gray-50 p-2.5 rounded-none border border-gray-300">
                On each training pass, parameters ($w$, $b$) are corrected to lower the total error (cost). The Curve documents how rapid gradient convergence settles on local minima.
              </p>
            </div>
          </div>
        )}

        {/* VIEW K-MEANS CLUSTERING */}
        {activeTab === 'kmeans' && kmeansState && (
          <div className="bg-white border-2 border-[#1a1a1a] p-5 rounded-none flex-1 flex flex-col justify-between animate-fade-in shadow-[2px_2px_0px_#1a1a1a]">
            <div>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <span className="text-[10px] font-mono text-gray-500 block uppercase font-bold">// CLUSTERING ENGINE</span>
                  <span className="text-md font-black uppercase tracking-tight text-[#1a1a1a] mt-0.5 block">N-Dimensional Skill Cluster Centroids</span>
                </div>
                <span className="text-xs font-mono font-bold bg-[#facc15] border-2 border-[#1a1a1a] text-black px-2.5 py-1 rounded-none shadow-[2px_2px_0px_#1a1a1a]">
                   WCSS Score: {kmeansState.wcss}
                </span>
              </div>
              <p className="text-xs text-gray-500 font-mono mt-1">
                Visualizing tech skill vectors mapping **Growth Velocity (y-axis)** against **Industry Demand (x-axis)**. Centroids represent cluster anchor averages.
              </p>
            </div>

            {/* KMEANS PLOT USING RECHARTS SCATTER */}
            <div className="h-96 w-full mt-6 bg-white border-2 border-[#1a1a1a] rounded-none p-2">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: -20 }}>
                  <CartesianGrid strokeDasharray="1 1" stroke="#ccc" />
                  <XAxis type="number" dataKey="demandIndex" name="Demand Index" domain={[1, 10.5]} stroke="#1a1a1a" fontSize={11} className="font-mono" label={{ value: 'Market Demand Index ➔', position: 'insideBottom', offset: -10, fill: '#1a1a1a', fontSize: 11, fontFamily: 'monospace' }} />
                  <YAxis type="number" dataKey="hiringGrowth" name="Velocity" domain={[0.5, 10.5]} stroke="#1a1a1a" fontSize={11} className="font-mono" label={{ value: 'Hiring Velocity Index ➔', angle: -90, position: 'insideLeft', offset: 0, fill: '#1a1a1a', fontSize: 11, fontFamily: 'monospace' }} />
                  
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }}
                    content={({ active, payload }) => {
                      if (!active || !payload || !payload.length) return null;
                      const info = payload[0].payload;
                      const isCentroid = info.isCentroid;
                      
                      return (
                        <div className="bg-[#1a1a1a] text-white p-3 rounded-none border-2 border-[#1a1a1a] text-xs leading-5">
                          {isCentroid ? (
                            <div>
                              <p className="font-bold text-[#facc15]">Centroid Node {info.id}</p>
                              <p className="font-mono text-[10px]">Anchor Point Coordination:</p>
                              <p>Demand Score: <b>{info.demandIndex}</b></p>
                              <p>Growth Score: <b>{info.hiringGrowth}</b></p>
                            </div>
                          ) : (
                            <div>
                              <p className="font-extrabold text-md text-[#eef2f6] uppercase">{info.name}</p>
                              <p className="text-gray-400 font-mono text-[10px]">Category: {info.category}</p>
                              <p>Market Demand Index: <b>{info.demandIndex}</b></p>
                              <p>Hiring Growth Rate: <b>{info.hiringGrowth}</b></p>
                              <p className="text-[10px] text-yellow-300 mt-1">Cluster assigned: #<b>{info.clusterId !== undefined ? info.clusterId : 'None'}</b></p>
                            </div>
                          )}
                        </div>
                      );
                    }}
                  />

                  {/* Skills nodes */}
                  <Scatter
                    name="Skills Nodes"
                    data={kmeansState.skillAssignments}
                    fill="#3b82f6"
                  >
                    {kmeansState.skillAssignments.map((entry, index) => (
                      <cell 
                        key={`cell-${index}`} 
                        fill={entry.color} 
                        stroke="#1a1a1a" 
                        strokeWidth={1.5}
                        r={7}
                        className="cursor-pointer hover:scale-125 transition-all"
                      />
                    ))}
                  </Scatter>

                  {/* Centroids nodes rendered larger as square/glowing stars */}
                  <Scatter 
                    name="Centroids" 
                    data={kmeansState.centroids.map(c => ({ ...c, isCentroid: true }))} 
                    fill="#111827"
                  >
                    {kmeansState.centroids.map((entry, index) => (
                      <cell 
                        key={`centroid-${index}`} 
                        fill={entry.color} 
                        stroke="#000" 
                        strokeWidth={3}
                        r={13} 
                        style={{ filter: 'drop-shadow(0px 0px 8px rgba(0,0,0,0.15))' }}
                        className="animate-pulse"
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>

            {/* INTERACTIVE COLOR INDEX MAP */}
            <div className="flex flex-wrap gap-4 mt-4 p-3 bg-white border-2 border-[#1a1a1a] rounded-none">
              <span className="text-[10px] font-mono text-gray-500 font-bold uppercase block w-full">// Legend mapping indicators</span>
              {kmeansState.centroids.map(centroid => (
                <div key={centroid.id} className="flex items-center gap-2 text-xs font-mono">
                  <span className="w-3.5 h-3.5 block border-2 border-[#1a1a1a]" style={{ backgroundColor: centroid.color }} />
                  <span className="font-bold text-[#1a1a1a]">Cluster {centroid.id}: {centroid.name}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="w-4 h-4 border-2 border-black block bg-white border-dashed animate-pulse text-center leading-3 font-bold text-[8px]">★</span>
                <span className="text-gray-500">Large Rings represent active cluster centers.</span>
              </div>
            </div>
          </div>
        )}

        {/* DECISION TREE TREE-VIEW ARCHITECTURE */}
        {activeTab === 'tree' && decisionTreeRoot && (
          <div className="bg-white border-2 border-[#1a1a1a] p-5 rounded-none flex-1 flex flex-col justify-between overflow-x-auto min-w-0 animate-fade-in select-none shadow-[2px_2px_0px_#1a1a1a]">
            <div className="mb-6">
              <span className="text-[10px] font-mono text-gray-500 block uppercase font-bold">// RECURSIVE TREE VISUALIZER</span>
              <span className="text-md font-black uppercase tracking-tight text-[#1a1a1a] mt-0.5 block">Decision Splits Flow</span>
              <p className="text-xs text-gray-500 font-mono mt-1">
                This dynamic tree is trained directly using student metrics database. Walk down branches from root node to classify outcome.
              </p>
            </div>

            {/* SCROLLABLE INTERACTIVE GRAPH CONTAINER */}
            <div className="flex items-center justify-center p-8 bg-gray-50 border-2 border-[#1a1a1a] rounded-none overflow-x-auto min-h-[420px] max-w-full">
              <div className="scale-[0.85] origin-top md:scale-100">
                {renderTreeNode(decisionTreeRoot)}
              </div>
            </div>

            <p className="text-[11px] text-[#1a1a1a] font-mono leading-relaxed mt-4 bg-gray-50 p-2.5 rounded-none border border-gray-300">
              The algorithm automatically finds features offering the <b>highest impurity drop (Information Gain)</b>. Nodes are color-coded based on outcome density distributions.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
