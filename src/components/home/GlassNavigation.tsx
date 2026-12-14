import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import GlassSculpture from "./GlassSculpture";
import "./glass-navigation.css";

const destinations = [
  { id: "work", label: "Work", href: "/work" },
  { id: "writing", label: "Writing", href: "/articles" },
  { id: "about", label: "About", href: "/about" },
] as const;

export default function GlassNavigation() {
  return (
    <div className="mm-glass-stage">
      <div className="mm-glass-art" aria-hidden="true">
        <GlassSculpture />
      </div>

      <Image
        className="mm-glass-monogram"
        src="/monogram.svg"
        alt=""
        width={320}
        height={160}
        unoptimized
        draggable={false}
        aria-hidden="true"
      />

      <nav className="mm-glass-nav" aria-label="Explore">
        {destinations.map((destination) => (
          <Link
            className={"mm-glass-link mm-glass-link-" + destination.id}
            href={destination.href}
            key={destination.id}
          >
            {destination.label} <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        ))}
      </nav>
    </div>
  );
}
