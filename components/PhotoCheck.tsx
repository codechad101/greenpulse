"use client";

import { useRef, useState } from "react";
import { measureGreen } from "@/lib/greenness";

const LONGEST_SIDE = 480;

export default function PhotoCheck() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [result, setResult] = useState<{ share: number } | { problem: string }>();

  async function check(file: File) {
    try {
      const photo = await createImageBitmap(file);
      const scale = Math.min(1, LONGEST_SIDE / Math.max(photo.width, photo.height));
      const width = Math.max(1, Math.round(photo.width * scale));
      const height = Math.max(1, Math.round(photo.height * scale));
      const context = canvas.current!.getContext("2d", { willReadFrequently: true })!;
      Object.assign(canvas.current!, { width, height });
      context.drawImage(photo, 0, 0, width, height);
      const image = context.getImageData(0, 0, width, height);
      setResult({ share: measureGreen(image.data) });
      context.putImageData(image, 0, 0);
    } catch {
      setResult({ problem: "This file could not be read as a photo." });
    }
  }

  const measured = result !== undefined && "share" in result;
  return (
    <section className="section">
      <h3>Photo check</h3>
      <p className="soft">
        Measures how much of a photo is green, as a rough way to compare photos of the same tree over
        time. It is a colour measurement and not a diagnosis. The photo stays on this device.
      </p>
      <label className="button">
        Choose a photo
        <input
          type="file"
          accept="image/*"
          className="hidden-input"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) check(file);
          }}
        />
      </label>
      <div role="status">
        {result && (
          <p>
            {measured ? (
              <>
                <strong>{Math.round(result.share * 100)}% of the photo is green.</strong> The rest is
                faded below.
              </>
            ) : (
              result.problem
            )}
          </p>
        )}
      </div>
      <canvas ref={canvas} className="photo" hidden={!measured} />
    </section>
  );
}
