"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

export const QUIZ_PATH = "/sap-module-finder";

/** Link to the SAP module finder that records where the click came from. */
export default function QuizLink({
  from,
  className,
  children,
}: {
  from: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={QUIZ_PATH}
      className={className}
      onClick={() => trackEvent("quiz_teaser_click", { quiz: "sap_module_finder", from })}
    >
      {children}
    </Link>
  );
}
