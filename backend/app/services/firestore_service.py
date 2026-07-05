from typing import Any, Dict, List, Optional

from app.db.firestore_client import get_firestore_client
from app.schemas.data_schemas import (
    AccountSummary,
    DashboardSummary,
    FinancialHealthSummary,
    GoalItem,
    InsightItem,
    LoanAdvisorEstimate,
    NotificationItem,
    PaymentRequest,
    PaymentResponse,
    ProactiveAction,
    RecommendationItem,
    TransactionRecord,
    UserProfile,
)


class FirestoreService:
    def __init__(self) -> None:
        self.client = get_firestore_client()

    def _doc(self, collection: str, uid: str) -> Optional[Dict[str, Any]]:
        if not self.client:
            return None
        try:
            doc_ref = self.client.collection(collection).document(uid)
            doc = doc_ref.get()
            return doc.to_dict() if doc.exists else None
        except Exception:
            return None

    def _seed_user_data(self, uid: str) -> None:
        if not self.client:
            return
        
        try:
            # 1. Seed user profile
            user_ref = self.client.collection('users').document(uid)
            if not user_ref.get().exists:
                user_ref.set({
                    'name': 'Aarav Mehta',
                    'email': 'aarav.mehta@sbifinpilot.com',
                    'customer_tier': 'Gold',
                    'relationship_score': 92,
                    'last_seen': 'Just now',
                    'income': '₹ 24,80,000',
                    'occupation': 'Senior Product Manager',
                    'risk_profile': 'Moderate'
                })
                
            # 2. Seed accounts
            accounts_ref = self.client.collection('accounts')
            accounts = list(accounts_ref.where('uid', '==', uid).stream())
            if not accounts:
                accounts_ref.document(f"{uid}-SBI-1001").set({
                    'accountId': 'SBI-1001',
                    'uid': uid,
                    'type': 'Savings',
                    'balance': 985000.0,
                    'available': 982000.0,
                    'currency': 'INR',
                    'goalTag': 'Emergency'
                })
                accounts_ref.document(f"{uid}-SBI-2002").set({
                    'accountId': 'SBI-2002',
                    'uid': uid,
                    'type': 'Credit',
                    'balance': 125000.0,
                    'available': 375000.0,
                    'currency': 'INR',
                    'goalTag': 'Spend'
                })
                
            # 3. Seed transactions
            txn_ref = self.client.collection('transactions')
            txns = list(txn_ref.where('uid', '==', uid).stream())
            if not txns:
                txn_ref.document(f"{uid}-TXN-001").set({
                    'transactionId': 'TXN-001',
                    'accountId': 'SBI-1001',
                    'uid': uid,
                    'amount': 4320.0,
                    'merchant': 'Amazon India',
                    'category': 'Shopping',
                    'description': 'Electronics purchase',
                    'postedAt': '2026-07-02',
                    'status': 'Confirmed'
                })
                txn_ref.document(f"{uid}-TXN-002").set({
                    'transactionId': 'TXN-002',
                    'accountId': 'SBI-1001',
                    'uid': uid,
                    'amount': 8900.0,
                    'merchant': 'SBI Life Pay',
                    'category': 'Insurance',
                    'description': 'Premium payment',
                    'postedAt': '2026-07-01',
                    'status': 'Scheduled'
                })
                
            # 4. Seed goals
            goals_ref = self.client.collection('goals')
            goals = list(goals_ref.where('uid', '==', uid).stream())
            if not goals:
                goals_ref.document(f"{uid}-GOAL-001").set({
                    'uid': uid,
                    'title': 'Travel Fund',
                    'progress': 76,
                    'deadline': '2027-02-14',
                    'monthlySavings': '₹ 8,500',
                    'prediction': 'On track'
                })
                goals_ref.document(f"{uid}-GOAL-002").set({
                    'uid': uid,
                    'title': 'Home Downpayment',
                    'progress': 52,
                    'deadline': '2028-06-01',
                    'monthlySavings': '₹ 15,000',
                    'prediction': 'Moderate'
                })
                goals_ref.document(f"{uid}-GOAL-003").set({
                    'uid': uid,
                    'title': 'Emergency Reserve',
                    'progress': 88,
                    'deadline': '2026-12-30',
                    'monthlySavings': '₹ 9,000',
                    'prediction': 'Ahead'
                })
                
            # 5. Seed notifications
            notif_ref = self.client.collection('notifications')
            notifs = list(notif_ref.where('uid', '==', uid).stream())
            if not notifs:
                notif_ref.document(f"{uid}-NOTIF-001").set({
                    'uid': uid,
                    'title': 'Bill reminder',
                    'detail': 'Electricity bill due tomorrow',
                    'badge': 'High',
                    'time': '2m ago',
                    'unread': True
                })
                notif_ref.document(f"{uid}-NOTIF-002").set({
                    'uid': uid,
                    'title': 'AI insight',
                    'detail': 'Suggested reallocation of ₹15,000 to savings',
                    'badge': 'Medium',
                    'time': '1h ago',
                    'unread': False
                })
                notif_ref.document(f"{uid}-NOTIF-003").set({
                    'uid': uid,
                    'title': 'Offer available',
                    'detail': 'Pre-approved home loan offer with 7.35% p.a.',
                    'badge': 'Low',
                    'time': 'Today',
                    'unread': True
                })

            # 6. Seed insights
            insights_ref = self.client.collection('insights')
            insights = list(insights_ref.where('uid', '==', uid).stream())
            if not insights:
                insights_ref.document(f"{uid}-INS-001").set({
                    'uid': uid,
                    'insightId': 'INS-001',
                    'type': 'savings',
                    'summary': 'Boost your emergency fund',
                    'detail': 'Moving ₹5,000 monthly into savings can improve your resilience score.',
                    'priority': 'high',
                    'createdAt': '2026-07-04'
                })
        except Exception as e:
            # Silently log errors in seeding
            print(f"Error seeding firestore user records: {e}")

    def verify_user(self, id_token: str) -> Optional[str]:
        if not id_token:
            return None
        return 'demo-access-token' if len(id_token) >= 10 else None

    def get_user_profile(self, uid: str) -> UserProfile:
        if self.client:
            self._seed_user_data(uid)
            doc = self._doc('users', uid)
            if doc:
                return UserProfile(
                    uid=uid,
                    name=doc.get('name', 'Aarav Mehta'),
                    email=doc.get('email', 'aarav.mehta@example.com'),
                    customer_tier=doc.get('customer_tier', 'Gold'),
                    relationship_score=int(doc.get('relationship_score', 92)),
                    last_seen=doc.get('last_seen', 'Just now'),
                    income=doc.get('income', '₹ 24,80,000'),
                    occupation=doc.get('occupation', 'Senior Product Manager'),
                    risk_profile=doc.get('risk_profile', 'Moderate'),
                )
        return UserProfile(
            uid=uid,
            name='Aarav Mehta',
            email='aarav.mehta@example.com',
            customer_tier='Gold',
            relationship_score=92,
            last_seen='Just now',
            income='₹ 24,80,000',
            occupation='Senior Product Manager',
            risk_profile='Moderate',
        )

    def update_user_profile(self, uid: str, profile_data: Dict[str, Any]) -> UserProfile:
        if self.client:
            try:
                user_ref = self.client.collection('users').document(uid)
                user_ref.update(profile_data)
            except Exception as e:
                print(f"Error updating user profile: {e}")
        return self.get_user_profile(uid)

    def get_accounts(self, uid: str) -> List[AccountSummary]:
        if self.client:
            self._seed_user_data(uid)
            try:
                docs = self.client.collection('accounts').where('uid', '==', uid).stream()
                accounts = []
                for doc_ref in docs:
                    doc = doc_ref.to_dict()
                    accounts.append(AccountSummary(
                        account_id=doc.get('accountId', 'SBI-1001'),
                        type=doc.get('type', 'Savings'),
                        balance=float(doc.get('balance', 0.0)),
                        available=float(doc.get('available', 0.0)),
                        currency=doc.get('currency', 'INR'),
                        goal_tag=doc.get('goalTag'),
                    ))
                if accounts:
                    return accounts
            except Exception as e:
                print(f"Error fetching accounts: {e}")
        return [
            AccountSummary(
                account_id='SBI-1001',
                type='Savings',
                balance=985000.0,
                available=982000.0,
                currency='INR',
                goal_tag='Emergency',
            ),
            AccountSummary(
                account_id='SBI-2002',
                type='Credit',
                balance=125000.0,
                available=375000.0,
                currency='INR',
                goal_tag='Spend',
            ),
        ]

    def get_transactions(self, uid: str) -> List[TransactionRecord]:
        if self.client:
            self._seed_user_data(uid)
            try:
                docs = self.client.collection('transactions').where('uid', '==', uid).stream()
                txns = []
                for doc_ref in docs:
                    doc = doc_ref.to_dict()
                    txns.append(TransactionRecord(
                        transaction_id=doc.get('transactionId', 'TXN-001'),
                        account_id=doc.get('accountId', 'SBI-1001'),
                        amount=float(doc.get('amount', 0.0)),
                        merchant=doc.get('merchant', 'Amazon India'),
                        category=doc.get('category', 'Shopping'),
                        description=doc.get('description', ''),
                        posted_at=doc.get('postedAt', '2026-07-02'),
                        status=doc.get('status', 'Confirmed'),
                    ))
                if txns:
                    txns.sort(key=lambda x: x.posted_at, reverse=True)
                    return txns
            except Exception as e:
                print(f"Error fetching transactions: {e}")
        return [
            TransactionRecord(
                transaction_id='TXN-001',
                account_id='SBI-1001',
                amount=4320.0,
                merchant='Amazon India',
                category='Shopping',
                description='Electronics purchase',
                posted_at='2026-07-02',
                status='Confirmed',
            ),
            TransactionRecord(
                transaction_id='TXN-002',
                account_id='SBI-1001',
                amount=8900.0,
                merchant='SBI Life Pay',
                category='Insurance',
                description='Premium payment',
                posted_at='2026-07-01',
                status='Scheduled',
            ),
        ]

    def create_payment(self, uid: str, payload: PaymentRequest) -> PaymentResponse:
        import datetime
        payment_id = f"PAY-{datetime.datetime.now().strftime('%M%S')}"
        
        if self.client:
            self._seed_user_data(uid)
            try:
                # Find the account and deduct the balance
                account_id = payload.account_id
                account_doc_id = f"{uid}-{account_id}"
                account_ref = self.client.collection('accounts').document(account_doc_id)
                account_snap = account_ref.get()
                
                if account_snap.exists:
                    acc_data = account_snap.to_dict()
                    balance = float(acc_data.get('balance', 0.0))
                    available = float(acc_data.get('available', 0.0))
                    
                    if acc_data.get('type') == 'Credit':
                        new_balance = balance + payload.amount
                        new_available = available - payload.amount
                    else:
                        new_balance = balance - payload.amount
                        new_available = available - payload.amount
                    
                    account_ref.update({
                        'balance': new_balance,
                        'available': new_available
                    })
                
                # Create transaction record
                txn_id = f"TXN-{datetime.datetime.now().strftime('%d%H%M%S')}"
                self.client.collection('transactions').document(f"{uid}-{txn_id}").set({
                    'transactionId': txn_id,
                    'accountId': account_id,
                    'uid': uid,
                    'amount': payload.amount,
                    'merchant': payload.payee,
                    'category': 'Transfer',
                    'description': payload.note or f"Payment to {payload.payee}",
                    'postedAt': datetime.date.today().isoformat(),
                    'status': 'Confirmed'
                })
                
                return PaymentResponse(
                    payment_id=payment_id,
                    status='confirmed',
                    detail=f'Payment of ₹{payload.amount:,.2f} to {payload.payee} has been processed successfully.'
                )
            except Exception as e:
                print(f"Error executing payment: {e}")
                
        return PaymentResponse(
            payment_id=payment_id,
            status='scheduled',
            detail=f'Payment of ₹{payload.amount:,.0f} to {payload.payee} has been scheduled.'
        )

    def get_insights(self, uid: str) -> List[InsightItem]:
        if self.client:
            self._seed_user_data(uid)
            try:
                docs = self.client.collection('insights').where('uid', '==', uid).stream()
                insights = []
                for doc_ref in docs:
                    doc = doc_ref.to_dict()
                    insights.append(InsightItem(
                        insight_id=doc.get('insightId', 'INS-001'),
                        type=doc.get('type', 'savings'),
                        summary=doc.get('summary', ''),
                        detail=doc.get('detail', ''),
                        priority=doc.get('priority', 'high'),
                        created_at=doc.get('createdAt', '2026-07-04'),
                    ))
                if insights:
                    return insights
            except Exception as e:
                print(f"Error fetching insights: {e}")
        return [
            InsightItem(
                insight_id='INS-001',
                type='savings',
                summary='Boost your emergency fund',
                detail='Moving ₹5,000 monthly into savings can improve your resilience score.',
                priority='high',
                created_at='2026-07-04',
            )
        ]

    def get_dashboard_summary(self, uid: str) -> DashboardSummary:
        relationship_score = 92
        financial_health_score = 87
        savings_str = '₹ 9.8L'
        
        if self.client:
            self._seed_user_data(uid)
            try:
                profile = self.get_user_profile(uid)
                relationship_score = profile.relationship_score
                
                accounts = self.get_accounts(uid)
                savings_amt = sum(acc.balance for acc in accounts if acc.type == 'Savings')
                
                if savings_amt >= 100000:
                    savings_str = f"₹ {savings_amt / 100000:.1f}L"
                else:
                    savings_str = f"₹ {savings_amt:,.2f}"
            except Exception as e:
                print(f"Error calculating dashboard summary: {e}")
                
        return DashboardSummary(
            relationship_score=relationship_score,
            financial_health_score=financial_health_score,
            savings=savings_str,
            monthly_spending='₹ 1.9L',
            upcoming_emi='₹ 42,500',
            cash_flow=[{'month': 'Apr', 'value': 1800000}, {'month': 'May', 'value': 1900000}, {'month': 'Jun', 'value': 2000000}],
            quick_actions=['Pay EMI', 'Invest surplus', 'Schedule transfer', 'Enable alerts'],
        )

    def get_goals(self, uid: str) -> List[GoalItem]:
        if self.client:
            self._seed_user_data(uid)
            try:
                docs = self.client.collection('goals').where('uid', '==', uid).stream()
                goals = []
                for doc_ref in docs:
                    doc = doc_ref.to_dict()
                    goals.append(GoalItem(
                        title=doc.get('title', ''),
                        progress=int(doc.get('progress', 0)),
                        deadline=doc.get('deadline', ''),
                        monthly_savings=doc.get('monthlySavings', '₹ 0'),
                        prediction=doc.get('prediction', 'On track'),
                    ))
                if goals:
                    return goals
            except Exception as e:
                print(f"Error fetching goals: {e}")
        return [
            GoalItem(title='Travel Fund', progress=76, deadline='2027-02-14', monthly_savings='₹ 8,500', prediction='On track'),
            GoalItem(title='Home Downpayment', progress=52, deadline='2028-06-01', monthly_savings='₹ 15,000', prediction='Moderate'),
            GoalItem(title='Emergency Reserve', progress=88, deadline='2026-12-30', monthly_savings='₹ 9,000', prediction='Ahead'),
        ]

    def create_goal(self, uid: str, goal: GoalItem) -> GoalItem:
        if self.client:
            try:
                goal_id = f"GOAL-{goal.title.replace(' ', '-').upper()}"
                self.client.collection('goals').document(f"{uid}-{goal_id}").set({
                    'uid': uid,
                    'title': goal.title,
                    'progress': goal.progress,
                    'deadline': goal.deadline,
                    'monthlySavings': goal.monthly_savings,
                    'prediction': goal.prediction
                })
            except Exception as e:
                print(f"Error creating goal: {e}")
        return goal

    def get_recommendations(self, uid: str) -> List[RecommendationItem]:
        # Fetch actual profile to apply rules
        try:
            profile = self.get_user_profile(uid)
            goals = self.get_goals(uid)
        except Exception:
            profile = None
            goals = []

        occupation = profile.occupation.lower() if (profile and profile.occupation) else "senior product manager"
        
        # Parse income as numeric
        income_val = 2480000.0
        if profile and profile.income:
            try:
                income_val = float(profile.income.replace('₹', '').replace(',', '').replace(' ', '').strip())
            except ValueError:
                pass

        matched_items = []

        # Rule 1: High Income
        if income_val >= 2000000.0:
            matched_items.append(
                RecommendationItem(
                    title='SBI Wealth Account',
                    eligibility='Eligible (Income > ₹20L p.a.)',
                    benefits=['Dedicated relationship manager', 'Zero processing fees on loans', 'Exclusive lounge access'],
                    reason='Your premium annual income profile places you in our top-tier customer segment.',
                    confidence_score=98
                )
            )

        # Rule 2: Working Professional
        professional_keywords = ['manager', 'engineer', 'developer', 'professional', 'consultant', 'officer', 'analyst', 'accountant']
        if any(kw in occupation for kw in professional_keywords) or (500000.0 <= income_val < 2000000.0):
            matched_items.append(
                RecommendationItem(
                    title='SBI Cashback Credit Card',
                    eligibility='Pre-approved',
                    benefits=['5% cashback on online purchases', '1% fuel surcharge waiver', 'Complimentary domestic lounge access'],
                    reason='As a salaried professional, this card maximizes savings on your monthly digital spends.',
                    confidence_score=92
                )
            )

        # Rule 3: Family
        family_keywords = ['home', 'house', 'child', 'marriage', 'wedding', 'family', 'education']
        goals_str = " ".join([g.title.lower() for g in goals])
        if any(kw in goals_str for kw in family_keywords):
            matched_items.append(
                RecommendationItem(
                    title='SBI Shaurya Home Loan',
                    eligibility='Eligible (Goal tag matched)',
                    benefits=['Concession in interest rates', 'No prepayment penalty', 'Longer tenure options'],
                    reason='Aligned with your active goal to fund a home downpayment.',
                    confidence_score=90
                )
            )

        # Rule 4: Student
        student_keywords = ['student', 'study', 'college', 'university', 'academic']
        if any(kw in occupation for kw in student_keywords) or any(kw in goals_str for kw in student_keywords):
            matched_items.append(
                RecommendationItem(
                    title='SBI Student Education Loan',
                    eligibility='Recommended',
                    benefits=['Low interest rates for premium institutes', 'Tax benefits under Sec 80E', 'No collateral up to ₹7.5L'],
                    reason='Custom tailored to finance higher learning courses at select A-grade institutes.',
                    confidence_score=85
                )
            )

        # Rule 5: Business
        business_keywords = ['owner', 'entrepreneur', 'founder', 'business', 'director', 'self-employed']
        if any(kw in occupation for kw in business_keywords):
            matched_items.append(
                RecommendationItem(
                    title='SBI Current Account Premium',
                    eligibility='Eligible (Business Profile)',
                    benefits=['Unlimited free deposit limits', 'Free multicity checks', 'Corporate internet banking portal'],
                    reason='Optimized cash flow management for business owners and trade transactions.',
                    confidence_score=88
                )
            )

        # Default fallback if nothing matches
        if not matched_items:
            matched_items = [
                RecommendationItem(
                    title='SBI Wealth Builder Fund',
                    eligibility='Recommended',
                    benefits=['Tax-efficient returns', 'Goal-locked compounding benefits'],
                    reason='A reliable entry-level wealth creation path matching moderate risk thresholds.',
                    confidence_score=85
                )
            ]

        return matched_items

    def get_loan_advisor_estimate(self, uid: str) -> LoanAdvisorEstimate:
        return LoanAdvisorEstimate(
            amount=1500000,
            tenure_years=20,
            emi=14500,
            rate=7.35,
            eligibility_score=88,
            processing_time='48 hours',
            college='IIM Bangalore',
            course='MBA',
            ai_suggestion='A 20-year tenure keeps the EMI manageable while improving approval strength.',
            documents=['Salary slips', 'Academic proof', 'KYC documents'],
        )

    def get_financial_health(self, uid: str) -> FinancialHealthSummary:
        return FinancialHealthSummary(
            overall_score=87,
            category_scores=[{'name': 'Budget', 'score': 92}, {'name': 'Savings', 'score': 87}, {'name': 'Risk', 'score': 80}],
            savings='₹ 9.8L',
            investments='₹ 6.2L',
            debt='₹ 2.1L',
            emergency_fund='6 months',
            credit_usage='32%',
            ai_insights=['Increase your debt buffer by 15%', 'Activate curb alerts for high-risk transactions'],
        )

    def get_notifications(self, uid: str) -> List[NotificationItem]:
        # Gather live data metrics to build proactive notifications
        try:
            profile = self.get_user_profile(uid)
            accounts = self.get_accounts(uid)
            goals = self.get_goals(uid)
        except Exception:
            profile = None
            accounts = []
            goals = []

        notifs = []

        # 1. Salary Credit Alert
        income_val = 206666.0
        if profile and profile.income:
            try:
                income_val = float(profile.income.replace('₹', '').replace(',', '').replace(' ', '').strip()) / 12.0
            except ValueError:
                pass
        notifs.append(
            NotificationItem(
                title='Salary Credited',
                detail=f'Your monthly salary of ₹{income_val:,.0f} has been credited to your SBI Savings Account SBI-1001.',
                badge='Low',
                time='1h ago',
                unread=False
            )
        )

        # 2. EMI Due Alert
        notifs.append(
            NotificationItem(
                title='EMI Payment Due',
                detail='Your monthly SBI Education Loan EMI of ₹14,500 is scheduled for auto-debit in 5 days.',
                badge='High',
                time='2h ago',
                unread=True
            )
        )

        # 3. Savings Milestone Alert
        savings_amt = sum(acc.balance for acc in accounts if acc.type == 'Savings') if accounts else 985000.0
        if savings_amt > 900000.0:
            diff = max(0.0, 1000000.0 - savings_amt)
            detail_msg = f"Incredible! You are only ₹{diff:,.0f} away from reaching a landmark ₹10 Lakhs in your Savings account." if diff > 0 else "Milestone achieved! Your savings account balance has exceeded ₹10 Lakhs."
            notifs.append(
                NotificationItem(
                    title='Savings Milestone',
                    detail=detail_msg,
                    badge='Medium',
                    time='5h ago',
                    unread=True
                )
            )

        # 4. Investment SIP Reminder
        notifs.append(
            NotificationItem(
                title='SIP Rebalance Insight',
                detail='Market indicators suggest allocating ₹15,000 surplus cash into SBI Bluechip Mutual SIP this week.',
                badge='Medium',
                time='1d ago',
                unread=False
            )
        )

        # 5. FD Maturity Warning
        notifs.append(
            NotificationItem(
                title='FD Maturity Impending',
                detail='Your Tax Saver FD account matures on 15th August. Reinvestment strategies are ready in Recommendations.',
                badge='Low',
                time='2d ago',
                unread=True
            )
        )

        # 6. Insurance Renewal Reminder
        notifs.append(
            NotificationItem(
                title='Insurance Premium Renewal',
                detail='Your annual SBI Life Insurance Premium payment of ₹8,900 is due. Pay now to maintain full health coverage.',
                badge='High',
                time='3d ago',
                unread=True
            )
        )

        # 7. Spending warning (Check if debt/credit is high)
        debt_amt = sum(acc.balance for acc in accounts if acc.type == 'Credit') if accounts else 125000.0
        if debt_amt > 100000.0:
            notifs.append(
                NotificationItem(
                    title='Credit Usage Warning',
                    detail=f'Your credit outstanding of ₹{debt_amt:,.0f} has crossed 25% of your total limit. Consider an early payoff.',
                    badge='High',
                    time='Just now',
                    unread=True
                )
            )

        return notifs

    def get_financial_journey(self, uid: str) -> Any:
        from app.schemas.data_schemas import JourneyStep, FinancialJourneyResponse
        
        try:
            profile = self.get_user_profile(uid)
            accounts = self.get_accounts(uid)
            goals = self.get_goals(uid)
        except Exception:
            profile = None
            accounts = []
            goals = []

        # Savings balance calculation
        savings_amt = sum(acc.balance for acc in accounts if acc.type == 'Savings') if accounts else 985000.0
        credit_acc = next((acc for acc in accounts if acc.type == 'Credit'), None)
        
        # Check active goals
        has_home_goal = any('home' in g.title.lower() for g in goals)
        
        steps = []
        
        # 1. Emergency Fund
        is_ef_done = savings_amt >= 500000.0
        steps.append(
            JourneyStep(
                title='Emergency Fund',
                status='completed' if is_ef_done else 'active',
                description='Establish a 6-month living expenses buffer to insulate against job losses or medical emergencies.',
                target_amount='₹ 5,00,000',
                current_amount=f'₹ {savings_amt:,.0f}',
                action_label='View Savings' if is_ef_done else 'Build Fund',
                action_url='/accounts'
            )
        )

        # 2. Education Loan
        is_edu_done = profile is not None and ('student' not in profile.occupation.lower())
        steps.append(
            JourneyStep(
                title='Education Financing',
                status='completed' if is_edu_done else 'active',
                description='Clear high-interest student obligations or secure study grants for upskilling.',
                target_amount='₹ 15,00,000',
                current_amount='₹ 15,00,000' if is_edu_done else '₹ 0',
                action_label='Check Eligibility',
                action_url='/loan-advisor'
            )
        )

        # 3. First Credit Card
        is_cc_done = credit_acc is not None
        steps.append(
            JourneyStep(
                title='Credit Score Booster',
                status='completed' if is_cc_done else 'active',
                description='Acquire your first SBI Credit Card to build a robust CIBIL trajectory via prompt repayments.',
                target_amount='Score > 750',
                current_amount='Score: 780' if is_cc_done else 'Score: 600',
                action_label='View Card Perks' if is_cc_done else 'Apply Card',
                action_url='/recommendations'
            )
        )

        # 4. Investment SIP Plan
        is_sip_active = len(goals) > 0 and savings_amt > 200000.0
        steps.append(
            JourneyStep(
                title='Wealth Compounding SIP',
                status='active' if is_sip_active else 'recommended',
                description='Deploy surplus monthly cash flows into tax-saving mutual funds and index equity SIPs.',
                target_amount='₹ 25,000/mo',
                current_amount='₹ 15,000/mo' if is_sip_active else '₹ 0/mo',
                action_label='Adjust SIP Goals' if is_sip_active else 'Start Investing',
                action_url='/goals'
            )
        )

        # 5. Home Loan Acquisition
        steps.append(
            JourneyStep(
                title='Home Ownership',
                status='recommended' if has_home_goal else 'locked',
                description='Leverage SBI Shaurya Home Loan concession rates to lock in your primary residence mortgage.',
                target_amount='₹ 75,000/mo EMI',
                current_amount='₹ 0/mo EMI',
                action_label='Estimate Home Loan',
                action_url='/loan-advisor'
            )
        )

        # 6. Retirement Planning
        steps.append(
            JourneyStep(
                title='Retirement Gold Planning',
                status='locked',
                description='Create a tax-shielded pension buffer via SBI National Pension System (NPS) allocations.',
                target_amount='₹ 2.5 Crores',
                current_amount='₹ 12 Lakhs',
                action_label='Unlock Plan',
                action_url='/recommendations'
            )
        )

        # Determine current stage and next milestones
        current_stage = "Wealth Accumulation & Investing"
        next_milestone = "SBI Home Loan Pre-Approval"
        if not is_ef_done:
            current_stage = "Emergency Funding"
            next_milestone = "Reach ₹5,000,000 Emergency Buffer"
        elif not is_cc_done:
            current_stage = "Credit Building"
            next_milestone = "SBI Cashback Card Approval"

        return FinancialJourneyResponse(
            steps=steps,
            current_stage=current_stage,
            next_milestone=next_milestone
        )


firestore_service = FirestoreService()
