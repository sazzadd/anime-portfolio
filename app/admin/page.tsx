import AdminConsole from "@/components/AdminConsole";
import { hasAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  return <AdminConsole initiallyAuthed={hasAdminSession()} />;
}
