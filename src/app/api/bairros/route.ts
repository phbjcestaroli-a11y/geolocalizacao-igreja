import { NextResponse } from "next/server";
import { BAIRROS, CHURCH_BAIRRO } from "@/lib/bairros";

export async function GET() {
  return NextResponse.json({ bairros: BAIRROS, churchBairro: CHURCH_BAIRRO });
}
