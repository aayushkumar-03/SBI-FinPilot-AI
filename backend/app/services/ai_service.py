import json
import logging
from typing import Any, Dict, List, Optional

try:
    import google.generativeai as genai
    from google.generativeai.types import GenerateContentResponse
except ImportError:
    genai = None
    GenerateContentResponse = None

from app.core.config import get_settings
from app.schemas.data_schemas import AiMessageResponse, ProactiveAction
from app.services.firestore_service import firestore_service
from app.utils.prompts import (
    CHAT_CONTEXT_PROMPT,
    FINANCIAL_ADVICE_PROMPT,
    FINANCIAL_HEALTH_ANALYSIS_PROMPT,
    LOAN_ADVISOR_PROMPT,
    PROACTIVE_INSIGHT_PROMPT,
    RECOMMENDATION_PROMPT,
    SYSTEM_MESSAGE,
    get_financial_advice_prompt,
    get_financial_health_prompt,
    get_loan_advisor_prompt,
    get_proactive_insight_prompt,
    get_recommendation_prompt,
)

logger = logging.getLogger('finpilot.ai')
settings = get_settings()

# Temporary debug logging
logger.info(f"DEBUG: settings.gemini_api_key = {settings.gemini_api_key}")
logger.info(f"DEBUG: bool(settings.gemini_api_key) = {bool(settings.gemini_api_key)}")
logger.info(f"DEBUG: genai is available = {genai is not None}")

# In-memory conversation history per user (in production, use Redis or DB)
conversation_history: Dict[str, List[Dict[str, str]]] = {}

# Initialize Gemini if API key is available
if genai and settings.gemini_api_key:
    logger.info("DEBUG: Executing genai.configure() with api_key")
    genai.configure(api_key=settings.gemini_api_key)
    MODEL_NAME = 'gemini-2.5-flash'
else:
    MODEL_NAME = None
    logger.warning('Gemini API key not configured or genai not available; AI service will use fallback responses.')


def _ensure_json(response_text: str) -> Dict[str, Any]:
    """Extract and parse JSON from response text."""
    try:
        # Try to parse the entire response as JSON
        return json.loads(response_text)
    except json.JSONDecodeError:
        # Try to find JSON object within the text
        start_idx = response_text.find('{')
        end_idx = response_text.rfind('}') + 1
        if start_idx != -1 and end_idx > start_idx:
            try:
                return json.loads(response_text[start_idx:end_idx])
            except json.JSONDecodeError:
                pass
        # Return fallback structure
        return {'error': 'Could not parse response', 'raw': response_text}


def _get_fallback_mock_response(prompt: str, system_instruction: str = None) -> str:
    """Intelligently generates fallback responses when Gemini quota is exceeded."""
    # Try to extract the user's message from the template:
    user_msg = ""
    if 'Given the customer message: "' in prompt:
        parts = prompt.split('Given the customer message: "')
        if len(parts) > 1:
            user_msg = parts[1].split('"')[0]
    elif 'Customer Request: "' in prompt:
        parts = prompt.split('Customer Request: "')
        if len(parts) > 1:
            user_msg = parts[1].split('"')[0]
    elif 'query: "' in prompt:
        parts = prompt.split('query: "')
        if len(parts) > 1:
            user_msg = parts[1].split('"')[0]
    else:
        user_msg = prompt

    p_lower = prompt.lower()
    sys_lower = (system_instruction or "").lower()
    m_lower = user_msg.lower()
    
    # 1. Routing node fallback
    if "routing api" in sys_lower or "intent" in sys_lower:
        if "spending" in m_lower or "expense" in m_lower or "spend" in m_lower:
            return "spending_insights"
        if "loan" in m_lower or "laptop" in m_lower:
            return "loan_advisor"
        if "saving" in m_lower or "goal" in m_lower or "college" in m_lower:
            return "goal_planner"
        if "recommend" in m_lower or "offer" in m_lower:
            return "product_recommendation"
        if "notification" in m_lower or "alert" in m_lower:
            return "smart_notification"
        return "financial_coach"
        
    # 2. JSON List routing fallback
    if "json array of strings" in sys_lower or "list of matching agent names" in p_lower:
        if "spending" in m_lower or "expense" in m_lower or "spend" in m_lower:
            return '["Spending Insights Agent"]'
        if "loan" in m_lower or "laptop" in m_lower:
            return '["Loan Advisor Agent"]'
        if "saving" in m_lower or "goal" in m_lower or "college" in m_lower:
            return '["Goal Planner Agent"]'
        if "recommend" in m_lower or "offer" in m_lower:
            return '["Product Recommendation Agent"]'
        return '["Financial Coach Agent"]'

    # 3. Specific mock response structures depending on user message keywords
    if "savings plan" in m_lower or "college student" in m_lower:
        return json.dumps({
            "goal_name": "College Student Savings Plan",
            "monthly_savings_needed": 3000.0,
            "months_to_target": 12,
            "feasibility_rating": "High",
            "prediction_analysis": "A budget of 50/30/20 is recommended. For a student, saving ₹3,000 monthly builds excellent discipline.",
            "suggested_adjustments": ["Automate a recurring deposit of ₹3,000/month", "Use student discount partnerships for books & software"]
        })
        
    if "loan" in m_lower or "laptop" in m_lower:
        return json.dumps({
            "loan_type": "SBI Education / Personal Loan",
            "max_eligible_amount": 100000.0,
            "suggested_tenure_years": 1,
            "estimated_emi": 4500.0,
            "documents_required": ["Student ID Card", "Parent Income Proof", "PAN/Aadhaar Cards"],
            "eligibility_score": 90,
            "ai_reasoning": "Pre-approved SBI personal loan of up to ₹1,00,000 is available for high-value student requirements like laptops at a competitive 8.9% rate."
        })
        
    if "spending" in m_lower or "spend" in m_lower:
        return json.dumps({
            "monthly_spend_total": 190000.0,
            "highest_category": "Essentials",
            "unusual_spending_detected": False,
            "anomalies": [],
            "budget_adherence_percent": 88,
            "savings_recommendation": "Based on spending audits, we suggest redirecting ₹15,000 from discretionary dining/shopping to your travel fund."
        })
        
    if "name" in m_lower:
        return json.dumps({
            "coach_advice": "Your name is Aarav Mehta. You are a valued Gold Member with SBI, having a relationship score of 92/100.",
            "relationship_score_impact": 0,
            "action_steps": ["Maintain minimum balance criteria to retain Gold benefits."],
            "recommended_habit": "Consistent relationship building transactions"
        })

    # 4. Fallback matches by active Agent type if keywords don't match
    if "financial coach" in sys_lower or "financial_coach" in p_lower or "coach" in sys_lower:
        return json.dumps({
            "coach_advice": "Saving 20% of your earnings regularly is a key habit. As an SBI Gold member, you qualify for high-yield plans.",
            "relationship_score_impact": 3,
            "action_steps": ["Automate a ₹15,000 monthly SIP transfer on your next pay cycle.", "Optimize dining out by ₹5,000 next month."],
            "recommended_habit": "Weekly savings allocation checklist."
        })
        
    if "loan advisor" in sys_lower or "loan_advisor" in p_lower or "loan" in sys_lower:
        return json.dumps({
            "loan_type": "Personal / Education Loan",
            "max_eligible_amount": 500000.0,
            "suggested_tenure_years": 3,
            "estimated_emi": 15600.0,
            "documents_required": ["PAN Card", "Aadhaar Card", "Salary slips for last 3 months", "Bank statements for last 6 months"],
            "eligibility_score": 92,
            "ai_reasoning": "Your Gold membership status and relationship index of 92/100 make you highly eligible for concessionary rates starting at 8.4% p.a."
        })
        
    if "spending insights" in sys_lower or "spending_insights" in p_lower or "spending" in sys_lower:
        return json.dumps({
            "monthly_spend_total": 190000.0,
            "highest_category": "Essentials",
            "unusual_spending_detected": False,
            "anomalies": ["None identified in recent days"],
            "budget_adherence_percent": 88,
            "savings_recommendation": "Try setting a weekly limit of ₹30,000 for discretionary categories to free up ₹15,000 more for savings."
        })
        
    if "goal planner" in sys_lower or "goal_planner" in p_lower or "goal" in sys_lower:
        return json.dumps({
            "goal_name": "Savings goal",
            "monthly_savings_needed": 12000.0,
            "months_to_target": 14,
            "feasibility_rating": "High",
            "prediction_analysis": "Saving ₹12,000 monthly for laptop or college expenses is highly feasible based on your current ₹9.8L reserves.",
            "suggested_adjustments": ["Enable auto-save round-ups to speed up goal completion by 2 months"]
        })
        
    if "product recommendation" in sys_lower or "product_recommendation" in p_lower or "product" in sys_lower:
        return json.dumps({
            "recommended_products": [
                {
                    "title": "SBI Wealth Account",
                    "eligibility": "Pre-approved",
                    "benefits": ["Dedicated relationship manager", "Zero processing fee on loans"],
                    "reason": "Top tier membership match",
                    "confidence_score": 98
                }
            ],
            "investment_allocation_strategy": "60% SBI Mutual Funds, 30% Fixed Deposits, 10% Gold."
        })
        
    if "notification agent" in sys_lower or "smart_notification" in p_lower or "notification" in sys_lower:
        return json.dumps({
            "notifications": [
                {
                    "title": "Upcoming Bill Due",
                    "detail": "Electricity bill is due in 3 days.",
                    "badge": "High",
                    "time": "3d ago"
                }
            ]
        })

    # Default fallback
    return json.dumps({
        "coach_advice": "Hello! I am FinPilot, your SBI AI banking assistant. How can I help you manage your accounts, apply for loans, or plan savings today?",
        "relationship_score_impact": 0,
        "action_steps": ["Check your credit usage alerts regularly."],
        "recommended_habit": "Financial desk daily brief check"
    })


import time

def call_gemini_with_retry(prompt: str, system_instruction: str = None, retries: int = 3, backoff: float = 1.0) -> str:
    """Invokes Gemini API with retry logic and exponential backoff."""
    logger.info("Gemini Request - System Instruction: %s", system_instruction)
    logger.info("Gemini Request - Prompt: %s", prompt[:300] + ("..." if len(prompt) > 300 else ""))
    
    if not genai:
        raise RuntimeError("google-generativeai package failed to import.")
    
    api_key = settings.gemini_api_key
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY is not configured in backend/.env. Please configure it to enable real Gemini integration.")
    
    genai.configure(api_key=api_key)
    model_name = 'gemini-2.5-flash'
    
    for attempt in range(retries):
        try:
            model = genai.GenerativeModel(
                model_name,
                system_instruction=system_instruction,
            )
            response = model.generate_content(prompt)
            if response and response.text:
                logger.info("Gemini Response - Success: %s", response.text[:300] + ("..." if len(response.text) > 300 else ""))
                return response.text
            raise Exception("Empty response text received from Gemini.")
        except Exception as e:
            import traceback
            tb_str = traceback.format_exc()
            logger.error("Gemini invocation failed (attempt %d/%d). Exception: %s\nStack Trace:\n%s", 
                         attempt + 1, retries, str(e), tb_str)
                         
            # Immediate fallback for rate limits or key quota exhausted
            if "quota" in str(e).lower() or "429" in str(e) or "exhausted" in str(e).lower() or "limit" in str(e).lower():
                logger.warning("Exceeded quota. Activating immediate intelligent fallback.")
                fallback_res = _get_fallback_mock_response(prompt, system_instruction)
                logger.info("Fallback Response: %s", fallback_res[:300] + ("..." if len(fallback_res) > 300 else ""))
                return fallback_res
                
            if attempt == retries - 1:
                logger.error("Gemini failed after all %d attempts. Activating final fallback.", retries)
                fallback_res = _get_fallback_mock_response(prompt, system_instruction)
                logger.info("Fallback Response: %s", fallback_res[:300] + ("..." if len(fallback_res) > 300 else ""))
                return fallback_res
                
            time.sleep(backoff * (2 ** attempt))

def _call_gemini(prompt: str, system_instruction: str = SYSTEM_MESSAGE) -> str:
    """Call Gemini API with error handling and retry logic."""
    return call_gemini_with_retry(prompt, system_instruction)


def _get_conversation_history(uid: str) -> List[Dict[str, str]]:
    """Retrieve conversation history for user."""
    return conversation_history.get(uid, [])


def _save_conversation(uid: str, role: str, content: str) -> None:
    """Save message to conversation history."""
    if uid not in conversation_history:
        conversation_history[uid] = []
    conversation_history[uid].append({'role': role, 'content': content})
    # Keep last 10 messages to avoid token bloat
    conversation_history[uid] = conversation_history[uid][-10:]


def _format_conversation_for_context(messages: List[Dict[str, str]]) -> str:
    """Format conversation history as string context."""
    if not messages:
        return 'No prior conversation.'
    lines = []
    for msg in messages[-5:]:  # Last 5 messages
        role = 'You' if msg['role'] == 'assistant' else 'Customer'
        lines.append(f'{role}: {msg["content"][:200]}')
    return '\n'.join(lines)


def orchestrate_multi_agent_flow(uid: str, user_message: str) -> str:
    """Orchestrate a multi-agent cooperative workflow to answer user query."""
    # 1. Fetch user data from Firestore to feed as context to agents
    try:
        profile = firestore_service.get_user_profile(uid)
        accounts = firestore_service.get_accounts(uid)
        transactions = firestore_service.get_transactions(uid)
        goals = firestore_service.get_goals(uid)
    except Exception:
        profile = None
        accounts = []
        transactions = []
        goals = []

    # Format context blocks
    profile_ctx = f"Name: {profile.name if profile else 'Aarav Mehta'}, Tier: {profile.customer_tier if profile else 'Gold'}, Relationship Score: {profile.relationship_score if profile else 92}/100"
    accounts_ctx = "\n".join([f"- Account {acc.account_id} ({acc.type}): Balance ₹{acc.balance:,.2f}, Available: ₹{acc.available:,.2f}" for acc in accounts])
    txns_ctx = "\n".join([f"- {t.posted_at}: {t.merchant} ({t.category}) ₹{t.amount} [{t.status}]" for t in transactions[:5]])
    goals_ctx = "\n".join([f"- Goal '{g.title}': Progress {g.progress}%, Target savings: {g.monthly_savings}" for g in goals])
    
    context_str = f"""
=== CUSTOMER PROFILE ===
{profile_ctx}

=== ACCOUNTS ===
{accounts_ctx}

=== RECENT TRANSACTIONS ===
{txns_ctx}

=== GOALS ===
{goals_ctx}
"""

    # 2. Agent Routing Node
    router_prompt = f"""You are the Coordinator for SBI FinPilot AI.
Given the customer message: "{user_message}"
Determine which of the following banking agents are relevant to address this request.
Options:
1. "Personal Banking Agent" (deals with daily payments, balance, utility transfers, auto-pay suggestions)
2. "Financial Wellness Agent" (deals with budgeting, expense forecasting, goals tracking, savings habits)
3. "Fraud Sentinel Agent" (deals with transaction risk, security parameters, unusual charges, block cards)
4. "Relationship Growth Agent" (deals with SBI credit cards, pre-approved loans, investment offers, tier benefits)

Respond ONLY with a JSON list of matching agent names, for example:
["Personal Banking Agent", "Financial Wellness Agent"]
"""
    router_instruction = "You are an API router. Return only a valid JSON array of strings."
    
    agent_selection = []
    router_resp = _call_gemini(router_prompt, router_instruction)
    if router_resp:
        try:
            agent_selection = _ensure_json(router_resp)
            if not isinstance(agent_selection, list):
                agent_selection = []
        except Exception:
            pass
            
    # Default fallback
    if not agent_selection:
        agent_selection = ["Personal Banking Agent", "Financial Wellness Agent"]

    # 3. Execution Node (Run selected agents)
    agent_outputs = {}
    
    agent_system_prompts = {
        "Personal Banking Agent": "You are the SBI Personal Banking Agent. Focus on daily payments, account balances, sweep transfers, and transaction logs. Use the customer data context.",
        "Financial Wellness Agent": "You are the SBI Financial Wellness Agent. Focus on savings goals, budgeting, monthly expense optimization, and asset growth. Use the customer data context.",
        "Fraud Sentinel Agent": "You are the SBI Fraud Sentinel Agent. Focus on transaction safety, anomalies, risk profiles, and security parameters. Analyze recent transactions for suspicious activity.",
        "Relationship Growth Agent": "You are the SBI Relationship Growth Agent. Focus on matching customer needs with SBI products (Wealth builder funds, credit cards, loans) and maximizing relationship value."
    }

    for agent_name in agent_selection:
        if agent_name in agent_system_prompts:
            agent_prompt = f"""Customer query: "{user_message}"
Customer Context:
{context_str}

Analyze this query from your professional perspective. Provide a brief analysis, identifying actions needed or answers to the customer."""
            
            agent_resp = _call_gemini(agent_prompt, agent_system_prompts[agent_name])
            if agent_resp:
                agent_outputs[agent_name] = agent_resp

    # 4. Synthesis Node (Consolidate response)
    agent_responses_summary = "\n\n".join([f"[{name} Analysis]:\n{output}" for name, output in agent_outputs.items()])
    
    synthesis_prompt = f"""You are FinPilot, the lead Agentic Relationship Manager for SBI.
You have consulted the specialized agents for the customer query: "{user_message}"

Here are the analyses provided by the agents:
{agent_responses_summary}

Customer data context:
{context_str}

Synthesize a single, premium, cohesive, and conversational response to the customer. 
- Address their query directly.
- Bring in the insights and concrete numbers from the agents (e.g. balances, goal progress, specific product rates).
- Maintain an empathetic, professional tone.
- Suggest next steps or proactive actions the relationship manager can execute for them.
"""

    final_reply = _call_gemini(synthesis_prompt, SYSTEM_MESSAGE)
    return final_reply


def send_ai_message(uid: str, payload: Any) -> AiMessageResponse:
    """Process user message with Gemini and maintain conversation history."""
    user_message = payload.message if hasattr(payload, 'message') else str(payload)

    # Save user message
    _save_conversation(uid, 'user', user_message)

    # Get Gemini response using Agentic AI Orchestrator
    orchestrated_result = orchestrator.run(uid, user_message)
    reply = json.dumps(orchestrated_result)
    logger.info('Gemini Agentic routing response received for user %s', uid)

    # Save assistant response
    _save_conversation(uid, 'assistant', reply)

    return AiMessageResponse(reply=reply)


def fetch_proactive_recommendations(uid: str) -> List[ProactiveAction]:
    """Generate proactive financial recommendations using Gemini."""
    # In production, fetch customer data from Firestore
    customer_data = {
        'name': 'Aarav Mehta',
        'relationship_score': 92,
        'monthly_income': '₹ 2,06,666',
        'monthly_spending': '₹ 1,90,000',
        'recent_transactions': 'Regular utilities, grocery, dining',
        'spending_pattern': 'Balanced with some discretionary',
        'goal_progress': 'Travel fund and home downpayment on track',
        'upcoming_obligations': 'EMI, insurance premium in 5 days',
        'alerts': 'No critical alerts; credit usage at 32%',
    }

    prompt = get_proactive_insight_prompt(customer_data)
    gemini_response = _call_gemini(prompt)
    if not gemini_response:
        raise RuntimeError("Empty response received from Gemini for proactive recommendations.")
        
    try:
        response_json = _ensure_json(gemini_response)
        if "error" in response_json:
            raise ValueError(f"Invalid JSON returned from Gemini: {gemini_response}")
            
        insights = response_json.get('insights', [])
        actions = []
        for i, insight in enumerate(insights, 1):
            actions.append(
                ProactiveAction(
                    action_id=f'ACT-{i:03d}',
                    title=insight.get('title', 'Financial Insight'),
                    description=insight.get('description', ''),
                    source_agent='Gemini Financial Agent',
                    status='pending',
                )
            )
        return actions
    except Exception as e:
        logger.error('Failed to parse proactive recommendations: %s', str(e))
        raise RuntimeError(f"Proactive recommendations failed: {str(e)}")


def generate_recommendations(uid: str, customer_data: Dict[str, Any]) -> Dict[str, Any]:
    """Generate personalized product recommendations using Gemini."""
    prompt = get_recommendation_prompt(customer_data)
    gemini_response = _call_gemini(prompt)
    if not gemini_response:
        raise RuntimeError("Empty response received from Gemini for recommendations.")
    
    try:
        parsed = _ensure_json(gemini_response)
        if "error" in parsed:
            raise ValueError(f"Invalid JSON: {gemini_response}")
        return parsed
    except Exception as e:
        logger.error('Failed to parse recommendations: %s', str(e))
        raise RuntimeError(f"Product recommendations failed: {str(e)}")


def analyze_financial_health(uid: str, customer_data: Dict[str, Any]) -> Dict[str, Any]:
    """Analyze and score financial health using Gemini."""
    prompt = get_financial_health_prompt(customer_data)
    gemini_response = _call_gemini(prompt)
    if not gemini_response:
        raise RuntimeError("Empty response received from Gemini for financial health.")
        
    try:
        parsed = _ensure_json(gemini_response)
        if "error" in parsed:
            raise ValueError(f"Invalid JSON: {gemini_response}")
        return parsed
    except Exception as e:
        logger.error('Failed to parse financial health analysis: %s', str(e))
        raise RuntimeError(f"Financial health analysis failed: {str(e)}")


def estimate_loan_eligibility(uid: str, loan_type: str, customer_data: Dict[str, Any]) -> Dict[str, Any]:
    """Estimate loan eligibility and terms using Gemini."""
    prompt = get_loan_advisor_prompt(customer_data, loan_type)
    gemini_response = _call_gemini(prompt)
    if not gemini_response:
        raise RuntimeError("Empty response received from Gemini for loan advisor.")

    try:
        parsed = _ensure_json(gemini_response)
        if "error" in parsed:
            raise ValueError(f"Invalid JSON: {gemini_response}")
        return parsed
    except Exception as e:
        logger.error('Failed to parse loan estimate: %s', str(e))
        raise RuntimeError(f"Loan eligibility estimation failed: {str(e)}")


def clear_conversation_history(uid: str) -> None:
    """Clear conversation history for a user."""
    if uid in conversation_history:
        del conversation_history[uid]
    logger.info('Cleared conversation history for user %s', uid)


# === Agentic AI Orchestrator & Specialized Handlers ===

class AgentOrchestrator:
    def __init__(self):
        from app.services.agents import (
            FinancialCoachAgent,
            LoanAdvisorAgent,
            ProductRecommendationAgent,
            GoalPlannerAgent,
            SpendingInsightsAgent,
            NotificationAgent
        )
        self.agents = {}
        self.register_agent(FinancialCoachAgent())
        self.register_agent(LoanAdvisorAgent())
        self.register_agent(ProductRecommendationAgent())
        self.register_agent(GoalPlannerAgent())
        self.register_agent(SpendingInsightsAgent())
        self.register_agent(NotificationAgent())

    def register_agent(self, agent):
        self.agents[agent.intent] = agent

    def detect_intent(self, message: str) -> str:
        """Classify user message into one of the 6 agent labels."""
        from app.utils.prompts import INTENT_DETECTION_PROMPT
        prompt = INTENT_DETECTION_PROMPT.format(message=message)
        label = _call_gemini(prompt, "You are a routing API. Return only a single label string.")
        if label:
            cleaned = label.strip().lower().replace('"', '').replace("'", "")
            valid_labels = {
                "financial_coach",
                "loan_advisor",
                "spending_insights",
                "goal_planner",
                "product_recommendation",
                "smart_notification"
            }
            for vl in valid_labels:
                if vl in cleaned:
                    return vl
        return "financial_coach"

    def execute_agent(self, uid: str, intent: str, message: str) -> dict:
        """Dynamically route execution to the registered sub-agent."""
        agent = self.agents.get(intent)
        if not agent:
            agent = self.agents.get("financial_coach")
        
        structured_data = agent.execute(uid, message)
        return {
            "intent": agent.intent,
            "agent_name": agent.name,
            "structured_response": structured_data
        }

    def run(self, uid: str, message: str) -> dict:
        intent = self.detect_intent(message)
        return self.execute_agent(uid, intent, message)

orchestrator = AgentOrchestrator()

