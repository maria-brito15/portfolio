// Desenha `Block[]` do terminal novo (009, TD-002, TD-003). Tudo é nó de texto do React: nunca
// `dangerouslySetInnerHTML`, nunca interpolação em atributo além do `href` que já vem da
// tabela de rotas ou do conteúdo validado. Linhas curtas, sem tabela real (leitor de tela).
// Renomeado para `TerminalOutput.tsx` na T3.1.
import { Link } from '../router';
import type { Block } from './blocks';

const TONE: Record<NonNullable<Extract<Block, { kind: 'line' }>['tone']>, string> = {
  dim: 't-dim',
  ok: 'terminal-ok',
  err: 't-err',
};

// Caminho do próprio site vai pelo roteador; e-mail e endereços externos, como `a` normal.
function Anchor({ href, children }: { href: string; children: string }) {
  return href.startsWith('/') ? <Link to={href}>{children}</Link> : <a href={href}>{children}</a>;
}

export default function TerminalOutput({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        if (block.kind === 'line') {
          return (
            <p key={i} className={`terminal-line${block.tone ? ` ${TONE[block.tone]}` : ''}`}>
              {block.text}
            </p>
          );
        }

        if (block.kind === 'rows') {
          return (
            <dl key={i} className="t-kv terminal-rows">
              {block.rows.map((row, j) => (
                <div key={j}>
                  <dt>{row.key}</dt>
                  <dd>{row.href ? <Anchor href={row.href}>{row.value}</Anchor> : row.value}</dd>
                </div>
              ))}
            </dl>
          );
        }

        return (
          <p key={i} className="terminal-line">
            <Anchor href={block.href}>{block.label}</Anchor>
          </p>
        );
      })}
    </>
  );
}
