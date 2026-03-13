/**
 * Returns live status for all agents based on whether they have active sessions.
 * GET /api/agent-status
 * Returns: { [agentId]: "active" | "standby" }
 */

import { NextResponse } from "next/server";
import { gatewayCall } from "@/lib/gateway-ws";

const AGENT_IDS = ["jazz", "cfo", "clo", "cto", "cio", "ciso", "cro", "coo"];

const SESSION_KEY: Record<string, string> = {
  jazz: "agent:main:webchat",
  cfo: "agent:cfo:webchat",
  clo: "agent:clo:webchat",
  cto: "agent:cto:webchat",
  cio: "agent:cio:webchat",
  ciso: "agent:ciso:webchat",
  cro: "agent:cro:webchat",
  coo: "agent:coo:webchat",
};

export async function GET() {
  try {
    // Get all sessions from gateway
    const result = (await gatewayCall("sessions.list", {})) as {
      sessions?: Array<{ key: string; messageCount?: number }>;
    };

    const activeSessions = new Set((result?.sessions ?? []).map((s) => s.key));

    const statuses: Record<string, string> = {};
    for (const id of AGENT_IDS) {
      statuses[id] = activeSessions.has(SESSION_KEY[id]) ? "active" : "standby";
    }

    return NextResponse.json({ ok: true, statuses });
  } catch {
    // Return all standby on error
    const statuses: Record<string, string> = {};
    for (const id of AGENT_IDS) {
      statuses[id] = "standby";
    }
    return NextResponse.json({ ok: false, statuses });
  }
}
