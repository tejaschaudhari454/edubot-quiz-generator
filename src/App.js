import React, { useState, useEffect } from 'react';
import { GoogleGenerativeAI } from "@google/generative-ai";
import SubjectSelector from './components/SubjectSelector';
import Quiz from './components/Quiz';
import Results from './components/Results';
import './App.css';

function App() {
  const [currentStep, setCurrentStep] = useState('subject');
  const [subject, setSubject] = useState('');
  const [quizData, setQuizData] = useState(null);
  const [userAnswers, setUserAnswers] = useState([]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [apiKey, setApiKey] = useState('');
  const [apiKeySaved, setApiKeySaved] = useState(false);

  // Initialize Gemini API when component mounts
  useEffect(() => {
    const key = process.env.REACT_APP_GEMINI_API_KEY || 
                localStorage.getItem('gemini_api_key') || 
                '';
    setApiKey(key);
  }, []);

  // Handle API key change
  const handleApiKeyChange = (e) => {
    const key = e.target.value;
    setApiKey(key);
  };

  // Save API key to local storage
  const handleSaveApiKey = () => {
    localStorage.setItem('gemini_api_key', apiKey);
    setApiKeySaved(true);
    setTimeout(() => setApiKeySaved(false), 3000);
  };

  // Generate quiz using Gemini API with unique questions
  const generateQuiz = async (selectedSubject) => {
    setLoading(true);
    setError(null);
    
    if (!apiKey) {
      setError('API key not found. Using sample questions instead.');
      return generateSampleQuiz(selectedSubject);
    }
    
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      
      // Use the latest model naming convention
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash-latest"
      });
      
      // Generate a unique seed based on current time
      const uniqueSeed = Date.now();
      
      const prompt = `Generate 10 unique multiple-choice questions on ${selectedSubject} with these requirements:
      
      1. Format each question exactly like this:
         Q1. [Question text]
         a) [Option 1]
         b) [Option 2]
         c) [Option 3]
         d) [Option 4]*
         Explanation: [Brief explanation]
      
      2. Mark the correct answer with an asterisk (*) at the end of the option
      3. Include a brief explanation for each question
      4. Questions should cover fundamental concepts in ${selectedSubject}
      5. Use clear, concise language appropriate for computer science students
      6. Ensure questions are unique and different from previous sessions
      7. Include varied question types (conceptual, scenario-based, definition)
      8. Use this unique seed for randomization: ${uniqueSeed}
      
      Subject: ${selectedSubject}`;
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      return parseGeminiResponse(text, selectedSubject);
    } catch (error) {
      console.error("Error generating quiz:", error);
      setError(`API Error: ${error.message}. Using sample questions instead.`);
      return generateSampleQuiz(selectedSubject);
    } finally {
      setLoading(false);
    }
  };

  // Parse Gemini response into quiz format
  const parseGeminiResponse = (text, subject) => {
    const questions = [];
    const questionBlocks = text.split(/\n\n(?=Q\d+\.)/);
    
    questionBlocks.forEach((block, index) => {
      try {
        const lines = block.trim().split('\n');
        if (lines.length < 6) return;
        
        // Extract question text
        const question = lines[0].replace(/^Q\d+\.\s*/, '');
        
        // Extract options
        const options = lines.slice(1, 5).map(opt => {
          // Remove option prefix and asterisk
          return opt.replace(/^[a-d]\)\s*/, '').replace(/\*$/, '');
        });
        
        // Find correct answer (marked with asterisk)
        const correctAnswerLine = lines.find(line => line.includes('*'));
        const correctAnswer = correctAnswerLine 
          ? correctAnswerLine.replace(/\*$/, '').replace(/^[a-d]\)\s*/, '')
          : options[0]; // Fallback to first option
        
        // Find explanation
        const explanationLine = lines.find(line => line.startsWith('Explanation:'));
        const explanation = explanationLine 
          ? explanationLine.replace('Explanation:', '').trim()
          : 'No explanation provided.';
        
        questions.push({
          id: index + 1,
          question,
          options,
          correctAnswer,
          explanation
        });
      } catch (parseError) {
        console.error("Error parsing question block:", parseError);
      }
    });
    
    // If we couldn't parse any questions, use sample as fallback
    if (questions.length === 0) {
      setError('Failed to parse API response. Using sample questions instead.');
      return generateSampleQuiz(subject);
    }
    
    return { subject, questions: questions.slice(0, 10) };
  };

  // Start quiz when subject is selected
  const startQuiz = async (selectedSubject) => {
    setSubject(selectedSubject);
    setCurrentStep('quiz');
    const generatedQuiz = await generateQuiz(selectedSubject);
    setQuizData(generatedQuiz);
  };

  // Submit quiz answers
  const submitQuiz = async (answers) => {
    setUserAnswers(answers);
    setLoading(true);
    
    try {
      // Calculate score
      const score = calculateScore(quizData.questions, answers);
      
      // Generate feedback
      const feedback = await generateFeedback(quizData.questions, answers);
      
      setResults({
        score,
        feedback,
        questions: quizData.questions,
        userAnswers: answers
      });
      setCurrentStep('results');
    } catch (error) {
      console.error("Error processing results:", error);
      setError("Failed to generate feedback. Showing basic results.");
      
      // Fallback to basic results without AI feedback
      const score = calculateScore(quizData.questions, answers);
      setResults({
        score,
        feedback: {
          overall: `You scored ${score} out of ${quizData.questions.length}.`,
          strengths: ["Sample strength"],
          weaknesses: ["Sample weakness"],
          suggestions: ["Review the concepts and try again"]
        },
        questions: quizData.questions,
        userAnswers: answers
      });
      setCurrentStep('results');
    } finally {
      setLoading(false);
    }
  };

  // Generate AI feedback
  const generateFeedback = async (questions, answers) => {
    if (!apiKey) {
      // Fallback to simple feedback if no API key
      const score = calculateScore(questions, answers);
      return {
        overall: `You scored ${score} out of ${questions.length}.`,
        strengths: ["Basic concepts"],
        weaknesses: ["Advanced topics"],
        suggestions: ["Review the course materials and practice more questions"]
      };
    }
    
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash-latest"
      });
      
      // Prepare quiz results for analysis
      const quizResults = questions.map((q, i) => ({
        question: q.question,
        userAnswer: answers[i] || "No answer",
        correctAnswer: q.correctAnswer,
        isCorrect: answers[i] === q.correctAnswer
      }));
      
      const prompt = `Analyze these quiz results and provide feedback in JSON format:
      {
        "overall": "Overall performance summary in 1-2 sentences",
        "strengths": ["list", "of", "2-3 key strengths"],
        "weaknesses": ["list", "of", "2-3 key weaknesses"],
        "suggestions": ["specific", "actionable", "improvement suggestions"]
      }
      
      Subject: ${subject}
      Total questions: ${questions.length}
      Correct answers: ${quizResults.filter(r => r.isCorrect).length}
      
      Results:
      ${quizResults.map(r => 
        `Q: ${r.question}\nA: ${r.userAnswer} ${r.isCorrect ? '✅' : '❌'}`
      ).join('\n\n')}`;
      
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Try to parse JSON from response
      try {
        const jsonStart = text.indexOf('{');
        const jsonEnd = text.lastIndexOf('}') + 1;
        const jsonString = text.substring(jsonStart, jsonEnd);
        return JSON.parse(jsonString);
      } catch (parseError) {
        console.error("Error parsing feedback JSON:", parseError);
        return {
          overall: "AI feedback could not be parsed",
          strengths: [],
          weaknesses: [],
          suggestions: ["Review the concepts and try again"]
        };
      }
    } catch (error) {
      console.error("Error generating feedback:", error);
      throw new Error("AI feedback generation failed");
    }
  };

  // Calculate score
  const calculateScore = (questions, answers) => {
    return questions.reduce((score, q, index) => {
      return answers[index] === q.correctAnswer ? score + 1 : score;
    }, 0);
  };

  // Restart quiz
  const restartQuiz = () => {
    setCurrentStep('subject');
    setSubject('');
    setQuizData(null);
    setUserAnswers([]);
    setResults(null);
    setError(null);
  };

  // Fallback sample quiz data
  const generateSampleQuiz = (subject) => {
    const sampleQuestions = {
      'Computer Networks': [
        {
          id: 1,
          question: "What does TCP stand for in computer networking?",
          options: [
            "Transmission Control Protocol",
            "Transfer Connection Protocol",
            "Transmission Connection Protocol",
            "Transfer Control Protocol"
          ],
          correctAnswer: "Transmission Control Protocol",
          explanation: "TCP stands for Transmission Control Protocol, which is a connection-oriented protocol that ensures reliable data transmission."
        },
        {
          id: 2,
          question: "Which layer of the OSI model is responsible for logical addressing?",
          options: [
            "Physical Layer",
            "Data Link Layer",
            "Network Layer",
            "Transport Layer"
          ],
          correctAnswer: "Network Layer",
          explanation: "The Network Layer (Layer 3) handles logical addressing and routing of data packets."
        },
        {
          id: 3,
          question: "What is the primary purpose of DNS?",
          options: [
            "Data encryption",
            "Domain name resolution",
            "Data compression",
            "Network security"
          ],
          correctAnswer: "Domain name resolution",
          explanation: "DNS (Domain Name System) translates domain names to IP addresses."
        },
        {
          id: 4,
          question: "Which protocol is used for secure web browsing?",
          options: [
            "HTTP",
            "FTP",
            "HTTPS",
            "SMTP"
          ],
          correctAnswer: "HTTPS",
          explanation: "HTTPS (HTTP Secure) uses SSL/TLS to encrypt web traffic."
        },
        {
          id: 5,
          question: "What is a MAC address?",
          options: [
            "A unique identifier for network interfaces",
            "A security protocol",
            "A routing algorithm",
            "An internet domain"
          ],
          correctAnswer: "A unique identifier for network interfaces",
          explanation: "MAC address is a hardware identifier assigned to network interfaces."
        },
        {
          id: 6,
          question: "What does VLAN stand for?",
          options: [
            "Virtual Local Area Network",
            "Verified Local Access Network",
            "Variable Length Address Node",
            "Visual LAN Administration"
          ],
          correctAnswer: "Virtual Local Area Network",
          explanation: "VLANs create separate broadcast domains within a single network infrastructure."
        },
        {
          id: 7,
          question: "Which device operates at the Network Layer?",
          options: [
            "Hub",
            "Switch",
            "Router",
            "Repeater"
          ],
          correctAnswer: "Router",
          explanation: "Routers operate at Layer 3 (Network Layer) to route packets between networks."
        },
        {
          id: 8,
          question: "What is the purpose of NAT?",
          options: [
            "Network Address Translation",
            "Network Authentication Technique",
            "Node Allocation Technology",
            "Network Analysis Tool"
          ],
          correctAnswer: "Network Address Translation",
          explanation: "NAT allows multiple devices to share a single public IP address."
        },
        {
          id: 9,
          question: "Which wireless standard operates at 5 GHz?",
          options: [
            "802.11a",
            "802.11b",
            "802.11g",
            "802.11n"
          ],
          correctAnswer: "802.11a",
          explanation: "802.11a operates in the 5 GHz frequency band."
        },
        {
          id: 10,
          question: "What is the main function of ARP?",
          options: [
            "Address Resolution Protocol",
            "Advanced Routing Protocol",
            "Application Resource Planning",
            "Automated Response Process"
          ],
          correctAnswer: "Address Resolution Protocol",
          explanation: "ARP maps IP addresses to MAC addresses on a local network."
        }
      ],
      'DBMS': [
        {
          id: 1,
          question: "What is a primary key in a database?",
          options: [
            "A key that uniquely identifies each record in a table",
            "A key that links to another table",
            "A key that stores encrypted data",
            "A key used for sorting records"
          ],
          correctAnswer: "A key that uniquely identifies each record in a table",
          explanation: "A primary key is a unique identifier for each record in a database table, ensuring no duplicates exist."
        },
        {
          id: 2,
          question: "What does ACID stand for in database transactions?",
          options: [
            "Atomicity, Consistency, Isolation, Durability",
            "Access, Consistency, Integrity, Durability",
            "Atomicity, Concurrency, Integrity, Durability",
            "Access, Concurrency, Isolation, Durability"
          ],
          correctAnswer: "Atomicity, Consistency, Isolation, Durability",
          explanation: "ACID properties ensure reliable processing of database transactions."
        },
        {
          id: 3,
          question: "What is normalization in databases?",
          options: [
            "The process of organizing data to reduce redundancy",
            "Encrypting database contents",
            "Scaling database performance",
            "Creating backup copies of data"
          ],
          correctAnswer: "The process of organizing data to reduce redundancy",
          explanation: "Normalization structures data to minimize duplication and dependency."
        },
        {
          id: 4,
          question: "Which SQL command is used to retrieve data?",
          options: [
            "INSERT",
            "UPDATE",
            "SELECT",
            "DELETE"
          ],
          correctAnswer: "SELECT",
          explanation: "SELECT is used to query and retrieve data from a database."
        },
        {
          id: 5,
          question: "What is a foreign key?",
          options: [
            "A key that references the primary key in another table",
            "A security key for database access",
            "A unique identifier within a table",
            "An encrypted database key"
          ],
          correctAnswer: "A key that references the primary key in another table",
          explanation: "Foreign keys create relationships between tables."
        },
        {
          id: 6,
          question: "Which database model uses tables?",
          options: [
            "Hierarchical",
            "Network",
            "Relational",
            "Object-oriented"
          ],
          correctAnswer: "Relational",
          explanation: "Relational databases organize data into tables with rows and columns."
        },
        {
          id: 7,
          question: "What is SQL?",
          options: [
            "Structured Query Language",
            "System Query Logic",
            "Standard Question Language",
            "Sequential Query List"
          ],
          correctAnswer: "Structured Query Language",
          explanation: "SQL is the standard language for relational database management."
        },
        {
          id: 8,
          question: "What is an index in a database?",
          options: [
            "A data structure that improves data retrieval speed",
            "A list of database errors",
            "A security measure",
            "A backup copy of data"
          ],
          correctAnswer: "A data structure that improves data retrieval speed",
          explanation: "Indexes help database systems find data more efficiently."
        },
        {
          id: 9,
          question: "Which of these is NOT a NoSQL database?",
          options: [
            "MongoDB",
            "Cassandra",
            "Redis",
            "MySQL"
          ],
          correctAnswer: "MySQL",
          explanation: "MySQL is a relational database, while others are NoSQL databases."
        },
        {
          id: 10,
          question: "What is a transaction in DBMS?",
          options: [
            "A single logical unit of work",
            "Data transfer between databases",
            "Database backup process",
            "User authentication process"
          ],
          correctAnswer: "A single logical unit of work",
          explanation: "Transactions ensure database operations either complete fully or not at all."
        }
      ],
      'Operating Systems': [
        {
          id: 1,
          question: "What is the main purpose of an operating system?",
          options: [
            "To manage computer hardware and software resources",
            "To provide internet connectivity",
            "To create documents and spreadsheets",
            "To protect against viruses"
          ],
          correctAnswer: "To manage computer hardware and software resources",
          explanation: "The OS acts as an intermediary between users and computer hardware, managing resources efficiently."
        },
        {
          id: 2,
          question: "What scheduling algorithm allocates the CPU to the process with the highest priority?",
          options: [
            "First-Come, First-Served (FCFS)",
            "Round Robin",
            "Priority Scheduling",
            "Shortest Job Next (SJN)"
          ],
          correctAnswer: "Priority Scheduling",
          explanation: "Priority Scheduling assigns the CPU to the process with the highest priority."
        },
        {
          id: 3,
          question: "What is virtual memory?",
          options: [
            "Memory that appears to exist but is actually disk storage",
            "RAM memory chips",
            "CPU cache memory",
            "ROM storage"
          ],
          correctAnswer: "Memory that appears to exist but is actually disk storage",
          explanation: "Virtual memory extends RAM capacity using disk space."
        },
        {
          id: 4,
          question: "What is a kernel?",
          options: [
            "The core component of an operating system",
            "A type of computer virus",
            "A hardware component",
            "A user interface"
          ],
          correctAnswer: "The core component of an operating system",
          explanation: "The kernel manages system resources and hardware interactions."
        },
        {
          id: 5,
          question: "What is fragmentation?",
          options: [
            "Inefficient use of storage space",
            "A security vulnerability",
            "A memory allocation technique",
            "A file compression method"
          ],
          correctAnswer: "Inefficient use of storage space",
          explanation: "Fragmentation occurs when memory or disk space is divided into small, unusable chunks."
        },
        {
          id: 6,
          question: "Which of these is a multi-tasking operating system?",
          options: [
            "MS-DOS",
            "Windows 10",
            "Classic Mac OS",
            "CP/M"
          ],
          correctAnswer: "Windows 10",
          explanation: "Modern OS like Windows 10 support multi-tasking."
        },
        {
          id: 7,
          question: "What is a deadlock?",
          options: [
            "When processes are waiting for resources held by each other",
            "A system crash",
            "A hardware failure",
            "A security breach"
          ],
          correctAnswer: "When processes are waiting for resources held by each other",
          explanation: "Deadlocks occur when processes are stuck in a circular wait condition."
        },
        {
          id: 8,
          question: "What is paging?",
          options: [
            "A memory management scheme",
            "A file organization technique",
            "A user interface element",
            "A security protocol"
          ],
          correctAnswer: "A memory management scheme",
          explanation: "Paging divides memory into fixed-size blocks for efficient allocation."
        },
        {
          id: 9,
          question: "Which component manages file systems?",
          options: [
            "Memory Manager",
            "Process Scheduler",
            "File Manager",
            "I/O Manager"
          ],
          correctAnswer: "File Manager",
          explanation: "The File Manager handles file storage, organization, and access."
        },
        {
          id: 10,
          question: "What is an interrupt?",
          options: [
            "A signal to the processor indicating an event needs attention",
            "A system error",
            "A hardware malfunction",
            "A security alert"
          ],
          correctAnswer: "A signal to the processor indicating an event needs attention",
          explanation: "Interrupts alert the CPU to high-priority events requiring immediate processing."
        }
      ]
    };

    return {
      subject,
      questions: sampleQuestions[subject] || []
    };
  };

  return (
    <div className="app">
      {/* Background elements */}
      <div className="background-blob blob-1"></div>
      <div className="background-blob blob-2"></div>
      <div className="background-blob blob-3"></div>
      <div className="floating-icon icon-1">📚</div>
      <div className="floating-icon icon-2">💻</div>
      <div className="floating-icon icon-3">🔍</div>
      
      {/* Enhanced Header Section */}
      <header>
        <div className="header-content">
          <h1>EduBot Quiz</h1>
          <p>Test your knowledge and get AI-powered feedback</p>
          <div className="header-icons">
            <i className="fas fa-brain"></i>
            <i className="fas fa-graduation-cap"></i>
            <i className="fas fa-robot"></i>
          </div>
        </div>
      </header>
      
      <main>
        {error && (
          <div className="error-banner">
            ⚠️ {error}
          </div>
        )}
        
        {loading && (
          <div className="loader-container">
            <div className="loader"></div>
            <p>Generating {currentStep === 'quiz' ? 'questions' : 'feedback'} with AI...</p>
          </div>
        )}
        
        {!loading && currentStep === 'subject' && (
          <div>
            {/* Improved API Key Section */}
            <div className="api-section">
              <h2><i className="fas fa-key"></i> Enter Your Gemini API Key</h2>
              <div className="api-box">
                <div className="api-input-group">
                  <input
                    type="password"
                    value={apiKey}
                    onChange={handleApiKeyChange}
                    placeholder="Paste your Gemini API key here"
                  />
                  <button onClick={handleSaveApiKey}>
                    {apiKeySaved 
                      ? <><i className="fas fa-check"></i> Saved!</> 
                      : <><i className="fas fa-lock"></i> Secure & Save</>}
                  </button>
                </div>
                <div className="api-info">
                  <h3><i className="fas fa-info-circle"></i> How to get your API key</h3>
                  <ul>
                    <li>Visit the <a href="https://aistudio.google.com/" target="_blank" rel="noopener noreferrer">Gemini API Console</a></li>
                    <li>Sign in with your Google account</li>
                    <li>Create a new API key in the dashboard</li>
                    <li>Copy and paste it above</li>
                  </ul>
                  <p>Your API key is stored securely in your browser and never sent to our servers.</p>
                </div>
              </div>
            </div>
            
            <SubjectSelector onSelectSubject={startQuiz} />
          </div>
        )}
        
        {!loading && currentStep === 'quiz' && quizData && (
          <Quiz 
            quizData={quizData} 
            onSubmit={submitQuiz} 
          />
        )}
        
        {!loading && currentStep === 'results' && results && (
          <Results 
            results={results} 
            onRestart={restartQuiz} 
          />
        )}
      </main>
      
      <footer>
        <p>Powered by Gemini AI • Educational Quiz Application</p>
        <div className="footer-icons">
          <span>🎓</span>
          <span>📝</span>
          <span>🏆</span>
        </div>
      </footer>
    </div>
  );
}

export default App;