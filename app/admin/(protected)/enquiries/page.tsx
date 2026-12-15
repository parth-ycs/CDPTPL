import { getEnquiries } from "@/lib/db/queries/enquiries";
import EnquiriesClient from "@/components/admin/enquiries/EnquiriesClient";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const enquiries = await getEnquiries();
  return <EnquiriesClient initialEnquiries={enquiries} />;
}