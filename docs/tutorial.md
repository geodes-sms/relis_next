# First-run tutorial

This walkthrough covers the functionality currently available. It uses the local
Compose instance from [getting started](getting-started.md), with default ports.
No account or research dataset is needed.

1. Open [ReLiS Next](http://localhost:8080). Wait for the connection check. Confirm
   that the welcome message appears and that the first visit uses the light theme.
2. Tab to **Dark theme** and activate it. Confirm that the page changes to dark.
   Reload the page: your selection should persist. Switch back to light if desired.
3. To try the error/recovery flow on your own local instance, run
   `docker compose stop api`, then reload the page. The connection check should
   show an error. This stops only this Compose project's API.
4. Run `docker compose start api`. Once it is healthy, activate the page's retry
   control. The welcome message should return without changing your theme choice.

If a result differs, use [troubleshooting](troubleshooting.md). The
[user guide](user-guide.md) explains the controls; the
[local stack guide](local-stack.md) explains the services behind them.

Systematic review tutorials will accompany the corresponding implemented
workflows. The current page cannot create or migrate a review.
