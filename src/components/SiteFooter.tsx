/* eslint-disable @next/next/no-html-link-for-pages -- All routes share ordinary document navigation. */
import { profile } from "@/lib/profile";
import { Brand } from "./SiteNav";

export default function SiteFooter() {
  return (
    <footer className="od-footer">
      <div className="od-inner">
        <Brand />
        <div className="od-credit">
          <p>© {new Date().getFullYear()} mina mankarious <span>·</span> Toronto</p>
          <nav aria-label="Social links">
            <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="https://x.com/minamankarious" target="_blank" rel="noopener noreferrer">X</a>
          </nav>
        </div>
        <nav aria-label="Footer">
          <a href="/media">Media kit</a>
          <a href="/newsletter">Newsletter</a>
          <a href="/positioning-grader">Positioning Grader</a>
          <a href="/book">Book a call</a>
          <a href="/privacy">Privacy</a>
        </nav>
      </div>
    </footer>
  );
}
