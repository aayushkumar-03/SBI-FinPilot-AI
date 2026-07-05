from typing import List, Optional

from pydantic import BaseModel, Field


class UserProfile(BaseModel):
    uid: str
    name: str
    email: str
    customer_tier: str
    relationship_score: int
    last_seen: str
    income: Optional[str] = None
    occupation: Optional[str] = None
    risk_profile: Optional[str] = None


class AccountSummary(BaseModel):
    account_id: str
    type: str
    balance: float
    available: float
    currency: str
    goal_tag: Optional[str] = None


class TransactionRecord(BaseModel):
    transaction_id: str
    account_id: str
    amount: float
    merchant: str
    category: str
    description: str
    posted_at: str
    status: str


class PaymentRequest(BaseModel):
    payee: str
    amount: float
    account_id: str
    note: Optional[str] = None


class PaymentResponse(BaseModel):
    payment_id: str
    status: str
    detail: str


class InsightItem(BaseModel):
    insight_id: str
    type: str
    summary: str
    detail: str
    priority: str
    created_at: str


class ProactiveAction(BaseModel):
    action_id: str
    title: str
    description: str
    source_agent: str
    status: str


class AiMessageRequest(BaseModel):
    message: str = Field(..., min_length=1)


class AiMessageResponse(BaseModel):
    reply: str


class DashboardSummary(BaseModel):
    relationship_score: int
    financial_health_score: int
    savings: str
    monthly_spending: str
    upcoming_emi: str
    cash_flow: List[dict]
    quick_actions: List[str]


class GoalItem(BaseModel):
    title: str
    progress: int
    deadline: str
    monthly_savings: str
    prediction: str


class RecommendationItem(BaseModel):
    title: str
    eligibility: str
    benefits: List[str]
    reason: str
    confidence_score: int


class LoanAdvisorEstimate(BaseModel):
    amount: int
    tenure_years: int
    emi: int
    rate: float
    eligibility_score: int
    processing_time: str
    college: str
    course: str
    ai_suggestion: str
    documents: List[str]


class FinancialHealthSummary(BaseModel):
    overall_score: int
    category_scores: List[dict]
    savings: str
    investments: str
    debt: str
    emergency_fund: str
    credit_usage: str
    ai_insights: List[str]


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]


class ChatResponse(BaseModel):
    reply: str


class NotificationItem(BaseModel):
    title: str
    detail: str
    badge: str
    time: str
    unread: bool


# === Agentic AI Specialized Response Models ===

class FinancialCoachResponse(BaseModel):
    coach_advice: str
    relationship_score_impact: int
    action_steps: List[str]
    recommended_habit: str


class LoanAdvisorResponse(BaseModel):
    loan_type: str
    max_eligible_amount: float
    suggested_tenure_years: int
    estimated_emi: float
    documents_required: List[str]
    eligibility_score: int
    ai_reasoning: str


class SpendingInsightsResponse(BaseModel):
    monthly_spend_total: float
    highest_category: str
    unusual_spending_detected: bool
    anomalies: List[str]
    budget_adherence_percent: int
    savings_recommendation: str


class GoalPlannerResponse(BaseModel):
    goal_name: str
    monthly_savings_needed: float
    months_to_target: int
    feasibility_rating: str
    prediction_analysis: str
    suggested_adjustments: List[str]


class ProductRecommendationResponse(BaseModel):
    recommended_products: List[dict]
    investment_allocation_strategy: str


class SmartNotificationResponse(BaseModel):
    notifications: List[dict]


class OrchestratedAiResponse(BaseModel):
    intent: str
    agent_name: str
    structured_response: dict


# === Financial Twin Predictive Response Models ===

class FinancialTwinProjectionPoint(BaseModel):
    month: str
    projected_savings: float
    projected_debt: float
    health_score: int


class FinancialTwinGoalTimeline(BaseModel):
    goal_title: str
    target_months: int
    projected_progress: int
    feasibility_status: str


class FinancialTwinResponse(BaseModel):
    projections: List[FinancialTwinProjectionPoint]
    goal_timelines: List[FinancialTwinGoalTimeline]
    emergency_fund_prediction_months: float
    risk_score: int
    ai_explanation: str


# === Smart Financial Journey Response Models ===

class JourneyStep(BaseModel):
    title: str
    status: str  # 'completed', 'active', 'recommended', 'locked'
    description: str
    target_amount: Optional[str] = None
    current_amount: Optional[str] = None
    action_label: Optional[str] = None
    action_url: Optional[str] = None


class FinancialJourneyResponse(BaseModel):
    steps: List[JourneyStep]
    current_stage: str
    next_milestone: str


