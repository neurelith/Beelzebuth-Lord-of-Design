() => {
 const cv=document.createElement('canvas');cv.width=cv.height=1;const cx=cv.getContext('2d',{willReadFrequently:true});
 const rgba=c=>{cx.clearRect(0,0,1,1);cx.fillStyle='#000';cx.fillStyle=c;cx.fillRect(0,0,1,1);const d=cx.getImageData(0,0,1,1).data;return [d[0],d[1],d[2],d[3]/255]};
 const lum=c=>{const f=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
 const cr=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const over=(t,b)=>[0,1,2].map(i=>t[i]*t[3]+b[i]*(1-t[3]));
 const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>.05&&!e.closest('[aria-hidden=true],[hidden],[inert]')};
 const bgOf=e=>{let st=[],n=e;while(n&&n.nodeType===1){const s=getComputedStyle(n);if(s.backgroundImage!=='none')return null;const c=rgba(s.backgroundColor);if(c[3]>0){st.push(c);if(c[3]>=.99)break}if(['absolute','fixed'].includes(s.position)&&c[3]<.99)return null;n=n.parentElement}let b=[255,255,255];for(const c of st.reverse())b=over(c,b);return b};
 const W=innerWidth,texts=[],fails=[],sizes={},fonts={};let unk=0;
 const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(tw.nextNode()){const t=tw.currentNode,s=t.textContent.trim(),e=t.parentElement;if(!s||!e||e.closest('script,style,svg,noscript,template')||!vis(e))continue;const c=getComputedStyle(e);texts.push(s);const px=parseFloat(c.fontSize);sizes[Math.round(px)]=(sizes[Math.round(px)]||0)+s.length;const ff=c.fontFamily.split(',')[0].replace(/["']/g,'').trim();fonts[ff]=(fonts[ff]||0)+s.length*px;
  if(c.webkitTextFillColor&&rgba(c.webkitTextFillColor)[3]<.1){unk++;continue}
  const b=bgOf(e);if(!b){unk++;continue}const r=cr(over(rgba(c.color),b),b),big=px>=24||(px>=18.66&&+c.fontWeight>=700);if(r<(big?3:4.5)&&!e.closest(':disabled,[aria-disabled=true]'))fails.push({s:s.slice(0,40),r:+r.toFixed(2),px})}
 const all=[...document.body.querySelectorAll('*')].filter(vis),heads=all.filter(e=>/^H[1-4]$/.test(e.tagName)),tells={};
 const hit=(k,n)=>{if(n>0)tells[k]=n};
 const own=e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
 hit('caps_label',all.filter(e=>{const s=own(e),c=getComputedStyle(e);return s.length>2&&s.length<50&&parseFloat(c.fontSize)<=15&&parseFloat(c.letterSpacing)>.4&&(c.textTransform==='uppercase'||(s===s.toUpperCase()&&/[A-Z]{3}/.test(s)))}).length);
 hit('eyebrow',heads.filter(h=>{const p=h.previousElementSibling;return p&&vis(p)&&p.innerText&&p.innerText.length<60&&parseFloat(getComputedStyle(p).fontSize)<=16&&parseFloat(getComputedStyle(p).fontSize)<parseFloat(getComputedStyle(h).fontSize)*.6&&!/^(NAV|BUTTON|A)$/.test(p.tagName)}).length);
 hit('middot_meta',texts.filter(s=>/\S\s·\s\S/.test(s)||s==='·').length);
 hit('arrow_text',all.filter(e=>e.matches('a,button')&&/[→↗➜]/.test(e.innerText||'')).length);
 hit('emoji_icon',texts.filter(s=>/\p{Extended_Pictographic}/u.test(s)&&!/[©®™↔↗]/.test(s)).length);
 hit('gradient_text',all.filter(e=>/text/.test(getComputedStyle(e).webkitBackgroundClip||'')).length);
 hit('purple_gradient',all.filter(e=>{const g=getComputedStyle(e).backgroundImage;if(!/gradient/.test(g))return false;const m=(g.match(/rgba?\([^)]*\)/g)||[]).map(rgba);return m.some(c=>c[2]>140&&c[0]>80&&c[2]>c[1]*1.35&&c[2]>=c[0])}).length);
 hit('numbered_marker',all.filter(e=>/^0\d[.\/]?$/.test(own(e))).length);
 hit('side_stripe',all.filter(e=>{const c=getComputedStyle(e),l=parseFloat(c.borderLeftWidth);return l>=2&&parseFloat(c.borderTopWidth)<1&&parseFloat(c.borderRightWidth)<1&&e.getBoundingClientRect().height>30&&e.innerText}).length);
 hit('one_italic_word',heads.filter(h=>h.querySelector('em,i,span')&&[...h.querySelectorAll('em,i,span')].some(x=>getComputedStyle(x).fontStyle!==getComputedStyle(h).fontStyle)).length);
 hit('card_grid',all.filter(e=>{const k=[...e.children].filter(vis);if(k.length<3)return false;const r=k.map(x=>x.getBoundingClientRect()),c=k.map(x=>getComputedStyle(x));return r.every(x=>Math.abs(x.top-r[0].top)<3&&Math.abs(x.width-r[0].width)<3&&x.height>90&&x.width>140)&&c.every(x=>parseFloat(x.borderRadius)>=6)&&k.every(x=>x.querySelector('h2,h3,h4'))}).length);
 hit('default_font',Object.keys(fonts).filter(f=>/^(inter|roboto|poppins|space grotesk|fraunces|instrument serif|playfair display|dm serif display|arial|system-ui)$/i.test(f)).length);
 hit('em_dash',texts.filter(s=>/—/.test(s)).length);
 const tap=all.filter(e=>e.matches('button,input:not([type=hidden]),select,textarea,[role=button],nav a')).filter(e=>{const r=e.getBoundingClientRect(),l=e.closest('label')?.getBoundingClientRect();return Math.max(r.height,l?l.height:0)<24||Math.max(r.width,l?l.width:0)<24});
 const areas={};for(const e of [document.body,...all]){const c=rgba(getComputedStyle(e).backgroundColor);if(c[3]<.9)continue;const r=e.getBoundingClientRect();const k=c.slice(0,3).join(',');areas[k]=(areas[k]||0)+r.width*r.height}
 return {overflow:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-W,contrastFails:fails.length,contrastSample:fails.slice(0,6),contrastUnknown:unk,textRuns:texts.length,tiny:Object.entries(sizes).filter(([k])=>+k<12).reduce((a,[,v])=>a+v,0),smallTaps:tap.length,tells,tellKinds:Object.keys(tells).length,fonts:Object.entries(fonts).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]),sizes:Object.keys(sizes).map(Number),surfaces:Object.entries(areas).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]),words:texts.join(' ').split(/\s+/).length,h1:getComputedStyle(document.querySelector('h1')||document.body).fontSize,height:document.documentElement.scrollHeight,text:texts.join(' ')}
}
