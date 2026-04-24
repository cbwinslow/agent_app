export interface Agent {
  id: string;
  name: string;
  description: string;
  model: string;
  systemInstruction?: string;
  config?: Record<string, any>;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  code: string;
}

export interface MCPServer {
  id: string;
  name: string;
  url: string;
  config: Record<string, any>;
}

export interface WorkflowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: {
    label: string;
    description?: string;
    agentId?: string;
    skillId?: string;
  };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
}

export interface Workflow {
  id: string;
  name: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface Profile {
  id: string;
  name: string;
  description: string;
  agentIds: string[];
  skillIds: string[];
  mcpIds: string[];
  updatedAt: string;
}

export interface DeploymentTool {
  id: string;
  name: string;
  icon: string;
  schema: {
    agents: string;
    skills: string;
    mcp: string;
    config: string;
  };
}

export interface UserConfig {
  githubToken: string;
  githubRepo: string;
  geminiApiKey: string;
  globalDirective: string;
  secrets: Record<string, string>;
  profiles: Profile[];
}
