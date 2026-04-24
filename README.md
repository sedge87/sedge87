# Insight Dashboard

A lightweight, browser-based dashboard for exploring uploaded CSV files.

## What it does

- Upload a CSV file and parse it directly in the browser.
- Auto-generate KPI cards (rows, columns, missing values, numeric summary).
- Surface key insights such as ranges, top categories, and missing-data rate.
- Display a data preview table.
- Build automatic distribution and trend charts.

## Run locally

Because this is a static app, you can open `index.html` directly in a browser.

For a local server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Notes

- Best with clean CSVs that include header names in the first row.
- The CSV parser is intentionally simple (comma-delimited, basic quoted values).
