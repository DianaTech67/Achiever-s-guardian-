import fs from 'node:fs';
let p='dist/index.html',s=fs.readFileSync(p,'utf8');
s=s.replaceAll('S4 Study Companion','Archiever’s Guardian').replace('s4<span>✦</span>','ag<span>✦</span>').replace('Study<br><b>Companion</b>','Archiever’s<br><b>Guardian</b>').replace('s4 <b>Study Companion</b>','ag <b>Archiever’s Guardian</b>');fs.writeFileSync(p,s);
p='dist/manifest.webmanifest';s=fs.readFileSync(p,'utf8').replaceAll('S4 Study Companion','Archiever’s Guardian').replaceAll('S4 Companion','AG Notebook');fs.writeFileSync(p,s);
p='dist/icon.svg';s=fs.readFileSync(p,'utf8').replace('>s4<','>ag<').replace('#f4cb56','#f4b9d8');fs.writeFileSync(p,s);
p='dist/style.css';s=fs.readFileSync(p,'utf8');const replacements={'#a16b0a':'#914d85','#fff7df':'#f9edf5','#f3e9bd':'#ead3e3','#aa7809':'#985e88','#fffdf6':'#fffcff','#edaf28':'#c887ae','#e9b53b':'#dca5cc','#d6eee2':'#eedcf2','#eaf5ef':'#f0ebf8','#d3e7dc':'#ddd2ee','#eddfac':'#ecd3e3','#c2a34a':'#bc80a8','#fff8e5':'#faf0f7','#fff1df':'#fbecf3','#825322':'#834b6a','#fff2ce':'#f7e8f1','#416f63':'#6f5185','#eaf6ef':'#f1eaf7','#d5eadd':'#e3d6ed','#eeb0ac':'#dfaccd','#d9e4ed':'#e5dbef','#edf5f0':'#f0ebf8','#385d4b':'#604e7c'};for(const [a,b] of Object.entries(replacements))s=s.replaceAll(a,b);fs.writeFileSync(p,s);
console.log('Brand applied: Archiever’s Guardian, soft pink and purple.');
