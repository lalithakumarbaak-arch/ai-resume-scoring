import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import path from 'path';

export interface ExtractionOutput {
  text: string;
  fileType: 'pdf' | 'docx' | 'txt';
}

/**
 * Extracts plain text from an uploaded PDF, DOCX, or TXT file buffer.
 */
export async function extractTextFromFile(
  buffer: Buffer,
  originalName: string,
  mimeType: string
): Promise<ExtractionOutput> {
  const ext = path.extname(originalName).toLowerCase();

  if (ext === '.pdf' || mimeType === 'application/pdf') {
    const data = await pdfParse(buffer);
    const cleaned = normalizeWhitespace(data.text || '');
    if (!cleaned) {
      throw new Error(
        'Could not extract readable text from this PDF. It may be a scanned image-only PDF.'
      );
    }
    return { text: cleaned, fileType: 'pdf' };
  }

  if (
    ext === '.docx' ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    const result = await mammoth.extractRawText({ buffer });
    const cleaned = normalizeWhitespace(result.value || '');
    if (!cleaned) {
      throw new Error('Could not extract readable text from this DOCX document.');
    }
    return { text: cleaned, fileType: 'docx' };
  }

  if (ext === '.txt' || mimeType === 'text/plain') {
    const cleaned = normalizeWhitespace(buffer.toString('utf-8'));
    if (!cleaned) {
      throw new Error('The uploaded TXT file is empty.');
    }
    return { text: cleaned, fileType: 'txt' };
  }

  throw new Error('Unsupported file format. Please upload a PDF, DOCX, or TXT file.');
}

function normalizeWhitespace(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
