// Makes an icon for pHook UI out of the path of a 24x24 SVG:  node tools/icon.js <name> "<path>"
// Paste the printed line into the icons table in pHook.lua, then use icon = '<name>'.
function coverage(edges,w,h){
  const acc=new Float32Array(w*h+4);
  for(let [x0,y0,x1,y1] of edges){
    if(y0===y1)continue; let dir=1; if(y0>y1){dir=-1;[x0,x1]=[x1,x0];[y0,y1]=[y1,y0];}
    const k=(x1-x0)/(y1-y0); let x=x0; if(y0<0)x-=y0*k;
    for(let y=Math.max(0,Math.floor(y0)),ye=Math.min(h,Math.ceil(y1));y<ye;y++){
      const o=y*w,dy=Math.min(y+1,y1)-Math.max(y,y0),xn=x+k*dy,d=dy*dir,a=Math.min(x,xn),b=Math.max(x,xn),af=Math.floor(a),bc=Math.ceil(b);
      if(bc<=af+1){const m=.5*(x+xn)-af;acc[o+af]+=d-d*m;acc[o+af+1]+=d*m;}
      else{const s=1/(b-a),xf=a-af,a0=.5*s*(1-xf)*(1-xf),t=b-bc+1,am=.5*s*t*t;acc[o+af]+=d*a0;
        if(bc===af+2)acc[o+af+1]+=d*(1-a0-am);
        else{const a1=s*(1.5-xf);acc[o+af+1]+=d*(a1-a0);for(let i=af+2;i<bc-1;i++)acc[o+i]+=d*s;const a2=a1+(bc-af-3)*s;acc[o+bc-1]+=d*(1-a2-am);}
        acc[o+bc]+=d*am;}
      x=xn;}
  }
  const out=new Uint8Array(w*h); let s=0; for(let i=0;i<w*h;i++){s+=acc[i];out[i]=Math.min(1,Math.abs(s))*255+.5;} return out;
}
/* an svg path as straight edges, scaled and moved */
function svgEdges(d,sx,sy,ox,oy){
  const E=[],tok=d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e-?\d+)?/g);let i=0,c='',x=0,y=0,mx=0,my=0,px=0,py=0,last='';
  const n=()=>+tok[i++],flag=()=>{const s=tok[i];if(s&&s.length>1){tok[i]=s.slice(1);return+s[0];}return n();},P=(a,b)=>[ox+a*sx,oy+b*sy],ln=(a,b)=>{E.push([...P(x,y),...P(a,b)]);x=a;y=b;};
  const cub=(a,b,c1,d1,e,f)=>{const X=x,Y=y;for(let k=1;k<=12;k++){const t=k/12,m=1-t;ln(m*m*m*X+3*m*m*t*a+3*m*t*t*c1+t*t*t*e,m*m*m*Y+3*m*m*t*b+3*m*t*t*d1+t*t*t*f);}x=e;y=f;};
  const quad=(a,b,e,f)=>{const X=x,Y=y;for(let k=1;k<=8;k++){const t=k/8,m=1-t;ln(m*m*X+2*m*t*a+t*t*e,m*m*Y+2*m*t*b+t*t*f);}x=e;y=f;};
  const arc=(rx,ry,ph,la,sw,e,f)=>{if(!rx||!ry){ln(e,f);return;}ph*=Math.PI/180;const cp=Math.cos(ph),sp=Math.sin(ph),dx=(x-e)/2,dy=(y-f)/2,x1=cp*dx+sp*dy,y1=-sp*dx+cp*dy;const L=x1*x1/(rx*rx)+y1*y1/(ry*ry);if(L>1){rx*=Math.sqrt(L);ry*=Math.sqrt(L);}
    const q=Math.max(0,(rx*rx*ry*ry-rx*rx*y1*y1-ry*ry*x1*x1)/(rx*rx*y1*y1+ry*ry*x1*x1)),k=(la===sw?-1:1)*Math.sqrt(q),cx1=k*rx*y1/ry,cy1=-k*ry*x1/rx,cx=cp*cx1-sp*cy1+(x+e)/2,cy=sp*cx1+cp*cy1+(y+f)/2;
    const a0=Math.atan2((y1-cy1)/ry,(x1-cx1)/rx);let da=Math.atan2((-y1-cy1)/ry,(-x1-cx1)/rx)-a0;if(sw&&da<0)da+=2*Math.PI;if(!sw&&da>0)da-=2*Math.PI;const N=Math.max(4,Math.ceil(Math.abs(da)*6));for(let j=1;j<=N;j++){const t=a0+da*j/N,u=rx*Math.cos(t),v=ry*Math.sin(t);ln(cx+cp*u-sp*v,cy+sp*u+cp*v);}x=e;y=f;};
  while(i<tok.length){if(/[a-zA-Z]/.test(tok[i]))c=tok[i++];const r=c===c.toLowerCase(),X=r?x:0,Y=r?y:0;let a,b,e,f,g,h;
    switch(c.toLowerCase()){
      case'm':if(last)if(x!==mx||y!==my)ln(mx,my);x=X+n();y=Y+n();mx=x;my=y;c=r?'l':'L';last='m';continue;
      case'l':a=X+n();b=Y+n();ln(a,b);break;case'h':ln(X+n(),y);break;case'v':ln(x,Y+n());break;
      case'c':a=X+n();b=Y+n();e=X+n();f=Y+n();g=X+n();h=Y+n();cub(a,b,e,f,g,h);px=e;py=f;last='c';continue;
      case's':a=last==='c'?2*x-px:x;b=last==='c'?2*y-py:y;e=X+n();f=Y+n();g=X+n();h=Y+n();cub(a,b,e,f,g,h);px=e;py=f;last='c';continue;
      case'q':a=X+n();b=Y+n();e=X+n();f=Y+n();quad(a,b,e,f);px=a;py=b;last='q';continue;
      case't':a=last==='q'?2*x-px:x;b=last==='q'?2*y-py:y;e=X+n();f=Y+n();quad(a,b,e,f);px=a;py=b;last='q';continue;
      case'a':a=n();b=n();e=n();f=flag();g=flag();{const u=X+n(),v=Y+n();arc(a,b,e,f,g,u,v);}break;
      case'z':if(x!==mx||y!==my)ln(mx,my);x=mx;y=my;break;
      default:console.error('unknown path command: '+c);process.exit(1);}
    last=c;}
  if(x!==mx||y!==my)ln(mx,my);return E;
}
const [name, path] = process.argv.slice(2), N = 26;
if (!name || !path) { console.log('node tools/icon.js <name> "<path>"'); process.exit(1); }
console.log(`${name} = '${[...coverage(svgEdges(path, N / 24, N / 24, 0, 0), N, N)].map(v => Math.round(v / 17).toString(16)).join('')}',`);
