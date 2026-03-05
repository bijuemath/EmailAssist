import os
import requests
import json

# Pasting the key for testing if env var not set, or use provided key from previous turns
API_KEY = os.getenv("OPENROUTER_API_KEY")

def debug_embeddings():
    if not API_KEY:
        print("Error: OPENROUTER_API_KEY not found.")
        return

    url = "https://openrouter.ai/api/v1/embeddings"
    headers = {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "AI Email Builder Diagnostic"
    }
    
    # Try a few different models
    models = ["openai/text-embedding-3-small", "baai/bge-small-en-v1.5"]
    
    for model in models:
        print(f"\n--- Testing model: {model} ---")
        payload = {
            "model": model,
            "input": ["Hello world"]
        }
        
        response = requests.post(url, headers=headers, json=payload)
        print(f"Status Code: {response.status_code}")
        try:
            data = response.json()
            print(f"Response: {json.dumps(data, indent=2)}")
            if "data" in data and len(data["data"]) > 0:
                print(f"SUCCESS: Received embedding of length {len(data['data'][0]['embedding'])}")
            else:
                print("FAILURE: No embedding data in response.")
        except Exception as e:
            print(f"Error parsing JSON: {str(e)}")
            print(f"Raw Response: {response.text}")

if __name__ == "__main__":
    debug_embeddings()
