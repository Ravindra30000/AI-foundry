import os
import json
import google.generativeai as genai
from dotenv import load_dotenv

# Load from apps/ai-gateway/.env specifically
dotenv_path = os.path.join(os.path.dirname(__file__), "..", "apps", "ai-gateway", ".env")
load_dotenv(dotenv_path, override=True)

api_key = os.environ.get("GEMINI_API_KEY")
model_name = os.environ.get("GEMINI_MODEL", "models/gemini-2.5-flash")
genai.configure(api_key=api_key)

AGENT_TOOLS = [
    {
        "name": "get_user_readiness_score",
        "description": (
            "Fetches the user's current AI readiness composite score, level, "
            "and confidence interval. Call this to ground advice."
        ),
        "parameters": {
            "type": "OBJECT",
            "properties": {},
            "required": []
        }
    }
]

print("Initializing model...")
model = genai.GenerativeModel(
    model_name=model_name,
    tools=AGENT_TOOLS
)

print("Starting chat...")
chat = model.start_chat(enable_automatic_function_calling=False)

print("Sending message...")
response = chat.send_message("What is my current readiness score?")

print("Parts structure:")
for i, part in enumerate(response.candidates[0].content.parts):
    print(f"Part {i}: {type(part)}")
    if part.function_call:
        print(f"  Function Call: {part.function_call.name} with args {dict(part.function_call.args)}")
        
        # Execute tool / Send response
        print("Sending function response back...")
        response = chat.send_message(
            genai.protos.Content(
                parts=[
                    genai.protos.Part(
                        function_response=genai.protos.FunctionResponse(
                            name="get_user_readiness_score",
                            response={"result": "Composite Score: 78.4/100 | Level: L3 (Practitioner) | 95% CI: [75.0, 81.8]"}
                        )
                    )
                ]
            )
        )
        print("Final response:", response.text)
    else:
        print(f"  Text: {part.text}")
