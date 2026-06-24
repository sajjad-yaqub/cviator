import React, { useState } from 'react';
import { Download, ArrowLeft, RotateCcw, FileText } from 'lucide-react';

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

export const Screen5Templates: React.FC<Screen5TemplatesProps> = ({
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
      let html = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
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
        const level = headingMatch[1].length;
        const text = headingMatch[2].replace(/^\*\*|\*\*$/g, ''); // strip outer bold symbols in headers
        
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

  const currentTemplate = TEMPLATES.find(t => t.id === selectedTemplate) || TEMPLATES[0];

  // Client-side print function (prints ONLY the CV container)
  const handleDownloadPdf = () => {
    const cvElement = document.getElementById('printable-cv-area');
    if (!cvElement) return;

    // Create a temporary hidden iframe
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0px';
    iframe.style.height = '0px';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) return;

    // Get styling for the selected template
    // We inject direct print styles to ensure high quality rendering
    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Optimized_CV</title>
          <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Space+Grotesk:wght@400;500;600;700&family=Lora:ital,wght@0,400;0,600;1,400&family=Merriweather:ital,wght@0,300;0,400;0,700;1,300&family=Fira+Code:wght@400;500&display=swap">
          <style>
            body {
              background: #white;
              color: #111827;
              margin: 0;
              padding: 0;
              font-size: 14px;
              line-height: 1.5;
            }
            .cv-render-doc {
              background: #fff;
              color: #1e293b;
              width: 100%;
            }
            .cv-render-doc h1 { color: #0f172a; margin-bottom: 0.25rem; }
            .cv-render-doc h2 { border-bottom: 1px solid #e2e8f0; padding-bottom: 0.35rem; margin-top: 1.5rem; margin-bottom: 0.75rem; font-size: 1.2rem; text-transform: uppercase; letter-spacing: 0.05em; color: #1e293b; }
            .cv-render-doc h3 { font-size: 1rem; color: #334155; margin-top: 0.75rem; margin-bottom: 0.25rem; }
            .cv-render-doc p { margin-bottom: 0.5rem; }
            .cv-render-doc ul { margin-left: 1.25rem; margin-bottom: 0.75rem; }
            .cv-render-doc li { margin-bottom: 0.25rem; }
            
            /* CV details template class formatting */
            .tmpl-classic { font-family: 'Playfair Display', 'Georgia', serif; padding: 2rem; }
            .tmpl-classic .header { text-align: center; margin-bottom: 2rem; }
            .tmpl-classic h2 { border-bottom: 2px solid #000; font-family: 'Playfair Display', serif; text-transform: uppercase; font-weight: 700; color: #000; }

            .tmpl-modern { font-family: 'Inter', sans-serif; padding: 2rem; }
            .tmpl-modern .header { margin-bottom: 2rem; }
            .tmpl-modern h2 { border-bottom: none; color: #4f46e5; text-transform: uppercase; letter-spacing: 0.1em; font-size: 1.05rem; }

            .tmpl-tech { font-family: 'Space Grotesk', sans-serif; padding: 2rem; }
            .tmpl-tech h2 { color: #0f766e; border-bottom: 1px solid #99f6e4; }

            .tmpl-executive { font-family: 'Lora', 'Georgia', serif; padding: 2rem; }
            .tmpl-executive .header { border-left: 4px solid #1e3a8a; padding-left: 1rem; margin-bottom: 2rem; }
            .tmpl-executive h2 { color: #1e3a8a; border-bottom: 1px solid #bfdbfe; font-family: 'Lora', serif; }

            .tmpl-creative { font-family: 'Outfit', sans-serif; display: grid; grid-template-columns: 200px 1fr; gap: 2rem; padding: 2rem; }
            .tmpl-creative .aside { border-right: 1px solid #e2e8f0; padding-right: 1rem; }
            .tmpl-creative h2 { font-size: 1.1rem; color: #7c3aed; border-bottom: none; text-transform: capitalize; }

            .tmpl-elegant { font-family: 'Merriweather', serif; background: #fafaf9; padding: 3rem 2rem; }
            .tmpl-elegant h2 { color: #7c2d12; border-bottom: 1px solid #ffedd5; }

            .tmpl-compact { font-family: 'Inter', sans-serif; font-size: 0.82rem; line-height: 1.35; padding: 1rem; }
            .tmpl-compact h2 { margin-top: 0.8rem; margin-bottom: 0.4rem; padding-bottom: 0.15rem; font-size: 0.95rem; }
            .tmpl-compact p, .tmpl-compact li { margin-bottom: 0.15rem; }

            .tmpl-bold { font-family: 'Outfit', sans-serif; border-left: 8px solid #db2777; padding: 2rem 2.5rem; }
            .tmpl-bold h2 { color: #db2777; border-bottom: 1px solid #fbcfe8; }

            .tmpl-academic { font-family: 'Lora', serif; padding: 2rem; }
            .tmpl-academic h2 { text-transform: uppercase; font-size: 1rem; color: #374151; font-weight: 600; border-bottom: 1.5px solid #374151; }

            .tmpl-minimalist-compact { font-family: 'Inter', sans-serif; padding: 2rem; }
            .tmpl-minimalist-compact h2 { border-bottom: none; padding-top: 1rem; font-size: 1rem; font-weight: 700; color: #111827; }
            .tmpl-minimalist-compact .header { text-align: left; border-bottom: 1px solid #111827; padding-bottom: 1rem; margin-bottom: 1.5rem; }

            .cv-header-name { font-size: 2.2rem; font-weight: 800; line-height: 1.1; color: #111827; letter-spacing: -0.02em; margin: 0; }
            .cv-header-contact { font-size: 0.85rem; color: #4b5563; margin-top: 0.5rem; line-height: 1.4; }

            @media print {
              @page {
                size: A4;
                margin: 15mm;
              }
              body {
                padding: 0;
              }
            }
          </style>
        </head>
        <body>
          <div class="cv-render-doc ${currentTemplate.class}">
            ${cvElement.innerHTML}
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() {
                window.parent.document.body.removeChild(window.frameElement);
              }, 500);
            };
          </script>
        </body>
      </html>
    `);
    doc.close();
  };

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
              className={`template-item ${selectedTemplate === tmpl.id ? 'active' : ''}`}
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
