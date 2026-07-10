import google.generativeai as genai
import sys

print("google-generativeai version:", genai.__version__)

try:
    # Test proto structures
    content = genai.protos.Content()
    part = genai.protos.Part()
    fn_response = genai.protos.FunctionResponse()
    print("Successfully instantiated genai.protos Content, Part, and FunctionResponse!")
except Exception as e:
    print("Error instantiating protos:", e)
    sys.exit(1)
