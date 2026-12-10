// Texto de conteúdo com `**negrito**` (003, TD-001) como `<strong>`; nunca HTML no dado. Usado pelo
// detalhe do projeto (005) e pelo currículo (007, pontos dos projetos em destaque, spec 011).
import { Fragment } from 'react';
import { parseRich } from '../content/rich';

export default function RichText({ text }: { text: string }) {
  return (
    <>
      {parseRich(text).map((segment, index) =>
        segment.strong ? (
          <strong key={index}>{segment.text}</strong>
        ) : (
          <Fragment key={index}>{segment.text}</Fragment>
        ),
      )}
    </>
  );
}
