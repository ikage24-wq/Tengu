// A stand-in studio tool for tests/studio-quiet.test.js: loads the studio's quiet guard, says it is ready, then keeps
// writing a line every 50 ms until whoever started it goes away. It opens no window. QUIET_LOG says where its log
// goes; QUIET_THROW=1 makes it throw an uncaught error instead.
const quiet = require('../../tools/studio/core/quiet.cjs')('quiet-test', { logFile: process.env.QUIET_LOG, graceMs: 300 });
const report = { replacedErrorBox: quiet.replacedErrorBox, electron: process.versions.electron ?? null };
if (process.versions.electron) {
  const { app, dialog } = require('electron');
  // (only called once it is known to be replaced, so a test can never put a box on the screen)
  if (quiet.replacedErrorBox) dialog.showErrorBox('Test', 'this must never be seen');
  app.on('window-all-closed', () => {});
}
console.log(JSON.stringify({ ready: true, ...report }));
if (process.env.QUIET_THROW) setTimeout(() => { throw new Error('a test error'); }, 100);
else setInterval(() => console.log('still here ' + Date.now()), 50);
