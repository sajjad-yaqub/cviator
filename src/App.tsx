import { useState, useEffect } from 'react';
import { Settings, Briefcase, Key, Check } from 'lucide-react';
import { Screen1Input } from './components/Screen1Input';
import { Screen2Gaps } from './components/Screen2Gaps';
import { Screen3Questions } from './components/Screen3Questions';
import type { QuestionItem, QuestionAnswer } from './components/Screen3Questions';
import { Screen4Rewrite } from './components/Screen4Rewrite';
import { Screen5Templates } from './components/Screen5Templates';
import { analyzeCvVsJd, generateTargetedQuestions, rewriteCv } from './services/groq';
import type { AnalysisResult } from './services/groq';
import confetti from 'canvas-confetti';

function App() {
  const [screen, setScreen] = useState<number>(1);
  const [apiKey, setApiKey] = useState<string>('');
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [tempKey, setTempKey] = useState<string>('');

  // Core Data State
  const [originalCvText, setOriginalCvText] = useState<string>('');
  const [jobDescription, setJobDescription] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  
  // Questions State
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [answers, setAnswers] = useState<QuestionAnswer[]>([]);

  // Rewrite State
  const [rewrittenCv, setRewrittenCv] = useState<string>('');
  const [newScore, setNewScore] = useState<number>(0);

  // Load API Key from localStorage or process.env on startup
  useEffect(() => {
    const savedKey = localStorage.getItem('cviator_groq_api_key');
    const envKey = import.meta.env.VITE_GROQ_API_KEY || '';
    
    if (savedKey) {
      setApiKey(savedKey);
      setTempKey(savedKey);
    } else if (envKey) {
      setApiKey(envKey);
      setTempKey(envKey);
      localStorage.setItem('cviator_groq_api_key', envKey);
    }
  }, []);

  const handleSaveApiKey = () => {
    setApiKey(tempKey.trim());
    localStorage.setItem('cviator_groq_api_key', tempKey.trim());
    setIsSettingsOpen(false);
  };

  // Screen 1 Action: Analyze
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const handleAnalyze = async (cvText: string, jdText: string) => {
    setOriginalCvText(cvText);
    setJobDescription(jdText);
    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      // 1. Core comparison & score matching
      const result = await analyzeCvVsJd(cvText, jdText, apiKey);
      setAnalysisResult(result);
      
      // 2. Generate custom interview questions for the gaps
      const generatedQuestions = await generateTargetedQuestions(
        result.partial,
        result.missing,
        apiKey
      );
      setQuestions(generatedQuestions);
      
      // Initialize answer objects
      const initialAnswers: QuestionAnswer[] = generatedQuestions.map((q) => ({
        requirement: q.requirement,
        question: q.question,
        answer: '',
        skipped: false,
      }));
      setAnswers(initialAnswers);
      
      // Go to Screen 2
      setScreen(2);
    } catch (err: any) {
      console.error(err);
      setAnalysisError(err.message || 'An error occurred during analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Handle transitions between screens
  const handleProceedToInterview = () => {
    if (questions.length === 0) {
      // If no questions are available (no gaps!), proceed straight to rewrite simulation
      handleRewriteSubmit();
    } else {
      setScreen(3);
    }
  };

  // Screen 3 Action: Edit Questions / Skip
  const handleAnswerChange = (index: number, value: string) => {
    const updated = [...answers];
    updated[index].answer = value;
    setAnswers(updated);
  };

  const handleSkipToggle = (index: number) => {
    const updated = [...answers];
    updated[index].skipped = !updated[index].skipped;
    if (updated[index].skipped) {
      updated[index].answer = "I don't have this";
    } else {
      updated[index].answer = '';
    }
    setAnswers(updated);
  };

  // Screen 3 Action: Generate Rewrite & Re-Score
  const [isRewriting, setIsRewriting] = useState<boolean>(false);
  const handleRewriteSubmit = async () => {
    setIsRewriting(true);
    try {
      // 1. Rewrite CV using the rules
      const cvRewrite = await rewriteCv(
        originalCvText,
        jobDescription,
        answers,
        apiKey
      );
      setRewrittenCv(cvRewrite);

      // 2. Run the analysis score again on the rewritten CV
      const reScore = await analyzeCvVsJd(cvRewrite, jobDescription, apiKey);
      setNewScore(reScore.score);

      // Trigger Confetti Celebration if score improved!
      const oldScoreVal = analysisResult?.score || 0;
      if (reScore.score > oldScoreVal) {
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 }
        });
      }

      setScreen(4);
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Failed to rewrite CV. Please try again.');
    } finally {
      setIsRewriting(false);
    }
  };

  const handleStartFresh = () => {
    // Clear all states and return to screen 1
    setOriginalCvText('');
    setJobDescription('');
    setAnalysisResult(null);
    setQuestions([]);
    setAnswers([]);
    setRewrittenCv('');
    setNewScore(0);
    setScreen(1);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-content">
          <div className="logo" onClick={handleStartFresh} style={{ cursor: 'pointer' }}>
            <Briefcase size={20} style={{ color: 'var(--color-primary)' }} />
            CViator
            <span>BETA</span>
          </div>

          <div className="nav-actions">
            <button className="btn-settings" onClick={() => setIsSettingsOpen(true)} title="Settings">
              <Settings size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Progress Indicators */}
      <div className="progress-bar-container">
        <div className="steps-indicator">
          {[
            { num: 1, label: 'Upload & Inputs' },
            { num: 2, label: 'Score & Gaps' },
            { num: 3, label: 'Targeted Questions' },
            { num: 4, label: 'CV Rewrite' },
            { num: 5, label: 'Templates & PDF' }
          ].map((item) => {
            const isCompleted = screen > item.num;
            const isActive = screen === item.num;
            return (
              <div className="step-wrapper" key={item.num}>
                <div className={`step-node ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`}>
                  {isCompleted ? <Check size={14} /> : item.num}
                  <span className="step-node-label">{item.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <main className="main-content">
        {analysisError && (
          <div className="api-key-warning-bar" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', maxWidth: '800px', margin: '0 auto 2rem auto', width: '90%' }}>
            <span>{analysisError}</span>
          </div>
        )}

        {screen === 1 && (
          <Screen1Input
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            hasApiKey={!!apiKey}
            openSettings={() => setIsSettingsOpen(true)}
          />
        )}

        {screen === 2 && analysisResult && (
          <Screen2Gaps
            analysis={analysisResult}
            onProceed={handleProceedToInterview}
            onBack={() => setScreen(1)}
          />
        )}

        {screen === 3 && (
          <Screen3Questions
            questions={questions}
            answers={answers}
            onAnswerChange={handleAnswerChange}
            onSkipToggle={handleSkipToggle}
            onSubmit={handleRewriteSubmit}
            onBack={() => setScreen(2)}
            isRewriting={isRewriting}
          />
        )}

        {screen === 4 && analysisResult && (
          <Screen4Rewrite
            originalScore={analysisResult.score}
            newScore={newScore}
            rewrittenCv={rewrittenCv}
            onCvChange={setRewrittenCv}
            onRegenerate={() => setScreen(3)}
            onNext={() => setScreen(5)}
            onStartFresh={handleStartFresh}
          />
        )}

        {screen === 5 && (
          <Screen5Templates
            rewrittenCv={rewrittenCv}
            onBack={() => setScreen(4)}
            onStartFresh={handleStartFresh}
          />
        )}
      </main>

      {/* Settings Modal (Groq API Config) */}
      {isSettingsOpen && (
        <div className="modal-overlay" onClick={() => setIsSettingsOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Key size={18} style={{ color: 'var(--color-primary)' }} />
                Groq API Key Configuration
              </h3>
              <button className="btn-close-modal" onClick={() => setIsSettingsOpen(false)}>×</button>
            </div>
            
            <div style={{ marginBottom: '1.5rem' }}>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                To secure your data, CViator is built completely client-side. We call Groq models directly from your browser. Input your Groq API key (starting with gsk_).
              </p>
              <label className="form-label" style={{ fontSize: '0.8rem' }}>Groq API Key</label>
              <input
                type="password"
                className="question-text-input"
                placeholder="gsk_..."
                value={tempKey}
                onChange={(e) => setTempKey(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <button className="btn btn-secondary" onClick={() => setIsSettingsOpen(false)} style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSaveApiKey} style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}>
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
