// Writing the studio's data files: values as JavaScript (a data file is a module the game imports), objects in a
// list one to a line, so the files read well and change line by line.

// A value as JavaScript: numbers to 2 places, keys bare where they can be, `_` keys (the studio's own) left out.
export function lit(v) {
  if (v === undefined) return 'undefined';
  if (typeof v === 'number') return Number.isFinite(v) ? String(Math.round(v * 100) / 100) : v > 0 ? 'Infinity' : v < 0 ? '-Infinity' : 'NaN';
  if (v === null || typeof v === 'string' || typeof v === 'boolean') return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(lit).join(', ')}]`;
  const parts = Object.entries(v)
    .filter(([k, x]) => x !== undefined && !k.startsWith('_'))
    .map(([k, x]) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${lit(x)}`);
  return parts.length ? `{ ${parts.join(', ')} }` : '{}';
}

// An object's fields one to a line (a list of objects: one object to a line), indented by `pad`.
export function block(obj, pad = '  ') {
  const lines = Object.entries(obj)
    .filter(([k, v]) => v !== undefined && !k.startsWith('_'))
    .map(([k, v]) => {
      const key = /^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k);
      if (Array.isArray(v) && v.some((o) => o && typeof o === 'object' && !Array.isArray(o))) return `${pad}${key}: [\n${v.map((o) => `${pad}  ${lit(o)},`).join('\n')}\n${pad}],`;
      return `${pad}${key}: ${lit(v)},`;
    });
  return `{\n${lines.join('\n')}\n${pad.slice(2)}}`;
}
