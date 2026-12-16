import Link from "next/link";
import BackupDownloadButton from "@/components/admin/BackupDownloadButton";
import { getBlogs } from "@/lib/db/queries/blogs";
import { getProjectsCount } from "@/lib/db/queries/projects";
import { getSolutionsCount } from "@/lib/db/queries/solutions";
import { getEventsCount } from "@/lib/db/queries/events";
import { getCsrInitiativesCount } from "@/lib/db/queries/csr";
import { getMediaItemsCount } from "@/lib/db/queries/media";
import { getPatentsCount } from "@/lib/db/queries/patents";
import {
  getEnquiries,
  getNewEnquiriesCount,
} from "@/lib/db/queries/enquiries";
import {
  getCountries,
  getFacilities,
  getOffices,
} from "@/lib/db/queries/global-presence";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [
    blogs,
    projectCount,
    solutionCount,
    eventCount,
    csrCount,
    mediaCount,
    patentCount,
    enquiries,
    newEnquiriesCount,
    offices,
    facilities,
    countries,
  ] = await Promise.all([
    getBlogs(),
    getProjectsCount(),
    getSolutionsCount(),
    getEventsCount(),
    getCsrInitiativesCount(),
    getMediaItemsCount(),
    getPatentsCount(),
    getEnquiries(),
    getNewEnquiriesCount(),
    getOffices(),
    getFacilities(),
    getCountries(),
  ]);

  const blogCount = blogs.length;
  const enquiryCount = enquiries.length;
  const officeCount = offices.length;
  const facilityCount = facilities.length;
  const countryCount = countries.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <BackupDownloadButton />
      </div>
      
      <div className="flex flex-wrap gap-4">
        <Link
          href="/admin/enquiries"
          className="block w-56 rounded-lg border border-stone-200 bg-white p-4 hover:border-stone-400"
        >
          <div className="flex items-center justify-between">
            <span className="text-3xl font-semibold">{enquiryCount}</span>
            {newEnquiriesCount > 0 && (
              <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                {newEnquiriesCount} new
              </span>
            )}
          </div>
          <div className="mt-1 text-sm text-stone-600">Enquiries</div>
        </Link>

        <Link
          href="/admin/blogs"
          className="block w-56 rounded-lg border border-stone-200 bg-white p-4 hover:border-stone-400"
        >
          <div className="text-3xl font-semibold">{blogCount}</div>
          <div className="mt-1 text-sm text-stone-600">Blogs</div>
        </Link>

        <Link
          href="/admin/projects"
          className="block w-56 rounded-lg border border-stone-200 bg-white p-4 hover:border-stone-400"
        >
          <div className="text-3xl font-semibold">{projectCount}</div>
          <div className="mt-1 text-sm text-stone-600">Projects</div>
        </Link>

        <Link
          href="/admin/solutions"
          className="block w-56 rounded-lg border border-stone-200 bg-white p-4 hover:border-stone-400"
        >
          <div className="text-3xl font-semibold">{solutionCount}</div>
          <div className="mt-1 text-sm text-stone-600">Solutions</div>
        </Link>

        <Link
          href="/admin/events"
          className="block w-56 rounded-lg border border-stone-200 bg-white p-4 hover:border-stone-400"
        >
          <div className="text-3xl font-semibold">{eventCount}</div>
          <div className="mt-1 text-sm text-stone-600">Events</div>
        </Link>

        <Link
          href="/admin/csr"
          className="block w-56 rounded-lg border border-stone-200 bg-white p-4 hover:border-stone-400"
        >
          <div className="text-3xl font-semibold">{csrCount}</div>
          <div className="mt-1 text-sm text-stone-600">CSR Initiatives</div>
        </Link>

        <Link
          href="/admin/media"
          className="block w-56 rounded-lg border border-stone-200 bg-white p-4 hover:border-stone-400"
        >
          <div className="text-3xl font-semibold">{mediaCount}</div>
          <div className="mt-1 text-sm text-stone-600">Media</div>
        </Link>

        <Link
          href="/admin/patents"
          className="block w-56 rounded-lg border border-stone-200 bg-white p-4 hover:border-stone-400"
        >
          <div className="text-3xl font-semibold">{patentCount}</div>
          <div className="mt-1 text-sm text-stone-600">Patents</div>
        </Link>

        <Link
          href="/admin/offices"
          className="block w-56 rounded-lg border border-stone-200 bg-white p-4 hover:border-stone-400"
        >
          <div className="text-3xl font-semibold">{officeCount}</div>
          <div className="mt-1 text-sm text-stone-600">Offices</div>
        </Link>

        <Link
          href="/admin/facilities"
          className="block w-56 rounded-lg border border-stone-200 bg-white p-4 hover:border-stone-400"
        >
          <div className="text-3xl font-semibold">{facilityCount}</div>
          <div className="mt-1 text-sm text-stone-600">Facilities</div>
        </Link>

        <Link
          href="/admin/countries"
          className="block w-56 rounded-lg border border-stone-200 bg-white p-4 hover:border-stone-400"
        >
          <div className="text-3xl font-semibold">{countryCount}</div>
          <div className="mt-1 text-sm text-stone-600">Global Countries</div>
        </Link>
      </div>
    </div>
  );
}