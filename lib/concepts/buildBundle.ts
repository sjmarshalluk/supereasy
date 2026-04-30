import JSZip from "jszip";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client.ts";
import { assets } from "@/lib/db/schema.ts";
import { getObjectBuffer, putObject } from "@/lib/r2.ts";

interface BundleParts {
  htmlKey: string;
  cssKey: string;
}

export async function buildBundleZip(projectId: string, parts: BundleParts): Promise<Buffer> {
  const zip = new JSZip();
  const [html, css] = await Promise.all([
    getObjectBuffer(parts.htmlKey),
    getObjectBuffer(parts.cssKey),
  ]);
  zip.file("index.html", html);
  zip.file("styles.css", css);

  const projectAssets = await db.select().from(assets).where(eq(assets.projectId, projectId));

  await Promise.all(
    projectAssets.map(async (a) => {
      try {
        const buf = await getObjectBuffer(a.r2Key);
        zip.file(`assets/${a.filename}`, buf);
      } catch {
        // Skip missing assets.
      }
    }),
  );

  return zip.generateAsync({ type: "nodebuffer" });
}

export async function buildAndUploadBundle(
  projectId: string,
  parts: BundleParts,
  bundleKey: string,
): Promise<void> {
  const zipBuffer = await buildBundleZip(projectId, parts);
  await putObject({
    key: bundleKey,
    body: zipBuffer,
    contentType: "application/zip",
    cacheControl: "private, no-cache",
  });
}
