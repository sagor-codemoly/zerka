import { requireRole } from "@/lib/auth/requireRole";
import { listAllAdmins } from "@/lib/actions/admin";
import { AdminsTable } from "@/components/admin/AdminsTable";
import { AddAdminDialog } from "@/components/admin/AddAdminDialog";

export default async function AdminsPage() {
  const session = await requireRole(["superadmin"]);
  const admins = await listAllAdmins();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-ios-label">Admins</h1>
        <AddAdminDialog />
      </div>
      <AdminsTable admins={admins} currentUserId={session.user.id} />
    </div>
  );
}
