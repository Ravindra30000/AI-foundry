import requests
import json

base_url = "http://localhost:8001"
headers = {
    "Authorization": "Bearer super-secret-service-token-change-me",
    "Content-Type": "application/json"
}

# 1. Create a thread
print("--- Creating Thread ---")
thread_payload = {
    "user_id": "d8e22156-9771-4293-85a8-8a1832a153db",
    "title": "Agentic Loop Test Discussion"
}
try:
    res = requests.post(f"{base_url}/mentor/threads", headers=headers, json=thread_payload)
    print("Thread Creation Status:", res.status_code)
    thread_data = res.json()
    if res.status_code != 200:
        print("Error details:", thread_data)
        exit(1)
    print("Thread ID:", thread_data.get("id"))
    thread_id = thread_data.get("id")
except Exception as e:
    print("Failed to create thread:", e)
    exit(1)

# 2. Post a message requesting user score (should trigger tool call: get_user_readiness_score)
print("\n--- Posting Message & Streaming SSE ---")
msg_payload = {
    "user_id": "d8e22156-9771-4293-85a8-8a1832a153db",
    "text": "What is my current readiness score?"
}

try:
    url = f"{base_url}/mentor/threads/{thread_id}/messages"
    with requests.post(url, headers=headers, json=msg_payload, stream=True) as response:
        print("Response Status:", response.status_code)
        for line in response.iter_lines():
            if line:
                decoded_line = line.decode('utf-8')
                print(decoded_line)
except Exception as e:
    print("Streaming request failed:", e)
