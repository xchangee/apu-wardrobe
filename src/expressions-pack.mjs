import fs from 'node:fs';
import path from 'node:path';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Smiley} from '@phosphor-icons/react/dist/ssr/Smiley';
const icon=renderToStaticMarkup(createElement(Smiley,{size:'1em',weight:'duotone','aria-hidden':'true','data-glyph':'Smiley'}));

// Thumbnails come from the same WebGL surface as the full-size toy.
export function withExpressions(html){
  const dir=path.join(import.meta.dirname,'expression-art');
  const portraits=fs.readdirSync(dir).filter(x=>x.endsWith('.webp')).sort();
  if(portraits.length!==12)throw Error('Expected the default face and eleven expressions');
  const images=portraits.map(file=>{
    const bytes=fs.readFileSync(path.join(dir,file));
    return '<img alt="" draggable="false" data-face="'+path.parse(file).name+'" src="data:image/webp;base64,'+bytes.toString('base64')+'">';
  });
  return html.replace('<template id="closet-art">', slot =>
    '<template id="expression-art">'+images.join('')+'</template>\n'+slot+icon);
}
