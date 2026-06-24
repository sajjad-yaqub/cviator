import { ArrowLeft, Sparkles } from 'lucide-react';

export interface QuestionItem {
  requirement: string;
  type: 'partial' | 'missing';
  question: string;
}

export interface QuestionAnswer {
  requirement: string;
  question: string;
  answer: string;
  skipped: boolean;
}

interface Screen3QuestionsProps {
  questions: QuestionItem[];
  answers: QuestionAnswer[];
  onAnswerChange: (index: number, value: string) => void;
  onSkipToggle: (index: number) => void;
  onSubmit: () => void;
  onBack: () => void;
  isRewriting: boolean;
}

export const Screen3Questions: React.FC<Screen3QuestionsProps> = ({
  questions,
  answers,
  onAnswerChange,
  onSkipToggle,
  onSubmit,
  onBack,
  isRewriting,
}) => {
  
  // Verify if all questions have been handled (either answered with text or skipped)
  const isFormComplete = answers.every(ans => ans.skipped || ans.answer.trim().length > 0);

  return (
    <div className="screen-wrapper">
      <h1 className="title-main">Targeted Questions</h1>
      <p className="subtitle-main">Help us bridge the gaps by answering a few short questions about your experience.</p>

      {questions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>No gaps were identified! You can go straight to rewriting.</p>
        </div>
      ) : (
        <div className="questions-list">
          {questions.map((q, idx) => {
            const ans = answers[idx] || { answer: '', skipped: false };
            
            return (
              <div key={idx} className="question-card">
                <div className="question-label">
                  <span className={`question-badge ${q.type}`}>
                    {q.type === 'partial' ? 'Partial' : 'Missing'}
                  </span>
                  <div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                      Requirement: {q.requirement}
                    </div>
                    <div>{q.question}</div>
                  </div>
                </div>

                <div className="question-input-wrapper">
                  <input
                    type="text"
                    className="question-text-input"
                    placeholder={ans.skipped ? "Skipped (AI will exclude this requirement)" : "Describe your experience, projects, or context..."}
                    value={ans.answer}
                    onChange={(e) => onAnswerChange(idx, e.target.value)}
                    disabled={ans.skipped || isRewriting}
                  />

                  <label className="skip-checkbox-label">
                    <input
                      type="checkbox"
                      className="skip-checkbox"
                      checked={ans.skipped}
                      onChange={() => onSkipToggle(idx)}
                      disabled={isRewriting}
                    />
                    <span>I don't have this experience / Skip this requirement</span>
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="btn-group" style={{ justifyContent: 'space-between' }}>
        <button className="btn btn-secondary" onClick={onBack} disabled={isRewriting}>
          <ArrowLeft size={16} />
          Back to Gaps
        </button>

        <button
          className="btn btn-primary"
          onClick={onSubmit}
          disabled={!isFormComplete || isRewriting}
        >
          {isRewriting ? (
            <>
              <div className="spinner" style={{ width: '16px', height: '16px', borderTopColor: '#fff', margin: 0 }}></div>
              Rewriting CV...
            </>
          ) : (
            <>
              <Sparkles size={16} />
              Generate Rewritten CV
            </>
          )}
        </button>
      </div>
    </div>
  );
};
