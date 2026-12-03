# User guide

For available features and development status, see the [README](../README.md).
To run your own instance, follow the [developer guide](developer-guide.md#setup).

## First visit

1. Open your instance, or `http://localhost:8080` for the default local stack.
   The page checks its API connection and shows a welcome message on success.
2. Your first visit uses light mode regardless of the operating system theme.
   Tab to **Dark theme** and activate it with the keyboard to switch.
3. Reload the page. Your explicit theme choice should persist. Switch back to
   light with the same control.

The interface is English. The theme choice is a browser cookie, not an account
setting; clearing cookies restores light mode. Invalid saved values also use light.
User-entered research content can retain its original language.

## Connection errors and recovery

A failed request or invalid API response shows an error and a retry control.
Retry after the API becomes available. Persistent failures need an operator to
check the [public API URL and CORS settings](configuration.md#diagnostics).

To exercise recovery on your own disposable local instance:

1. Run `docker compose stop api`, then reload the page; an error should appear.
2. Run `docker compose start api` and wait for the service to become healthy.
3. Activate retry. The welcome message should return without changing your theme.

Review-workflow tutorials will accompany their implemented features; this
walkthrough does not create or migrate a review.
