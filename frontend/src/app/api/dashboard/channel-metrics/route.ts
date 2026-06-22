import { NextResponse } from "next/server";
import { channelMetrics } from "@/src/lib/mock-data";
import type { ChannelMetricsResponse } from "@/src/types/api";

export async function GET() {
  try {
    const responseBody: ChannelMetricsResponse = {
      metrics: channelMetrics,
    };
    return NextResponse.json(responseBody, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch channel metrics.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
