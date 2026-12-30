/** The languages the book can be read in. */
export type Lang = 'en' | 'es';

/** One achievement within a job. */
export interface Highlight {
  /** Handwritten margin note: the number, and what it measures. */
  figure: string;
  note: string;
  text: string;
}

/** One position held; each takes a chapter of two facing pages. */
export interface Job {
  slug: string;
  company: string;
  role: string;
  place: string;
  dates: string;
  highlights: Highlight[];
}

/** Related skills under one heading. */
export interface SkillGroup {
  name: string;
  items: string[];
}

/** A featured project, printed on a page of its own. */
export interface Project {
  slug: string;
  name: string;
  url: string;
  text: string;
  tools: string[];
}

/** A degree, course or certificate. */
export interface Study {
  title: string;
  school: string;
  dates: string;
}

/** One way to get in touch. Served by the Netlify function, never bundled. */
export interface ContactLink {
  label: string;
  text: string;
  url: string;
}

/** Interface wording, separate from the CV itself. */
export interface Labels {
  chapter: string;
  contents: string;
  profile: string;
  skills: string;
  projects: string;
  education: string;
  contact: string;
  /** Shown when the contact details cannot be loaded. */
  contactFailed: string;
  colophon: string;
  colophonText: string[];
  cover: string;
  backCover: string;
  exLibris: string;
  titlePage: string;
  hint: string;
  visit: string;
  next: string;
  previous: string;
  page: string;
  of: string;
  language: string;
  sound: string;
  restart: string;
  opens: string;
}

/** Everything printed in the book, in one language, except the contact details. */
export interface BookContent {
  /** One entry per printed line. */
  name: string[];
  title: string;
  place: string;
  /** One entry per paragraph. */
  profile: string[];
  jobs: Job[];
  skills: SkillGroup[];
  projects: Project[];
  education: Study[];
  labels: Labels;
}
