import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import { Template } from "../models/Template.js";
import { renderTemplateWithLLM } from "../helpers/llm.js";
import { htmlToPdfBuffer } from "../helpers/pdf.js";
import { uploadPdfBufferToS3 } from "../helpers/s3.js";

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: "pdf-generation-mcp",
    version: "1.0.0",
    capabilities: {
      tools: {
        generate_pdf: {
          description: "Generate PDF from templateName and prompt",
        }
      }
    }
  });

  server.tool(
    "generate_pdf",
    "Generate PDF from templateName and prompt",
    {
      templateName: z.string(),
      prompt: z.string(),
    },
    async ({ templateName, prompt }: { templateName: string, prompt: string }) => {

      console.log("in call tool.");

      const template = await Template.findOne({ templateName: templateName }).lean();
      if (!template) throw new Error(`Template not found: ${templateName}`);

      const html = await renderTemplateWithLLM(template.html, prompt);
      console.log("Generated HTML:", html);
      const pdfBuffer = await htmlToPdfBuffer(html);
      console.log("Generated PDF buffer, size:", pdfBuffer.length);
      const url = await uploadPdfBufferToS3(pdfBuffer);

      return {
        content: [
          { type: "text", text: `PDF generated: ${url}` },
          { type: "resource",   resource: {
            uri: url,
            text: "Download PDF",
            mimeType: "application/pdf"
          } },
        ],
      };
    }
  );

  return server;
}
