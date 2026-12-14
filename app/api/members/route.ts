import { NextResponse } from "next/server";
import { SEED_MEMBERS } from "@/lib/seedMembers";

export async function GET() {
  return NextResponse.json(SEED_MEMBERS);
}
