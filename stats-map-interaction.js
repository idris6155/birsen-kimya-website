/* A compact raster deformation of the existing statistics-map background.
 * Original pixels (dots and connecting lines) move together; there are no extra nodes or lines.
 * The original CSS background remains the exact idle state. */
(() => {
 'use strict';
 const selector='.screen:is([data-corp-page="home"],[data-corp-page="about"]) .bk-stats[data-corp-bg="world-map"]';
 const hover=matchMedia('(hover: hover) and (pointer: fine)'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const radius=88, strength=.43, idleMs=230;
 const images=new Map(), bitmaps=new Map();
 let active=null, canvas=null, ctx=null, base=null, pixels=null, frame=0, idleTimer=0, pending=null, dirty=null;
 let w=0,h=0,sx=1,sy=1,x=0,y=0,tx=0,ty=0,alpha=0,want=0;
 const editing=()=>document.body?.matches('.bk-tools,.bk-pick,.bk-admin-mode');
 const permitted=()=>hover.matches&&!reduced.matches&&!document.hidden&&!editing();
 function reset(){
  if(frame)cancelAnimationFrame(frame);
  if(idleTimer)clearTimeout(idleTimer);
  frame=idleTimer=0;pending=null;
  if(canvas)canvas.remove();
  active=canvas=ctx=base=pixels=dirty=null;w=h=alpha=want=0;
 }
 function sourceOf(section){
  const bg=getComputedStyle(section).backgroundImage;
  if(!bg.includes('corporate-world-map.webp'))return '';
  return bg.match(/^url\((?:"([^"]*)"|'([^']*)'|([^)]*))\)$/)?.slice(1).find(Boolean)||'';
 }
 function imageFor(src){
  let record=images.get(src);
  if(record)return record;
  const img=new Image();record={img,ready:false,failed:false};images.set(src,record);
  img.onload=()=>{
   record.ready=true;
   const hit=pending;
   if(hit&&hit.src===src){pending=null;handle(hit.section,hit.clientX,hit.clientY);}
  };
  img.onerror=()=>{record.failed=true;if(pending?.src===src)pending=null;};
  img.src=src;
  if(img.complete&&img.naturalWidth)record.ready=true;
  return record;
 }
 function configure(section,img,clientX,clientY){
  reset();
  if(!permitted()||!section.isConnected||!img.naturalWidth||!img.naturalHeight)return false;
  w=section.clientWidth;h=section.clientHeight;if(!w||!h)return false;
  const rect=section.getBoundingClientRect();if(!rect.width||!rect.height)return false;
  const dpr=Math.min(devicePixelRatio||1,1.5);
  canvas=document.createElement('canvas');canvas.className='bk-stats-map-motion';canvas.setAttribute('aria-hidden','true');
  canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));
  sx=canvas.width/w;sy=canvas.height/h;
  ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx){reset();return false;}
  try{
   // The site's real CSS uses auto 100%, top center, repeat-x and a solid cream background.
   // Reuse its complete, opaque original bitmap across repeated hover sessions.
   const color=getComputedStyle(section).backgroundColor,key=[img.src,w,h,canvas.width,canvas.height,color].join('|');
   let entry=bitmaps.get(key);
   if(!entry){
    base=document.createElement('canvas');base.width=canvas.width;base.height=canvas.height;
    const b=base.getContext('2d',{alpha:false,willReadFrequently:true});if(!b){reset();return false;}
    const tile=h*img.naturalWidth/img.naturalHeight,origin=(w-tile)/2;
    b.fillStyle=color;b.fillRect(0,0,base.width,base.height);
    b.imageSmoothingEnabled=true;b.setTransform(sx,0,0,sy,0,0);
    const first=Math.floor(-origin/tile),last=Math.ceil((w-origin)/tile);
    for(let t=first;t<last;t++)b.drawImage(img,origin+t*tile,0,tile,h);
    b.setTransform(1,0,0,1,0,0);
    entry={base,pixels:b.getImageData(0,0,base.width,base.height).data};
    if(bitmaps.size>=3)bitmaps.delete(bitmaps.keys().next().value);
    bitmaps.set(key,entry);
   }
   base=entry.base;pixels=entry.pixels;ctx.drawImage(base,0,0);
  }catch(_){reset();return false;}
  active=section;
  // Append, never prepend: the authenticated generic visual editor indexes child paths.
  section.append(canvas);
  x=tx=(clientX-rect.left)*w/rect.width;y=ty=(clientY-rect.top)*h/rect.height;alpha=0;want=1;
  return true;
 }
 function restore(){
  if(!dirty)return;
  ctx.drawImage(base,dirty.left,dirty.top,dirty.width,dirty.height,dirty.left,dirty.top,dirty.width,dirty.height);
  dirty=null;
 }
 function warp(){
  restore();
  if(alpha<.005)return;
  const cw=base.width,ch=base.height,cx=x*sx,cy=y*sy,rx=radius*sx,ry=radius*sy;
  const left=Math.max(0,Math.floor(cx-rx)),top=Math.max(0,Math.floor(cy-ry));
  const right=Math.min(cw,Math.ceil(cx+rx)+1),bottom=Math.min(ch,Math.ceil(cy+ry)+1),pw=right-left,ph=bottom-top;
  if(pw<=0||ph<=0)return;
  const patch=ctx.createImageData(pw,ph),out=patch.data;
  const amount=strength*alpha,ix=1/(rx*rx),iy=1/(ry*ry);
  // Inverse radial sampling: a smooth, one-to-one pull toward the pointer.
  // At the radius boundary the displacement and its first derivative are zero.
  // Copy each original row in one operation, then warp only the circular interior.
  for(let yy=top;yy<bottom;yy++){
   const row=(yy-top)*pw*4,source=(yy*cw+left)*4;
   out.set(pixels.subarray(source,source+pw*4),row);
   const dy=yy-cy,y2=dy*dy*iy;if(y2>=1)continue;
   const reach=rx*Math.sqrt(1-y2),a0=Math.max(left,Math.ceil(cx-reach)),a1=Math.min(right,Math.floor(cx+reach)+1);
   let dst=row+(a0-left)*4;
   for(let xx=a0;xx<a1;xx++,dst+=4){
    const dx=xx-cx,r2=dx*dx*ix+y2;if(r2>=1)continue;
    const falloff=1-r2,gain=amount*falloff*falloff;
    const px=Math.max(0,Math.min(cw-1,xx+dx*gain)),py=Math.max(0,Math.min(ch-1,yy+dy*gain));
    const ax=Math.floor(px),ay=Math.floor(py),bx=Math.min(cw-1,ax+1),by=Math.min(ch-1,ay+1),fx=px-ax,fy=py-ay;
    const a=(ay*cw+ax)*4,b=(ay*cw+bx)*4,c=(by*cw+ax)*4,d=(by*cw+bx)*4;
    const aa=(1-fx)*(1-fy),bb=fx*(1-fy),cc=(1-fx)*fy,dd=fx*fy;
    for(let channel=0;channel<3;channel++)out[dst+channel]=pixels[a+channel]*aa+pixels[b+channel]*bb+pixels[c+channel]*cc+pixels[d+channel]*dd;
    out[dst+3]=255;
   }
  }
  ctx.putImageData(patch,left,top);dirty={left,top,width:pw,height:ph};
 }
 function draw(){
  frame=0;
  if(!active||!active.isConnected||!ctx||!permitted()){reset();return;}
  x+=(tx-x)*.32;y+=(ty-y)*.32;alpha+=(want-alpha)*.32;
  if(!want&&alpha<.018){reset();return;}
  warp();
  if(Math.hypot(tx-x,ty-y)>.4||Math.abs(want-alpha)>.018)frame=requestAnimationFrame(draw);
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(draw);}
 function fade(){
  if(idleTimer)clearTimeout(idleTimer);
  idleTimer=0;pending=null;
  if(active){want=0;schedule();}
 }
 function stopLater(){
  if(idleTimer)clearTimeout(idleTimer);
  idleTimer=setTimeout(fade,idleMs);
 }
 function handle(section,clientX,clientY){
  if(!permitted()||!section?.isConnected){reset();return;}
  const rect=section.getBoundingClientRect();
  if(clientX<rect.left||clientX>rect.right||clientY<rect.top||clientY>rect.bottom){fade();return;}
  if(active!==section||section.clientWidth!==w||section.clientHeight!==h){
   const src=sourceOf(section);if(!src){reset();return;}
   const record=imageFor(src);if(record.failed){reset();return;}
   if(!record.ready){if(active)reset();pending={src,section,clientX,clientY};return;}
   if(!configure(section,record.img,clientX,clientY))return;
  }
  tx=(clientX-rect.left)*w/rect.width;ty=(clientY-rect.top)*h/rect.height;want=1;stopLater();schedule();
 }
 document.addEventListener('pointermove',e=>{
  if(!permitted()||e.pointerType==='touch'){reset();return;}
  const section=e.target.closest?.(selector);if(!section){fade();return;}handle(section,e.clientX,e.clientY);
 },{passive:true});
 document.addEventListener('pointerout',e=>{
  const section=active||pending?.section;
  if(section&&(!e.relatedTarget||!section.contains(e.relatedTarget)))fade();
 },{passive:true});
 document.addEventListener('pointercancel',reset,{passive:true});
 window.addEventListener('scroll',()=>{if(active||pending)reset();},{passive:true,capture:true});
 window.addEventListener('resize',reset,{passive:true});
 window.addEventListener('hashchange',reset);
 window.addEventListener('blur',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
 hover.addEventListener?.('change',reset);reduced.addEventListener?.('change',reset);
 if(document.body&&'MutationObserver'in window)new MutationObserver(()=>{if(editing())reset();}).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
