import { NextResponse } from "next/server";
import { db } from "@/src/lib/api-db";

type Props = {
  params: Promise<{ id: string }> | { id: string };
};

export async function GET(request: Request, context: Props) {
  try {
    const resolvedParams = await context.params;
    const ruleId = resolvedParams.id;

    if (!ruleId) {
      return NextResponse.json({ message: "Rule ID is required." }, { status: 400 });
    }

    const versions = db.getTemplateVersions(ruleId);
    return NextResponse.json({ versions }, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch rule history.";
    return NextResponse.json({ message }, { status: 500 });
  }
}
