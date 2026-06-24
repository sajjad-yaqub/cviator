import { RefreshCw, ArrowRight, Trash2 } from 'lucide-react';

interface Screen4RewriteProps {
  originalScore: number;
  newScore: number;
  rewrittenCv: string;
  onCvChange: (value: string) => void;
  onRegenerate: () => void;
  onNext: () => void;
  onStartFresh: () => void;
}

export const Screen4Rewrite: React.FC<Screen4RewriteProps> = ({
  originalScore,
  newScore,
  rewrittenCv,
  onCvChange,
  onRegenerate,
  onNext,
  onStartFresh,
}) => {
  return (
    <div className="screen-wrapper">
      <h1 className="title-main">Tailored CV & Optimization</h1>
      <p className="subtitle-main">Your CV has been optimized. Review the rewritten sections below and make any necessary direct edits.</p>

      {/* Score Comparison Banner */}
      <div className="score-comparison-banner">
        <div>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>Score Improvement</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Based on your answers, the alignment score has increased!
          </p>
        </div>
        <div className="score-flow">
          <div className="score-before">
            <span className="comparison-label">Before</span>
            <span className="score-number">{originalScore}</span>
          </div>
          <div className="score-arrow">
            <ArrowRight size={24} />
          </div>
          <div className="score-after">
            <span className="comparison-label">After Optimization</span>
            <span className="score-number">{newScore}</span>
          </div>
        </div>
      </div>

      {/* Editable Area */}
      <div className="editor-grid">
        <div>
          <div className="editor-header">
            <span className="editor-title">Rewritten Resume (Markdown format)</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>You can edit this text directly</span>
          </div>
          <textarea
            className="textarea-input cv-editor"
            value={rewrittenCv}
            onChange={(e) => onCvChange(e.target.value)}
            placeholder="CV content will appear here..."
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="btn-group" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-secondary" onClick={onRegenerate}>
            <RefreshCw size={16} />
            Regenerate (Edit Answers)
          </button>
          
          <button className="btn btn-danger" onClick={onStartFresh}>
            <Trash2 size={16} />
            Start Fresh
          </button>
        </div>

        <button className="btn btn-primary" onClick={onNext}>
          Next: Choose Template
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
