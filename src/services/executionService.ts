import { ToolResult } from "../types/mcp.types";
import { renderTemplateWithLLM } from "../helpers/llm.js";
import { htmlToPdfBuffer } from "../helpers/pdf.js";
import { uploadPdfBufferToS3 } from "../helpers/s3.js";
import { Template } from "../models/Template.js";

export class ExecutionService {
  /**
   * Execute tool with given arguments
   * Note: Actual execution logic can be added here without running MCP
   */
  static async executeTool(
    toolName: string,
    args: Record<string, unknown>
  ): Promise<ToolResult> {
    try {
      switch (toolName) {
        case "generate_pdf":
          return await this.executePdfGeneration(args);

        case "list_templates":
          return await this.listTemplates(args);

        default:
          return {
            type: "text",
            text: `Unknown tool: ${toolName}`,
            isError: true,
          };
      }
    } catch (error) {
      return {
        type: "text",
        text: `Error executing tool: ${error instanceof Error ? error.message : "Unknown error"}`,
        isError: true,
      };
    }
  }

  /**
   * Execute PDF generation
   */
  private static async executePdfGeneration(
    args: Record<string, unknown>
  ): Promise<ToolResult> {
    const { templateName, prompt } = args as {
      templateName: string;
      prompt: string;
    };

    console.log("Executing PDF generation with templateName:", templateName, "and prompt:", args.userId);

    if (!templateName || !prompt) {
      return {
        type: "text",
        text: "Missing required parameters: templateName and prompt",
        isError: true,
      };
    }

    const template = await Template.findOne({ }).lean();
    if (!template) throw new Error(`Template not found: ${templateName}`);

    const html = await renderTemplateWithLLM(template.html, prompt);
    console.log("Generated HTML:", html);
    const pdfBuffer = await htmlToPdfBuffer(html);
    console.log("Generated PDF buffer, size:", pdfBuffer.length);
    const url = await uploadPdfBufferToS3(pdfBuffer);

    return {
      type: "text",
      text: `PDF generation done for template: ${templateName}, find pdf at ${url}`,
    };
  }

  /**
   * List available templates
   */
  private static async listTemplates(
    _args: Record<string, unknown>
  ): Promise<ToolResult> {
    // TODO: Implement template listing logic
    return {
      type: "text",
      text: "Templates list retrieved successfully",
    };
  }
}