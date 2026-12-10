import { useEffect, useState, useSyncExternalStore } from 'react';
import { languageOffer } from '../../boot/boot';
import { pathInLang } from '../../data/routes';
import { LANG_OFFER_KEY, storeLangChoice, useLanguage } from '../../i18n/LanguageContext';
import { Link, useRouter } from '../../router';

const ROOT_FLAG = 'data-lang-offer';

// A oferta vale para este endereço? Lê o armazenamento sob try/catch; bloqueado = `storageOk: false`
// e a faixa volta em toda visita em que o navegador prefere o inglês (FR-026).
function offerFor(path: string): boolean {
  let storageOk = true;
  let storedLang: string | null = null;
  let dismissed = false;

  try {
    storedLang = localStorage.getItem('portfolio-lang');
    dismissed = localStorage.getItem(LANG_OFFER_KEY) === 'dismissed';
  } catch {
    storageOk = false;
  }

  return languageOffer({
    path,
    storedLang,
    dismissed,
    navigatorLangs: navigator.languages?.length ? [...navigator.languages] : [navigator.language],
    storageOk,
  });
}

// Outra aba que grave a escolha ou a dispensa atualiza a faixa.
function subscribe(onChange: () => void) {
  window.addEventListener('storage', onChange);

  return () => window.removeEventListener('storage', onChange);
}

// Faixa que oferece o inglês na primeira visita (FR-025, FR-026, FR-034, FR-035, TD-012). Só no
// cliente: no servidor e na hidratação o valor é "não mostrar" (sem divergência de HTML) e a faixa
// entra depois. Nunca redireciona, não rouba o foco e fica `position: fixed` no topo; o espaço dela
// já foi reservado no primeiro desenho pelo CSS (`html[data-lang-offer]`, marcado pelo boot).
export default function LanguageOffer() {
  const { path } = useRouter();
  const { t, lang } = useLanguage();
  const offer = useSyncExternalStore(
    subscribe,
    () => offerFor(path),
    () => false,
  );
  // Dispensada nesta visita (vale mesmo com o armazenamento bloqueado).
  const [closed, setClosed] = useState(false);
  const shown = offer && !closed;

  // O espaço reservado só existe enquanto a faixa pode aparecer. Só se libera depois da hidratação:
  // no 1º passe (igual ao HTML do servidor) `offer` é falso mesmo quando a faixa vai aparecer, e
  // remover a marca ali faria o conteúdo saltar (CLS).
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!ready) return;
    // A faixa só aparece com a marca (CSS); outra aba pode fazê-la voltar a valer.
    if (shown) document.documentElement.setAttribute(ROOT_FLAG, '');
    else document.documentElement.removeAttribute(ROOT_FLAG);
  }, [ready, shown]);

  // Spec 002, emenda aprovada pela Duda em 2026-12-10 (achado na 005, T5.3): a faixa vem no HTML
  // gerado das páginas em português, escondida por CSS a menos que o boot marque
  // `html[data-lang-offer]`. Assim ela aparece no primeiro desenho, sem esperar o JavaScript (antes
  // ela entrava só depois da hidratação e virava o LCP das páginas curtas: ~4 s em celular lento).
  // No servidor e na hidratação a marcação é a mesma (sem `hidden`); depois, `hidden` quando não vale.
  // Em inglês a faixa nunca vale (o endereço manda): nada é renderizado.
  if (lang !== 'pt') return null;
  if (ready && !shown) return <div className="lang-offer" hidden />;

  function dismiss() {
    try {
      localStorage.setItem(LANG_OFFER_KEY, 'dismissed');
    } catch {
      // sem armazenamento a faixa volta na próxima visita (FR-026); nesta, `closed` a esconde
    }
    setClosed(true);
    // O botão sai do DOM: sem isto o foco cai no `body`. Vai para o conteúdo, como o skip link.
    document.getElementById('conteudo')?.focus();
  }

  return (
    <div className="lang-offer" role="region" aria-label={t.langOffer.label}>
      <p>
        {t.langOffer.text}{' '}
        <Link
          to={pathInLang(path, 'en')}
          hrefLang="en"
          lang="en"
          onClick={() => storeLangChoice('en')}
        >
          {t.langOffer.link}
        </Link>
      </p>
      <button type="button" onClick={dismiss}>
        {t.langOffer.dismiss}
      </button>
    </div>
  );
}
