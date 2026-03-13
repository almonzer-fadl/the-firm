import { MOCK_SESSIONS } from "./agents";

const DEFAULT_GATEWAY = "http://localhost:18789";

function getGatewayUrl(): string {
  if (typeof window !== "undefined") {
    return localStorage.getItem("gatewayUrl") || DEFAULT_GATEWAY;
  }
  return DEFAULT_GATEWAY;
}

export async function fetchSessions() {
  try {
    const res = await fetch(`${getGatewayUrl()}/sessions`, {
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) {
      throw new Error("Non-OK response");
    }
    return await res.json();
  } catch {
    return MOCK_SESSIONS;
  }
}

export async function fetchMemoryFiles(): Promise<string[]> {
  try {
    const res = await fetch(`${getGatewayUrl()}/memory/files`, {
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) {
      throw new Error("Non-OK response");
    }
    return await res.json();
  } catch {
    return [
      "MEMORY.md",
      "2026-03-13.md",
      "2026-03-12.md",
      "2026-03-11.md",
      "context.md",
      "projects.md",
    ];
  }
}

export async function fetchMemoryFile(filename: string): Promise<string> {
  try {
    const res = await fetch(`${getGatewayUrl()}/memory/files/${encodeURIComponent(filename)}`, {
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) {
      throw new Error("Non-OK response");
    }
    return await res.text();
  } catch {
    return `# ${filename}\n\n_Gateway unavailable. Connect to http://localhost:18789 to view memory files._\n\nThis file would contain agent memory and context for ongoing operations.`;
  }
}

export async function sendMessageToJazz(message: string): Promise<boolean> {
  try {
    const res = await fetch(`${getGatewayUrl()}/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ agent: "jazz", message }),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function pingGateway(url?: string): Promise<boolean> {
  try {
    const target = url || getGatewayUrl();
    const res = await fetch(`${target}/health`, {
      signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
