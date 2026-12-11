# 015 Letterboxd look — Requirements
**Versão:** 1.0 · **Data:** 2026-12-10 · **Origem:** Duda no chat (2026-12-10): "make it more letterboxd as possible". No cartão de decisão, ela escolheu **"Letterboxd-like palette"**: fundo ardósia azulado com acentos verde, laranja e azul, com a regra do `product.md` atualizada para permitir a paleta (sem logo e sem nome).

## Decisão de steering (princípio 10)
`product.md` passa a permitir a **paleta** e as convenções de layout do Letterboxd. Continuam proibidos o **nome, o logo (os três círculos), os ícones e as imagens** dele, e qualquer coisa que faça o site parecer ser do Letterboxd.

## Requisitos funcionais
- **FR-001 (Must)** THE SYSTEM SHALL usar no tema escuro (o padrão):
  - fundo `#14181c`, superfície `#1f262d` e texto `#e8eef4`;
  - secundário `#9ab0c3`, acento verde `#00e054`, acento laranja `#ff8000` e azul `#40bcf4`;
  - contraste conferido pela matriz de `contrast.test.ts`.
- **FR-002 (Must)** THE SYSTEM SHALL mostrar o cabeçalho como barra fina escura, com o nome do site à esquerda e o menu em caixa alta, letras espaçadas, cinza que fica branco no foco e no mouse.
- **FR-003 (Must)** THE SYSTEM SHALL mostrar os pôsteres com cantos pouco arredondados e contorno interno sutil; no mouse e no foco, contorno verde. As estrelas cheias ficam verdes.
- **FR-004 (Must)** THE SYSTEM SHALL mostrar os números da home como faixa de estatísticas de perfil: número grande, rótulo pequeno em caixa alta abaixo e divisórias verticais.
- **FR-005 (Should)** THE SYSTEM SHALL mostrar os títulos de seção como rótulo cinza em caixa alta com linha abaixo e o link "mais" à direita.
- **FR-006 (Should)** THE SYSTEM SHALL mostrar o botão primário em verde com texto escuro, e o secundário em contorno cinza.
- **FR-007 (Must)** Nada de conteúdo muda; o tema claro continua disponível.

## Não funcionais
Regras da 002, 012, 013 e 014 continuam: tokens, contraste AA, foco visível, sem degradê, sem rolagem horizontal, movimento reduzido, orçamento de 100 KB.
