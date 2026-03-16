export interface Tool {
  name: string;
  description: string;
  type?: string;
  inputSchema: {
    type: string;
    properties: Record<string, unknown>;
    required: string[];
  };
}

export interface InitializationMessage {
  jsonrpc: string;
  id: number;
  method: "initialize";
  params: {
    protocolVersion: string;
    capabilities: Record<string, unknown>;
    clientInfo: {
      name: string;
      version: string;
    };
  };
}

export interface ToolCallMessage {
  jsonrpc: string;
  id: number;
  method: "tools/call";
  params: {
    name: string;
    arguments: Record<string, unknown>;
  };
}

export interface ToolListMessage {
  jsonrpc: string;
  id: number;
  method: "tools/list";
}

export interface ToolCallMessageDefault {
  jsonrpc: string;
  id: number;
  method: "notifications/initialized";
}

export interface ToolResult {
  type: string;
  text?: string;
  isError?: boolean;
}

export type MCPMessage = InitializationMessage | ToolCallMessage | ToolCallMessageDefault | ToolListMessage;