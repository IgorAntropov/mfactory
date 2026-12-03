import { getPreviewAsset } from "@/entities/catalog/index.server";

function byteRange(header: string, size: number) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return null;

  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;

  return start <= end ? { start, end } : null;
}

export async function GET(request: Request, { params }: RouteContext<"/catalog-preview/[...asset]">) {
  const { asset } = await params;
  const file = await getPreviewAsset(asset.join("/"));
  if (!file) return new Response(null, { status: 404 });

  const length = file.bytes.length;
  const headers = new Headers({
    "Content-Type": file.contentType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-store",
  });
  const range = request.headers.get("range");
  if (!range) {
    headers.set("Content-Length", String(length));
    return new Response(file.bytes, { headers });
  }

  const part = byteRange(range, length);
  if (!part) {
    headers.set("Content-Range", `bytes */${length}`);
    return new Response(null, { status: 416, headers });
  }

  const { start, end } = part;
  headers.set("Content-Range", `bytes ${start}-${end}/${length}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(file.bytes.subarray(start, end + 1), { status: 206, headers });
}
