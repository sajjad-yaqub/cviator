import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import type React from "react";
import { useServerFn } from "@tanstack/react-start";
import { CircleCheckBig, FileText, CheckCircle, AlertTriangle, XCircle, ArrowRight, ArrowLeft, Sparkles, RefreshCw, Trash2, Download, RotateCcw, Check } from "lucide-react";
import { analyzeCv, generateQuestions, rewriteCv } from "@/lib/cviator.functions";
import { escapeCvText, type AnalysisResult, type QuestionAnswer, type QuestionItem } from "@/lib/cviator";
import { extractTextFromPdf } from "@/lib/cviator-pdf";
import workflowCSS from "../styles/workflow.css?raw";
import capturedCSS from "../styles/site.css?raw";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "CViator — Tailor Your CV for Any Job" },
    { name: "description", content: "Upload your PDF CV and a job description to tailor your next application with CViator." },
    { property: "og:title", content: "CViator — Tailor Your CV for Any Job" },
    { property: "og:description", content: "Upload your PDF CV and a job description to tailor your next application with CViator." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  staticData: { importedDocument: { html: { "lang": "en" }, body: {  } } },
  component: Index,
});

function Index() {
  const [file, setFile] = useState<File | null>(null);
  const [job, setJob] = useState("");
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [screen, setScreen] = useState(1);
  const [cvText, setCvText] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [answers, setAnswers] = useState<QuestionAnswer[]>([]);
  const [rewrittenCv, setRewrittenCv] = useState("");
  const [newScore, setNewScore] = useState(0);
  const analyzeFn = useServerFn(analyzeCv);
  const questionsFn = useServerFn(generateQuestions);
  const rewriteFn = useServerFn(rewriteCv);
  const moveTo = (next: number) => { setScreen(next); window.scrollTo({ top: 0, behavior: "instant" }); };
  const startFresh = () => { setFile(null); setCvText(""); setJob(""); setError(""); setAnalysis(null); setQuestions([]); setAnswers([]); setRewrittenCv(""); setNewScore(0); moveTo(1); };
  const runAnalyze = async () => {
    if (!cvText || !job.trim() || isAnalyzing) return;
    setIsAnalyzing(true); setError("");
    try {
      const result = await analyzeFn({ data: { cv: cvText, jd: job } });
      const generated = await questionsFn({ data: { partial: result.partial, missing: result.missing } });
      setAnalysis(result); setQuestions(generated);
      setAnswers(generated.map(q => ({ requirement: q.requirement, question: q.question, answer: "", skipped: false })));
      moveTo(2);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Analysis failed. Please try again."); }
    finally { setIsAnalyzing(false); }
  };
  const runRewrite = async () => {
    if (isRewriting) return;
    setIsRewriting(true); setError("");
    try {
      const result = await rewriteFn({ data: { cv: cvText, jd: job, answers } });
      const rescored = await analyzeFn({ data: { cv: result, jd: job } });
      setRewrittenCv(result); setNewScore(rescored.score); moveTo(4);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Rewrite failed. Please try again."); }
    finally { setIsRewriting(false); }
  };
  const fileInput = useRef<HTMLInputElement>(null);
  const selectFile = async (selected?: File) => {
    if (!selected) return;
    if (!selected.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a PDF file.");
      return;
    }
    setFile(selected); setCvText(""); setIsParsing(true); setError("");
    try { setCvText(await extractTextFromPdf(selected)); }
    catch (cause) { setFile(null); setError(cause instanceof Error ? cause.message : "Could not read this PDF."); }
    finally { setIsParsing(false); }
  };
  return (
    <>
      <style>{capturedCSS}</style>
      <style>{workflowCSS}</style>
      <div id="root">
        <div className="flex flex-col [background:radial-gradient(circle_at_50%_0px,rgba(16,185,129,0.08)_0%,rgba(8,12,16,0)_60%),radial-gradient(circle_at_0px_100%,rgba(16,185,129,0.03)_0%,rgba(8,12,16,0)_40%)] [min-height:100vh]">
          <header className="app-header sticky [backdrop-filter:blur(12px)] [background-color:rgba(8,12,16,0.75)] [border-bottom:1px_solid_var(--border-color)] [top:0px] [z-index:100]">
            <div className="header-content items-center flex justify-between max-w-[1200px]">
              <div onClick={startFresh} role="button" tabIndex={0} aria-label="CViator home — start over" onKeyDown={event => { if (event.key === "Enter") startFresh(); }} className="logo items-center flex [-webkit-text-fill-color:transparent] [background:linear-gradient(135deg,rgb(167,243,208)_0%,rgb(16,185,129)_50%,rgb(4,120,87)_100%)_text] [font-family:var(--font-display)] [font-weight:800] [gap:0.5rem] [letter-spacing:-0.03em] [cursor:pointer]"><svg className="[color:var(--color-primary)]" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /><rect width="20" height="14" x="2" y="6" rx="2" /></svg>CViator<span className="rounded-[6px] [-webkit-text-fill-color:initial] [background:rgba(16,185,129,0.1)] [border:1px_solid_rgba(16,185,129,0.3)] [color:rgb(167,243,208)] [font-size:0.8rem] [font-weight:500] [letter-spacing:normal]">BETA</span></div>
              <div className="items-center flex [gap:1rem]">

              </div>
            </div>
          </header>
          <div className="progress-bar-container max-w-[800px] w-[90%]">
            <div className="steps-indicator flex justify-between">
              {["Upload & Inputs", "Score & Gaps", "Targeted Questions", "CV Rewrite", "Templates & PDF"].map((label, index) => <div className="step-wrapper" key={label}><div className={`step-node${screen === index + 1 ? " active" : ""}${screen > index + 1 ? " completed" : ""}`}>{screen > index + 1 ? <Check size={14} /> : index + 1}<span className="step-node-label">{label}</span></div></div>)}
            </div>
          </div>
          <main className="main-content flex flex-1 flex-col justify-center max-w-[1200px]">
            {error && screen !== 1 && <p className="import-error" role="alert">{error}</p>}
            {screen === 1 && <div className="screen-wrapper [animation:screen-fade-in_var(--transition-slow)] [background:var(--bg-card)] [box-shadow:rgba(0,0,0,0.3)_0px_20px_40px]">
              <h1 className="title-main [-webkit-text-fill-color:transparent] [background:linear-gradient(90deg,rgb(255,255,255),rgb(156,163,175))_text]">Tailor Your CV for Any Job</h1>
              <p className="subtitle-main [color:var(--text-muted)]">Upload your CV as a PDF, paste the job description, and let AI analyze the gaps in seconds.</p>

              {error && <p className="import-error" role="alert">{error}</p>}
              <form onSubmit={event => { event.preventDefault(); void runAnalyze(); }}>
                <div className="form-group">
                  <label className="form-label items-center flex [color:var(--text-main)] [font-size:0.9rem] [font-weight:600] [gap:0.5rem]">Upload CV <span className="[color:var(--text-muted)] [font-size:0.8rem] [font-weight:400]">(PDF only)</span></label>
                  <input ref={fileInput} onChange={event => selectFile(event.target.files?.[0])} className="hidden" accept=".pdf" id="cv-upload-input" type="file" />
                  <div role="button" tabIndex={0} aria-label="Upload CV PDF" onClick={() => fileInput.current?.click()} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); fileInput.current?.click(); } }} onDragOver={event => { event.preventDefault(); setDragActive(true); }} onDragLeave={() => setDragActive(false)} onDrop={event => { event.preventDefault(); setDragActive(false); selectFile(event.dataTransfer.files[0]); }} className={`file-dropzone relative text-center [cursor:pointer] [overflow:hidden] [transition:var(--transition-normal)]${dragActive ? " drag-active" : ""}`}>
                    {file ? <div className="uploaded-file">
                      <CircleCheckBig className="dropzone-icon upload-success-icon" size={40} />
                      <p className="font-semibold">{isParsing ? "Extracting text from PDF..." : "CV successfully loaded"}</p>
                      <div className="file-info"><FileText className="file-document-icon" size={16} /><span>{file.name}</span><button type="button" className="btn-remove-file" aria-label="Remove CV" onClick={event => { event.stopPropagation(); setFile(null); setCvText(""); if (fileInput.current) fileInput.current.value = ""; }}>×</button></div>
                    </div> : <div>
                      <svg className="dropzone-icon [transition:var(--transition-fast)]" style={{ margin: "0px auto 1.25rem" }} xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M12 3v12" />
                        <path d="m17 8-5-5-5 5" />
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      </svg>
                      <p className="[font-weight:600]" style={{ marginBottom: "0.25rem" }}>Drag and drop your PDF here, or click to browse</p>
                      <p className="[font-size:0.75rem] [color:var(--text-muted)]">Your CV stays in this session and is only analyzed when you ask.</p>
                    </div>}
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label items-center flex [color:var(--text-main)] [font-size:0.9rem] [font-weight:600] [gap:0.5rem]">Job Description <span className="[color:var(--text-muted)] [font-size:0.8rem] [font-weight:400]">(Paste job details, responsibilities, or requirements)</span></label>
                  <textarea aria-label="Job Description" value={job} onChange={event => setJob(event.target.value)} className={"textarea-input min-h-[250px] resize-y [background:rgba(0,0,0,0.2)] [color:var(--text-main)] [font-family:var(--font-sans)] [font-size:0.95rem] [transition:var(--transition-fast)] [width:100%] [&:focus]:[box-shadow:0_0_0_3px_var(--color-primary-glow)] [&:focus]:[outline:none]"} placeholder="Paste the job requirements, responsibilities, or the entire job post here..." required />
                </div>
                <div className="flex justify-end">
                  <button className="btn btn-primary items-center inline-flex gap-[0.6rem] justify-center whitespace-nowrap [border-color:currentcolor] [border-image:none] [border-radius:var(--radius-md)] [border-style:none] [border-width:medium] [box-shadow:0_4px_14px_var(--color-primary-glow)] [color:rgb(255,255,255)] [font-family:var(--font-display)] [font-size:0.95rem] [font-weight:600] [transition:var(--transition-normal)]" type="submit" disabled={!cvText || !job.trim() || isParsing || isAnalyzing}><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" /></svg>{isAnalyzing ? "Analyzing CV..." : "Analyze CV & Find Gaps"}</button>
                </div>
              </form>
            </div>}
            {screen === 2 && analysis && <Screen2Gaps analysis={analysis} onBack={() => moveTo(1)} onProceed={() => { if (questions.length) moveTo(3); else void runRewrite(); }} />}
            {screen === 2 && isRewriting && <p className="loading-text" role="status">Rewriting CV...</p>}
            {screen === 3 && <Screen3Questions questions={questions} answers={answers} onBack={() => moveTo(2)} isRewriting={isRewriting} onSubmit={() => void runRewrite()} onAnswerChange={(index, value) => setAnswers(previous => previous.map((answer, i) => i === index ? { ...answer, answer: value } : answer))} onSkipToggle={index => setAnswers(previous => previous.map((answer, i) => i === index ? { ...answer, skipped: !answer.skipped, answer: answer.skipped ? "" : "I don't have this" } : answer))} />}
            {screen === 4 && analysis && <Screen4Rewrite originalScore={analysis.score} newScore={newScore} rewrittenCv={rewrittenCv} onCvChange={setRewrittenCv} onRegenerate={() => moveTo(3)} onNext={() => moveTo(5)} onStartFresh={startFresh} />}
            {screen === 5 && <Screen5Templates rewrittenCv={rewrittenCv} onBack={() => moveTo(4)} onStartFresh={startFresh} />}
          </main>

        </div>
      </div>
    </>
  );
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

function Screen3Questions({ questions, answers, onAnswerChange, onSkipToggle, onSubmit, onBack, isRewriting }: Screen3QuestionsProps) {
  const complete = answers.every(answer => answer.skipped || answer.answer.trim().length > 0);
  return <div className="screen-wrapper">
    <h1 className="title-main">Targeted Questions</h1>
    <p className="subtitle-main">Help us bridge the gaps by answering a few short questions about your experience.</p>
    <div className="questions-list">{questions.map((question, index) => {
      const answer = answers[index];
      if (!answer) return null;
      return <div className="question-card" key={`${question.requirement}-${index}`}>
        <div className="question-label"><span className={`question-badge ${question.type}`}>{question.type === "partial" ? "Partial" : "Missing"}</span><div><div className="text-sm text-muted-foreground">Requirement: {question.requirement}</div><label htmlFor={`answer-${index}`}>{question.question}</label></div></div>
        <div className="question-input-wrapper"><input id={`answer-${index}`} type="text" className="question-text-input" placeholder={answer.skipped ? "Skipped (AI will exclude this requirement)" : "Describe your experience, projects, or context..."} value={answer.answer} disabled={answer.skipped || isRewriting} onChange={event => onAnswerChange(index, event.target.value)} /><label className="skip-checkbox-label"><input type="checkbox" className="skip-checkbox" checked={answer.skipped} disabled={isRewriting} onChange={() => onSkipToggle(index)} /><span>I don't have this experience / Skip this requirement</span></label></div>
      </div>;
    })}</div>
    <div className="btn-group justify-between"><button className="btn btn-secondary" onClick={onBack} disabled={isRewriting}><ArrowLeft size={16} />Back to Gaps</button><button className="btn btn-primary" onClick={onSubmit} disabled={!complete || isRewriting}><Sparkles size={16} />{isRewriting ? "Rewriting CV..." : "Generate Rewritten CV"}</button></div>
  </div>;
}

interface Screen4RewriteProps {
  originalScore: number;
  newScore: number;
  rewrittenCv: string;
  onCvChange: (value: string) => void;
  onRegenerate: () => void;
  onNext: () => void;
  onStartFresh: () => void;
}

function Screen4Rewrite({ originalScore, newScore, rewrittenCv, onCvChange, onRegenerate, onNext, onStartFresh }: Screen4RewriteProps) {
  return <div className="screen-wrapper">
    <h1 className="title-main">Tailored CV &amp; Optimization</h1>
    <p className="subtitle-main">Your CV has been optimized. Review the rewritten sections below and make any necessary direct edits.</p>
    <div className="score-comparison-banner"><div><h3>Score Improvement</h3><p className="text-sm text-muted-foreground">Alignment before and after tailoring your CV.</p></div><div className="score-flow"><div className="score-before"><span className="comparison-label">Before</span><span className="score-number">{originalScore}</span></div><div className="score-arrow"><ArrowRight size={24} /></div><div className="score-after"><span className="comparison-label">After Optimization</span><span className="score-number">{newScore}</span></div></div></div>
    <div className="editor-grid"><div><div className="editor-header"><label className="editor-title" htmlFor="cv-editor">Rewritten Resume (Markdown format)</label></div><textarea id="cv-editor" className="textarea-input cv-editor" value={rewrittenCv} onChange={event => onCvChange(event.target.value)} /></div></div>
    <div className="btn-group justify-between flex-wrap"><div className="flex gap-4"><button className="btn btn-secondary" onClick={onRegenerate}><RefreshCw size={16} />Regenerate (Edit Answers)</button><button className="btn btn-danger" onClick={onStartFresh}><Trash2 size={16} />Start Fresh</button></div><button className="btn btn-primary" onClick={onNext}>Next: Choose Template<ArrowRight size={16} /></button></div>
  </div>;
}

interface Screen2GapsProps {
  analysis: AnalysisResult;
  onProceed: () => void;
  onBack: () => void;
}

const Screen2Gaps: React.FC<Screen2GapsProps> = ({
  analysis,
  onProceed,
  onBack,
}) => {
  const { score, covered, partial, missing } = analysis;

  // Determine color theme based on the score
  const getScoreColor = (val: number) => {
    if (val >= 75) return 'var(--color-success)'; // Green
    if (val >= 50) return 'var(--color-warning)'; // Amber
    return 'var(--color-danger)'; // Red
  };

  const getScoreBg = (val: number) => {
    if (val >= 75) return 'var(--color-success-bg)';
    if (val >= 50) return 'var(--color-warning-bg)';
    return 'var(--color-danger-bg)';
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


interface TemplateOption {
  id: string;
  name: string;
  desc: string;
  class: string;
}

const TEMPLATES: TemplateOption[] = [
  { id: 'classic', name: 'Classic Corporate', desc: 'Elegant serif headers, traditional layout for finance, law, & business.', class: 'tmpl-classic' },
  { id: 'modern', name: 'Modern Minimalist', desc: 'Clean sans-serif fonts, spacious structure, stylish primary headers.', class: 'tmpl-modern' },
  { id: 'tech', name: 'Sleek Tech', desc: 'Space Grotesk typography, cool slate accents for software engineering & startups.', class: 'tmpl-tech' },
  { id: 'executive', name: 'Executive Premium', desc: 'Lora serif text, styled left-bordered name block, sophisticated look.', class: 'tmpl-executive' },
  { id: 'creative', name: 'Creative Asymmetric', desc: 'Two-column design, left-hand quick info sidebar, right-hand main content.', class: 'tmpl-creative' },
  { id: 'elegant', name: 'Elegant Serif', desc: 'Merriweather typography on a soft warm background, centered header.', class: 'tmpl-elegant' },
  { id: 'compact', name: 'Compact Single Page', desc: 'Reduced spacing and font sizes to fit comprehensive details onto one page.', class: 'tmpl-compact' },
  { id: 'bold', name: 'Bold Accent', desc: 'Sleek left-edge accent stripe with vibrant highlights for high impact.', class: 'tmpl-bold' },
  { id: 'academic', name: 'Modern Academic', desc: 'Formal formatting with solid horizontal lines, optimal for researchers.', class: 'tmpl-academic' },
  { id: 'minimalist-compact', name: 'Minimalist Compact', desc: 'Very thin divider lines, direct left-aligned layout, clean sans-serif text.', class: 'tmpl-minimalist-compact' },
];

interface Screen5TemplatesProps {
  rewrittenCv: string;
  onBack: () => void;
  onStartFresh: () => void;
}

const Screen5Templates: React.FC<Screen5TemplatesProps> = ({
  rewrittenCv,
  onBack,
  onStartFresh,
}) => {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('classic');

  // Simple Markdown to HTML parser
  const renderMarkdown = (mdText: string) => {
    const lines = mdText.split('\n');
    const elements: React.ReactNode[] = [];
    
    let currentList: string[] = [];
    let listKey = 0;

    const flushList = () => {
      if (currentList.length > 0) {
        elements.push(
          <ul key={`list-${listKey++}`} style={{ marginBottom: '1rem', paddingLeft: '1.25rem' }}>
            {currentList.map((item, idx) => (
              <li key={idx} style={{ marginBottom: '0.25rem' }} dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(item) }} />
            ))}
          </ul>
        );
        currentList = [];
      }
    };

    const parseInlineMarkdown = (text: string) => {
      // Bold **text**
      let html = escapeCvText(text).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      // Italics *text*
      html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
      return html;
    };
    lines.forEach((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      
      // Handle list items
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        currentList.push(trimmed.substring(2));
        return;
      }
      
      // If it's not a list item, flush any existing list
      flushList();

      const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
      if (headingMatch) {
        const level = (headingMatch[1] ?? "").length;
        const text = (headingMatch[2] ?? "").replace(/^\*\*|\*\*$/g, ''); // strip outer bold symbols in headers
        
        if (level === 1) {
          elements.push(
            <div key={idx} className="header" style={{ marginBottom: '1.5rem' }}>
              <h1 className="cv-header-name" dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(text) }} />
            </div>
          );
        } else if (level === 2) {
          elements.push(
            <h2 key={idx} dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(text) }} />
          );
        } else {
          elements.push(
            <h3 key={idx} dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(text) }} />
          );
        }
      } else {
        // Check if it looks like a contact line e.g. email | phone | github
        const isContactLine = trimmed.includes('|') || trimmed.includes('@') || trimmed.includes('://') || trimmed.toLowerCase().includes('phone:') || trimmed.toLowerCase().includes('email:');
        if (isContactLine) {
          elements.push(
            <div key={idx} className="cv-header-contact" style={{ marginBottom: '1rem', fontStyle: 'italic' }} dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(trimmed) }} />
          );
        } else {
          elements.push(
            <p key={idx} style={{ marginBottom: '0.75rem' }} dangerouslySetInnerHTML={{ __html: parseInlineMarkdown(trimmed) }} />
          );
        }
      }
    });

    // Flush remaining list
    flushList();

    return elements;
  };

  const currentTemplate = TEMPLATES.find(t => t.id === selectedTemplate) ?? { id: "classic", name: "Classic Corporate", desc: "", class: "tmpl-classic" };

  // Client-side print function (prints ONLY the CV container)
  const handleDownloadPdf = () => { window.print(); };

  // Helper for asymmetrical template layout mapping
  const renderTemplateContent = () => {
    if (selectedTemplate === 'creative') {
      // Split the text to extract summary and skills into the sidebar, and experience into the right side.
      // We will render it nicely.
      return (
        <div className="tmpl-creative">
          <div className="aside">
            {/* Just parse and display in the left panel */}
            <div style={{ fontSize: '0.85rem' }}>
              {renderMarkdown(rewrittenCv).slice(0, 3)} 
            </div>
          </div>
          <div>
            {renderMarkdown(rewrittenCv).slice(3)}
          </div>
        </div>
      );
    }

    return (
      <div className={currentTemplate.class}>
        {renderMarkdown(rewrittenCv)}
      </div>
    );
  };

  return (
    <div className="screen-wrapper" style={{ maxWidth: '100%' }}>
      <h1 className="title-main">Design & Export</h1>
      <p className="subtitle-main">Select one of our 10 professional resume designs to preview and export your CV.</p>

      <div className="template-screen-layout">
        {/* Left Panel: Template List */}
        <div className="template-selector-panel">
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)', marginBottom: '0.5rem' }}>
            Choose Template
          </h3>
          {TEMPLATES.map((tmpl) => (
            <button
              key={tmpl.id}
              aria-pressed={selectedTemplate === tmpl.id} className={`template-item ${selectedTemplate === tmpl.id ? 'active' : ''}`}
              onClick={() => setSelectedTemplate(tmpl.id)}
            >
              <span className="template-name">{tmpl.name}</span>
              <span className="template-desc">{tmpl.desc}</span>
            </button>
          ))}
        </div>

        {/* Right Panel: Live Preview */}
        <div className="preview-container-box">
          <div className="preview-toolbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={18} style={{ color: 'var(--color-primary)' }} />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Live Preview ({currentTemplate.name})</span>
            </div>
            
            <button className="btn btn-primary" onClick={handleDownloadPdf} style={{ padding: '0.5rem 1.25rem', fontSize: '0.85rem' }}>
              <Download size={14} />
              Download PDF
            </button>
          </div>

          <div className="preview-viewport-wrapper">
            <div id="printable-cv-area" className="cv-render-doc">
              {renderTemplateContent()}
            </div>
          </div>
        </div>
      </div>

      <div className="btn-group" style={{ justifyContent: 'space-between', marginTop: '3rem' }}>
        <button className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={16} />
          Back & Edit Text
        </button>

        <button className="btn btn-danger" onClick={onStartFresh}>
          <RotateCcw size={16} />
          Start Fresh
        </button>
      </div>
    </div>
  );
};
