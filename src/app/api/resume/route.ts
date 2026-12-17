import { NextResponse } from "next/server";
import { getPortfolioState } from "@/lib/portfolio-actions";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const state = await getPortfolioState();
  const activeResume = state.resumes.find((r) => r.active) ?? state.resumes[0];

  if (!activeResume || !activeResume.dataUrl.includes(",")) {
    return NextResponse.json({ error: "No active resume uploaded." }, { status: 404 });
  }

  const base64Part = activeResume.dataUrl.split(",")[1];
  const buffer = Buffer.from(base64Part, "base64");
  const fileName = activeResume.fileName.replace(/[\\/\r\n"]/g, "_");
  const disposition = new URL(request.url).searchParams.get("download") === "1"
    ? "attachment"
    : "inline";

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": activeResume.mimeType || "application/pdf",
      "Content-Disposition": `${disposition}; filename="${fileName || "resume.pdf"}"; filename*=UTF-8''${encodeURIComponent(fileName || "resume.pdf")}`,
      "Cache-Control": "no-store",
    },
  });
}
