import { DeploymentTool } from '../types';

export const DEPLOYMENT_TOOLS: DeploymentTool[] = [
  {
    id: 'cursor',
    name: 'Cursor AI',
    icon: 'MousePointer2',
    schema: {
      agents: '.cursor/rules',
      skills: '.cursor/rules/skills',
      mcp: '.cursor/mcp.json',
      config: '.cursorrules'
    }
  },
  {
    id: 'openclaw',
    name: 'OpenClaw',
    icon: 'Terminal',
    schema: {
      agents: 'agents/',
      skills: 'custom_tools/',
      mcp: 'config/mcp_servers.json',
      config: '.env'
    }
  },
  {
    id: 'windsurf',
    name: 'Windsurf',
    icon: 'Wind',
    schema: {
      agents: '.windsurf/agents',
      skills: '.windsurf/tools',
      mcp: '.windsurf/mcp_config.json',
      config: '.windsurfrc'
    }
  },
  {
    id: 'cline',
    name: 'Cline / Roo Code',
    icon: 'Cpu',
    schema: {
      agents: 'settings/prompts',
      skills: 'settings/tools',
      mcp: 'global_mcp_settings.json',
      config: 'clinerules'
    }
  }
];
