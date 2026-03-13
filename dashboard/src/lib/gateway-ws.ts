/**
 * Shared OpenClaw gateway WebSocket client for Next.js API routes.
 * Handles connect challenge → connect → RPC call → result.
 */

import { randomUUID } from "crypto";
import WebSocket from "ws";

const GATEWAY_WS = process.env.GATEWAY_WS || "ws://localhost:18789";
const GATEWAY_TOKEN =
  process.env.GATEWAY_TOKEN || "9f7679c1683f838efa274570aca35c377401524cd6418076";

export async function gatewayCall(
  method: string,
  params: Record<string, unknown>,
  timeoutMs = 10000,
): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(GATEWAY_WS, {
      headers: { origin: "http://localhost:18789" },
    });

    const timer = setTimeout(() => {
      ws.terminate();
      reject(new Error(`Gateway timeout calling ${method}`));
    }, timeoutMs);

    const connectId = randomUUID();
    const callId = randomUUID();
    let phase: "connecting" | "calling" | "done" = "connecting";

    ws.on("message", (raw) => {
      let data: Record<string, unknown>;
      try {
        const rawStr = Buffer.isBuffer(raw)
          ? raw.toString("utf8")
          : Array.isArray(raw)
            ? Buffer.concat(raw as Buffer[]).toString("utf8")
            : (raw as unknown as string);
        data = JSON.parse(rawStr) as Record<string, unknown>;
      } catch {
        return;
      }

      // Step 1: challenge → send connect
      if (data.type === "event" && data.event === "connect.challenge") {
        ws.send(
          JSON.stringify({
            type: "req",
            id: connectId,
            method: "connect",
            params: {
              minProtocol: 3,
              maxProtocol: 3,
              role: "operator",
              scopes: ["operator.read", "operator.admin"],
              client: { id: "openclaw-control-ui", version: "1.0.0", platform: "node", mode: "ui" },
              auth: { token: GATEWAY_TOKEN },
            },
          }),
        );
        return;
      }

      // Step 2: connect response → send the real call
      if (phase === "connecting" && data.type === "res" && data.id === connectId) {
        if (data.ok === false) {
          clearTimeout(timer);
          ws.close();
          reject(
            new Error(
              ((data.error as Record<string, unknown>)?.message as string) || "Connect failed",
            ),
          );
          return;
        }
        phase = "calling";
        ws.send(JSON.stringify({ type: "req", id: callId, method, params }));
        return;
      }

      // Step 3: method response
      if (phase === "calling" && data.type === "res" && data.id === callId) {
        phase = "done";
        clearTimeout(timer);
        ws.close();
        if (data.ok === false) {
          reject(
            new Error(((data.error as Record<string, unknown>)?.message as string) || "RPC error"),
          );
        } else {
          resolve(data.payload);
        }
      }
    });

    // If no challenge arrives (some gateway configs skip it), connect directly after open
    ws.on("open", () => {
      setTimeout(() => {
        if (phase === "connecting") {
          phase = "calling";
          ws.send(
            JSON.stringify({
              type: "req",
              id: connectId,
              method: "connect",
              params: {
                minProtocol: 3,
                maxProtocol: 3,
                role: "operator",
                scopes: ["operator.read", "operator.admin"],
                client: {
                  id: "openclaw-control-ui",
                  version: "1.0.0",
                  platform: "node",
                  mode: "ui",
                },
                auth: { token: GATEWAY_TOKEN },
              },
            }),
          );
        }
      }, 500);
    });

    ws.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
  });
}
