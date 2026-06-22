import { NextResponse } from "next/server";
import { db } from "@/src/lib/api-db";
import { eventVolume as initialEventVolume, dashboardStats as initialDashboardStats } from "@/src/lib/mock-data";
import type { DashboardOverviewResponse } from "@/src/types/api";

export async function GET() {
  try {
    const rules = db.getRules();
    const watchlist = db.getWatchlist();
    const events = db.getEvents();

    const activeRulesCount = rules.filter((r) => r.status === "active").length;
    const watchedContractsCount = watchlist.length;

    const stats = {
      ...initialDashboardStats,
      activeRules: activeRulesCount,
      watchedContracts: watchedContractsCount,
    };

    const responseBody: DashboardOverviewResponse = {
      stats,
      events,
      eventVolume: initialEventVolume,
    };

    return NextResponse.json(responseBody, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch dashboard overview.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
