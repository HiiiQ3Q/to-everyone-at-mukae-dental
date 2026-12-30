(() => {
const C = window.SITE_CONTENT;
const names = ["院長","まりえ先生","ゆみさん","克子さん","二見さん","蒲原さん","的野さん","白川さん"];
const $ = id => document.getElementById(id);
const home = $("home"), reader = $("reader"), grid = $("nameGrid"), bgm = $("bgm");
let bgmOn = true, seOn = true, muted = false, volume = .55, typingTimer = null, currentText = "";
const audioCtx = window.AudioContext ? new AudioContext() : null;
const bgmGain = audioCtx ? audioCtx.createGain() : null;
if (bgmGain) bgmGain.gain.value = volume;
bgm.volume = volume;

names.forEach(name => {
 const b = document.createElement("button");
 b.className = "name-button"; b.textContent = name;
 b.addEventListener("click", () => openLetter(name));
 grid.appendChild(b);
});
function startBgm(){
 if (!bgmOn || muted) return;
 bgm.play().catch(()=>{});
}
function chime(){
 if (!audioCtx || !seOn || muted) return;
 if(audioCtx.state === "suspended") audioCtx.resume();
 const now = audioCtx.currentTime;
 [1046.5,1318.5,1568,2093].forEach((freq,i)=>{
  const osc=audioCtx.createOscillator(), gain=audioCtx.createGain();
  osc.type="sine"; osc.frequency.value=freq;
  gain.gain.setValueAtTime(0,now+i*.075);
  gain.gain.linearRampToValueAtTime(.12,now+i*.075+.015);
  gain.gain.exponentialRampToValueAtTime(.001,now+i*.075+.8);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(now+i*.075); osc.stop(now+i*.075+.85);
 });
}
function typeText(el,text){
 clearInterval(typingTimer); el.textContent=""; let i=0;
 typingTimer=setInterval(()=>{el.textContent+=text.charAt(i);i++;if(i>=text.length)clearInterval(typingTimer)},13);
}
function openLetter(name){
 startBgm(); chime();
 home.classList.add("hidden"); reader.classList.remove("hidden");
 $("readerTitle").textContent=name;
 currentText=C.letters[name];
 typeText($("readerText"),currentText);
 window.scrollTo({top:0,behavior:"smooth"});
}
function showLyrics(key){
 startBgm(); chime();
 const title=key==="lyrics_en"?"Glad I Knew You":"日本語訳";
 const text=C[key];
 home.classList.add("hidden"); reader.classList.remove("hidden");
 $("readerTitle").textContent=title;
 currentText=text;
 $("readerText").textContent=text;
 window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showLyrics(b.dataset.view)));
function goHome(){
 clearInterval(typingTimer); reader.classList.add("hidden");home.classList.remove("hidden");window.scrollTo({top:0,behavior:"smooth"});
}
$("backHome").addEventListener("click",goHome);$("homeLink").addEventListener("click",e=>{e.preventDefault();goHome()});
$("showAll").addEventListener("click",()=>{clearInterval(typingTimer);$("readerText").textContent=currentText});
function fullscreen(){
 const paper=$("paper").cloneNode(true);
 paper.querySelector("#readerTitle")?.removeAttribute("id");
 const title=$("readerTitle").textContent;
 const body=document.createElement("article");body.className="paper";
 body.innerHTML='<div class="paper-kicker">WITH GRATITUDE</div><h2></h2><div class="gold-rule"><span>✦</span></div><div class="letter-text"></div><div class="paper-end">心からの感謝を込めて <span>✧</span></div>';
 body.querySelector("h2").textContent=title;body.querySelector(".letter-text").textContent=currentText;
 $("fullscreenContent").replaceChildren(body);$("fullscreenLabel").textContent=title;
 $("fullscreenLayer").classList.remove("hidden");
 if(document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(()=>{});
}
$("fullscreen").addEventListener("click",fullscreen);
$("closeFullscreen").addEventListener("click",()=>{ $("fullscreenLayer").classList.add("hidden");if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});});
$("bgmToggle").addEventListener("click",e=>{bgmOn=!bgmOn;e.currentTarget.textContent=bgmOn?"BGM ON":"BGM OFF";e.currentTarget.classList.toggle("active",!bgmOn);if(bgmOn&&!muted)startBgm();else bgm.pause()});
$("seToggle").addEventListener("click",e=>{seOn=!seOn;e.currentTarget.textContent=seOn?"SE ON":"SE OFF";e.currentTarget.classList.toggle("active",!seOn)});
$("muteToggle").addEventListener("click",e=>{muted=!muted;e.currentTarget.textContent=muted?"UNMUTE":"MUTE";e.currentTarget.classList.toggle("active",muted);if(muted)bgm.pause();else startBgm()});
$("volume").addEventListener("input",e=>{volume=Number(e.target.value);bgm.volume=volume});
document.addEventListener("pointerdown",()=>{if(bgmOn&&!muted&&bgm.paused)startBgm()},{once:true});
})();
