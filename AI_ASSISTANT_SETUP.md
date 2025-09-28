# AI Assistant Integration

The AI Assistant has been successfully integrated into the EduPulse application. Students can now access the AI counseling chatbot directly from the sidebar.

## Setup Instructions

### 1. Install Dependencies
First, install the required dependencies for the UI components:
```bash
npm install clsx tailwind-merge
```

### 2. Set up AI Backend
The AI backend is located in the `ai-backend` directory. To set it up:

1. **Install Python dependencies:**
   ```bash
   cd ai-backend
   pip install -r requirements.txt
   ```

2. **Set up your Gemini API Key:**
   - Create a `.env` file in the `ai-backend` directory
   - Add your Gemini API key:
     ```
     GEMINI_API_KEY=your_api_key_here
     ```
   - Or set it as an environment variable

3. **Start the AI backend:**
   ```bash
   python app.py
   ```
   Or use the provided batch file:
   ```bash
   start-ai-backend.bat
   ```

### 3. Start the Frontend
In a separate terminal, start the Next.js application:
```bash
npm run dev
```

## How to Use

1. **Login as a Student:** Use the login page to authenticate as a student
2. **Access AI Assistant:** Click on "AI Assistant" in the sidebar
3. **Choose Mode:** Select from four different modes:
   - **Smart Guidance:** Personalized study strategies
   - **Emotional Support:** Stress management and motivation
   - **Goal Tracking:** Academic goal setting and tracking
   - **Study Resources:** Access to study materials and methods
4. **Start Chatting:** Type your message and press Enter or click Send

## Features

- **Four AI Modes:** Different conversation styles for different needs
- **Interactive Checkboxes:** Goal tracking mode includes interactive checkboxes
- **Error Handling:** Graceful fallbacks when the AI service is unavailable
- **Responsive Design:** Works on desktop and mobile devices
- **Real-time Chat:** Instant responses from the AI mentor

## API Endpoints

The AI backend provides these endpoints:
- `GET /health` - Health check
- `POST /chat` - Send messages to the AI

## Troubleshooting

- **Connection Issues:** Make sure the AI backend is running on port 5000
- **API Key Issues:** Verify your Gemini API key is correctly set
- **Dependencies:** Ensure all Python packages are installed correctly

The AI Assistant is now fully integrated and ready to help students with their academic journey! 🎓✨
