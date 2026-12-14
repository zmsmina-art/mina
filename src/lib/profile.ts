/** Shared public identity. Keep visible biography and metadata in agreement. */
export const profile = {
  name: "Mina Mankarious",
  url: "https://minamankarious.com",
  id: "https://minamankarious.com/#person",
  title: "Mina Mankarious — Founder of Olunix & Creator of Vantage",
  role: "Founder of Olunix & Creator of Vantage",
  description:
    "Mina Mankarious is the founder of Olunix and creator of Vantage. He builds products and growth systems for founders and runs the Deal Partner program at Boardy. Based in Toronto, Canada.",
  education: "Studying Automotive Engineering Technology at McMaster University; expected completion December 2026.",
  updatedAt: "2026-11-13",
  // Last profile metadata edit. Google ProfilePage requires a full DateTime.
  updatedAtDateTime: "2026-11-15T15:42:49Z",
  email: "mina@olunix.com",
  portrait: "https://minamankarious.com/headshot.webp",
  linkedin: "https://www.linkedin.com/in/mina-mankarious",
  github: "https://github.com/zmsmina-art",
  vantage: "https://olunix.com/vantage/",
} as const;

/** The same public identity links used in metadata and the media kit. */
export const publicProfiles = [
  { name: "Olunix", label: "Founder profile", url: "https://olunix.com/founder/" },
  { name: "LinkedIn", label: "mina-mankarious", url: profile.linkedin },
  { name: "GitHub", label: "zmsmina-art", url: profile.github },
  { name: "X", label: "@minamankarious", url: "https://x.com/minamankarious" },
  { name: "YouTube", label: "@Mankariouss", url: "https://www.youtube.com/@Mankariouss" },
  { name: "Medium", label: "mankarious", url: "https://mankarious.medium.com/" },
  { name: "Substack", label: "minamankarious", url: "https://minamankarious.substack.com" },
  { name: "Crunchbase", label: "Mina Mankarious", url: "https://www.crunchbase.com/person/mina-mankarious" },
] as const;

/** A single, crawlable portrait identity shared by the person and profile pages. */
export const portraitSchema = {
  "@type": "ImageObject",
  "@id": `${profile.url}/#primaryimage`,
  url: profile.portrait,
  contentUrl: profile.portrait,
  encodingFormat: "image/webp",
  width: 900,
  height: 1200,
  caption: profile.name,
  representativeOfPage: true,
};

export const personSchema = {
  "@type": "Person",
  "@id": profile.id,
  name: profile.name,
  givenName: "Mina",
  familyName: "Mankarious",
  url: profile.url,
  description: profile.description,
  jobTitle: ["Founder of Olunix", "Deal Partner Program Manager at Boardy"],
  mainEntityOfPage: { "@id": `${profile.url}/about#profilepage` },
  image: portraitSchema,
  homeLocation: { "@type": "Place", name: "Toronto, Ontario, Canada" },
  worksFor: [
    { "@type": "Organization", name: "Boardy", url: "https://boardy.ai" },
    { "@id": "https://olunix.com/#organization" },
  ],
  affiliation: {
    "@type": "CollegeOrUniversity",
    name: "McMaster University",
    url: "https://www.mcmaster.ca",
    description: profile.education,
  },
  sameAs: [
    ...publicProfiles.map((item) => item.url),
    "https://www.wikidata.org/wiki/Q138001904",
  ],
};

export const organizationSchema = {
  "@type": "Organization",
  "@id": "https://olunix.com/#organization",
  name: "Olunix",
  url: "https://olunix.com",
  founder: { "@id": profile.id },
};

export const vantageSchema = {
  "@type": "SoftwareApplication",
  "@id": "https://olunix.com/#vantage",
  name: "Vantage by Olunix",
  url: profile.vantage,
  description:
    "A positioning product that helps founders turn an idea into a clear market narrative and messaging playbook.",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  creator: { "@id": profile.id },
  provider: { "@id": "https://olunix.com/#organization" },
};
