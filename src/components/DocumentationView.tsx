import React from 'react';
import { useApp } from '../context/AppContext';
import { Book, FileText, Share2, Download, Search } from 'lucide-react';
import Markdown from 'react-markdown';
import { motion } from 'motion/react';

export default function DocumentationView() {
  const { agents, skills, mcpServers, publishDocumentation } = useApp();

  const handlePublish = () => {
    let markdown = `# Nexus Agent Architect Manifest\n\nGenerated on: ${new Date().toLocaleDateString()}\n\nThis document outlines the architectural blueprints for the current autonomous system deployment. It captures the identities, capabilities, and infrastructure nodes currently active in the Nexus Agent OS.\n\n`;
    
    markdown += `## Core Intelligence Entities\n\n`;
    if (agents.length === 0) {
      markdown += `*No active agent entities detected.*\n\n`;
    } else {
      agents.forEach(agent => {
        markdown += `### ${agent.name}\n\n`;
        markdown += `> ${agent.description || 'No operational mission defined.'}\n\n`;
        markdown += `**Model:** \`${agent.model}\`\n\n`;
        markdown += `**System Instruction:**\n\n${agent.systemInstruction || '_No technical prose provided._'}\n\n---\n\n`;
      });
    }

    markdown += `## Functional Capability Modules\n\n`;
    if (skills.length === 0) {
      markdown += `*Null capability registry.*\n\n`;
    } else {
      skills.forEach(skill => {
        markdown += `### ${skill.name}\n`;
        markdown += `${skill.description}\n\n`;
      });
    }

    markdown += `\n## Protocol Node Registry\n\n`;
    if (mcpServers.length === 0) {
      markdown += `*No external protocol nodes linked.*\n`;
    } else {
      markdown += `| Node Name | Protocol | Target URI |\n| :--- | :--- | :--- |\n`;
      mcpServers.forEach(server => {
        markdown += `| ${server.name} | MCP/JSON-RPC | ${server.url} |\n`;
      });
    }

    publishDocumentation(markdown);
  };

  const generateProjectIntroduction = () => {
    return `# Nexus Agent Architect Manifest\n\nGenerated on: ${new Date().toLocaleDateString()}\n\nThis document outlines the architectural blueprints for the current autonomous system deployment. It captures the identities, capabilities, and infrastructure nodes currently active in the Nexus Agent OS.`;
  };

  return (
    <div className="w-full h-full bg-brand-bg overflow-hidden flex flex-col">
      <header className="px-8 py-6 border-b border-brand-border bg-black/20 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Book className="text-brand-accent" size={20} />
          <div>
            <h1 className="text-xl font-black uppercase tracking-tight">Project Grimoire</h1>
            <p className="text-[10px] uppercase font-bold text-white/30 tracking-widest">System Documentation & Context</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handlePublish}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-brand-border rounded-xl text-[10px] font-black uppercase hover:bg-white/10 transition-all"
          >
            <Share2 size={12} />
            Publish Docs
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-brand-accent/10 border border-brand-accent/20 rounded-xl text-[10px] font-black uppercase text-brand-accent hover:bg-brand-accent/20 transition-all">
            <Download size={12} />
            Export PDF
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-12 no-scrollbar scroll-smooth">
        <div className="max-w-4xl mx-auto space-y-20">
          
          {/* Introduction */}
          <section className="markdown-body prose-invert prose-technical">
            <Markdown>{generateProjectIntroduction()}</Markdown>
          </section>

          {/* Agents Section */}
          <section>
            <div className="flex items-center gap-4 mb-8">
              <div className="h-[1px] flex-1 bg-brand-border" />
              <span className="section-label mb-0 px-4">Core Intelligence Entities</span>
              <div className="h-[1px] flex-1 bg-brand-border" />
            </div>
            
            <div className="space-y-12">
              {agents.length === 0 ? (
                <div className="p-12 border border-dashed border-white/10 rounded-3xl text-center text-white/20 italic font-mono text-sm">
                  NO ACTIVE AGENT ENTITIES DETECTED IN LOCAL REGISTRY
                </div>
              ) : (
                agents.map(agent => (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    key={agent.id} 
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-3xl font-black uppercase tracking-tighter">{agent.name}</h2>
                      <span className="font-mono text-xs text-white/20">UUID: {agent.id}</span>
                    </div>
                    <div className="p-6 bg-white/3 border-l-2 border-brand-accent rounded-r-2xl text-sm italic text-white/60">
                      {agent.description || 'No operational mission defined for this entity.'}
                    </div>
                    <div className="markdown-body prose-invert prose-technical p-8 bg-brand-surface border border-brand-border rounded-3xl shadow-inner">
                      <h3 className="text-[10px] uppercase font-black tracking-widest text-brand-accent mb-6">Manifest: System Instruction</h3>
                      <Markdown>{agent.systemInstruction || '_No technical prose provided._'}</Markdown>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </section>

          {/* Skills Section */}
          <section>
            <div className="flex items-center gap-4 mb-8">
              <div className="h-[1px] flex-1 bg-brand-border" />
              <span className="section-label mb-0 px-4">Functional Capability Modules</span>
              <div className="h-[1px] flex-1 bg-brand-border" />
            </div>

            <div className="grid grid-cols-2 gap-6">
              {skills.map(skill => (
                <div key={skill.id} className="p-8 bg-brand-surface border border-brand-border rounded-3xl space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-black uppercase tracking-tight">{skill.name}</h3>
                    <div className="w-8 h-8 rounded-lg bg-yellow-500/10 flex items-center justify-center text-yellow-500">
                      <FileText size={16} />
                    </div>
                  </div>
                  <p className="text-xs text-white/40 leading-relaxed font-mono">
                    {skill.description}
                  </p>
                  <div className="pt-4 flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                    <span className="text-[10px] font-bold uppercase text-white/20">Ready for Deployment</span>
                  </div>
                </div>
              ))}
              {skills.length === 0 && (
                <div className="col-span-2 p-12 border border-dashed border-white/10 rounded-3xl text-center text-white/20 italic font-mono text-sm">
                  NULL CAPABILITY REGISTRY
                </div>
              )}
            </div>
          </section>

          {/* Infrastructure */}
          <section className="pb-20">
             <div className="flex items-center gap-4 mb-8">
              <div className="h-[1px] flex-1 bg-brand-border" />
              <span className="section-label mb-0 px-4">Protocol Node Registry</span>
              <div className="h-[1px] flex-1 bg-brand-border" />
            </div>
            <div className="p-8 bg-black/40 border border-brand-border rounded-3xl">
              <table className="w-full text-left text-sm font-mono">
                <thead>
                  <tr className="text-[10px] uppercase text-white/20 border-b border-brand-border">
                    <th className="pb-4">Node Name</th>
                    <th className="pb-4">Protocol</th>
                    <th className="pb-4">Target URI</th>
                    <th className="pb-4">Status</th>
                  </tr>
                </thead>
                <tbody className="text-white/60">
                  {mcpServers.map(server => (
                    <tr key={server.id} className="border-b border-white/5 last:border-0">
                      <td className="py-4 font-black text-white">{server.name}</td>
                      <td className="py-4">MCP/JSON-RPC</td>
                      <td className="py-4 text-[10px] opacity-40">{server.url}</td>
                      <td className="py-4">
                        <span className="px-2 py-0.5 bg-green-500/10 text-green-500 text-[9px] rounded uppercase font-black">Linked</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {mcpServers.length === 0 && <p className="text-center py-8 text-white/10 italic">No external protocol nodes linked.</p>}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
