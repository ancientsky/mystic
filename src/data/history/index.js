// Historical content pack: playable case files and campaign definitions.
import broadStreet from './casefiles/broad-street-1854.js';
import plague from './casefiles/tw-plague-1896.js';
import typhoid from './casefiles/typhoid-carrier-1907.js';
import flu1918 from './casefiles/influenza-parade-1918.js';
import cholera62 from './casefiles/tw-cholera-1962.js';
import malaria from './casefiles/tw-malaria-1965.js';
import marburg from './casefiles/marburg-1967.js';
import legionnaires from './casefiles/legionnaires-1976.js';
import yambuku from './casefiles/yambuku-1976.js';
import smallpox from './casefiles/smallpox-somalia-1977.js';
import polio from './casefiles/tw-polio-1982.js';
import hepb from './casefiles/tw-hepb-1984.js';
import fourCorners from './casefiles/four-corners-1993.js';
import ev71 from './casefiles/tw-ev71-1998.js';
import sars from './casefiles/sars-metropole-2003.js';
import heping from './casefiles/tw-sars-heping-2003.js';
import h1n1 from './casefiles/tw-h1n1-2009.js';
import rabies from './casefiles/tw-rabies-2013.js';
import h7n9 from './casefiles/tw-h7n9-2013.js';
import ebola from './casefiles/ebola-westafrica-2014.js';
import dengueKh from './casefiles/tw-dengue-kaohsiung-2014.js';
import mers from './casefiles/mers-korea-2015.js';
import dengue from './casefiles/tw-dengue-tainan-2015.js';
import measles from './casefiles/tw-measles-airline-2018.js';
import diamond from './casefiles/diamond-princess-2020.js';
import fleet from './casefiles/tw-fleet-2020.js';
import hospital21 from './casefiles/tw-hospital-2021.js';
import wave21 from './casefiles/tw-wave-2021.js';
import foodborne from './casefiles/tw-foodborne-2024.js';
import andesVoyage from './casefiles/andes-voyage-2026.js';
import andesTraveller from './casefiles/tw-andes-traveller-2026.js';
import sprouts from './casefiles/sprouts-germany-2011.js';
import raspberries from './casefiles/raspberries-northamerica-1996.js';
import peanut from './casefiles/peanut-usa-2008.js';
import tryptophan from './casefiles/tryptophan-usa-1989.js';
import nipah from './casefiles/nipah-bangladesh-2004.js';
import milwaukee from './casefiles/milwaukee-water-1993.js';
import westNile from './casefiles/west-nile-newyork-1999.js';
import minamata from './casefiles/minamata-japan-1956.js';
import kuru from './casefiles/kuru-fore-1957.js';
import evali from './casefiles/evali-usa-2019.js';
import genomeReading from './casefiles/tw-genome-reading-2026.js';

/** Case files in chronological order. */
export const HISTORY_CASEFILES = [
  broadStreet, plague, typhoid, flu1918, minamata, kuru, cholera62, malaria, marburg, legionnaires, yambuku, smallpox, polio, hepb,
  tryptophan, milwaukee, fourCorners, raspberries, ev71, westNile, sars, heping, nipah, peanut, h1n1, sprouts, h7n9, rabies, ebola, dengueKh, mers, dengue, measles, evali, diamond, fleet,
  hospital21, wave21, foodborne, andesVoyage, andesTraveller, genomeReading,
];
export { HISTORY_CAMPAIGNS } from './campaigns.js';
export { HISTORY_TEXT } from './text.js';
export { buildCampaignEvents, buildHistoryText, effectsOf, unmappedHints } from './events.js';
export { FACTCHECK, FACTCHECK_UNVERIFIED, factcheckSummary } from './factcheck.js';
export { validateCaseFile, validateCaseFiles, validateCampaign } from './validate.js';
