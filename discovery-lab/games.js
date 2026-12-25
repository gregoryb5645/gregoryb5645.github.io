'use strict';
const $=id=>document.getElementById(id), app=$('app');
const games=[
['snapshots','What Did You Miss?','Follow six cells through time. How much can change while the average stays the same?','Same-cell tracking','ΔSR','/research/delta-state-response.html','Can a cell’s history tell us more?','VitraCell’s Delta-State Response (ΔSR) concept follows the same living cell over time. The question is whether its path adds information about later recovery beyond a single reading.','A hidden change is not automatically a useful predictor. The history would have to improve predictions on independent examples where the later outcome is known.'],
['escape','The Great Escape','One unusual signal is hiding among 100 cells. Decide how much to look at before you draw a conclusion.','Rare-cell sampling','Vimeran','/applications/#acquisition','What if the most informative cell is missing?','Vimeran is VitraCell’s proposed approach to recovering rare living cells for further study. If the cell of interest never reaches the measurement, even a perfect reading of the collected cells can miss the story.','This puzzle assumes one unusual cell exists and every inspected cell is read perfectly. Real samples have unknown numbers. VitraCell would need evidence of how often rare cells are recovered alive and how representative they are.'],
['illusion','The Illusion of Success','A dramatic early change looks convincing. Decide when you have enough evidence to call it.','Later recovery','Recovery-01','/insights/recovery-01.html','Does an early response last?','Recovery-01 asks whether early changes in individual living cells can help predict which ones later recover. Two futures can fit the same early observation. That is why VitraCell wants to connect each early record to a later outcome.','Both endings here were written in advance. Independent observations would need to show that early histories predict later recovery better than starting values or a single endpoint.'],
['ai','Beat the AI','A confident prediction lands on your desk. Spend one evidence token to put it to the test.','Independent evidence','AI discovery validation','/services/ai-validation.html','What would change your mind?','VitraCell proposes independent checks of AI-generated biological claims. An important question is whether a prediction still holds on evidence the model has never seen.','This is a scripted forecast. A real assessment needs a clear claim, a fair comparison and independent evidence. A poor result can narrow the claim without ruling out every use of the model.'],
['fund','The Million-Dollar Decision','Spend a fictional $1 million. Which evidence would convince you to back a discovery?','Research decisions','Response Record Engine','/research/architecture.html','Can a promising result survive scrutiny?','VitraCell’s proposed Response Record Engine would connect cell identity, early measurements and later outcomes in a traceable record. That link lets reviewers ask whether a forecast worked for the very cells it described.','A complete record makes a claim easier to check. It cannot guarantee the claim is true. Independent results and a fair comparison still determine whether the research deserves more investment.']
];
const colors=['#60e4ce','#ffcf79','#a1afff'];
function art(i){
 let s='',dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+c+'" fill-opacity=".38"/>';
 if(!i)for(let k=0;k<4;k++){let y=21+k*33,z=21+[3,1,2,0][k]*33,c=colors[k%3];s+='<path d="M60 '+y+' C160 '+y+' 160 '+z+' 260 '+z+'" stroke="'+c+'" stroke-width="2" fill="none"/>'+dot(60,y,9,c)+dot(260,z,9,c)}
 if(i===1)for(let j=0;j<105;j++)s+=dot(27+j%15*19,14+Math.floor(j/15)*19,j===39?8:4,j===39?colors[1]:'#55b9b9');
 if(i===2){s='<path d="M20 18Q65 111 138 112T300 113 M138 112Q210 113 296 15" fill="none" stroke="#76e0cf" stroke-width="3"/>';s+=dot(138,112,9,colors[1])+dot(296,15,9,colors[0])+dot(296,113,9,colors[2])}
 if(i===3)for(let k=0;k<8;k++){let x=39+k*34,y=28+(k%3)*7;s+='<rect x="'+x+'" y="'+y+'" width="15" height="'+(120-y)+'" rx="5" fill="#305969"/>'+dot(x+7.5,k%2?y:105,7,colors[k%2])}
 if(i===4)for(let k=0;k<4;k++)for(let n=0;n< [3,6,4,8][k];n++)s+='<rect x="'+(36+k*65)+'" y="'+(116-n*13)+'" width="53" height="9" rx="4" fill="'+colors[k%3]+'" opacity="'+(.45+n*.07)+'"/>';
 return '<div class="art"><svg viewBox="0 0 320 140" aria-hidden="true">'+s+'</svg></div>'
}
let idx=-1,done=new Set(),score,rare,seen,allocation;
try{done=new Set(JSON.parse(sessionStorage.getItem('vc-games-v1')||'[]'))}catch{}
function focusTitle(){let h=app.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});window.scrollTo(0,0)}
function hub(){
 document.title='Discovery Lab | VitraCell';
 app.innerHTML='<div class="intro"><div class="row"><span class="tag">VitraCell / Discovery Lab</span><span class="pill">'+done.size+' of 5 explored</span></div><h1>What counts as <em>evidence?</em></h1><p>Five short games about what a measurement can tell us, what it can hide and when to ask for another look.</p><small>Each game takes about a minute. All data and outcomes are fictional.</small></div><div class="cards">'+games.map((g,i)=>'<a class="card" href="#'+g[0]+'">'+art(i)+'<div class="info"><div class="tag">0'+(i+1)+' &nbsp; / &nbsp; '+g[3]+'</div><h2>'+g[1]+'</h2><p>'+g[2]+'</p><strong>'+(done.has(i)?'✓ Play again':'Play')+' →</strong></div></a>').join('')+'</div>';focusTitle()
}
function button(label,run,primary=false){
 const b=document.createElement('button');b.textContent=label;b.className=primary?'primary':'';b.onclick=run;return b
}
function scene(step,intro,visual,question,options){
 app.innerHTML='<div class="game"><div class="row"><span class="tag">0'+(idx+1)+' / '+games[idx][3]+'</span><span class="pill">'+step+'</span></div><h1>'+games[idx][1]+'</h1><p>'+intro+'</p><div class="stage panel"><div class="visual">'+visual+'</div><div><h3>'+question+'</h3><div id="answers" class="answers"></div></div></div><div class="row under"><small>Fictional example · No clinical conclusions</small><button class="plain" id="again">Restart ↻</button></div></div>';
 for(const o of options)$('answers').append(button(...o));$('again').onclick=start;focusTitle()
}
function end(summary){
 const g=games[idx];done.add(idx);try{sessionStorage.setItem('vc-games-v1',JSON.stringify([...done]))}catch{}
 const next=games.find((x,i)=>!done.has(i));
 app.innerHTML='<div class="game"><div class="tag">Your result · '+g[1]+'</div><h1>'+g[6]+'</h1><div class="end"><div class="tag gold">What you saw</div><p>'+summary+'</p><h2>How this connects to VitraCell</h2><p>'+g[7]+'</p><div class="tag gold">What remains unproven</div><p>'+g[8]+'</p><a href="'+g[5]+'">Explore '+g[4]+' →</a></div><div class="row"><a class="btn primary" href="#'+(next?next[0]:'games')+'">'+(next?'Next game · '+next[1]:'All five explored · Back to the lab')+' →</a><button class="plain" id="again">Play again ↻</button></div><div class="status">'+done.size+' of 5 games explored in this tab</div></div>';
 $('again').onclick=start;focusTitle()
}
function six(data,label,ids=false,mark=false){
 return '<div><small>'+label+'</small><div class="cells">'+[...data].map((d,i)=>'<span class="cell '+(d==='0'?'low':'')+(mark&&d!=='111000'[i]?' changed':'')+'" aria-label="'+(ids?'ABCDEF'[i]:'Cell')+(d==='1'?' high':' low')+'">'+(ids?'ABCDEF'[i]:(d==='1'?'H':'L'))+'</span>').join('')+'</div><b>50% high</b></div>'
}
function pair(right,ids=false,mark=false){return '<div class="two">'+six('111000','Before',ids)+'<div id="second">'+six(right,'After',ids,mark)+'</div></div><div class="legend">Teal solid = high · Dashed = low</div>'}
function snapshots(){
 score=0;scene('1 / 3','Six cells were measured twice. Each snapshot was sorted by signal, so positions do not identify cells.',pair('111000'),'How many cells changed state?',['None','Four','All six','Impossible to tell'].map((x,i)=>[x,()=>{score+=+(i===3);scene('1 / 3',(i===3?'Exactly. ':'A guess might be right. ')+'With identities hidden, zero, two, four or six cells could have changed.',pair('111000'),'What if we gave each cell a name?',[['Reveal the identities →',track,true]])}]))
}
function track(){
 scene('2 / 3','Letters stay with the same cells. Explore the timeline, then compare the first and last observations.',pair('001110',true)+'<input class="track" id="time" aria-label="Observation time" type="range" min="0" max="2" value="2"><small>Before · Midpoint · After</small>','How many ended in a different state?',['Two','Four','Six'].map((x,i)=>[x,()=>{score+=+(i===1);scene('2 / 3','Four changed. A and B went down. D and E went up. Their changes canceled out in the total.',pair('001110',true,true)+'<div class="legend gold">Gold rings mark changes</div>','Can that history tell us what comes next?',[['Make a prediction →',predict,true]])}]));
 $('time').oninput=e=>{let i=+e.target.value;$('second').innerHTML=six(['111000','011100','001110'][i],['Before','Midpoint','After'][i],true)}
}
function predict(){
 scene('3 / 3','A and F both read low now. A started high. F stayed low. You have no prior examples linking these paths to future readings.',pair('001110',true),'Which cell will read high next?',['A','F','We need more evidence'].map((x,i)=>[x,()=>{score+=+(i===2);end('You scored '+score+'/3. In this story A returned to high and F stayed low. There was no rule to predict that outcome. Tracking revealed four changes that the 50% totals hid.')}]))
}
function grid(fn){return '<div class="field" aria-hidden="true">'+Array.from({length:100},(_,i)=>'<span class="spot '+fn(i)+'">'+(fn(i)==='rare'?'★':'')+'</span>').join('')+'</div>'}
function escapeGame(){
 rare=Math.floor(Math.random()*100);seen=0;scan()
}
function scan(){
 const hit=rare<seen;
 const art='<div class="tag">'+seen+' / 100 inspected</div>'+grid(i=>i>=seen?'':i===rare?'rare':'on')+'<div class="legend">'+(hit?'★ Unusual cell found at position '+(rare+1):'Teal = inspected · Dark = unseen')+'</div>';
 if(hit){scene('Found','You located the one unusual cell. Its position changes each time you play.',art,'For a fresh search, what is the chance of finding the star in the first '+seen+' cells?',['1%',seen+'%',seen===100?'50%':'100%'].map((x,i)=>[x,()=>end((i===1?'Correct. ':'The chance was '+seen+'%. ')+'With one target equally likely to be anywhere, inspecting '+seen+' distinct cells out of 100 gives a '+seen+'% chance of finding it. That describes the search before you saw the result.')]));return}
 const choices=[10,25,100].filter(n=>n<=100-seen||n===100).map(n=>[n===100?'Inspect all remaining cells':'Inspect '+n+' more',()=>{seen=Math.min(100,seen+n);scan()}]);
 if(seen)choices.push(['Stop and report no detection',()=>end('You inspected '+seen+' cells. The unusual one was at position '+(rare+1)+'. A report of “none detected in this sample” was accurate. A claim that no unusual cell existed would have been wrong.')]);
 scene('Search','Exactly one of 100 fictional cells is marked with a star. Inspect groups from the top left. Can you find it without examining the entire field?',art,seen?'No star yet. Keep searching?':'How many will you inspect?',choices)
}
function illusion(){
 scene('First look','The first screen shows 100 active signals. A later reading is ready.',grid(()=>'on'),'What happened to those signals?',[['Reveal the next reading →',()=>scene('Second look','99 signals have disappeared. One remains visible. A missing signal alone cannot tell you whether a cell died.',grid(i=>i===44?'rare':'')+'<div class="big">99% fewer</div><small>active signals</small>','Has the effect lasted?',[['Yes, call it a success',()=>futures(true)],['Too early to tell',()=>futures(false)] ]),true]])
}
function futures(early){
 let seenBoth=false;
 function reveal(n){
 scene('Later observation',early?'You called it at the second reading. Here is one possible future.':'You held off. Compare two possible futures for the same early reading.',grid(i=>i<n?'on':'')+'<div class="big">'+n+' / 100</div><small>active signals · Fictional timeline '+(n===64?'A':'B')+'</small>',n===64?'Signals returned. Was that inevitable?':'This time the signal stayed low.',seenBoth?[['Connect this to VitraCell →',()=>end('Both stories started with 100 active signals and fell to one. Later, one story had 64 signals and the other had one. The 99% drop alone could not distinguish them.'),true],['Compare again',()=>reveal(n===1?64:1)]]:[['Reveal the alternative future →',()=>{seenBoth=true;reveal(1)},true]])
 }reveal(64)
}
function aiGame(){
 const evidence=[['9 / 10','Practice cases · already seen'],['96%','Confidence reported by the model'],['5 / 10','New cases · checked independently']];
 scene('One evidence token','A fictional AI predicts which cells will recover. It got nine practice cases right out of ten. It makes a new claim.','<div class="tag">Model forecast</div><div class="big">“At least 8 / 10”</div><p>correct on the next ten cases</p>','Which check will you buy?',['Review the practice results','Ask how confident it is','Check ten unseen cases'].map((label,i)=>[label,()=>{
 const [value,source]=evidence[i];
 scene('Your verdict','Judge the claim about these ten new cases using only the evidence you bought.','<div class="tag">Your evidence</div><div class="big gold">'+value+'</div><p>'+source+'</p>','Did it reach eight correct on the new cases?',['Yes','No','I can’t tell yet'].map((answer,j)=>[answer,()=>{
 const correct=j===(i===2?1:2);
 end((correct?'Your verdict fits the evidence. ':'Take another look at what you checked. ')+(i===2?'You checked the new cases directly. ':i===1?'The model’s confidence could not establish its score. ':'Practice results could not establish its new score. ')+'The independent check found five correct out of ten. The model missed its target on this set. Ten cases leave plenty of uncertainty about its performance elsewhere.')
 }]))
 }]))
}
function fund(){
 allocation=[0,0,0];
 const items=['Single readings for comparison','Same-cell histories','Independent outcome checks'];
 function spend(){
 const left=4-allocation.reduce((a,b)=>a+b);
 const chart='<div class="tag">Available funds</div><div class="big">$'+(250000*left).toLocaleString('en-US')+'</div><div class="meter">'+allocation.map((n,i)=>'<'+['b','i','span'][i]+' style="width:'+n*25+'%"></'+['b','i','span'][i]+'>').join('')+'</div>'+items.map((x,i)=>'<div class="read">'+x+' · <b>'+allocation[i]+' × $250k</b></div>').join('');
 const gaps=['a single reading to compare against','the history of each cell','independent outcomes to score predictions'].filter((_,i)=>!allocation[i]);
 scene(left+' grants left','Can a cell’s history predict recovery better than one reading? Build a fair test. Each $250,000 grant buys one kind of evidence for the same cases. Repeat grants add more examples.',chart,left?'Where will you spend the next grant?':'Can your plan answer the question?',left?items.map((x,i)=>[x,()=>{allocation[i]++;spend()}]):[['Review my decision →',()=>end(gaps.length?'You spent the full budget, but your plan still needs '+gaps.join(' and ')+'. More examples of the evidence you bought cannot fill that gap.':'You funded both ways to predict recovery and an independent check of what happened. That gives you a fair comparison. Either approach could win. The grant amounts are fictional.'),true],['Reallocate the budget',fund]])
 }spend()
}
function start(){
 document.title=games[idx][1]+' | VitraCell Discovery Lab';
 [snapshots,escapeGame,illusion,aiGame,fund][idx]()
}
function route(){
 idx=games.findIndex(g=>'#'+g[0]===location.hash);
 if(idx<0)hub();else start()
}
window.addEventListener('hashchange',route);route()
