# DNP Default Filters

A Roam Research extension that applies default linked references filters to daily note pages.

## Configuration

Go to **Settings > Roam Depot > DNP Default Filters** and set:

- **Includes filter** — comma-separated page names to include (e.g. `Queries, Projects`)
- **Removes filter** — comma-separated page names to exclude (e.g. `TODO, Evergreens`)
- **Auto-apply on navigation** — toggle automatic filter application on/off (on by default)

## Features

### Auto-apply
When enabled, the extension automatically applies your configured filters to any daily note page's linked references section — both on Roam load (for today's DNP) and whenever you navigate to a DNP. Filters are merged with any existing ones on the page (no duplicates), and only applied once per DNP per session to avoid overwriting manual changes.

### Command palette
Use **Cmd+P** (or Ctrl+P) and search for **"DNP Filters: Apply to current page"** to manually apply filters to whatever daily note page you're currently viewing. This also merges with existing filters.
