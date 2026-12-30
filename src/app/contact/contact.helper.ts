import { ContactLink, Lang } from '../content/content.model';

/** Asks the Netlify function for the contact details; the site's own files do not hold them. */
export async function fetchContact(): Promise<Record<Lang, ContactLink[]>> {
  const response = await fetch('/.netlify/functions/contact');
  if (!response.ok) throw new Error(`Contact details unavailable: ${response.status}`);
  return response.json();
}
