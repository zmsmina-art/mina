import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import "./signature-portrait.css";

export default function SignaturePortrait() {
  return (
    <div className="mm-identity">
      <div className="mm-photo-atmosphere" aria-hidden="true" />

      <figure className="mm-photo-plane mm-photo-plane-candid">
        <Link href="/articles" className="mm-photo-surface" aria-label="Writing">
          <Image
            src="/mina-candid-thinking.webp"
            alt="Mina listening at a gathering"
            fill
            sizes="(min-width: 1440px) 156px, (min-width: 801px) 14vw, 1px"
          />
          <span className="mm-photo-caption">Writing <ArrowUpRight size={13} aria-hidden="true" /></span>
        </Link>
      </figure>

      <figure className="mm-photo-plane mm-photo-plane-main">
        <Link href="/about" className="mm-photo-surface" aria-label="About">
          <Image
            src="/headshot.webp"
            alt="Mina Mankarious"
            fill
            sizes="(min-width: 1440px) 366px, (min-width: 801px) 32vw, 1px"
          />
          <span className="mm-photo-caption">About <ArrowUpRight size={13} aria-hidden="true" /></span>
        </Link>
      </figure>

      <figure className="mm-photo-plane mm-photo-plane-event">
        <Link href="/work" className="mm-photo-surface" aria-label="Work">
          <Image
            src="/mina-networking-event.webp"
            alt="Mina in conversation at a networking event"
            fill
            sizes="(min-width: 1440px) 288px, (min-width: 801px) 25vw, 1px"
          />
          <span className="mm-photo-caption">Work <ArrowUpRight size={13} aria-hidden="true" /></span>
        </Link>
      </figure>
    </div>
  );
}
