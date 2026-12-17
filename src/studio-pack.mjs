import fs from 'node:fs';
import path from 'node:path';

// Store each master only once. The small proof lets a phone switch sets
// instantly without decoding twelve print-sized backdrops into memory.
export async function packStudio(sharp){
  const dir=path.join(import.meta.dirname,'studio-art');
  const images=[];
  for(const set of ['cream','window','forest','shelf','travel','moon']){
    for(const variant of ['','-tall']){
      const id=set+variant;
      const bytes=fs.readFileSync(path.join(dir,id+'.webp'));
      const thumb=await sharp(bytes).resize({width:336}).webp({quality:85}).toBuffer();
      const uri=b=>'data:image/webp;base64,'+b.toString('base64');
      images.push('<img alt="" data-plate="'+id+'" data-full="'+uri(bytes)+'" src="'+uri(thumb)+'">');
    }
  }
  return '<template id="studio-art">'+images.join('')+'</template>';
}
