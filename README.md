# Portfólio — Duda Brito

Portfólio de engenharia de software de Maria Eduarda "Duda" Brito, estudante de Engenharia de Software na PUC Minas. Os projetos são apresentados como num site de cinema: pôster, nota por critérios públicos, ficha técnica e estudos de caso como resenhas. Bilíngue (PT/EN), com tema claro e escuro.

**Site:** <https://mariabdev.netlify.app>

![React](https://img.shields.io/badge/React-19-20232a?logo=react) ![Vite](https://img.shields.io/badge/Vite-6-20232a?logo=vite) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-20232a?logo=typescript) ![Vitest](https://img.shields.io/badge/testes-Vitest%20%2B%20Playwright-20232a?logo=vitest)

## Páginas

| Página | Conteúdo |
| --- | --- |
| Início | Perfil, projetos em destaque, números e atividade recente |
| Projetos | Catálogo em pôsteres com filtros por stack, ano e tipo; página de cada projeto com nota, ficha técnica e versões |
| Estudos de caso | Análise aprofundada de projetos selecionados |
| Currículo | Experiências, projetos em destaque, competências e formação, com versão para impressão em PDF |
| Acadêmico | Disciplinas e notas por semestre, com média calculada |
| Contato | Canais diretos e formulário |
| Pessoal | Filmes e livros, curados à mão |
| Terminal | Navegação por comandos, em `/terminal` |

## Princípios

- **Conteúdo é dado.** Projetos, experiências e notas vivem em arquivos tipados em `src/content/`, validados por schema no build e nos testes. Nenhum componente guarda texto de conteúdo.
- **Funciona sem JavaScript.** Cada rota é pré-renderizada em HTML estático.
- **Acessibilidade é requisito.** WCAG 2.1 AA, navegação completa por teclado, contraste verificado por teste.
- **Orçamento de desempenho.** Até 100 KB de JavaScript (gzip) no primeiro acesso, verificado a cada build.
- **Nada inventado.** Datas, notas e números aparecem só quando confirmados; o que falta fica marcado como ausente.

## Stack

React 19 · Vite 6 · TypeScript (modo estrito) · CSS puro com tokens · zod (validação de conteúdo, só no build) · Vitest + Testing Library · Playwright · EmailJS · Netlify

## Como rodar

Requer Node.js 22 (veja `.nvmrc`) e npm.

```bash
git clone https://github.com/maria-brito15/portfolio-react-vite.git
cd portfolio-react-vite
npm install
cp .env.example .env
npm run dev               # http://localhost:5173
```

| Comando | O que faz |
| --- | --- |
| `npm run build` | Checa os tipos e gera o site em `dist/` |
| `npm run preview` | Serve o build localmente |
| `npm test` | Testes de unidade e de componente (Vitest) |
| `npm run e2e` | Testes ponta a ponta e de acessibilidade (Playwright) |
| `npm run verify` | Formatação, lint, tipos, testes e build, em sequência |
| `npm run prova` | Orçamento de bundle, Lighthouse e INP sobre um build de prova |

### Variáveis de ambiente

Só o formulário de contato usa variáveis: `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` e `VITE_EMAILJS_PUBLIC_KEY`. Os três IDs são públicos por natureza do SDK. Sem eles o site funciona normalmente, e o formulário avisa que o envio não está ativo e mostra o e-mail para contato direto.

Nunca coloque segredo numa variável `VITE_*`: ela vai para o JavaScript público.

## Estrutura

```
src/
  content/     conteúdo tipado (projetos, currículo, notas, filmes, livros) e schemas
  pages/       páginas, carregadas sob demanda
  components/  componentes de interface
  catalog/     ordenação, filtros e cálculo de nota do catálogo
  i18n/        textos de interface em PT e EN
  styles/      CSS por área, com tokens em tokens.css
  terminal/    interpretador de comandos
scripts/       pré-renderização, SEO, verificação e medições
e2e/           testes Playwright
.ai/           steering e especificações (SDD)
```

## Processo

O projeto segue Spec-Driven Development: cada funcionalidade tem requisitos, design, tarefas e evidência de verificação em `.ai/sdd/specs/`. As regras do projeto estão em [`AGENTS.md`](AGENTS.md) e em `.ai/steering/`.

## Autoria

Maria Eduarda "Duda" P. Brito · [GitHub](https://github.com/maria-brito15) · [LinkedIn](https://linkedin.com/in/maria-eduarda-brito-a18064358)

Trabalho iniciado na disciplina de Desenvolvimento e Integração de Aplicações Web da PUC Minas, com orientação do [Prof. Dr. João Paulo Aramuni](https://github.com/joaopauloaramuni).

## Licença

Ainda não há licença definida. Até lá, todos os direitos são reservados.
