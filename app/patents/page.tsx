import type { Metadata } from "next";

import { getPatents } from "@/lib/db/queries/patents";
import PatentsPage from "@/components/patents/patents";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Patents | Chemdist Group",
  description:
    "Explore Chemdist Group's patented technologies and intellectual property contributions.",
};

export default async function PatentsRoute() {
  const patents = await getPatents();
  return <PatentsPage patents={patents} />;
}