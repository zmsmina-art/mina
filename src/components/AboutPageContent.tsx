/* eslint-disable @next/next/no-html-link-for-pages -- Redesigned article routes are standalone HTML documents and require full navigation. */
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
const timeline = [
  {
    date: "2024 — now",
    name: "Olunix",
    role: "Founder",
    text: "Started as GrowByte Media and renamed Olunix. Built Vantage as a positioning product that puts the work directly into founders’ hands.",
  },
  {
    date: "2026 — now",
    name: "Boardy",
    role: "Deal Partner Program Manager",
    text: "Running onboarding, relationships, and activation across the Deal Partner network. Previously a Deal Partner, January–May 2026.",
  },
  {
    date: "Education",
    name: "McMaster University",
    role: "Automotive Engineering Technology",
    text: "Studying Automotive Engineering Technology, with expected completion in December 2026. An education in systems, constraints, and understanding how things actually work.",
  },
  {
    date: "2025 — now",
    name: "Hope Bible Church",
    role: "Ministry intern",
    text: "Serving in Oakville. Faith shapes how I think about work, ambition, and what a life is for.",
  },
  {
    date: "2022 — 2024",
    name: "Milton Toyota",
    role: "Customer Service Attendant",
    text: "Two years in frontline operations. A practical education in listening, communicating, and showing up consistently.",
  },
];
export default function AboutPageContent() {
  return (
    <main id="main-content" className="mm-about-page">
      <section className="mm-about-hero mm-wrap">
        <div>
          <p className="mm-eyebrow">A little context</p>
          <h1>
            A builder.
            <br />A believer.
            <br />
            <em>A work in progress.</em>
          </h1>
          <p className="mm-lede">
            I’m Mina Mankarious, founder of Olunix and creator of Vantage. Born in Egypt,
            raised in Canada, and usually somewhere between a new idea and
            figuring out how to make it real.
          </p>
        </div>
        <figure className="mm-about-photo">
          <Image
            src="/headshot.webp"
            alt="Portrait of Mina Mankarious, founder of Olunix"
            width={900}
            height={1200}
            priority
            sizes="(max-width:700px) 75vw, 30vw"
          />
          <figcaption>Mina Mankarious · Toronto, Canada.</figcaption>
        </figure>
      </section>
      <section className="mm-story mm-wrap">
        <p className="mm-eyebrow">The story so far</p>
        <div className="mm-story-body">
          <h2>
            I’ve always liked
            <br />
            <em>taking things apart.</em>
          </h2>
          <p>
            First it was machines. Then it was the way people make decisions.
            Eventually, I realised the work I wanted to do lived somewhere
            between the two.
          </p>
          <p>
            I moved from Egypt to Canada when I was eight. Learning to find my
            feet in a new place taught me to listen, adapt, and look at things
            from more than one angle. Those instincts have stayed with me.
          </p>
          <p>
            I’m studying Automotive Engineering Technology at McMaster University and expect to finish in December 2026.
            Engineering gave me a way to think in systems.
            Marketing made me think harder about the people inside them.
          </p>
          <blockquote>
            Good ideas deserve
            <br />
            to become <em>real things.</em>
          </blockquote>
          <p>
            In September 2024, I started GrowByte Media, working with automotive
            dealerships and dental offices. We renamed it Olunix when we found
            our focus in AI startups. The problem was often the same: a
            strong product, without a clear way to explain why it mattered.
          </p>
          <p>
            Vantage grew out of that work. I wanted founders to be able to work
            through their positioning themselves, with something more useful
            than another blank document. So I built it.
          </p>
          <p>
            Today, I’m the Deal Partner Program Manager at Boardy. I run
            onboarding, relationships, and activation across the Deal Partner
            network, helping founders find the right people.
          </p>
          <p>
            You can find more about my work on{" "}
            <a href="https://olunix.com/founder/">Olunix’s founder page</a> and my{" "}
            <a href="/articles">writing here</a> and on{" "}
            <a href="https://mankarious.medium.com/">Medium</a>.
          </p>
          <p>
            For a short biography, photographs, and official profile links,
            visit the <Link href="/media">media kit</Link>.
          </p>
          <p>
            Outside of work, faith is a real part of my life. I serve as a
            ministry intern at Hope Bible Church in Oakville. It keeps bringing
            me back to a useful question: what is all of this building actually
            for?
          </p>
          <a
            href="/articles/grounded-before-you-reach"
            className="mm-text-link"
          >
            A few thoughts on that <ArrowUpRight size={18} />
          </a>
        </div>
      </section>
      <figure className="mm-event-photo mm-wrap">
        <Image
          src="/mina-networking-event.webp"
          alt="Mina Mankarious in conversation at a networking event"
          width={2048}
          height={1366}
          sizes="(max-width:700px) 94vw, 90vw"
        />
        <figcaption>Mina Mankarious at a networking event.</figcaption>
      </figure>
      <section className="mm-timeline-section mm-wrap">
        <div>
          <p className="mm-eyebrow">Work &amp; life</p>
          <h2>
            Different chapters.
            <br />
            <em>One through line.</em>
          </h2>
        </div>
        <div className="mm-timeline">
          {timeline.map((item) => (
            <article key={item.name}>
              <span>{item.date}</span>
              <div>
                <h3>{item.name}</h3>
                <p className="mm-timeline-role">{item.role}</p>
                <p>{item.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
