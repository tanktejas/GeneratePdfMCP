import { connectDb } from "./db.js";
import { config } from "./config.js";
import { createMcpServer } from "./mcp/server.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import express from "express";
import mcpRouter from "./routes/mcp.js";
import bodyParser from  "body-parser";

async function startServer() {
  // Connect to MongoDB
  await connectDb();

  // Create MCPServer instance with tools
  const server = createMcpServer();

  // Connect HTTP transport
  const transport = new StdioServerTransport();
  server.connect(transport);

  console.log(`MCP server running at http://localhost:${config.PORT}${config.MCP_PATH}`);
}

startServer().catch((err) => {
  console.error("Failed to start MCP server:", err);
  process.exit(1);
});


// api server that expose tools and run tools with /mcp endpoint
const app = express();

app.use((req, res, next) => {
  console.log("Incoming request:", req.method, req.url);
  next();
});

// Middleware
app.use(express.json());
app.use(bodyParser.json({ limit: "1mb" }));

// Routes
app.use("/mcp", mcpRouter);

app.get("/", (req, res) => {
  res.send("Welcome to the PDF Generation MCP Server");
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 3000;
app.listen(3000, "0.0.0.0", () => {
  console.log(`MCP Server running on port ${PORT}`);
});

export default app;