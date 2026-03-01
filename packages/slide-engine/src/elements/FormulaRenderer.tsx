import type { FormulaElement } from '@lumio/shared';

// KaTeX integration will be added later; render the raw LaTeX for now
export function FormulaRenderer({ element }: { element: FormulaElement }) {
  return (
    <div
      style={{
        fontFamily: 'serif',
        fontSize: element.displayMode ? 24 : 16,
        textAlign: 'center',
      }}
    >
      {element.latex}
    </div>
  );
}
