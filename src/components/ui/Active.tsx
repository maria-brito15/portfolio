import { work } from '../../content/home';
import { t } from '../../lib/i18n';

/** Badge for the projects being worked on right now. */
export const Active = () => <span className="active">{t(work.active)}</span>;
