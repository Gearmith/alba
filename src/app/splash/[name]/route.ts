import {
  LAUNCH_BACKGROUND,
  LAUNCH_MARK_SIZE,
  LAUNCH_SCREENS,
} from "@/lib/brand";
import { markImage } from "@/lib/brand-image";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return LAUNCH_SCREENS.map(({ name }) => ({ name }));
}

/** GET /splash/<ancho>x<alto>-<tema>.png: imagen de inicio de iOS. */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/splash/[name]">,
) {
  const { name } = await params;
  const screen = LAUNCH_SCREENS.find((candidate) => candidate.name === name);
  if (!screen) return new Response(null, { status: 404 });
  return markImage({
    width: screen.width,
    height: screen.height,
    markSize: LAUNCH_MARK_SIZE * screen.ratio,
    rounded: true,
    background: LAUNCH_BACKGROUND[screen.theme],
  });
}
