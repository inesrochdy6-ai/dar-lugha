(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const C=window.DAR_CURRICULUM;
const store={get(k,d){try{const v=localStorage.getItem('darLugha_'+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('darLugha_'+k,JSON.stringify(v))}catch(e){}}};
let profile=store.get('profile',{firstName:''}), completed=store.get('completed',[]), due=store.get('due',{}), theme=store.get('theme','light'), reduced=store.get('reduced',false), environment=store.get('environment','Académie marocaine');
let currentPage='home',currentLesson={chapter:0,lesson:0},timerId=null,secondsLeft=600,cardIndex=0,showMeaning=true,recognition=null,spotifyWasPlaying=false;
const pages=['home','parcours','cours','lecon','vocabulaire','oral','evaluations','revision','settings'];
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function go(page){if(!pages.includes(page))return;currentPage=page;$$('.page').forEach(p=>p.classList.toggle('active',p.id===page));$$('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));$('#nav').classList.remove('open');window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});if(page==='vocabulaire')renderVocab();if(page==='parcours')renderLevels();if(page==='cours')renderChapters();if(page==='home')updateHome();}
$$('[data-page]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
$('#menuBtn').addEventListener('click',()=>$('#nav').classList.toggle('open'));
function updateProfile(){const name=profile.firstName||'';$('#greeting').textContent=name?'Marhba, '+name+' ! أهلاً وسهلاً':'Marhba ! أهلاً وسهلاً';$('#avatar').textContent=name?name.charAt(0).toUpperCase():'د';$('#profileLabel').textContent=name||'Mon espace';}
function openProfile(){$('#firstName').value=profile.firstName||'';$('#profileModal').classList.remove('hidden');$('#firstName').focus();}
$('#profileBtn').addEventListener('click',openProfile);$('#editProfile').addEventListener('click',openProfile);
$('#closeModal').addEventListener('click',()=>$('#profileModal').classList.add('hidden'));
$('#saveName').addEventListener('click',()=>{profile.firstName=$('#firstName').value.trim().slice(0,28);store.set('profile',profile);updateProfile();$('#profileModal').classList.add('hidden');});
$('#profileModal').addEventListener('click',e=>{if(e.target.id==='profileModal')$('#profileModal').classList.add('hidden')});
function setTheme(next){theme=next;document.documentElement.dataset.theme=theme;store.set('theme',theme);const dark=theme==='dark';$('#themeToggle').textContent=dark?'☀':'☾';$('#themeToggle').title=dark?'Activer le mode clair':'Activer le mode nuit';$('#themeToggle').setAttribute('aria-label',$('#themeToggle').title);$('#darkSwitch').setAttribute('aria-checked',String(dark));}
function setReduced(v){reduced=!!v;store.set('reduced',reduced);$('#motionSwitch').setAttribute('aria-checked',String(reduced));$('#motionToggle').textContent=reduced?'◌':'✧';$('#motionToggle').title=reduced?'Animations réduites':'Réduire les animations';}
setTheme(theme);setReduced(reduced);
$('#themeToggle').addEventListener('click',()=>setTheme(theme==='dark'?'light':'dark'));
$('#darkSwitch').addEventListener('click',()=>setTheme(theme==='dark'?'light':'dark'));
$('#motionToggle').addEventListener('click',()=>setReduced(!reduced));
$('#motionSwitch').addEventListener('click',()=>setReduced(!reduced));
$('#environment').value=environment;document.body.dataset.environment=environment.toLowerCase().replaceAll(' ','-');$('#environment').addEventListener('change',e=>{environment=e.target.value;store.set('environment',environment);document.body.dataset.environment=environment.toLowerCase().replaceAll(' ','-')});
$('#replayIntro').addEventListener('click',()=>{try{sessionStorage.removeItem('darLughaIntroSeen')}catch(e){}location.reload()});
function allLessons(){return C.chapters.flatMap((ch,ci)=>ch.lessons.map((l,li)=>({...l,chapter:ci,lesson:li,chapterTitle:ch.title})));}
function lessonKey(ci,li){return ci+'-'+li}
function updateHome(){const total=C.chapters.reduce((n,ch)=>n+ch.lessons.length,0);$('#progressBar').style.width=(completed.length/total*100)+'%';$('#progressText').textContent=completed.length+' leçon'+(completed.length!==1?'s':'')+' terminée'+(completed.length!==1?'s':'');const dueWords=C.vocabulary.filter(v=>due[v[1]]!==undefined&&due[v[1]]<=Date.now()).length;$('#reviewCount').textContent=dueWords;$('#homeCities').innerHTML=C.levels.map((l,i)=>'<div class="city '+(i===0?'done':'locked')+'"><div class="seal">'+(i===0?'✦':'◇')+'</div><strong>'+escapeHTML(l.city)+'</strong><small>'+escapeHTML(l.code)+'</small></div>').join('');}
function renderLevels(){$('#levelList').innerHTML=C.levels.map((l,i)=>'<article class="level-row"><div class="level-code">'+escapeHTML(l.code)+'</div><div><h3>'+escapeHTML(l.title)+' · '+escapeHTML(l.city)+'</h3><p>'+escapeHTML(l.desc)+'</p></div><span class="tag '+(i===0?'green':'')+'">'+escapeHTML(l.status)+'</span></article>').join('');}
function renderChapters(){$('#courseChapters').innerHTML=C.chapters.map((ch,ci)=>'<article class="chapter"><div class="eyebrow">Chapitre '+(ci+1)+'</div><h3>'+escapeHTML(ch.title)+'</h3><p>'+escapeHTML(ch.goal)+'</p><div class="lesson-list">'+ch.lessons.map((l,li)=>'<div class="lesson-item"><div><strong>'+escapeHTML(l.title)+'</strong><small>'+ (completed.includes(lessonKey(ci,li))?'Leçon terminée':'Leçon · environ 15 min')+'</small></div><button data-open-lesson="'+ci+'-'+li+'">Ouvrir →</button></div>').join('')+'</div></article>').join('');$$('[data-open-lesson]').forEach(b=>b.addEventListener('click',()=>{const [ci,li]=b.dataset.openLesson.split('-').map(Number);openLesson(ci,li)}));}
function openLesson(ci,li){currentLesson={chapter:ci,lesson:li};const ch=C.chapters[ci],l=ch.lessons[li];$('#lessonBreadcrumb').textContent='A1 · Chapitre '+(ci+1)+' · Leçon '+(li+1);$('#lessonPageTitle').textContent=l.title;$('#lessonOutline').innerHTML=['Objectif','Rappel','Compréhension orale','Vocabulaire','Grammaire','Compréhension écrite','Exercice guidé','Expression écrite','Expression orale','Bilan'].map((s,i)=>'<div class="lesson-item"><div><strong>'+s+'</strong><small>Étape '+(i+1)+'</small></div></div>').join('');
const vocab=l.dialogue.map(row=>'<div class="vocab-row"><span class="arabic" dir="rtl">'+escapeHTML(row[0])+'</span><strong>'+escapeHTML(row[1])+'</strong><small class="translation">'+escapeHTML(row[2])+'</small></div>').join('');
$('#lessonContent').innerHTML='<div class="toolbar"><span class="tag green">A1 · Chapitre '+(ci+1)+' · Leçon '+(li+1)+'</span><span class="tag gold">À vérifier par un locuteur natif</span></div><h2>'+escapeHTML(l.title)+'</h2><p><strong>Objectif.</strong> '+escapeHTML(l.objective)+'</p><div class="lesson-step">'+['Objectif','Rappel','Écouter','Observer','Lire','Pratiquer','Écrire','Parler','Bilan'].map((s,i)=>'<span class="step-pill '+(i===0?'active':'')+'">'+(i+1)+'. '+s+'</span>').join('')+'</div><h3>1. Rappel de la leçon précédente</h3><p>'+escapeHTML(l.recap)+'</p><h3>2. Compréhension orale</h3><p>Écoute le dialogue une première fois sans lire la transcription. Puis relance la lecture en suivant les phrases. La voix proposée est une synthèse vocale du navigateur, pas un enregistrement natif.</p><div class="example" id="dialogueBox">'+l.dialogue.map(row=>'<p><span class="arabic" dir="rtl">'+escapeHTML(row[0])+'</span><br><strong>'+escapeHTML(row[1])+'</strong><br><span class="translation">'+escapeHTML(row[2])+'</span></p>').join('')+'</div><div class="toolbar"><button class="btn btn-primary" id="playDialogue">▶ Écouter le dialogue</button><button class="btn btn-secondary" id="toggleLessonTranslation">Masquer les traductions</button></div><h3>3. Vocabulaire</h3><div class="vocab-table">'+vocab+'</div><h3>4. Point de grammaire</h3><p>'+escapeHTML(l.grammar)+'</p><div class="notice">La darija n\'a pas d\'orthographe standard unique. La transcription latine est une aide de lecture ; certaines lettres et prononciations varient selon les régions et les familles.</div><h3>5. Compréhension écrite</h3><div class="example">'+escapeHTML(l.reading)+'</div><h3>6. Exercice guidé</h3><div class="exercise"><strong>'+escapeHTML(l.question)+'</strong><div class="answer-list">'+l.answers.map((a,i)=>'<button class="answer-option" data-answer="'+i+'">'+escapeHTML(a)+'</button>').join('')+'</div><div class="feedback" id="exerciseFeedback" aria-live="polite"></div></div><h3>7. Expression écrite</h3><p>Écris une phrase personnelle en réutilisant au moins un mot de cette leçon. Tu peux ensuite la relire à voix haute.</p><textarea id="writingAnswer" class="text-field" placeholder="Écris ta phrase ici…"></textarea><p class="small muted">La correction automatique n\'est pas activée dans cette version : aucune correction fictive ne sera affichée.</p><h3>8. Expression orale</h3><p>Lis les expressions à voix haute, puis essaie de répondre sans regarder la transcription. Pour une conversation libre, ouvre la rubrique Expression orale.</p><button class="btn btn-secondary" id="goOral">Aller à l\'expression orale</button><h3>9. Bilan</h3><p>Si tu peux reconnaître les expressions, comprendre le dialogue et produire une phrase personnelle, tu peux marquer cette leçon comme terminée. Les mots de la leçon seront ajoutés aux révisions espacées.</p><div class="lesson-controls"><button class="btn btn-secondary" id="previousLesson">← Leçon précédente</button><button class="btn btn-primary" id="finishLesson">Terminer la leçon ✓</button><button class="btn btn-secondary" id="nextLesson">Leçon suivante →</button></div>';
$$('[data-answer]').forEach(b=>b.addEventListener('click',()=>{const ok=Number(b.dataset.answer)===l.correct;$$('[data-answer]').forEach(x=>{x.classList.remove('correct','selected');if(Number(x.dataset.answer)===l.correct)x.classList.add('correct')});$('#exerciseFeedback').textContent=(ok?'Bonne réponse. ':'Pas encore. ')+l.explain;$('#exerciseFeedback').style.color=ok?'var(--green)':'var(--danger)';}));
$('#toggleLessonTranslation').addEventListener('click',()=>{const hidden=$('#dialogueBox').classList.toggle('translations-hidden');$$('#lessonContent .translation').forEach(el=>el.style.visibility=hidden?'hidden':'visible');$('#toggleLessonTranslation').textContent=hidden?'Afficher les traductions':'Masquer les traductions';});
$('#playDialogue').addEventListener('click',()=>speak(l.dialogue.map(r=>r[0]).join('، ')));
$('#goOral').addEventListener('click',()=>{go('oral');$('#oralSceneTitle').textContent=l.title;$('#oralPrompt').textContent='Réutilise les expressions de « '+l.title+' » pour créer un mini dialogue. '+l.objective;});
$('#finishLesson').addEventListener('click',()=>{const key=lessonKey(ci,li);if(!completed.includes(key))completed.push(key);store.set('completed',completed);const now=Date.now();l.dialogue.forEach(row=>{due[row[1]]=now+24*60*60*1000});store.set('due',due);updateHome();$('#finishLesson').textContent='Leçon terminée ✓';$('#finishLesson').disabled=true;});
$('#previousLesson').addEventListener('click',()=>{if(li>0)openLesson(ci,li-1);else if(ci>0)openLesson(ci-1,C.chapters[ci-1].lessons.length-1)});
$('#nextLesson').addEventListener('click',()=>{if(li<C.chapters[ci].lessons.length-1)openLesson(ci,li+1);else if(ci<C.chapters.length-1)openLesson(ci+1,0);else go('cours')});
go('lecon');}
function renderVocab(){const q=($('#vocabSearch').value||'').toLowerCase(),f=$('#vocabFilter').value;const arr=C.vocabulary.filter(v=>(f==='all'||v[3]===f)&&v.slice(1,3).join(' ').toLowerCase().includes(q));$('#vocabList').innerHTML=arr.map(v=>'<div class="chapter"><div class="word-card"><div class="arabic" dir="rtl">'+escapeHTML(v[0])+'</div><div class="latin">'+escapeHTML(v[1])+'</div><small class="vocab-meaning">'+escapeHTML(v[2])+'</small></div><span class="tag">'+escapeHTML(v[3])+'</span> <span class="tag gold">À vérifier</span><div class="toolbar" style="margin-top:10px"><button class="btn btn-secondary" data-say="'+escapeHTML(v[0])+'">▶ Écouter</button><button class="btn btn-secondary" data-hide-word>Masquer traduction</button></div></div>').join('')||'<p class="muted">Aucun mot ne correspond à cette recherche.</p>';$('[data-say]').forEach(b=>b.addEventListener('click',()=>speak(b.dataset.say)));$('[data-hide-word]').forEach(b=>b.addEventListener('click',()=>{const el=b.closest('.chapter').querySelector('.vocab-meaning');const hide=el.style.visibility!=='hidden';el.style.visibility=hide?'hidden':'visible';b.textContent=hide?'Afficher traduction':'Masquer traduction';}));}
$('#vocabSearch').addEventListener('input',renderVocab);$('#vocabFilter').addEventListener('change',renderVocab);
function speak(text){pauseSpotify();if(!('speechSynthesis'in window)){alert('La synthèse vocale n’est pas disponible sur ce navigateur.');return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ar-MA';u.rate=.86;u.onend=resumeSpotify;speechSynthesis.speak(u);setTimeout(()=>{if(!speechSynthesis.speaking)resumeSpotify()},Math.max(3000,text.length*130));}
function pauseSpotify(){const f=$('#spotifyFrame iframe');if(f){spotifyWasPlaying=true;f.contentWindow.postMessage(JSON.stringify({method:'pause'}),'https://open.spotify.com');}}
function resumeSpotify(){if(!spotifyWasPlaying)return;spotifyWasPlaying=false;/* Spotify embed may require user action to resume; no autoplay is forced. */}
const scenes=[{title:'Faire connaissance',prompt:'Tu rencontres une personne pour la première fois. Salue-la et présente-toi en quelques phrases simples.'},{title:'Au café',prompt:'Tu arrives dans un café. Salue le serveur et demande poliment de l’eau.'},{title:'Dans la famille',prompt:'Un membre de ta famille te demande comment tu vas. Réponds et demande-lui des nouvelles.'}];let sceneIndex=0;
function setScene(){const s=scenes[sceneIndex%scenes.length];$('#oralSceneTitle').textContent=s.title;$('#oralPrompt').textContent=s.prompt;}
function startMic(){pauseSpotify();const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$('#micStatus').textContent='La reconnaissance vocale n’est pas prise en charge par ce navigateur. Tu peux écrire ta réponse ou t’entraîner à voix haute sans transcription.';return;}try{recognition=new SR();recognition.lang='ar-MA';recognition.continuous=true;recognition.interimResults=true;recognition.onresult=e=>{let text='';for(let i=e.resultIndex;i<e.results.length;i++)text+=e.results[i][0].transcript+' ';$('#oralTranscript').value=text;};recognition.onerror=e=>{$('#micStatus').textContent='Reconnaissance interrompue : '+e.error+'. La reconnaissance de la darija peut être imprécise.'};recognition.onend=()=>{$('#micStatus').textContent='Micro arrêté. La transcription peut contenir des erreurs.';resumeSpotify()};recognition.start();$('#micStatus').textContent='Écoute en cours… parle naturellement. La transcription peut être imparfaite.';}catch(e){$('#micStatus').textContent='Impossible de démarrer le micro : vérifie les autorisations du navigateur.';}}
function stopMic(){if(recognition){recognition.stop();recognition=null;}$('#micStatus').textContent='Micro arrêté.';resumeSpotify();}
$('#micStart').addEventListener('click',startMic);$('#micStop').addEventListener('click',stopMic);setScene();
$('#startQuiz').addEventListener('click',()=>{const ls=allLessons(),questions=ls.slice(0,6).map(l=>({q:l.question,a:l.answers,c:l.correct,ex:l.explain}));let i=0,score=0;function show(){if(i>=questions.length){$('#quizArea').innerHTML='<div class="notice"><strong>Quiz terminé.</strong> '+score+' / '+questions.length+' bonnes réponses. Ce quiz est sans conséquence : reprends les leçons associées si besoin.</div><button class="btn btn-secondary" id="retryQuiz">Recommencer</button>';$('#retryQuiz').onclick=()=>$('#startQuiz').click();return;}const q=questions[i];$('#quizArea').innerHTML='<div class="exercise"><div class="eyebrow">Question '+(i+1)+' / '+questions.length+'</div><strong>'+escapeHTML(q.q)+'</strong><div class="answer-list">'+q.a.map((a,j)=>'<button class="answer-option" data-q="'+j+'">'+escapeHTML(a)+'</button>').join('')+'</div><div class="feedback" id="qfeedback"></div></div>';$$('[data-q]').forEach(b=>b.onclick=()=>{const ok=Number(b.dataset.q)===q.c;if(ok)score++;$$('[data-q]').forEach(x=>x.disabled=true);$('#qfeedback').textContent=(ok?'Bonne réponse. ':'À revoir. ')+q.ex;const next=document.createElement('button');next.className='btn btn-primary';next.textContent=i===questions.length-1?'Voir le résultat':'Question suivante';next.style.marginTop='12px';next.onclick=()=>{i++;show()};$('#quizArea').append(next);});}show();});
function setTimerText(){$('#timerDisplay').textContent=String(Math.floor(secondsLeft/60)).padStart(2,'0')+':'+String(secondsLeft%60).padStart(2,'0');}
$('#startTimer').addEventListener('click',()=>{clearInterval(timerId);secondsLeft=Math.min(90,Math.max(1,Number($('#minutes').value)||10))*60;setTimerText();timerId=setInterval(()=>{secondsLeft--;setTimerText();if(secondsLeft<=0){clearInterval(timerId);timerId=null;$('#timerDisplay').textContent='Temps écoulé · bravo !';}},1000);});
$('#stopTimer').addEventListener('click',()=>{clearInterval(timerId);timerId=null;});
function dueVocab(){const f=$('#reviewTheme').value;return C.vocabulary.filter(v=>(f==='all'||v[3]===f)&&due[v[1]]!==undefined&&due[v[1]]<=Date.now());}
function showFlashcard(){const arr=dueVocab();if(!arr.length){$('#flashcard').innerHTML='<strong>Tout est à jour !</strong><br><small>Tu n’as aucun mot en attente pour ce thème. Reviens plus tard pour une nouvelle révision.</small>';return;}cardIndex=cardIndex%arr.length;const v=arr[cardIndex];$('#flashcard').innerHTML='<div class="arabic" dir="rtl">'+escapeHTML(v[0])+'</div><div class="latin">'+escapeHTML(v[1])+'</div><small id="flashMeaning">'+(showMeaning?escapeHTML(v[2]):'Traduction masquée')+'</small>';$('#reviewCount').textContent=arr.length;}
$('#reviewTheme').addEventListener('change',()=>{cardIndex=0;showFlashcard()});
$('#showTranslation').addEventListener('click',()=>{showMeaning=!showMeaning;$('#showTranslation').textContent=showMeaning?'Masquer la traduction':'Afficher la traduction';showFlashcard()});
$('#nextCard').addEventListener('click',()=>{cardIndex++;showFlashcard()});
function gradeCard(known){const arr=dueVocab();if(!arr.length)return;const v=arr[cardIndex%arr.length];due[v[1]]=Date.now()+(known?3:0.02)*24*60*60*1000;store.set('due',due);cardIndex=0;showFlashcard();}
$('#knownCard').addEventListener('click',()=>gradeCard(true));$('#reviewCard').addEventListener('click',()=>gradeCard(false));
$('#loadSpotify').addEventListener('click',()=>{const url=$('#spotifyUrl').value.trim();const m=url.match(/open\.spotify\.com\/(playlist|album|track)\/([A-Za-z0-9]+)/);if(!m){$('#spotifyFrame').textContent='Ajoute un lien Spotify valide vers une playlist, un album ou un titre.';return;}const type=m[1],id=m[2];store.set('spotifyUrl',url);$('#spotifyFrame').innerHTML='<iframe title="Lecteur Spotify" style="border:0;border-radius:12px;width:100%;height:152px" src="https://open.spotify.com/embed/'+type+'/'+id+'" allow="autoplay;clipboard-write;encrypted-media;fullscreen;picture-in-picture" loading="lazy"></iframe>';});
const savedSpotify=store.get('spotifyUrl','');if(savedSpotify){$('#spotifyUrl').value=savedSpotify;}
$('#environment').value=environment;

const introMonaTrack=new Audio('./mona-intro.mp3');
introMonaTrack.preload='auto';
let introSoundAllowed=false,introAudioBusy=false;
const introAudioQueue=[];
function queueIntroClip(start,end){introAudioQueue.push({start,end});drainIntroAudio();}
function queuePersonalizedName(url){if(url){introAudioQueue.push({url});drainIntroAudio();}}
async function drainIntroAudio(){
 if(!introSoundAllowed||introAudioBusy||!introAudioQueue.length)return;
 const item=introAudioQueue.shift();introAudioBusy=true;
 const audio=item.url?new Audio(item.url):introMonaTrack;
 if(!item.url&&audio.readyState===0)await new Promise(resolve=>audio.addEventListener('loadedmetadata',resolve,{once:true}));
 if(!item.url)audio.currentTime=item.start;
 let done=false;
 const finish=()=>{if(done)return;done=true;audio.pause();audio.ontimeupdate=null;introAudioBusy=false;drainIntroAudio();};
 audio.ontimeupdate=()=>{if(!item.url&&audio.currentTime>=item.end)finish();};
 audio.onended=finish;
 try{await audio.play();}catch(e){introAudioQueue.unshift(item);introSoundAllowed=false;const b=document.querySelector('#enableIntroSound');if(b)b.classList.remove('hidden');introAudioBusy=false;return;}
 if(!item.url)setTimeout(finish,(item.end-item.start+0.5)*1000);
}
function getPersonalizedMonaName(){
 if(!profile.firstName)return Promise.resolve(null);
 return fetch('https://dar-lugha-voice.inesrochdy6.workers.dev/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:profile.firstName})})
 .then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.blob();})
 .then(blob=>blob.size>1000?URL.createObjectURL(blob):null)
 .catch(e=>{console.warn('Mona voice unavailable',e);return null;});
}
function intro(){
 const el=$('#intro');if(!el)return;
 let ended=false,raf=0,resizeHandler=null;
 function finish(){if(ended)return;ended=true;if(raf)cancelAnimationFrame(raf);if(resizeHandler)removeEventListener('resize',resizeHandler);el.classList.add('done');try{sessionStorage.setItem('darLughaIntroSeen','1')}catch(e){}}
 $('#skipIntro').addEventListener('click',finish);
 const soundButton=$('#enableIntroSound');
 if(soundButton)soundButton.addEventListener('click',()=>{introSoundAllowed=true;soundButton.classList.add('hidden');drainIntroAudio();});
 const nameAudioPromise=getPersonalizedMonaName();
 introSoundAllowed=true;queueIntroClip(1,2);
 if(reduced||window.matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
 if(!window.THREE){el.classList.add('intro-fallback');setTimeout(finish,5600);return;}
 try{
  const canvas=$('#scene');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));
  renderer.setSize(innerWidth,innerHeight);
  renderer.setClearColor(0x08162e,1);
  if('outputColorSpace'in renderer)renderer.outputColorSpace=THREE.SRGBColorSpace;
  if('toneMapping'in renderer){renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;}
  const scene=new THREE.Scene();scene.background=new THREE.Color(0x08162e);scene.fog=new THREE.Fog(0x08162e,13,35);
  const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,100);camera.position.set(0,1.35,12);
  scene.add(new THREE.HemisphereLight(0xdce9ff,0x382344,2.1));
  const moon=new THREE.DirectionalLight(0xffe3ad,3.2);moon.position.set(-5,9,7);scene.add(moon);
  const warm=new THREE.PointLight(0xffbd68,2.2,15);warm.position.set(0,3,-4);scene.add(warm);
  const gold=new THREE.MeshStandardMaterial({color:0xd3b477,metalness:.68,roughness:.27});
  const blue=new THREE.MeshStandardMaterial({color:0x12356c,metalness:.16,roughness:.38});
  const blue2=new THREE.MeshStandardMaterial({color:0x24558b,metalness:.12,roughness:.4});
  const turquoise=new THREE.MeshStandardMaterial({color:0x3f9a9a,metalness:.32,roughness:.32});
  const ivory=new THREE.MeshStandardMaterial({color:0xe8d8b7,roughness:.6});
  const dark=new THREE.MeshStandardMaterial({color:0x0d1d39,roughness:.9});
  const floorMat=new THREE.MeshStandardMaterial({color:0x17345c,metalness:.22,roughness:.28});
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(34,48),floorMat);floor.rotation.x=-Math.PI/2;floor.position.set(0,-1.65,-9);scene.add(floor);
  const ceiling=new THREE.Mesh(new THREE.PlaneGeometry(18,42),dark);ceiling.rotation.x=Math.PI/2;ceiling.position.set(0,5.2,-9);scene.add(ceiling);
  const wallMat=new THREE.MeshStandardMaterial({color:0x142d52,roughness:.82});
  for(const x of [-5.5,5.5]){const wall=new THREE.Mesh(new THREE.BoxGeometry(.5,7,30),wallMat);wall.position.set(x,1.7,-8);scene.add(wall);}
  // Repeating zellige floor inlays create visible depth and perspective.
  for(let z=2;z>-27;z-=2.2)for(let x=-4.4;x<=4.4;x+=2.2){
   const tile=new THREE.Mesh(new THREE.BoxGeometry(1.72,.035,1.72),((Math.round(z*10)+Math.round(x*10))%3===0)?turquoise:blue2);
   tile.position.set(x,-1.61,z);scene.add(tile);
   const star=new THREE.Mesh(new THREE.OctahedronGeometry(.34,0),gold);star.scale.set(1,.12,1);star.position.set(x,-1.56,z);scene.add(star);
  }
  // Repeating arches and columns along the riad corridor.
  for(let z=-5;z>-25;z-=6){
   for(const x of [-4.7,4.7]){
    const pillar=new THREE.Mesh(new THREE.BoxGeometry(.48,4.5,.58),ivory);pillar.position.set(x,.45,z);scene.add(pillar);
    const base=new THREE.Mesh(new THREE.BoxGeometry(.78,.28,.82),gold);base.position.set(x,-1.7,z);scene.add(base);
    const capital=new THREE.Mesh(new THREE.BoxGeometry(.78,.3,.82),gold);capital.position.set(x,2.72,z);scene.add(capital);
   }
   const archGroup=new THREE.Group();archGroup.position.set(0,1.45,z);
   const curve=new THREE.Mesh(new THREE.TorusGeometry(4.65,.12,10,64,Math.PI),gold);curve.rotation.z=Math.PI;archGroup.add(curve);scene.add(archGroup);
  }
  // Monumental entrance portal.
  const portal=new THREE.Group();portal.position.set(0,.35,0);scene.add(portal);
  const outer=new THREE.Mesh(new THREE.BoxGeometry(4.65,5.3,.55),gold);outer.position.y=.35;portal.add(outer);
  const inner=new THREE.Mesh(new THREE.BoxGeometry(4.22,4.95,.58),blue);inner.position.set(0,.35,.3);portal.add(inner);
  const archCurve=new THREE.Mesh(new THREE.TorusGeometry(2.12,.16,16,72,Math.PI),gold);archCurve.position.set(0,2.78,.42);portal.add(archCurve);
  for(const x of [-2.16,2.16]){const jamb=new THREE.Mesh(new THREE.BoxGeometry(.28,4.8,.65),gold);jamb.position.set(x,.25,.42);portal.add(jamb);}
  // Two hinged, thick doors with raised geometric ornament.
  const left=new THREE.Group();left.position.set(-2.02,.35,.68);portal.add(left);
  const right=new THREE.Group();right.position.set(2.02,.35,.68);portal.add(right);
  function doorLeaf(group,sign){
   const panel=new THREE.Mesh(new THREE.BoxGeometry(2,4.55,.24),blue);panel.position.x=sign*1;group.add(panel);
   const inset=new THREE.Mesh(new THREE.BoxGeometry(1.62,4.12,.08),blue2);inset.position.set(sign*1,.0,.17);group.add(inset);
   for(let r=0;r<5;r++)for(let c=0;c<2;c++){
    const motif=new THREE.Mesh(new THREE.OctahedronGeometry(.29,0),(r+c)%2?gold:turquoise);
    motif.scale.set(1,1.2,.35);motif.position.set(sign*(.55+c*.88),-1.65+r*.82,.25);group.add(motif);
   }
   const rail=new THREE.Mesh(new THREE.BoxGeometry(.08,4.25,.1),gold);rail.position.set(sign*1,.0,.24);group.add(rail);
   const handle=new THREE.Mesh(new THREE.SphereGeometry(.11,16,12),gold);handle.position.set(sign*.2,.0,.31);group.add(handle);
  }
  doorLeaf(left,1);doorLeaf(right,-1);
  // Hanging lanterns down the corridor.
  const lanterns=[];
  for(const z of [-3,-9,-15,-21]){
   const g=new THREE.Group();g.position.set(0,3.65,z);scene.add(g);
   const chain=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.55,8),gold);chain.position.y=.48;g.add(chain);
   const body=new THREE.Mesh(new THREE.OctahedronGeometry(.48,0),new THREE.MeshStandardMaterial({color:0xc99c55,metalness:.75,roughness:.25,emissive:0x6a3d12,emissiveIntensity:.3}));body.scale.set(.78,1.1,.78);g.add(body);
   const lamp=new THREE.PointLight(0xffc777,1.4,8);lamp.position.y=-.2;g.add(lamp);lanterns.push(g);
  }
  // Floating dust glints in the warm light.
  const dustGeo=new THREE.BufferGeometry(),dustCount=180,dustPos=new Float32Array(dustCount*3);
  for(let i=0;i<dustCount;i++){dustPos[i*3]=(Math.random()-.5)*9;dustPos[i*3+1]=Math.random()*5-1;dustPos[i*3+2]=-Math.random()*24;}
  dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));
  const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xf1d49a,size:.045,transparent:true,opacity:.8}));scene.add(dust);
  const start=performance.now(),duration=6200;
  function animate(now){
   if(ended)return;
   const p=Math.min(1,(now-start)/duration),open=Math.min(1,Math.max(0,(p-.12)/.42)),ease=1-Math.pow(1-open,3);
   left.rotation.y=-ease*1.48;right.rotation.y=ease*1.48;
   const travel=Math.max(0,(p-.28)/.72);
   camera.position.z=12-travel*10.4;camera.position.y=1.35+Math.sin(p*Math.PI)*.12;
   camera.lookAt(0,.45,-2.8-travel*7);
   lanterns.forEach((g,i)=>{g.rotation.y=Math.sin(now*.0008+i)*.12;g.rotation.z=Math.sin(now*.001+i)*.025;});
   dust.rotation.y=now*.000025;
   renderer.render(scene,camera);
   if(p<1)raf=requestAnimationFrame(animate);
   else{queueIntroClip(2,3);nameAudioPromise.then(queuePersonalizedName);setTimeout(finish,900);}
  }
  raf=requestAnimationFrame(animate);
  resizeHandler=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);};
  addEventListener('resize',resizeHandler);
 }catch(e){
  console.error('DAR LUGHA 3D intro:',e);
  el.classList.add('intro-fallback');
  const title=$('.intro-brand');if(title)title.style.animation='brandIn 1s .8s forwards';
  setTimeout(()=>{queueIntroClip(2,3);nameAudioPromise.then(queuePersonalizedName);finish();},5600);
 }
 setTimeout(finish,9000);
}
try{if(sessionStorage.getItem('darLughaIntroSeen'))$('#intro').classList.add('done');else intro();}catch(e){intro();}
updateProfile();updateHome();renderLevels();renderChapters();showFlashcard();setTimerText();
window.addEventListener('beforeunload',()=>{if(recognition)recognition.stop();if('speechSynthesis'in window)speechSynthesis.cancel();});
})();