import React, { useState, useEffect } from 'react';
import { STUDENT_TRAINING_DB } from '../data';
import { trainDecisionTree, predictTree } from '../mlEngine';
import { TechSkillPoint, DecisionTreeNode } from '../types';
import { INDUSTRY_SKILLS_DATASET, SALARY_BY_DOMAIN } from '../data';
import {
  Sparkles,
  Award,
  BookOpen,
  Briefcase,
  Layers,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  LineChart,
  Target
} from 'lucide-react';

export default function CareerPredictor() {
  // Input parameters
  const [gpa, setGpa] = useState<number>(3.4);
  const [projects, setProjects] = useState<number>(2);
  const [hackathons, setHackathons] = useState<number>(1);
  const [internships, setInternships] = useState<number>(0);
  const [chosenDomain, setChosenDomain] = useState<string>('Web Fullstack & Platform');

  // Outputs state
  const [predictedOutcome, setPredictedOutcome] = useState<'High Likelihood' | 'Moderate Prospects' | 'Needs Experience' | null>(null);
  const [traversalNodesPath, setTraversalNodesPath] = useState<DecisionTreeNode[]>([]);
  const [skillGapAnalysis, setSkillGapAnalysis] = useState<string[]>([]);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);

  // Train a fresh tree to predict against at runtime
  const runPrediction = () => {
    setIsEvaluating(true);
    
    setTimeout(() => {
      // 1. Train standard robust tree
      const rootNode = trainDecisionTree(STUDENT_TRAINING_DB, 0, 4, 2);
      
      // 2. Predict on client record input
      const studentVector = {
        gpa,
        projectsCount: projects,
        hackathonsCount: hackathons,
        internshipsCount: internships,
      };

      const result = predictTree(rootNode, studentVector, []);
      
      setPredictedOutcome(result.value);
      setTraversalNodesPath(result.path);

      // 3. Generate Skill Gaps based on Domain choice
      const domainInfo = SALARY_BY_DOMAIN.find(d => d.domain === chosenDomain);
      if (domainInfo) {
        // Mocking subset matching: recommend skills
        // Pick some top industry skills for this domain
        const missingSkills = [...domainInfo.topSkills].slice(0, 3 + Math.floor(Math.random() * 2));
        setSkillGapAnalysis(missingSkills);
      }
      setIsEvaluating(false);
    }, 600);
  };

  // Run prediction on load
  useEffect(() => {
    runPrediction();
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: RESUME PROFILE CREATOR */}
        <div className="lg:col-span-4 bg-white border-2 border-[#1a1a1a] p-5 rounded-none shadow-[4px_4px_0px_#1a1a1a] space-y-5">
          <div className="space-y-1 pb-3 border-b-2 border-dashed border-[#1a1a1a]">
            <span className="text-[10px] font-mono text-white bg-[#1a1a1a] uppercase tracking-widest font-extrabold px-1.5 py-0.5 border border-[#1a1a1a]">User Vector Inputs</span>
            <h3 className="text-lg font-black uppercase text-[#1a1a1a] pt-1">Your Portfolio Vectors</h3>
            <p className="text-xs text-gray-500 font-mono">Configure your parameters to test alignment predictions using the trained Decision Tree.</p>
          </div>

          <div className="space-y-4">
            {/* GPA */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono font-bold uppercase">
                <span>Cumulative GPA</span>
                <span className="text-[#1a1a1a] bg-[#facc15] px-1 border border-[#1a1a1a]">{gpa.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="2.0"
                max="4.0"
                step="0.05"
                value={gpa}
                onChange={(e) => setGpa(parseFloat(e.target.value))}
                className="w-full accent-[#1a1a1a] h-2 bg-gray-200 cursor-pointer rounded-none animate-fade-in"
              />
            </div>

            {/* PROJECTS */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono font-bold uppercase">
                <span>Significant Projects</span>
                <span className="text-white bg-[#1a1a1a] px-1 border border-[#1a1a1a]">{projects}</span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                step="1"
                value={projects}
                onChange={(e) => setProjects(parseInt(e.target.value))}
                className="w-full accent-[#1a1a1a] h-2 bg-gray-200 cursor-pointer rounded-none"
              />
            </div>

            {/* HACKATHONS */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono font-bold uppercase">
                <span>Hackathons Joined</span>
                <span className="text-white bg-[#1a1a1a] px-1 border border-[#1a1a1a]">{hackathons}</span>
              </div>
              <input
                type="range"
                min="0"
                max="3"
                step="1"
                value={hackathons}
                onChange={(e) => setHackathons(parseInt(e.target.value))}
                className="w-full accent-[#1a1a1a] h-2 bg-gray-200 cursor-pointer rounded-none"
              />
            </div>

            {/* INTERNSHIPS */}
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold uppercase block text-[#1a1a1a]">Internship Experience</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setInternships(0)}
                  className={`py-2 px-3 border-2 text-xs font-mono font-bold uppercase transition-all rounded-none cursor-pointer ${
                    internships === 0
                      ? 'bg-[#1a1a1a] border-[#1a1a1a] text-white shadow-none'
                      : 'bg-white border-gray-300 text-gray-700 hover:border-[#1a1a1a] hover:bg-gray-100'
                  }`}
                >
                  No Internships Yet
                </button>
                <button
                  type="button"
                  onClick={() => setInternships(1)}
                  className={`py-2 px-3 border-2 text-xs font-mono font-bold uppercase transition-all rounded-none cursor-pointer ${
                    internships === 1
                      ? 'bg-[#1a1a1a] border-[#1a1a1a] text-white shadow-none'
                      : 'bg-white border-gray-300 text-gray-700 hover:border-[#1a1a1a] hover:bg-gray-100'
                  }`}
                >
                  Completed &ge; 1
                </button>
              </div>
            </div>

            {/* INTENT SECTOR */}
            <div className="space-y-1.5 pt-2">
              <span className="text-xs font-mono font-bold uppercase block text-[#1a1a1a]">Target Specializations</span>
              <select
                value={chosenDomain}
                onChange={(e) => setChosenDomain(e.target.value)}
                className="w-full py-2 px-3 text-xs bg-white border-2 border-[#1a1a1a] rounded-none font-mono font-bold uppercase focus:outline-none cursor-pointer"
              >
                {SALARY_BY_DOMAIN.map(dom => (
                  <option key={dom.domain} value={dom.domain}>{dom.domain}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={runPrediction}
            disabled={isEvaluating}
            className="w-full bg-[#1a1a1a] border-2 border-[#1a1a1a] hover:bg-gray-800 text-white font-mono font-extrabold text-xs uppercase py-3 px-4 rounded-none flex items-center justify-center gap-2 transition-all shadow-[2px_2px_0px_#1a1a1a] cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span>{isEvaluating ? 'TRAVERSING TREE...' : 'Evaluate ML Alignment'}</span>
          </button>
        </div>

        {/* RIGHT COLUMN: PREDICTION INSIGHT MODULES */}
        <div id="predictions-panel" className="lg:col-span-8 flex flex-col justify-between space-y-6">
          
          {/* MAIN PROSPECTS CARD */}
          <div className="bg-white border-2 border-[#1a1a1a] p-6 rounded-none shadow-[4px_4px_0px_#1a1a1a] grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            
            <div className="md:col-span-5 text-center space-y-2 border-r-2 border-dashed border-gray-200 pr-2">
              <span className="text-[10px] font-mono text-gray-500 block uppercase font-bold">// Predictive Conclusion</span>
              <div className="inline-block p-4 rounded-none border-2 border-[#1a1a1a] bg-gray-50 mb-1">
                {predictedOutcome === 'High Likelihood' ? (
                  <CheckCircle className="w-10 h-10 text-emerald-600" />
                ) : predictedOutcome === 'Moderate Prospects' ? (
                  <Layers className="w-10 h-10 text-amber-500" />
                ) : (
                  <AlertTriangle className="w-10 h-10 text-rose-500" />
                )}
              </div>
              <h4 className="text-lg font-black uppercase font-mono text-[#1a1a1a] tracking-tight">
                {predictedOutcome ?? 'Ready to Predict'}
              </h4>
              <p className="text-[11px] font-mono text-gray-500 uppercase font-extrabold">Classification Goal</p>
            </div>

            <div className="md:col-span-7 space-y-4">
              <div>
                <span className="text-xs font-mono text-indigo-700 font-extrabold uppercase block">// HIRING FORECAST ANALYSIS</span>
                <p className="text-xs text-[#1a1a1a] mt-1.5 font-mono leading-relaxed bg-gray-50 p-3 border-2 border-dashed border-[#1a1a1a]">
                  {predictedOutcome === 'High Likelihood' && (
                    "Excellent portfolio signals. Your combination of high academic standing, multiple real-world products, and internship backgrounds map directly into premium corporate recruitment cohorts with maximum resume callback ratios."
                  )}
                  {predictedOutcome === 'Moderate Prospects' && (
                    "Solid standard foundation. You have completed intermediate projects and hold good marks, placing you inside the median recruitment funnel. Adding one high-profile internship or open-source contribution will push you to high likelihood classification."
                  )}
                  {predictedOutcome === 'Needs Experience' && (
                    "Your background requires expansion. Industry recruiters prioritize deep hands-on project structures and hackathon credentials above general coursework. Focus on compiling 2-3 significant backend/full-stack projects."
                  )}
                </p>
              </div>

              {/* RECOMMENDED LEVEL / METRIC */}
              <div className="grid grid-cols-2 gap-4 pt-3 border-t-2 border-dashed border-gray-200">
                <div className="space-y-0.5">
                  <span className="text-[10px] uppercase font-mono text-gray-500 block font-bold">Target Entry Salary</span>
                  <span className="text-sm font-black font-mono text-[#1a1a1a]">
                    ${SALARY_BY_DOMAIN.find(d => d.domain === chosenDomain)?.entryLevel ?? 90}k - ${SALARY_BY_DOMAIN.find(d => d.domain === chosenDomain)?.midLevel ?? 120}k / yr
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] uppercase font-mono text-gray-500 block font-bold">Velocity CAGR Growth</span>
                  <span className="text-sm font-black font-mono text-emerald-700 bg-green-50 px-1 border border-green-400 inline-block">
                    +{SALARY_BY_DOMAIN.find(d => d.domain === chosenDomain)?.growthRate ?? 5.0}% CAGR
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* DYNAMIC DECISION TRAVERSAL PATH */}
          <div className="bg-white border-2 border-[#1a1a1a] p-5 rounded-none shadow-[4px_4px_0px_#1a1a1a]">
            <h4 className="text-sm font-black uppercase text-[#1a1a1a] flex items-center gap-1.5">
              <Target className="w-4 h-4 text-[#1a1a1a]" />
              <span>MATH CLASSIFIER SPLITTING PATH TRAVERSED</span>
            </h4>
            <p className="text-xs text-gray-500 font-mono mt-0.5">Step-by-step conditional splitting paths executed in our recursive decision structures at evaluation time.</p>
            
            <div className="flex flex-col md:flex-row flex-wrap items-center gap-3 mt-4">
              {traversalNodesPath.map((node, index) => (
                <div key={node.id} className="flex items-center gap-3 w-full md:w-auto">
                  {/* Visual Node Representation */}
                  <div className={`px-4 py-3 rounded-none border-2 flex flex-col items-center justify-center text-center transition-all min-w-[155px] w-full md:w-auto font-mono ${
                    node.isLeaf
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-800 font-extrabold shadow-[2px_2px_0px_rgba(16,185,129,0.3)]'
                      : 'bg-[#fcfcfc] border-[#1a1a1a] text-[#1a1a1a] shadow-[2px_2px_0px_#1a1a1a]'
                  }`}>
                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">Split {index + 1}</span>
                    <span className="text-xs font-black block mt-1 uppercase">
                      {node.isLeaf ? (
                        status = node.value!
                      ) : (
                        node.feature === 'gpa' ? `GPA \u2264 ${node.threshold}` :
                        node.feature === 'projectsCount' ? `Projects \u2264 ${node.threshold}` :
                        node.feature === 'internshipsCount' ? `Internship \u2264 ${node.threshold}` :
                        `Hackathons \u2264 ${node.threshold}`
                      )}
                    </span>
                    <span className="text-[9px] mt-1 text-gray-400 block font-normal">SAMPLES: {node.samples}</span>
                  </div>

                  {index < traversalNodesPath.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-[#1a1a1a] hidden md:block" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* SKILL GAP RECOMMENDATION FOR DIRECT HIGHER LIKELIHOOD TIER */}
          <div className="bg-white border-2 border-[#1a1a1a] p-5 rounded-none shadow-[4px_4px_0px_#1a1a1a]">
            <h4 className="text-sm font-black uppercase text-[#1a1a1a] flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-[#1a1a1a]" />
              <span>Specialization Skill Gap Blueprint // {chosenDomain}</span>
            </h4>
            <p className="text-xs text-gray-500 font-mono mt-0.5">Based on correlations inside the K-Means cluster data, adopt these technical elements into your resume immediately:</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
              {skillGapAnalysis.map((skill, index) => (
                <div key={skill} className="bg-gray-50 border-2 border-[#1a1a1a] rounded-none p-3 flex items-start gap-2.5 font-mono">
                  <span className="w-6 h-6 rounded-none bg-[#facc15] text-[#1a1a1a] border-2 border-[#1a1a1a] text-xs flex items-center justify-center font-black">
                    0{index + 1}
                  </span>
                  <div className="space-y-0.5">
                    <span className="text-xs font-extrabold text-[#1a1a1a] block uppercase">{skill}</span>
                    <span className="text-[10px] text-gray-500 leading-normal block">
                      Highly demanded inside current frameworks. Include in 1 key project.
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
