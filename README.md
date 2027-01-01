# Portfólio · Da spec ao sistema

**Português** · [English](README.en.md)

Portfólio da Duda Brito, montado como um musical: a abertura, os atos, o elenco de projetos e o bis. Feito inteiramente por IA a partir de especificações escritas por uma pessoa.

![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?logo=threedotjs&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-0AE448?logo=gsap&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?logo=playwright&logoColor=white)

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Como executar](#como-executar)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Decisões de implementação](#decisões-de-implementação)
- [Publicação](#publicação)
- [Licença](#licença)

## Funcionalidades

- Abertura em partículas, com referências a dois musicais e botão para pular
- Português e inglês, com endereços próprios em cada idioma
- Estudos de caso com decisões, diagramas e limites de cada projeto
- Índice de projetos com filtros que ficam no endereço
- Índice lateral com os atos e o que está na tela
- Edição de bolso para celular em pé (`src/sections/acts/pocket.css`): barra de atos embaixo e cenas e listas em cartas que se deslizam para o lado
- Grafo de habilidades ligado aos projetos, com versão em lista
- Estante com o que já foi lido, o que está sendo lido e o que vem depois
- Contato com validação, por EmailJS ou pelo programa de e-mail
- Números do GitHub em Bastidores, atualizados por `npm run stats`
- Acompanhamento diário dos repositórios (`npm run sync` e `npm run stats`, todo dia às 20h por um timer do systemd em `scripts/systemd/`; os números novos são publicados sozinhos por `scripts/publish-data.mjs`), com rascunhos de texto que só entram com aprovação

## Tecnologias

| Camada     | Escolha                                                 |
| ---------- | ------------------------------------------------------- |
| Interface  | React 19 e React Router 7                               |
| Linguagem  | TypeScript                                              |
| Build      | Vite 8, com as páginas geradas em HTML por um navegador |
| Estilos    | Tailwind CSS 4 e CSS                                    |
| Movimento  | GSAP, ScrollTrigger e Lenis                             |
| 3D         | three.js com React Three Fiber e shaders próprios       |
| Dados      | Arquivos tipados em `src/content`                       |
| Testes     | Vitest, Playwright e axe                                |
| Hospedagem | Netlify                                                 |

## Como executar

É preciso ter Node.js 24 (a versão está em `.nvmrc`).

```bash
npm install
npx playwright install chromium   # usado no build e nos testes
npm run dev                       # http://localhost:5173
```

### Variáveis de ambiente

| Variável                                                                         | Descrição                                                                                                                                                                         |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SITE_URL`                                                                       | Endereço público. Sem ela, vale a `URL` do Netlify. Necessária para imagens de compartilhamento, hreflang, dados estruturados e sitemap. Com `CI` definido, o build falha sem ela |
| `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` | Envio do formulário, opcional                                                                                                                                                     |

Sem as chaves do EmailJS, o formulário abre o programa de e-mail com a mensagem pronta.

### Scripts

| Comando                   | O que faz                                                                  |
| ------------------------- | -------------------------------------------------------------------------- |
| `npm run verify`          | Tipos, lint, formatação, testes, build e limite de JavaScript              |
| `npm run e2e`             | Testes no navegador, acessibilidade e comparação visual em quatro larguras |
| `npm run sync`            | Lê os repositórios e atualiza números, datas e links fora do ar            |
| `npm run stats`           | Atualiza os números do GitHub mostrados em Bastidores (Ato III)            |
| `npm run draft`           | O Claude escreve rascunhos para os projetos que mudaram                    |
| `npm run approve`         | Mostra cada rascunho, antes e depois, para aceitar ou descartar            |
| `node scripts/resume.mjs` | Gera o currículo em PDF, em português e inglês                             |

## Estrutura do projeto

```
src/
├── app/          # rotas e layout
├── canvas/       # palco em WebGL e partículas
├── components/   # navegação, transições e peças de interface
├── content/      # todos os textos, em pt e en
├── motion/       # curvas, durações e ganchos de animação
├── pages/        # início, projetos, estudo de caso, sobre e 404
└── sections/     # abertura, atos e partes dos estudos de caso
scripts/          # páginas em HTML, imagens, acompanhamento e medições
e2e/              # testes no navegador
```

## Decisões de implementação

- **Um só canvas.** O palco nunca é desmontado: as páginas mudam, e a luz acompanha.
- **Três modos.** `full`, `lite` (até 4 núcleos) e `static` (menos movimento, economia de dados ou sem WebGL). No `static`, o three.js nem é baixado.
- **Conteúdo sem JavaScript.** Cada página é salva em HTML depois do build, nos dois idiomas.
- **Nada inventado.** Todo número tem uma fonte, e o que falta vira `TODO(duda)`.
- **Limite de peso.** O build falha se o JavaScript inicial passar de 145 KB.

## Publicação

O site fica em <https://dudabrito.netlify.app>. O Netlify publica sozinho cada push na `main`, com o comando, a pasta e os cabeçalhos do `netlify.toml`.

- **No Netlify:** defina `SITE_URL` e, para o formulário enviar de verdade, as três `VITE_EMAILJS_*`. No painel do EmailJS, deixe o serviço aceitar só o domínio do site.
- **Antes do push:** o GitHub Actions (`.github/workflows/ci.yml`) roda `npm run verify` e os testes no navegador. O Netlify também roda o `verify` e não publica se ele falhar. Os testes no navegador ficam só no GitHub: se eles falharem, o site sai mesmo assim, então corrija logo.
- **Para voltar atrás:** no Netlify, em _Deploys_, escolha o anterior e clique em _Publish deploy_. Depois reverta o commit, para o próximo build não trazer o problema de volta.
- **Endereços antigos:** `public/_redirects` leva os endereços do site anterior para as páginas novas.

## Licença

Todos os direitos reservados. O código está público para consulta, não para reutilização. As fontes seguem as próprias licenças, em `public/fonts`.

---

Desenvolvido por [Duda P. Brito](https://dudabrito.netlify.app/)

Se este projeto te ajudou, [me paga um café no Ko-fi](https://ko-fi.com/dudapbrt) ☕
