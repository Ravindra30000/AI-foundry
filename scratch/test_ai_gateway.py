import requests
import json

url = "http://localhost:8001/internal/ai/generate-roadmap"
headers = {
    "Authorization": "Bearer super-secret-service-token-change-me",
    "Content-Type": "application/json"
}
payload = {
    "user_id": "00000000-0000-0000-0000-000000000000",
    "previous_score": 42,
    "new_score": 47,
    "weakest_dimension": "Foundations",
    "completed_challenge": "Secure Data Parser"
}

try:
    response = requests.post(url, headers=headers, json=payload)
    print("STATUS:", response.status_code)
    print("RESPONSE:", json.dumps(response.json(), indent=2))
except Exception as e:
    print("ERROR:", e)
