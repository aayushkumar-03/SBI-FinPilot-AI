import logging
from typing import Any, Dict, List
import json

from app.services.firestore_service import firestore_service
from app.services.ai_service import _call_gemini, _ensure_json
from app.schemas.data_schemas import (
    FinancialTwinResponse,
    FinancialTwinProjectionPoint,
    FinancialTwinGoalTimeline
)
from app.utils.prompts import FINANCIAL_TWIN_PROMPT

logger = logging.getLogger('finpilot.twin')

class TwinService:
    def get_financial_twin_projections(self, uid: str) -> FinancialTwinResponse:
        """Generate 12-month predictive modeling for a user's financial twin."""
        logger.info("Computing financial twin projections for user: %s", uid)

        # 1. Fetch current customer context from Firestore
        try:
            profile = firestore_service.get_user_profile(uid)
            accounts = firestore_service.get_accounts(uid)
            goals = firestore_service.get_goals(uid)
            transactions = firestore_service.get_transactions(uid)
        except Exception as e:
            logger.error("Error gathering user context for Financial Twin: %s", str(e))
            profile = None
            accounts = []
            goals = []
            transactions = []

        # 2. Extract baseline parameters
        savings_balance = 0.0
        debt_balance = 0.0
        for acc in accounts:
            if acc.type == 'Savings':
                savings_balance += acc.balance
            elif acc.type == 'Credit':
                debt_balance += acc.balance

        # Fallbacks for empty profiles
        income_val = 2480000.0
        if profile and profile.income:
            try:
                income_val = float(profile.income.replace('₹', '').replace(',', '').replace(' ', '').strip())
            except ValueError:
                pass
        
        monthly_income = income_val / 12.0
        monthly_expenses = 190000.0 # default expenses
        
        if savings_balance <= 0:
            savings_balance = 985000.0
        if debt_balance <= 0:
            debt_balance = 125000.0

        # Calculate emergency fund safety buffer (months of expenses covered)
        emergency_fund_months = round(savings_balance / monthly_expenses, 2) if monthly_expenses > 0 else 6.0

        # Calculate risk score (0-100) based on credit usage, debt, and saving buffer
        debt_ratio = (debt_balance / savings_balance) if savings_balance > 0 else 0.5
        risk_score = min(100, max(0, int(debt_ratio * 100 + 10)))

        # 3. Compute 12-month mathematical future progression
        months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
        projections: List[FinancialTwinProjectionPoint] = []
        
        curr_savings = savings_balance
        curr_debt = debt_balance
        curr_health = 87
        
        # Assume monthly surplus of income - expenses
        monthly_surplus = max(5000.0, monthly_income - monthly_expenses)

        for i, m in enumerate(months):
            # Projections
            curr_savings += monthly_surplus
            # Debt reduces by a flat payoff EMI of e.g. 10000 per month
            curr_debt = max(0.0, curr_debt - 10000.0)
            
            # Health score improves as savings expand and debt shrinks
            curr_health = min(100, int(87 + (i * 0.8) + (10 if curr_debt == 0 else 0)))

            projections.append(
                FinancialTwinProjectionPoint(
                    month=m,
                    projected_savings=round(curr_savings, 2),
                    projected_debt=round(curr_debt, 2),
                    health_score=curr_health
                )
            )

        # 4. Compute Goal timeline feasibility
        goal_timelines: List[FinancialTwinGoalTimeline] = []
        for g in goals:
            # Parse monthly savings
            g_save_val = 5000.0
            try:
                g_save_val = float(g.monthly_savings.replace('₹', '').replace(',', '').replace(' ', '').strip())
            except (ValueError, AttributeError):
                pass
            
            # Simple projection to 100% progress
            remaining_progress = 100 - g.progress
            if g_save_val <= 0:
                g_save_val = 5000.0
            
            # Projected months is a function of progress remaining
            target_months = max(1, int(remaining_progress / 3)) # simple linear mapping
            feasibility = 'High' if target_months < 12 else 'Medium' if target_months < 24 else 'Low'

            goal_timelines.append(
                FinancialTwinGoalTimeline(
                    goal_title=g.title,
                    target_months=target_months,
                    projected_progress=min(100, g.progress + 15), # estimate 15% progress increase in 6 mos
                    feasibility_status=feasibility
                )
            )

        # 5. Format parameters for Gemini AI explanation
        projections_str = "\n".join([
            f"- Month {p.month}: Savings ₹{p.projected_savings:,.0f}, Debt ₹{p.projected_debt:,.0f}, Health Score {p.health_score}/100"
            for p in projections
        ])

        goals_str = ", ".join([f"'{g.title}' currently at {g.progress}%" for g in goals])

        twin_prompt = FINANCIAL_TWIN_PROMPT.format(
            income=f"₹{monthly_income:,.0f}/mo",
            savings=f"₹{savings_balance:,.0f}",
            expenses=f"₹{monthly_expenses:,.0f}/mo",
            investments="₹6,20,000",
            loans=f"₹{debt_balance:,.0f}",
            goals=goals_str if goals_str else "No active goals",
            projections_data=projections_str
        )

        # 6. Call Gemini
        ai_reply = _call_gemini(twin_prompt, "You are a JSON API. Return ONLY raw JSON.")
        
        if not ai_reply:
            raise RuntimeError("Empty response received from Gemini for Financial Twin projections.")

        parsed = _ensure_json(ai_reply)
        ai_explanation = parsed.get("ai_explanation", "")
        if not ai_explanation:
            raise ValueError(f"Gemini did not return 'ai_explanation' key in JSON response: {ai_reply}")

        return FinancialTwinResponse(
            projections=projections,
            goal_timelines=goal_timelines,
            emergency_fund_prediction_months=emergency_fund_months,
            risk_score=risk_score,
            ai_explanation=ai_explanation
        )

twin_service = TwinService()
