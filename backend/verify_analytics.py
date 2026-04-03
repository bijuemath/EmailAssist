import requests
import json

BASE_URL = "http://localhost:8000"

def verify():
    print("Fetching emails...")
    r = requests.get(f"{BASE_URL}/emails")
    emails = r.json()
    
    # Find an inbox quote request
    quotes = [e for e in emails if e.get('intent') == 'quote-request' and e.get('folder') == 'inbox']
    
    if not quotes:
        print("No inbox quote requests. Finding any quote request.")
        quotes = [e for e in emails if e.get('intent') == 'quote-request']
        
    if not quotes:
        print("No quote requests found.")
        return

    target = quotes[0]
    print(f"Updating ID: {target['id']}")
    
    # Update as a deal
    r = requests.post(f"{BASE_URL}/emails/{target['id']}/metadata", json={
        "is_deal": True
    })
    print(f"Update response: {r.json()}")
    
    # Check analytics
    r = requests.get(f"{BASE_URL}/analytics")
    stats = r.json()
    print(f"Updated Analytics: {stats}")
    
    if stats['conversion_rate'] > 0:
        print("SUCCESS!")
    else:
        print("FAILURE!")

if __name__ == "__main__":
    verify()
