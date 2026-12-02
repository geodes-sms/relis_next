# User guide

ReLiS Next is under development. The current interface checks the connection to
its API and provides a theme preference. It does not yet offer sign-in, project
creation, paper import, screening, quality assessment, extraction, or reporting.
The [feature backlog](https://github.com/geodes-sms/relis_next/issues) describes
planned work; an issue is not evidence that a feature is available.

## Connection status

On opening the application, the page requests the API health endpoint. It shows
a loading state, then the welcome message when a valid response arrives. A failed
request or invalid response produces an error state with a retry control. Retry
after the API is available again. Persistent errors need an operator to check
the service and public API address; see [troubleshooting](troubleshooting.md).

## Appearance and language

The interface is exclusively English. On your first visit it uses the light
theme, including when your operating system prefers dark. Use the header's
**Dark theme** toggle to switch themes. You can reach it with Tab and activate it
with the keyboard.

Your explicit choice is saved in this browser for later visits. Clearing cookies
restores the default light theme. This is a browser preference; it is not an
account setting. Research content entered in future features can retain its
original language.

For a guided first visit, follow the [tutorial](tutorial.md). To run your own local
instance, start with [getting started](getting-started.md).
