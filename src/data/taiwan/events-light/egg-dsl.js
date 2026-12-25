// Shared constructors for the egg files. The contract is described at the top of eggs.js.
import { L } from '../dsl.js';

export const egg = (id, kind, clock, trigger, where, limit, payload, note, text = {}) => ({
  id: `tw.egg.${id}`, kind, clock, trigger, where: where.split(' '), limit, payload: { voiced: false, ...payload }, note,
  text: Object.fromEntries(Object.entries(text).map(([k, v]) => [k, L(v)])),
});
export const V = (v, op, x) => ({ v, op, x });
