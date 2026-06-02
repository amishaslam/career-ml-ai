import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { INDUSTRY_DEMAND_DATA, SALARY_BY_DOMAIN } from '../data';
import { TrendingUp, DollarSign, Award, ArrowUpRight, ShieldCheck, Briefcase } from 'lucide-react';

export default function TrendDashboard() {
  const [activeDomain, setActiveDomain] = useState<string>('AI / ML Engineering');

  // Find info for targeted details panel
  const domainInfo = SALARY_BY_DOMAIN.find(d => d.domain === activeDomain) || SALARY_BY_DOMAIN[0];

  // Map salary data for bar chart
  const salaryChartData = SALARY_BY_DOMAIN.map(item => ({
    name: item.domain.split(' ')[0] + ' ' + (item.domain.split(' ')[1] || ''), // abbrev
    'Entry Level ($k)': item.entryLevel,
    'Mid Level ($k)': item.midLevel,
    'Senior Level ($k)': item.seniorLevel,
    growth: item.growthRate,
    fullName: item.domain
  }));

  return (
    <div className="space-y-6">
      {/* 1. TOP CARDS STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div id="stat-card-growth" className="bg-white p-5 border-2 border-[#1a1a1a] rounded-none shadow-[4px_4px_0px_#1a1a1a] transition-all flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold text-[#1a1a1a] uppercase bg-[#facc15] px-1.5 py-0.5 border border-[#1a1a1a] inline-block">Fastest Market Growth</span>
            <span className="text-xl font-extrabold uppercase tracking-tight block text-[#1a1a1a]">AI & ML Engineering</span>
            <div className="flex items-center gap-1.5 text-green-700 text-xs font-mono font-bold">
              <TrendingUp className="w-4 h-4" />
              <span>+14.8% Year-over-Year</span>
            </div>
          </div>
          <div className="w-12 h-12 bg-[#1a1a1a] text-white flex items-center justify-center rounded-none border-2 border-[#1a1a1a]">
            <ArrowUpRight className="w-6 h-6" />
          </div>
        </div>

        <div id="stat-card-salary" className="bg-white p-5 border-2 border-[#1a1a1a] rounded-none shadow-[4px_4px_0px_#1a1a1a] transition-all flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold text-white uppercase bg-[#1a1a1a] px-1.5 py-0.5 border border-[#1a1a1a] inline-block">Average Mid-Level Salary</span>
            <span className="text-xl font-extrabold uppercase tracking-tight block text-[#1a1a1a]">$143,500 / yr</span>
            <div className="flex items-center gap-1.5 text-blue-700 text-xs font-mono font-bold">
              <DollarSign className="w-4 h-4" />
              <span>Across all domains sampled</span>
            </div>
          </div>
          <div className="w-12 h-12 bg-blue-600 text-white flex items-center justify-center rounded-none border-2 border-[#1a1a1a]">
            <Briefcase className="w-6 h-6" />
          </div>
        </div>

        <div id="stat-card-resilience" className="bg-white p-5 border-2 border-[#1a1a1a] rounded-none shadow-[4px_4px_0px_#1a1a1a] transition-all flex items-center justify-between">
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold text-[#1a1a1a] uppercase bg-[#e0f2fe] px-1.5 py-0.5 border border-[#12538b] inline-block">Market Resilience Tier</span>
            <span className="text-xl font-extrabold uppercase tracking-tight block text-[#1a1a1a]">Cloud & Cybersec</span>
            <div className="flex items-center gap-1.5 text-sky-700 text-xs font-mono font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>High base hiring request stability</span>
            </div>
          </div>
          <div className="w-12 h-12 bg-sky-500 text-white flex items-center justify-center rounded-none border-2 border-[#1a1a1a]">
            <Award className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 2. MAIN CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* CHART 1: DEMAND VELOCITY HISTORICAL INDEX */}
        <div id="trend-line-container" className="lg:col-span-8 bg-white p-6 border-2 border-[#1a1a1a] rounded-none shadow-[6px_6px_0px_#1a1a1a] flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block leading-none mb-1">// REAL-TIME SURVEY METRIC</span>
            <h3 className="text-lg font-black uppercase tracking-tight text-[#1a1a1a]">Tech Industry Job Demand Dynamics</h3>
            <p className="text-xs text-gray-500 font-mono">Relative recruitment volume index based on active developer hirings (2020-2026)</p>
          </div>
          
          <div className="h-80 w-full mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={INDUSTRY_DEMAND_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="1 1" stroke="#ccc" />
                <XAxis dataKey="year" stroke="#1a1a1a" fontSize={11} tickLine={true} className="font-mono" />
                <YAxis stroke="#1a1a1a" fontSize={11} tickLine={true} domain={[50, 120]} className="font-mono" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '2px solid #1a1a1a', borderRadius: '0px', color: '#ffffff' }}
                  labelStyle={{ fontWeight: 'bold', color: '#facc15', fontFamily: 'monospace' }}
                  itemStyle={{ fontFamily: 'monospace', fontSize: 11 }}
                />
                <Legend iconType="square" wrapperStyle={{ fontSize: 11, paddingTop: 10, fontFamily: 'monospace' }} />
                <Line type="monotone" dataKey="aiML" name="AI / ML" stroke="#8b5cf6" strokeWidth={3} activeDot={{ r: 8, strokeWidth: 2 }} dot={{ strokeWidth: 3 }} />
                <Line type="monotone" dataKey="webFullstack" name="Web & Platform" stroke="#2563eb" strokeWidth={2.5} dot={{ strokeWidth: 2 }} />
                <Line type="monotone" dataKey="cloudDevops" name="Cloud & DevOps" stroke="#059669" strokeWidth={2} dot={{ strokeWidth: 2 }} />
                <Line type="monotone" dataKey="cybersec" name="Cybersecurity" stroke="#d97706" strokeWidth={2} dot={{ strokeWidth: 2 }} />
                <Line type="monotone" dataKey="dataScience" name="Data Science" stroke="#db2777" strokeWidth={1.5} dot={{ strokeWidth: 1.5 }} />
                <Line type="monotone" dataKey="mobileDev" name="Mobile Apps" stroke="#4b5563" strokeWidth={1.5} strokeDasharray="3 3" dot={{ strokeWidth: 1.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* DOMAIN METRICS INTERACTIVE SIDE PANEL */}
        <div id="sector-profiles-container" className="lg:col-span-4 bg-white p-6 border-2 border-[#1a1a1a] rounded-none shadow-[6px_6px_0px_#1a1a1a] flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block leading-none mb-1">// DRILL-DOWN SELECTOR</span>
            <h3 className="text-lg font-black uppercase tracking-tight text-[#1a1a1a]">Market Domain Profiles</h3>
            <p className="text-xs text-gray-500 font-mono">Click a tech specialization below to analyze demand metrics and skills profiles.</p>
          </div>

          <div className="space-y-1.5 my-4 overflow-y-auto max-h-48 pr-1">
            {SALARY_BY_DOMAIN.map(item => (
              <button
                key={item.domain}
                onClick={() => setActiveDomain(item.domain)}
                className={`w-full text-left px-3.5 py-2.5 rounded-none border-2 text-xs font-mono font-bold flex items-center justify-between transition-all cursor-pointer ${
                  activeDomain === item.domain
                    ? 'bg-[#1a1a1a] border-[#1a1a1a] text-white shadow-none'
                    : 'bg-[#fdfdfd] border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-[#1a1a1a]'
                }`}
              >
                <span className="uppercase">{item.domain}</span>
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 border ${
                  activeDomain === item.domain ? 'bg-white text-black border-white' : 'bg-gray-100 text-gray-600 border-gray-300'
                }`}>
                  +{item.growthRate}%
                </span>
              </button>
            ))}
          </div>

          <div className="bg-white border-2 border-[#1a1a1a] rounded-none p-4 space-y-3.5">
            <div className="flex justify-between items-center pb-2 border-b-2 border-dashed border-[#1a1a1a]">
              <span className="text-xs font-mono text-gray-500 uppercase tracking-widest">Compounded Growth</span>
              <span className="text-sm font-black font-mono text-indigo-700">+{domainInfo.growthRate}% CAGR</span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block">Core Candidate Tech Stack</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {domainInfo.topSkills.map(skill => (
                  <span key={skill} className="text-xs bg-white text-black font-mono font-bold px-2 py-0.5 border border-[#1a1a1a] rounded-none">
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t-2 border-dashed border-[#1a1a1a] text-center">
              <div>
                <span className="text-[9px] uppercase font-mono text-gray-500 block leading-tight">Entry</span>
                <span className="text-xs font-mono font-extrabold text-[#1a1a1a]">${domainInfo.entryLevel}k</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-mono text-gray-500 block leading-tight">Mid</span>
                <span className="text-xs font-mono font-extrabold text-[#1a1a1a]">${domainInfo.midLevel}k</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-mono text-gray-500 block leading-tight">Senior</span>
                <span className="text-xs font-mono font-extrabold text-[#1a1a1a]">${domainInfo.seniorLevel}k</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. SALARY MULTI-BAR CHART */}
      <div id="salary-chart-container" className="bg-white p-6 border-2 border-[#1a1a1a] rounded-none shadow-[6px_6px_0px_#1a1a1a]">
        <div>
          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block leading-none mb-1">// COMPENSATION BENCHMARKS ($K USD)</span>
          <h3 className="text-lg font-black uppercase tracking-tight text-[#1a1a1a]">Standard Compensations by Market Sector</h3>
          <p className="text-xs text-gray-500 font-mono">National industry base salary levels from entry up to senior lead developers ($k/year USD)</p>
        </div>

        <div className="h-80 w-full mt-6">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={salaryChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="1 1" stroke="#ccc" />
              <XAxis dataKey="name" stroke="#1a1a1a" fontSize={11} tickLine={true} className="font-mono" />
              <YAxis stroke="#1a1a1a" fontSize={11} tickLine={true} unit="k" className="font-mono" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1a1a1a', border: '2px solid #1a1a1a', borderRadius: '0px', color: '#ffffff' }}
                itemStyle={{ fontFamily: 'monospace', fontSize: 11 }}
                formatter={(value) => [`$${value}k`, '']}
              />
              <Legend iconType="square" wrapperStyle={{ fontSize: 11, paddingTop: 10, fontFamily: 'monospace' }} />
              <Bar dataKey="Entry Level ($k)" fill="#93c5fd" stroke="#1a1a1a" strokeWidth={1} radius={[0, 0, 0, 0]} />
              <Bar dataKey="Mid Level ($k)" fill="#3b82f6" stroke="#1a1a1a" strokeWidth={1} radius={[0, 0, 0, 0]} />
              <Bar dataKey="Senior Level ($k)" fill="#1d4ed8" stroke="#1a1a1a" strokeWidth={1} radius={[0, 0, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
