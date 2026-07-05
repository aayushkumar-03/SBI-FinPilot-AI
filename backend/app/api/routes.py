import logging
from typing import List, Optional


# pyrefly: ignore [missing-import]
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

try:
    from firebase_admin import auth as firebase_auth
except ImportError:
    firebase_auth = None

from app.schemas import auth_schemas, data_schemas
from app.services import ai_service, firestore_service
from app.services.twin_service import twin_service

router = APIRouter()
security = HTTPBearer()


def get_current_user(credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)) -> str:
    logger = logging.getLogger('finpilot.auth')
    if not credentials:
        logger.info("Authentication: No credentials provided, using default demo-user.")
        return 'demo-user'
    token = credentials.credentials
    logger.info("Authentication: Received bearer token starting with: %s...", token[:12] if token else "")
    if token in ('demo-token', 'demo-access-token'):
        logger.info("Authentication: Recognized demo token, returning demo-user.")
        return 'demo-user'
    
    if not firebase_auth:
        logger.info("Authentication: Firebase admin SDK is not loaded. Returning fallback demo-user.")
        return 'demo-user'
        
    try:
        decoded_token = firebase_auth.verify_id_token(token)
        uid = decoded_token['uid']
        logger.info("Authentication: Token verified successfully for UID: %s", uid)
        return uid
    except Exception as e:
        logger.error("Authentication: Failed to verify id token: %s", str(e), exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid authentication token: {str(e)}"
        )


@router.post('/auth/token', response_model=auth_schemas.AuthTokenResponse)
def auth_token(payload: auth_schemas.AuthTokenRequest):
    token = firestore_service.verify_user(payload.id_token)
    if not token:
        raise HTTPException(status_code=401, detail='Invalid auth token')
    return {'access_token': token, 'token_type': 'bearer'}


@router.post('/auth/login', response_model=auth_schemas.AuthResponse, status_code=status.HTTP_200_OK)
def login(payload: auth_schemas.AuthRequest) -> auth_schemas.AuthResponse:
    if '@' not in payload.email:
        raise HTTPException(status_code=400, detail='Invalid email format')
    return auth_schemas.AuthResponse(access_token='demo-access-token', token_type='bearer', user_id='demo-user')


@router.post('/auth/register', response_model=auth_schemas.AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: auth_schemas.RegisterRequest) -> auth_schemas.AuthResponse:
    return auth_schemas.AuthResponse(access_token='demo-access-token', token_type='bearer', user_id='demo-user')


@router.get('/users/me', response_model=data_schemas.UserProfile)
def get_user_profile(uid: str = Depends(get_current_user)) -> data_schemas.UserProfile:
    return firestore_service.get_user_profile(uid)


@router.put('/users/me', response_model=data_schemas.UserProfile)
def update_profile(payload: dict, uid: str = Depends(get_current_user)) -> data_schemas.UserProfile:
    return firestore_service.update_user_profile(uid, payload)


@router.get('/dashboard', response_model=data_schemas.DashboardSummary)
def get_dashboard(uid: str = Depends(get_current_user)) -> data_schemas.DashboardSummary:
    return firestore_service.get_dashboard_summary(uid)


@router.get('/profile', response_model=data_schemas.UserProfile)
def get_profile(uid: str = Depends(get_current_user)) -> data_schemas.UserProfile:
    return firestore_service.get_user_profile(uid)


@router.get('/accounts', response_model=List[data_schemas.AccountSummary])
def get_accounts(uid: str = Depends(get_current_user)) -> List[data_schemas.AccountSummary]:
    return firestore_service.get_accounts(uid)


@router.get('/transactions', response_model=List[data_schemas.TransactionRecord])
def get_transactions(uid: str = Depends(get_current_user)) -> List[data_schemas.TransactionRecord]:
    return firestore_service.get_transactions(uid)


@router.post('/payments', response_model=data_schemas.PaymentResponse, status_code=status.HTTP_201_CREATED)
def create_payment(payload: data_schemas.PaymentRequest, uid: str = Depends(get_current_user)) -> data_schemas.PaymentResponse:
    return firestore_service.create_payment(uid, payload)


@router.get('/recommendations', response_model=List[data_schemas.RecommendationItem])
def get_recommendations(uid: str = Depends(get_current_user)) -> List[data_schemas.RecommendationItem]:
    return firestore_service.get_recommendations(uid)


@router.get('/loan-advisor', response_model=data_schemas.LoanAdvisorEstimate)
def get_loan_advisor(uid: str = Depends(get_current_user)) -> data_schemas.LoanAdvisorEstimate:
    return firestore_service.get_loan_advisor_estimate(uid)


@router.get('/financial-health', response_model=data_schemas.FinancialHealthSummary)
def get_financial_health(uid: str = Depends(get_current_user)) -> data_schemas.FinancialHealthSummary:
    return firestore_service.get_financial_health(uid)


@router.get('/goals', response_model=List[data_schemas.GoalItem])
def get_goals(uid: str = Depends(get_current_user)) -> List[data_schemas.GoalItem]:
    return firestore_service.get_goals(uid)


@router.post('/goals', response_model=data_schemas.GoalItem, status_code=status.HTTP_201_CREATED)
def create_goal(payload: data_schemas.GoalItem, uid: str = Depends(get_current_user)) -> data_schemas.GoalItem:
    return firestore_service.create_goal(uid, payload)


@router.get('/notifications', response_model=List[data_schemas.NotificationItem])
def get_notifications(uid: str = Depends(get_current_user)) -> List[data_schemas.NotificationItem]:
    return firestore_service.get_notifications(uid)


@router.get('/insights', response_model=List[data_schemas.InsightItem])
def get_insights(uid: str = Depends(get_current_user)) -> List[data_schemas.InsightItem]:
    return firestore_service.get_insights(uid)


@router.post('/chat', response_model=data_schemas.ChatResponse)
def post_chat(payload: data_schemas.ChatRequest, uid: str = Depends(get_current_user)) -> data_schemas.ChatResponse:
    """Chat endpoint - processes user message with Gemini AI."""
    logger = logging.getLogger('finpilot.routes')
    logger.info("Request Payload: Received POST on /chat from user %s. Payload: %s", uid, payload.model_dump_json())
    if not payload.messages:
        return data_schemas.ChatResponse(reply='How can I help you with your finances today?')
    
    # Get the latest user message
    latest_msg = payload.messages[-1].content
    ai_request = type('obj', (object,), {'message': latest_msg})()
    
    # Get AI response using Gemini
    ai_response = ai_service.send_ai_message(uid, ai_request)
    return data_schemas.ChatResponse(reply=ai_response.reply)


@router.get('/ai/proactive', response_model=List[data_schemas.ProactiveAction])
def get_proactive_actions(uid: str = Depends(get_current_user)) -> List[data_schemas.ProactiveAction]:
    """Get proactive financial insights powered by Gemini."""
    return ai_service.fetch_proactive_recommendations(uid)


@router.post('/ai/message', response_model=data_schemas.AiMessageResponse)
def post_ai_message(payload: data_schemas.AiMessageRequest, uid: str = Depends(get_current_user)) -> data_schemas.AiMessageResponse:
    """Send message to AI and get response using Gemini."""
    logger = logging.getLogger('finpilot.routes')
    logger.info("Request Payload: Received POST on /ai/message from user %s. Payload: %s", uid, payload.model_dump_json())
    return ai_service.send_ai_message(uid, payload)


@router.post('/ai/recommendations', response_model=dict)
def ai_generate_recommendations(uid: str = Depends(get_current_user)) -> dict:
    """Generate AI-powered product recommendations using Gemini."""
    customer_data = {
        'name': 'Aarav Mehta',
        'relationship_score': 92,
        'customer_tier': 'Gold',
        'income': '₹ 24,80,000',
        'risk_profile': 'Moderate',
        'savings': '₹ 9.8L',
        'investments': '₹ 6.2L',
        'monthly_income': '₹ 2,06,666',
        'goals': ['Travel Fund', 'Home Downpayment', 'Emergency Reserve'],
    }
    return ai_service.generate_recommendations(uid, customer_data)


@router.post('/ai/financial-analysis', response_model=dict)
def ai_analyze_financial_health(uid: str = Depends(get_current_user)) -> dict:
    """Analyze financial health using Gemini AI."""
    customer_data = {
        'name': 'Aarav Mehta',
        'relationship_score': 92,
        'monthly_income': '₹ 2,06,666',
        'monthly_spending': '₹ 1,90,000',
        'savings': '₹ 9.8L',
        'investments': '₹ 6.2L',
        'debt': '₹ 2.1L',
        'emergency_fund': '6 months',
        'credit_usage': 32,
    }
    return ai_service.analyze_financial_health(uid, customer_data)


@router.post('/ai/loan-estimate/{loan_type}', response_model=dict)
def ai_estimate_loan(loan_type: str, uid: str = Depends(get_current_user)) -> dict:
    """Get AI-powered loan eligibility estimate using Gemini."""
    customer_data = {
        'name': 'Aarav Mehta',
        'annual_income': '₹ 24,80,000',
        'debt': '₹ 2.1L',
        'credit_score': 760,
        'employment': 'Salaried - Senior Product Manager',
        'existing_emi': '₹ 10,500',
    }
    return ai_service.estimate_loan_eligibility(uid, loan_type, customer_data)


@router.post('/ai/clear-history')
def clear_ai_history(uid: str = Depends(get_current_user)) -> dict:
    """Clear conversation history for user."""
    ai_service.clear_conversation_history(uid)
    return {'status': 'success', 'message': 'Conversation history cleared'}


# === Agentic AI Specialized Endpoints ===

@router.post('/ai/agent/coach', response_model=data_schemas.OrchestratedAiResponse)
def post_agent_coach(payload: data_schemas.AiMessageRequest, uid: str = Depends(get_current_user)) -> data_schemas.OrchestratedAiResponse:
    """Trigger the specialized Financial Coach Agent."""
    res = ai_service.orchestrator.execute_agent(uid, "financial_coach", payload.message)
    return data_schemas.OrchestratedAiResponse(
        intent=res["intent"],
        agent_name=res["agent_name"],
        structured_response=res["structured_response"]
    )


@router.post('/ai/agent/loan', response_model=data_schemas.OrchestratedAiResponse)
def post_agent_loan(payload: data_schemas.AiMessageRequest, uid: str = Depends(get_current_user)) -> data_schemas.OrchestratedAiResponse:
    """Trigger the specialized Loan Advisor Agent."""
    res = ai_service.orchestrator.execute_agent(uid, "loan_advisor", payload.message)
    return data_schemas.OrchestratedAiResponse(
        intent=res["intent"],
        agent_name=res["agent_name"],
        structured_response=res["structured_response"]
    )


@router.post('/ai/agent/spending', response_model=data_schemas.OrchestratedAiResponse)
def post_agent_spending(payload: data_schemas.AiMessageRequest, uid: str = Depends(get_current_user)) -> data_schemas.OrchestratedAiResponse:
    """Trigger the specialized Spending Insights Agent."""
    res = ai_service.orchestrator.execute_agent(uid, "spending_insights", payload.message)
    return data_schemas.OrchestratedAiResponse(
        intent=res["intent"],
        agent_name=res["agent_name"],
        structured_response=res["structured_response"]
    )


@router.post('/ai/agent/goals', response_model=data_schemas.OrchestratedAiResponse)
def post_agent_goals(payload: data_schemas.AiMessageRequest, uid: str = Depends(get_current_user)) -> data_schemas.OrchestratedAiResponse:
    """Trigger the specialized Goal Planner Agent."""
    res = ai_service.orchestrator.execute_agent(uid, "goal_planner", payload.message)
    return data_schemas.OrchestratedAiResponse(
        intent=res["intent"],
        agent_name=res["agent_name"],
        structured_response=res["structured_response"]
    )


@router.post('/ai/agent/recommendations', response_model=data_schemas.OrchestratedAiResponse)
def post_agent_recommendations(payload: data_schemas.AiMessageRequest, uid: str = Depends(get_current_user)) -> data_schemas.OrchestratedAiResponse:
    """Trigger the specialized SBI Product Recommendation Agent."""
    res = ai_service.orchestrator.execute_agent(uid, "product_recommendation", payload.message)
    return data_schemas.OrchestratedAiResponse(
        intent=res["intent"],
        agent_name=res["agent_name"],
        structured_response=res["structured_response"]
    )


@router.post('/ai/agent/notifications', response_model=data_schemas.OrchestratedAiResponse)
def post_agent_notifications(payload: data_schemas.AiMessageRequest, uid: str = Depends(get_current_user)) -> data_schemas.OrchestratedAiResponse:
    """Trigger the specialized Smart Notification Agent."""
    res = ai_service.orchestrator.execute_agent(uid, "smart_notification", payload.message)
    return data_schemas.OrchestratedAiResponse(
        intent=res["intent"],
        agent_name=res["agent_name"],
        structured_response=res["structured_response"]
    )


@router.get('/ai/financial-twin', response_model=data_schemas.FinancialTwinResponse)
def get_financial_twin(uid: str = Depends(get_current_user)) -> data_schemas.FinancialTwinResponse:
    """Get the customer's financial twin projections."""
    return twin_service.get_financial_twin_projections(uid)


@router.get('/financial-journey', response_model=data_schemas.FinancialJourneyResponse)
def get_financial_journey(uid: str = Depends(get_current_user)) -> data_schemas.FinancialJourneyResponse:
    """Get the customer's personalized financial journey timeline roadmap."""
    return firestore_service.get_financial_journey(uid)


@router.post('/ai/message/stream')
def post_ai_message_stream(payload: data_schemas.AiMessageRequest, uid: str = Depends(get_current_user)):
    """Stream conversation message responses directly from Gemini."""
    from fastapi.responses import StreamingResponse
    logger = logging.getLogger('finpilot.routes')
    logger.info("DEBUG Stream Endpoint: ai_service.settings.gemini_api_key = %s", ai_service.settings.gemini_api_key)
    logger.info("DEBUG Stream Endpoint: bool(ai_service.settings.gemini_api_key) = %s", bool(ai_service.settings.gemini_api_key))
    logger.info("DEBUG Stream Endpoint: ai_service.MODEL_NAME = %s", getattr(ai_service, 'MODEL_NAME', 'Not set'))

    if not ai_service.settings.gemini_api_key:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="GEMINI_API_KEY is not configured in backend/.env. Please set it to enable live AI streaming."
        )
        
    def event_generator():
        # Get history context
        history = ai_service._get_conversation_history(uid)
        prompt_lines = [f"{msg['role']}: {msg['content']}" for msg in history]
        prompt_lines.append(f"user: {payload.message}")
        prompt = "\n".join(prompt_lines)
        
        # Save user message to history
        ai_service._save_conversation(uid, 'user', payload.message)
        
        system_instruction = "You are SBI FinPilot AI, a premium banking assistant."
        
        full_reply_parts = []
        try:
            model = ai_service.genai.GenerativeModel(
                'gemini-2.5-flash',
                system_instruction=system_instruction,
            )
            response = model.generate_content(prompt, stream=True)
            for chunk in response:
                try:
                    text = chunk.text
                    if text:
                        full_reply_parts.append(text)
                        yield text
                except (ValueError, IndexError, AttributeError):
                    continue
            
            # Save assistant response to history
            if full_reply_parts:
                ai_service._save_conversation(uid, 'assistant', "".join(full_reply_parts))
        except Exception as e:
            import traceback
            tb_str = traceback.format_exc()
            logger.error("Streaming error: %s\nStack Trace:\n%s", str(e), tb_str)
            # Yield fallback response
            fallback_res = ai_service._get_fallback_mock_response(payload.message, system_instruction)
            try:
                # Parse advice if mock returned a JSON payload
                data = json.loads(fallback_res)
                if "structured_response" in data and "coach_advice" in data["structured_response"]:
                    fallback_res = data["structured_response"]["coach_advice"]
            except Exception:
                pass
            yield f"\n{fallback_res}"

    return StreamingResponse(event_generator(), media_type="text/plain")



