import urllib.request
import json

url = "http://localhost:8000/api/partners"
payload = {
    "name": "Partner Test Delta",
    "slug": "partner-test-delta",
    "tracking_id": "delta-20",
    "contact_email": "delta@test.com",
    "commission_rate": 0.1
}

data = json.dumps(payload).encode('utf-8')
headers = {
    "X-User-Id": "debug-admin",
    "X-User-Role": "admin",
    "Content-Type": "application/json"
}

req = urllib.request.Request(url, data=data, headers=headers, method='POST')

try:
    with urllib.request.urlopen(req) as f:
        print(f"Status Code: {f.getcode()}")
        print(f"Response: {f.read().decode('utf-8')}")
except urllib.error.HTTPError as e:
    print(f"HTTP Error: {e.code}")
    print(f"Response Body: {e.read().decode('utf-8')}")
except Exception as e:
    print(f"Other Error: {e}")
