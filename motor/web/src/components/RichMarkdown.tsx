import React, { useMemo } from 'react';
import { renderMarkdownHtml, segmentarMarkdown } from '../lib/markdown';
import { Visual } from '../visuales/Visual';

interface RichMarkdownProps {
  markdown: string;
  onNavigateModule?: (moduleId: string) => void;
  className?: string;
}

export const RichMarkdown: React.FC<RichMarkdownProps> = ({ markdown, onNavigateModule, className = '' }) => {
  const segmentos = useMemo(
    () => segmentarMarkdown(markdown ?? '').map((s) => (s.tipo === 'md' ? { ...s, html: renderMarkdownHtml(s.texto) } : s)),
    [markdown]
  );

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = (e.target as HTMLElement).closest('a');
    if (!target) return;
    const href = target.getAttribute('href') || '';
    const modMatch = href.match(/^#module-([A-Z]\d{2})$/i);
    if (modMatch && onNavigateModule) {
      e.preventDefault();
      onNavigateModule(modMatch[1].toUpperCase());
      return;
    }
    if (href.startsWith('http://') || href.startsWith('https://')) {
      target.setAttribute('target', '_blank');
      target.setAttribute('rel', 'noopener noreferrer');
    }
  };

  return (
    <div className={`icu-prose ${className}`.trim()} onClick={handleClick}>
      {segmentos.map((s, i) => {
        if (s.tipo === 'md') return <div key={`md-${i}`} dangerouslySetInnerHTML={{ __html: s.html }} />;
        if (s.tipo === 'visual') return <Visual key={`visual-${i}-${s.linea}-${s.spec.tipo}`} spec={s.spec} />;
        return (
          <div key={`error-${i}-${s.linea}`} className="visual-error" role="alert">
            {`Bloque visual con error (línea ${s.linea}): ${s.mensaje}`}
          </div>
        );
      })}
    </div>
  );
};
