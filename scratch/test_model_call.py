import os
import google.generativeai as genai
from dotenv import load_dotenv

# Load from apps/ai-gateway/.env specifically
dotenv_path = os.path.join(os.path.dirname(__file__), "..", "apps", "ai-gateway", ".env")
load_dotenv(dotenv_path, override=True)

api_key = os.environ.get("GEMINI_API_KEY")
print("API Key loaded (length):", len(api_key) if api_key else "None")
print("Key preview:", api_key[:10] + "..." if api_key else "None")

genai.configure(api_key=api_key)

try:
    print("Testing gemini-2.5-flash...")
    model = genai.GenerativeModel("models/gemini-2.5-flash")
    res = model.generate_content("Hello! Give me a 3 word reply.")
    print("Response:", res.text)
except Exception as e:
    print("API Error occurred:", e)
