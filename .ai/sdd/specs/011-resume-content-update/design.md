# 011 Resume content update — Design
**Versão:** 1.0 · **Data:** 2026-12-10

## TD-001 Destaques do projeto (FR-003)
Campo opcional novo em `ContentProject`: `highlights?: Localized[]` (cada item é `RichText`, aceita `**rótulo:**`). O detalhe (`ProjectDetail`, 005) mostra a lista logo depois da descrição em "Sobre", como `<ul>`. Sem destaque, nada muda. Os rótulos "Validação", "Foco técnico" e "Evolução do projeto" do currículo entram como destaques com rótulo em negrito.

## TD-002 Tópicos da experiência (FR-004)
Campo opcional novo em `ContentExperience`: `points?: Localized[]`. O currículo (`Resume.tsx`, 007) mostra a lista depois da descrição.

## TD-003 Onde cada informação do currículo mora
| Currículo | Campo |
| --- | --- |
| "2026 \| WebTechFlow \| Private repository \| Active development" | `start`; `badge` = "WebTechFlow"; sem `repo`; `projectCatalog.status` = "Active development" / "Em desenvolvimento ativo" |
| "GitHub Repository" | `repo` |
| "Technical focus/stack" | `stack` (só as tecnologias com nome próprio) e um destaque "**Foco técnico:**" com a frase inteira |
| "Project evolution" (EcoShop) | `versions` (V1 e V2 já existem; V3 nova) |
| Semestre ("2026/1") | `start` = ano e `dateLabel` = "2026/1" |

## TD-004 Tradução (FR-008)
O inglês é o texto da Duda, sem edição. O português é tradução fiel, no tom formal do currículo. A lista "Para revisão da Duda" no `evidence.md` traz cada campo traduzido.
