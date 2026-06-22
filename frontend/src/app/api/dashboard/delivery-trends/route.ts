import { NextResponse } from "next/server";
import { deliveryTrends, type TrendInterval } from "@/src/lib/mock-data";
import type { DeliveryTrendsResponse } from "@/src/types/api";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const intervalParam = searchParams.get("interval") as TrendInterval;
    const interval = intervalParam || "24h";

    const points = deliveryTrends[interval] || deliveryTrends["24h"] || [];

    const responseBody: DeliveryTrendsResponse = {
      points,
    };

    return NextResponse.json(responseBody, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch delivery trends.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
