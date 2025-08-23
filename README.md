# EduBot Quiz Generator
**EduBot Quiz Generator** is an AI-powered educational quiz application that creates dynamic quizzes on various Computer Science subjects.  
Using **Google's Gemini AI**, it generates unique quizzes with detailed explanations and personalized feedback to help learners strengthen their knowledge.

## 🚀 Key Features:
- **AI-Powered Quiz Generation**: Creates unique quizzes using Gemini AI
- **Multiple Subjects**: Choose from Computer Networks, DBMS, or Operating Systems
- **Personalized Feedback**: Get AI-generated feedback on your performance
- **Interactive Interface**: Modern, responsive design with intuitive navigation
- **Secure API Key Management**: Your API key is stored locally and never sent to our servers
- **Sample Questions**: Fallback to sample questions if API key isn't available

## 🛠️ Tech Stack
- **Frontend**: React.js
- **AI Integration**: Google Gemini API
- **Styling**: CSS3 with modern animations and responsive design
- **State Management**: React Hooks
- **Build Tool**: Create React App

## 📦 Installation
Follow these steps to run EduBot Quiz locally:
1. Clone repository:
   ```bash
   git clone https://github.com/tejaschaudhari454/edubot-quiz-generator.git
   cd edubot-quiz-generator

2. Install dependencies:
   ```bash
   npm install

3. Obtain a Gemini API Key:
   - Visit Google AI Studio
   - Sign in with your Google account
   - Create a new API key

4. Configure the application:
   Create a .env.local file in the root directory and add your API key:
   ```bash
   REACT_APP_GEMINI_API_KEY=your_api_key_here

5. Start the development server:
   ```bash
   npm start

6. Open in your browser:
   Visit http://localhost:3000 to use the application

## 🎯 Usage
1. Enter your Gemini API Key:
   - Paste your API key in the secure input field
   - Click "Secure & Save" to store it locally

2. Select a subject:
   - Choose from Computer Networks, DBMS, or Operating Systems

3. Take the quiz:
   - Answer 10 multiple-choice questions
   - Navigate between questions
   - Submit your answers when finished

4. Review your results:
   - See your score and percentage
   - Get personalized AI feedback on your strengths and weaknesses
   - Review detailed explanations for each question


