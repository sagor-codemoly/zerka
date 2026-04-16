"use server";

import { Types } from "mongoose";
import { requireRole } from "@/lib/auth/requireRole";
import { connectMongo } from "@/lib/db/mongoose";
import { User } from "@/lib/db/models/User";
import { Profile } from "@/lib/db/models/Profile";
import { GdprConsent } from "@/lib/db/models/GdprConsent";
import type { Role } from "@/types/role";

/**
 * Admin-scope data access. This file MUST ONLY touch User / Profile / GdprConsent.
 * Admins are NOT authorized to read Client / Treatment / Device / Inspection /
 * FunctionalCheck documents, regardless of user intent.
 */

export type AdminUserRow = {
  userId: string;
  email: string;
  role: Role;
  createdAt: string;
  firstName: string;
  lastName: string;
  companyName: string;
  orgNumber: string;
  phone: string;
  address: string;
  city: string;
  clinicName: string;
  managerName: string;
};

export type UserSearchFilters = {
  q?: string;
  city?: string;
  company?: string;
};

function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listAllUsersForAdmin(
  filters: UserSearchFilters = {}
): Promise<AdminUserRow[]> {
  await requireRole(["admin", "superadmin"]);
  await connectMongo();

  const profileMatch: Record<string, unknown> = {};
  const q = (filters.q ?? "").trim();
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    profileMatch.$or = [
      { firstName: rx },
      { lastName: rx },
      { companyName: rx },
      { orgNumber: rx },
      { phone: rx },
      { address: rx },
      { city: rx },
    ];
  }
  if ((filters.city ?? "").trim()) {
    profileMatch.city = new RegExp(escapeRegex(filters.city!.trim()), "i");
  }
  if ((filters.company ?? "").trim()) {
    profileMatch.companyName = new RegExp(
      escapeRegex(filters.company!.trim()),
      "i"
    );
  }

  const profiles = await Profile.find(profileMatch).lean();
  const userIds = profiles.map((p) => p.userId);

  const users = userIds.length
    ? await User.find({ _id: { $in: userIds } }).lean()
    : [];
  const byId = new Map(users.map((u) => [String(u._id), u]));

  return profiles
    .map((p) => {
      const u = byId.get(String(p.userId));
      if (!u) return null;
      return {
        userId: String(u._id),
        email: u.email,
        role: u.role as Role,
        createdAt: u.createdAt ? u.createdAt.toISOString() : "",
        firstName: p.firstName ?? "",
        lastName: p.lastName ?? "",
        companyName: p.companyName ?? "",
        orgNumber: p.orgNumber ?? "",
        phone: p.phone ?? "",
        address: p.address ?? "",
        city: p.city ?? "",
        clinicName: p.clinicName ?? "",
        managerName: p.managerName ?? "",
      };
    })
    .filter((r): r is AdminUserRow => !!r)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getAdminUserDetail(
  userId: string
): Promise<{
  user: AdminUserRow;
  consent: { consentVersion: string; consentedAt: string } | null;
} | null> {
  if (!Types.ObjectId.isValid(userId)) return null;
  await requireRole(["admin", "superadmin"]);
  await connectMongo();

  const [u, p, consent] = await Promise.all([
    User.findById(userId).lean(),
    Profile.findOne({ userId }).lean(),
    GdprConsent.findOne({ userId }).sort({ consentedAt: -1 }).lean(),
  ]);
  if (!u) return null;

  return {
    user: {
      userId: String(u._id),
      email: u.email,
      role: u.role as Role,
      createdAt: u.createdAt ? u.createdAt.toISOString() : "",
      firstName: p?.firstName ?? "",
      lastName: p?.lastName ?? "",
      companyName: p?.companyName ?? "",
      orgNumber: p?.orgNumber ?? "",
      phone: p?.phone ?? "",
      address: p?.address ?? "",
      city: p?.city ?? "",
      clinicName: p?.clinicName ?? "",
      managerName: p?.managerName ?? "",
    },
    consent: consent
      ? {
          consentVersion: consent.consentVersion,
          consentedAt: consent.consentedAt.toISOString(),
        }
      : null,
  };
}

export async function listAllAdmins(): Promise<AdminUserRow[]> {
  await requireRole(["superadmin"]);
  await connectMongo();
  const admins = await User.find({
    role: { $in: ["admin", "superadmin"] },
  }).lean();
  const ids = admins.map((u) => u._id);
  const profiles = ids.length
    ? await Profile.find({ userId: { $in: ids } }).lean()
    : [];
  const byUser = new Map(profiles.map((p) => [String(p.userId), p]));
  return admins
    .map((u) => {
      const p = byUser.get(String(u._id));
      return {
        userId: String(u._id),
        email: u.email,
        role: u.role as Role,
        createdAt: u.createdAt ? u.createdAt.toISOString() : "",
        firstName: p?.firstName ?? "",
        lastName: p?.lastName ?? "",
        companyName: p?.companyName ?? "",
        orgNumber: p?.orgNumber ?? "",
        phone: p?.phone ?? "",
        address: p?.address ?? "",
        city: p?.city ?? "",
        clinicName: p?.clinicName ?? "",
        managerName: p?.managerName ?? "",
      };
    })
    .sort((a, b) => a.email.localeCompare(b.email));
}

export async function searchUsersForAdminPromotion(
  q: string
): Promise<AdminUserRow[]> {
  await requireRole(["superadmin"]);
  if (!q.trim()) return [];
  const all = await listAllUsersForAdmin({ q });
  return all.filter((r) => r.role === "user").slice(0, 20);
}

export async function setUserRole(userId: string, role: Role): Promise<void> {
  if (!Types.ObjectId.isValid(userId)) throw new Error("invalid id");
  const session = await requireRole(["superadmin"]);
  await connectMongo();
  // A superadmin cannot demote themselves
  if (userId === session.user.id && role !== "superadmin") {
    throw new Error("cannot demote self");
  }
  await User.updateOne({ _id: userId }, { $set: { role } });
}
