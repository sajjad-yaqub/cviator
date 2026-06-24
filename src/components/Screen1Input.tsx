import React, { useState, useRef } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { extractTextFromPdf } from '../services/pdfParser';
import { Sparkles } from 'lucide-react';

interface Screen1InputProps {
  onAnalyze: (cvText: string, jdText: string) => void;
  isAnalyzing: boolean;
  hasApiKey: boolean;
  openSettings: () => void;
}

export const Screen1Input: React.FC<Screen1InputProps> = ({
  onAnalyze,
  isAnalyzing,
  hasApiKey,
  openSettings,
}) => {
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvText, setCvText] = useState<string>('');
  const [jdText, setJdText] = useState<string>('');
  const [isParsing, setIsParsing] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      await processFile(file);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      await processFile(file);
    }
  };

  const processFile = async (file: File) => {
    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file only.");
      return;
    }
    setError(null);
    setCvFile(file);
    setIsParsing(true);

    try {
      const extracted = await extractTextFromPdf(file);
      setCvText(extracted);
    } catch (err: any) {
      setError(err.message || "Failed to extract text from PDF.");
      setCvFile(null);
      setCvText('');
    } finally {
      setIsParsing(false);
    }
  };

  const handleRemoveFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCvFile(null);
    setCvText('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasApiKey) {
      setError("Please set your Groq API key in settings before analyzing.");
      openSettings();
      return;
    }
    if (!cvText) {
      setError("Please upload a CV PDF first.");
      return;
    }
    if (!jdText.trim()) {
      setError("Please paste the job description first.");
      return;
    }
    onAnalyze(cvText, jdText);
  };

  return (
    <div className="screen-wrapper">
      <h1 className="title-main">Tailor Your CV for Any Job</h1>
      <p className="subtitle-main">Upload your CV as a PDF, paste the job description, and let AI analyze the gaps in seconds.</p>

      {!hasApiKey && (
        <div className="api-key-warning-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={18} />
            <span>Groq API key is required to perform AI analysis.</span>
          </div>
          <button className="btn-key-link" onClick={openSettings}>Set Key</button>
        </div>
      )}

      {error && (
        <div className="api-key-warning-bar" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">
            Upload CV <span>(PDF only)</span>
          </label>
          
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            id="cv-upload-input"
          />

          <div
            className={`file-dropzone ${dragActive ? 'drag-active' : ''}`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            {isParsing ? (
              <div style={{ padding: '1rem' }}>
                <div className="spinner" style={{ margin: '0 auto 1rem auto', width: '32px', height: '32px' }}></div>
                <p style={{ fontWeight: 600 }}>Extracting CV text...</p>
              </div>
            ) : cvFile ? (
              <div style={{ padding: '0.5rem' }}>
                <CheckCircle size={40} className="dropzone-icon" style={{ color: 'var(--color-success)', margin: '0 auto 1rem auto' }} />
                <p style={{ fontWeight: 600, color: 'var(--text-main)' }}>CV successfully loaded</p>
                <div className="file-info" onClick={(e) => e.stopPropagation()}>
                  <FileText size={16} style={{ color: 'var(--color-primary)' }} />
                  <span style={{ fontSize: '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {cvFile.name}
                  </span>
                  <button className="btn-remove-file" onClick={handleRemoveFile}>
                    ×
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <Upload size={40} className="dropzone-icon" style={{ margin: '0 auto 1.25rem auto' }} />
                <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Drag and drop your PDF here, or click to browse</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Everything runs in your browser. Your data is secure and private.</p>
              </div>
            )}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">
            Job Description <span>(Paste job details, responsibilities, or requirements)</span>
          </label>
          <textarea
            className="textarea-input"
            placeholder="Paste the job requirements, responsibilities, or the entire job post here..."
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            required
            disabled={isAnalyzing}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isAnalyzing || isParsing || !cvText || !jdText.trim()}
          >
            {isAnalyzing ? (
              <>
                <div className="spinner" style={{ width: '16px', height: '16px', borderTopColor: '#fff', margin: 0 }}></div>
                Analyzing CV & JD...
              </>
            ) : (
              <>
                <Sparkles size={16} />
                Analyze CV & Find Gaps
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
