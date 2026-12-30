# Bookfolio

Alex Sebastian Mamani Acurio's CV as a book you can page through, in Spanish and English.

- **Edit the CV:** `src/app/content/content.es.constant.ts` and `content.en.constant.ts`. Keep both in step.
- **Edit the contact details:** change `contact.json`, then run `pnpm contact` to encrypt them into `netlify/functions/contact/sealed.mjs`. `contact.json` holds a list of `{ label, text, url }` under `en` and another under `es`. The key is `CONTACT_KEY` in `.env`. Neither file is in git, so keep a copy of both.
- **Change the page order:** `buildPages()` in `src/app/book/book.helper.ts`. Odd positions are left-hand pages, and the total must be even.
- **Change how pages look:** `src/app/page/`. The book, the page turn and the controls are in `src/app/book/`.

Turn pages with the arrow keys, the buttons or a swipe. Every page has its own link, such as `/#invian` or `/#contact`.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/app/book/` | The book: state, page order, page turn and controls |
| `src/app/page/` | How each kind of page looks |
| `src/app/content/` | The CV in both languages, and its types |
| `src/app/contact/` | Loading the contact details |
| `src/app/sound/` | The sound of turning pages |
| `netlify/functions/contact/` | Decrypts the contact details on the server |
| `scripts/` | Encrypts the contact details |

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Publishing to Netlify

`netlify.toml` holds the build settings, so connecting the repository in Netlify needs no configuration. To upload by hand instead, run `pnpm build` and drop `dist/bookfolio/browser` onto Netlify.

Set `CONTACT_KEY` in the site's environment variables, with the value from `.env`. A Netlify function uses it to serve the contact details, so they need a deploy from the repository or the Netlify CLI: a folder dropped onto Netlify, or `ng serve`, shows a message instead. Use `netlify dev` to see them locally.

`/en` and `/es` open the book in that language.
