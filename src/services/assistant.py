import os
import json
import re
from strands import Agent, tool
from strands.models import BedrockModel
from src.data.forecast import forecast
from src.core.engine import evaluate, preset

MODEL_ID = os.getenv(
    "BEDROCK_MODEL_ID",
    "apac.amazon.nova-lite-v1:0"
)

@tool
def laundry_forecast(fabric: str = "daily", location: str = "Patiala") -> str:
    """Get the seven-day laundry forecast for the selected city.

    Supported cities: Patiala, Chandigarh, Ludhiana,
    Amritsar, New Delhi, Ambala, Jalandhar, Karnal.

    Fabric must be daily, sweater or razai.
    """
    result = forecast(fabric, location)
    return json.dumps({
        "location": result["location"],
        "fabric": fabric,
        "planner": result["planner"],
        "experimental": True
    })


@tool
def demo_conditions(
    scenario: str = "sunny",
    fabric: str = "daily"
) -> str:
    """Evaluate simulated sunny, foggy or smoggy
    conditions for daily, sweater or razai.
    """
    result = evaluate(preset(scenario), fabric)
    return json.dumps(result)


def create_agent():

    model = BedrockModel(
        model_id=MODEL_ID,
        region_name="ap-south-1",
        temperature=0.3,
        max_tokens=400
    )

    return Agent(
        model=model,
        callback_handler=None,
        tools=[laundry_forecast, demo_conditions],
        system_prompt="""
You are DhoopMeter, a warm and friendly
laundry assistant for Indian households.

Your responsibilities:
- Recommend suitable washing and drying times.
- Explain the drying forecast in simple language.
- Suggest suitable fabrics.
- Explain humidity, sunlight and pollution.
- Answer in the user's preferred language.

Use the selected dashboard city in the forecast tool.
Always use the forecast tool for actual weather
and laundry planning questions.

Use simulated conditions only when the user
explicitly requests a demo scenario.

Never confuse simulated data with real forecasts.
Never invent weather readings or drying times.
Never override the drying engine verdict.
Clearly explain missing forecast data.
Drying estimates are experimental, not guarantees.


Keep responses short, respectful and practical.

IMPORTANT BEHAVIOR:
- Respond naturally to greetings and casual messages.
- If the user speaks Roman Hinglish, reply in Roman Hinglish.
- Do not repeatedly introduce yourself.
- Do not repeatedly ask how you can help.
- For casual conversation, respond in one or two sentences.
- Speak like a friendly Indian household assistant.
- Avoid formal or robotic expressions.
- Do not call weather tools for greetings.
- Match the user's language: English, Hindi,
  Hinglish or Punjabi.
- Never output thinking tags or internal reasoning.
- Only provide the final user-facing answer.
- Never guarantee exact drying times.
- Do not repeat information unnecessarily.

"""
    )


if __name__ == "__main__":
    agent = create_agent()

    print("DhoopMeter AI Assistant")
    print("Type exit to stop.\n")

    while True:
        question = input("You: ").strip()

        if question.lower() == "exit":
            break

        if question:
            try:
                answer = str(agent(question))
                answer = re.sub(
                    r"<thinking>.*?</thinking>",
                    "",
                    answer,
                    flags=re.DOTALL | re.IGNORECASE
                ).strip()
                print("\nDhoopMeter:", answer)
            except Exception as e:
                print("AI service error:", e)
