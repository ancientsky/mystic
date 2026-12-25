// The i18n keys the campaign decision events need, with their text. Generated from the campaign beats; the UI/i18n
// owner merges this into the locale files (keys are stable: hist.<campaign>.<beat>.title|body|<choiceId>).
import { HISTORY_CAMPAIGNS } from './campaigns.js';
import { buildHistoryText } from './events.js';

/** @type {Record<string, {zh: string, en: string, ja: string}>} */
export const HISTORY_TEXT = buildHistoryText(HISTORY_CAMPAIGNS);
