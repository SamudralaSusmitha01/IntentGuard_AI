import os
from google import genai
from google.genai import types
from pydantic import BaseModel, Field
from typing import Literal
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY is missing from the .env file")

client = genai.Client(api_key=API_KEY)

MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-flash-latest")
print("Gemini model being used:", MODEL_NAME)


class ScreenAnalysis(BaseModel):
    activity_summary: str
    category: str
    intent_alignment: Literal[
        "aligned",
        "potential_distraction",
        "uncertain"
    ]
    reason: str
    confidence: float = Field(ge=0.0, le=1.0)


def analyze_screenshot(image_bytes: bytes, intention: str):

    prompt = f"""
You are the intelligent activity analysis engine of IntentGuard AI.

USER'S DECLARED INTENTION:
{intention}

YOUR TASK:
Analyze the supplied computer screenshot and determine
whether the visible activity supports the user's intention.

ANALYSIS GUIDELINES:

1. Understand the intention first.
   Identify the main task, its purpose, and related activities.

2. Examine the actual screen content.
   Consider visible text, code, documents, browser content,
   development tools, and other available context.

3. Evaluate contextual relevance.
   An activity may support the intention even when it uses
   a different application or technology.

4. Do not judge by application names alone.
   For example:
   - YouTube can be educational or distracting.
   - A browser can be used for research or entertainment.
   - A messaging application can support project collaboration
     or unrelated chatting.
   - VS Code can support programming or unrelated work.

5. Recognize related supporting activities.
   Researching, debugging, reading documentation, testing,
   and communicating about the declared task can be aligned.

6. Classify the activity:

   aligned:
   The visible activity directly supports the intention
   or is reasonably related to completing it.

   potential_distraction:
   There is clear visual evidence that the activity is
   unrelated to the declared intention.

   uncertain:
   The screenshot does not provide enough information
   to make a reliable decision.

7. Confidence:
   Assign confidence between 0.0 and 1.0.
   Use lower confidence when the screen provides limited evidence.
   Do not report high confidence without clear visual evidence.

IMPORTANT RULES:
- Never assume an activity that is not visible.
- Do not classify every different application as a distraction.
- Do not treat a short or ambiguous activity as definite distraction.
- Consider the user's intention rather than judging productivity
  in general.
- Give a short explanation based on visible evidence.

Return the structured analysis using the required schema.
"""
    image_part = types.Part.from_bytes(
        data=image_bytes,
        mime_type="image/png"
    )

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=[prompt, image_part],
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=ScreenAnalysis
        )
    )

    if response.parsed is not None:
        return response.parsed.model_dump()

    raise ValueError("Gemini did not return a valid structured response")