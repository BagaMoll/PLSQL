const $=id=>document.getElementById(id), data=window.CARDS;
for(const deck of Object.values(data))deck.forEach((x,i)=>x.n=i+1);
let mode='theory', list=data.theory,index=0, shown=false;
const drafts=new Map();
$('card').insertAdjacentHTML('afterend',`<section hidden id="practiceBox">
 <label for="editor">Өз жауабың</label><small>MySQL</small>
 <textarea id="editor" rows="5" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" placeholder="SQL сұранысын осында жаз..."></textarea>
 <div class="writingTools"><button id="check" class="reveal">Тексеру</button><button id="retry" class="shuffle">Қайта жазу</button><span class="keys">Ctrl + Enter</span></div>
 <div id="feedback" role="status"></div>
 </section>`);
document.head.insertAdjacentHTML('beforeend',`<style>
.study.writing .card{min-height:0;padding:20px}.writing .question{font-size:21px;margin:8px 0}.writing .answer{margin-top:14px}
#practiceBox{margin-top:19px;font-size:14px;font-weight:600}#practiceBox small{float:right;color:#62766d}
#editor{display:block;width:100%;resize:vertical;min-height:110px;margin:10px 0;padding:15px;border:1px solid #24483e;border-radius:12px;background:#142f29;color:#ebfff6;caret-color:#71efbc;font:16px/1.55 Consolas,monospace}#editor::placeholder{color:#a1bdb4}#editor:focus{outline:3px solid #97daba}
.writingTools{display:flex;align-items:center;gap:10px;flex-wrap:wrap}#feedback:not(:empty){padding:12px;margin-top:12px;border-radius:9px;color:#85501d;background:#fff3e3;line-height:1.5;overflow-wrap:anywhere}#feedback.ok:not(:empty){color:#176c52;background:#eaf4ef}
.writing .card-actions{justify-content:flex-start;flex-wrap:wrap}.writing #reveal{background:#edf5f1;color:#176c52;box-shadow:none}.writing #mark{order:2}
</style>`);
function tokens(text){
 const parts=text.match(/'(?:''|[^'])*'|--\s[^\n]*|[a-zA-Z_][\w$]*|\d+(?:\.\d+)?|>=|<=|<>|!=|\S/g)||[];
 const result=parts.filter(s=>!s.startsWith('--')).map(s=>s.startsWith("'")?s:s.toLowerCase());
 if(result.at(-1)===';')result.pop();
 return result;
}
$('editor').oninput=()=>{
 drafts.set(list[index].n,$('editor').value);$('feedback').textContent='';
};
$('check').onclick=()=>{
 const actual=tokens($('editor').value),expected=tokens(list[index].a),result=$('feedback');
 const diff=expected.findIndex((s,i)=>actual[i]!==s);
 const match=diff===-1&&actual.length===expected.length;
 result.classList.toggle('ok',match);
 if(!actual.length)result.textContent='Алдымен SQL сұранысын жаз.';
 else if(match)result.textContent='✓ Үлгімен сәйкес! Енді «Қайта жазу» арқылы жатқа жазып көр.';
 else {
  const i=diff<0?expected.length:diff;
  result.textContent=(actual[i]===undefined?'Сұраныс үлгіден қысқа.':`Алғашқы айырмашылық: «${actual[i]}» (${i+1}-орын).`)+ ' Жауапты ашып салыстыр. Басқа дұрыс нұсқалар да болуы мүмкін.';
 }
};
$('retry').onclick=()=>{
 if(shown)$('reveal').click();
 $('editor').value='';$('editor').oninput();$('editor').focus();
};
$('editor').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();$('check').click()}};
let known={theory:[],practice:[]};
try{known=JSON.parse(localStorage.getItem('sql-study-v1'))||known}catch{}
function statusLine(){
 const marked=known[mode].includes(list[index]?.n);
 $('knownText').textContent=`Білгенім: ${known[mode].length} / ${data[mode].length}`;
 $('mark').textContent=marked?'✓ Білдім':'Білдім';
 $('mark').setAttribute('aria-pressed',marked);
}
function render(){
 const item=list[index];shown=false;
 const writing=mode==='practice'&&!!item;
 $('practiceBox').hidden=!writing;
 document.querySelector('.study').classList.toggle('writing',writing);
 $('editor').value=writing?drafts.get(item.n)||'':'';
 $('feedback').textContent='';
 document.querySelector('.hero p').textContent=mode==='practice'?'Сұранысты өзің жазып, үлгімен салыстыр. Содан кейін жауапты жасырып, жатқа қайтала.':'Алдымен сұраққа өзің жауап бер. Дайын болғанда карточканы ашып, жауабын көр.';
 $('sectionLabel').textContent=mode==='theory'?'Теория • SQL негіздері':'Практика • MySQL';
 $('progressText').textContent=`${item?index+1:0} / ${list.length}`;
 $('bar').style.width=(item?(index+1)*100/list.length:0)+'%';
 $('cardNo').textContent=item?`${mode==='theory'?'СҰРАҚ':'ТАПСЫРМА'} ${String(item.n).padStart(2,'0')}`:'';
 $('question').textContent=item?.q||'Ештеңе табылмады. Басқа сөз енгізіңіз.';
 $('answer').className='answer'+(mode==='practice'?' code':'');
 $('answer').textContent=item?.a||'';
 $('reveal').textContent='Жауабын көрсету';
 for(const id of ['prev','next','shuffle'])$(id).disabled=list.length<2;
 for(const id of ['mark','reveal'])$(id).disabled=!item;
 statusLine();
}
function filter(){
 const q=$('search').value.trim().toLowerCase();
 list=data[mode].filter(x=>String(x.n)===q||x.q.toLowerCase().includes(q)||x.a.toLowerCase().includes(q));
 index=0;render();
}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{
 mode=b.dataset.set;$('search').value='';
 document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t===b));filter();
});
$('search').oninput=filter;
$('mark').onclick=()=>{
 const n=list[index].n, a=known[mode];known[mode]=a.includes(n)?a.filter(i=>i!==n):[...a,n];
 try{localStorage.setItem('sql-study-v1',JSON.stringify(known))}catch{}
 statusLine();
};
$('reveal').onclick=()=>{
 shown=!shown;$('answer').classList.toggle('visible',shown);
 $('reveal').textContent=shown?'Жауапты жасыру':'Жауабын көрсету';
};
$('card').onclick=()=>{if(!window.getSelection().toString())$('reveal').click()};
function move(step){if(list.length){index=(index+step+list.length)%list.length;render()}}
$('next').onclick=()=>move(1);$('prev').onclick=()=>move(-1);
$('shuffle').onclick=()=>move(1+Math.floor(Math.random()*(list.length-1)));
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,textarea')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='ArrowRight')move(1);
 if(e.key==='ArrowLeft')move(-1);
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();$('reveal').click()}
});render();
