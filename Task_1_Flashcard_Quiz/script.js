const KEY='codealpha_flashcards_v1';
const seed=[
 {q:'What is machine learning?',a:'A branch of AI where systems learn patterns from data instead of being explicitly programmed.'},
 {q:'What is overfitting?',a:'When a model memorises training data and performs poorly on new, unseen data.'},
 {q:'What does API stand for?',a:'Application Programming Interface: a way for software to talk to other software.'},
 {q:'What is a neural network?',a:'A model made of layers of connected nodes that learns by adjusting weights.'},
 {q:'What is Git used for?',a:'Version control: tracking changes in code and collaborating with others.'}
];
let cards=load(),i=0,flipped=false,editId=null;
const $=s=>document.querySelector(s);
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(d))return d}catch(e){}return seed.map((c,n)=>({id:Date.now()+n,...c}))}
function save(){try{localStorage.setItem(KEY,JSON.stringify(cards))}catch(e){}}
function esc(s){const d=document.createElement('div');d.textContent=s;return d.innerHTML}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),1800)}

function render(){
  const app=$('#app');
  if(!cards.length){
    app.innerHTML='<div class="empty"><h2>No flashcards yet</h2><p>Create your first card to start studying.</p><button class="btn-primary" onclick="openEditor()">+ Add your first card</button></div>';
    return;
  }
  i=Math.min(i,cards.length-1);const c=cards[i];
  app.innerHTML=`
  <div class="progress-row"><span>Card ${i+1} of ${cards.length}</span><span>${Math.round((i+1)/cards.length*100)}%</span></div>
  <div class="bar"><i style="width:${(i+1)/cards.length*100}%"></i></div>
  <div class="scene"><div class="card ${flipped?'flipped':''}" id="card">
    <div class="face front"><span class="tag">Question</span><p class="text">${esc(c.q)}</p></div>
    <div class="face back"><span class="tag">Answer</span><p class="text">${esc(c.a)}</p></div>
  </div></div>
  <div class="controls">
    <button class="btn-ghost" id="prev" ${i===0?'disabled':''}>Previous</button>
    <button class="btn-primary show" id="flip">${flipped?'Hide Answer':'Show Answer'}</button>
    <button class="btn-ghost" id="next" ${i===cards.length-1?'disabled':''}>Next</button>
  </div>
  <div class="tools">
    <button class="btn-ghost" id="editBtn">Edit card</button>
    <button class="btn-danger" id="delBtn">Delete card</button>
    <button class="btn-ghost" id="shuffleBtn">Shuffle</button>
  </div>
  <p class="hint">Shortcuts: ← Previous &nbsp; → Next &nbsp; Space Flip</p>`;
  $('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);$('#flip').onclick=flip;
  $('#card').onclick=flip;
  $('#editBtn').onclick=()=>openEditor(c.id);
  $('#delBtn').onclick=()=>del(c.id);
  $('#shuffleBtn').onclick=()=>{cards.sort(()=>Math.random()-.5);i=0;flipped=false;save();render();toast('Cards shuffled')};
}
function flip(){flipped=!flipped;$('#card').classList.toggle('flipped',flipped);$('#flip').textContent=flipped?'Hide Answer':'Show Answer'}
function go(d){const n=i+d;if(n<0||n>=cards.length)return;i=n;flipped=false;render()}

function openEditor(id=null){
  editId=id;const c=cards.find(x=>x.id===id);
  $('#editorTitle').textContent=c?'Edit flashcard':'Add flashcard';
  $('#qIn').value=c?c.q:'';$('#aIn').value=c?c.a:'';$('#err').textContent='';
  $('#editor').showModal();$('#qIn').focus();
}
$('#addBtn').onclick=()=>openEditor();
$('#cancelBtn').onclick=()=>$('#editor').close();
$('#saveBtn').onclick=()=>{
  const q=$('#qIn').value.trim(),a=$('#aIn').value.trim();
  if(!q||!a){$('#err').textContent='Please fill in both the question and the answer.';return}
  if(editId){const c=cards.find(x=>x.id===editId);c.q=q;c.a=a;toast('Card updated')}
  else{cards.push({id:Date.now(),q,a});i=cards.length-1;flipped=false;toast('Card added')}
  save();$('#editor').close();render();if($('#manager').open)renderList();
};
function del(id){
  if(!confirm('Delete this flashcard? This cannot be undone.'))return;
  cards=cards.filter(c=>c.id!==id);flipped=false;save();render();if($('#manager').open)renderList();toast('Card deleted');
}
function renderList(){
  $('#list').innerHTML=cards.length?cards.map((c,n)=>`<div class="item"><p>${n+1}. ${esc(c.q)}</p>
  <button class="btn-ghost" onclick="$('#manager').close();openEditor(${c.id})">Edit</button>
  <button class="btn-danger" onclick="del(${c.id})">Delete</button></div>`).join(''):'<p style="color:var(--muted)">No cards to show.</p>';
}
$('#manageBtn').onclick=()=>{renderList();$('#manager').showModal()};
$('#closeMgr').onclick=()=>$('#manager').close();

document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]')||['TEXTAREA','INPUT'].includes(e.target.tagName)||!cards.length)return;
  if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1);
  else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();flip()}
});
render();