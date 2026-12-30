# Bookfolio

Alex Sebastian Mamani Acurio's CV as a book you can page through, in Spanish and English.

- **Edit the CV:** `src/app/core/content/content.es.constant.ts` and `content.en.constant.ts`. Keep both in step.
- **Edit the contact details:** change `contact.json`, then run `pnpm contact` to encrypt them into `netlify/functions/contact/sealed.mjs`. `contact.json` holds a list of `{ label, text, url }` under `en` and another under `es`. The key is `CONTACT_KEY` in `.env`. Neither file is in git, so keep a copy of both.
- **Change the page order:** `buildPages()` in `src/app/core/book/book.helper.ts`. Odd positions are left-hand pages, and the total must be even.
- **Change how pages look:** `src/app/ui/organisms/book-page/`. The page turn is in `src/app/ui/organisms/book/`, the controls in `src/app/ui/organisms/control-bar/`.

Turn pages with the arrow keys, the buttons or a swipe. Every page has its own link, such as `/en/invian` or `/es/contact`.

## Where things are

The UI follows atomic design: each level only builds on the ones above it in this table. Only the page reads state; everything below it takes inputs and emits outputs.

| Folder | What it holds |
| --- | --- |
| `src/app/ui/atoms/` | Control button, icon, dotted inline list |
| `src/app/ui/molecules/` | Language switch, page turner, book tools |
| `src/app/ui/organisms/` | The book, one printed page, the control bar |
| `src/app/ui/templates/` | Layout of desk and controls, and swipes |
| `src/app/ui/pages/` | The reader: connects the state to the UI |
| `src/app/core/book/` | State and page order |
| `src/app/core/content/` | The CV in both languages, and its types |
| `src/app/core/contact/` | Loading the contact details |
| `src/app/core/sound/` | The sound of turning pages |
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

`/en` and `/es` open the book in that language. A bare address uses the reader's last choice, or else Spanish on a Spanish system and English on any other.
