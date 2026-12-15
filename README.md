# Portfólio de Duda Brito

**Português** · [English](README.en.md)

Portfólio de engenharia de software de Maria Eduarda "Duda" Brito, estudante da PUC Minas. Os projetos aparecem como num site de cinema: pôster, nota por critérios públicos, ficha técnica e estudos de caso como resenhas.

![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![tests Playwright](https://img.shields.io/badge/tests-Playwright-2EAD33?logo=playwright&logoColor=white)

**Demo:** https://mariabdev.netlify.app

## Funcionalidades

- Conteúdo em português e inglês, com tema claro e escuro
- Catálogo de projetos com filtros por tecnologia, ano e tipo
- Estudos de caso de projetos selecionados
- Currículo com versão para impressão em PDF
- Disciplinas e notas por semestre, com média calculada
- Formulário de contato
- Página pessoal com filmes e livros
- Navegação por comandos, em `/terminal`

## Tecnologias

| Camada | Escolha |
|---|---|
| Interface | React 19 |
| Linguagem | TypeScript, em modo estrito |
| Build | Vite 6, com páginas pré-renderizadas |
| Estilos | CSS puro com tokens |
| Conteúdo | zod, para validar os dados no build |
| Testes | Vitest, Testing Library e Playwright |
| Contato | EmailJS |
| Hospedagem | Netlify |

## Como executar

É preciso ter Node.js 22 (veja `.nvmrc`).

```bash
git clone https://github.com/maria-brito15/portfolio-react-vite.git
cd portfolio-react-vite
npm install
cp .env.example .env
npm run dev               # http://localhost:5173
```

| Comando | O que faz |
|---|---|
| `npm run build` | Verifica os tipos e gera o site em `dist/` |
| `npm run preview` | Serve o build localmente |
| `npm run verify` | Formatação, lint, tipos, testes e build, em sequência |
| `npm run prova` | Mede o tamanho do JavaScript, o Lighthouse e o INP |

### Variáveis de ambiente

Só o formulário de contato usa variáveis: `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` e `VITE_EMAILJS_PUBLIC_KEY`. Sem elas, o site funciona normalmente, e o formulário mostra o e-mail para contato direto.

Os três valores são públicos, como o EmailJS prevê. Nunca coloque um segredo em uma variável `VITE_*`, pois ela vai para o JavaScript do site.

## Estrutura do projeto

```
src/
├── content/      # projetos, currículo, notas, filmes e livros, com validação
├── pages/        # páginas, carregadas sob demanda
├── components/   # componentes de interface
├── catalog/      # ordenação, filtros e cálculo das notas
├── i18n/         # textos da interface em PT e EN
├── styles/       # CSS por área
└── terminal/     # interpretador de comandos
scripts/          # pré-renderização, SEO e medições
e2e/              # testes Playwright
.ai/              # regras e especificações do projeto
```

## Decisões de implementação

- **Conteúdo é dado.** Projetos, experiências e notas ficam em `src/content/`, e nenhum componente guarda texto de conteúdo.
- **Funciona sem JavaScript.** Cada rota é gerada em HTML estático.
- **Acessibilidade é requisito.** WCAG 2.1 AA, navegação por teclado e contraste verificado por teste.
- **Limite de tamanho.** Até 100 KB de JavaScript (gzip) no primeiro acesso, verificado a cada build.
- **Nada inventado.** Datas, notas e números só aparecem quando confirmados.

O projeto segue Spec-Driven Development: cada funcionalidade tem requisitos, design, tarefas e verificação em `.ai/sdd/specs/`. As regras estão em [`AGENTS.md`](AGENTS.md).

## Testes

```bash
npm test        # unidade e componentes (Vitest)
npm run e2e     # ponta a ponta e acessibilidade (Playwright)
```

## Licença

Nenhuma licença foi definida ainda. Todos os direitos são reservados.

---

Desenvolvido por [Maria Brito](https://mariabdev.netlify.app/)
