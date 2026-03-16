import { Tool } from "../types/mcp.types";

export class ToolsService {
  /**
   * Get all available tools for n8n
   */
  static getAvailableTools(): Tool[] {
    return [
      {
        name: "generate_pdf",
        description: "Generate PDF from template and prompt using Claude",
        type: "tool",
        inputSchema: {
          type: "object",
          properties: {
            templateName: {
              type: "string",
              description: "The template ID to use for PDF generation",
            },
            prompt: {
              type: "string",
              description: "The prompt to generate content from",
            },
          },
          required: ["templateName", "prompt"],
        },
      },
      {
        name: "list_templates",
        description: "List all available PDF templates",
        inputSchema: {
          type: "object",
          properties: {},
          required: [],
        },
      },
    ];
  }

  /**
   * Validate tool exists
   */
  static toolExists(toolName: string): boolean {
    return this.getAvailableTools().some((tool) => tool.name === toolName);
  }

  /**
   * Get tool by name
   */
  static getTool(toolName: string): Tool | undefined {
    return this.getAvailableTools().find((tool) => tool.name === toolName);
  }
}