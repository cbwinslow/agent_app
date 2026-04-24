import { GoogleGenAI, Type } from "@google/genai";
import { MCPServer, Skill } from "../types";

export class GeminiIntelligence {
  private genAI: any;

  constructor(apiKey: string) {
    if (apiKey) {
      this.genAI = new GoogleGenAI({ apiKey });
    }
  }

  async interpretResource(input: string): Promise<{ 
    type: 'skill' | 'mcp' | 'unknown', 
    data: Partial<MCPServer> | Partial<Skill>,
    explanation: string 
  }> {
    if (!this.genAI) {
      throw new Error("Gemini API Key is required for intelligent resource interpretation.");
    }

    const prompt = `
      As a Nexus Intelligence Architect, analyze the following resource string (could be a GitHub URL, an npx command, or a technical description).
      Determine if it represents a reusable AI Skill (logic code) or an MCP Server (connection configuration).
      
      Input: "${input}"
      
      If it's a GitHub URL for a tool like "mcp-server-everything", it's an MCP server.
      If it's an "npx" command like "npx -y @modelcontextprotocol/server-memory", it's an MCP server.
      If it's a link to a TypeScript file or a repository like "lucide-react", it might be a Skill.

      Return the analysis in JSON format with:
      - type: "skill" | "mcp" | "unknown"
      - data: { name, description, ...fields }
        - If "skill", include "code" (provide a working TypeScript scaffold if you can infer the logic).
        - If "mcp", include "url" (the command or endpoint) and "config" (as a Record).
      - explanation: A clear briefing on what you found.
    `;

    try {
      const response = await this.genAI.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              explanation: { type: Type.STRING },
              data: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  url: { type: Type.STRING },
                  code: { type: Type.STRING },
                  config: { type: Type.OBJECT }
                }
              }
            },
            required: ["type", "explanation", "data"]
          }
        }
      });

      const result = JSON.parse(response.text);
      return result;
    } catch (error: any) {
      console.error("Gemini Interpretation Error:", error);
      return {
        type: 'unknown',
        data: {},
        explanation: `Failed to interpret resource: ${error.message}`
      };
    }
  }
}
