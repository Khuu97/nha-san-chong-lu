// Đóng gói src/mai-cong thành mai-cong.html (một file, chạy không cần mạng, trừ nha-mai-cong.glb nằm cạnh)
import {build} from 'esbuild'; import fs from 'fs';
const r = await build({entryPoints:['src/mai-cong/main.js'],bundle:true,minify:true,write:false,format:'iife'});
const html = fs.readFileSync('src/mai-cong/index.html','utf8').replace('/*BUNDLE*/', () => r.outputFiles[0].text);
fs.writeFileSync('mai-cong.html', html); console.log('OK mai-cong.html', html.length);
