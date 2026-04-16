import { redirect } from "next/navigation";
import { getSession } from "./getSession";
import type { Role } from "@/types/role";

export async function requireSession() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  return session;
}

export async function requireRole(allowed: Role[]) {
  const session = await requireSession();
  if (!allowed.includes(session.user.role)) {
    redirect("/home");
  }
  return session;
}
