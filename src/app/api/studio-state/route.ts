import { NextResponse } from "next/server";
import { isStudioAuthenticated, getPortfolioState } from "@/lib/portfolio-actions";

export async function GET() {
  if (!(await isStudioAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await getPortfolioState();
  return NextResponse.json(data);
}
