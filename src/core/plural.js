// English count words in a sentence: "{n} {n|day|days}", "{n|is|are}". One form for exactly one, the other for everything
// else (0, 2, 1.5, "1.2K"). The value may be a number or a figure already formatted for display ("1", "1,234").
// Chinese and Japanese texts simply do not use the form, so nothing changes there.
const SLOT = /\{(\w+)(?:\|([^|{}]*)\|([^|{}]*))?\}/g;
const isOne = (v) => (typeof v === 'number' ? v === 1 : /^\s*1(?:\.0+)?\s*$/.test(String(v)));
/** Fill the slots of `s`. `show(v)` turns a value into text; slots without a value stay as they are. */
export const fillSlots = (s, params, show = String) => String(s).replace(SLOT, (m, name, one, many) => {
  if (!Object.prototype.hasOwnProperty.call(params, name)) return m;
  const v = params[name];
  return many === undefined ? show(v) : isOne(v) ? one : many;
});
