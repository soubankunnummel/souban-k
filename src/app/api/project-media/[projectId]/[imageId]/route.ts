import { NextResponse } from "next/server";
import { connectMongo } from "@/lib/mongodb";
import {
  PortfolioStateModel,
  type PortfolioStateData,
} from "@/lib/models/PortfolioState";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DATA_URL_PATTERN =
  /^data:(image\/(?:png|jpeg|webp|gif|avif));base64,([A-Za-z0-9+/=\r\n]+)$/i;
const MAX_IMAGE_BYTES = 12 * 1024 * 1024;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ projectId: string; imageId: string }> }
) {
  const { projectId, imageId } = await params;
  if (
    !/^[a-zA-Z0-9_-]{1,100}$/.test(projectId) ||
    !/^[a-zA-Z0-9_-]{1,100}$/.test(imageId)
  ) {
    return new NextResponse(null, { status: 404 });
  }

  await connectMongo();
  const state = await PortfolioStateModel.findOne({ "projects.id": projectId })
    .select({ "projects.$": 1 })
    .lean<Pick<PortfolioStateData, "projects">>();
  const project = state?.projects.find((item) => item.id === projectId);
  const dataUrl =
    imageId === "legacy"
      ? project?.imageUrl
      : project?.screenshots?.find((screenshot) => screenshot.id === imageId)?.dataUrl;
  const match = dataUrl?.match(DATA_URL_PATTERN);

  if (!match) return new NextResponse(null, { status: 404 });

  const image = Buffer.from(match[2].replace(/\s/g, ""), "base64");
  if (image.byteLength > MAX_IMAGE_BYTES) {
    return new NextResponse(null, { status: 413 });
  }

  return new NextResponse(image, {
    headers: {
      "Content-Type": match[1].toLowerCase(),
      "Content-Length": String(image.byteLength),
      "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
