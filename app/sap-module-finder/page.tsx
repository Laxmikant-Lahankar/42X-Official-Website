import { Customsection } from "@/app/CustomSection";
import { JsonLd } from "@/components/JsonLd";
import ModuleFinder from "@/components/ModuleFinder";
import ModuleFinderGuide from "@/components/ModuleFinderGuide";
import { breadcrumbSchema, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Which SAP Module Is Right for You? Free 2-Minute Quiz",
  description:
    "FICO, MM, SD, EWM, ABAP or BASIS? Play 3 quick levels about your background, interests and how you learn, and get your best-fit SAP module.",
  path: "/sap-module-finder",
});

export default function SapModuleFinderPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-black text-white">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Courses", path: "/courses" },
          { name: "SAP Module Finder", path: "/sap-module-finder" },
        ])}
      />
      <Customsection className="min-h-[calc(100vh-4rem)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[min(560px,100%)] -translate-x-1/2 rounded-full bg-[#1749a8]/20 blur-[120px]"
        />
        <ModuleFinder />
      </Customsection>
      <Customsection>
        <ModuleFinderGuide />
      </Customsection>
    </div>
  );
}
