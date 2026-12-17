# Demo Playwright + TypeScript

Test automation framework met Playwright en TypeScript, opgezet volgens de Playwright best practices:
Page Object Model, custom fixtures, herbruikbare helpers, environment-configuratie, API-tests en een
Azure DevOps pipeline met sharding.

Demo-applicaties: [saucedemo.com](https://www.saucedemo.com) (UI) en
[jsonplaceholder](https://jsonplaceholder.typicode.com) (API).

## Snel starten

```powershell
npm ci
npx playwright install
Copy-Item .env.example .env.local
npm test
```

## Projectstructuur

```
├── azure-pipelines.yml          # CI: quality → tests (sharded) → samengevoegd HTML-rapport
├── pipelines/templates/         # Herbruikbare pipeline-stappen (Node, cache, browsers)
├── env/
│   ├── .env.dev                 # Niet-geheime settings per omgeving (wél in git)
│   └── .env.staging
├── .env.example                 # Template voor .env.local (secrets, NIET in git)
├── playwright.config.ts         # Projects (setup, browsers, mobile, api), reporters, retries
├── src/
│   ├── config/                  # env.ts (laden + valideren env vars), constants.ts
│   ├── pages/                   # Page Objects (BasePage + 1 class per pagina)
│   ├── components/              # Herbruikbare UI-componenten (header, ...)
│   ├── fixtures/                # Custom `test` met page objects & API clients als fixtures
│   ├── api/                     # API clients (ApiClient basis + 1 class per resource)
│   ├── helpers/                 # Prijs/tekst-formattering, sortering, datums, testdata, retry, logger
│   └── data/                    # Statische testdata (users, producten)
└── tests/
    ├── setup/auth.setup.ts      # Logt 1x in en bewaart de sessie (.auth/user.json)
    ├── ui/                      # UI-tests
    └── api/                     # API-tests
```

## Environment variables

Volgorde (eerste waarde wint):

1. Echte environment variables (bv. Azure DevOps pipeline variables / variable groups)
2. `.env.local` – persoonlijke overrides en secrets, staat in `.gitignore`
3. `env/.env.<TEST_ENV>` – settings per omgeving, in git

| Variabele      | Verplicht | Uitleg                           |
| -------------- | --------- | -------------------------------- |
| `TEST_ENV`     | nee       | `dev` (default) of `staging`     |
| `BASE_URL`     | ja        | URL van de webapp                |
| `API_BASE_URL` | ja        | URL van de API                   |
| `APP_USERNAME` | ja        | Gebruiker voor login (secret)    |
| `APP_PASSWORD` | ja        | Wachtwoord (secret)              |
| `HEADLESS`     | nee       | `false` om de browser te zien    |
| `LOG_LEVEL`    | nee       | `debug`, `info`, `warn`, `error` |

Ontbreekt een verplichte variabele, dan stopt de run meteen met een duidelijke foutmelding.
Een nieuwe omgeving toevoegen = een bestand `env/.env.<naam>` aanmaken en het type in `src/config/env.ts` uitbreiden.

## Scripts

| Commando                  | Wat                                               |
| ------------------------- | ------------------------------------------------- |
| `npm test`                | Alle tests, alle projecten                        |
| `npm run test:chromium`   | Enkel Chromium (+ setup)                          |
| `npm run test:api`        | Enkel API-tests                                   |
| `npm run test:smoke`      | Enkel tests met tag `@smoke`                      |
| `npm run test:regression` | Enkel tests met tag `@regression`                 |
| `npm run test:staging`    | Tegen staging                                     |
| `npm run test:ui`         | Playwright UI mode (aanrader tijdens ontwikkelen) |
| `npm run test:debug`      | Playwright Inspector                              |
| `npm run report`          | Laatste HTML-rapport openen                       |
| `npm run codegen`         | Locators/acties opnemen                           |
| `npm run check`           | Typecheck + ESLint + Prettier                     |

## Conventies / best practices

- **Importeer `test` en `expect` altijd uit `@fixtures/index`**, niet uit `@playwright/test`.
  Zo krijg je page objects als fixture: `async ({ inventoryPage }) => { ... }`.
- **Locators**: bij voorkeur user-facing (`getByRole`, `getByPlaceholder`, `getByText`), anders
  `getByTestId` (`data-test` attribuut, ingesteld in de config). Geen CSS/XPath op styling-classes.
- **Page objects** bevatten locators en acties, géén business-assertions; die staan in de tests.
- **Web-first assertions** (`await expect(locator).toHaveText(...)`) – die wachten automatisch.
  Methodes als `allTextContents()` wachten níet: eerst `toHaveCount(...)` of een andere assertion.
- **Nooit `page.waitForTimeout()`** (ESLint blokkeert het), en geen `test.only` (CI faalt erop).
- **Testisolatie**: elke test start met een verse browsercontext; testdata via `dataFactory` (faker).
- **Login 1x** in het `setup`-project, hergebruikt via `storageState`. Tests die uitgelogd moeten
  starten gebruiken `test.use({ storageState: { cookies: [], origins: [] } })`.
- **Tags**: `@smoke`, `@regression`, `@e2e`, `@mobile` (= draait ook op het `mobile-chrome` project).
- **`test.step()`** voor leesbare rapporten in lange flows.
- ESLint `no-floating-promises` vangt vergeten `await`s – de nr. 1 oorzaak van flaky tests.

## Azure DevOps

1. Maak in **Pipelines → Library** een variable group `playwright-secrets` met `APP_USERNAME` en
   `APP_PASSWORD` (zet het wachtwoord op _secret_) en geef de pipeline toegang.
2. Maak een nieuwe pipeline op basis van `azure-pipelines.yml`.
3. Bij een manuele run kies je omgeving, browser-project, tag-filter en aantal shards.

Resultaten:

- **Tests-tab**: JUnit-resultaten per shard.
- **Artifact `playwright-report`**: samengevoegd HTML-rapport van alle shards.
- **Artifact `test-artifacts-*`** (enkel bij falen): traces, screenshots en video's.
  Open een trace met `npx playwright show-trace <trace.zip>` of via https://trace.playwright.dev.

Triggers: push/PR op `main` en een nightly run op weekdagen om 03:00 UTC.
