import { NextRequest, NextResponse } from "next/server";
import { gatewayCall } from "@/lib/gateway-ws";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sessionKey = searchParams.get("sessionKey");
  const limit = parseInt(searchParams.get("limit") ?? "30");

  if (!sessionKey) {
    return NextResponse.json(
      { ok: false, error: "Missing sessionKey", messages: [] },
      { status: 400 },
    );
  }

  try {
    const result = (await gatewayCall("chat.history", { sessionKey, limit })) as {
      messages?: Array<{
        role: string;
        content: unknown;
        timestamp?: number;
        ts?: number;
        id?: string;
      }>;
    };

    return NextResponse.json({ ok: true, messages: result?.messages ?? [] });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Unknown error", messages: [] },
      { status: 503 },
    );
  }
}
