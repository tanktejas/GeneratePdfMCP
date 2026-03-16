import { Router } from "express";
import { MCPController } from "../controllers/mcpController.js";

const router = Router();

/**
 * POST /mcp
 * Main endpoint for n8n MCP client communication
 * Handles initialization and tool calls
 */
router.post("/", MCPController.handleMCPRequest);

export default router;