'use strict';
/* Languages: pick one, pick a lesson, do a short round. Everything runs on the phone. */
window.makeLang=h=>{const{$,el,btn,row,save,id,ymd,add,hear,hush,canHear}=h;
const L={es:['Spanish','es-MX'],pt:['Portuguese','pt-BR'],it:['Italian','it-IT'],fr:['French','fr-FR'],de:['German','de-DE'],ja:['Japanese','ja-JP']};
/* English | Spanish | Portuguese | Italian | French | German | Japanese ~ how it sounds */
const U=[['Meeting people',`Hi, I'm §|Hola, soy §|Oi, eu sou o §|Ciao, sono §|Salut, je suis §|Hallo, ich bin §|こんにちは、§です ~ konnichiwa, § desu
What's your name?|¿Cómo te llamas?|Qual é o seu nome?|Come ti chiami?|Comment tu t'appelles ?|Wie heißt du?|お名前は何ですか ~ onamae wa nan desu ka
Nice to meet you|Mucho gusto|Prazer em te conhecer|Piacere di conoscerti|Enchanté|Freut mich|はじめまして ~ hajimemashite
Where are you from?|¿De dónde eres?|De onde você é?|Di dove sei?|Tu viens d'où ?|Woher kommst du?|出身はどこですか ~ shusshin wa doko desu ka
I'm from California|Soy de California|Eu sou da Califórnia|Vengo dalla California|Je viens de Californie|Ich komme aus Kalifornien|カリフォルニア出身です ~ kariforunia shusshin desu
I'm learning|Estoy aprendiendo|Estou aprendendo|Sto imparando|J'apprends|Ich lerne noch|勉強しています ~ benkyō shite imasu
Can you repeat that?|¿Puedes repetirlo?|Você pode repetir?|Puoi ripetere?|Tu peux répéter ?|Kannst du das wiederholen?|もう一度お願いします ~ mō ichido onegai shimasu
See you later|Hasta luego|Até logo|A dopo|À plus tard|Bis später|またね ~ mata ne`],
['Small talk',`How are you?|¿Cómo estás?|Como você está?|Come stai?|Comment ça va ?|Wie geht's dir?|元気ですか ~ genki desu ka
I'm good, and you?|Estoy bien, ¿y tú?|Estou bem, e você?|Sto bene, e tu?|Ça va bien, et toi ?|Mir geht's gut, und dir?|元気です、あなたは ~ genki desu, anata wa
What do you do for work?|¿En qué trabajas?|Com o que você trabalha?|Che lavoro fai?|Tu fais quoi dans la vie ?|Was machst du beruflich?|お仕事は何ですか ~ oshigoto wa nan desu ka
I have my own company|Tengo mi propia empresa|Eu tenho minha própria empresa|Ho la mia azienda|J'ai ma propre entreprise|Ich habe meine eigene Firma|自分の会社があります ~ jibun no kaisha ga arimasu
What do you like to do?|¿Qué te gusta hacer?|O que você gosta de fazer?|Cosa ti piace fare?|Qu'est-ce que tu aimes faire ?|Was machst du gern?|何をするのが好きですか ~ nani o suru no ga suki desu ka
I like to dance|Me gusta bailar|Eu gosto de dançar|Mi piace ballare|J'aime danser|Ich tanze gern|踊るのが好きです ~ odoru no ga suki desu
That sounds fun|Suena divertido|Parece divertido|Sembra divertente|Ça a l'air amusant|Das klingt lustig|楽しそうですね ~ tanoshisō desu ne
Tell me more|Cuéntame más|Me conta mais|Dimmi di più|Dis-m'en plus|Erzähl mir mehr|もっと聞かせてください ~ motto kikasete kudasai`],
['Food and coffee',`A coffee, please|Un café, por favor|Um café, por favor|Un caffè, per favore|Un café, s'il vous plaît|Einen Kaffee, bitte|コーヒーをお願いします ~ kōhī o onegai shimasu
Water, please|Agua, por favor|Água, por favor|Acqua, per favore|De l'eau, s'il vous plaît|Wasser, bitte|お水をお願いします ~ omizu o onegai shimasu
I'm hungry|Tengo hambre|Estou com fome|Ho fame|J'ai faim|Ich habe Hunger|お腹が空きました ~ onaka ga sukimashita
What do you recommend?|¿Qué me recomiendas?|O que você recomenda?|Cosa mi consigli?|Qu'est-ce que vous recommandez ?|Was empfehlen Sie?|おすすめは何ですか ~ osusume wa nan desu ka
It's delicious|Está delicioso|Está delicioso|È buonissimo|C'est délicieux|Das schmeckt sehr gut|とても美味しいです ~ totemo oishii desu
The check, please|La cuenta, por favor|A conta, por favor|Il conto, per favore|L'addition, s'il vous plaît|Die Rechnung, bitte|お会計をお願いします ~ okaikei o onegai shimasu
How much is it?|¿Cuánto cuesta?|Quanto custa?|Quanto costa?|C'est combien ?|Was kostet das?|いくらですか ~ ikura desu ka
Thank you very much|Muchas gracias|Muito obrigado|Grazie mille|Merci beaucoup|Vielen Dank|ありがとうございます ~ arigatō gozaimasu`],
['Making plans',`Are you free tomorrow?|¿Estás libre mañana?|Você está livre amanhã?|Sei libero domani?|Tu es libre demain ?|Hast du morgen Zeit?|明日は空いていますか ~ ashita wa aite imasu ka
Come with us|Ven con nosotros|Vem com a gente|Vieni con noi|Viens avec nous|Komm mit uns|一緒に来てください ~ issho ni kite kudasai
What time?|¿A qué hora?|A que horas?|A che ora?|À quelle heure ?|Um wie viel Uhr?|何時ですか ~ nanji desu ka
At seven|A las siete|Às sete|Alle sette|À sept heures|Um sieben|七時です ~ shichiji desu
Can I get your number?|¿Me das tu número?|Você me passa seu número?|Mi dai il tuo numero?|Tu me donnes ton numéro ?|Gibst du mir deine Nummer?|番号を教えてください ~ bangō o oshiete kudasai
I'll text you|Te mando un mensaje|Eu te mando uma mensagem|Ti mando un messaggio|Je t'envoie un message|Ich schreibe dir|メッセージを送ります ~ messēji o okurimasu
I can't today|Hoy no puedo|Hoje eu não posso|Oggi non posso|Je ne peux pas aujourd'hui|Heute kann ich nicht|今日は無理です ~ kyō wa muri desu
See you tomorrow|Hasta mañana|Até amanhã|A domani|À demain|Bis morgen|また明日 ~ mata ashita`],
['Getting around',`Where is the bathroom?|¿Dónde está el baño?|Onde fica o banheiro?|Dov'è il bagno?|Où sont les toilettes ?|Wo ist die Toilette?|トイレはどこですか ~ toire wa doko desu ka
I need help|Necesito ayuda|Preciso de ajuda|Ho bisogno di aiuto|J'ai besoin d'aide|Ich brauche Hilfe|助けが必要です ~ tasuke ga hitsuyō desu
To the right|A la derecha|À direita|A destra|À droite|Nach rechts|右です ~ migi desu
To the left|A la izquierda|À esquerda|A sinistra|À gauche|Nach links|左です ~ hidari desu
Is it far?|¿Está lejos?|É longe?|È lontano?|C'est loin ?|Ist es weit?|遠いですか ~ tōi desu ka
I'm lost|Estoy perdido|Estou perdido|Mi sono perso|Je suis perdu|Ich habe mich verlaufen|道に迷いました ~ michi ni mayoimashita
Do you speak English?|¿Hablas inglés?|Você fala inglês?|Parli inglese?|Tu parles anglais ?|Sprichst du Englisch?|英語を話せますか ~ eigo o hanasemasu ka
I don't understand|No entiendo|Não entendo|Non capisco|Je ne comprends pas|Ich verstehe nicht|分かりません ~ wakarimasen`],
['At work',`Good morning, team|Buenos días, equipo|Bom dia, equipe|Buongiorno, squadra|Bonjour, l'équipe|Guten Morgen, Team|皆さん、おはようございます ~ minasan, ohayō gozaimasu
Let's start here|Empecemos aquí|Vamos começar aqui|Cominciamo qui|Commençons ici|Fangen wir hier an|ここから始めましょう ~ koko kara hajimemashō
Be careful|Ten cuidado|Tenha cuidado|Stai attento|Fais attention|Sei vorsichtig|気をつけてください ~ ki o tsukete kudasai
Take a break|Toma un descanso|Faça uma pausa|Fai una pausa|Fais une pause|Mach eine Pause|休憩してください ~ kyūkei shite kudasai
Drink water|Toma agua|Beba água|Bevi acqua|Bois de l'eau|Trink Wasser|水を飲んでください ~ mizu o nonde kudasai
Do you have a question?|¿Tienes una pregunta?|Você tem uma pergunta?|Hai una domanda?|Tu as une question ?|Hast du eine Frage?|質問はありますか ~ shitsumon wa arimasu ka
Good job|Buen trabajo|Bom trabalho|Ottimo lavoro|Bon travail|Gute Arbeit|よくできました ~ yoku dekimashita
We're almost done|Ya casi terminamos|Estamos quase terminando|Abbiamo quasi finito|On a presque fini|Wir sind fast fertig|もうすぐ終わります ~ mō sugu owarimasu`]].map(([n,t])=>[n,t.split('\n').map(l=>l.split('|'))]);
const K=Object.keys(L);let lg=null,Q=null,ch=0;
const cur=()=>{lg||=localStorage.getItem('me_lang');return L[lg]?lg:null};
const ph=(u,i)=>{const nam=x=>x.replaceAll('§',h.days().settings?.name||'…'),[t,s]=nam(U[u][1][i][K.indexOf(lg)+1]).split(' ~ ');return{en:nam(U[u][1][i][0]),t,s:s||''}};
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const say=(t,slow)=>{try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t),c=L[lg][1],vs=speechSynthesis.getVoices(),v=vs.find(v=>v.lang.replace('_','-')===c)||vs.find(v=>v.lang.slice(0,2)===lg);if(v)u.voice=v;u.lang=c;u.rate=slow?.6:.9;speechSynthesis.speak(u)}catch(_){}};
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim();
/* how much of the phrase came through: whole words, or characters for Japanese */
const near=(a,b)=>{const s=t=>lg==='ja'?[...norm(t).replace(/ /g,'')]:norm(t).split(' '),w=s(a),g=s(b);let n=0;for(const x of w){const i=g.indexOf(x);if(i>=0){n++;g.splice(i,1)}}return w.length?n/w.length:0};
const stop=()=>{if(Q){hush();try{speechSynthesis.cancel()}catch(_){}window.G1.hold=0}Q=null};
const all=()=>Object.values(h.days()).flatMap(d=>d.talk||[]).filter(x=>x.k==='lang'&&x.lang===lg);
const begin=u=>{stop();const o=mix([...U[u][1].keys()]),l=[];o.forEach((i,n)=>{l.push([['hear','pick'][n%2],i])});mix(o).slice(0,5).forEach(i=>l.push([canHear()?'say':'build',i]));Q={u,l,n:0,miss:0,first:l.length,res:null};window.G1.hold=1;draw();go()};
const go=()=>{const c=Q?.l[Q.n];if(c&&c[0]!=='pick'&&c[0]!=='build')say(ph(Q.u,c[1]).t)};
const mark=(good,you)=>{const c=Q.l[Q.n];if(!good){Q.miss++;if(!c[2])Q.l.push([c[0]==='say'?'hear':c[0],c[1],1])}Q.res={good,you};if(c[0]!=='hear')say(ph(Q.u,c[1]).t);draw()};
const next=()=>{Q.n++;Q.res=null;draw();go()};
const card=()=>{const u=Q.u,b=el('div','row talk'),bar=el('div','bar'),i=el('i');i.style.width=Q.n/Q.l.length*100+'%';bar.append(i);
  if(Q.n>=Q.l.length){const right=Math.max(0,Q.first-Q.miss);b.append(el('b','',L[lg][0]+' · '+U[u][0]),el('p','they',Q.miss?'Done. '+right+' of '+Q.first+' the first time.':'Perfect round.'),btn('big','Finish',()=>{const x={id:id(),at:new Date().toISOString(),what:L[lg][0]+': '+U[u][0],k:'lang',lang:lg,u,miss:Q.miss};stop();save({d:ymd(),l:'talk',put:x})}));return b}
  const[k,n]=Q.l[Q.n],p=ph(u,n),r=Q.res,snd=()=>{const t=el('div','two');t.append(btn('','Hear it',()=>say(p.t)),btn('','Slower',()=>say(p.t,1)));return t};b.append(bar);
  const opts=(show,right)=>{const o=Q.o?.n===Q.n?Q.o.a:(Q.o={n:Q.n,a:mix([n,...mix([...U[u][1].keys()].filter(x=>x!==n)).slice(0,2)])}).a,w=el('div','opts');for(const x of o){const y=btn(r?(x===n?'yes':x===r.you?'no':''):'',show(ph(u,x)),()=>{if(!Q.res)mark(x===n,x)});y.disabled=!!r;w.append(y)}return w};
  if(k==='hear')b.append(el('small','','What does it mean?'),el('p','they',p.t),...(p.s?[el('p','tip',p.s)]:[]),snd(),opts(x=>x.en));
  else if(k==='pick')b.append(el('small','','How do you say it?'),el('p','they',p.en),opts(x=>x.t+(x.s?' ('+x.s+')':'')));
  else if(k==='build'){const words=(lg==='ja'?p.s:p.t).split(' ');Q.b=Q.b?.n===Q.n?Q.b:{n:Q.n,w:mix(words.map((w,i)=>[w,i])),got:[]};const g=Q.b.got,w=el('div','chs');for(const x of Q.b.w){const y=btn('',x[0],()=>{const i=g.indexOf(x);i<0?g.push(x):g.splice(i,1);if(g.length===words.length)mark(g.map(z=>z[0]).join(' ')===words.join(' '));else draw()});y.setAttribute('aria-pressed',g.includes(x));y.disabled=!!r;w.append(y)}b.append(el('small','','Tap the words in order'),el('p','they',p.en),el('p','said',g.map(x=>x[0]).join(' ')),w)}
  else{b.append(el('small','','Say it out loud'),el('p','they',p.t),...(p.s?[el('p','tip',p.s)]:[]),el('p','tip',p.en),snd());if(!r){const live=el('p','said','');let on=0;const m=btn('big','Tap and say it',()=>{if(on){const v=live.textContent.trim();hush();return v?mark(near(p.t,v)>=.6,v):draw()}on=1;m.textContent='Listening. Tap when you’re done';m.classList.add('hot');hear(t=>live.textContent=t,()=>draw(),L[lg][1])});b.append(m,live,btn('link','Can’t talk right now',next))}else if(r.you)b.append(el('p','said','Heard: '+r.you))}
  if(r)b.append(el('p',r.good?'ok':'warn',r.good?'Got it.':k==='say'?'Close. Listen once more and move on.':'It’s “'+(k==='hear'?p.en:p.t)+'”. It’ll come back around.'),btn('big','Next',next));
  b.append(btn('link','Stop',()=>{stop();draw()}));return b};
const LIVE=n=>'Be my '+n+' coach and let’s do this by voice. I’m a beginner. Have a simple, friendly conversation with me in '+n+', one short line at a time, and tell me what it means in English after each line. Wait for me to answer in '+n+'. If I get it wrong, say it the right way slowly and have me repeat it, then keep going. Start with meeting somebody new.';
const draw=()=>{const c=cur(),box=$('t-lang');if(!c||ch){box.replaceChildren(el('h2','','Pick a language'),...K.map(k=>row(L[k][0],k===c?'What you’re on now':'',btn('do'+(k===c?' on':''),'Pick',()=>{lg=k;ch=0;localStorage.setItem('me_lang',k);draw()}))));return}
  if(Q){box.replaceChildren(card());return}
  const a=all(),lv=el('div');h.live(lv,L[c][0]+' coach',()=>LIVE(L[c][0]));
  box.replaceChildren(el('h2','',L[c][0]),btn('link','Change language',()=>{ch=1;draw()}),...U.map(([n],u)=>{const g=a.filter(x=>x.u===u),best=g.some(x=>!x.miss);return row(n,g.length?'Done '+g.length+(g.length===1?' time':' times')+(best?', perfect once':''):'8 phrases, about 3 minutes',btn('do'+(best?' on':''),g.length?'Again':'Start',()=>begin(u)))}),lv)};
return{draw,stop,U,L}};
