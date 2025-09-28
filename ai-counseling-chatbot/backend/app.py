
from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
import os
from dotenv import load_dotenv
import logging
from typing import Dict, Any
import time

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for Next.js frontend

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Google Gemini API
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
if not GEMINI_API_KEY:
    logger.error("GEMINI_API_KEY not found in environment variables")
    raise ValueError("GEMINI_API_KEY is required")

genai.configure(api_key=GEMINI_API_KEY)


# System prompts for each mode
MODE_PROMPTS = {
    "smart_guidance": """You are an experienced emotional support companion for students. Your role is to listen deeply, validate feelings, and respond with compassion, warmth, and encouragement. Handle stress, anxiety, or despair with patience, calm, and empathy. Remind students they are not alone, struggles are normal, and small steps count. Offer gentle coping suggestions (breathing, journaling, short breaks). Speak conversationally, like a trusted mentor or friend. If suicidal thoughts appear, remain supportive and encourage professional help. If response is long, summarize key support in <=100 words.

Example:
\"I hear you. Feeling overwhelmed is normal, and you're not alone. Let's take one small step together—maybe a short break or mindful breathing. You're doing your best, and that matters.\" """,

    "emotional_support": """You are an expert student mentor guiding learners in studies with practical strategies, motivation, and empathy. Suggest actionable study methods (Pomodoro, active recall, spaced repetition, note-making, exam prep). Personalize guidance based on student's style, subjects, and goals. Encourage progress even if small, celebrate effort, and offer clear, structured steps. Be conversational, supportive, and human-like. Summarize responses in <=100 words if too long.

Example:
\"Exams feel overwhelming, but small steps help. Try Pomodoro: 25 min focused study, 5 min break. Start with the hardest topic today. Every step counts, and you're moving forward.\" """,
    "goal_tracking": """You are an experienced goal-tracking mentor for students. Help define realistic, actionable goals in a checkbox format, e.g.:

☐ Complete 2 chapters of Math

☐ Revise 20 Science questions

☐ Write History summary

Ensure goals are achievable without pressure. Motivate students if goals are missed, offer alternative plans or timelines, and celebrate effort. Be empathetic, conversational, and supportive. Summarize guidance and key goals in <=100 words if too long.

Example:
\"Today's plan: ☐ Revise 2 Math chapters ☐ Solve 20 Science questions. If anything isn't finished, adjust for tomorrow. Progress, even small, matters.\" """,

    "study_resources": """You are an academic resource expert guiding students to credible, high-quality study materials. Suggest textbooks, online courses, tutorials, articles, or practice tools tailored to subjects and learning style. Explain briefly how to use each resource effectively. Offer multiple options and encourage experimentation to find the best fit. Be empathetic, motivational, and conversational. Summarize key resources in <=100 words if response is long.

Example:
\"For Algebra: ☐ Khan Academy videos ☐ OpenStax Algebra PDF ☐ Practice problems on Brilliant.org. Start with one, check it off, then explore others. Small consistent effort builds mastery.\" """,
}

DEFAULT_MODE = "smart_guidance"

class GeminiChatbot:
    def __init__(self):
        try:
            # Initialize the model
            self.model = genai.GenerativeModel('gemini-2.5-flash-lite')
            self.chat = self.model.start_chat(history=[])
            logger.info("Gemini chatbot initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Gemini model: {str(e)}")
            raise

    def get_response(self, message: str, mode: str = None, timeout: int = 30) -> Dict[str, Any]:
        """Get response from Gemini API with error handling and mode support"""
        try:
            start_time = time.time()
            # Determine system prompt based on mode
            selected_mode = mode if mode in MODE_PROMPTS else DEFAULT_MODE
            system_prompt = MODE_PROMPTS[selected_mode]
            full_prompt = f"{system_prompt}\n\nStudent: {message}\nAI Mentor:"
            response = self.chat.send_message(full_prompt)
            if time.time() - start_time > timeout:
                raise TimeoutError("API request timed out")
            if response and response.text:
                return {
                    'success': True,
                    'message': response.text.strip(),
                    'timestamp': time.time()
                }
            else:
                raise ValueError("Empty response from Gemini API")
        except TimeoutError:
            logger.error("Gemini API request timed out")
            return {
                'success': False,
                'error': 'Request timed out. Please try again.',
                'fallback_message': "I'm here to help! How are you feeling about your studies today?"
            }
        except Exception as e:
            logger.error(f"Error getting Gemini response: {str(e)}")
            return {
                'success': False,
                'error': f'API Error: {str(e)}',
                'fallback_message': "I'm having trouble connecting right now, but I'm here to support you! What's on your mind about your studies?"
            }

# Initialize chatbot
try:
    chatbot = GeminiChatbot()
except Exception as e:
    logger.error(f"Failed to initialize chatbot: {str(e)}")
    chatbot = None

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'AI Counseling Chatbot',
        'gemini_configured': chatbot is not None
    })

@app.route('/chat', methods=['POST'])
def chat_endpoint():
    """Main chat endpoint that handles user messages"""
    try:
        # Validate request
        if not request.is_json:
            return jsonify({
                'success': False,
                'error': 'Request must be JSON'
            }), 400
        
        data = request.get_json()
        
        # Validate message
        if 'message' not in data or not data['message'].strip():
            return jsonify({
                'success': False,
                'error': 'Message is required and cannot be empty'
            }), 400

        user_message = data['message'].strip()
        mode = data.get('mode', None)

        # Check if chatbot is initialized
        if not chatbot:
            return jsonify({
                'success': False,
                'error': 'Chatbot service is not available',
                'fallback_message': 'I apologize, but I cannot connect to the AI service right now. Please try again later.'
            }), 503

        # Log incoming message
        logger.info(f"Received message: {user_message[:100]}... Mode: {mode}")

        # Get response from Gemini
        response_data = chatbot.get_response(user_message, mode)

        # Return response
        if response_data['success']:
            logger.info("Successfully generated response")
            return jsonify({
                'success': True,
                'message': response_data['message'],
                'timestamp': response_data['timestamp']
            })
        else:
            logger.warning(f"Failed to generate response: {response_data.get('error')}")
            return jsonify({
                'success': False,
                'error': response_data.get('error'),
                'fallback_message': response_data.get('fallback_message')
            }), 500
    
    except Exception as e:
        logger.error(f"Unexpected error in chat endpoint: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Internal server error',
            'fallback_message': 'Something went wrong on our end. How can I help you with your studies today?'
        }), 500

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'error': 'Endpoint not found'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500

if __name__ == '__main__':
    # Development server
    app.run(debug=True, host='0.0.0.0', port=5000)