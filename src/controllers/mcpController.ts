import { Request, Response } from "express";
import { ToolsService } from "../services/toolsService.js";
import { ExecutionService } from "../services/executionService.js";
import { MCPMessage } from "../types/mcp.types";
import { verifyToken, extractTokenFromRequest, TokenPayload } from '../helpers/auth.js';

export class MCPController {
  /**
   * Handle MCP requests (initialization and tool calls)
   */
  static async handleMCPRequest(req: Request, res: Response): Promise<void> {
    try {
      console.log("asaa")
      const message: MCPMessage = req.body;

      const token = extractTokenFromRequest(req);

      if (!token) {
        res.status(401).json({
          jsonrpc: "2.0",
          id: message["id"] || null,  
          error: {
            code: -32001,
            message: "Unauthorized: Missing token",
          },
        });
        return;
      }

      const user = verifyToken(token);
      console.log("Authenticated user:", user);

      if (!user) {
        res.status(401).json({
          jsonrpc: "2.0",
          id: message["id"] || null,  
          error: {
            code: -32001,
            message: "Unauthorized: Invalid token",
          },
        });
        return;
      }
      
      if (!message.method) {
        res.status(400).json({
          jsonrpc: "2.0",
          id: message["id"] || null,
          error: {
            code: -32600,
            message: "Invalid request: missing method",
          },
        });
        return;
      }

      switch (message.method) {
        case "initialize":
          MCPController.handleInitialization(message, res);
          break;
        
        case "tools/list":
          await MCPController.handleToolList(message, res);
          break;

        case "tools/call":
          await MCPController.handleToolCall(message, res, user);
          break;

        case "notifications/initialized":
          res.status(204).end();
          break;

        default:
          res.status(400).json({
            jsonrpc: "2.0",
            id: message["id"] || null,
            error: {
              code: -32601,
              message: `Method not found: ${message["method"]}`,
            },
          });
      }
    } catch (error) {
      res.status(500).json({
        jsonrpc: "2.0",
        error: {
          code: -32603,
          message: "Internal server error",
          data: error instanceof Error ? error.message : "Unknown error",
        },
      });
    }
  }

  /**
   * Handle initialization request from n8n
   */
  private static handleInitialization(message: MCPMessage, res: Response): void {
    const response = {
      jsonrpc: "2.0",
      id: message.id,
      result: {
        protocolVersion: "2024-11-05",
        capabilities: {
          tools: {
            listChanged: false,
          },
        },
        serverInfo: {
          name: "GeneratePDF-MCP",
          version: "1.0.0",
        },
        tools: ToolsService.getAvailableTools(),
      },
    };

    console.log("Initialization response:", response);

    res.status(200).json(response);
  }

  /**
   * Handle tool call request from n8n
   */
  private static async handleToolCall(
    message: MCPMessage,
    res: Response,
    user: TokenPayload
  ): Promise<void> {
    const toolCallMessage = message as any;
    const { name, arguments: args } = toolCallMessage.params;
    args.userId = user.id; // Pass user ID to tool execution context
    console.log(`Tool call: ${name} with args:`, args);

    if (!ToolsService.toolExists(name)) {
      res.status(400).json({
        jsonrpc: "2.0",
        id: message.id,
        error: {
          code: -32602,
          message: `Tool not found: ${name}`,
        },
      });
      return;
    }

    const result = await ExecutionService.executeTool(name, args || {});

    res.status(200).json({
      jsonrpc: "2.0",
      id: message.id,
      result: {
        type: "tool",
        tool: name,
        content: [result],
      },
    });
  }

    /**
   * Handle tool call request from n8n
   */
  private static async handleToolList(
    message: MCPMessage,
    res: Response
  ): Promise<void> {
    console.log("Tool list requested");
    const tools = ToolsService.getAvailableTools();
    res.status(200).json({
      jsonrpc: "2.0",
      id: message.id,
      result: {
        tools,
      },
    });
  }
}