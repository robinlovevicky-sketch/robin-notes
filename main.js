const $=s=>document.querySelector(s),root=$('#root'),panel=$('#panel'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const paths={plus:'M5 12H19M12 5V19',search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',list:'M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13',star:'M12 2l3 6.4 7 1-5 5 1.2 7L12 18l-6.2 3.4 1.2-7-5-5 7-1z',folder:'M2 6q0-2 2-2h6l2 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2z',note:'M5 3h14v18H5zM9 8h6M9 12h5',more:'M4 12h.5m7 0h.5m7 0h.5',settings:'M4 6h7m5 0h4M4 18h4m5 0h7M16 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M13 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',back:'M15 5l-7 7 7 7',close:'M5 5l14 14M19 5L5 19',image:'M3 3h18v18H3zM3 17l5-5 4 4 5-6 4 4M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',eye:'M2 12Q12 -4 22 12Q12 28 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',share:'M12 15V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2',cloud:'M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13 1 5 5 0 0 1 0 9M12 21V10m-4 4 4-4 4 4'}
const icon=(k,c='')=>'<svg class="'+c+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='more'?3.5:1.75)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const btn=(k,label,action,c='')=>'<button title="'+label+'" aria-label="'+label+'" class="'+c+'" onclick="'+action+'">'+icon(k)+'</button>'
let notes=[],db,n,filter=0,q='',folder='',block=0,timer,view=localStorage.view|| (innerWidth<=680?'list':'grid')
const themes=[['纯白','#ffffff','#24312e'],['暖纸','#fcf2dc','#553e2d'],['松绿','#e2f0e9','#164f40'],['烟青','#e9eff6','#314562'],['暮色','#292f39','#f7f1e6'],['蔷薇','#f9e9e9','#683d49'],['水墨','#f3f3ef','#181918'],['深海','#102f42','#def6f5']]
const defaults=()=>({id:crypto.randomUUID(),title:'',body:[''],date:Date.now(),folder:'未分类',theme:0,size:17,lh:1.85,pad:26,by:'',serif:false})
const samples=[
['山野来信','第一缕阳光落在雪山上，山谷里的雾还没散。我们沿着松林间的小路，走进了清晨。','旅行',1,'站在山口等风停时，我听见很远的地方，有雪从松枝上落下来的声音。'],
['黄昏里的城市','傍晚六点，天边的橘色一点点沉进楼群。回家的路上，我决定多走一站。','随笔',2,'桥下，一艘小船划过。整座城市的灯火在水面上碎开，又慢慢合拢。'],
['把时间留给森林','走进林间，手机信号消失了。风吹过树梢，脚下是松软的落叶。','生活',3,'今天没有行程表，只想一直走到小溪的尽头。'],
['夜色抵达之前','隔着河望过去，窗户一格一格亮起，像翻开一本有许多故事的书。','随笔',4,'我在本子上画下了这条河。'],
['秋日散步指南','挑一条不熟悉的小路，带上相机和一杯热茶。','生活',5,'> 记下今天看到的三种颜色。'],
['海边的灯塔','潮水退去后，礁石之间留下了一小片天空。','旅行',6,'## 写给明天\n清晨再来一次，看看海面上的第一束光。']]
function toast(s){let el=$('#toast');el.textContent=s;clearTimeout(timer);timer=setTimeout(()=>el.textContent='',3200)}
function modal(title,html,wide=false){panel.className=wide?'wide':'';panel.innerHTML='<h2 class="row">'+title+btn('close','关闭','panel.close()','push')+'</h2>'+html;panel.showModal();panel.scrollTop=0}
panel.onclick=e=>{if(e.target===panel&&e.clientY<panel.getBoundingClientRect().top)panel.close()}
const date=d=>new Date(d).toLocaleDateString('zh-CN',{month:'long',day:'numeric'})
const textOf=a=>a.body.filter(x=>typeof x==='string').join(' ')
function write(items,remove=false){
 return new Promise((ok,no)=>{const t=db.transaction('notes','readwrite'),s=t.objectStore('notes')
 items.forEach(a=>remove?s.delete(a.id):s.put(a));t.oncomplete=ok;t.onabort=()=>no(t.error)})
}
function fail(){alert('未能写入本机，请检查可用空间并立即导出备份。')}
const req=indexedDB.open('robin-notes-'+new URL('.',location.href).pathname,1)
req.onupgradeneeded=()=>req.result.createObjectStore('notes',{keyPath:'id'})
req.onerror=()=>root.textContent='无法访问本机存储，请使用普通浏览窗口并允许网站存储。'
req.onsuccess=()=>{db=req.result;let all=db.transaction('notes').objectStore('notes').getAll()
 all.onsuccess=()=>{notes=all.result;if(!notes.length&&!localStorage.initialized){
 notes=samples.map(([title,t,folder,i,end])=>({...defaults(),title,folder,body:[t,{src:i+'.jpg'},end],star:i===1||i===4,date:Date.now()-i*86400000,theme:i%4}))
 write(notes).then(()=>localStorage.initialized=1).catch(fail)}home()}}
function home(){
 n=null
 root.innerHTML='<header><div class="wrap row"><div class="brand"><span class="emblem"><img src="robin.webp" alt=""></span>Robin Notes</div>'+btn('cloud','备份与恢复','settings()','push')+btn('settings','设置','settings()')+'<button class="primary new" onclick="create()">'+icon('plus')+'新建笔记</button></div></header><section class="wrap"><div class="hero"><small>'+new Date().toLocaleDateString('zh-CN',{year:'numeric',month:'long',day:'numeric',weekday:'long'})+'</small><h1>我的笔记</h1><p>共 '+notes.length+' 篇笔记<span class="quote">　·　记录生活，留住灵感</span></p></div><nav>'+['全部笔记','星标','文件夹'].map((t,i)=>'<button class="'+(filter===i?'active':'')+'" onclick="tab('+i+')">'+icon(['note','star','folder'][i],'tab')+esc(i===2&&folder?folder.slice(0,6):t)+'</button>').join('')+'<label class="search push">'+icon('search')+'<input placeholder="搜索笔记…" type="search" value="'+esc(q)+'" oninput="q=this.value;cards()">'+btn('close','关闭搜索','q=\'\';home()','phone')+'</label>'+btn('search','搜索','search()','phone push')+'<div class="views row">'+['grid','list'].map((k,i)=>btn(k,i?'列表视图':'网格视图',"switchView('"+(innerWidth<=680?view==='list'?'grid':'list':k)+"')",view===k?'on':'')).join('')+'</div></nav><section id="cards"></section></section>'
 cards();if(q)search()
}
function switchView(k){localStorage.view=view=k;home()}
function search(){$('.search').classList.add('show');$('.search input').focus()}
function cards(){
 let el=$('#cards');el.className='grid '+view
 el.innerHTML=notes.filter(a=>(!filter||(filter===1?a.star:a.folder===folder))&&(a.title+textOf(a)+a.folder).toLowerCase().includes(q.toLowerCase())).sort((a,b)=>b.date-a.date).map(a=>{
 let i=notes.indexOf(a),src=a.body.find(x=>x.src)?.src
 return '<article tabindex="0" onkeydown="if(event.target===this&&event.key===\'Enter\')edit('+i+')" onclick="edit('+i+')" class="card '+(src?'':'plain')+'">'+(src?'<img class="cover" src="'+esc(src)+'">':'')+btn('star',a.star?'取消星标':'添加星标','event.stopPropagation();star('+i+')','star '+(a.star?'gold':''))+'<div class="info"><h2>'+esc(a.title||'无标题')+'</h2><p>'+esc(textOf(a).slice(0,130))+'</p><div class="row meta"><span class="tag">'+esc(a.folder.slice(0,8))+'</span>'+date(a.date)+btn('more','更多操作','event.stopPropagation();more('+i+')','push')+'</div></div></article>'}).join('')||'<div class="empty">这里还没有符合条件的笔记</div>'
}
function star(i){notes[i].star=!notes[i].star;write([notes[i]]).catch(fail);cards()}
const folders=()=>[...new Set(['未分类',...notes.map(a=>a.folder)])]
function tab(i){if(i===2)modal('文件夹',folders().map((f,j)=>'<button onclick="folder=folders()['+j+'];filter=2;panel.close();home()">'+icon('folder')+esc(f)+'<small class="push">'+notes.filter(a=>a.folder===f).length+'</small></button>').join(''));else{filter=i;folder='';home()}}
function more(i){modal('笔记选项','<button onclick="move('+i+')">移至文件夹</button><button onclick="copyNote('+i+')">创建副本</button><button class="danger" onclick="del('+i+')">删除笔记</button>')}
function move(i){modal('移动或新建文件夹','<input class="field" placeholder="输入新文件夹名称" maxlength="24" id="fname"><button class="primary" onclick="assign('+i+',document.getElementById(\'fname\').value.trim())">确认</button>'+folders().map((f,j)=>'<button onclick="assign('+i+',folders()['+j+'])">'+icon('folder')+esc(f)+'</button>').join(''))}
function assign(i,f){if(!f)return;notes[i].folder=f;write([notes[i]]).catch(fail);panel.close();home()}
function copyNote(i){let a={...structuredClone(notes[i]),id:crypto.randomUUID(),date:Date.now(),title:notes[i].title+' · 副本'};notes.push(a);write([a]).catch(fail);panel.close();home()}
async function del(i){if(confirm('永久删除这篇笔记？')){await write([notes[i]],true);notes.splice(i,1);panel.close();home()}}
function settings(){modal('设置与备份','<b>Robin Notes · 本地版</b><p>文章与图片保存在当前设备。更换设备、网址或清理浏览数据前，请先备份。初次使用附赠六篇可删除的示例。</p><button class="primary" onclick="backup()">导出全部笔记（JSON）</button><button onclick="document.getElementById(\'restore\').click()">从备份导入副本</button><p>在 iPhone 上用 Safari 打开，轻点共享 → 添加到主屏幕 → 作为网页 App 打开。请在主屏幕打开后再开始正式写作。</p><small id="offline">正在确认离线状态…</small>');offline()}
async function offline(){let el=$('#offline');try{let c=await caches.match(new URL('.',location.href).href);el.textContent=c&&navigator.serviceWorker.controller?'离线资源已缓存':'离线缓存暂不可用，请联网刷新'}catch{el.textContent='当前环境不支持离线缓存'}}
function download(blob,name){let link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),60000)}
function backup(){download(new Blob([JSON.stringify({version:1,notes})],{type:'application/json'}),'Robin-Notes-'+Date.now()+'.json')}
$('#restore').onchange=async e=>{try{
 const data=JSON.parse(await e.target.files[0].text())
 if(data.version!==1||!Array.isArray(data.notes))throw Error()
 let add=data.notes.map(a=>{
 if(![a.title,a.folder,a.by].every(x=>typeof x==='string')||!Number.isFinite(a.date)||!Number.isInteger(a.theme)||!themes[a.theme]||!a.body.length||a.body.some((x,i)=>i%2?!x||typeof x.src!=='string'||!/^([1-6]\.jpg|data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]+)$/.test(x.src):typeof x!=='string')||a.body.length%2!==1||![a.size,a.lh,a.pad].every(Number.isFinite)||a.size<12||a.size>32||a.pad<0||a.pad>60||a.lh<1||a.lh>3)throw Error()
 return {...a,id:crypto.randomUUID()}})
 await write(add);notes.push(...add);filter=0;q=folder='';panel.close();home();toast('已导入 '+add.length+' 篇副本')
 }catch{alert('导入失败，请检查备份格式和存储空间。')}finally{e.target.value=''}}
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('离线缓存不可用'))
function create(){let a=defaults();if(filter===1)a.star=true;if(folder)a.folder=folder;notes.push(a);edit(notes.length-1);$('.title').focus()}
let revision=0
function save(){
 const a=n,id=++revision;a.date=Date.now();$('#saved').textContent='保存中…'
 write([a]).then(()=>{if(n===a&&revision===id)$('#saved').textContent='已存本机'}).catch(fail)
}
function resize(){document.querySelectorAll('textarea').forEach(t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px'})}
window.onresize=resize
function edit(i){
 n=notes[i];block=0
 root.innerHTML='<header class="sticky"><div class="wrap row">'+btn('back','返回笔记','back()')+'<small id="saved">本机草稿</small>'+btn('eye','预览','output(true)','push')+'<button class="primary" onclick="exportMenu()">'+icon('share')+'导出</button></div></header><section class="paper"><textarea rows="1" class="title" placeholder="笔记标题"></textarea><div id="body"></div></section><div class="bar">'+btn('image','插入图片','pick()')+'<button onclick="format()">Aa</button><button onclick="mark(1)"><b>B</b></button><button onclick="mark(2)">H₂</button><button onclick="mark(3)">❞</button><button onclick="mark(4)">─</button>'+btn('folder','文件夹','chooseFolder()')+'</div>'
 $('.title').value=n.title;$('.title').oninput=e=>{n.title=e.target.value;resize();save()}
 renderBody();stylePaper();scrollTo(0,0)
}
function chooseFolder(){modal('笔记文件夹','<input class="field" id="category" maxlength="24" value="'+esc(n.folder)+'"><button class="primary" onclick="setFolder()">保存</button>'+folders().map((f,j)=>'<button onclick="setFolder('+j+')">'+esc(f)+'</button>').join(''))}
function setFolder(j){n.folder=j==null?$('#category').value.trim()||'未分类':folders()[j];save();panel.close()}
function back(){if(!n.title&&!n.body[0]&&n.body.length===1){write([n],true);notes.splice(notes.indexOf(n),1)}filter=0;folder=q='';home()}
function renderBody(){
 const box=$('#body');box.replaceChildren()
 n.body.forEach((v,i)=>{
 if(typeof v==='string'){
 let t=document.createElement('textarea');t.rows=1;t.id='t'+i;t.value=v;t.placeholder=i?'继续写…':'写下此刻的想法…'
 t.onfocus=()=>block=i;t.oninput=()=>{n.body[i]=t.value;resize();save()}
 t.onpaste=e=>{if(e.clipboardData.files.length){e.preventDefault();insert([...e.clipboardData.files])}}
 box.append(t)
 }else{let fig=document.createElement('figure');fig.innerHTML='<img src="'+esc(v.src)+'">'+btn('close','删除图片','removePic('+i+')');box.append(fig)}
 });resize()
}
function stylePaper(){let [,bg,color]=themes[n.theme];Object.assign($('.paper').style,{background:bg,color,fontSize:n.size+'px',lineHeight:n.lh,fontFamily:n.serif?'var(--serif)':'inherit',paddingInline:n.pad+'px'});resize()}
function mark(type){
 let t=$('#t'+block),a=t.selectionStart,b=t.selectionEnd
 if(type===1)t.setRangeText('**'+(t.value.slice(a,b)||'重点')+'**',a,b,'end')
 else if(type===4)t.setRangeText('\n---\n',a,b,'end')
 else {let p=t.value.slice(0,a).lastIndexOf('\n')+1;t.setRangeText(type===2?'## ':'> ',p,p,'end')}
 t.focus();if(type===1&&a===b)t.setSelectionRange(a+2,a+4);t.oninput()
}
function removePic(i){if(confirm('从文章移除这张图片？')){n.body.splice(i-1,3,n.body[i-1]+'\n'+n.body[i+1]);block=i-1;renderBody();save()}}
function pick(){$('#files').click()}
function loadImage(src){return new Promise((ok,no)=>{let im=new Image;im.onload=()=>ok(im);im.onerror=no;im.src=src})}
$('#files').onchange=e=>{insert([...e.target.files]);e.target.value=''}
async function insert(files){
 let note=n,i=block,t=$('#t'+i),pos=t.selectionStart,parts=[t.value.slice(0,pos)]
 try{for(let file of files){let url=URL.createObjectURL(file),im=await loadImage(url);URL.revokeObjectURL(url)
 let scale=Math.min(1,2400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*scale;c.height=im.height*scale
 let g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height)
 parts.push({src:c.toDataURL('image/jpeg',.9)},'');c.width=0}
 if(n!==note||t.value!==n.body[i]||!t.isConnected)return
 parts[0]=t.value.slice(0,pos);parts[parts.length-1]=t.value.slice(pos);n.body.splice(i,1,...parts);block=i+parts.length-1;renderBody();save();$('#t'+block).focus()
 }catch{toast('图片无法读取，请尝试 JPEG 或 PNG')}}
function format(){
 modal('文章排版','<div class="themes">'+themes.map(([title,bg,color],i)=>'<button class="'+(n.theme===i?'chosen':'')+'" style="background:'+bg+';color:'+color+'" onclick="n.theme='+i+';stylePaper();save();format()">'+title+'</button>').join('')+'</div>'+fontPicker()+''+[['字号','size',14,24,1],['行距','lh',1.3,2.4,.05],['页边距','pad',12,48,2]].map(([l,k,a,b,s])=>'<label>'+l+'<input type="range" min="'+a+'" max="'+b+'" step="'+s+'" value="'+n[k]+'" oninput="adjust(\''+k+'\',this)"><small>'+n[k]+'</small></label>').join('')+'<label>文末署名<input placeholder="可选" maxlength="36" value="'+esc(n.by)+'" oninput="n.by=this.value;save()"></label><p>支持 **粗体**、## 小标题、&gt; 引用和 --- 分隔线。轻点眼睛查看排版效果。</p><button class="primary" onclick="panel.close()">完成</button>');showSample()
}
function adjust(k,t){n[k]=+t.value;t.nextElementSibling.textContent=t.value;stylePaper();save()}
