import sys
import json
import asyncio
from datetime import datetime
import os
from playwright.async_api import async_playwright

async def fetch_news():
    print("Starting news fetch...")
    
    fetched_data = {
        "timestamp": datetime.now().isoformat(),
        "sources": []
    }

    try:
        async with async_playwright() as p:
            # Launch browser
            browser = await p.chromium.launch(headless=True)
            
            # --- Source 1: Hacker News (Filtered for AI) ---
            print("Scraping Hacker News (AI Filtered)...")
            try:
                page = await browser.new_page()
                await page.goto("https://news.ycombinator.com")
                hn_articles = []
                rows = await page.query_selector_all('.athing')
                
                # Keywords to strictly filter by
                keywords = ["ai ", "llm", "gpt", "claude", "gemini", "openai", "anthropic", "llama", "model", "inference"]
                
                for row in rows: # Check more rows to find relevant ones
                    title_elem = await row.query_selector('.titleline > a')
                    if title_elem:
                        title = await title_elem.inner_text()
                        link = await title_elem.get_attribute('href')
                        
                        # Strict Filter
                        if any(k in title.lower() for k in keywords):
                            hn_articles.append({"title": title, "link": link})
                            if len(hn_articles) >= 5: break
                
                if not hn_articles:
                    hn_articles.append({"title": "No major AI news on HN frontpage today.", "link": "https://news.ycombinator.com"})

                fetched_data["sources"].append({
                    "name": "Hacker News (AI Only)",
                    "url": "https://news.ycombinator.com",
                    "articles": hn_articles
                })
            except Exception as e:
                print(f"Error scraping Hacker News: {e}")

            # --- Source 2: OpenAI News ---
            print("Scraping OpenAI News...")
            try:
                page = await browser.new_page()
                await page.goto("https://openai.com/news") 
                openai_articles = []
                links = await page.query_selector_all('a') 
                
                for link in links:
                    text = await link.inner_text()
                    href = await link.get_attribute('href')
                    
                    # Filter for recent/relevant blog posts
                    if text and href and len(text) > 10:
                        # Simple heuristic to avoid navigation links
                        if "index" in href or "blog" in href or "news" in href: 
                             # Add unique check
                             if not any(a['link'] == href for a in openai_articles):
                                openai_articles.append({"title": text, "link": href})
                                if len(openai_articles) >= 3: break
                
                if not openai_articles:
                     openai_articles.append({"title": "No recent updates found.", "link": "https://openai.com/news"})

                fetched_data["sources"].append({
                    "name": "OpenAI News",
                    "url": "https://openai.com/news",
                    "articles": openai_articles
                })
            except Exception as e:
                print(f"Error scraping OpenAI: {e}")

            # --- Source 3: Anthropic News ---
            print("Scraping Anthropic News...")
            try:
                page = await browser.new_page()
                await page.goto("https://www.anthropic.com/news") 
                anthropic_articles = []
                # Placeholder selector strategy for Anthropic
                # In robust prod, use specific CSS classes
                links = await page.query_selector_all('a') 
                for link in links:
                     text = await link.inner_text()
                     href = await link.get_attribute('href')
                     if text and href and "news" in href and len(text) > 10:
                         if not any(a['link'] == href for a in anthropic_articles):
                            anthropic_articles.append({"title": text, "link": href})
                            if len(anthropic_articles) >= 3: break
                
                if not anthropic_articles:
                     anthropic_articles.append({"title": "No recent updates found.", "link": "https://www.anthropic.com/news"})

                fetched_data["sources"].append({
                    "name": "Anthropic News",
                    "url": "https://www.anthropic.com/news",
                    "articles": anthropic_articles
                })
            except Exception as e:
                print(f"Error scraping Anthropic: {e}")

            # --- Source 4: Google AI News ---
            print("Scraping Google AI News...")
            try:
                page = await browser.new_page()
                await page.goto("https://blog.google/technology/ai/")
                google_articles = []
                links = await page.query_selector_all('a')
                for link in links:
                    text = await link.inner_text()
                    href = await link.get_attribute('href')
                    # Google blogs usually have specific structure, checking for basic relevance
                    if text and href and len(text) > 15:
                        if "technology/ai" in href and not any(a['link'] == href for a in google_articles):
                             # Clean up title mostly for display
                             clean_text = text.replace('\n', ' ').strip()
                             if len(clean_text) > 10:
                                google_articles.append({"title": clean_text, "link": href})
                                if len(google_articles) >= 3: break
                
                if not google_articles:
                    google_articles.append({"title": "No recent updates found.", "link": "https://blog.google/technology/ai/"})

                fetched_data["sources"].append({
                    "name": "Google AI News",
                    "url": "https://blog.google/technology/ai/",
                    "articles": google_articles
                })
            except Exception as e:
                print(f"Error scraping Google: {e}")

            # --- Source 5: Microsoft AI News ---
            print("Scraping Microsoft AI News...")
            try:
                page = await browser.new_page()
                await page.goto("https://blogs.microsoft.com/ai/")
                ms_articles = []
                links = await page.query_selector_all('.entry-title a') # specific selector for WP sites often works better
                
                # Fallback if specific selector fails
                if not links:
                     links = await page.query_selector_all('a')

                for link in links:
                    text = await link.inner_text()
                    href = await link.get_attribute('href')
                    if text and href and len(text) > 10:
                        if not any(a['link'] == href for a in ms_articles):
                            ms_articles.append({"title": text.strip(), "link": href})
                            if len(ms_articles) >= 3: break
                
                if not ms_articles:
                    ms_articles.append({"title": "No recent updates found.", "link": "https://blogs.microsoft.com/ai/"})

                fetched_data["sources"].append({
                    "name": "Microsoft AI News",
                    "url": "https://blogs.microsoft.com/ai/",
                    "articles": ms_articles
                })
            except Exception as e:
                print(f"Error scraping Microsoft: {e}")

            await browser.close()
            
    except Exception as e:
        print(f"CRITICAL ERROR (Playwright): {e}")
        print("Ensure 'playwright install' has been run.")
        return

    # Ensure .tmp directory exists
    os.makedirs(".tmp", exist_ok=True)
    
    # Save to file
    filename = f".tmp/weekly_scrape_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    with open(filename, "w") as f:
        json.dump(fetched_data, f, indent=2)
    
    print(f"Data saved to {filename}")

def main():
    asyncio.run(fetch_news())

if __name__ == "__main__":
    main()
