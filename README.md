# DNP Default Filters

A Roam Research extension that applies default linked references filters to daily note pages.

## Configuration

Go to **Settings > Roam Depot > DNP Default Filters** and set:

- **Includes filter** — comma-separated page names to include (e.g. `Queries, Projects`)
- **Removes filter** — comma-separated page names to exclude (e.g. `TODO, Evergreens`)

## Features

### Auto-apply
The extension automatically applies your configured filters to today's daily note page's linked references section. This triggers on Roam load and whenever you navigate to today's DNP (e.g. after a day rollover). Filters are only applied once per day to avoid overwriting any manual filter changes you make.

### Command palette
Use **Cmd+P** (or Ctrl+P) and search for **"DNP Filters: Apply to current page"** to manually apply filters to whatever daily note page you're currently viewing.
