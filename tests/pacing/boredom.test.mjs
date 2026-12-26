// The global game: see ./budget.mjs. The other modes are in boredom-national, boredom-stories and boredom-history.
import { budget, contrast } from './budget.mjs';
budget('global', { minutes: 15 }); contrast('global', { minutes: 8, seeds: 2 });
