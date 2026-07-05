/**
 * API Service - Connects frontend to FastAPI backend with real Gemini AI
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

// Types
interface AuthResponse {
  access_token: string;
  token_type: string;
  user_id: string;
}

interface UserProfile {
  uid: string;
  name: string;
  email: string;
  customer_tier: string;
  relationship_score: number;
  last_seen: string;
  income?: string;
  occupation?: string;
  risk_profile?: string;
}

interface DashboardSummary {
  relationship_score: number;
  financial_health_score: number;
  savings: string;
  monthly_spending: string;
  upcoming_emi: string;
  cash_flow: Array<{ month: string; value: number }>;
  quick_actions: string[];
}

interface ProactiveAction {
  action_id: string;
  title: string;
  description: string;
  source_agent: string;
  status: string;
}

interface AIMessageResponse {
  reply: string;
}

interface ChatMessage {
  role: string;
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
}

interface ChatResponse {
  reply: string;
}

interface AiMessageRequest {
  message: string;
}

// Auth service
export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!response.ok) throw new Error('Login failed');
    return response.json();
  },

  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    if (!response.ok) throw new Error('Registration failed');
    return response.json();
  },

  async logout(): Promise<void> {
    localStorage.removeItem('access_token');
  },
};

// Dashboard service
export const dashboardService = {
  async getDashboard(token: string): Promise<DashboardSummary> {
    return fetchWithAuth(`${API_BASE_URL}/dashboard`, token);
  },

  async getProactiveActions(token: string): Promise<ProactiveAction[]> {
    return fetchWithAuth(`${API_BASE_URL}/ai/proactive`, token);
  },
};

// Profile service
export const profileService = {
  async getProfile(token: string): Promise<UserProfile> {
    return fetchWithAuth(`${API_BASE_URL}/users/me`, token);
  },

  async updateProfile(token: string, data: Partial<UserProfile>): Promise<UserProfile> {
    return fetchWithAuth(`${API_BASE_URL}/users/me`, token, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};

// AI Chat service with Gemini
export const aiService = {
  async sendMessage(token: string, message: string): Promise<AIMessageResponse> {
    return fetchWithAuth(`${API_BASE_URL}/ai/message`, token, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  },

  async chat(token: string, messages: ChatMessage[]): Promise<ChatResponse> {
    return fetchWithAuth(`${API_BASE_URL}/chat`, token, {
      method: 'POST',
      body: JSON.stringify({ messages }),
    });
  },

  async getRecommendations(token: string): Promise<any> {
    return fetchWithAuth(`${API_BASE_URL}/ai/recommendations`, token, {
      method: 'POST',
    });
  },

  async analyzeFinancialHealth(token: string): Promise<any> {
    return fetchWithAuth(`${API_BASE_URL}/ai/financial-analysis`, token, {
      method: 'POST',
    });
  },

  async estimateLoan(token: string, loanType: string): Promise<any> {
    return fetchWithAuth(`${API_BASE_URL}/ai/loan-estimate/${loanType}`, token, {
      method: 'POST',
    });
  },

  async clearHistory(token: string): Promise<any> {
    return fetchWithAuth(`${API_BASE_URL}/ai/clear-history`, token, {
      method: 'POST',
    });
  },
};

// Transactions service
export const transactionService = {
  async getTransactions(token: string): Promise<any[]> {
    return fetchWithAuth(`${API_BASE_URL}/transactions`, token);
  },

  async createPayment(token: string, payment: any): Promise<any> {
    return fetchWithAuth(`${API_BASE_URL}/payments`, token, {
      method: 'POST',
      body: JSON.stringify(payment),
    });
  },
};

// Data services
export const dataService = {
  async getAccounts(token: string): Promise<any[]> {
    return fetchWithAuth(`${API_BASE_URL}/accounts`, token);
  },

  async getGoals(token: string): Promise<any[]> {
    return fetchWithAuth(`${API_BASE_URL}/goals`, token);
  },

  async createGoal(token: string, goal: any): Promise<any> {
    return fetchWithAuth(`${API_BASE_URL}/goals`, token, {
      method: 'POST',
      body: JSON.stringify(goal),
    });
  },

  async getRecommendations(token: string): Promise<any[]> {
    return fetchWithAuth(`${API_BASE_URL}/recommendations`, token);
  },

  async getFinancialHealth(token: string): Promise<any> {
    return fetchWithAuth(`${API_BASE_URL}/financial-health`, token);
  },

  async getLoanAdvisor(token: string): Promise<any> {
    return fetchWithAuth(`${API_BASE_URL}/loan-advisor`, token);
  },

  async getNotifications(token: string): Promise<any[]> {
    return fetchWithAuth(`${API_BASE_URL}/notifications`, token);
  },

  async getInsights(token: string): Promise<any[]> {
    return fetchWithAuth(`${API_BASE_URL}/insights`, token);
  },

  async getFinancialTwin(token: string): Promise<any> {
    return fetchWithAuth(`${API_BASE_URL}/ai/financial-twin`, token);
  },

  async getFinancialJourney(token: string): Promise<any> {
    return fetchWithAuth(`${API_BASE_URL}/financial-journey`, token);
  },
};

// Helper function for authenticated requests
async function fetchWithAuth(url: string, token: string, options: RequestInit = {}) {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Token may have expired
    localStorage.removeItem('access_token');
    throw new Error('Unauthorized: Please log in again');
  }

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API Error: ${response.status} - ${error}`);
  }

  return response.json();
}

// Helper to store & retrieve token
export const tokenService = {
  setToken(token: string): void {
    localStorage.setItem('access_token', token);
  },

  getToken(): string | null {
    return localStorage.getItem('access_token');
  },

  clearToken(): void {
    localStorage.removeItem('access_token');
  },

  isAuthenticated(): boolean {
    return !!this.getToken();
  },
};
