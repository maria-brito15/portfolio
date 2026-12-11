import { mount } from './mount';
// Ordem explícita da cascata (spec 016, design §6): tokens → base → layout → componentes → casca →
// páginas globais → ajustes responsivos. As folhas de rota (catálogo, home, caso, impressão,
// terminal) vêm depois, importadas pela página.
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/ui.css';
import './styles/services.css';
import './styles/sections.css';
import './styles/responsive.css';
import './styles/shell.css';
import './styles/personal.css';
import './styles/resume.css';
import './styles/contact.css';
import { announceInConsole } from './utils/consoleMessage';

announceInConsole();

// `hydrateRoot` quando o HTML pré-renderizado já está no `#root`; `createRoot` no `vite dev`.
mount(document.getElementById('root') as HTMLElement);
