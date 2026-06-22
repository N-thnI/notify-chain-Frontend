import { NextResponse } from "next/server";
import { db } from "@/src/lib/api-db";
import type { WatchedContract, CreateWatchlistItemRequest } from "@/src/types/api";

export async function GET() {
  try {
    const watchlist = db.getWatchlist();
    return NextResponse.json({ watchlist }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch watchlist.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateWatchlistItemRequest;

    if (!body.name || !body.address || !body.chain || !body.type) {
      return NextResponse.json({ message: "Missing required fields." }, { status: 400 });
    }

    const item: WatchedContract = {
      id: `wc_${crypto.randomUUID().slice(0, 8)}`,
      name: body.name,
      address: body.address,
      chain: body.chain,
      type: body.type,
      events: body.events || [],
      eventsToday: 0,
      addedAt: new Date().toISOString(),
      active: true,
    };

    db.addWatchlistItem(item);
    return NextResponse.json({ watchlist: item }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to add watchlist item.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "Watchlist ID is required." }, { status: 400 });
    }

    const body = await request.json();
    const updated = db.updateWatchlistItem(id, body);

    if (!updated) {
      return NextResponse.json({ message: "Watchlist item not found." }, { status: 404 });
    }

    return NextResponse.json({ watchlist: updated }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update watchlist item.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "Watchlist ID is required." }, { status: 400 });
    }

    const deleted = db.deleteWatchlistItem(id);

    if (!deleted) {
      return NextResponse.json({ message: "Watchlist item not found." }, { status: 404 });
    }

    return NextResponse.json({ watchlist: deleted }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete watchlist item.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
