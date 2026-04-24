import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { Activity, Zap, Cpu, HardDrive, Terminal } from 'lucide-react';

const MOCK_TIME_DATA = Array.from({ length: 20 }, (_, i) => ({
  time: `${i}:00`,
  tokens: Math.floor(Math.random() * 500) + 200,
  latency: Math.floor(Math.random() * 50) + 30,
}));

const MOCK_LLM_DISTRIBUTION = [
  { name: 'Gemini 3 Flash', value: 65, color: '#3E63DD' },
  { name: 'Gemini 3.1 Pro', value: 25, color: '#8E9299' },
  { name: 'Imaging Core', value: 10, color: '#F27D26' },
];

export default function MonitoringView() {
  return (
    <div className="w-full h-full p-8 overflow-y-auto no-scrollbar space-y-8 bg-brand-bg flow-background">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-4xl font-black uppercase tracking-tighter italic text-white/10 absolute -top-4 -left-2 pointer-events-none">Telemetery_v42</h2>
          <h1 className="text-2xl font-black uppercase tracking-tight relative z-10">System Monitoring</h1>
        </div>
        <div className="flex gap-4">
          <div className="px-4 py-2 bg-white/5 border border-brand-border rounded-xl">
            <span className="text-[9px] uppercase font-bold text-white/30 block mb-1">Process Load</span>
            <span className="font-mono text-sm text-brand-accent">LOW_IMPACT</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Real-time Stats */}
        <div className="col-span-2 bg-brand-surface border border-brand-border rounded-2xl p-6 shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Activity size={120} />
          </div>
          <div className="flex items-center gap-2 mb-6">
            <Zap size={16} className="text-brand-accent" />
            <span className="section-label mb-0">Operational Throughput</span>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_TIME_DATA}>
                <defs>
                  <linearGradient id="colorTokens" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3E63DD" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3E63DD" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis 
                  dataKey="time" 
                  hide 
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                  itemStyle={{ color: '#3E63DD', fontSize: '10px', textTransform: 'uppercase', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="tokens" 
                  stroke="#3E63DD" 
                  fillOpacity={1} 
                  fill="url(#colorTokens)" 
                  strokeWidth={3}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Model Distribution */}
        <div className="col-span-1 bg-brand-surface border border-brand-border rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center gap-2 mb-6">
            <Cpu size={16} className="text-brand-accent" />
            <span className="section-label mb-0">Inference Mix</span>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_LLM_DISTRIBUTION} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" hide />
                <Tooltip 
                   cursor={{ fill: 'transparent' }}
                   contentStyle={{ backgroundColor: '#111', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                  {MOCK_LLM_DISTRIBUTION.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-4">
            {MOCK_LLM_DISTRIBUTION.map(llm => (
              <div key={llm.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: llm.color }} />
                  <span className="text-[10px] font-bold uppercase text-white/40">{llm.name}</span>
                </div>
                <span className="font-mono text-xs">{llm.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {[
          { icon: <HardDrive size={16} />, label: 'Storage Sync', status: 'SYNCHRONIZED', val: '1.2MB' },
          { icon: <Activity size={16} />, label: 'Nexus Heartbeat', status: 'NOMINAL', val: '0.42Hz' },
          { icon: <Cpu size={16} />, label: 'Cortex Load', status: 'IDLE', val: '4%' },
          { icon: <Terminal size={16} />, label: 'Terminal Ports', status: 'LISTENING', val: '8080' },
        ].map((stat, i) => (
          <div key={i} className="p-5 bg-white/3 border border-brand-border rounded-2xl hover:bg-white/5 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="text-brand-accent">{stat.icon}</div>
              <span className="section-label mb-0">{stat.label}</span>
            </div>
            <div className="flex items-end justify-between">
              <span className="font-mono text-xl font-bold">{stat.val}</span>
              <span className="text-[9px] font-black tracking-widest text-green-500 uppercase">{stat.status}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Live System Log */}
      <div className="bg-black/40 border border-brand-border rounded-2xl p-6 font-mono text-[11px] leading-relaxed">
        <div className="flex items-center gap-2 mb-4">
          <Terminal size={14} className="text-white/20" />
          <span className="text-white/20 uppercase tracking-widest font-bold">KERNEL_LOG::STREAM</span>
        </div>
        <div className="space-y-1 text-white/40">
          <p><span className="text-brand-accent">[SYSTEM]</span> Nexus Core v1.0.4 initialized at {new Date().toISOString()}</p>
          <p><span className="text-brand-accent">[INFRA]</span> Established secure tunnel to GitHub repository /nexus-vault</p>
          <p><span className="text-green-500">[AUTH]</span> Handshake verified for Gemini Intelligence Core</p>
          <p><span className="text-white/20">[IDLE]</span> Awaiting architect instructions in Canvas_04</p>
          <p className="animate-pulse shadow-sm">_</p>
        </div>
      </div>
    </div>
  );
}
