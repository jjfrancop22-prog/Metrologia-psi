import {parseMassTable} from './massWeights.js';
// OCR runs locally in the browser; only engine and language assets are fetched.
export async function readMassScan(file, progress=()=>{}) {
 if(!file) throw Error('Seleccione el certificado PDF.');
 const pdfjs=await import('pdfjs-dist/legacy/build/pdf.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc=(await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url')).default;
 const pdf=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;
 let worker;
 try {
  progress('Cargando motor OCR local (requiere Internet la primera vez)…');
  const url='https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  if(!globalThis.Tesseract){await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.onload=resolve;s.onerror=()=>reject(Error('No se pudo descargar el motor OCR. Compruebe Internet.'));document.head.append(s);});}
  worker=await globalThis.Tesseract.createWorker('eng',1,{workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1',logger:m=>{if(m.status==='recognizing text')progress(`OCR: ${Math.round(m.progress*100)} %`);}});
  const found=new Map();
  for(let n=1;n<=pdf.numPages;n++){
   progress(`Preparando página ${n}/${pdf.numPages}…`);
   const page=await pdf.getPage(n),base=page.getViewport({scale:1}),vp=page.getViewport({scale:Math.min(4,3200/base.width,4500/base.height)});
   const c=document.createElement('canvas');c.width=Math.ceil(vp.width);c.height=Math.ceil(vp.height);const ctx=c.getContext('2d',{willReadFrequently:true});await page.render({canvasContext:ctx,viewport:vp}).promise;
   // Remove long horizontal/vertical table rules without erasing ordinary glyphs.
   const im=ctx.getImageData(0,0,c.width,c.height),d=im.data,w=c.width,h=c.height,mask=new Uint8Array(w*h);
   for(let i=0;i<mask.length;i++)mask[i]=(d[4*i]*.299+d[4*i+1]*.587+d[4*i+2]*.114)<150?1:0;
   const erase=new Uint8Array(mask.length);
   for(let y=0;y<h;y++){let start=0;for(let x=0;x<=w;x++){if(x<w&&mask[y*w+x])continue;if(x-start>w*.09)erase.fill(1,y*w+start,y*w+x);start=x+1;}}
   for(let x=0;x<w;x++){let start=0;for(let y=0;y<=h;y++){if(y<h&&mask[y*w+x])continue;if(y-start>h*.07)for(let j=start;j<y;j++)erase[j*w+x]=1;start=y+1;}}
   for(let i=0;i<mask.length;i++){const v=mask[i]&&!erase[i]?0:255;d[4*i]=d[4*i+1]=d[4*i+2]=v;}ctx.putImageData(im,0,0);
   await worker.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});
   const {data}=await worker.recognize(c);
   for(const r of parseMassTable(data.text)){const old=found.get(r.nominal);if(old&&(old.mass!==r.mass||old.uncertainty!==r.uncertainty))throw Error('OCR detectó valores contradictorios; revise el certificado.');found.set(r.nominal,r);}
   c.width=c.height=1;page.cleanup();
  }
  return [...found.values()].sort((a,b)=>a.nominal-b.nominal);
 } finally {if(worker)await worker.terminate();await pdf.destroy();}
}
