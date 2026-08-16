# 🤖 Veda 2.0 — AI Voice Assistant

Veda 2.0 is a browser-based AI voice assistant created by **Pranay Salunkhe**.

It combines **speech recognition, AI-powered responses, text-to-speech, animated visual feedback, and a modern React interface** to provide a natural voice-assistant experience directly from the browser.

---

## ✨ Features

- 🎙️ **Voice Input**
  - Uses the browser's Speech Recognition API.
  - Converts the user's voice into text.
  - Supports natural voice interaction.

- 🤖 **AI-Powered Responses**
  - Uses **OpenRouter** to access AI models.
  - Generates conversational responses.
  - Backend proxy keeps the API key away from the browser.

- 🔊 **Text-to-Speech**
  - Veda speaks the generated response using the browser Speech Synthesis API.
  - Prevents duplicate speech.
  - Supports stopping speech in the middle.

- ⏳ **5-Second Processing Flow**
  - User speaks.
  - Veda waits for the configured processing delay.
  - The request is sent to the AI backend.
  - Response is displayed and spoken.

- 💬 **Response Panel**
  - Displays the AI-generated response.
  - Appears when a response is available.
  - Designed to remain independent from the main Veda interface.

- 🛑 **STOP Control**
  - Allows the user to stop Veda while it is speaking.
  - Prevents automatic speech continuation.

- 👤 **Veda Identity**
  - When asked "Who are you?", Veda responds:

  > My name is Veda, an AI assistant created by Pranay Salunkhe.

- 🧠 **AI Model**
  - Veda uses OpenRouter's free model routing for AI responses.

- 🎨 **Modern UI**
  - Responsive React interface.
  - Animated visual feedback for listening and responding.
  - Designed for desktop and mobile screens.

---

# 🏗️ Architecture

```text
                         ┌─────────────────────┐
                         │       USER          │
                         │   Voice / Browser   │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │      React UI       │
                         │      App.jsx        │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │   UserContext.jsx   │
                         │                     │
                         │ Speech Recognition  │
                         │ Speech Synthesis    │
                         │ Voice Lifecycle     │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │     gemini.js       │
                         │   Frontend Client   │
                         └──────────┬──────────┘
                                    │
                              POST /api/ai
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │   Node + Express    │
                         │      Backend        │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │     OpenRouter      │
                         │      AI API         │
                         └──────────┬──────────┘
                                    │
                                    ▼
                         ┌─────────────────────┐
                         │   AI Generated      │
                         │     Response        │
                         └──────────┬──────────┘
                                    │
                       ┌────────────┴────────────┐
                       ▼                         ▼
                Response Panel             Text-to-Speech
                       │                         │
                       └──────────┬──────────────┘
                                  ▼
                               VEDA
```

---

# 🛠️ Technology Stack

## Frontend

- React
- Vite
- JavaScript
- CSS
- Web Speech API
- Speech Synthesis API

## Backend

- Node.js
- Express.js
- CORS
- dotenv

## AI

- OpenRouter API
- OpenRouter Free Model Routing

## Development Tools

- npm
- Git
- GitHub
- VS Code

---

# 📁 Project Structure

```text
veda-2.0/
│
├── public/
│   ├── assets/
│   └── models/
│
├── src/
│   │
│   ├── context/
│   │   └── UserContext.jsx
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── Veda3D.jsx
│   ├── gemini.js
│   └── main.jsx
│
├── server/
│   ├── routes/
│   │   └── ai.js
│   │
│   ├── index.js
│   └── .env.example
│
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

---

# 🔄 Application Flow

### 1. User starts Veda

The user opens the application and clicks:

```text
🎙 Click to Speak
```

### 2. Speech Recognition

The browser's Speech Recognition API listens to the user's voice.

Example:

```text
User:
"What is Java?"
```

The speech is converted into text.

### 3. Processing Delay

Veda waits for the configured processing period before sending the request.

```text
Listening
    ↓
User finishes speaking
    ↓
Processing countdown
    ↓
AI Request
```

### 4. Backend Request

The frontend sends:

```http
POST /api/ai
```

with:

```json
{
  "prompt": "What is Java?"
}
```

### 5. OpenRouter

The Express backend sends the request to OpenRouter.

The API key is stored **only on the backend**.

### 6. AI Response

The backend returns:

```json
{
  "text": "Java is a high-level, object-oriented programming language..."
}
```

### 7. Veda Responds

The response is:

- displayed in the response panel
- converted to speech
- spoken by Veda

The user can press:

```text
STOP
```

at any time to stop speech.

---

# 🔐 Environment Configuration

The API key must **never be stored in frontend code**.

Create:

```text
server/.env
```

Add:

```env
OPENROUTER_API_KEY=YOUR_OPENROUTER_API_KEY
PORT=3000
```

### Important

Never commit `server/.env` to GitHub.

The project `.gitignore` excludes environment files.

The repository only contains:

```text
server/.env.example
```

which contains the variable name without the real secret.

---

# 🚀 Installation

Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/veda-2.0.git
```

Go into the project:

```bash
cd veda-2.0
```

Install dependencies:

```bash
npm install
```

---

# ⚙️ Environment Setup

Create:

```text
server/.env
```

Then add:

```env
OPENROUTER_API_KEY=your_api_key_here
PORT=3000
```

Replace:

```text
your_api_key_here
```

with your actual OpenRouter API key.

**Never share your API key publicly.**

---

# ▶️ Running the Project

Veda requires two processes during development.

## Terminal 1 — Start Backend

```bash
npm run server
```

Expected output:

```text
Server listening on port 3000
```

---

## Terminal 2 — Start Frontend

```bash
npm run dev
```

Vite will normally start the application at:

```text
http://localhost:5173
```

Open the URL in your browser.

---

# 🔗 API

## POST `/api/ai`

### Request

```json
{
  "prompt": "Hello Veda"
}
```

### Response

```json
{
  "text": "Hello! How can I help you?"
}
```

### Validation

The backend validates:

- prompt exists
- prompt is a string
- prompt is not empty
- prompt length is limited

---

# 🎤 Voice Interaction

The basic interaction is:

```text
Click Speak
      ↓
Veda listens
      ↓
User speaks
      ↓
Speech converted to text
      ↓
Processing countdown
      ↓
Backend request
      ↓
OpenRouter
      ↓
AI response
      ↓
Response displayed
      ↓
Veda speaks
      ↓
Speech finished
      ↓
Ready for next command
```

Veda does **not** automatically start listening again after completing a response.

The user must click **Click to Speak** again.

---

# 👤 Veda Identity

Veda has predefined responses for basic identity questions.

### Question

```text
Who are you?
```

### Response

```text
My name is Veda, an AI assistant created by Pranay Salunkhe.
```

### Question

```text
Who created you?
```

### Response

```text
I was created by Pranay Salunkhe.
```

---

# 🛑 Speech Control

Veda provides a STOP control while speaking.

When STOP is pressed:

```text
Speech cancelled
       ↓
Response remains visible
       ↓
Veda becomes idle
       ↓
Click to Speak becomes available
```

---

# 📱 Responsive Design

The interface is designed to work across:

- Desktop
- Laptop
- Tablet
- Mobile

The response panel is positioned independently from the main Veda interface so that AI responses do not interfere with the central assistant layout.

---

# 🔒 Security

The application uses a backend proxy instead of directly calling OpenRouter from the browser.

### ❌ Incorrect Architecture

```text
React
  ↓
OpenRouter
```

This would expose the API key.

### ✅ Current Architecture

```text
React
  ↓
Express Backend
  ↓
OpenRouter
```

The API key exists only on the server.

For production, additional protections should be added:

- Authentication
- Rate limiting
- HTTPS
- Request validation
- Secure secret management
- Production CORS configuration
- Abuse protection

---

# 🧪 Build

To create a production build:

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

---

# 🚧 Current Development Status

### Completed

- [x] React frontend
- [x] Voice recognition
- [x] Text-to-speech
- [x] AI backend
- [x] OpenRouter integration
- [x] Server-side API key
- [x] Vite API proxy
- [x] Response panel
- [x] STOP speech control
- [x] Duplicate speech prevention
- [x] Identity responses
- [x] 5-second processing flow
- [x] Git/GitHub repository

### In Progress

- [ ] Final UI/UX polishing
- [ ] Improve Veda visual presentation
- [ ] Better mobile experience
- [ ] More voice commands
- [ ] Conversation history
- [ ] Memory/context
- [ ] Production deployment

---

# 🔮 Future Improvements

Possible future versions of Veda could include:

- 🧠 Long-term conversation memory
- 💬 Conversation history
- 🌐 Web search
- 📅 Calendar integration
- 📧 Email assistance
- 🎵 Music control
- 🖥️ Desktop automation
- 🌦️ Weather information
- 📰 News search
- 🔐 User authentication
- ☁️ Cloud deployment
- 📱 PWA/mobile support
- 🎭 Advanced Veda animations

---

# 👨‍💻 Author

## Pranay Salunkhe

**Veda 2.0** is an AI voice assistant project developed as a personal project to explore:

- Artificial Intelligence
- Voice Interfaces
- React
- Node.js
- REST APIs
- AI API integration
- Modern frontend development

---

# ⭐ Project

If you find the project interesting, consider giving the repository a ⭐ on GitHub.

---

## 📄 License

This project is currently intended for educational and personal development purposes.