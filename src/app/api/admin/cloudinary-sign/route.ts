import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApiSession } from "@/lib/admin-auth";

const signBodySchema = z.object({
  folder: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9/_-]+$/)
    .max(80)
    .optional(),
});

function isConfiguredValue(val: string | undefined): val is string {
  return Boolean(
    val &&
      val.trim().length > 0 &&
      !val.includes("your-cloud-name") &&
      !val.includes("your-cloudinary")
  );
}

export async function POST(req: Request) {
  try {
    const { errorResponse } = await requireAdminApiSession();
    if (errorResponse) return errorResponse;

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (
      !isConfiguredValue(cloudName) ||
      !isConfiguredValue(apiKey) ||
      !isConfiguredValue(apiSecret)
    ) {
      return NextResponse.json(
        {
          error:
            "Cloudinary credentials are not configured in environment variables yet. Paste an image URL or upload after configuring CLOUDINARY_* env vars.",
          configured: false,
        },
        { status: 503 }
      );
    }

    const rawBody = await req.json().catch(() => ({}));
    const parsed = signBodySchema.safeParse(rawBody);
    const folder =
      parsed.success && parsed.data.folder
        ? parsed.data.folder
        : "jaydhanmasale/ingredients";

    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto
      .createHash("sha1")
      .update(paramsToSign)
      .digest("hex");

    return NextResponse.json({
      cloudName,
      apiKey,
      timestamp,
      folder,
      signature,
    });
  } catch (error) {
    console.error("Failed to sign Cloudinary upload:", error);
    return NextResponse.json(
      { error: "Unable to sign upload request" },
      { status: 500 }
    );
  }
}
