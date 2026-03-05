import requests
import json

BASE_URL = "http://localhost:8000"

def test_conversion_flow():
    print("1. Fetching current analytics...")
    r = requests.get(f"{BASE_URL}/analytics")
    data = r.json()
    print(f"Initial Analytics: {data}")
    
    print("\n2. Fetching emails to find a quote request...")
    r = requests.get(f"{BASE_URL}/emails")
    emails = r.json()
    
    quote_emails = [e for e in emails if e.get('intent') == 'quote-request' and e.get('folder') == 'inbox']
    if not quote_emails:
        print("No quote requests found. Creating dummy data is outside scope, but let's check sent items.")
        quote_emails = [e for e in emails if e.get('intent') == 'quote-request']
        
    if not quote_emails:
        print("Still no quotes found.")
        return

    target_email = quote_emails[0]
    print(f"Target email ID: {target_email['id']} (folder: {target_email.get('folder')})")

    print("\n3. Updating metadata to mark as deal...")
    metadata = {
        "is_deal": True,
        "intent": "quote-request",
        "sentiment": 9.0,
        "threadSummary": "Deal closed successfully."
    }
    r = requests.post(f"{BASE_URL}/emails/{target_email['id']}/metadata", json=metadata)
    print(f"Update response: {r.json()}")

    print("\n4. Fetching updated analytics...")
    r = requests.get(f"{BASE_URL}/analytics")
    updated_data = r.json()
    print(f"Updated Analytics: {updated_data}")
    
    if updated_data['conversion_rate'] > 0:
        print("\nSUCCESS: Conversion rate is now > 0%!")
    else:
        print("\nFAILURE: Conversion rate is still 0%. check if the email was in 'inbox' folder.")

if __name__ == "__main__":
    test_conversion_flow()
