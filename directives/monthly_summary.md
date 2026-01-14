# Directive: Monthly Trend Report

## Goal
Analyze the past month's scraped data and generate a trend report.

## Schedule
Monthly, end of month (28th-31st) at 5:00 PM.
`cron "0 17 28-31 * *"`

## Inputs
- `.tmp/weekly_scrape_*.json` files from the past month.

## Output
- "Monthly Trend Report" (Markdown/Text).

## Procedure
1.  **Summarize**: Run `execution/summarizer.py --mode monthly`.
    - This script aggregates data from `.tmp/`.
    - It uses an LLM to identify trends.
    - It outputs a report.
2.  **Verify**: Check the generated report for quality.
