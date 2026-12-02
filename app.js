'use strict';
const $=id=>document.getElementById(id);
const KEY='english-lab-v1';
let state={known:[],favorites:[],mistakes:[],right:0,attempts:0,theme:'light',customWords:[],categories:{}};
try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved&&typeof saved==='object')state={...state,...saved};}catch(e){console.warn('Pokrok sa nepodarilo načítať.',e);}
const BASE_WORDS=[...WORDS];
const CATEGORIES=['Wordless','Clueless','Škola','Cestovanie','Bežná angličtina','Informatika','Nezaradené'];
const validCategory=c=>CATEGORIES.includes(c)?c:'Nezaradené';
const wordId=s=>s.trim().replace(/\s+/g,' ').toLowerCase();
function cleanWord(x){if(!x||typeof x.en!=='string'||typeof x.sk!=='string')return null;const en=x.en.trim().replace(/\s+/g,' '),sk=x.sk.trim(),example=typeof x.example==='string'?x.example.trim():'';if(!en||!sk||en.length>160||sk.length>500||example.length>1000)return null;return {id:wordId(en),en,sk,example,category:validCategory(x.category),custom:true};}
state.categories=state.categories&&typeof state.categories==='object'&&!Array.isArray(state.categories)?state.categories:{};
const seenIds=new Set(BASE_WORDS.map(w=>w.id));
state.customWords=(Array.isArray(state.customWords)?state.customWords:[]).map(cleanWord).filter(w=>{if(!w||seenIds.has(w.id))return false;seenIds.add(w.id);return true;});
function rebuildWords(){WORDS.splice(0,WORDS.length,...BASE_WORDS.map(w=>({...w,category:validCategory(Object.hasOwn(state.categories,w.id)?state.categories[w.id]:null)})),...state.customWords);WORDS.sort((a,b)=>a.en.localeCompare(b.en,'en'));}
rebuildWords();
for(const key of ['known','favorites','mistakes'])state[key]=Array.isArray(state[key])?state[key].filter(id=>WORDS.some(w=>w.id===id)):[];
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));$('storageWarning').hidden=true;}catch(e){console.warn('Pokrok sa nepodarilo uložiť.',e);$('storageWarning').hidden=false;}stats();}
function toggle(list,id){state[list]=state[list].includes(id)?state[list].filter(x=>x!==id):[...state[list],id];save();}
function mark(word,correct,test=false){if(!word)return;state.known=state.known.filter(x=>x!==word.id);state.mistakes=state.mistakes.filter(x=>x!==word.id);state[correct?'known':'mistakes'].push(word.id);if(test){state.attempts++;if(correct)state.right++;}save();}
function stats(){ $('total').textContent=WORDS.length;$('customTotal').textContent=state.customWords.length;$('known').textContent=state.known.length;$('wrong').textContent=state.mistakes.length;$('accuracy').textContent=state.attempts?Math.round(state.right/state.attempts*100)+' %':'—';const pct=Math.round(state.known.length/WORDS.length*100);$('progress').value=pct;$('progressText').textContent=pct+' %';}
function el(tag,txt,cls){const node=document.createElement(tag);if(txt!==undefined)node.textContent=txt;if(cls)node.className=cls;return node;}
function shuffle(list){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const pick=list=>list[Math.floor(Math.random()*list.length)];
function normalize(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();}
const validPage = page =>
    !!document.getElementById(page)?.classList.contains('page');

function show(page, updateAddress = true) {
    if (!validPage(page)) {
        page = 'home';
    }

    if (updateAddress && location.hash !== '#' + page) {
        history.pushState(null, '', '#' + page);
    }

    document.querySelectorAll('.page').forEach(p => {
        p.hidden = p.id !== page;
    });

    document.querySelectorAll('nav button').forEach(b => {
        b.classList.toggle('active', b.dataset.page === page);
    });

    if (page === 'dictionary') {
        dictionary();
    }

    if (page === 'mywords') {
        renderCustom();
    }

    if (page === 'favorites') {
        renderWords('favList',
            WORDS.filter(w => state.favorites.includes(w.id)));
    }

    if (page === 'mistakes') {
        renderWords('mistakeList',
            WORDS.filter(w => state.mistakes.includes(w.id)));
    }

    if (page === 'cards' && !cardQueue.length) {
        initCards();
    }

    if (page === 'write' && !writeWord) {
        nextWrite();
    }

    stats();
}

window.addEventListener('hashchange', () => {
    show(location.hash.slice(1), false);
});document.querySelectorAll('[data-page],[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.page||b.dataset.go));
function theme(){document.documentElement.classList.toggle('dark',state.theme==='dark');}
$('theme').onclick=()=>{state.theme=state.theme==='dark'?'light':'dark';theme();save();};
function randomWord(){const w=pick(WORDS);$('dailyWord').textContent=w.en;$('dailyMeaning').textContent=w.sk;}
$('randomWord').onclick=randomWord;
function renderWords(target,items){const root=$(target);root.replaceChildren();if(!items.length){root.append(el('p','Žiadne slová v tejto kategórii.','muted'));return;}const frag=document.createDocumentFragment();for(const w of items){const card=el('article',undefined,'word'),content=el('div'),buttons=el('div',undefined,'word-buttons');content.append(el('h3',w.en),el('p',w.sk),el('small',state.known.includes(w.id)?'Zvládnuté':state.mistakes.includes(w.id)?'Na opakovanie':`${w.en.length} písmen`));if(w.example)content.append(el('p',w.example,'example'));const cat=el('select');cat.setAttribute('aria-label','Kategória: '+w.en);for(const c of CATEGORIES){const op=el('option',c);op.value=c;cat.append(op);}cat.value=w.category;cat.onchange=()=>{if(w.custom){w.category=cat.value;}else{state.categories[w.id]=cat.value;}refreshAfterChange();refresh(target);};content.append(cat);const star=el('button',state.favorites.includes(w.id)?'★':'☆','icon'+(state.favorites.includes(w.id)?' on':''));star.setAttribute('aria-label','Obľúbené: '+w.en);star.setAttribute('aria-pressed',String(state.favorites.includes(w.id)));star.onclick=()=>{toggle('favorites',w.id);refresh(target);};const check=el('button','✓','icon'+(state.known.includes(w.id)?' on':''));check.setAttribute('aria-label','Zvládnuté: '+w.en);check.setAttribute('aria-pressed',String(state.known.includes(w.id)));check.onclick=()=>{if(state.known.includes(w.id))toggle('known',w.id);else mark(w,true);refresh(target);};buttons.append(star,check);card.append(content,buttons);frag.append(card);}root.append(frag);}
function refresh(target){if(target==='wordList')dictionary();else if(target==='favList')renderWords(target,WORDS.filter(w=>state.favorites.includes(w.id)));else renderWords(target,WORDS.filter(w=>state.mistakes.includes(w.id)));}
function dictionary(){const q=normalize($('search').value),length=$('length').value,status=$('status').value;const items=categoryPool('dictionaryCategory').filter(w=>(normalize(w.en+' '+w.sk).includes(q))&&(length==='all'||(length==='9+'?w.en.length>=9:w.en.length===Number(length)))&&(status==='all'||state.known.includes(w.id)===(status==='known')));$('resultCount').textContent=items.length+' slov';renderWords('wordList',items);}
for(const id of ['search','length','status','dictionaryCategory'])$(id).addEventListener(id==='search'?'input':'change',dictionary);
let cardQueue=[],cardIndex=0,flipped=false;
function initCards(){const filter=$('cardFilter').value;cardQueue=shuffle(categoryPool('cardCategory').filter(w=>filter==='all'||(filter==='new'?!state.known.includes(w.id):state[filter].includes(w.id))));cardIndex=0;flipped=false;renderCard();}
function renderCard(){const w=cardQueue[cardIndex],reverse=$('cardMode').value==='sk';$('cardCount').textContent=w?`${cardIndex+1} / ${cardQueue.length}`:'Hotovo';$('cardLabel').textContent=reverse?'SLOVENSKÝ VÝZNAM':'ANGLICKÉ SLOVO';$('cardFront').textContent=w?(reverse?w.sk:w.en):'Všetko precvičené!';$('cardBack').textContent=w?(flipped?((reverse?w.en:w.sk)+(w.example?' · '+w.example:'')):'Klikni pre odpoveď'):'Zmeň výber alebo zamiešaj kartičky.';for(const id of ['flashcard','cardMiss','cardKnown','cardSkip'])$(id).disabled=!w;}
function advanceCard(correct){if(cardQueue[cardIndex]&&correct!==undefined)mark(cardQueue[cardIndex],correct);cardIndex++;flipped=false;renderCard();}
$('flashcard').onclick=()=>{flipped=!flipped;renderCard();};$('cardMiss').onclick=()=>advanceCard(false);$('cardKnown').onclick=()=>advanceCard(true);$('cardSkip').onclick=()=>advanceCard();$('shuffle').onclick=initCards;$('cardMode').onchange=()=>{flipped=false;renderCard();};$('cardFilter').onchange=initCards;$('cardCategory').onchange=initCards;$('reviewMistakes').onclick=()=>{$('cardFilter').value='mistakes';$('cardCategory').value='all';initCards();show('cards');};
let quiz=[],qi=0,score=0,quizReverse=false,answered=false;
$('startQuiz').onclick=()=>{quiz=shuffle(categoryPool('quizCategory')).slice(0,Number($('quizSize').value));qi=0;score=0;quizReverse=$('quizMode').value==='sk';showQuestion();};
function showQuestion(){const root=$('quizArea');root.replaceChildren();answered=false;if(!quiz.length){root.append(el('p','V tejto kategórii nie sú žiadne slová.','muted'));return;}if(qi>=quiz.length){root.append(el('h2',`Výsledok: ${score} / ${quiz.length}`),el('p','Chybné slová nájdeš v sekcii Opakovanie chýb.','muted'));return;}const w=quiz[qi],label=x=>quizReverse?x.en:x.sk;const distractors=shuffle(WORDS.filter(x=>x.id!==w.id&&label(x)!==label(w)));const unique=[];for(const x of distractors){if(!unique.some(y=>label(y)===label(x)))unique.push(x);if(unique.length===3)break;}root.append(el('p',`Otázka ${qi+1} z ${quiz.length} · Správne: ${score}`,'muted'),el('p',quizReverse?w.sk:w.en,'question'));const opts=el('div',undefined,'options');const feedback=el('p','','spaced');const next=el('button','Ďalšia otázka →','primary');next.hidden=true;next.onclick=()=>{qi++;showQuestion();};for(const x of shuffle([w,...unique])){const b=el('button',label(x),'option');b.dataset.id=x.id;b.onclick=()=>{if(answered)return;answered=true;const ok=x.id===w.id;if(ok)score++;mark(w,ok,true);for(const button of opts.children){button.disabled=true;if(button.dataset.id===w.id)button.classList.add('correct');}if(!ok)b.classList.add('incorrect');feedback.textContent=ok?'Správne!':`Správna odpoveď: ${label(w)}`;feedback.className='spaced '+(ok?'good':'bad');next.hidden=false;};opts.append(b);}root.append(opts,feedback,next);}
let writeWord=null,writeAnswered=false;
function nextWrite(){const available=categoryPool('writeCategory'),pool=available.filter(w=>w.id!==writeWord?.id);writeWord=pick(pool.length?pool:available);writeAnswered=false;if(!writeWord){$('writePrompt').textContent='V tejto kategórii nie sú žiadne slová.';$('writeInput').value='';$('writeInput').disabled=true;$('writeFeedback').textContent='';$('writeForm').querySelector('button').disabled=true;return;}$('writePrompt').textContent=writeWord.sk;$('writeInput').value='';$('writeInput').disabled=false;$('writeFeedback').textContent='';$('writeFeedback').className='';$('writeForm').querySelector('button').disabled=false;}
$('nextWrite').onclick=nextWrite;$('writeCategory').onchange=nextWrite;$('writeForm').onsubmit=e=>{e.preventDefault();if(!writeWord||writeAnswered)return;const value=$('writeInput').value.trim();if(!value)return;writeAnswered=true;const ok=normalize(value)===normalize(writeWord.en);mark(writeWord,ok,true);$('writeFeedback').textContent=ok?'Správne! ✓':`Správna odpoveď: ${writeWord.en}`;$('writeFeedback').className=ok?'good':'bad';$('writeInput').disabled=true;$('writeForm').querySelector('button').disabled=true;};

// Správa vlastného slovníka a kategórií.
function categoryPool(id){const c=$(id).value;return WORDS.filter(w=>c==='all'||w.category===c||(c==='custom'&&w.custom));}
function fillCategories(id,filter=false){const select=$(id);if(filter){let o=el('option','Všetky kategórie');o.value='all';select.append(o);o=el('option','Moje slovíčka');o.value='custom';select.append(o);}for(const c of CATEGORIES){const o=el('option',c);o.value=c;select.append(o);}if(!filter)select.value='Bežná angličtina';}
for(const id of ['dictionaryCategory','cardCategory','quizCategory','writeCategory','myCategory'])fillCategories(id,true);
for(const id of ['customCategory','bulkCategory'])fillCategories(id);
let editingId=null;
function message(text,error=false){$('customMessage').textContent=text;$('customMessage').className=error?'bad':'good';}
function clearEditor() {
    // Zapamatanie vybranej kategorie
    const category = $('customCategory').value;

    editingId = null;

    // Vycistenie formulara
    $('customForm').reset();

    // Obnovenie vybranej kategorie
    $('customCategory').value = validCategory(category);

    $('wordFormTitle').textContent = 'Pridať nové slovíčko';
    $('customSubmit').textContent = 'Pridať slovíčko';
    $('cancelEdit').hidden = true;
}function refreshAfterChange() {
    // Zapamatanie aktualnej podstranky
    const activePage =
        document.querySelector('.page:not([hidden])')?.id
        || 'home';

    // Aktualizacia slovnika
    rebuildWords();
    save();

    renderCustom();
    dictionary();

    // Obnovenie karticiek
    cardQueue = [];
    cardIndex = 0;
    flipped = false;

    // Obnovenie pisania
    writeWord = null;

    // Obnovenie testov
    quiz = [];
    qi = 0;
    score = 0;
    answered = false;

    $('quizArea').textContent =
        'Slovník sa aktualizoval. Spusti nový test.';

    randomWord();

    // Zobrazenie povodnej podstranky
    show(activePage, false);
}function editWord(w){editingId=w.id;$('customEn').value=w.en;$('customSk').value=w.sk;$('customExample').value=w.example||'';$('customCategory').value=w.category;$('wordFormTitle').textContent='Upraviť slovíčko';$('customSubmit').textContent='Uložiť zmeny';$('cancelEdit').hidden=false;$('customEn').focus();}
function deleteWord(w){if(!confirm('Odstrániť slovíčko '+w.en+'?'))return;state.customWords=state.customWords.filter(x=>x.id!==w.id);for(const key of ['known','favorites','mistakes'])state[key]=state[key].filter(id=>id!==w.id);if(editingId===w.id)clearEditor();refreshAfterChange();message('Slovíčko bolo odstránené.');}
function renderCustom(){const q=normalize($('customSearch').value);const c=$('myCategory').value;const items=state.customWords.filter(w=>(c==='all'||c==='custom'||w.category===c)&&normalize(w.en+' '+w.sk+' '+w.example).includes(q)).sort((a,b)=>a.en.localeCompare(b.en,'en'));$('customCount').textContent=state.customWords.length+' pridaných · '+items.length+' zobrazených';const root=$('customList');root.replaceChildren();if(!items.length){root.append(el('p',state.customWords.length?'Žiadne zodpovedajúce slová.':'Zatiaľ nemáš pridané vlastné slovíčka.','muted'));return;}for(const w of items){const card=el('article',undefined,'word custom-word'),body=el('div'),buttons=el('div',undefined,'word-buttons');body.append(el('h3',w.en),el('p',w.sk),el('small',w.category));if(w.example)body.append(el('p',w.example,'example'));const edit=el('button','Upraviť','secondary'),del=el('button','Zmazať','secondary');edit.onclick=()=>editWord(w);del.onclick=()=>deleteWord(w);buttons.append(edit,del);card.append(body,buttons);root.append(card);}}
$('customSearch').oninput=renderCustom;$('myCategory').onchange=renderCustom;$('cancelEdit').onclick=clearEditor;
$('customForm').onsubmit = e => {
    // Zabranenie obnoveniu stranky
    e.preventDefault();

    const w = cleanWord({
        en: $('customEn').value,
        sk: $('customSk').value,
        example: $('customExample').value,
        category: $('customCategory').value
    });

    // Kontrola vstupov
    if (!w) {
        message(
            'Vyplň platné anglické slovo a slovenský preklad.',
            true
        );
        return;
    }

    // Kontrola duplicit
    if (WORDS.some(x => x.id === w.id && x.id !== editingId)) {
        message('Toto slovo už v slovníku existuje.', true);
        return;
    }

    // Uprava existujuceho slovicka
    if (editingId) {
        const old = editingId;

        state.customWords = state.customWords.map(x =>
            x.id === old ? w : x
        );

        for (const key of ['known', 'favorites', 'mistakes']) {
            state[key] = state[key].map(id =>
                id === old ? w.id : id
            );
        }
    } else {
        // Pridanie noveho slovicka
        state.customWords.push(w);
    }

    const edited = !!editingId;

    // Vycistenie formulara
    clearEditor();

    // Aktualizacia bez zmeny podstranky
    refreshAfterChange();

    // Informacia o ulozeni
    message(
        edited
            ? 'Zmeny boli uložené.'
            : 'Slovíčko bolo pridané.'
    );

    // Presunutie kurzora na anglicke slovo
    $('customEn').focus({
        preventScroll: true
    });
};function parseLines(str,category){return str.replace(/^\uFEFF/,'').split(/\r?\n/).filter(s=>s.trim()).map(line=>{const parts=line.split('|');if(parts.length<2||parts.length>4)return null;const [en,sk,example='',cat='']=parts;return {en,sk,example,category:cat.trim()||category};});}
function addBatch(rows){const ids=new Set(WORDS.map(w=>w.id));let added=0,duplicates=0,invalid=0;for(const row of rows){const w=cleanWord(row);if(!w){invalid++;continue;}if(ids.has(w.id)){duplicates++;continue;}ids.add(w.id);state.customWords.push(w);added++;}if(added)refreshAfterChange();message(`Pridané: ${added} · Duplicity: ${duplicates} · Neplatné: ${invalid}`,!added&&invalid>0);return {added,duplicates,invalid};}
$('bulkForm').onsubmit=e=>{e.preventDefault();const result=addBatch(parseLines($('bulkText').value,$('bulkCategory').value));if(!result.invalid)$('bulkText').value='';};
function exportWords(items,name){const data={version:2,words:items.map(({en,sk,example='',category})=>({en,sk,example,category}))};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('exportCustom').onclick=()=>exportWords(state.customWords,'english-lab-moje-slova.json');$('exportAll').onclick=()=>exportWords(WORDS,'english-lab-slovnik.json');
$('importFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>5*1024*1024)throw Error('Súbor je väčší ako 5 MB.');const text=(await file.text()).replace(/^\uFEFF/,'');let rows;if(file.name.toLowerCase().endsWith('.json')||/^[\s]*[\[{]/.test(text)){const obj=JSON.parse(text);rows=Array.isArray(obj)?obj:obj.words;if(!Array.isArray(rows))throw Error('JSON musí obsahovať zoznam words.');}else rows=parseLines(text,$('bulkCategory').value);addBatch(rows);}catch(err){message('Import sa nepodaril: '+err.message,true);}finally{e.target.value='';}};

theme();
stats();
randomWord();
dictionary();
initCards();
nextWrite();
renderCustom();

$('quizArea').textContent =
    'Vyber počet otázok a klikni na Nový test.';

// Obnovenie poslednej otvorenej podstranky
show(location.hash.slice(1), false);
