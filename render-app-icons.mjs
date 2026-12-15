import fs from 'node:fs';import {Resvg} from '@resvg/resvg-js';
const svg=fs.readFileSync('dist/icon.svg','utf8');for(const size of [192,512])fs.writeFileSync(`dist/assets/app-icon-${size}.png`,new Resvg(svg,{fitTo:{mode:'width',value:size}}).render().asPng());console.log('Exported existing AG logo to 192px and 512px app icons.');
