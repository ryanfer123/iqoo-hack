(()=>{
const el=id=>document.getElementById(id), board=el('surface'), ctx=board.getContext('2d'), camera=el('lens').getContext('2d')
ctx.scale(2,2)
const lessons=[
 ['Check','2(x + 3) = 14','2x + 3 = 14','The second line misses a factor of 2.'],
 ['Graph','y = x² − 4','','The curve crosses at −2 and 2.'],
 ['Solve','5x − 3 = 12','','Add 3 to both sides, then divide by 5.'],
 ['Ask','2(x + 3) = 14','','“Can you explain this with rupees?”'],
 ['3D graph','z = x² − y²','','Drag the surface to change the viewing angle.'],
 ['Pendulum','Pendulum sketch','','Trace a longer string for a slower swing.']
]
const ink='#20221d',blue='#214fab',orange='#e95721'
let lesson=0,stage,strokes,pen,turn=0,angle=0,raf,timer,start=0,length=1,language=0,answer=false
function line(points,color=ink,w=3){
 ctx.beginPath();ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=w
 points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()
}
function dot(x,y,r,color){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=color;ctx.fill()}
function label(s,x,y,size=37,color=ink,font='H'){
 ctx.fillStyle=color;ctx.font=size+'px '+font+',sans-serif';ctx.fillText(s,x,y,320)
}
function project(t){
 line([[351,38],[351,382]],'#cee0f7',2)
 label('PROJECTED',380,61,19,blue,'D')
 if(lesson===0){
  ctx.strokeStyle=orange;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(178,239,145,46,-.045,0,7);ctx.stroke()
  if(answer){['2x + 6 = 14','2x = 8','x = 4'].forEach((s,i)=>label(s,388,146+i*80,48,blue))}
  else if(language){label('आपने x को दोगुना किया।',375,164,29,blue,'sans-serif');label('तो 3 का क्या होगा?',375,225,29,blue,'sans-serif')}
  else{label('You doubled x.',380,150,40,blue);label('What happens',380,218,40,blue);label('to the 3?',380,274,40,blue)}
 }else if(lesson===1){
  line([[380,220],[690,220]]);line([[535,87],[535,353]])
  line(Array.from({length:101},(_,i)=>{const x=(i-50)*.06;return [535+x*46,220-24*(x*x-4)]}),orange,5)
  for(const n of [-2,2]){dot(535+n*46,220,9,ink);dot(535+n*46,220,6,'#ffda53');label(n,520+n*46,264,30,blue)}
  label('x = −2 or 2',425,385,35,blue)
 }else if(lesson===2){
  ['5x = 12 + 3','5x = 15','x = 15 ÷ 5','x = 3'].forEach((s,i)=>label(s,381,135+i*72,44,blue))
 }else if(lesson===3){
  label('Two notebooks',380,118,36,blue);label('Each costs x rupees.',380,173,30,blue,'D');label('Each cover costs ₹3.',380,218,28,blue,'D')
  label('2(x + 3) = 2x + 6',379,295,36,orange);label('Both covers cost ₹6.',380,357,28,blue,'D')
 }else if(lesson===4){
  for(let k=0;k<2;k++)for(let a=-1;a<1.01;a+=.1){
   let pts=[]
   for(let b=-1;b<1.01;b+=.05){const [x,y]=k?[a,b]:[b,a],c=Math.cos(angle),s=Math.sin(angle)
    pts.push([531+106*(x*c-y*s),214+42*(x*s+y*c)-85*(x*x-y*y)])}
   line(pts,k?blue:orange,1.7)
  }
  label('Drag to rotate',410,390,29,blue,'D')
 }else{
  const a=.32*Math.cos((t-start)/1000*Math.sqrt(9.81/length)),x=528+142*length*Math.sin(a),y=98+142*length*Math.cos(a)
  line([[455,98],[601,98]],ink,6);line([[528,98],[x,y]],blue,4);dot(x,y,19,orange)
  label(Math.round(length*100)+' cm',380,337,29,blue,'D');label('Period '+(2*Math.PI*Math.sqrt(length/9.81)).toFixed(2)+' s',380,383,28,blue,'D')
 }
}
function paint(t=performance.now()){
 ctx.fillStyle='#fffefa';ctx.fillRect(0,0,720,420)
 const [,first,second]=lessons[lesson], guide=stage==='draw'||(stage==='ink'&&strokes.length>0),color=guide?'#c2c5c9':ink
 label(guide?'TRACE HERE':'MARKER INK',37,61,19,ink,'D')
 if(guide||!strokes.length){
  if(lesson===5){line([[105,110],[250,110]],color,5);line([[175,110],[225,270]],color,4);dot(225,270,18,color)}
  else{label(first,42,second?156:210,48,color);if(second)label(second,43,253,48,color)}
 }
 for(const path of strokes)line(path,ink,4)
 if(stage==='show')project(t)
 else if(stage==='scanning')label('Scanning…',402,213,40,blue)
 else if(stage==='review'){label('Teacher review',386,191,31,blue,'D');label('Waiting to project',386,245,30,blue)}
 else{label('Projection area',385,204,31,'#989991','D');label('Projector off',412,249,28,'#737574')}
 camera.drawImage(board,0,0,720,420)
 if(stage==='show'&&lesson===5){cancelAnimationFrame(raf);raf=requestAnimationFrame(paint)}
}
function action(name,fn,primary=false){
 const btn=document.createElement('button');btn.textContent=name;btn.onclick=fn
 if(primary)btn.className='advance'
 el('commands').append(btn)
}
function state(next){
 clearTimeout(timer);cancelAnimationFrame(raf);stage=next;pen=null
 const [name,first,second,info]=lessons[lesson],out=el('readout')
 el('commands').replaceChildren();el('beam').hidden=stage!=='scanning'
 el('studio').classList.toggle('lit',stage==='show')
 board.style.cursor=stage==='draw'?'crosshair':stage==='show'&&lesson===4?'grab':'default'
 board.style.touchAction=stage==='draw'||stage==='show'&&lesson===4?'none':'auto'
 el('tip').textContent='The projector stays off until you approve the example.'
 function message(title,body,instruction){out.replaceChildren();const strong=document.createElement('strong');strong.textContent=title;out.append(strong,body);el('instruction').textContent=instruction}
 if(stage==='draw'){
  message('Board in view','The camera preview follows your marker.','1. Trace the grey guide or load the sample.')
  action('Use sample',()=>{strokes=[];state('ink')},true)
 }else if(stage==='ink'){
  message('Ink captured','Ready to scan this lesson’s sample.','2. Scan the writing on the board.')
  action('Scan board',scan,true)
 }else if(stage==='scanning'){
  message('Scanning…','Matching the preset example.','Simulating handwriting recognition.')
  timer=setTimeout(()=>state('review'),850)
 }else if(stage==='review'){
  message('Sample reading',first+(second?' → '+second:'')+(lesson===3?'  '+info:''),'3. Check the sample before projecting.')
  el('tip').textContent='This uses a preset reading. If your drawing differs, use the sample ink.'
  action('Use sample ink',()=>{strokes=[];length=1;state('review')})
  action(['Project hint','Project graph','Show steps','Play voice example','Project surface','Start swing'][lesson],()=>{
   if(lesson===3&&'speechSynthesis' in window){const voice=new SpeechSynthesisUtterance(info);voice.lang='en-IN';speechSynthesis.speak(voice)}
   start=performance.now();state('show')
  },true)
 }else{
  message('Projector on',info,'4. Explore the result or try another lesson.')
  el('tip').textContent=['Can you fix the second line before revealing the answer?','Where does the curve meet the horizontal axis?','Try substituting 3 in the original equation.','Sample voice question and projected response.','Drag across the board to rotate the saddle.','Compare the time for one complete swing.'][lesson]
  if(!lesson){
   if(!answer)action(language?'English':'हिन्दी',()=>{language=1-language;state('show')})
   action(answer?'Show hint':'Show correction',()=>{answer=!answer;state('show')})
  }
  if(lesson===4)action('Rotate 45°',()=>{angle+=Math.PI/4;paint()})
  if(lesson===5)action(length>.75?'Shorten to 50 cm':'Extend to 100 cm',()=>{length=length>.75?.5:1;start=performance.now();state('show')})
  action('Next lesson →',()=>reset((lesson+1)%lessons.length),true)
 }
 paint()
}
function scan(){
 if(lesson===5&&strokes.length){
 const ys=strokes.flat().map(p=>p[1]);length=Math.max(.3,Math.min(1.3,(Math.max(...ys)-Math.min(...ys))/160))}
 state('scanning')
}
function reset(i){
 lesson=i;strokes=[];language=0;answer=false;length=1;angle=.55
 Array.from(el('lessons').children).forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
 state('draw')
}
function position(e){const r=board.getBoundingClientRect();return [(e.clientX-r.left)*720/r.width,(e.clientY-r.top)*420/r.height]}
board.onpointerdown=e=>{
 if(!e.isPrimary)return
 if(stage==='show'&&lesson===4){turn=e.clientX;pen=e.pointerId}
 else if((stage==='draw'||stage==='ink')&&position(e)[0]<350){
  if(stage==='ink'&&!strokes.length)state('draw')
  const [x,y]=position(e);strokes.push([[x,y],[x+.1,y]]);pen=e.pointerId
 }else return
 board.setPointerCapture(pen);paint()
}
board.onpointermove=e=>{
 if(e.pointerId!==pen)return
 if(stage==='show'){angle+=(e.clientX-turn)*.018;turn=e.clientX}
 else{const [x,y]=position(e);strokes.at(-1).push([Math.max(8,Math.min(340,x)),Math.max(75,Math.min(405,y))])}
 paint()
}
board.onpointerup=board.onpointercancel=e=>{
 if(pen!==e.pointerId)return
 pen=null
 if(stage==='draw'||stage==='ink'){
  if(stage==='draw'){
   el('commands').firstChild.classList.remove('advance')
   action('Scan board',scan,true)
   el('instruction').textContent='2. Finish tracing, then scan the board.'
  }
  stage='ink';el('readout').innerHTML='<strong>Ink captured</strong>Finish tracing or scan the sample.';paint()
 }
}
lessons.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>reset(i);el('lessons').append(b)})
el('wipe').onclick=()=>reset(lesson)
reset(0);document.fonts.ready.then(()=>paint())
})()
