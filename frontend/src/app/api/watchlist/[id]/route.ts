import { NextResponse } from "next/server";
import { db } from "@/src/lib/api-db";

type Props = {
  params: Promise<{ id: string }> | { id: string };
};

export async function GET(request: Request, context: Props) {
  try {
    const resolvedParams = await context.params;
    const id = decodeURIComponent(resolvedParams.id);

    const watchlist = db.getWatchlist();
    const contract = watchlist.find((w) => w.id === id || w.name === id);

    if (!contract) {
      return NextResponse.json({ message: "Contract not found." }, { status: 404 });
    }

    const allEvents = db.getEvents();
    const events = allEvents
      .filter((e) => e.contract === contract.name || e.contractAddress === contract.address)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return NextResponse.json({ contract, events }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch contract details.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
