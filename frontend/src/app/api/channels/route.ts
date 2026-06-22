import { NextResponse } from "next/server";
import { db } from "@/src/lib/api-db";
import {
  buildChannelDestination,
  parseCreateChannelRequest,
} from "@/src/lib/channel-integrations";
import type { NotificationChannel } from "@/src/types/api";

export async function GET() {
  try {
    const channels = db.getChannels();
    return NextResponse.json({ channels }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch channels.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const channelRequest = parseCreateChannelRequest(body);

    const channel: NotificationChannel = {
      id: `ch_${crypto.randomUUID().slice(0, 8)}`,
      name: channelRequest.name,
      type: channelRequest.type,
      destination: buildChannelDestination(channelRequest),
      connected: true,
      deliveries24h: 0,
      successRate: 100,
      lastDelivery: null,
    };

    db.addChannel(channel);
    return NextResponse.json({ channel }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to create the notification channel.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "Channel ID is required." }, { status: 400 });
    }

    const body = await request.json();
    const updated = db.updateChannel(id, body);

    if (!updated) {
      return NextResponse.json({ message: "Channel not found." }, { status: 404 });
    }

    return NextResponse.json({ channel: updated }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update channel.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "Channel ID is required." }, { status: 400 });
    }

    const deleted = db.deleteChannel(id);

    if (!deleted) {
      return NextResponse.json({ message: "Channel not found." }, { status: 404 });
    }

    return NextResponse.json({ channel: deleted }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete channel.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
