"use client";

import { useEffect, useRef } from "react";
import { Customsection } from "@/app/CustomSection";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";

const VIDEO_SRC = "/videos/42x-how-it-works.mp4";
const POSTER = "/videos/42x-how-it-works-poster.jpg";

/**
 * Homepage "how it works" film (20 s, silent, 2:1).
 * The file is only requested when the section is near the viewport, and it
 * never autoplays for visitors who ask for reduced motion or data saving:
 * they see the poster instead.
 */
export default function HowItWorksVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection?.saveData === true;
    if (reduced || saveData) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!video.getAttribute("src")) video.src = VIDEO_SRC;
          void video.play().catch(() => undefined);
        } else {
          video.pause();
        }
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <Customsection id="how-it-works">
      <div className="px-5 py-12 sm:px-10 sm:py-15">
        <SectionHeader
          badge="How it works"
          title={
            <>
              From your first search to{" "}
              <span className="bg-gradient-to-r from-[#00B4FF] to-[#7B3DFF] bg-clip-text text-transparent">
                your first SAP project
              </span>
            </>
          }
        />
        <Reveal className="mt-8 sm:mt-10">
          <div className="relative rounded-2xl bg-gradient-to-br from-[#00B4FF]/60 via-[#5b8cff]/30 to-[#7B3DFF]/60 p-px shadow-[0_0_80px_-16px_rgba(91,140,255,0.55)] sm:rounded-3xl">
            <video
              ref={ref}
              muted
              loop
              playsInline
              preload="none"
              poster={POSTER}
              disablePictureInPicture
              disableRemotePlayback
              aria-label="Animation: search for an SAP course in Pune, find 42X Academy on J.M. Road or online, choose from five SAP tracks, work on a capstone project with a 1-on-1 mentor, and book a free session."
              className="block aspect-[2/1] w-full rounded-2xl bg-[#F5F5FA] object-cover sm:rounded-3xl"
            />
          </div>
        </Reveal>
      </div>
    </Customsection>
  );
}
