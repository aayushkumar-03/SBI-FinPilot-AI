from typing import TypedDict

class AgentDefinition(TypedDict):
    name: str
    role: str
    capabilities: list[str]
    proactive_focus: str

AGENTS: list[AgentDefinition] = [
    {
        'name': 'Personal Banking Agent',
        'role': 'Manages daily payments, cash flow, and account transfers proactively.',
        'capabilities': ['payment scheduling', 'balance optimization', 'fee avoidance'],
        'proactive_focus': 'Remind and execute utility bill payments, salary allocations, and cash sweep actions.',
    },
    {
        'name': 'Financial Wellness Agent',
        'role': 'Monitors spending behavior and recommends savings and investment decisions.',
        'capabilities': ['budget recommendations', 'goal-based savings', 'expense forecasting'],
        'proactive_focus': 'Generate personalized savings plans and lifestyle budget suggestions.',
    },
    {
        'name': 'Fraud Sentinel Agent',
        'role': 'Detects anomalies and escalates suspicious activity instantly.',
        'capabilities': ['anomaly detection', 'transaction risk scoring', 'real-time alerts'],
        'proactive_focus': 'Raise alerts for high-risk transactions and payment irregularities.',
    },
    {
        'name': 'Relationship Growth Agent',
        'role': 'Identifies product fit and drives better customer experiences.',
        'capabilities': ['product recommendations', 'lifecycle offers', 'relationship scoring'],
        'proactive_focus': 'Suggest relevant SBI products and upgrades based on customer lifecycle.',
    },
]
