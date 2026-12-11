import { coverInitial, coverTone } from '../../catalog/cover';

// Capa 2:3 do projeto (spec 005, TD-008): a imagem do dado, se existir, ou um bloco tipográfico
// colorido com o selo (só quando o dado traz) e a inicial. Nunca carrega imagem de outro site.
export interface CoverImage {
  path: string;
  alt: string;
  width: number;
  height: number;
}

interface CoverProps {
  /** Nome do projeto (a inicial sai dele). */
  name: string;
  /** Índice do projeto na ordem declarada do conteúdo (define o tom). */
  index: number;
  /** Selo do dado (ex.: "Finalista · PUC Minas"); ausente = sem selo. */
  badge?: string;
  /** Imagem própria do dado, já no idioma da página. */
  image?: CoverImage;
  /** No cartão a capa é decorativa (o nome está no link); no detalhe a imagem fala por si. */
  decorative?: boolean;
  /** Linha de créditos na base do cartaz (o período do dado, já formatado); ausente = sem linha. */
  credit?: string;
}

// Só caminho local (`/...`): `//host`, `https:` e qualquer esquema caem no bloco tipográfico.
export const isLocalImage = (path: string) =>
  path.startsWith('/') && !path.startsWith('//') && !/^[a-z][a-z0-9+.-]*:/i.test(path);

export default function Cover({
  name,
  index,
  badge,
  image,
  decorative = true,
  credit,
}: CoverProps) {
  const hidden = decorative ? { 'aria-hidden': true as const } : {};

  if (image && isLocalImage(image.path)) {
    return (
      <div className="cover cover--image" {...hidden}>
        <img
          src={image.path}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="lazy"
          decoding="async"
        />
      </div>
    );
  }

  return (
    <div className="cover cover--block" data-tone={coverTone(index)} {...hidden}>
      <span className="cover__badge">{badge}</span>
      {/* Pôster tipográfico (013; 016 D-004): forma geométrica do tom, a inicial como marca-d'água,
          o nome como título do cartaz e, se houver, a linha de créditos com o período. */}
      <span className="cover__art" />
      <span className="cover__initial">{coverInitial(name)}</span>
      <span className="cover__foot">
        <span className="cover__title">{name}</span>
        {credit && <span className="cover__credit">{credit}</span>}
      </span>
    </div>
  );
}
