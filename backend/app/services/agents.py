from abc import ABC, abstractmethod
from typing import Any, Dict, Type
import logging

from pydantic import BaseModel

from app.services.ai_service import _call_gemini, _ensure_json
from app.services.firestore_service import firestore_service
from app.schemas import data_schemas
from app.utils import prompts

logger = logging.getLogger('finpilot.agents')

class BaseAgent(ABC):
    def __init__(self, name: str, intent: str, prompt_template: str, response_model: Type[BaseModel]):
        self.name = name
        self.intent = intent
        self.prompt_template = prompt_template
        self.response_model = response_model

    @abstractmethod
    def get_context(self, uid: str) -> Dict[str, Any]:
        """Fetch agent-specific context parameters from Firestore/DB."""
        pass

    def execute(self, uid: str, message: str) -> Dict[str, Any]:
        """Core execution node for the specialized sub-agent."""
        logger.info("Executing specialized sub-agent: %s", self.name)
        
        # 1. Gather context
        try:
            context = self.get_context(uid)
        except Exception as e:
            logger.error("Failed to gather database context for agent %s: %s", self.name, str(e))
            context = {}

        # 2. Format prompt
        formatted_prompt = self.prompt_template.format(message=message, **context)

        # 3. Call Gemini
        response_text = _call_gemini(formatted_prompt, "You are a JSON API. Return ONLY raw JSON.")
        if not response_text:
            raise RuntimeError(f"Empty response text received from Gemini for agent {self.name}.")

        # 4. Parse & validate
        structured_data = _ensure_json(response_text)
        if "error" in structured_data:
            logger.error("Failed to parse agent JSON output: %s", response_text)
            raise ValueError(f"Agent response was not valid JSON: {response_text}")

        # Enforce validation using response_model
        try:
            validated_obj = self.response_model(**structured_data)
            return validated_obj.model_dump()
        except Exception as e:
            logger.warning("Response model validation failed for agent %s: %s. Returning parsed dict.", self.name, str(e))
            return structured_data


class FinancialCoachAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Financial Coach Agent",
            intent="financial_coach",
            prompt_template=prompts.FINANCIAL_COACH_AGENT_PROMPT,
            response_model=data_schemas.FinancialCoachResponse
        )

    def get_context(self, uid: str) -> Dict[str, Any]:
        profile = firestore_service.get_user_profile(uid)
        accounts = firestore_service.get_accounts(uid)
        
        profile_ctx = f"Name: {profile.name if profile else 'Aarav Mehta'}, Tier: {profile.customer_tier if profile else 'Gold'}, Relationship Score: {profile.relationship_score if profile else 92}/100"
        accounts_ctx = ", ".join([f"Account {acc.account_id} ({acc.type}): Balance ₹{acc.balance}" for acc in accounts])
        
        return {
            "profile_ctx": profile_ctx,
            "accounts_ctx": accounts_ctx
        }


class LoanAdvisorAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Loan Advisor Agent",
            intent="loan_advisor",
            prompt_template=prompts.LOAN_ADVISOR_AGENT_PROMPT,
            response_model=data_schemas.LoanAdvisorResponse
        )

    def get_context(self, uid: str) -> Dict[str, Any]:
        profile = firestore_service.get_user_profile(uid)
        accounts = firestore_service.get_accounts(uid)
        
        profile_ctx = f"Name: {profile.name if profile else 'Aarav Mehta'}, Tier: {profile.customer_tier if profile else 'Gold'}, Relationship Score: {profile.relationship_score if profile else 92}/100"
        accounts_ctx = ", ".join([f"Account {acc.account_id} ({acc.type}): Balance ₹{acc.balance}" for acc in accounts])
        
        return {
            "profile_ctx": profile_ctx,
            "accounts_ctx": accounts_ctx
        }


class ProductRecommendationAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="SBI Product Recommendation Agent",
            intent="product_recommendation",
            prompt_template=prompts.PRODUCT_RECOMMENDATION_AGENT_PROMPT,
            response_model=data_schemas.ProductRecommendationResponse
        )

    def get_context(self, uid: str) -> Dict[str, Any]:
        profile = firestore_service.get_user_profile(uid)
        accounts = firestore_service.get_accounts(uid)
        goals = firestore_service.get_goals(uid)
        
        profile_ctx = f"Name: {profile.name if profile else 'Aarav Mehta'}, Tier: {profile.customer_tier if profile else 'Gold'}, Relationship Score: {profile.relationship_score if profile else 92}/100"
        accounts_ctx = ", ".join([f"Account {acc.account_id} ({acc.type}): Balance ₹{acc.balance}" for acc in accounts])
        goals_ctx = ", ".join([f"Goal '{g.title}': Progress {g.progress}%" for g in goals])
        
        return {
            "profile_ctx": profile_ctx,
            "accounts_ctx": accounts_ctx,
            "goals_ctx": goals_ctx
        }


class GoalPlannerAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Goal Planner Agent",
            intent="goal_planner",
            prompt_template=prompts.GOAL_PLANNER_AGENT_PROMPT,
            response_model=data_schemas.GoalPlannerResponse
        )

    def get_context(self, uid: str) -> Dict[str, Any]:
        profile = firestore_service.get_user_profile(uid)
        accounts = firestore_service.get_accounts(uid)
        goals = firestore_service.get_goals(uid)
        
        profile_ctx = f"Name: {profile.name if profile else 'Aarav Mehta'}, Tier: {profile.customer_tier if profile else 'Gold'}, Relationship Score: {profile.relationship_score if profile else 92}/100"
        accounts_ctx = ", ".join([f"Account {acc.account_id} ({acc.type}): Balance ₹{acc.balance}" for acc in accounts])
        goals_ctx = ", ".join([f"Goal '{g.title}': Progress {g.progress}%" for g in goals])
        
        return {
            "profile_ctx": profile_ctx,
            "accounts_ctx": accounts_ctx,
            "goals_ctx": goals_ctx
        }


class SpendingInsightsAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Spending Insights Agent",
            intent="spending_insights",
            prompt_template=prompts.SPENDING_INSIGHTS_AGENT_PROMPT,
            response_model=data_schemas.SpendingInsightsResponse
        )

    def get_context(self, uid: str) -> Dict[str, Any]:
        profile = firestore_service.get_user_profile(uid)
        accounts = firestore_service.get_accounts(uid)
        transactions = firestore_service.get_transactions(uid)
        
        profile_ctx = f"Name: {profile.name if profile else 'Aarav Mehta'}, Tier: {profile.customer_tier if profile else 'Gold'}, Relationship Score: {profile.relationship_score if profile else 92}/100"
        accounts_ctx = ", ".join([f"Account {acc.account_id} ({acc.type}): Balance ₹{acc.balance}" for acc in accounts])
        transactions_ctx = ", ".join([f"{t.posted_at}: {t.merchant} ({t.category}) ₹{t.amount}" for t in transactions[:5]])
        
        return {
            "profile_ctx": profile_ctx,
            "accounts_ctx": accounts_ctx,
            "transactions_ctx": transactions_ctx
        }


class NotificationAgent(BaseAgent):
    def __init__(self):
        super().__init__(
            name="Smart Notification Agent",
            intent="smart_notification",
            prompt_template=prompts.SMART_NOTIFICATION_AGENT_PROMPT,
            response_model=data_schemas.SmartNotificationResponse
        )

    def get_context(self, uid: str) -> Dict[str, Any]:
        profile = firestore_service.get_user_profile(uid)
        accounts = firestore_service.get_accounts(uid)
        notifications = firestore_service.get_notifications(uid)
        
        profile_ctx = f"Name: {profile.name if profile else 'Aarav Mehta'}, Tier: {profile.customer_tier if profile else 'Gold'}, Relationship Score: {profile.relationship_score if profile else 92}/100"
        accounts_ctx = ", ".join([f"Account {acc.account_id} ({acc.type}): Balance ₹{acc.balance}" for acc in accounts])
        notifications_ctx = ", ".join([f"Alert '{n.title}': {n.detail}" for n in notifications])
        
        return {
            "profile_ctx": profile_ctx,
            "accounts_ctx": accounts_ctx,
            "notifications_ctx": notifications_ctx
        }
