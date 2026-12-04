"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { NAV_LINKS } from "@/components/Navbar";
import { CTAButton } from "@/components/CTAButton";
import { CTAS } from "@/lib/cta";
import { cn } from "@/lib/utils";



export default function FloatingNavbar() {
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 80;
      setVisible(next);
      if (!next) setOpen(false);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={cn(
        "fixed inset-x-0 top-4 z-50 flex justify-center px-4 transition-all duration-300",
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none -translate-y-3 opacity-0",
      )}
      aria-hidden={!visible}
      // inert: hidden navbar links must not be keyboard-focusable
      inert={!visible}
    >
      <div
        className={cn(
          "relative w-full max-w-[1250px]",
          visible && "pointer-events-auto",
        )}
      >
        <div className="flex h-12 w-full items-center justify-between gap-2 rounded-lg border border-white/12 bg-black/75 px-3 shadow-[0_8px_28px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:px-5">
          <Link
            href="/"
            aria-label="42X Academy home"
            className="flex shrink-0 items-center px-1.5"
          >
            <Image
              src="/logo-42x.png"
              alt=""
              width={73}
              height={30}
              className="h-6 w-auto"
            />
          </Link>

          <nav className="hidden flex-1 items-center justify-center gap-5 px-4 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-[13px] text-white/75 transition-colors hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <CTAButton
            cta={CTAS.contact}
            src="header"
            variant="gradient"
            size="sm"
            className="hidden h-8 px-3 md:inline-flex"
          />

          <button
            type="button"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-white md:hidden"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>

        {open ? (
          <div className="mt-2 rounded-lg border border-white/12 bg-black/90 p-3 shadow-[0_8px_28px_rgba(0,0,0,0.5)] backdrop-blur-xl md:hidden">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="rounded-md px-3 py-2 text-sm text-white/85 hover:bg-white/5"
                  onClick={() => setOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <CTAButton
                cta={CTAS.contact}
                src="header-menu"
                variant="primary"
                size="sm"
                className="mt-2 w-full"
                onClick={() => setOpen(false)}
              />
            </nav>
          </div>
        ) : null}
      </div>
    </div>
  );
}
