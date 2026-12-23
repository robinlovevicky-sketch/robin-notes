function exportMenu(){
 modal('导出文章','<label>格式<select id="type"><option>PNG</option><option>JPG</option><option>PDF</option><option>HTML</option></select></label><label>图片宽度<select id="width"><option>1080</option><option>1440</option><option>2160</option></select></label><label>版式<select id="pages"><option value="long">整篇长图</option><option value="split">3:4 分页</option></select></label><p>过长的图片会自动分段。PDF 使用系统打印，HTML 包含可复制的文字与图片。</p><button class="primary" onclick="output(false)">生成预览</button>')
}
function parse(s){return s.split('\n').map(line=>({kind:line==='---'?'rule':/^#{1,3} /.test(line)?'head':line.startsWith('> ')?'quote':'text',s:line.replace(/^(#{1,3}|>) /,'')}))}
async function htmlFile(){
 let [,bg,fg]=themes[n.theme],out='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(n.title)+'</title><style>'+await htmlFace()+'body{margin:auto;max-width:680px;background:'+bg+';color:'+fg+';padding:'+n.pad+'px;font:'+n.size+'px/'+n.lh+' '+font()+';overflow-wrap:anywhere}img{width:100%;break-inside:avoid}p{white-space:pre-wrap;margin:0}blockquote{padding-left:12px;border-left:3px solid;margin:12px 0}h1{line-height:1.4}</style><body><h1>'+esc(n.title)+'</h1>'
 for(let v of n.body){
 if(v.src){let src=v.src;if(!src.startsWith('data:')){let blob=await(await fetch(src)).blob();src=await new Promise(ok=>{let r=new FileReader;r.onload=()=>ok(r.result);r.readAsDataURL(blob)})}out+='<img src="'+src+'">'}
 else for(let {kind,s} of parse(v)){let tag=kind==='head'?'h2':kind==='quote'?'blockquote':'p';out+=kind==='rule'?'<hr>':'<'+tag+'>'+(esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')||'<br>')+'</'+tag+'>'}
 }return out+'<p>'+esc(n.by)+'</p></body></html>'
}
let results=[],formatName
async function output(preview){
 const type=preview?'PNG':$('#type').value,w=preview?900:+$('#width').value,split=type==="PDF"||!preview&&$('#pages').value==='split'
 modal('排版中','<p>正在生成文章…</p>');results=[];formatName=type
 try{
 await readyFace()
 if(type==='HTML'){let doc=await htmlFile();modal('HTML 文档','<button class="primary" id="dl">保存网页</button>');$('#dl').onclick=()=>download(new Blob([doc],{type:'text/html'}),'Robin-Notes.html');return}
 let m=n.pad,W=390-2*m,ratio=w/390,H=split?520:Math.floor(Math.min(15500,14000000/w)/ratio),[,bg,fg]=themes[n.theme]
 let scratch=document.createElement('canvas').getContext('2d'),pages=[[]],y=m
 function add(h,draw){if(y+h>H-m&&y>m){pages.push([]);y=m}pages.at(-1).push({draw,y,h});y+=h}
 function line(s,kind){
 if(kind==='rule'){add(32,(g,t)=>{g.globalAlpha=.35;g.fillRect(m,t+15,W,1);g.globalAlpha=1});return}
 let bold=kind==='head'||kind==='title',quote=kind==='quote',size=n.size*(kind==='title'?1.65:bold?1.24:kind==='by'?.8:1),height=size*(bold?1.5:n.lh),offset=quote?15:0
 let row=[],x=0
 function flush(){const items=row
 add(height,(g,t)=>{if(quote)g.fillRect(m,t+2,3,height-4);g.globalAlpha=quote||kind==='by'?.75:1
 for(let a of items){g.font=a.f;g.fillText(a.str,m+offset+a.x,t+height*.5)}
 g.globalAlpha=1});row=[];x=0}
 s.split('**').forEach((part,j)=>{
 for(let token of part.match(/[A-Za-z0-9]+|[^]/gu)||[]){
 let f=(bold||j%2?'700 ':'400 ')+size+'px '+font();scratch.font=f
 for(let str of scratch.measureText(token).width>W-offset?[...token]:[token]){
 let l=scratch.measureText(str).width;if(x+l>W-offset&&row.length)flush();row.push({x,f,str});x+=l}
 }});flush()
 }
 if(n.title){for(let s of n.title.split('\n'))line(s,'title');y+=16}
 for(let v of n.body){
 if(v.src){let im=await loadImage(v.src),h=Math.min(H-2*m-24,W*im.height/im.width),iw=h*im.width/im.height
 add(h+24,(g,t)=>g.drawImage(im,(390-iw)/2,t+12,iw,h))}
 else if(v)for(let {s,kind} of parse(v))line(s,kind)
 }
 if(n.by){y+=12;line(n.by,'by')}
 for(let p of pages){
 panel.querySelector('p').textContent='生成第 '+(results.length+1)+' 张，共 '+pages.length+' 张…';let c=document.createElement('canvas');c.width=w;c.height=Math.ceil((split?H:Math.min(H,(p===pages.at(-1)?y:p.at(-1).y+p.at(-1).h)+m))*ratio)
 let g=c.getContext('2d');g.scale(ratio,ratio);g.fillStyle=bg;g.fillRect(0,0,390,H+1);g.fillStyle=fg;g.textBaseline='middle'
 for(let a of p)a.draw(g,a.y)
 let mime=type==='JPG'?'image/jpeg':'image/png',blob=await new Promise(ok=>c.toBlob(ok,mime,.95));if(!blob)throw Error()
 results.push(new File([blob],'Robin-Notes-'+results.length+'.'+(type==='JPG'?'jpg':'png'),{type:mime}));c.width=0
 }
 modal(preview?'排版预览':'导出预览 · '+results.length+' 张',(preview?'<button class="primary" onclick="exportMenu()">导出文章</button>':type==='PDF'?'<button class="primary" onclick="window.print()">打印 / 存为 PDF</button>':'<p>可以长按图片保存，或点击下方按钮下载。</p>')+'<section id="prints"></section>',true)
 results.forEach((f,i)=>{let im=new Image;im.className='output';im.src=URL.createObjectURL(f);panel.addEventListener('close',()=>URL.revokeObjectURL(im.src),{once:true});$('#prints').append(im)
 if(!preview&&type!=='PDF'){let b=document.createElement('button');b.textContent='下载第 '+(i+1)+' 张';b.className='primary';b.onclick=()=>download(f,f.name);$('#prints').append(b)}})
 if(!preview&&type!=='PDF'&&navigator.canShare?.({files:results})){let b=document.createElement('button');b.className='primary';b.textContent='分享 / 保存到相册';b.onclick=()=>navigator.share({files:results}).catch(()=>{});panel.insertBefore(b,$('#prints'))}
 }catch{modal('生成失败','<p>请检查图片能否正常打开，或尝试 1080 宽度和 3:4 分页。</p>')}
}
