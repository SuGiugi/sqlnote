'use strict'
const $ = s => document.querySelector(s)
const icons={
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
 quiz:'M9 4H6a2 2 0 0 0-2 2v14q0 2 2 2h12q2 0 2-2V6q0-2-2-2h-3M9 2h6v4H9zM8 13l3 3 5-5',
 pen:'M13 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-7M9 15l1-4 9-9 3 3-9 9zM17 4l3 3',
 bookmark:'M6 3h12q1 0 1 1v17l-7-4-7 4V4q0-1 1-1Z',
 moon:'M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z',
 sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 search:'M18 10.5a7.5 7.5 0 1 0-15 0 7.5 7.5 0 1 0 15 0M16 16l5 5',
 database:'M21 6c0 5-18 5-18 0s18-5 18 0v12c0 5-18 5-18 0V6m0 6c0 5 18 5 18 0',
 table:'M4 4h16q1 0 1 1v14q0 1-1 1H4q-1 0-1-1V5q0-1 1-1M3 10h18M3 15h18M10 10v10',
 code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
 repeat:'M3 8h17l-4-4M21 16H4l4 4',
 tree:'M9 2h6v5H9zM2 16h6v5H2zM16 16h6v5h-6zM12 7v5m-7 4v-4h14v4',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 cap:'M2 9l10-5 10 5-10 5zM6 11v6q6 4 12 0v-6M22 9v7',
 down:'M6 9l6 6 6-6', x:'M6 6l12 12M6 18L18 6',
 copy:'M9 9h12v12H9zM15 5V3H3v12h2',
 warn:'M11 4q1-2 2 0l9 15q1 2-1.5 2h-17Q1 21 2 19zM12 9v5m0 3v.2',
 check:'M4 12l5 5L20 6',list:'M8 6h13M8 12h13M8 18h13M3 6h.4M3 12h.4M3 18h.4',
 filter:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z',
 expand:'M6 8l6-5 6 5M6 16l6 5 6-5',close:'M6 3l6 5 6-5M6 21l6-5 6 5',
 tick:'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M8 12l3 3 5-6'
}
const ico=(name,size=20,fill=false)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const normalize=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d')
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem('sqlnote.'+k))??f}catch{return f}}
function put(k,v){try{localStorage.setItem('sqlnote.'+k,JSON.stringify(v))}catch{toast('Không thể lưu trên trình duyệt này.')}}
let timer
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),2300)}
const pages=[['on-tap','book','Tổng ôn'],['trac-nghiem','quiz','Trắc nghiệm'],['tu-luan','pen','Tự luận'],['lab','database','Lab Sakila']]
const notes=chapters.flatMap(([ch,,,icon,items],ci)=>items.map(([slides,title,summary,sql,trap,lang],i)=>({id:'n'+ci+'-'+i,ch,ci,slides,title,summary,sql,trap,lang,num:ci===3?'3.'+[1,1,2,2,3,4,5,6,7][i]:ci===1?'2.'+[1,2,2,2,3][i]:ci===2?(i===5?'2.5':'2.4'):ch+'.'+(i+1)})))
// Giữ mã các mục cũ để dấu trang tiếp tục hoạt động.
notes.splice(notes.findIndex(n=>n.id===variableTopic)+1,0,parameterNote,ifNote)
const library=new Map([...notes.map(n=>[n.id,[0,n.title,n.ch]]),...questions.map(q=>['q'+q.id,[1,q.title,q.ch]]),...essays.map(([c,,t],i)=>['e'+i,[2,t,c]])])
let saved=read('saved',[]).filter(id=>library.has(id)),dark=read('dark',false)
let page=0,ci=3,term='',mode=0,expanded=new Set(['n3-0']),essay=read('essay',0)
const quiz=read('quiz',{scope:'all',pos:0,answers:{},done:false,retry:null})
// Mã lưu trữ không phụ thuộc thứ tự hiển thị theo slide.
const bySlide=(a,b)=>a.ch-b.ch||parseInt(a.slides)-parseInt(b.slides)||a.id-b.id
const orderedQuestions=questions.slice().sort(bySlide)
const questionById=new Map(questions.map(q=>[q.id,q]))
const essayOrder=essays.map((_,i)=>i).sort((a,b)=>(a>=labStart||b>=labStart)?a-b:essays[a][0]-essays[b][0]||parseInt(essays[a][1])-parseInt(essays[b][1]))
let labOnly=read('labEssaysOnly',false) && essay>=labStart
let slidesOnly=read('newEssaysOnly',false)&&essay>=firstNewEssay&&essay<labStart
// Đổi vị trí bằng mã câu vì các câu mới xen giữa các slide cũ.
if(quiz.bankVersion!==4){
 const version=quiz.bankVersion||1
 const previous=questions.concat(retiredQuestions)
 const oldBank=version===1
  ?previous.filter(q=>q.id<firstNewQuestion).sort((a,b)=>a.id-b.id)
  :previous.filter(q=>(version!==2||q.id<latestQuestionStart)&&
    (!quiz.onlyNew||q.id>=(version===2?firstNewQuestion:latestQuestionStart))).sort(bySlide)
 const oldIds=quiz.retry||oldBank.filter(q=>quiz.scope==='all'||q.ch===quiz.scope).map(q=>q.id)
 const currentId=oldIds.slice(quiz.pos).find(id=>questionById.has(id))
 if(version<3)quiz.onlyNew=false
 if(quiz.retry){
  quiz.retry=quiz.retry.filter(id=>questionById.has(id))
  if(!quiz.retry.length)quiz.retry=null
 }
 for(const {id} of retiredQuestions)delete quiz.answers[id]
 const group=pool()
 const next=group.findIndex(q=>!(q.id in quiz.answers))
 const current=group.findIndex(q=>q.id===currentId)
 quiz.pos=current>=0&&!quiz.done?current:Math.max(0,next)
 quiz.done=quiz.done&&next===-1
 quiz.bankVersion=4
}
function newFilter(id,on,n,label){
 return `<button class="newFilter" id="${id}" aria-pressed="${!!on}"><span>${label}${id==='newQuestions'?' mới':''}</span><small>${n}</small><span class="switch"></span></button>`
}
const main=$('main'),modal=$('#library')
function theme(){
 document.documentElement.classList.toggle('dark',dark)
 $('#theme').innerHTML=ico(dark?'sun':'moon',21)
 $('#theme').ariaLabel=dark?'Giao diện sáng':'Giao diện tối'
}
function mark(id){
 const on=saved.includes(id),title=on?'Bỏ lưu':'Lưu mục này'
 return `<button class="square mark ${on?'on':''}" title="${title}" aria-label="${title}" aria-pressed="${on}" data-save="${id}">${ico('bookmark',20,on)}</button>`
}
function updateSaved(){
 $('#saved').innerHTML=ico('bookmark')+'Đã lưu'+(saved.length?`<b>${saved.length}</b>`:'')
}
function viewSaved(){
 modal.innerHTML=`<div class="title"><h2>Đã lưu (${saved.length})</h2><button class="square" id="dismiss" aria-label="Đóng">${ico('x')}</button></div>`+
 (saved.map(id=>{const [p,t,ch]=library.get(id);return `<div class="savedrow"><button data-goto="${id}"><small>${pages[p][2]} · ${sectionLabel(ch)}</small>${esc(t)}</button>${mark(id)}</div>`}).join('')||'<p>Nhấn biểu tượng dấu trang ở một mục ôn tập, câu hỏi hoặc bài tự luận để lưu vào đây.</p>')
 if(!modal.open)modal.showModal()
}
function jump(id){
 modal.close()
 const [p]=library.get(id)
 if(p===0){ci=notes.find(n=>n.id===id).ci;term='';mode=0;expanded=new Set([id])}
 if(p===1){const q=+id.slice(1);if(!pool().some(v=>v.id===q)){quiz.retry=null;quiz.scope='all';quiz.onlyNew=false}quiz.done=false;quiz.pos=pool().findIndex(v=>v.id===q)}
 if(p===2){essay=+id.slice(1);if(essay<labStart)labOnly=false;if(essay>=labStart||essay<firstNewEssay)slidesOnly=false}
 if(page!==p)history.pushState(null,'','#'+pages[p][0])
 render()
 if(!p)document.getElementById(id).scrollIntoView({block:'start'})
 else if(innerWidth<=820)$('#task').scrollIntoView({block:'start'})
}
function highlight(line){
 const re=/('[^']*'|--.*|\b(?:DELIMITER|CREATE|PROCEDURE|FUNCTION|DETERMINISTIC|RETURNS?|READS|SQL|DATA|NO|INOUT|IN|OUT|BEGIN|END|SELECT|FROM|WHERE|INTO|AS|CALL|SET|UPDATE|INSERT|DELETE|GROUP|BY|ORDER|DESC|HAVING|LIMIT|DEFAULT|DECLARE|IF|THEN|ELSEIF|ELSE|CASE|WHEN|LOOP|LEAVE|ITERATE|NOT|NULL|IS|ON|OR|AND|INT|DATE|VARCHAR|DECIMAL|BOOL|TIMESTAMP|DATETIME|CHAR|TRUE|FALSE|LEFT|INNER|JOIN|EXISTS|INDEX|EXPLAIN|SHOW|TABLE|VIEW|ALTER|PRIMARY|KEY|FOREIGN|REFERENCES|START|STARTS|TRANSACTION|COMMIT|ROLLBACK|TO|SAVEPOINT|EXIT|HANDLER|FOR|SQLEXCEPTION|RESIGNAL|SIGNAL|SQLSTATE|EVENT|SCHEDULE|EVERY|INTERVAL|DO|DAY|MONTH|YEAR|TRIGGER|BEFORE|AFTER|EACH|ROW|CURSOR|CONTINUE|OPEN|FETCH|CLOSE|FOUND|UNION|ALL|SUM|COUNT|AVG|NULLIF|COALESCE|GREATEST|LEAST|ROW_COUNT|LAST_DAY|MAKEDATE|\d+)\b)/gi
 return line.split(re).map((v,i)=>i%2?`<span class="s${v.startsWith('--')?0:/^['0-9]/.test(v)?1:/^(SUM|COALESCE|COUNT|AVG|NULLIF|GREATEST|LEAST|ROW_COUNT|LAST_DAY|MAKEDATE)$/i.test(v)?2:3}">${esc(v)}</span>`:esc(v)).join('')
}
function code(sql,lang='SQL'){
 return `<div class="code"><div><strong>${ico('code',17)}${lang}</strong><button data-copy>${ico('copy',16)}Sao chép</button></div><pre tabindex="0"><code>${sql.split('\n').map(l=>`<span class="line">${lang==='SQL'?highlight(l):esc(l)}</span>`).join('\n')}</code></pre></div>`
}
function hint(t,title='Bẫy thường gặp',ok=false){return `<div class="hint ${ok?'ok':''}">${ico(ok?'tick':'warn',20)}<div><strong>${title}</strong><div>${esc(t)}</div></div></div>`}
function sectionLabel(ch){return ch.startsWith('Lab')?ch:'Chương '+ch}
function source(ch,slides){
 if(ch.startsWith('Lab'))return `<small class="source">${labs[Number(ch.slice(-1))-1][0]}.pdf · Câu ${slides}</small><a class="labback" href="#lab">${ico('database',16)} Xem hướng dẫn ${ch}</a>`
 return `<small class="source">${chapters.find(c=>c[0]===ch)[2]}.pptx · Slide liên quan ${slides}</small>`}
function hero(title,sub,extra){
 return `<section class="hero ${page?'mini':''}"><div class="intro"><div class="eyebrow">${ico('cap',21)}${sub}</div><h1>${title}</h1>${extra}</div><img src="database.svg" alt=""></section>`
}
function review(){
 main.innerHTML=hero('Tổng ôn <em>MySQL</em>','Hệ quản trị cơ sở dữ liệu',`<label class="search">${ico('search',21)}<input id="find" type="search" value="${esc(term)}" aria-label="Tìm trong tất cả bài giảng" placeholder="Tìm kiến thức, cú pháp, bẫy thường gặp..."><kbd>/</kbd></label>`)+
 `<div class="layout"><aside class="panel side"><h2>${ico('list',21)}Mục lục bài giảng</h2><label class="select mobileIndex">${ico('list')}<select aria-label="Chọn bài giảng" id="pickChapter"><option value="" disabled>Mục lục bài giảng</option>${chapters.map(([c,t],i)=>`<option value="${i}">${c} · ${t}</option>`).join('')}</select>${ico('down')}</label><div class="chapters">${chapters.map(([ch,name,,icon],i)=>`<button data-ch="${i}"><span class="tile i${i}">${ico(icon,21)}</span><span><small>${i===1||i===2?'Bài':'Chương'} ${ch}</small>${name}</span></button>`).join('')}</div></aside>
 <section id="lesson"><div class="title"><h2 id="chapter"></h2><div class="tools"><label class="select">${ico('filter',16)}<select id="mode" aria-label="Kiểu nội dung">${['Tất cả nội dung','Chỉ xem bẫy','Chỉ xem mẫu'].map((t,i)=>`<option value="${i}" ${mode===i?'selected':''}>${t}</option>`).join('')}</select>${ico('down',16)}</label><button id="expand"></button></div></div><div id="cards"></div></section></div>`
 $('#pickChapter').onchange=e=>document.querySelector('[data-ch="'+e.target.value+'"]').click()
 $('#find').oninput=e=>{term=e.target.value;refreshNotes(true)}
 let beforeFilter
 $('#mode').onchange=e=>{
  if(!mode)beforeFilter={ci,term,expanded:new Set(expanded)}
  mode=+e.target.value
  const restore=!mode&&beforeFilter?.ci===ci&&beforeFilter.term===term
  if(restore)expanded=beforeFilter.expanded
  refreshNotes(!restore)
 }
 $('#expand').onclick=()=>{let items=filtered();expanded=new Set(items.every(n=>expanded.has(n.id))?[]:items.map(n=>n.id));refreshNotes()}
 refreshNotes()
}
function filtered(){
 const words=normalize(term.trim()).split(/\s+/)
 return notes.filter(n=>term.trim()?words.every(w=>normalize([n.title,n.summary,n.sql,n.trap,...syntaxCards[n.id],n.id===caseTopic?caseForms.flat().join(" "):n.id===ifNote.id?[ifForms,ifExtras].flat(2).join(" "):n.id===variableTopic?[variableTypes,scopeSteps,variableExamples].flat(2).join(" "):n.id===parameterTopic?directions.flat().join(" "):"",chapters[n.ci][1],n.num].join(' ')).includes(w)):n.ci===ci)
}
function refreshNotes(reset=false){
 let items=filtered(),search=!!term.trim()
 if(reset)expanded=new Set(mode?items.map(n=>n.id):[items[0]?.id])
 document.querySelectorAll('[data-ch]').forEach(el=>el.classList.toggle('chosen',!search&&+el.dataset.ch===ci))
 $('#pickChapter').value=search?'':ci
 $('#chapter').innerHTML=(search?'Kết quả tìm kiếm':chapters[ci][1])+` <span class="count">${items.length} mục</span>`
 let all=items.every(n=>expanded.has(n.id))
 $('#expand').innerHTML=ico(all?'close':'expand',16)+(all?'Thu gọn':'Mở tất cả')
 $('#expand').disabled=!items.length
 $('#cards').innerHTML=items.map(n=>{
  const open=expanded.has(n.id)
  return `<article class="panel note ${open?'open':''}" id="${n.id}"><div class="heading"><button class="toggle" data-note="${n.id}" aria-expanded="${open}"><span class="number">${n.num}</span><span>${esc(n.title)}</span></button>${mark(n.id)}<button class="square caret" aria-label="${open?'Thu gọn':'Mở mục'}" data-note="${n.id}">${ico('down')}</button></div>
  ${open?`<div class="body">${mode===1?'':syntaxFirst(n.id)+'<h3>Giải thích và ví dụ</h3>'}${n.id===caseTopic?caseGuide(n):n.id===ifNote.id?ifGuide(n):n.id===variableTopic?variableGuide(n):n.id===parameterTopic?parameterGuide(n):`${!mode?`<p>${esc(n.summary)}</p>`:''}${mode!==1?code(n.sql,n.lang):''}${mode!==2?hint(n.trap):''}`}${source(n.ch,n.slides)}</div>`:''}</article>`
 }).join('')||'<div class="panel empty">Không tìm thấy mục phù hợp. Hãy thử từ khóa khác hoặc chọn một bài giảng.</div>'
}
function questionSet(scope){
 return orderedQuestions.filter(q=>(!quiz.onlyNew||q.id>=latestQuestionStart)&&(scope==='all'||q.ch===scope))
}
function pool(){
 return quiz.retry?quiz.retry.map(id=>questionById.get(id)):questionSet(quiz.scope)
}
function quizPage(){
 const {pos,scope,answers,done,retry}=quiz,group=pool(),q=group[pos]
 const answered=group.filter(v=>v.id in answers),score=answered.filter(v=>v.key===answers[v.id]).length
 const wrong=group.filter(v=>v.key!==answers[v.id])
 put('quiz',quiz)
 main.innerHTML=hero('Trắc nghiệm <em>MySQL</em>','Luyện tập theo chương','<p>Chọn một đáp án để xem giải thích và đối chiếu với slide.</p>')+
 `<div class="layout practice"><aside class="panel side"><h2>${ico('quiz')}Bộ câu hỏi</h2>${newFilter('newQuestions',quiz.onlyNew,questions.filter(q=>q.id>=latestQuestionStart).length,'Chỉ luyện câu')}<div class="scopes">${[['all','Tất cả chương'],...chapters.slice(3).map(c=>[c[0],'Chương '+c[0]])].map(([k,v])=>`<button data-scope="${k}" class="${!retry&&scope===k?'chosen':''}">${v}<small>${questionSet(k).length} câu</small></button>`).join('')}</div>
 <div class="stats"><strong>${retry?'Ôn lại':'Tiến độ'}</strong>${answered.length}/${group.length} câu</div><progress max="${group.length}" value="${answered.length}"></progress>
 <div class="grid">${group.map((v,i)=>`<button aria-label="Câu ${i+1}${v.id in answers?(answers[v.id]===v.key?', đúng':', sai'):''}" class="${i===pos&&!done?'active ':''}${v.id in answers?(answers[v.id]===v.key?'good':'bad'):''}" data-pos="${i}">${i+1}</button>`).join('')}</div>
 <button class="reset" id="reset">${ico('repeat',17)}Làm lại bộ câu hỏi</button></aside><section id="task" class="panel task">`+
 (done?`<h2>Kết quả trắc nghiệm</h2><h1>${score}/${group.length} câu đúng</h1><p>${wrong.length?'Chọn từng câu để xem lại lời giải.':'Bạn đã trả lời đúng toàn bộ câu hỏi.'}</p>${wrong.length?`<button class="primary" id="retry">Làm lại ${wrong.length} câu sai</button>`:''}<button class="secondary" data-pos="0">Xem lại từ đầu</button>`:
 `<div class="title"><strong class="blue">Câu ${pos+1} / ${group.length} · Chương ${q.ch}</strong>${mark('q'+q.id)}</div>
 <h2>${esc(q.title)}</h2><div class="answers">${q.options.map((o,i)=>`<button data-choice="${i}" ${q.id in answers?'disabled':''} class="${q.id in answers?(i===q.key?'good':i===answers[q.id]?'bad':''):''}"><b>${'ABCD'[i]}</b>${esc(o)}${q.id in answers&&(i===q.key||i===answers[q.id])?ico(i===q.key?'check':'x'):''}</button>`).join('')}</div>
 ${q.id in answers?answerPanel(q,answers[q.id]):''}
 ${source(q.ch,q.slides)}
 <div class="foot"><button class="secondary" data-pos="${pos-1}" ${pos?'':'disabled'}>Câu trước</button><strong>${score} đúng · ${answered.length-score} sai</strong><button class="primary" id="next">${answered.length===group.length?'Xem kết quả':pos===group.length-1?'Câu chưa làm':'Câu tiếp'}</button></div>`)+
 '</section></div>'
 const btn=$('.grid .active')
 if(btn){
  const grid=$('.grid')
  if(innerWidth<=820)grid.scrollLeft=btn.offsetLeft-grid.offsetLeft-90
  else grid.scrollTop=btn.offsetTop-grid.offsetTop-grid.clientHeight/2+17
 }
}
function essayPage(){
 const [ch,slides,title,problem,steps,sql,test,tree]=essays[essay]
 if(essay>=labStart)labSection=Number(ch.slice(-1))
 const list=essayOrder.filter(i=>labOnly?i>=labStart:!slidesOnly||(i>=firstNewEssay&&i<labStart))
 const index=list.indexOf(essay)
 put('essay',essay)
 put('labEssaysOnly',labOnly);put('newEssaysOnly',slidesOnly)
 main.innerHTML=hero('Tự luận <em>MySQL</em>','Thiết kế truy vấn','<p>Đọc đề, chọn cách giải và tự viết SQL trước khi đối chiếu bài mẫu.</p>')+
 `<div class="layout practice"><aside class="panel side"><h2>${ico('list')}Bài tự luận mẫu</h2>${newFilter('labOnly',labOnly,essays.length-labStart,'Chỉ xem bài Lab')}${newFilter('newEssays',slidesOnly,labStart-firstNewEssay,'Bài mới theo slide')}<div class="elist">${list.map((i,k)=>{
   const [c,,t]=essays[i]
   return (c!==essays[list[k-1]]?.[0]?`<strong>${sectionLabel(c)}</strong>`:'')+`<button data-essay="${i}" class="${i===essay?'chosen':''}">${t}</button>`
 }).join('')}</div></aside>
 <section class="panel task" id="task">
 <div class="title"><strong class="blue">Bài ${index+1} / ${list.length} · ${sectionLabel(ch)}</strong>${mark('e'+essay)}</div>
 <h2>${title}</h2>${source(ch,slides)}
 <h3>Đề bài</h3><p>${esc(problem)}</p>
 <details open><summary>Hướng giải ${ico('down')}</summary><ol>${steps.split('|').map(s=>`<li>${esc(s)}</li>`).join('')}</ol></details>
 <h3><label for="draft">Bài làm của bạn</label></h3><textarea id="draft" spellcheck="false" placeholder="-- Viết truy vấn MySQL tại đây..."></textarea>
 <small>Nháp lưu trên trình duyệt này. Trang không thực thi SQL.</small>
 <details class="solution"><summary>Lời giải mẫu ${ico('down')}</summary>${essayKnowledge(essay)}${tree?code(tree,'Cây ban đầu và sau tối ưu'):''}${code(sql)}${hint(test,'Tự kiểm tra',true)}</details>
 <div class="foot"><button class="secondary" data-essay="${list[index-1]??essay}" ${index?'':'disabled'}>Bài trước</button><button class="primary" data-essay="${list[(index+1)%list.length]}">${index===list.length-1?'Về bài đầu':'Bài tiếp theo'}</button></div></section></div>`
 $('#draft').value=read('draft'+essay,'')
 $('#draft').oninput=e=>put('draft'+essay,e.target.value)
 const active=$('.elist .chosen')
 const box=$('.elist')
 box.scrollTop+=active.getBoundingClientRect().top-box.getBoundingClientRect().top-54
}
function render(){
 const variables=new Map([['#case',caseTopic],['#if-else',ifNote.id],['#bien',variableTopic],['#tham-so',parameterTopic]]).get(location.hash)
 if(variables){ci=3;mode=0;term='';expanded=new Set([variables])}
 page=Math.max(0,pages.findIndex(p=>location.hash==='#'+p[0]))
 $('nav').innerHTML=pages.map(([h,icon,label],i)=>`<a href="#${h}" ${i===page?'aria-current="page"':''}>${ico(icon)}${label}</a>`).join('')
 document.title=pages[page][2]+' MySQL · SQLNote'
 ;[review,quizPage,essayPage,labPage][page]()
 window.scrollTo(0,0)
 if(variables)document.getElementById(variables).scrollIntoView()
}
function showTask(){
 ;(page===1?quizPage:essayPage)()
 if($('#task').getBoundingClientRect().top<0||innerWidth<=820)$('#task').scrollIntoView({block:'start'})
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if(d.caseValue){
  $('#caseTrace').innerHTML=caseResult(+d.caseValue)
  $('#caseTrace [aria-pressed="true"]').focus({preventScroll:true})
 }
 if(d.limit){
  $('#ifTrace').innerHTML=limitResult(+d.limit)
  $('#ifTrace [aria-pressed="true"]').focus({preventScroll:true})
 }
 if(d.scopeStep){
  $('#scopeTrace').innerHTML=scopeStep(+d.scopeStep)
  $('#scopeTrace [aria-pressed="true"]').focus({preventScroll:true})
 }
 if(d.stage){
  $('#variableTrace').innerHTML=variableStep(+d.stage)
  document.querySelector('[data-stage="'+d.stage+'"]').focus({preventScroll:true})
 }
 if(b.id==='theme'){dark=!dark;put('dark',dark);theme()}
 if(b.id==='saved')viewSaved()
 if(b.id==='dismiss')modal.close()
 if(d.save){
  saved=saved.includes(d.save)?saved.filter(id=>id!==d.save):[d.save,...saved]
  put('saved',saved);updateSaved()
  document.querySelectorAll('[data-save="'+d.save+'"]').forEach(btn=>btn.outerHTML=mark(d.save))
  if(modal.open)viewSaved()
 }
 if(d.goto)jump(d.goto)
 if(d.lab){labSection=+d.lab;labPage();if(innerWidth<=820||$('#labBody').getBoundingClientRect().top<0)$('#labBody').scrollIntoView()}
 if(d.solve){labOnly=true;slidesOnly=false;jump('e'+d.solve)}
 if(b.id==='zoomSchema')$('#schemaModal').showModal()
 if(b.id==='hideSchema')$('#schemaModal').close()
 if(d.zoom)$('#schemaModal img').style.width=d.zoom+'%'
 if('copy' in d){
  const t=b.closest('.code').querySelector('code').textContent
  try{await navigator.clipboard.writeText(t);toast('Đã sao chép')}catch{
   const r=document.createRange();r.selectNodeContents(b.closest('.code').querySelector('code'))
   window.getSelection().removeAllRanges();window.getSelection().addRange(r)
   toast(document.execCommand('copy')?'Đã sao chép':'Đã chọn nội dung. Nhấn Ctrl+C để sao chép.')
  }
 }
 if(d.ch){
  ci=+d.ch;term='';$('#find').value='';refreshNotes(true)
  if($('#lesson').getBoundingClientRect().top<0||innerWidth<=820)$('#lesson').scrollIntoView({block:'start'})
 }
 if(d.note){
  if(expanded.has(d.note))expanded.delete(d.note);else expanded.add(d.note)
  refreshNotes();document.querySelector('[data-note="'+d.note+'"]').focus({preventScroll:true})
 }
 if(b.id==='newQuestions'){
  Object.assign(quiz,{onlyNew:!quiz.onlyNew,retry:null,pos:0,done:false})
  showTask()
 }
 if(b.id==='newEssays'){
  slidesOnly=!slidesOnly;labOnly=false
  if(slidesOnly&&(essay<firstNewEssay||essay>=labStart))essay=essayOrder.find(i=>i>=firstNewEssay&&i<labStart&&essays[i][0]===essays[essay][0])??firstNewEssay
  showTask()
 }
 if(b.id==='labOnly'){
  slidesOnly=false
  labOnly=!labOnly
  if(labOnly&&essay<labStart)essay=labStart
  showTask()
 }
 if(d.scope){Object.assign(quiz,{scope:d.scope,pos:0,retry:null,done:false});showTask()}
 if(d.pos){quiz.pos=+d.pos;quiz.done=false;showTask()}
 if(d.choice){quiz.answers[pool()[quiz.pos].id]=+d.choice;quizPage()}
 if(b.id==='next'){
  const group=pool(),left=group.findIndex(q=>!(q.id in quiz.answers))
  if(left<0)quiz.done=true
  else quiz.pos=quiz.pos===group.length-1?left:quiz.pos+1
  showTask()
 }
 if(b.id==='reset'||b.id==='retry'){
  if(b.id==='retry')quiz.retry=pool().filter(q=>quiz.answers[q.id]!==q.key).map(q=>q.id)
  else if(!confirm('Xóa câu trả lời trong bộ đang chọn để làm lại?'))return
  pool().forEach(q=>delete quiz.answers[q.id]);quiz.done=false;quiz.pos=0;showTask()
 }
 if(d.essay){essay=+d.essay;showTask()}
})
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!page&&!modal.open&&e.target!==$('#find')){e.preventDefault();$('#find').focus()}
})
window.addEventListener('hashchange',render)
theme();updateSaved();render()
