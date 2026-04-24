import React, { useCallback, useState } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  BackgroundVariant,
  Panel
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useApp } from '../context/AppContext';
import { Plus, Play, Download, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AgentCanvas() {
  const { agents, skills } = useApp();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge({ ...params, animated: true }, eds)),
    [setEdges],
  );

  const addAgentNode = (agentId: string) => {
    const agent = agents.find(a => a.id === agentId);
    if (!agent) return;

    const newNode = {
      id: `agent-${Date.now()}`,
      type: 'default',
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: { label: `Agent: ${agent.name}` },
      className: 'react-flow__node'
    };
    setNodes(nds => [...nds, newNode]);
    toast.success(`Injected ${agent.name} into canvas`);
  };

  const addSkillNode = (skillId: string) => {
    const skill = skills.find(s => s.id === skillId);
    if (!skill) return;

    const newNode = {
      id: `skill-${Date.now()}`,
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: { label: `Skill: ${skill.name}` },
      className: 'react-flow__node border-yellow-500/30'
    };
    setNodes(nds => [...nds, newNode]);
    toast.success(`Attached ${skill.name} to logic layer`);
  };

  return (
    <div className="w-full h-full relative group">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        colorMode="dark"
        fitView
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="rgba(255,255,255,0.05)" />
        <Controls className="bg-brand-surface border-brand-border" />
        <MiniMap 
          className="bg-brand-surface border-brand-border"
          maskColor="rgba(0,0,0,0.5)"
          nodeColor="rgba(62,99,221,0.2)"
        />

        <Panel position="top-right" className="flex flex-col gap-2">
          <div className="bg-brand-surface/90 backdrop-blur-md border border-brand-border rounded-xl p-4 shadow-2xl flex flex-col gap-3 min-w-[180px]">
            <span className="section-label mb-0">Architect Controls</span>
            <div className="grid grid-cols-1 gap-2">
              <button 
                onClick={() => toast.info('Compilation triggered...')}
                className="btn-primary py-2 rounded-lg flex items-center justify-center gap-2"
              >
                <Play size={12} />
                Run Flow
              </button>
              <button 
                onClick={() => toast.success('Exported visual configuration')}
                className="btn-secondary py-2 rounded-lg flex items-center justify-center gap-2"
              >
                <Download size={12} />
                Snapshot
              </button>
            </div>
          </div>

          <div className="bg-brand-surface/90 backdrop-blur-md border border-brand-border rounded-xl p-4 shadow-2xl flex flex-col gap-3 max-h-[300px] overflow-y-auto w-[240px]">
            <span className="section-label mb-0">Library Injectors</span>
            <div className="space-y-4">
              <div className="space-y-2">
                <span className="text-[9px] uppercase font-bold text-white/20">Agents</span>
                <div className="space-y-1">
                  {agents.map(a => (
                    <button 
                      key={a.id}
                      onClick={() => addAgentNode(a.id)}
                      className="w-full text-left p-2 rounded-lg hover:bg-brand-accent/10 border border-transparent hover:border-brand-accent/20 transition-all text-[11px] font-black uppercase flex items-center gap-2"
                    >
                      <Plus size={10} className="text-brand-accent" />
                      {a.name}
                    </button>
                  ))}
                  {agents.length === 0 && <span className="text-[9px] text-white/10 block italic">Empty Repository</span>}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[9px] uppercase font-bold text-white/20">Skills</span>
                <div className="space-y-1">
                  {skills.map(s => (
                    <button 
                      key={s.id}
                      onClick={() => addSkillNode(s.id)}
                      className="w-full text-left p-2 rounded-lg hover:bg-yellow-500/10 border border-transparent hover:border-yellow-500/20 transition-all text-[11px] font-black uppercase flex items-center gap-2"
                    >
                      <Plus size={10} className="text-yellow-500" />
                      {s.name}
                    </button>
                  ))}
                  {skills.length === 0 && <span className="text-[9px] text-white/10 block italic">Empty Registry</span>}
                </div>
              </div>
            </div>
          </div>
        </Panel>
      </ReactFlow>

      {/* Decorative Overlay */}
      <div className="absolute bottom-8 left-8 pointer-events-none select-none z-10">
        <div className="text-[64px] font-black italic text-white/5 leading-none">
          CANVAS_CORE
        </div>
      </div>
    </div>
  );
}
