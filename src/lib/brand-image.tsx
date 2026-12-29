import { ImageResponse } from "next/og";
import { markSvg } from "@/lib/brand";

type MarkImage = {
  width: number;
  height: number;
  markSize: number;
  rounded: boolean;
  background?: string;
};

/** PNG con el logo centrado. Se dibuja al compilar. */
export function markImage({
  width,
  height,
  markSize,
  rounded,
  background = "transparent",
}: MarkImage) {
  const mark = Buffer.from(markSvg(markSize, rounded)).toString("base64");
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          background,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- va dentro de una imagen, no de una página */}
        <img
          src={`data:image/svg+xml;base64,${mark}`}
          alt=""
          width={markSize}
          height={markSize}
        />
      </div>
    ),
    { width, height },
  );
}
