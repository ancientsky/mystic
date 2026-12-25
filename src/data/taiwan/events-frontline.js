// "Cut to the field": first-person vignettes of Taiwan CDC Regional Control Centre staff (fictional persons).
import { FRONTLINE_A } from './events/frontline-a.js';
import { FRONTLINE_B } from './events/frontline-b.js';

const R = (zh, en, ja) => ({ zh, en, ja });
export const POV_ROLES = {
  investigator: R('疫調人員', 'Field investigator', '疫学調査員'),
  epi_physician: R('防疫醫師', 'Medical officer (epidemiologist)', '防疫医師'),
  quarantine_officer: R('機場／港口檢疫官', 'Airport and seaport quarantine officer', '空港・港湾検疫官'),
  centre_director: R('區管制中心主任', 'Regional Centre director', '区管制センター長'),
};
export const FRONTLINE_EVENTS = [...FRONTLINE_A, ...FRONTLINE_B];
