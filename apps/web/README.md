# ReLiS web application

Next.js App Router frontend with React and Tailwind. Run pnpm --filter ./apps/web dev
from the application root. Read the [development guide](../../docs/developer-guide.md)
for setup, API URLs, configuration, and verification. Current UI is a connectivity
smoke page; domain feature routes remain future implementation work under the required structure.

The current shell is English-only and supports light/dark themes. Light is the
default independently of OS settings. The shared theme toggle persists an explicit
browser choice in a validated cookie so the server renders the chosen theme.
