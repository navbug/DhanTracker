import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";

const uploadSchema = z.object({
  filename: z.string().min(1).max(200),
  contentType: z.string().regex(/^image\/(jpeg|jpg|png|webp|gif)$/),
});

/**
 * PUT /api/upload
 * Returns a presigned URL for direct browser upload to Cloudflare R2
 * (S3-compatible). Keeps binary data out of our API server entirely.
 */
export async function PUT(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();

    const parsed = uploadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid file type or filename" },
        { status: 400 }
      );
    }

    const { filename, contentType } = parsed.data;

    const accountId = process.env.R2_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    const bucket = process.env.R2_BUCKET_NAME;
    const publicBase = process.env.R2_PUBLIC_URL?.replace(/\/+$/, "");

    if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicBase) {
      // In dev without R2 configured, return a mock URL
      if (process.env.NODE_ENV === "development") {
        const mockUrl = `https://placeholder.dhan-tracker.dev/screenshots/${user.id}/${Date.now()}-${filename}`;
        return NextResponse.json({
          success: true,
          data: {
            uploadUrl: null, // No actual upload in dev without R2
            publicUrl: mockUrl,
            note: "R2 not configured — using placeholder URL in dev",
          },
        });
      }
      return NextResponse.json(
        { success: false, error: "Storage not configured" },
        { status: 503 }
      );
    }

    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const { getSignedUrl } = await import("@aws-sdk/s3-request-presigner");

    const s3 = new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
      // R2 doesn't support the SDK's default added checksums on presigned PUTs
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    });

    // Key: screenshots/userId/timestamp-random.ext — scoped per user
    const ext = filename.split(".").pop() ?? "jpg";
    const key = `screenshots/${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 }); // 5 min
    const publicUrl = `${publicBase}/${key}`;

    return NextResponse.json({
      success: true,
      data: { uploadUrl, publicUrl },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }
}
