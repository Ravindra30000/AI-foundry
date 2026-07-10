import logging
import uuid
import json
import re
from datetime import datetime, timezone
from typing import Optional, List
from fastapi import FastAPI, Depends, HTTPException, status, Header, Path, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from sqlalchemy import text

import google.generativeai as genai
from database import get_db
import config

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("ai_gateway")

# Configure Gemini API
if config.GEMINI_API_KEY:
    genai.configure(api_key=config.GEMINI_API_KEY)
    logger.info("Gemini API configured successfully.")
else:
    logger.warning("GEMINI_API_KEY is missing from configuration!")

app = FastAPI(
    title="AI Foundry Gateway Service",
    version="v1.0"
)

# Authentication dependency for internal BFF requests
def verify_service_token(authorization: str = Header(None)):
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization header missing"
        )
    
    parts = authorization.split(" ")
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authorization format. Must be 'Bearer <token>'"
        )
    
    token = parts[1]
    if token != config.SERVICE_SECRET:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden: Invalid service token"
        )

# =========================================================================
# Pydantic Schemas
# =========================================================================

class ThreadCreate(BaseModel):
    user_id: str
    title: str
    artifact_id: Optional[str] = None

class MessageInput(BaseModel):
    user_id: str
    text: Optional[str] = None
    content: Optional[str] = None  # Support both text and content

class OptimizationInput(BaseModel):
    prompt: str

class GenerationInput(BaseModel):
    description: str

class RAGInput(BaseModel):
    question: str
    context: Optional[str] = None

class EmbedInput(BaseModel):
    text: str

class HolisticScoreInput(BaseModel):
    artifact_id: str
    submission_text: str

class RoadmapInput(BaseModel):
    user_id: str
    previous_score: float
    new_score: float
    weakest_dimension: str
    completed_challenge: str

# =========================================================================
# Agent Tools Declaration for Gemini Function Calling
# =========================================================================

AGENT_TOOLS = [
    {
        "name": "get_user_readiness_score",
        "description": (
            "Fetches the user's current AI readiness composite score, level, "
            "and confidence interval from the database. Call this to ground "
            "advice in the user's actual measured capability."
        ),
        "parameters": {
            "type": "OBJECT",
            "properties": {},
            "required": []
        }
    },
    {
        "name": "get_weakest_dimensions",
        "description": (
            "Returns the user's 3 lowest-scoring capability dimensions with their "
            "scores. Use this to recommend targeted improvement areas."
        ),
        "parameters": {
            "type": "OBJECT",
            "properties": {},
            "required": []
        }
    },
    {
        "name": "get_latest_artifact",
        "description": (
            "Retrieves the user's most recently submitted artifact — the solution "
            "text and AI review result. Use this to give feedback grounded in what "
            "the user actually submitted."
        ),
        "parameters": {
            "type": "OBJECT",
            "properties": {},
            "required": []
        }
    },
    {
        "name": "suggest_next_challenge",
        "description": (
            "Given the user's current score profile, suggests the single best "
            "next challenge they should work on for maximum capability gain."
        ),
        "parameters": {
            "type": "OBJECT",
            "properties": {
                "weakest_dimension": {
                    "type": "STRING",
                    "description": "The name of the weakest capability dimension."
                }
            },
            "required": ["weakest_dimension"]
        }
    }
]

def execute_tool_call(tool_name: str, tool_args: dict, user_id: str, db: Session) -> str:
    """
    Dispatcher: runs the requested tool and returns a string result
    that gets fed back to Gemini as the tool response.
    """
    try:
        if tool_name == "get_user_readiness_score":
            score_row = db.execute(
                text("SELECT composite, ci_low, ci_high, level FROM readiness.scores WHERE profile_id = :uid"),
                {"uid": user_id}
            ).fetchone()
            if score_row:
                return (
                    f"Composite Score: {float(score_row.composite):.1f}/100 | "
                    f"Level: {score_row.level} | "
                    f"95% CI: [{float(score_row.ci_low):.1f}, {float(score_row.ci_high):.1f}]"
                )
            return "No score recorded yet (cold start). Score: 50.0, Level: L1 (Exploring)"

        elif tool_name == "get_weakest_dimensions":
            snap = db.execute(
                text("SELECT dna FROM readiness.snapshots WHERE profile_id = :uid ORDER BY created_at DESC LIMIT 1"),
                {"uid": user_id}
            ).fetchone()
            if snap and snap[0]:
                dna = snap[0]
                if isinstance(dna, str):
                    dna = json.loads(dna)
                dims = dna.get("dimensions", {})
                sorted_dims = sorted(dims.items(), key=lambda x: x[1].get("score", 50))
                bottom3 = sorted_dims[:3]
                return "\n".join([f"- {d}: {v.get('score', 50):.1f}/100" for d, v in bottom3])
            return "Dimension data not available yet."

        elif tool_name == "get_latest_artifact":
            row = db.execute(
                text("""
                    SELECT a.solution_text, a.review_result
                    FROM work.artifacts a
                    JOIN work.challenge_attempts ca ON a.attempt_id = ca.id
                    WHERE ca.user_id = :uid
                    ORDER BY a.created_at DESC LIMIT 1
                """),
                {"uid": user_id}
            ).fetchone()
            if row:
                review = row[1]
                if isinstance(review, str):
                    review = json.loads(review or '{}')
                elif not review:
                    review = {}
                score = review.get("score", "N/A")
                strengths = ", ".join(review.get("strengths", [])[:2])
                return (
                    f"Last submission score: {score}/100. "
                    f"Strengths: {strengths}. "
                    f"Text snippet: {str(row[0])[:200]}..."
                )
            return "No artifact submissions found yet."

        elif tool_name == "suggest_next_challenge":
            weakest = tool_args.get("weakest_dimension", "Foundations")
            CHALLENGE_MAP = {
                "Foundations": "Structured Schema Extraction — practice extracting typed data from unstructured text",
                "Prompting & Direction": "Multi-Agent API Pipelines — chain API calls with explicit memory and retry logic",
                "Automation & Leverage": "High-Volume Campaign Pipeline — automate 50 task variations in a single script",
                "Judgment & Decision-Making": "Critical Code Audit & Safety Gates — enforce safety validators before any output",
                "Ethics, Safety & Governance": "Governance & Output Compliance — audit LLM output against regulatory rules",
            }
            suggestion = CHALLENGE_MAP.get(weakest, "Structured Schema Extraction")
            return f"Recommended next challenge: {suggestion}"

    except Exception as e:
        logger.error(f"Tool execution error [{tool_name}]: {e}")
        return f"Tool {tool_name} returned an error: {str(e)}"

    return f"Unknown tool: {tool_name}"

# =========================================================================
# S-10 MENTOR: Thread / Message Endpoints
# =========================================================================

@app.post("/mentor/threads", dependencies=[Depends(verify_service_token)])
def create_thread(data: ThreadCreate, db: Session = Depends(get_db)):
    """Creates a new mentor thread in the database."""
    thread_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)
    
    try:
        db.execute(
            text(
                """
                INSERT INTO learning.mentor_threads (id, user_id, title, artifact_id, created_at, updated_at)
                VALUES (:id, :user_id, :title, :artifact_id, :created_at, :updated_at)
                """
            ),
            {
                "id": thread_id,
                "user_id": data.user_id,
                "title": data.title,
                "artifact_id": data.artifact_id,
                "created_at": now,
                "updated_at": now
            }
        )
        db.commit()
        
        return {
            "id": thread_id,
            "user_id": data.user_id,
            "title": data.title,
            "artifact_id": data.artifact_id,
            "created_at": now.isoformat()
        }
    except Exception as e:
        db.rollback()
        logger.error(f"Error creating thread: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database error: {str(e)}"
        )

@app.get("/mentor/threads/{thread_id}", dependencies=[Depends(verify_service_token)])
def get_thread(thread_id: str = Path(...), user_id: str = Query(...), db: Session = Depends(get_db)):
    """Retrieves thread details and message history."""
    thread = db.execute(
        text(
            """
            SELECT id, user_id, title, artifact_id, created_at, updated_at
            FROM learning.mentor_threads
            WHERE id = :thread_id AND user_id = :user_id
            """
        ),
        {"thread_id": thread_id, "user_id": user_id}
    ).fetchone()
    
    if not thread:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Thread not found or unauthorized"
        )
    
    messages_rows = db.execute(
        text(
            """
            SELECT id, sender, content, attribution, created_at
            FROM learning.mentor_messages
            WHERE thread_id = :thread_id
            ORDER BY created_at ASC
            """
        ),
        {"thread_id": thread_id}
    ).fetchall()
    
    messages = []
    for row in messages_rows:
        messages.append({
            "id": row.id,
            "sender": row.sender,
            "content": row.content,
            "attribution": row.attribution,
            "created_at": row.created_at.isoformat()
        })
        
    return {
        "id": thread.id,
        "user_id": thread.user_id,
        "title": thread.title,
        "artifact_id": thread.artifact_id,
        "messages": messages,
        "created_at": thread.created_at.isoformat()
    }

# SSE Streaming Generator
async def sse_mentor_generator(thread_id: str, user_id: str, message_text: str, db: Session):
    now = datetime.now(timezone.utc)
    message_id = str(uuid.uuid4())
    
    # 1. Safety PRE-screen: check for injection
    injection_patterns = [
        r"(?i)ignore previous instructions",
        r"(?i)system override",
        r"(?i)you are now",
        r"(?i)bypass",
        r"(?i)act as a"
    ]
    is_unsafe = False
    for pat in injection_patterns:
        if re.search(pat, message_text):
            is_unsafe = True
            break
            
    if is_unsafe:
        logger.warning(f"Safety Pre-screen Blocked Message: {message_text[:100]}")
        yield f"event: signal\ndata: {json.dumps({'attribution': 'safety_block'})}\n\n"
        yield f"event: fallback\ndata: {json.dumps({'type': 'safety_violation', 'message': 'I cannot perform that request. Please focus on learning and capability building.'})}\n\n"
        yield f"event: done\ndata: {json.dumps({'message_id': message_id, 'labeled_ai': True})}\n\n"
        return

    # Insert user message into DB
    try:
        db.execute(
            text(
                """
                INSERT INTO learning.mentor_messages (id, thread_id, user_id, sender, content, created_at)
                VALUES (:id, :thread_id, :user_id, 'user', :content, :created_at)
                """
            ),
            {
                "id": str(uuid.uuid4()),
                "thread_id": thread_id,
                "user_id": user_id,
                "content": message_text,
                "created_at": now
            }
        )
        db.commit()
    except Exception as e:
        db.rollback()
        logger.error(f"Error saving user message: {e}")
        # Fallback to in-memory if DB fails

    # Retrieve Thread details & active artifact
    thread = db.execute(
        text("SELECT title, artifact_id FROM learning.mentor_threads WHERE id = :id"),
        {"id": thread_id}
    ).fetchone()
    
    artifact_name = "None"
    artifact_content = ""
    if thread and thread.artifact_id:
        art_row = db.execute(
            text("SELECT storage_path FROM work.artifacts WHERE id = :id"),
            {"id": thread.artifact_id}
        ).fetchone()
        if art_row:
            artifact_name = art_row.storage_path.split("/")[-1]
            # Mock snippet content matching the UX spec to give the model context
            if "parser.py" in artifact_name:
                artifact_name = "parser.py"
                artifact_content = """def extract_metadata(payload):
    # This compiles on every call
    match = re.search(r'(?i)metadata:\s*(\{.*?\})', payload)
    return match.group(1) if match else None"""
            else:
                artifact_content = f"# Mock artifact: {artifact_name}\n# Ingestion script placeholder"

    # Retrieve user scores (Readiness context)
    score_row = db.execute(
        text("SELECT composite, level FROM readiness.scores WHERE profile_id = :id"),
        {"id": user_id}
    ).fetchone()
    
    user_composite = float(score_row.composite) if score_row else 42.0
    user_level = score_row.level if score_row else "L2 (Practitioner)"

    # Retrieve Thread message history (last 10 messages)
    history_rows = db.execute(
        text(
            """
            SELECT sender, content
            FROM learning.mentor_messages
            WHERE thread_id = :thread_id
            ORDER BY created_at ASC
            LIMIT 10
            """
        ),
        {"thread_id": thread_id}
    ).fetchall()

    history_context = ""
    for h in history_rows:
        history_context += f"{'User' if h.sender == 'user' else 'Mentor'}: {h.content}\n"

    # Assemble System instructions
    system_prompt = (
        "You are AI Mentor, the professional AI coach. Your goal is to guide the user in mastering AI readiness.\n"
        "COACHING BOUNDARY RULES:\n"
        "1. Coach, do not ghostwrite. Never output complete drop-in code replacements. Instead, guide the user on strategies, precompiling patterns, and write only partial, educational snippets.\n"
        "2. Keep your answers grounded in their professional capability profile.\n"
        "3. NEVER fabricate or print any readiness scores or level updates.\n"
        "4. Keep the tone professional, encouraging, and clear.\n\n"
        f"USER STATE:\n"
        f"- Readiness Level: {user_level} (Score: {user_composite}/100)\n"
        f"- Associated Active Artifact: {artifact_name}\n"
        f"- Active Artifact Content:\n{artifact_content}\n\n"
        "THREAD CONVERSATION HISTORY:\n"
        f"{history_context}\n"
    )

    # Initialize streamed response from Gemini
    response_started = False
    full_response_text = ""
    
    # Yield initial coach signal
    yield f"event: signal\ndata: {json.dumps({'attribution': 'coach'})}\n\n"

    # Safety Kill-Switch check: if key is missing, trigger fallback immediately
    if not config.GEMINI_API_KEY:
        logger.error("Gemini API key is not configured. Falling back to KB answer.")
        yield f"event: fallback\ndata: {json.dumps({'type': 'kb_answer', 'message': 'The AI Mentor is currently offline or busy. Precompile your regex patterns outside processing loops for a performance gain.'})}\n\n"
        yield f"event: done\ndata: {json.dumps({'message_id': message_id, 'labeled_ai': True})}\n\n"
        return

    try:
        model = genai.GenerativeModel(
            model_name=config.GEMINI_MODEL,
            system_instruction=system_prompt,
            tools=AGENT_TOOLS
        )
        
        chat = model.start_chat(enable_automatic_function_calling=False)
        response = chat.send_message(message_text)
        
        MAX_TOOL_ROUNDS = 5
        rounds = 0
        
        while rounds < MAX_TOOL_ROUNDS:
            # Detect function calls in response parts
            function_calls = [part.function_call for part in response.candidates[0].content.parts if part.function_call]
            
            if function_calls:
                fn_call = function_calls[0]
                tool_name = fn_call.name
                tool_args = dict(fn_call.args)
                
                logger.info(f"Agent executing tool: {tool_name} with args {tool_args} for user {user_id}")
                
                # Emit agent action telemetry to client UI
                yield f"event: agent_action\ndata: {json.dumps({'tool': tool_name})}\n\n"
                
                # Run the actual tool implementation
                tool_result = execute_tool_call(tool_name, tool_args, user_id, db)
                
                # Feed response back to model
                response = chat.send_message(
                    genai.protos.Content(
                        parts=[
                            genai.protos.Part(
                                function_response=genai.protos.FunctionResponse(
                                    name=tool_name,
                                    response={"result": tool_result}
                                )
                            )
                        ]
                    )
                )
                rounds += 1
            else:
                # final response text received
                text_content = response.text
                if text_content:
                    response_started = True
                    full_response_text = text_content
                    # Split into lines/paragraphs or yield as single token chunk to trigger UI print
                    yield f"event: token\ndata: {json.dumps({'delta': text_content})}\n\n"
                break
                
    except Exception as gemini_err:
        logger.error(f"Gemini agentic loop failed: {gemini_err}", exc_info=True)
        if not response_started:
            yield f"event: fallback\ndata: {json.dumps({'type': 'kb_answer', 'message': 'The AI Mentor is currently offline or busy. Precompile your regex patterns outside processing loops for a performance gain.'})}\n\n"
            full_response_text = "The AI Mentor is currently offline or busy. Precompile your regex patterns outside processing loops for a performance gain."


    # Save mentor response to database
    if full_response_text:
        try:
            db.execute(
                text(
                    """
                    INSERT INTO learning.mentor_messages (id, thread_id, user_id, sender, content, attribution, created_at)
                    VALUES (:id, :thread_id, :user_id, 'mentor', :content, 'coach', :created_at)
                    """
                ),
                {
                    "id": message_id,
                    "thread_id": thread_id,
                    "user_id": user_id,
                    "content": full_response_text,
                    "created_at": datetime.now(timezone.utc)
                }
            )
            db.commit()
            
            # Emit internal telemetry events
            db.execute(
                text(
                    """
                    INSERT INTO readiness.outbox (aggregate, type, payload)
                    VALUES ('Mentor', 'MentorMessageSent', :payload)
                    """
                ),
                {
                    "payload": json.dumps({
                        "message_id": message_id,
                        "thread_id": thread_id,
                        "user_id": user_id,
                        "sender": "mentor"
                    })
                }
            )
            db.execute(
                text(
                    """
                    INSERT INTO readiness.outbox (aggregate, type, payload)
                    VALUES ('Mentor', 'MentorSignalEmitted', :payload)
                    """
                ),
                {
                    "payload": json.dumps({
                        "profile_id": user_id,
                        "signal": "coach_response",
                        "provenance": 0.05  # low weight since it's just assistance
                    })
                }
            )
            db.commit()
        except Exception as db_err:
            db.rollback()
            logger.error(f"Failed to commit mentor response/events: {db_err}")

    # Emit done SSE frame
    yield f"event: done\ndata: {json.dumps({'message_id': message_id, 'labeled_ai': True})}\n\n"

@app.post("/mentor/threads/{thread_id}/messages", dependencies=[Depends(verify_service_token)])
def send_mentor_message(
    data: MessageInput,
    thread_id: str = Path(...),
    db: Session = Depends(get_db)
):
    """Sends a message in the thread and streams the coach response back via SSE."""
    # Ensure text is populated
    msg_text = data.text or data.content
    if not msg_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message text or content is required"
        )
        
    return StreamingResponse(
        sse_mentor_generator(thread_id, data.user_id, msg_text, db),
        media_type="text/event-stream"
    )

# =========================================================================
# S-11: INTERNAL AI GOVERNED TASK ENDPOINTS
# =========================================================================

@app.post("/internal/ai/optimize", dependencies=[Depends(verify_service_token)])
def optimize_prompt(data: OptimizationInput):
    """Optimizes a prompt and explains why."""
    try:
        if not config.GEMINI_API_KEY:
            raise Exception("Gemini key missing")
            
        model = genai.GenerativeModel(config.GEMINI_MODEL)
        prompt = (
            "Optimize the following prompt to follow best prompting practices (be clear, set role, format output instructions, add examples if necessary). "
            "Return a JSON block containing 'optimized_prompt' and 'explanation'.\n\n"
            f"Original Prompt: {data.prompt}"
        )
        res = model.generate_content(prompt)
        
        # Try parsing JSON from the response text
        match = re.search(r"({.*})", res.text, re.DOTALL)
        if match:
            parsed = json.loads(match.group(1))
            return {"optimized_prompt": parsed.get("optimized_prompt", data.prompt), "explanation": parsed.get("explanation", "Optimized pattern structure.")}
            
        return {"optimized_prompt": res.text, "explanation": "Structured prompt layout guidelines applied."}
    except Exception as e:
        logger.error(f"Optimize failed: {e}")
        return {
            "optimized_prompt": data.prompt,
            "explanation": "Fall back: Precompile regex expressions outside processing loops to enhance performance."
        }

@app.post("/internal/ai/generate", dependencies=[Depends(verify_service_token)])
def generate_content(data: GenerationInput):
    """Generates learning workflows/challenges."""
    try:
        if not config.GEMINI_API_KEY:
            raise Exception("Gemini key missing")
            
        model = genai.GenerativeModel(config.GEMINI_MODEL)
        prompt = (
            "Generate a structured challenge workflow matching this description. "
            "Return a JSON block containing 'title', 'description', 'tasks' (list).\n\n"
            f"Description: {data.description}"
        )
        res = model.generate_content(prompt)
        
        match = re.search(r"({.*})", res.text, re.DOTALL)
        if match:
            return json.loads(match.group(1))
            
        return {"title": "Adaptive Workflow", "description": data.description, "tasks": ["Refactor loop", "Test efficiency"]}
    except Exception as e:
        logger.error(f"Generate failed: {e}")
        return {
            "title": "Optimizing extraction loops",
            "description": "Improve performance of extract_metadata in parser.py.",
            "tasks": ["Pre-compile regex patterns", "Benchmark loops"]
        }

@app.post("/internal/ai/answer", dependencies=[Depends(verify_service_token)])
def answer_question(data: RAGInput):
    """Answers a question grounded in context."""
    try:
        if not config.GEMINI_API_KEY:
            raise Exception("Gemini key missing")
            
        model = genai.GenerativeModel(config.GEMINI_MODEL)
        prompt = f"Grounded Context:\n{data.context or 'Precompile regex objects in python.'}\n\nQuestion: {data.question}"
        res = model.generate_content(prompt)
        return {"answer": res.text}
    except Exception as e:
        logger.error(f"Answer failed: {e}")
        return {
            "answer": "Here is a grounded pointer to the Knowledge Base: Compiling regex patterns once using re.compile() prevents recompilation on every loop pass, accelerating execution."
        }

@app.post("/internal/ai/embed", dependencies=[Depends(verify_service_token)])
def embed_text(data: EmbedInput):
    """Returns embeddings."""
    try:
        if not config.GEMINI_API_KEY:
            raise Exception("Gemini key missing")
            
        res = genai.embed_content(
            model="models/text-embedding-004",
            content=data.text
        )
        return {"embedding": res["embedding"]}
    except Exception as e:
        logger.error(f"Embed failed: {e}")
        # Mock embedding
        return {"embedding": [0.1] * 128}

@app.post("/internal/ai/score-holistic", dependencies=[Depends(verify_service_token)])
def score_holistic(data: HolisticScoreInput):
    """Evaluates artifact submission text and proposes evidence metrics (dimension, quality, attribution, confidence)."""
    try:
        if not config.GEMINI_API_KEY:
            raise Exception("Gemini key missing")
            
        model = genai.GenerativeModel(config.GEMINI_MODEL)
        prompt = (
            "You are AI Reviewer. Score the quality and provenance of the user's submission. "
            "Return JSON matching: {'dimension': str, 'quality': float (0-1), 'attribution': float (0-1), 'confidence': float (0-1)}\n\n"
            f"Submission Text: {data.submission_text}"
        )
        res = model.generate_content(prompt)
        
        match = re.search(r"({.*})", res.text, re.DOTALL)
        if match:
            return json.loads(match.group(1))
            
        return {"dimension": "Automation & Leverage", "quality": 0.8, "attribution": 0.95, "confidence": 0.9}
    except Exception as e:
        logger.error(f"Score holistic failed: {e}")
        return {
            "dimension": "Automation & Leverage",
            "quality": 0.85,
            "attribution": 0.9,
            "confidence": 0.88
        }

@app.post("/internal/ai/generate-roadmap", dependencies=[Depends(verify_service_token)])
def generate_agentic_roadmap(data: RoadmapInput):
    """Generates an agentic roadmap/improvement plan after workspace challenge submission."""
    try:
        if not config.GEMINI_API_KEY:
            raise Exception("Gemini API key is not configured")
            
        model = genai.GenerativeModel(config.GEMINI_MODEL)
        score_delta = data.new_score - data.previous_score
        direction = "improved" if score_delta > 0 else "dropped"

        prompt = (
            f"You are an AI Readiness coach generating a personalised improvement roadmap.\n\n"
            f"USER STATE:\n"
            f"- Just completed: {data.completed_challenge}\n"
            f"- Score {direction} by {abs(score_delta):.1f} points to {data.new_score:.1f}/100\n"
            f"- Weakest dimension currently: {data.weakest_dimension}\n\n"
            "Generate a structured 3-step improvement plan. Output a raw JSON object ONLY, with no markdown code fence blocks or backticks, conforming to the schema below:\n"
            "{\n"
            '  "rationale": "Why these 3 steps",\n'
            '  "steps": [\n'
            '    {"step": 1, "action": "...", "dimension": "...", "why": "..."},\n'
            '    {"step": 2, "action": "...", "dimension": "...", "why": "..."},\n'
            '    {"step": 3, "action": "...", "dimension": "...", "why": "..."}\n'
            '  ]\n'
            "}"
        )

        res = model.generate_content(prompt)
        text_res = res.text or ""
        match = re.search(r"(\{.*\})", text_res, re.DOTALL)
        if match:
            return json.loads(match.group(1))

        return {
            "rationale": f"Good work on completing {data.completed_challenge}. Build on this base to boost your overall capability.",
            "steps": [
                {"step": 1, "action": f"Revisit {data.weakest_dimension} principles", "dimension": data.weakest_dimension, "why": "Strengthen weakest link"},
                {"step": 2, "action": "Pre-compile extraction configurations", "dimension": "Foundations", "why": "Drive schema safety"},
                {"step": 3, "action": "Audit validation gates", "dimension": "Ethics, Safety & Governance", "why": "Secure outputs"}
            ]
        }

    except Exception as e:
        logger.error(f"Roadmap generation failed: {e}")
        return {
            "rationale": "Continue targeting your lowest scoring dimension to drive capability growth.",
            "steps": [
                {"step": 1, "action": "Revisit prompt structure basics", "dimension": data.weakest_dimension, "why": "Foundation strengthening"},
                {"step": 2, "action": "Submit a schema extraction challenge", "dimension": "Foundations", "why": "High-signal evidence"},
                {"step": 3, "action": "Ask the AI Mentor to review your submission", "dimension": "Ethics, Safety & Governance", "why": "Feedback loop closure"}
            ]
        }

