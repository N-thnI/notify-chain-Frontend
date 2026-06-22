import { NextResponse } from "next/server";
import { db } from "@/src/lib/api-db";
import type { NotificationRule, CreateRuleRequest } from "@/src/types/api";

export async function GET() {
  try {
    const rules = db.getRules();
    return NextResponse.json({ rules }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch rules.";
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateRuleRequest;

    if (!body.name || !body.contract || !body.eventSignature || !body.condition) {
      return NextResponse.json({ message: "Missing required fields." }, { status: 400 });
    }

    const rule: NotificationRule = {
      id: `rule_${crypto.randomUUID().slice(0, 8)}`,
      name: body.name,
      description: body.description || `Monitor ${body.eventSignature} on ${body.contract}`,
      contract: body.contract,
      eventSignature: body.eventSignature,
      chain: body.chain,
      condition: body.condition,
      channels: body.channels || [],
      status: body.status || "active",
      triggered24h: 0,
      lastTriggered: null,
    };

    db.addRule(rule);
    return NextResponse.json({ rule }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create rule.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "Rule ID is required." }, { status: 400 });
    }

    const body = await request.json();
    const updated = db.updateRule(id, body);

    if (!updated) {
      return NextResponse.json({ message: "Rule not found." }, { status: 404 });
    }

    return NextResponse.json({ rule: updated }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update rule.";
    return NextResponse.json({ message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ message: "Rule ID is required." }, { status: 400 });
    }

    const deleted = db.deleteRule(id);

    if (!deleted) {
      return NextResponse.json({ message: "Rule not found." }, { status: 404 });
    }

    return NextResponse.json({ rule: deleted }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete rule.";
    return NextResponse.json({ message }, { status: 400 });
  }
}
