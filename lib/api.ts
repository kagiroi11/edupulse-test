// API utility for communicating with Flask backend

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

export interface ChatResponse {
  success: boolean
  message?: string
  error?: string
  fallback_message?: string
  timestamp?: number
}

export interface HealthResponse {
  status: string
  service: string
  gemini_configured: boolean
}

class ChatAPI {
  private baseURL: string

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL
  }

  /**
   * Send a message to the AI chatbot
   */
  async sendMessage(message: string): Promise<ChatResponse> {
    return this.sendMessageWithMode(message, 'smart_guidance');
  }

  async sendMessageWithMode(message: string, mode: string): Promise<ChatResponse> {
    try {
      const response = await fetch(`${this.baseURL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message, mode }),
      });

      if (!response.ok) {
        try {
          const errorData = await response.json();
          return {
            success: false,
            error: errorData.error || `HTTP ${response.status}`,
            fallback_message: errorData.fallback_message || "I'm having trouble connecting. Please try again!"
          };
        } catch {
          return {
            success: false,
            error: `HTTP ${response.status}: ${response.statusText}`,
            fallback_message: "I'm having trouble connecting. Please try again!"
          };
        }
      }

      const data: ChatResponse = await response.json();
      return data;
    } catch (error) {
      console.error('Network error:', error);
      return {
        success: false,
        error: 'Network error - please check your connection',
        fallback_message: "I can't connect right now. Please check your internet connection and try again!"
      };
    }
  }

  /**
   * Check the health status of the backend service
   */
  async checkHealth(): Promise<HealthResponse | null> {
    try {
      const response = await fetch(`${this.baseURL}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('Health check failed:', error)
      return null
    }
  }

  /**
   * Test the connection to the backend
   */
  async testConnection(): Promise<boolean> {
    const health = await this.checkHealth()
    return health !== null && health.status === 'healthy'
  }
}

// Create and export a singleton instance
export const chatAPI = new ChatAPI()

// Export the class for testing or custom instances
export default ChatAPI
