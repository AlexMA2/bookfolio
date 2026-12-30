import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { BookFacade } from './core/book/book.facade';

const CONTACT = [{ label: 'Email', text: 'a@example.com', url: 'mailto:a@example.com' }];

describe('App', () => {
  beforeEach(() => {
    // jsdom has no matchMedia; report a wide screen.
    window.matchMedia = () =>
      ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }) as never;
    vi.restoreAllMocks();
    localStorage.clear();
    window.fetch = vi.fn(async () => Response.json({ en: CONTACT, es: CONTACT }));
    history.replaceState(null, '', '/');
  });

  async function render() {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const press = async (key: string) => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key }));
      await fixture.whenStable();
    };
    return { fixture, host, press, facade: TestBed.inject(BookFacade) };
  }

  it('starts closed, with only the cover reachable', async () => {
    const { host, facade } = await render();
    expect(facade.visible()).toEqual([0]);
    expect(host.querySelectorAll('app-book-page:not([inert])').length).toBe(1);
  });

  it('turns with the arrow keys and records the page in the URL', async () => {
    const { host, press, facade } = await render();
    await press('ArrowRight');
    await press('ArrowRight');
    expect(facade.visible()).toEqual([3, 4]);
    expect(host.querySelectorAll('.leaf.turned').length).toBe(2);
    expect(location.pathname).toBe('/en/contents');
  });

  it('opens at the page named in the URL', async () => {
    history.replaceState(null, '', '/es/invian');
    const { facade } = await render();
    expect(facade.lang()).toBe('es');
    expect(facade.pages()[facade.page()].slug).toBe('invian');
  });

  it('puts the system language in a bare address', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('es-PE');
    await render();
    expect(location.pathname).toBe('/es');
  });

  it('jumps from the table of contents', async () => {
    const { fixture, host, facade } = await render();
    host.querySelector<HTMLAnchorElement>('a[href="/en/contact"]')!.click();
    await fixture.whenStable();
    expect(facade.pages()[facade.page()].slug).toBe('contact');
  });

  it('reveals the contact details only once their page is reached', async () => {
    const { host, facade } = await render();
    expect(fetch).not.toHaveBeenCalled();
    facade.goTo(facade.pages().findIndex((p) => p.slug === 'contact'));
    await vi.waitFor(() =>
      expect(host.querySelector('.contacts a[href^="mailto:"]')).not.toBeNull(),
    );
  });

  it('says so when the contact details cannot be loaded, then tries again', async () => {
    const { host, facade } = await render();
    const contact = facade.pages().findIndex((p) => p.slug === 'contact');
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 500 }));
    facade.goTo(contact);
    await vi.waitFor(() => expect(host.querySelector('.contact [role="status"]')).not.toBeNull());
    facade.goTo(0);
    await vi.waitFor(() => expect(host.querySelectorAll('.leaf.turned').length).toBe(0));
    facade.goTo(contact);
    await vi.waitFor(() => expect(host.querySelector('.contacts a')).not.toBeNull());
    expect(host.querySelector('.contact [role="status"]')).toBeNull();
  });

  it('opens in the language of the link, then follows the reader', async () => {
    history.replaceState(null, '', '/en/invian');
    const { facade } = await render();
    expect(facade.lang()).toBe('en');
    expect(facade.pages()[facade.page()].slug).toBe('invian');
    facade.setLang('es');
    expect(location.pathname).toBe('/es/invian');
  });

  it('remembers that the sound is off', async () => {
    const { fixture, host } = await render();
    const button = host.querySelector<HTMLButtonElement>('.tool[aria-pressed]')!;
    expect(button.getAttribute('aria-pressed')).toBe('true');
    button.click();
    await fixture.whenStable();
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(localStorage.getItem('bookfolio-sound')).toBe('off');
  });

  it('switches language without losing the page', async () => {
    const { fixture, host, facade } = await render();
    facade.goTo(5);
    facade.setLang('es');
    await fixture.whenStable();
    expect(facade.page()).toBe(5);
    expect(document.documentElement.lang).toBe('es');
    expect(host.textContent).toContain('Perfil Profesional');
  });
});
