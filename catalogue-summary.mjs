// Publish only totals. The catalogue and simulation code stay protected.
import fs from 'node:fs';
import vm from 'node:vm';
export function refreshTotals(){
  const source=fs.readFileSync('dist/practical-catalog.js','utf8');
  const modes=vm.runInNewContext(source+'\nPRACTICALS.map(p=>p.mode)');
  const totals={total:modes.length,interactive:modes.filter(m=>m!=='guided').length};
  const file='dist/lab-totals.js';
  const data='// Generated from practical-catalog.js by catalogue-summary.mjs\nconst labTotals = '+JSON.stringify(totals)+';\n';
  if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==data)fs.writeFileSync(file,data);
}
refreshTotals();
