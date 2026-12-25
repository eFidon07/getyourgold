import { readUpload } from "@/lib/store";

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const image = await readUpload((await params).file);
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/webp",
      // File names are unique per upload, so they never change.
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
