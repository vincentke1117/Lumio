import { PresentationDocumentSchema, type PresentationDocument } from '@lumio/shared';

export function parsePresentationDocument(input: unknown): PresentationDocument {
  return PresentationDocumentSchema.parse(input);
}

export function normalizePresentationDocument(input: unknown) {
  const document = parsePresentationDocument(input);

  return {
    document,
    title: document.meta.title,
    subject: document.meta.subject,
    grade: document.meta.grade,
    theme: document.meta.theme,
    version: document.version,
    data: document,
  };
}
