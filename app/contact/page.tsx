import Contact from "@/components/contact/contact";
import { getContactOffices, getContactSettings } from "@/lib/db/queries/contact";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getContactSettings();
  const offices = await getContactOffices();

  return <Contact settings={settings} offices={offices} />;
}