const fs=require('fs'),assert=require('assert/strict');
const shell=fs.readFileSync('index.html','utf8'),loader=fs.readFileSync('route-loader.js','utf8'),motion=fs.readFileSync('motion.js','utf8'),guide=fs.readFileSync('support-guide.js','utf8');
const href=shell.match(/href="(motion\.js\?v=\d+)"/)?.[1];assert(href);
assert(loader.includes("document.querySelector('link[rel=\"preload\"][as=\"script\"][href^=\"motion.js?v=\"]')?.getAttribute('href')||'"+href+"'"));
assert(shell.includes('route-loader.js?v=92'));assert(!loader.includes('motion.js?v=38'));
for(const file of [loader,motion,guide]){assert(!file.includes('905396110188'));assert(file.includes('https://wa.me/905424204906'))}
console.log('PASS runtime motion URL agrees with preloaded version; three WhatsApp sources use Bekir number; old number absent.');
