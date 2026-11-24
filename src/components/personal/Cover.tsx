import type { ShelfPhoto, ShelfTone } from '../../content/schema/shelf';
import { toneFor } from '../../data/personal/shelf';
import { useLanguage } from '../../i18n/LanguageContext';

// Capa da prateleira (008, TD-004). Padrão: bloco tipográfico 2:3 com o tom do item (ou o derivado
// do `slug`), `aria-hidden` porque o título já está no texto da linha. Exceção: foto local com
// `alt`, `width` e `height`; de terceiros, a atribuição registrada aparece como legenda. Sem
// `srcSet` de terceiros, sem `onError`, sem URL externa (o schema já recusa `https://` na foto).
export default function Cover({
  slug,
  titulo,
  ano,
  tom,
  foto,
}: {
  slug: string;
  titulo: string;
  ano?: number;
  tom?: ShelfTone;
  foto?: ShelfPhoto;
}) {
  const { lang } = useLanguage();

  if (foto) {
    const { imagem, autoria } = foto;

    return (
      <figure className="pe-shelfcover">
        <div className="pe-shelfcover-frame">
          <img
            src={imagem.path}
            alt={imagem.alt[lang]}
            width={imagem.width}
            height={imagem.height}
            loading="lazy"
            decoding="async"
          />
        </div>
        {autoria.tipo === 'terceiros' && <figcaption>{autoria.atribuicao}</figcaption>}
      </figure>
    );
  }

  return (
    <div
      className="pe-shelfcover pe-shelfcover-frame pe-shelfcover--block"
      data-tone={toneFor(slug, tom)}
      aria-hidden="true"
    >
      <span className="pe-shelfcover-title">{titulo}</span>
      {ano !== undefined && <span className="pe-shelfcover-year">{ano}</span>}
    </div>
  );
}
