import argparse
import glob
import json
import os
from datetime import datetime
from openai import OpenAI
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def get_openai_client():
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        print("Error: OPENAI_API_KEY not found in .env")
        return None
    return OpenAI(api_key=api_key)

def summarize_weekly():
    print("Generating Weekly AI Digest...")
    
    # Find latest scrape file
    list_of_files = glob.glob('.tmp/weekly_scrape_*.json')
    if not list_of_files:
        print("No scrape data found in .tmp/")
        return

    latest_file = max(list_of_files, key=os.path.getctime)
    print(f"Reading from {latest_file}")
    
    with open(latest_file, 'r') as f:
        data = json.load(f)
        
    client = get_openai_client()
    if not client:
        return

    # Prepare prompt
    news_content = json.dumps(data)
    prompt = (
        f"You are an expert AI news editor. Summarize the following AI news data into a 'Weekly AI Digest'. "
        f"Make it a 5-minute read. Format it nicely with Markdown.\n"
        f"CRITICAL: You MUST create exactly these 5 distinct sections with H2 or H3 headers: "
        f"'Hacker News (AI)', 'OpenAI', 'Anthropic', 'Google', and 'Microsoft'. "
        f"If a source has no news, explicitly state 'No major updates this week' under its header. "
        f"\n\nData: {news_content}"
    )

    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7
        )
        summary_text = response.choices[0].message.content
        print("\n" + summary_text + "\n")
        
        # Save summary to file
        output_dir = ".tmp/summaries"
        os.makedirs(output_dir, exist_ok=True)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        output_file = f"{output_dir}/weekly_{timestamp}.json"
        
        output_data = {
            "type": "weekly",
            "date": datetime.now().isoformat(),
            "content": summary_text
        }
        
        with open(output_file, 'w') as f:
            json.dump(output_data, f, indent=2)
        print(f"Summary saved to {output_file}")
            
    except Exception as e:
        print(f"Error calling OpenAI API: {e}")

def summarize_monthly():
    print("Generating Monthly Trend Report...")
    
    list_of_files = glob.glob('.tmp/weekly_scrape_*.json')
    if not list_of_files:
        print("No scrape data found in .tmp/")
        return
        
    all_data = []
    for filename in list_of_files:
        with open(filename, 'r') as f:
            all_data.append(json.load(f))
            
    client = get_openai_client()
    if not client:
        return

    prompt = (
        f"You are an expert AI analyst. Analyze the following news data from the past month and create a 'Monthly Trend Report'.\n"
        f"CRITICAL: You must extract exactly 3 key updates for EACH of these providers: OpenAI, Google, Anthropic, Microsoft.\n"
        f"Also include a 'Tools' section with 3 key updates.\n"
        f"Format the output as a valid JSON object with the following structure:\n"
        f"{{\n"
        f"  'OpenAI': [{{'title': '...', 'description': '...', 'link': '...'}}],\n"
        f"  'Google': [...],\n"
        f"  'Anthropic': [...],\n"
        f"  'Microsoft': [...],\n"
        f"  'Tools': [...]\n"
        f"}}\n"
        f"Risk of hallucination: Do not make up updates. If insufficient data, use a generic 'No major updates' placeholder.\n\n"
        f"Data: {str(all_data)[:15000]}"
    )

    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            response_format={"type": "json_object"}
        )
        summary_text = response.choices[0].message.content
        print("\n" + summary_text + "\n")
        
        # Save summary to file
        output_dir = ".tmp/summaries"
        os.makedirs(output_dir, exist_ok=True)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        output_file = f"{output_dir}/monthly_{timestamp}.json"
        
        # Parse content as JSON before saving wrapper
        content_json = json.loads(summary_text)

        output_data = {
            "type": "monthly_structured",
            "date": datetime.now().isoformat(),
            "content": content_json
        }
        
        with open(output_file, 'w') as f:
            json.dump(output_data, f, indent=2)
        print(f"Summary saved to {output_file}")

    except Exception as e:
        print(f"Error calling OpenAI API: {e}")

    except Exception as e:
        print(f"Error calling OpenAI API: {e}")

def main():
    parser = argparse.ArgumentParser(description="Summarize AI News")
    parser.add_argument('--mode', choices=['weekly', 'monthly'], default='weekly', help='Summary mode')
    args = parser.parse_args()

    if args.mode == 'weekly':
        summarize_weekly()
    elif args.mode == 'monthly':
        summarize_monthly()

if __name__ == "__main__":
    main()
