import React from 'react';

const SubjectSelector = ({ onSelectSubject }) => {
  return (
    <div className="subject-selector">
      <h2>Choose a Subject</h2>
      <div className="subject-cards">
        <div className="subject-card" onClick={() => onSelectSubject('Computer Networks')}>
          <div className="icon">📚</div>
          <h3>Computer Networks</h3>
          <p>Test your knowledge of networking concepts, protocols, and architectures.</p>
        </div>
        
        <div className="subject-card" onClick={() => onSelectSubject('DBMS')}>
          <div className="icon">🗃️</div>
          <h3>Database Management Systems</h3>
          <p>Challenge yourself with database design, queries, and management concepts.</p>
        </div>
        
        <div className="subject-card" onClick={() => onSelectSubject('Operating Systems')}>
          <div className="icon">💻</div>
          <h3>Operating Systems</h3>
          <p>Evaluate your understanding of OS fundamentals, processes, and memory management.</p>
        </div>
      </div>
    </div>
  );
};

export default SubjectSelector;