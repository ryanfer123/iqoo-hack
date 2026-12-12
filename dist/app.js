const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const icons={
'Move':'M5 3L20 13L13 14L10 21Z',
'Pen':'M4 15L16 3Q18 1 21 5L8 19L3 21Z M14 5L18 9 M3 21L8 19',
'Highlighter':'M3 19L6 16L10 20L8 22H3Z M6 16L6 13L17 2L23 8L12 19H10Z M9 10L15 16',
'Eraser':'M3 13L13 3Q14 2 15 3L21 9Q22 10 21 11L11 21H8L3 16Q2 15 3 13 M7 9L16 18M11 21H22',
'Text':'M4 7V4H20V7M12 4V20M8 20H16',
'Rectangle':'M4 4H20V20H4Z',
'Arrow':'M4 20L20 4M8 4H20V16',
'Clear annotations':'M3 6H21M9 6V3H15V6M6 6L7 21H17L18 6M10 10V17M14 10V17',
'Undo':'M9 5L3 11L9 17M3 11H14Q21 11 21 19',
'Redo':'M15 5L21 11L15 17M21 11H10Q3 11 3 19',
'Zoom in':'M5 12H19M12 5V19','Zoom out':'M5 12H19',
'Fit board':'M3 9V4H8M16 4H21V9M21 15V20H16M8 20H3V15',
'Device setup':'M7 2H17Q19 2 19 4V20Q19 22 17 22H7Q5 22 5 20V4Q5 2 7 2M11 18H13',
'Present':'M2 4H22M4 4V16H20V4M12 16V21M8 22L12 19L16 22',
'Reset':'M4 11A8 8 0 1 1 6 18M4 5V11H10',
'Simulation':'M2 12H6L10 3L14 21L18 12H22',
'Play':'M6 3L21 12L6 21Z','Pause':'M6 4H9V20H6ZM15 4H18V20H15Z',
'Boards':'M6 9L12 15L18 9','Saved':'M6 18A5 5 0 0 1 5 8A7 7 0 0 1 18 8A5 5 0 0 1 18 18H6M9 12L11 14L15 10'}
function icon(name){return '<svg width="21" height="21" viewBox="0 0 24 24" fill="'+(['Play','Pause'].includes(name)?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'}
function button(parent,name,fn,html=icon(name)){let b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);b.innerHTML=html;b.onclick=fn;$(parent).append(b);return b}
for(let [s,n] of [['#setup','Device setup'],['#present','Present'],['#reset','Reset'],['#wave','Simulation']]){$(s).insertAdjacentHTML('afterbegin',icon(n));$(s).title=n}
let angle=$('#angle'),speed=$('#speed'),gravity=$('#gravity'),play=$('#play'),art=$('#art'),canvas=$('canvas'),ctx=canvas.getContext('2d'),dialog=$('dialog')
let blank=false,progress=0,running=false,last=0,time,ball,trajectory,zoom=1,dx=0,dy=0
function caption(x,y,t,c='#202328',size=32,rotate=0){return `<text x="${x}" y="${y}" transform="rotate(${rotate} ${x} ${y})" fill="${c}" font-family="Ink" font-size="${size}">${t}</text>`}
function path(d,c='#222529',w=3,dash=''){return `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`}
function vector(x,y,X,Y,c,w=3){let a=Math.atan2(Y-y,X-x);return path(`M${x} ${y}L${X} ${Y}l${-13*Math.cos(a-.5)} ${-13*Math.sin(a-.5)}M${X} ${Y}l${-13*Math.cos(a+.5)} ${-13*Math.sin(a+.5)}`,c,w)}
function render(){
 progress=0;stop()
 let a=angle.value*Math.PI/180,v=+speed.value,g=+gravity.value,h=(v*Math.sin(a))**2/(2*g),r=v*v*Math.sin(2*a)/g
 time=2*v*Math.sin(a)/g
 all('output').forEach((o,i)=>{let e=i?speed:angle;o.textContent=e.value+(i?' m/s':'°');e.style.setProperty('--fill',100*(e.value-e.min)/(e.max-e.min)+'%')})
 all('.stats b').forEach((b,i)=>b.textContent=[r,h,time][i].toFixed(i===2?2:1)+(i===2?' s':' m'))
 let orange='#fa6026',blue='#2863d5',green='#07885e',x=105,y=504,scale=Math.min(665/r,316/h)*Math.min(1,Math.max(.42,Math.sqrt(v/20)*Math.pow(9.81/g,.25))),W=r*scale,H=h*scale,M=x+W/2,E=x+W,T=y-H
 trajectory=t=>[x+W*t,y-4*H*t*(1-t)]
 let html=`<defs><radialGradient id="orb" cx=".34" cy=".25" r=".76"><stop stop-color="#ffbb69"/><stop offset=".55" stop-color="#ff792e"/><stop offset="1" stop-color="#e9480a"/></radialGradient></defs>`
 html+=caption(54,87,'Projectile motion','#202328',61,-3)+path('M58 103 Q214 81 410 87 M118 104Q242 90 368 92',orange,4)
 html+=caption(555,83,'R =  v₀² sin(2θ)',blue,37,-2)+path('M615 92L797 86',blue,2)+caption(691,121,'g',blue,36)
 html+=path(`M${M} ${T} V504`,'#959da3',2,'6 8')+vector(73,504,842,504)+vector(105,531,105,151)+caption(68,153,'y',undefined,34)+caption(846,518,'x',undefined,34)
 html+=path(`M105 504Q${M} ${y-2*H} ${E} 504`,orange,4.5,'10 11')
 for(let t of [.25,.5,.75,1]){let [X,Y]=trajectory(t);html+=`<circle cx="${X}" cy="${Y}" r="12" fill="#ffd9bd" stroke="#fa6026" stroke-width="2.5"/>`}
 let ax=105+137*Math.cos(a),ay=504-137*Math.sin(a)
 html+=vector(105,504,ax,ay,blue,4)+caption(ax-43,ay-12,'v₀',blue,35)+path(`M169 504A64 64 0 0 0 ${105+64*Math.cos(a)} ${504-64*Math.sin(a)}`,blue,2.6)+caption(180,499-76*Math.sin(a/2),angle.value+'°',blue,29)
 html+=caption(M+45,T-40,'Max height',green,33,-4)+path(`M${M+60} ${T-33}q-27 0 -42 23l3 -13m-3 13l14 -3`,green,2.7)
 html+=vector(734,215,734,295,green,3.5)+caption(750,259,'g',green,37)
 html+=path(`M105 533v36M${E} 533v36`,blue,2)+vector(M,552,106,552,blue,2.5)+vector(M,552,E-1,552,blue,2.5)+caption(M-42,594,'Range',blue,34,-2)
 html+='<g id="ball"><circle r="17" fill="url(#orb)" stroke="#df490c" stroke-width="2"/><path d="M-10 -6Q-7 -11 -2 -11" fill="none" stroke="white" opacity=".72" stroke-width="3" stroke-linecap="round"/></g>'
 art.innerHTML=blank?'':html;ball=$('#ball');position()
}
function position(){if(ball)ball.setAttribute('transform','translate('+trajectory(progress)+')')}
function stop(){running=false;play.innerHTML=icon('Play')+(progress>0&&progress<1?'Resume':'Run simulation')}
function tick(now){if(!running)return;progress=Math.min(1,progress+(now-last)/1000/time);last=now;position();if(progress===1){if(document.body.classList.contains('present'))progress=0;else stop()}}
setInterval(()=>tick(performance.now()),16)
play.onclick=()=>{if(running)return stop();if(progress===1)progress=0;running=true;last=performance.now();play.innerHTML=icon('Pause')+'Pause'}
for(let e of [angle,speed,gravity])e.oninput=()=>{render();save()}
$('#reset').onclick=()=>{angle.value=45;speed.value=20;gravity.value=9.81;render();save()}
let pages=[[],[]],redo=[],tool='Pen',color='#222529',current,start
const strokes=()=>pages[+blank]
function save(){try{localStorage.setItem('chalkboard1',JSON.stringify([pages,angle.value,speed.value,gravity.value,blank]));$('#saved').innerHTML=icon('Saved')+'Saved locally'}catch{$('#saved').textContent='Save unavailable'}}
function draw(){
 ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,900,680)
 for(let s of [...strokes(),current].filter(Boolean)){
 if(s.clear){ctx.clearRect(0,0,900,680);continue}
 ctx.save();ctx.beginPath();ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=ctx.fillStyle=s.c;ctx.lineWidth=3.5
 let [x,y]=s.p[0],[X,Y]=s.p.at(-1)
 if(s.t==='Highlighter'){ctx.globalAlpha=.3;ctx.lineWidth=21}
 if(s.t==='Eraser'){ctx.globalCompositeOperation='destination-out';ctx.lineWidth=27}
 if(s.t==='Text'){ctx.font='32px Ink';ctx.fillText(s.text,x,y)}
 else if(s.t==='Rectangle')ctx.strokeRect(x,y,X-x,Y-y)
 else if(s.t==='Arrow'){let a=Math.atan2(Y-y,X-x);ctx.moveTo(x,y);ctx.lineTo(X,Y);for(let o of [-.5,.5]){ctx.moveTo(X,Y);ctx.lineTo(X-16*Math.cos(a+o),Y-16*Math.sin(a+o))}}
 else{ctx.moveTo(x,y);for(let p of s.p)ctx.lineTo(...p);ctx.lineTo(X+.01,Y)}
 ctx.stroke();ctx.restore()
 }
 undoB.disabled=!strokes().length;redoB.disabled=!redo.length
}
function commit(s){strokes().push(s);redo=[];current=null;draw();save()}
function point(e){let b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*900/b.width,(e.clientY-b.top)*680/b.height]}
canvas.onpointerdown=e=>{
 if(start||current)return
 canvas.setPointerCapture(e.pointerId)
 if(tool==='Move'){start=[e.clientX-dx,e.clientY-dy];return}
 let s={t:tool,c:color,p:[point(e)]}
 if(tool==='Text'){let text=prompt('Add a note');if(text)commit({...s,text});return}
 current=s;draw()
}
canvas.onpointermove=e=>{if(start){dx=e.clientX-start[0];dy=e.clientY-start[1];transform()}else if(current){current.p.push(point(e));draw()}}
canvas.onlostpointercapture=()=>{start=null;if(current)commit(current)}
function select(t){tool=t;all('#tools button').forEach(b=>b.classList.toggle('active',b.title===t));canvas.style.cursor=t==='Move'?'grab':t==='Text'?'text':'crosshair'}
Object.keys(icons).slice(0,8).forEach((n,i)=>{if([1,4,7].includes(i))$('#tools').insertAdjacentHTML('beforeend','<div class=line></div>');button('#tools',n,()=>{if(i===7){if(strokes().length)commit({t:'Eraser',p:[[0,0],[0,0]],clear:true,c:color})}else select(n)})})
const undoB=button('#history','Undo',()=>{redo.push(strokes().pop());draw();save()}),redoB=button('#history','Redo',()=>{strokes().push(redo.pop());draw();save()})
;['#222529','#fa6026','#306ced','#0a9b70','#9260de','#f5b425'].forEach((c,i)=>{let b=button('#palette',['Black','Orange','Blue','Green','Purple','Yellow'][i],()=>{color=c;all('#palette button').forEach(e=>e.classList.toggle('selected',e===b));if(['Move','Eraser'].includes(tool))select('Pen')},'<i style="--c:'+c+'"></i>');if(!i)b.className='selected'})
function transform(){$('#sheet').style.transform=`translate(${dx}px,${dy}px) scale(${zoom})`;$('#percent').textContent=Math.round(zoom*100)+'%'}
function fit(){dx=dy=0;zoom=1;transform()}
button('#zoom','Zoom out',()=>{zoom=Math.max(.5,zoom-.25);transform()})
button('#zoom','Reset zoom',fit,'100%').id='percent'
button('#zoom','Zoom in',()=>{zoom=Math.min(3,zoom+.25);transform()})
button('#zoom','Fit board',fit)
function modal(title,html){$('dialog h2').textContent=title;$('#content').innerHTML=html;dialog.showModal()}
$('#setup').onclick=()=>modal('Device setup','<p>Open SlateWise on your iQOO 16. Use the phone’s screen casting controls with a compatible projector or display receiver.</p><p>Choose Present to hide the controls. Press Escape or tap Exit presentation to return.</p><p>This web demo uses touch or a mouse. Physical marker tracking and camera calibration are still in development.</p>')
function loadBoard(){document.body.classList.toggle('blank',blank);$('#lesson').innerHTML=(blank?'Blank board':'Projectile motion')+icon('Boards');redo=[];fit();render();draw();save()}
$('#lesson').onclick=()=>{modal('Boards','<p>Choose a board or save an image of this one.</p>');['Projectile motion','Blank board'].forEach((n,i)=>button('#content',n,()=>{blank=!!i;loadBoard();dialog.close()},n));button('#content','Export PNG',exportBoard,'Export PNG')}
async function exportBoard(){
 dialog.close();let out=document.createElement('canvas');out.width=1800;out.height=1360;let c=out.getContext('2d');c.fillStyle='white';c.fillRect(0,0,1800,1360)
 if(!blank){let font=await (await fetch('Caveat_700Bold.ttf')).blob(),reader=new FileReader();let data=await new Promise(resolve=>{reader.onload=()=>resolve(reader.result);reader.readAsDataURL(font)})
 let img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1360" viewBox="0 0 900 680"><style>@font-face{font-family:Ink;src:url('+data+')}</style>'+art.innerHTML+'</svg>');await img.decode();c.drawImage(img,0,0)}
 c.drawImage(canvas,0,0);let a=document.createElement('a');a.download='SlateWise.png';a.href=out.toDataURL();a.click()
}
$('#present').onclick=()=>{fit();document.body.classList.add('present');if(!blank&&!running)play.click();document.documentElement.requestFullscreen?.().catch(()=>{})}
function leave(){document.body.classList.remove('present');stop();if(document.fullscreenElement)document.exitFullscreen()}
$('#exit').onclick=leave;document.onfullscreenchange=()=>{if(!document.fullscreenElement)leave()}
document.onkeydown=e=>{if(e.key==='Escape')leave();if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();(e.shiftKey?redoB:undoB).click()}}
try{let data=JSON.parse(localStorage.getItem('chalkboard1'));if(data)[pages,angle.value,speed.value,gravity.value,blank]=data}catch{}
select('Pen');loadBoard();document.fonts.ready.then(draw)
