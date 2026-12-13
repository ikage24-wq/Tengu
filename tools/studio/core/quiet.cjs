// Studio tools never put anything on the player's screen, not even an error box (the player's rule, 2026-12-13; an
// Electron error box once came up when the program that started the timed speed check went away). Every studio
// Electron tool loads this first:   require('./core/quiet.cjs')('<tool name>');
// - Electron's own error box does nothing (dialog.showErrorBox), and Electron shows none of its own either, because
//   an uncaught error always has a listener here.
// - Uncaught errors and rejected promises go into the tool's log in the outbox (<outbox>/studio/logs/<tool>.log).
//   The tool's own handlers still run; if the tool is still going a moment later, it is ended (exit code 2).
// - A closed output pipe (EPIPE on stdout or stderr: whoever started the tool has gone) stops the tool quietly: the
//   windows close and it exits with code 3, leaving nothing running.
// Works under plain Node too (no error box there), so it can be tested without Electron.
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const GONE = 3;
const FAILED = 2;

function outbox() {
  if (process.env.TENGU_OUT) return process.env.TENGU_OUT;
  const tv = path.resolve(ROOT, '..', 'tv');
  return fs.existsSync(tv) ? tv : path.join(ROOT, 'out');
}

let installed = null;

module.exports = function quiet(name = 'tool', opts = {}) {
  if (installed) return installed;
  const logFile = opts.logFile ?? path.join(outbox(), 'studio', 'logs', `${name}.log`);
  const electron = process.versions.electron ? require('electron') : null;
  const app = electron?.app ?? null;
  let leaving = false;

  const note = (text) => {
    try {
      fs.mkdirSync(path.dirname(logFile), { recursive: true });
      fs.appendFileSync(logFile, `${new Date().toISOString()} ${name}: ${String(text).replace(/\s+$/, '')}\n`);
    } catch {
      // (a log that can't be written never stops anything)
    }
  };

  const leave = (code, why) => {
    if (leaving) return;
    leaving = true;
    note(why);
    try {
      for (const w of electron?.BrowserWindow?.getAllWindows?.() ?? []) w.destroy();
    } catch {
      // (already closing)
    }
    if (app) app.exit(code);
    else process.exit(code);
  };

  const isPipeGone = (e) => e && (e.code === 'EPIPE' || e.code === 'ERR_STREAM_DESTROYED' || /EPIPE|broken pipe/i.test(String(e.message ?? e)));

  // No error box, ever.
  if (electron?.dialog) electron.dialog.showErrorBox = (title, content) => note(`(error box kept off the screen) ${title}: ${content}`);

  // The caller has gone: writes to stdout/stderr fail.
  for (const stream of [process.stdout, process.stderr]) {
    stream?.on?.('error', (e) => {
      if (isPipeGone(e)) leave(GONE, `the program that started this tool has gone (${e.code ?? e.message}): stopped`);
      else note(`output error: ${e.stack ?? e}`);
    });
  }
  // (and console.log never throws into the tool when the pipe is closed: it is checked here first)
  for (const k of ['log', 'info', 'warn', 'error']) {
    const orig = console[k].bind(console);
    console[k] = (...a) => {
      if (leaving) return;
      try {
        orig(...a);
      } catch (e) {
        if (isPipeGone(e)) leave(GONE, `the program that started this tool has gone (${e.code ?? e.message}): stopped`);
        else throw e;
      }
    };
  }

  for (const ev of ['uncaughtException', 'unhandledRejection']) {
    process.on(ev, (e) => {
      if (isPipeGone(e)) return leave(GONE, `the program that started this tool has gone (${e?.code ?? e?.message}): stopped`);
      note(`${ev}: ${e?.stack ?? e}`);
      // (the tool's own handler runs after this one; if the tool is still going a moment later, end it)
      setTimeout(() => leave(FAILED, `ended after ${ev}`), opts.graceMs ?? 3000);
    });
  }

  installed = { logFile, note, leave, replacedErrorBox: !!electron?.dialog };
  return installed;
};
