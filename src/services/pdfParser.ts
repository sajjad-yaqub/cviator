import * as pdfjsLib from 'pdfjs-dist';

// Set worker source using unpkg CDN matching the installed version
const pdfjsVersion = '6.0.227';
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsVersion}/build/pdf.worker.min.mjs`;

/**
 * Extracts raw text content from a PDF file.
 * Runs completely in the browser.
 */
export async function extractTextFromPdf(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    
    // Initialize PDF.js loading task
    const loadingTask = pdfjsLib.getDocument({ 
      data: new Uint8Array(arrayBuffer),
      useSystemFonts: true 
    });
    
    const pdf = await loadingTask.promise;
    let extractedText = '';
    
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
        
      extractedText += pageText + '\n';
    }
    
    return extractedText.trim();
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error('Could not parse PDF. Please ensure it is a valid PDF document with readable text.');
  }
}
