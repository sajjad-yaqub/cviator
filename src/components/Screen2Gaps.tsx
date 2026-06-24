import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import type { AnalysisResult } from '../services/groq';

interface Screen2GapsProps {
  analysis: AnalysisResult;
  onProceed: () => void;
  onBack: () => void;
}

export const Screen2Gaps: React.FC<Screen2GapsProps> = ({
  analysis,
  onProceed,
  onBack,
}) => {
  const { score, covered, partial, missing } = analysis;

  // Determine color theme based on the score
  const getScoreColor = (val: number) => {
    if (val >= 75) return '#10b981'; // Green
    if (val >= 50) return '#f59e0b'; // Amber
    return '#ef4444'; // Red
  };

  const getScoreBg = (val: number) => {
    if (val >= 75) return 'rgba(16, 185, 129, 0.1)';
    if (val >= 50) return 'rgba(245, 158, 11, 0.1)';
    return 'rgba(239, 68, 68, 0.1)';
  };

  const scoreColor = getScoreColor(score);
  const scoreBg = getScoreBg(score);

  return (
    <div className="screen-wrapper">
      <h1 className="title-main">Match Analysis</h1>
      <p className="subtitle-main">Detailed breakdown of how well your CV aligns with the job description.</p>

      <div className="analysis-summary-grid">
        {/* Score Badge Column */}
        <div className="score-badge-card">
          <div 
            className="score-circle" 
            style={{ 
              borderColor: scoreColor, 
              backgroundColor: scoreBg,
              borderWidth: '3px',
              borderStyle: 'solid',
              boxShadow: `0 0 15px ${scoreBg}`
            }}
          >
            <span className="score-value" style={{ color: scoreColor }}>{score}</span>
            <span className="score-label">Match Score</span>
          </div>
          
          <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
              {score >= 75 ? 'Strong Match!' : score >= 50 ? 'Good Potential' : 'Significant Gaps'}
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {score >= 75 
                ? 'Your profile is highly aligned. Clarifying a few minor points could make it perfect.' 
                : score >= 50 
                ? 'You have some core skills, but you are missing key details that the recruiter is looking for.' 
                : 'Your current CV doesn\'t clearly state the key requirements for this position.'}
            </p>
          </div>
        </div>

        {/* Gaps List Column */}
        <div className="gaps-list-container">
          
          {/* 1. Covered Requirements */}
          <div className="gap-section covered">
            <div className="gap-section-header">
              <CheckCircle size={18} />
              <span>Covered Requirements ({covered.length})</span>
            </div>
            {covered.length > 0 ? (
              covered.map((item, idx) => (
                <div key={idx} className="requirement-item">
                  <div className="requirement-title">{item.requirement}</div>
                  {item.proof && (
                    <div className="proof-quote">
                      " {item.proof} "
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="no-requirements">No requirements fully covered. Let's address some in the next step!</div>
            )}
          </div>

          {/* 2. Partially Covered */}
          <div className="gap-section partial">
            <div className="gap-section-header">
              <AlertTriangle size={18} />
              <span>Partially Covered ({partial.length})</span>
            </div>
            {partial.length > 0 ? (
              partial.map((req, idx) => (
                <div key={idx} className="requirement-item">
                  <div className="requirement-title" style={{ marginBottom: 0 }}>{req}</div>
                </div>
              ))
            ) : (
              <div className="no-requirements">No requirements are partially covered. All are either met or fully missing.</div>
            )}
          </div>

          {/* 3. Missing Requirements */}
          <div className="gap-section missing">
            <div className="gap-section-header">
              <XCircle size={18} />
              <span>Missing Requirements ({missing.length})</span>
            </div>
            {missing.length > 0 ? (
              missing.map((req, idx) => (
                <div key={idx} className="requirement-item">
                  <div className="requirement-title" style={{ marginBottom: 0 }}>{req}</div>
                </div>
              ))
            ) : (
              <div className="no-requirements">Awesome! No key requirements are completely missing from your CV.</div>
            )}
          </div>

        </div>
      </div>

      <div className="btn-group" style={{ justifyContent: 'space-between', marginTop: '3rem' }}>
        <button className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} />
          Back & Adjust Inputs
        </button>
        
        {(partial.length > 0 || missing.length > 0) ? (
          <button className="btn btn-primary" onClick={onProceed}>
            Address Gaps & Interview
            <ArrowRight size={16} />
          </button>
        ) : (
          <button className="btn btn-primary" onClick={onProceed}>
            Proceed to CV Rewrite
            <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
};
