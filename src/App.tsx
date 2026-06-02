import React, { useState } from 'react';
import TrendDashboard from './components/TrendDashboard';
import MLSandbox from './components/MLSandbox';
import CareerPredictor from './components/CareerPredictor';
import { LineChart, Cpu, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'trends' | 'sandbox' | 'predictor'>('trends');

  return (
    <div className="min-h-screen bg-[#fdfdfd] text-[#1a1a1a] font-sans flex flex-col justify-between md:border-8 md:border-[#1a1a1a] overflow-x-hidden selection:bg-[#1a1a1a] selection:text-white">
      
      {/* 1. TOP NAV / HEADER */}
      <header className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 border-b-2 border-[#1a1a1a] bg-white gap-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-[#1a1a1a] flex items-center justify-center text-white font-mono font-bold text-xl select-none">
            Σ
          </div>
          <div>
            <h1 className="text-xl font-black uppercase tracking-tighter leading-none">CareerML_AI</h1>
            <p className="text-[10px] font-mono text-gray-500 uppercase tracking-widest mt-1">Classical ML Predictive Suite</p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-6 text-right justify-end">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-mono uppercase opacity-50 block leading-tight">Candidate Profile</span>
            <span className="font-bold text-xs uppercase text-[#1a1a1a]">CS UNDERGRAD [PORTFOLIO MODEL]</span>
          </div>
          <div className="hidden sm:block h-8 w-[1px] bg-gray-300"></div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-mono uppercase opacity-50 block leading-tight">Engine Performance</span>
            <span className="font-bold text-xs text-green-700 font-mono">100% CLIENT-SIDE COMPILE</span>
          </div>
        </div>
      </header>

      {/* 2. NAVIGATION BAR SECTION */}
      <nav className="bg-white border-b-2 border-[#1a1a1a] overflow-x-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2">
            {[
              { id: 'trends', label: 'Job Market Index', icon: LineChart },
              { id: 'sandbox', label: 'Classical ML Sandbox', icon: Cpu },
              { id: 'predictor', label: 'Resume Alignment Predictor', icon: Sparkles },
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-3 px-4 text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 border-r border-[#1a1a1a] transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#1a1a1a] text-white border-b-2 border-b-[#1a1a1a]'
                      : 'bg-[#f8f8f8] text-[#1a1a1a] hover:bg-gray-100 border-b border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* 3. CORE DISPLAY BOARD */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Render Active View State with brief description */}
        <div className="mb-6 space-y-1 bg-[#1a1a1a] text-white p-4 border-2 border-[#1a1a1a] rounded-sm select-none">
          {activeTab === 'trends' && (
            <>
              <h2 className="text-sm font-mono uppercase tracking-widest text-[#facc15] font-bold">// Active Industry Recruiting Dashboard</h2>
              <p className="text-xs text-gray-300 font-mono">Compare technology sectors, hiring speeds, entry salaries, and compounding annual development growth indexes.</p>
            </>
          )}
          {activeTab === 'sandbox' && (
            <>
              <h2 className="text-sm font-mono uppercase tracking-widest text-[#facc15] font-bold">// Mathematics Sandbox & Visual Gradient Trainer</h2>
              <p className="text-xs text-gray-300 font-mono">Train Ridge Linear Regression solvers dynamically, step K-Means clusters, or build tree impurity tests on-demand.</p>
            </>
          )}
          {activeTab === 'predictor' && (
            <>
              <h2 className="text-sm font-mono uppercase tracking-widest text-[#facc15] font-bold">// Student Profile Recruiter Likelihood Classifier</h2>
              <p className="text-xs text-gray-300 font-mono">Simulate continuous GPA, project milestones, and internship markers to traverse our trained model branches.</p>
            </>
          )}
        </div>

        {/* View Component Wrapper */}
        <div className="relative animate-fade-in">
          {activeTab === 'trends' && <TrendDashboard />}
          {activeTab === 'sandbox' && <MLSandbox />}
          {activeTab === 'predictor' && <CareerPredictor />}
        </div>
        
      </main>

      {/* 4. FOOTER CREDITS */}
      <footer className="bg-[#1a1a1a] text-white border-t-2 border-[#1a1a1a] mt-12 py-6 px-6 font-mono text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1.5 text-center md:text-left">
            <span className="font-extrabold text-[#facc15] uppercase tracking-wider block">Σ CareerML Dashboard Suite</span>
            <span className="block text-gray-400 text-[10px]">
              Developed fully using classical algorithms in pure strict TypeScript (Ridge Regression SGD, K-Means Lloyds Euclidean, Gini Splits Decision Trees).
            </span>
          </div>

          <div className="flex flex-col items-center md:items-end gap-1.5 text-[10px]">
            <span className="bg-white text-black px-2 py-0.5 font-bold uppercase tracking-wider font-mono">
              DESIGNED FOR CS WHITEBOARD INTERVIEWS
            </span>
            <span className="text-gray-500">SYSTEM_OK: 200 | ML_CORE: RUNNING</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
