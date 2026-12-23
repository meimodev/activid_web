import type { Metadata } from "next";
import { cookies } from "next/headers";
import { isProjectionEditor } from "@/lib/mapalus-projection-session";
import { LANGUAGE_COOKIE } from "./copy";
import { ProjectionPage } from "./ProjectionPage";
import { loadProjection } from "./store";
import "./projection.css";

const title = "Mapalus: financial projection / proyeksi keuangan";
const description =
  "Three-year projection for the Mapalus services: food, groceries, laundry and intercity rides. Change any assumption and see the cash need, break-even and payback.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website" },
  // Internal financials: reachable by link, kept out of search results.
  robots: { index: false, follow: false },
};

export default async function FinancialProjectionPage() {
  // Cookies first: this marks the page as per-request, so a build does not read the database.
  const jar = await cookies();
  const [saved, canEdit] = await Promise.all([loadProjection(), isProjectionEditor()]);
  const language = jar.get(LANGUAGE_COOKIE)?.value === "id" ? "id" : "en";
  return <ProjectionPage saved={saved} canEdit={canEdit} initialLanguage={language} />;
}
