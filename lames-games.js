(()=>{
'use strict';
const $=s=>document.querySelector(s), stage=()=>$('#lamesGameStage'), grid=()=>$('#lamesGamesGrid');
let playedCount=+(localStorage.getItem('lames-games-played')||0),winCount=+(localStorage.getItem('lames-games-won')||0),cleanup=null;
const catalog=[
 ['2048','2048','ادمج الأرقام واصل إلى 2048.'],
 ['memory','◈','طابق 8 أزواج بأقل عدد من المحاولات.'],
 ['tic','×','إكس أو للاعبين مع نتائج وتعادل.'],
 ['domino','▰','28 قطعة دومينو، سحب وتمرير وحساب نقاط.'],
 ['snake','⌁','اجمع النقاط وتجنب الاصطدام.'],
 ['quiz','؟','10 أسئلة في كل جولة ونظام نقاط.']
];
function stats(){if($('#lgPlayed'))$('#lgPlayed').textContent=playedCount;if($('#lgWins'))$('#lgWins').textContent=winCount}
function record(win){playedCount++;if(win)winCount++;localStorage.setItem('lames-games-played',playedCount);localStorage.setItem('lames-games-won',winCount);stats()}
function render(){grid().innerHTML=catalog.map(x=>"<article class='lames-game-card'><div><div class='lames-game-icon'>"+x[1]+"</div><h3>"+(x[0]==='2048'?'2048':({'memory':'تحدي الذاكرة','tic':'إكس أو','domino':'الدومينو','snake':'الثعبان','quiz':'تحدي المعلومات'}[x[0]]))+"</h3><p>"+x[2]+"</p></div><button class='lames-game-play' data-lames-play='"+x[0]+"'>ابدأ اللعب</button></article>").join('')}
function shell(title,desc,extra){if(cleanup){cleanup();cleanup=null}stage().hidden=false;stage().innerHTML="<div class='lames-stage-head'><div><span class='lames-games-kicker'>LAMES ARCADE</span><h2>"+title+"</h2><div class='lg-muted'>"+desc+"</div></div><div class='lames-stage-actions'>"+(extra||'')+"<button class='lames-game-btn alt' data-lg-back>العودة للألعاب</button></div></div><div id='lgBody'></div>";stage().scrollIntoView({behavior:'smooth',block:'start'});}
function back(){if(cleanup){cleanup();cleanup=null}stage().hidden=true;stage().innerHTML=''}
function start(id){if(id==='2048')g2048();if(id==='memory')memory();if(id==='tic')tic();if(id==='domino')domino();if(id==='snake')snake();if(id==='quiz')quiz()}
function g2048(){
 shell('2048','استخدم الأسهم أو WASD أو اسحب على الموبايل.','<button class="lames-game-btn" id="lgRestart">لعبة جديدة</button>');
 const body=$('#lgBody');body.innerHTML="<div class='lg-scoreline'><span>النقاط: <b id='lgScore'>0</b></span><span>أفضل: <b id='lgBest'>0</b></span><span id='lgState'>استمر حتى 2048</span></div><div class='lg-board lg-2048' id='lg2048'></div><p class='lg-hint' id='lgHint'></p>";
 let a=Array(16).fill(0),score=0,best=+(localStorage.getItem('lames-2048-best')||0),won=false,over=false,recorded=false;
 function add(){let z=a.map((v,i)=>v?null:i).filter(x=>x!==null);if(z.length)a[z[Math.random()*z.length|0]]=Math.random()<.9?2:4}
 function draw(){$('#lg2048').innerHTML=a.map(v=>"<div class='lg-2048-cell "+(v?'filled':'')+"' data-v='"+v+"'>"+(v||'')+"</div>").join('');$('#lgScore').textContent=score;$('#lgBest').textContent=best;$('#lgState').textContent=over?'انتهت اللعبة':won?'وصلت إلى 2048':'استمر حتى 2048'}
 function canMove(){for(let r=0;r<4;r++)for(let c=0;c<4;c++){let i=r*4+c;if(!a[i]||(c<3&&a[i]===a[i+1])||(r<3&&a[i]===a[i+4]))return true}return false}
 function move(d){if(over)return;let old=a.join(','),gain=0;for(let n=0;n<4;n++){let ids=d==='left'?[0,1,2,3].map(i=>n*4+i):d==='right'?[3,2,1,0].map(i=>n*4+i):d==='up'?[0,1,2,3].map(i=>i*4+n):[3,2,1,0].map(i=>i*4+n);let v=ids.map(i=>a[i]).filter(Boolean);for(let i=0;i<v.length-1;i++)if(v[i]===v[i+1]){v[i]*=2;gain+=v[i];v.splice(i+1,1)}v=v.concat(Array(4-v.length).fill(0));ids.forEach((id,i)=>a[id]=v[i])}if(old===a.join(','))return;score+=gain;best=Math.max(best,score);localStorage.setItem('lames-2048-best',best);if(a.includes(2048)&&!won){won=true;$('#lgHint').textContent='وصلت إلى 2048! تقدر تكمل.';if(!recorded){record(true);recorded=true}}add();over=!canMove();draw();if(over){$('#lgHint').textContent='لا توجد حركات أخرى. ابدأ لعبة جديدة.';if(!recorded){record(false);recorded=true}}}
 const key=e=>{let d={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down'}[e.key];if(d){e.preventDefault();move(d)}};
 let sx=0,sy=0;const ts=e=>{sx=e.changedTouches[0].clientX;sy=e.changedTouches[0].clientY},te=e=>{let dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<25)return;move(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))};
 function reset(){a.fill(0);score=0;won=false;over=false;recorded=false;add();add();draw();$('#lgHint').textContent=''}
 window.addEventListener('keydown',key);body.addEventListener('touchstart',ts,{passive:true});body.addEventListener('touchend',te,{passive:true});$('#lgRestart').onclick=reset;reset();cleanup=()=>{window.removeEventListener('keydown',key);body.removeEventListener('touchstart',ts);body.removeEventListener('touchend',te)}
}
function memory(){
 shell('تحدي الذاكرة','اقلب البطاقات وطابق 8 أزواج.','<button class="lames-game-btn" id="lgRestart">إعادة اللعب</button>');
 const body=$('#lgBody');body.innerHTML="<div class='lg-scoreline'><span>الأزواج: <b id='lgPairs'>0/8</b></span><span>المحاولات: <b id='lgTries'>0</b></span><span>الوقت: <b id='lgTime'>0:00</b></span></div><div class='lg-memory' id='lgMemory'></div><p class='lg-hint' id='lgHint'></p>";
 let timer=null,seconds=0,tries=0,opened=[],matched=[],locked=false,values=[];
 function draw(){$('#lgMemory').innerHTML=values.map((v,i)=>"<button class='lg-memory-card "+(opened.includes(i)?'revealed ':'')+(matched.includes(i)?'matched':'')+"' data-mi='"+i+"' "+(matched.includes(i)?'disabled':'')+">"+(opened.includes(i)||matched.includes(i)?v:'؟')+"</button>").join('');$('#lgPairs').textContent=matched.length/2+'/8';$('#lgTries').textContent=tries}
 function reset(){if(timer)clearInterval(timer);seconds=0;tries=0;opened=[];matched=[];locked=false;values=['♥','♥','★','★','☾','☾','✿','✿','◆','◆','♫','♫','☀','☀','♛','♛'].sort(()=>Math.random()-.5);$('#lgTime').textContent='0:00';$('#lgHint').textContent='';draw();timer=setInterval(()=>{seconds++;$('#lgTime').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')},1000)}
 $('#lgMemory').onclick=e=>{let b=e.target.closest('[data-mi]');if(!b||locked)return;let i=+b.dataset.mi;if(opened.includes(i)||matched.includes(i))return;opened.push(i);draw();if(opened.length===2){tries++;locked=true;draw();if(values[opened[0]]===values[opened[1]]){matched.push(...opened);opened=[];locked=false;draw();if(matched.length===16){clearInterval(timer);timer=null;$('#lgHint').textContent='ممتاز! أنهيت اللعبة في '+tries+' محاولة.';record(true)}}else setTimeout(()=>{opened=[];locked=false;draw()},750)}};
 $('#lgRestart').onclick=reset;reset();cleanup=()=>{if(timer)clearInterval(timer);timer=null}
}
function tic(){
 shell('إكس أو','لاعبان على نفس الجهاز. X يبدأ، والفوز بثلاث علامات متتالية.','<button class="lames-game-btn" id="lgRestart">مباراة جديدة</button>');
 const body=$('#lgBody');body.innerHTML="<div class='lg-scoreline'><span>الدور: <b id='lgTurn'>X</b></span><span id='lgResult'>المباراة بدأت</span></div><div class='lg-tic' id='lgTic'></div><div class='lg-scoreline'><span>X: <b id='lgX'>0</b></span><span>O: <b id='lgO'>0</b></span><span>تعادل: <b id='lgD'>0</b></span></div>";
 let board=Array(9).fill(''),turn='X',done=false,scores={X:0,O:0,D:0},wins=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 function draw(){$('#lgTic').innerHTML=board.map((v,i)=>"<button data-ti='"+i+"' "+(v||done?'disabled':'')+">"+v+"</button>").join('');$('#lgTurn').textContent=turn;$('#lgX').textContent=scores.X;$('#lgO').textContent=scores.O;$('#lgD').textContent=scores.D}
 function reset(){board=Array(9).fill('');turn='X';done=false;$('#lgResult').textContent='المباراة بدأت';draw()}
 $('#lgTic').onclick=e=>{let b=e.target.closest('[data-ti]');if(!b||done)return;let i=+b.dataset.ti;if(board[i])return;board[i]=turn;let line=wins.find(w=>w.every(k=>board[k]===turn));if(line){done=true;scores[turn]++;$('#lgResult').textContent='الفائز: '+turn;record(true)}else if(board.every(Boolean)){done=true;scores.D++;$('#lgResult').textContent='تعادل';record(false)}else{turn=turn==='X'?'O':'X';$('#lgResult').textContent='المباراة مستمرة'}draw()};
 $('#lgRestart').onclick=reset;reset()
}
function domino(){
 shell('الدومينو','لاعبان بالتبادل. طابق أحد طرفي السلسلة، اسحب إذا لم تجد حركة، ومرّر فقط بعد نفاد المخزن.','<button class="lames-game-btn" id="lgRestart">جولة جديدة</button>');
 const body=$('#lgBody');body.innerHTML="<div class='lg-scoreline'><span>الدور: <b id='lgDomTurn'>اللاعب 1</b></span><span>المخزن: <b id='lgStock'>14</b></span><span>النقاط: <b id='lgDomScore'>0 - 0</b></span></div><div class='lg-prompt'><b>السلسلة</b><div class='lg-domino' id='lgChain'></div></div><div class='lg-prompt'><b>يد اللاعب الحالي</b><div class='lg-hand' id='lgHand'></div></div><div class='lg-scoreline'><span>قطع اللاعب 1: <b id='lgC1'>7</b></span><span>قطع اللاعب 2: <b id='lgC2'>7</b></span></div><div class='lg-center'><button class='lames-game-btn' id='lgDraw'>اسحب قطعة</button> <button class='lames-game-btn alt' id='lgPass'>تمرير الدور</button></div><p class='lg-hint' id='lgHint'></p>";
 let hands=[[],[]],stock=[],chain=[],turn=0,passes=0,scores=[0,0],finished=false;
 const tile=(t,i,click)=>"<button class='lg-tile' "+(click?"data-dom='"+i+"'":'')+"><span>"+t[0]+"</span><span>│</span><span>"+t[1]+"</span></button>";
 function ends(){return chain.length?[chain[0][0],chain[chain.length-1][1]]:null}
 function can(t){let e=ends();return !e||t[0]===e[0]||t[1]===e[0]||t[0]===e[1]||t[1]===e[1]}
 function draw(){$('#lgDomTurn').textContent='اللاعب '+(turn+1);$('#lgStock').textContent=stock.length;$('#lgDomScore').textContent=scores.join(' - ');$('#lgChain').innerHTML=chain.map(t=>tile(t,-1,false)).join('');$('#lgHand').innerHTML=hands[turn].map((t,i)=>tile(t,i,can(t))).join('')||'لا توجد قطع';$('#lgC1').textContent=hands[0].length;$('#lgC2').textContent=hands[1].length;$('#lgDraw').disabled=finished||!stock.length||hands[turn].some(can);$('#lgPass').disabled=finished||stock.length>0||hands[turn].some(can)}
 function finish(w,msg){finished=true;if(w>=0){let pts=hands[1-w].reduce((s,t)=>s+t[0]+t[1],0);scores[w]+=pts;$('#lgHint').textContent=msg+' — '+pts+' نقطة للاعب '+(w+1);record(true)}else{$('#lgHint').textContent=msg;record(false)}draw()}
 function reset(){let all=[];for(let i=0;i<=6;i++)for(let j=i;j<=6;j++)all.push([i,j]);all.sort(()=>Math.random()-.5);hands=[all.splice(0,7),all.splice(0,7)];stock=all;chain=[];turn=0;passes=0;finished=false;let first=0,best=-1;hands.forEach((h,p)=>h.forEach(t=>{let v=t[0]===t[1]?100+t[0]:t[0]+t[1];if(v>best){best=v;first=p}}));let idx=hands[first].findIndex(t=>(t[0]===t[1]?100+t[0]:t[0]+t[1])===best);chain=[hands[first].splice(idx,1)[0]];turn=1-first;$('#lgHint').textContent='اللاعب '+(first+1)+' بدأ بأعلى قطعة.';draw()}
 function play(i){if(finished)return;let t=hands[turn][i],e=ends();if(!can(t))return;let side=!e||t[0]===e[0]||t[1]===e[0]?'left':'right';let oriented=side==='left'?(t[0]===e?.[0]?t.slice().reverse():t): (t[0]===e?.[1]?t:t.slice().reverse());if(!e)oriented=t;if(side==='left')chain.unshift(oriented);else chain.push(oriented);hands[turn].splice(i,1);passes=0;if(!hands[turn].length){finish(turn,'فاز اللاعب '+(turn+1)+' وأنهى قطعه');return}turn=1-turn;draw()}
 $('#lgHand').onclick=e=>{let b=e.target.closest('[data-dom]');if(b)play(+b.dataset.dom)};
 $('#lgDraw').onclick=()=>{if(finished||hands[turn].some(can)||!stock.length)return;hands[turn].push(stock.pop());$('#lgHint').textContent='سحبت قطعة. جرّب لعبها إذا كانت مناسبة.';draw()};
 $('#lgPass').onclick=()=>{if(finished||stock.length||hands[turn].some(can))return;passes++;if(passes>=2){let p=hands.map(h=>h.reduce((s,t)=>s+t[0]+t[1],0));if(p[0]===p[1])finish(-1,'انتهت الجولة بالتعادل');else finish(p[0]<p[1]?0:1,'اللعبة اتقفلت وفاز الأقل نقاطًا');return}turn=1-turn;$('#lgHint').textContent='لا توجد حركة، تم تمرير الدور.';draw()};
 $('#lgRestart').onclick=reset;reset()
}
function snake(){
 shell('الثعبان','اجمع النقاط وتجنب الحواف وجسم الثعبان. استخدم الأسهم أو أزرار الاتجاهات.','<button class="lames-game-btn" id="lgStart">ابدأ / أعد اللعب</button>');
 const body=$('#lgBody');body.innerHTML="<div class='lg-scoreline'><span>النقاط: <b id='lgSnakeScore'>0</b></span><span>أفضل: <b id='lgSnakeBest'>0</b></span><span id='lgSnakeState'>جاهز</span></div><div class='lg-snake-wrap'><canvas class='lg-snake' id='lgSnake' width='420' height='420'></canvas><div class='lg-center' style='display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-top:10px'><button class='lames-game-btn alt' data-dir='up'>↑</button><button class='lames-game-btn alt' data-dir='left'>←</button><button class='lames-game-btn alt' data-dir='down'>↓</button><button class='lames-game-btn alt' data-dir='right'>→</button></div></div><p class='lg-hint' id='lgSnakeHint'></p>";
 const canvas=$('#lgSnake'),ctx=canvas.getContext('2d'),N=21,C=20;let bodySnake=[],food,dir='right',next='right',timer=null,score=0,best=+(localStorage.getItem('lames-snake-best')||0);
 const rand=()=>Math.floor(Math.random()*N);function spawn(){do{food={x:rand(),y:rand()}}while(bodySnake.some(p=>p.x===food.x&&p.y===food.y))}
 function draw(){ctx.fillStyle='#0d1515';ctx.fillRect(0,0,420,420);ctx.fillStyle='#ff719f';ctx.beginPath();ctx.arc(food.x*C+10,food.y*C+10,8,0,Math.PI*2);ctx.fill();bodySnake.forEach((p,i)=>{ctx.fillStyle=i?'#69c49a':'#d6f6df';ctx.fillRect(p.x*C+2,p.y*C+2,C-4,C-4)})}
 function stop(){if(timer)clearInterval(timer);timer=null}
 function reset(){stop();bodySnake=[{x:6,y:10},{x:5,y:10},{x:4,y:10}];dir=next='right';score=0;spawn();$('#lgSnakeScore').textContent=score;$('#lgSnakeBest').textContent=best;$('#lgSnakeState').textContent='اللعبة بدأت';$('#lgSnakeHint').textContent='';draw();timer=setInterval(tick,115)}
 function tick(){dir=next;let h={...bodySnake[0]};if(dir==='right')h.x++;if(dir==='left')h.x--;if(dir==='up')h.y--;if(dir==='down')h.y++;let eat=h.x===food.x&&h.y===food.y;if(h.x<0||h.x>=N||h.y<0||h.y>=N||bodySnake.slice(0,eat?bodySnake.length:bodySnake.length-1).some(p=>p.x===h.x&&p.y===h.y)){stop();$('#lgSnakeState').textContent='انتهت اللعبة';$('#lgSnakeHint').textContent='نتيجتك '+score+'. اضغط ابدأ للعب مرة أخرى.';record(false);return}bodySnake.unshift(h);if(eat){score+=10;best=Math.max(best,score);localStorage.setItem('lames-snake-best',best);$('#lgSnakeScore').textContent=score;$('#lgSnakeBest').textContent=best;spawn()}else bodySnake.pop();draw()}
 function setDir(d){if(({right:'left',left:'right',up:'down',down:'up'})[dir]!==d)next=d}
 const key=e=>{let d={ArrowRight:'right',d:'right',ArrowLeft:'left',a:'left',ArrowUp:'up',w:'up',ArrowDown:'down',s:'down'}[e.key];if(d){e.preventDefault();setDir(d)}};
 window.addEventListener('keydown',key);body.querySelectorAll('[data-dir]').forEach(b=>b.onclick=()=>setDir(b.dataset.dir));$('#lgStart').onclick=reset;reset();cleanup=()=>{stop();window.removeEventListener('keydown',key)}
}
const questions=[
['ما الكوكب المعروف بالكوكب الأحمر؟',['المريخ','الزهرة','عطارد','زحل'],0],
['كم عدد أضلاع الشكل السداسي؟',['خمسة','ستة','سبعة','ثمانية'],1],
['ما عاصمة اليابان؟',['سيول','بكين','طوكيو','بانكوك'],2],
['ما العنصر الكيميائي الذي رمزه O؟',['الذهب','الأكسجين','الحديد','الهيدروجين'],1],
['كم دقيقة في ساعتين ونصف؟',['120','130','150','180'],2],
['من مؤلف رواية الأيام؟',['نجيب محفوظ','طه حسين','توفيق الحكيم','عباس العقاد'],1],
['ما أكبر محيط على الأرض؟',['الأطلسي','الهندي','المتجمد','الهادئ'],3],
['ما ناتج 12 × 12؟',['124','132','144','154'],2],
['ما أسرع حيوان بري؟',['الأسد','الفهد','الحصان','النمر'],1],
['كم عدد الكواكب في المجموعة الشمسية؟',['7','8','9','10'],1],
['ما العضو المسؤول عن ضخ الدم؟',['الرئة','الكبد','القلب','الكلى'],2],
['ما وحدة قياس شدة التيار الكهربائي؟',['الفولت','الأمبير','الأوم','الواط'],1],
['ما البحر الذي يفصل مصر عن السعودية؟',['المتوسط','الأحمر','الأسود','العربي'],1],
['ما اللغة الرسمية في البرازيل؟',['الإسبانية','البرتغالية','الفرنسية','الإنجليزية'],1],
['ما عاصمة مصر؟',['الإسكندرية','القاهرة','الجيزة','الأقصر'],1]
];
function quiz(){
 shell('تحدي المعلومات','10 أسئلة في كل جولة. اختر إجابة واحدة وشاهد نتيجتك.','<button class="lames-game-btn" id="lgRestart">جولة جديدة</button>');
 const body=$('#lgBody');body.innerHTML="<div class='lg-scoreline'><span>السؤال: <b id='lgQNum'>1/10</b></span><span>النقاط: <b id='lgQScore'>0</b></span></div><div class='lg-prompt' id='lgQuestion'></div><div id='lgOptions'></div><p class='lg-hint' id='lgQHint'></p>";
 let set=[],i=0,score=0,locked=false;
 function draw(){let q=set[i];$('#lgQNum').textContent=(i+1)+'/10';$('#lgQScore').textContent=score;$('#lgQuestion').textContent=q[0];$('#lgOptions').innerHTML=q[1].map((v,n)=>"<button class='lg-quiz-option' data-qopt='"+n+"'>"+['أ','ب','ج','د'][n]+'. '+v+'</button>').join('');$('#lgQHint').textContent=''}
 function reset(){set=questions.slice().sort(()=>Math.random()-.5).slice(0,10);i=0;score=0;locked=false;draw()}
 $('#lgOptions').onclick=e=>{let b=e.target.closest('[data-qopt]');if(!b||locked)return;locked=true;let chosen=+b.dataset.qopt,correct=set[i][2];$('#lgOptions').querySelectorAll('[data-qopt]').forEach((x,n)=>{x.disabled=true;if(n===correct)x.classList.add('correct');if(n===chosen&&n!==correct)x.classList.add('wrong')});if(chosen===correct){score++;$('#lgQHint').textContent='إجابة صحيحة!'}else $('#lgQHint').textContent='الإجابة الصحيحة: '+set[i][1][correct];$('#lgQScore').textContent=score;setTimeout(()=>{i++;if(i>=10){$('#lgQuestion').textContent='انتهت الجولة! نتيجتك '+score+' من 10';$('#lgOptions').innerHTML="<button class='lames-game-btn' id='lgAgain'>العب مرة أخرى</button>";$('#lgQHint').textContent=score>=7?'أداء ممتاز!':'حاول مرة أخرى لتحسين نتيجتك.';record(score>=7);$('#lgAgain').onclick=reset}else{locked=false;draw()}},850)};
 $('#lgRestart').onclick=reset;reset()
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-lames-play]');if(b)start(b.dataset.lamesPlay);if(e.target.closest('[data-lg-back]'))back()});
const oldGo=window.go;if(typeof oldGo==='function')window.go=function(id){oldGo(id);if(id==='games'){render();stage().hidden=true}};
if(grid())render();
document.addEventListener('click',e=>{if(e.target.closest('[data-page="games"],[data-go="games"]'))setTimeout(()=>{if($('#games')?.classList.contains('active'))render()},0)});
})();