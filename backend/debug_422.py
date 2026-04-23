import requests
import json

url = "http://localhost:8000/api/partners"
payload = {
    "name": "Partner Test Beta",
    "slug": "partner-test-beta",
    "tracking_id": "beta-20",
    "contact_email": "beta@test.com",
    "commission_rate": 0.1
}

# We need to simulate the headers that the proxy sends
# X-User-Id, X-User-Role
headers = {
    "X-User-Id": "debug-admin",
    "X-User-Role": "admin",
    "Content-Type": "application/json"
}

response = requests.post(url, json=payload, headers=headers)
print(f"Status Code: {response.status_code}")
print(f"Response: {response.json()}")
