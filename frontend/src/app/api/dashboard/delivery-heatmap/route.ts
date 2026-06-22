import { NextResponse } from "next/server";
import { generateDeliveries, groupDeliveriesByHour } from "@/src/lib/mock-data";
import type { DeliveryHeatmapResponse } from "@/src/types/api";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const daysParam = searchParams.get("days");
    const numDays = daysParam ? parseInt(daysParam, 10) : 7;

    const now = new Date();
    const records = generateDeliveries(now);
    const heatmapDays = groupDeliveriesByHour(records, numDays, now);

    const max = heatmapDays.reduce(
      (peak, day) =>
        day.cells.reduce((m, cell) => Math.max(m, cell.count), peak),
      0
    );

    const responseBody: DeliveryHeatmapResponse = {
      days: heatmapDays,
      max,
    };

    return NextResponse.json(responseBody, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch delivery heatmap.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
