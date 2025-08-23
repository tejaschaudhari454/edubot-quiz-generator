import React from 'react';

const Results = ({ results, onRestart }) => {
  const { score, feedback, questions, userAnswers } = results;
  const totalQuestions = questions.length;

  return (
    <div className="results-container">
      <div className="score-summary">
        <h2>Quiz Results</h2>
        <div className="score-circle">
          <div className="score-text">
            <span>{score}</span>
            <span>/{totalQuestions}</span>
          </div>
          <div className="score-percentage">
            {Math.round((score / totalQuestions) * 100)}%
          </div>
        </div>
        <p className="score-message">
          {score === totalQuestions ? "Perfect score! Excellent work!" : 
           score >= totalQuestions * 0.7 ? "Good job! You have a solid understanding." : 
           score >= totalQuestions * 0.5 ? "Not bad! Keep learning to improve." : 
           "You need more practice. Review the concepts and try again."}
        </p>
      </div>
      
      <div className="feedback-section">
        <h3>AI-Powered Feedback</h3>
        <div className="feedback-card">
          <p className="overall-feedback">{feedback.overall}</p>
          
          <div className="strengths">
            <h4>✅ Your Strengths:</h4>
            <ul>
              {feedback.strengths.map((strength, index) => (
                <li key={index}>{strength}</li>
              ))}
            </ul>
          </div>
          
          <div className="weaknesses">
            <h4>📌 Areas to Improve:</h4>
            <ul>
              {feedback.weaknesses.map((weakness, index) => (
                <li key={index}>{weakness}</li>
              ))}
            </ul>
          </div>
          
          <div className="suggestions">
            <h4>💡 Suggestions:</h4>
            <ul>
              {feedback.suggestions.map((suggestion, index) => (
                <li key={index}>{suggestion}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      
      <div className="detailed-review">
        <h3>Question-by-Question Review</h3>
        {questions.map((question, index) => (
          <div 
            key={question.id} 
            className={`question-review ${userAnswers[index] === question.correctAnswer ? 'correct' : 'incorrect'}`}
          >
            <div className="question-header">
              <h4>Question {index + 1}</h4>
              <span className={`status ${userAnswers[index] === question.correctAnswer ? 'correct' : 'incorrect'}`}>
                {userAnswers[index] === question.correctAnswer ? 'Correct' : 'Incorrect'}
              </span>
            </div>
            <p className="question-text">{question.question}</p>
            <div className="answer-details">
              <p><strong>Your answer:</strong> {userAnswers[index] || 'Not answered'}</p>
              <p><strong>Correct answer:</strong> {question.correctAnswer}</p>
              <p><strong>Explanation:</strong> {question.explanation}</p>
            </div>
          </div>
        ))}
      </div>
      
      <div className="actions">
        <button onClick={onRestart} className="restart-btn">
          Take Another Quiz
        </button>
      </div>
    </div>
  );
};

export default Results;