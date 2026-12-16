import { Marked } from 'marked';
import katex from 'katex';

export { segmentarMarkdown, quitarVisuales } from '../../scripts/lib/directivas.mjs';
export type { Segmento } from '../../scripts/lib/directivas.mjs';

const CALLOUTS = { PERLA: 'Perla', NUNCA: 'Nunca', OJO: 'Ojo' } as const;
type TipoCallout = keyof typeof CALLOUTS;

// Instancia propia: no toca la configuración global de marked.
const parser = new Marked({ gfm: true, breaks: false });
parser.use({
  renderer: {
    blockquote({ tokens }) {
      const cuerpo = this.parser.parse(tokens);
      const m = cuerpo.match(/^<p>\[!(PERLA|NUNCA|OJO)\][ \t]*(?:\n|<\/p>\s*)?/);
      if (!m) return false;
      const tipo = m[1] as TipoCallout;
      const resto = cuerpo.slice(m[0].length);
      const abre = m[0].includes('</p>') ? '' : '<p>';
      return `<aside class="callout callout-${tipo.toLowerCase()}" role="note" aria-label="${CALLOUTS[tipo]}"><p class="callout-titulo">${CALLOUTS[tipo]}</p>${abre}${resto}</aside>\n`;
    },
  },
});

const ENVOLTURA_TABLA =
  '<div class="tabla-scroll" role="region" tabindex="0" aria-label="Tabla: deslizá para ver todas las columnas">';

export function renderMarkdownHtml(md: string): string {
  if (!md) return '';

  const mathTokens: string[] = [];
  const pushMath = (tex: string, displayMode: boolean): string => {
    const idx = mathTokens.length;
    try {
      mathTokens.push(katex.renderToString(tex.trim(), { displayMode, throwOnError: false, strict: false }));
    } catch {
      mathTokens.push(`<code>${tex}</code>`);
    }
    return `@@KATEX_TOKEN_${idx}@@`;
  };

  // Los bloques de código no pasan por KaTeX.
  const codeBlocks: string[] = [];
  let text = md.replace(/```[\s\S]*?```/g, (block) => {
    const idx = codeBlocks.length;
    codeBlocks.push(block);
    return `@@CODE_BLOCK_${idx}@@`;
  });
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex: string) => pushMath(tex, true));
  text = text.replace(/(?<!\\)\$([^\n$]+?)(?<!\\)\$/g, (_, tex: string) => pushMath(tex, false));
  text = text.replace(/@@CODE_BLOCK_(\d+)@@/g, (_, idx: string) => codeBlocks[Number(idx)] ?? '');

  // [MXX...](file:///...M05-...) -> #module-M05
  text = text.replace(/\[([^\]]+)\]\((?:file:\/\/\/[^)]*?([A-Z]\d{2})[^)]*\.md)\)/gi, '[$1](#module-$2)');

  let html = parser.parse(text) as string;
  html = html.replace(/@@KATEX_TOKEN_(\d+)@@/g, (_, idx: string) => mathTokens[Number(idx)] ?? '');
  html = html.replace(/<table>/g, `${ENVOLTURA_TABLA}<table>`).replace(/<\/table>/g, '</table></div>');
  return html;
}
