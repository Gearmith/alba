import { APP_ICONS, markSvg } from "@/lib/brand";
import { markImage } from "@/lib/brand-image";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ name: "alba.svg" }, ...APP_ICONS.map(({ name }) => ({ name }))];
}

/** GET /icons/<nombre>: el logo como SVG o PNG, dibujado al compilar. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/icons/[name]">,
) {
  const { name } = await params;
  if (name === "alba.svg") {
    return new Response(markSvg(64), {
      headers: { "Content-Type": "image/svg+xml" },
    });
  }
  const icon = APP_ICONS.find((candidate) => candidate.name === name);
  if (!icon) return new Response(null, { status: 404 });
  return markImage({
    width: icon.size,
    height: icon.size,
    markSize: icon.size,
    rounded: !icon.square,
  });
}
