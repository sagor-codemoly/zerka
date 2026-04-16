import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth/getSession";
import { isAdminRole } from "@/types/role";
import { listAllUsersForAdmin } from "@/lib/actions/admin";
import { buildUsersCsv } from "@/lib/csv/exportUsers";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session?.user || !isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const url = new URL(request.url);
  const rows = await listAllUsersForAdmin({
    q: url.searchParams.get("q") ?? undefined,
    city: url.searchParams.get("city") ?? undefined,
    company: url.searchParams.get("company") ?? undefined,
  });
  const csv = buildUsersCsv(rows);
  const today = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="zerka-anvandare-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
