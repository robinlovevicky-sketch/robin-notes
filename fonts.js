const faces={
 system:['系统黑体','-apple-system,"PingFang SC","Microsoft YaHei",sans-serif'],
 song:['宋体 / 衬线','"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif'],
 han:['思源黑体','RNBookSans,sans-serif','han'],
 kai:['霞鹜文楷','RNWenKai,serif','kai'],
 yahei:['微软雅黑','"Microsoft YaHei","Microsoft YaHei UI",RNBookSans,sans-serif','han','优先使用本机微软雅黑，未安装时显示思源黑体。'],
 ping:['苹方','"PingFang SC",RNBookSans,sans-serif','han','优先使用本机苹方，未安装时显示思源黑体。'],
 kaiti:['楷体','"Kaiti SC","STKaiti","KaiTi",RNWenKai,serif','kai','优先使用本机楷体，未安装时显示霞鹜文楷。']
}
const chosen=()=>typeof n.fontKey==='string'&&Object.hasOwn(faces,n.fontKey)?n.fontKey:(n.serif?'song':'system')
const font=()=>faces[chosen()][1]
function fontPicker(){
 return '<label>文章字体<select id="typeface" onchange="changeFace(this.value)">'+Object.entries(faces).map(([k,f])=>'<option value="'+k+'" '+(chosen()===k?'selected':'')+'>'+f[0]+'</option>').join('')+'</select></label><div id="typeSample">山色入卷，落笔成诗</div><small id="fontHint"></small>'
}
function changeFace(k){n.fontKey=k;n.serif=k==='song';stylePaper();showSample();save()}
function showSample(){
 const [,bg,color]=themes[n.theme],hint=$('#fontHint')
 Object.assign($('#typeSample').style,{fontFamily:font(),background:bg,color})
 hint.textContent=faces[chosen()][3]||''
}
async function readyFace(){
 const family=faces[chosen()][2]
 if(!family)return
 const matched=await document.fonts.load('400 20px '+(family==='han'?'RNBookSans':'RNWenKai'),'山')
 if(!matched.length)throw Error('font')
}
async function htmlFace(){
 const family=faces[chosen()][2]
 if(!family)return ''
 const [res,lic]=await Promise.all([fetch(family+'.woff2'),fetch(family+'-license.txt')])
 if(!res.ok||!lic.ok)throw Error('font')
 const data=await new Promise(asyncDone=>{let fr=new FileReader;fr.onload=()=>asyncDone(fr.result);fr.onerror=()=>asyncDone('');res.blob().then(b=>fr.readAsDataURL(b)).catch(()=>asyncDone(''))})
 if(!data)throw Error('font')
 return '/* '+(await lic.text()).replaceAll('*/','* /')+' */ @font-face{font-family:'+(family==='han'?'RNBookSans':'RNWenKai')+';src:url('+data+') format("woff2")}'
}
