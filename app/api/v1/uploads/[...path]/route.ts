import { NextResponse } from "next/server";
import { readStoredFile } from "@/lib/storage";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await params;
  const file = await readStoredFile(segments);

  if (!file) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: "文件不存在" } },
      { status: 404 },
    );
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    headers: {
      "Content-Type": file.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
