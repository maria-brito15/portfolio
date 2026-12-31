// The résumé, one page in each language: node scripts/resume.mjs
// Plain single column and real text, so that people and hiring software can both read it.
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const SITE = 'https://dudabrito.netlify.app';
const GITHUB = 'https://github.com/maria-brito15';
const link = (href, label) => `<a href="${href}">${label}</a>`;

const pages = {
  pt: {
    file: 'curriculo-maria-eduarda-brito',
    title: 'Currículo · Maria Eduarda Brito',
    role: 'Estágio em software, produto ou projetos',
    place: 'Belo Horizonte, MG · remoto, híbrido ou presencial em BH',
    portfolio: 'Portfólio',
    sections: [
      [
        'Resumo',
        `<p>Estudante de Engenharia de Software com experiência em liderar time de projeto acadêmico, organizar trabalho com Scrum e desenvolver aplicações full-stack. Interesse em gestão de projetos e em IA aplicada ao meio ambiente e ao bem-estar das pessoas. Uso IA para programar a partir de especificações que escrevo, e respondo pelas decisões e pela conferência do resultado.</p>`,
      ],
      [
        'Experiência',
        [
          [
            'WebTech Network, projeto de extensão da PUC Minas',
            'jul. 2026 – atual',
            [
              'Scrum Master, em dupla, de um dos projetos da rede: acompanho prazos, alinho a equipe e removo obstáculos.',
              'Desenvolvo uma metodologia de Spec-Driven Development (SDD) para uma equipe usar.',
              'Trabalho na Juno, que transforma requisitos aprovados em protótipos clicáveis (Node.js, React).',
              'Ministrei o workshop “Spec-Driven Development e Programação Agêntica”.',
            ],
          ],
          [
            'Monitoria de Desenvolvimento de Interfaces Web, PUC Minas',
            '2º sem. 2026',
            ['Acompanho estudantes nas atividades práticas da disciplina.'],
          ],
        ],
      ],
      [
        'Projetos',
        [
          [
            `Reciclaki: liderança técnica e gestão do projeto · ${link('https://plf-es-2026-2-ti2-7587100-reciclaki.vercel.app', 'ver no ar')}`,
            '2026',
            [
              'Organizei e liderei um time de 7 estudantes e programei junto em uma plataforma de coleta seletiva para BH.',
              'Mapa de pontos de coleta, recompensas, denúncias, painel público e 4 perfis de acesso.',
              'Next.js, TypeScript, MongoDB, Playwright. No ar com dados de demonstração.',
            ],
          ],
          [
            `ReColhe: excedentes de comida para quem precisa · ${link(`${GITHUB}/recolhe`, 'código')}`,
            '2026',
            [
              'Convida até 3 instituições próximas por vez e estima o impacto ambiental e social de cada doação.',
              'Se a IA ou o serviço de rotas falha, um cálculo próprio assume. Next.js, TypeScript, PostgreSQL, Prisma, Gemini.',
            ],
          ],
          [
            `EcoShop: catálogo sustentável com scanner de materiais · ${link(`${GITHUB}/ecoshop-nextjs`, 'código')}`,
            '2025 – atual',
            [
              'Identifica materiais por foto com IA. A primeira versão foi finalista entre os melhores trabalhos da PUC Minas.',
              'Reescrevi o projeto em Next.js, TypeScript, PostgreSQL e Redis, com as decisões de arquitetura documentadas.',
            ],
          ],
          [
            `Rabisco: aplicativo de desenho para computador · ${link('https://rabiscostudio.netlify.app', 'baixar')}`,
            '2026',
            [
              'Criei e lancei, para Windows, macOS e Linux, um editor gratuito que junta pintura, vetor e texto. Rust, Flutter.',
            ],
          ],
          [
            `Sites para 3 negócios de Belo Horizonte · ${link(`${SITE}/projetos/sites`, 'ver')}`,
            '2026',
            [
              'Design, desenvolvimento e publicação com Astro, TypeScript e testes de acessibilidade.',
            ],
          ],
        ],
      ],
      [
        'Formação',
        [
          ['Engenharia de Software, PUC Minas', '2º sem. 2026 – 2029 (previsão)', []],
          ['Ciência da Computação, PUC Minas (3 semestres)', '2025 – 1º sem. 2026', []],
        ],
      ],
      [
        'Competências',
        `<p><b>Gestão:</b> Scrum, levantamento de requisitos, especificações, documentação, condução de workshops</p>
         <p><b>Tecnologia:</b> TypeScript, Node.js, React, Next.js, Java, SQL, PostgreSQL, Docker, Git, testes automatizados</p>
         <p><b>Idiomas:</b> português nativo, inglês fluente, francês básico</p>`,
      ],
      [
        'Destaques',
        `<ul><li>Duas vezes finalista entre os melhores trabalhos da PUC Minas, com EcoShop e Planoriza (2025–2026).</li>
         <li>Ciberconsciente: palestra de segurança digital para 15 mulheres atendidas pelo Instituto Por Elas (2026).</li>
         <li>Participante da Maratona SBC de Programação, ICPC Brasil (2025).</li></ul>`,
      ],
    ],
  },
  en: {
    file: 'resume-maria-eduarda-brito',
    title: 'Résumé · Maria Eduarda Brito',
    role: 'Internship in software, product or projects',
    place: 'Belo Horizonte, Brazil · remote, or hybrid and on-site in Belo Horizonte',
    portfolio: 'Portfolio',
    sections: [
      [
        'Summary',
        `<p>Software Engineering student with experience leading a university project team, organising work with Scrum and building full-stack applications. Interested in project management and in AI applied to the environment and to people’s well-being. I use AI to code from specifications I write, and I answer for the decisions and for checking the result.</p>`,
      ],
      [
        'Experience',
        [
          [
            'WebTech Network, PUC Minas extension project',
            'Jul 2026 – present',
            [
              'Scrum Master, shared with a colleague, on one of the network’s projects: I track deadlines, align the team and clear obstacles.',
              'Developing a Spec-Driven Development (SDD) methodology for a team to use.',
              'Working on Juno, which turns approved requirements into clickable prototypes (Node.js, TypeScript, React, PostgreSQL).',
              'Taught the workshop “Spec-Driven Development & Agentic Programming”.',
            ],
          ],
          [
            'Teaching assistant, Web Interface Development, PUC Minas',
            '2nd half of 2026',
            ['Supporting students through the practical work of the course.'],
          ],
        ],
      ],
      [
        'Projects',
        [
          [
            `Reciclaki: tech lead and project manager · ${link('https://plf-es-2026-2-ti2-7587100-reciclaki.vercel.app', 'live')}`,
            '2026',
            [
              'Organised and led a team of 7 students, and coded along, on a recycling platform for Belo Horizonte.',
              'Map of drop-off points, rewards, citizen reports and a public dashboard, with 4 access roles and automated tests.',
              'Next.js, TypeScript, MongoDB, Playwright. Live with demo data.',
            ],
          ],
          [
            `ReColhe: surplus food for those who need it · ${link(`${GITHUB}/recolhe`, 'code')}`,
            '2026',
            [
              'Invites up to 3 nearby institutions at a time and estimates the environmental and social impact of each donation.',
              'If the AI or the routing service fails, a built-in calculation takes over. Next.js, TypeScript, PostgreSQL, Prisma, Gemini.',
            ],
          ],
          [
            `EcoShop: sustainable catalog with a material scanner · ${link(`${GITHUB}/ecoshop-nextjs`, 'code')}`,
            '2025 – present',
            [
              'Identifies materials from a photo with AI. The first version was a finalist among PUC Minas’ best projects.',
              'Rewrote it in Next.js, TypeScript, PostgreSQL and Redis, with the architecture decisions documented.',
            ],
          ],
          [
            `Rabisco: desktop drawing app · ${link('https://rabiscostudio.netlify.app/en/', 'download')}`,
            '2026',
            [
              'Created and released, for Windows, macOS and Linux, a free editor joining painting, vectors and text. Rust, Flutter.',
            ],
          ],
          [
            `Websites for 3 businesses in Belo Horizonte · ${link(`${SITE}/en/projects/sites`, 'see')}`,
            '2026',
            ['Design, development and publishing with Astro, TypeScript and accessibility tests.'],
          ],
        ],
      ],
      [
        'Education',
        [
          ['BSc Software Engineering, PUC Minas', 'Aug 2026 – 2029 (expected)', []],
          ['Computer Science, PUC Minas (3 semesters)', '2025 – mid-2026', []],
        ],
      ],
      [
        'Skills',
        `<p><b>Management:</b> Scrum, requirements gathering, specifications, documentation, running workshops</p>
         <p><b>Technology:</b> TypeScript, Node.js, React, Next.js, Java, SQL, PostgreSQL, Docker, Git, automated testing</p>
         <p><b>Languages:</b> native Portuguese, fluent English, basic French</p>`,
      ],
      [
        'Highlights',
        `<ul><li>Two-time finalist among PUC Minas’ best projects, with EcoShop and Planoriza (2025–2026).</li>
         <li>Ciberconsciente: co-organised and gave a digital safety talk for 15 women served by Instituto Por Elas (2026).</li>
         <li>Competed in the SBC Programming Marathon, ICPC Brazil (2025).</li></ul>`,
      ],
    ],
  },
};

const font = readFileSync('public/fonts/geist.woff2').toString('base64');
const css = `
  @font-face{font-family:Geist;font-weight:100 900;src:url(data:font/woff2;base64,${font})}
  @page{size:A4;margin:13mm 16mm}
  *{margin:0;padding:0;box-sizing:border-box}
  body{font:9.6pt/1.42 Geist,sans-serif;color:#1c1c20}
  h1{font-size:21pt;line-height:1.1;letter-spacing:-.02em}
  .role{font-size:11.5pt;font-weight:600;color:#0b6b45;margin:2pt 0 3pt}
  h2{font-size:10.5pt;color:#0b6b45;border-bottom:.8pt solid #b9d8ca;margin:8.5pt 0 4pt;padding-bottom:1.5pt}
  h3{font-size:9.8pt;font-weight:650;display:flex;justify-content:space-between;gap:12pt}
  h3 span+span{font-weight:400;color:#55555e;white-space:nowrap}
  article{margin-bottom:4pt}
  ul{padding-left:11pt}
  a{color:#0b6b45}
  h3 a{font-weight:400}`;
const entry = ([name, when, points]) =>
  `<article><h3><span>${name}</span> <span>${when}</span></h3>${points.length ? `<ul>${points.map((p) => `<li>${p}</li>`).join('')}</ul>` : ''}</article>`;

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [lang, { file, title, role, place, portfolio, sections }] of Object.entries(pages)) {
  await page.setContent(`<!doctype html><html lang="${lang}"><title>${title}</title><style>${css}</style>
    <h1>Maria Eduarda Brito</h1><p class="role">${role}</p>
    <p>${place}</p>
    <p>${link('mailto:pbrito.duda@gmail.com', 'pbrito.duda@gmail.com')} · ${link('https://www.linkedin.com/in/maria-eduarda-p-brito-a18064358/', 'LinkedIn')} · ${link(GITHUB, 'github.com/maria-brito15')} · ${portfolio}: ${link(SITE, 'dudabrito.netlify.app')}</p>
    ${sections.map(([name, body]) => `<section><h2>${name}</h2>${typeof body === 'string' ? body : body.map(entry).join('')}</section>`).join('')}</html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: `public/${file}.pdf`, preferCSSPageSize: true, tagged: true });
}
await browser.close();
