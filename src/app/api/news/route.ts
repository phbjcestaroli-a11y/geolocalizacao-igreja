import { NextRequest, NextResponse } from "next/server";
import { fetchNewsForBairro } from "@/lib/news";

export async function GET(request: NextRequest) {
  const bairro = request.nextUrl.searchParams.get("bairro");

  if (!bairro) {
    return NextResponse.json(
      { error: "Parâmetro 'bairro' é obrigatório." },
      { status: 400 }
    );
  }

  try {
    const items = await fetchNewsForBairro(bairro);
    return NextResponse.json({ bairro, items });
  } catch {
    return NextResponse.json(
      { error: "Não foi possível buscar notícias no momento." },
      { status: 502 }
    );
  }
}
