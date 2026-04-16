import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/getSession";
import { getUnsignedUploadParams } from "@/lib/cloudinary/server";

export const runtime = "nodejs";

export async function POST() {
  const session = await getSession();
  if (!session?.user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const params = getUnsignedUploadParams(session.user.id);
  return NextResponse.json(params);
}
