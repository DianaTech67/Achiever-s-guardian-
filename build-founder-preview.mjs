import {labScripts,labImages} from './lab-files.mjs';
// Private review artifact only; it is outside dist and is never deployed or listed in the public app.
import fs from 'node:fs';import vm from 'node:vm';
let html=fs.readFileSync('../Archievers-Guardian.html','utf8');
const images=Object.fromEntries(labImages.map(file=>[file,'data:image/webp;base64,'+fs.readFileSync('dist/'+file).toString('base64')]));
const files=[...labScripts,'voice.js'];
const scripts=files.map(file=>{let code=fs.readFileSync('dist/'+file,'utf8');new vm.Script(code,{filename:file});return '<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script>';}).join('\n');
const override=`if(location.protocol==='file:'){
  Object.assign(PORTABLE_ASSETS,${JSON.stringify(images)});
  inlineVoiceAccess=async()=>Infinity;
  const reviewedMount=mountInlineVoice;
  mountInlineVoice=function(){
    reviewedMount();
    for(const summary of document.querySelectorAll('.inline-voice summary:not([data-preview])')){
      summary.dataset.preview='true';
      summary.append(' · Private founder preview');
    }
  };
}
lab=()=>'<p>Opening private laboratory…</p>';
const reviewedPremiumEntry=enterPremium;enterPremium=async function(feature){if(location.protocol!=='file:')return reviewedPremiumEntry(feature);document.querySelector('#main').innerHTML='<section class="panel"><b>Private founder preview · Lab unlocked for local testing only</b></section>'+(feature==='lab'?virtualLab():voicePage());applyStudentTheme(currentLook);if(feature==='lab'){mountVirtualLab();mountInlineVoice();mountFocus();}else mountVoice();};`;
new vm.Script(override);html=html.replace('<body>', '<body><div class="notice" style="text-align:center">Private founder review · <a href="#lab">Open all practicals</a></div>');const marker=/<script>\s*'use strict';\s*const \$/;if(!marker.test(html))throw Error('App script insertion point missing.');html=html.replace(marker,match=>scripts+'\n<script>'+override+'</script>\n'+match);html=html.replace('<title>Achievers Guardian — Uganda S1–S4 Revision App</title>','<title>Founder Lab Review — Achievers Guardian</title>');fs.writeFileSync('../Achievers-Guardian-Founder-Review.html',html);console.log('Created private founder review:',fs.statSync('../Achievers-Guardian-Founder-Review.html').size,'bytes. Not included in deployed assets.');
