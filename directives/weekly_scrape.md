# Directive: Weekly AI Digest

## Goal
Scrape major AI news sites and compile a digest for the user.

## Schedule
Weekly, Mondays at 8:00 AM.
`cron "0 8 * * 1"`

## Inputs
None

## Output
- Raw data saved to `.tmp/weekly_scrape_<timestamp>.json`
- Summary digest (via subsequent summarizer step)

## Procedure
1.  **Scrape Data**: Run `execution/news_fetcher.py`.
    - This script visits Hacker News, OpenAI Blog, and Anthropic Newsroom.
    - It extracts headlines and links.
    - Data is saved to `.tmp/`.
2.  **Verify**: Check that a new JSON file was created in `.tmp/`.
