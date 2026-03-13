import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { gatewayCall } from "@/lib/gateway-ws";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { message?: string; sessionKey?: string };
    const message = body.message?.trim();
    if (!message) {
      return NextResponse.json({ ok: false, error: "No message" }, { status: 400 });
    }

    const sessionKey = body.sessionKey || "agent:main:webchat";

    const result = await gatewayCall("chat.send", {
      sessionKey,
      message,
      deliver: true,
      idempotencyKey: randomUUID(),
    });

    return NextResponse.json({ ok: true, result });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Unknown error" },
      { status: 503 },
    );
  }
}
