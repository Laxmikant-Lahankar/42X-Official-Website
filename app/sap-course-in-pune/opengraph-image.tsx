import { OG_SIZE, renderOgCard } from "@/lib/og";

export const alt = "SAP course in Pune at 42X Academy";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOgCard({
    kicker: "Classroom on J.M. Road, Pune",
    title: "SAP Course in Pune",
    subtitle: "FICO, MM, SD, EWM, ABAP and BASIS with 1-on-1 mentorship. Also live online.",
  });
}
