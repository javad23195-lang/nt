// Run numbered regression scripts sequentially, with an explicit optional fixture.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const dir = __dirname;
const numbered = fs.readdirSync(dir).filter(n => /^test\d+\.(js|mjs)$/.test(n))
  .sort((a,b) => Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
const files = ['merge.test.js', ...numbered];
let passed=0, failed=0, skipped=0;
for (const file of files) {
  if (file === 'test2.js' && !process.env.NT_READINGS) {
    console.log('SKIP '+file+' (NT_READINGS fixture required)'); skipped++; continue;
  }
  console.log('\nRUN '+file);
  const result = spawnSync(process.execPath, [path.join(dir,file)], {
    cwd:path.dirname(dir), stdio:'inherit', timeout:300000
  });
  if (result.status === 0 && !result.error) { passed++; console.log('PASS '+file); }
  else { failed++; console.error('FAIL '+file, result.error?.message || result.signal || result.status); }
}
console.log(JSON.stringify({passed,failed,skipped,total:files.length}));
process.exitCode = failed ? 1 : 0;
