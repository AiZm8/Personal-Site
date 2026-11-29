export const SITE = {
  name: 'Charles',
  description: 'A software developer who likes small, well-made things.',
  // Forwarded by Porkbun to a personal inbox, so no personal address is on the page.
  email: 'hello@aizm.dev',
  // Placeholder until the repository exists. See README.md, "Before you share it".
  github: 'https://github.com/example',
  resume: '/resume.pdf',
} as const;

// The train line. The order here is the order of travel.
// Three stops until the shrine opens, then four.
export const STOPS = [
  { id: 'home', href: '/', num: '01', en: 'Home', jp: 'ホーム' },
  { id: 'projects', href: '/projects/', num: '02', en: 'Projects', jp: 'プロジェクト' },
  { id: 'about', href: '/about/', num: '03', en: 'About', jp: 'プロフィール' },
] as const;

export type Stop = (typeof STOPS)[number];
export type StopId = Stop['id'];

export const stopById = (id: StopId): Stop => STOPS.find((stop) => stop.id === id) ?? STOPS[0];

/** Which stop a path belongs to. `/projects/anything/` is still the Projects stop. */
export function stopForPath(pathname: string): Stop {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const match = STOPS.filter((stop) => stop.href !== '/').find((stop) => path.startsWith(stop.href));
  return match ?? STOPS[0];
}
