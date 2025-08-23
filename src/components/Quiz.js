import React, { useState } from 'react';

const Quiz = ({ quizData, onSubmit }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState(Array(quizData.questions.length).fill(null));
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOptionSelect = (option) => {
    const newSelectedOptions = [...selectedOptions];
    newSelectedOptions[currentQuestion] = option;
    setSelectedOptions(newSelectedOptions);
  };

  const goToNextQuestion = () => {
    if (currentQuestion < quizData.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const goToPreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = () => {
    setIsSubmitting(true);
    onSubmit(selectedOptions);
  };

  const currentQ = quizData.questions[currentQuestion];

  return (
    <div className="quiz-container">
      <div className="quiz-header">
        <h2>{quizData.subject} Quiz</h2>
        <div className="progress-container">
          <div className="progress-bar">
            <div 
              className="progress" 
              style={{ width: `${((currentQuestion + 1) / quizData.questions.length) * 100}%` }}
            ></div>
          </div>
          <div className="question-counter">Question {currentQuestion + 1} of {quizData.questions.length}</div>
        </div>
      </div>
      
      <div className="question-container">
        <h3>{currentQ.question}</h3>
        <div className="options">
          {currentQ.options.map((option, index) => (
            <div 
              key={index}
              className={`option ${selectedOptions[currentQuestion] === option ? 'selected' : ''}`}
              onClick={() => handleOptionSelect(option)}
            >
              <span className="option-letter">{String.fromCharCode(65 + index)}</span>
              <span className="option-text">{option}</span>
            </div>
          ))}
        </div>
      </div>
      
      <div className="navigation-buttons">
        <button 
          className="nav-button prev"
          onClick={goToPreviousQuestion} 
          disabled={currentQuestion === 0}
        >
          <span className="icon">←</span> Previous
        </button>
        
        {currentQuestion === quizData.questions.length - 1 ? (
          <button 
            className="nav-button next"
            onClick={handleSubmit}
            disabled={selectedOptions[currentQuestion] === null || isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Quiz'} <span className="icon">→</span>
          </button>
        ) : (
          <button 
            className="nav-button next"
            onClick={goToNextQuestion}
            disabled={selectedOptions[currentQuestion] === null}
          >
            Next <span className="icon">→</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default Quiz;