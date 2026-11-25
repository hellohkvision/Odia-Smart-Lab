(()=>{
 const sets={language:[
  {q:'ଆମ୍ବ କେଉଁ ଅକ୍ଷରରୁ ଆରମ୍ଭ ହୁଏ? · Which letter starts ଆମ୍ବ?',visual:'🥭 ଆମ୍ବ',choices:['ଅ','ଆ','ଇ'],answer:1,hint:'ଆମ୍ବ କହି ଶୁଣନ୍ତୁ · Say ଆମ୍ବ slowly.'},
  {q:'କେଉଁଟି ଅକ୍ଷର କ? · Find the letter କ',visual:'କ',choices:['କ','ମ','ପ'],answer:0,hint:'ଉପର ଅକ୍ଷର ସହ ମିଳାନ୍ତୁ · Match the letter above.'},
  {q:'ଆମ୍ବର ଚିତ୍ର ବାଛନ୍ତୁ · Choose the mango',visual:'ଆମ୍ବ · Mango',choices:['🐟 ମାଛ','🥭 ଆମ୍ବ','🌼 ଫୁଲ'],answer:1,hint:'ଏହା ଏକ ଫଳ · It is a fruit.'}
 ],math:[
  {q:'କେତୋଟି ଆମ୍ବ? · How many mangoes?',visual:'🥭 🥭 🥭',choices:['୨ · 2','୩ · 3','୪ · 4'],answer:1,hint:'ଗୋଟି ଗୋଟି କରି ଗଣନ୍ତୁ · Count them one by one.'},
  {q:'ଖାଲି ସ୍ଥାନ ପୂରଣ କରନ୍ତୁ · Find the missing number',visual:'୧  ·  ୨  ·  ?  ·  ୪',choices:['୩ · 3','୫ · 5','୧ · 1'],answer:0,hint:'ଦୁଇ ପରେ କେଉଁ ସଂଖ୍ୟା? · What comes after two?'},
  {q:'ବୃତ୍ତ ବାଛନ୍ତୁ · Choose the circle',visual:'ଆକାର ଚିହ୍ନନ୍ତୁ · Find the shape',choices:['□ Square','△ Triangle','○ Circle'],answer:2,hint:'ଗୋଲ ଆକାର ଖୋଜନ୍ତୁ · Find the round shape.'}
 ]};
 window.openClassOneActivities=function({container,book,onBack}){
  const math=/Math_Class_I_Final/i.test(book.url||'');const questions=sets[math?'math':'language'];let index=0,correct=0,attempts=0,answered=false;const completed=new Set();
  function button(label,fn,cls){const b=document.createElement('button');b.type='button';b.textContent=label;if(cls)b.className=cls;b.onclick=fn;return b}
  function draw(){container.replaceChildren();container.scrollTop=0;const panel=document.createElement('section');panel.className='class1-activity';panel.dataset.teachingContent='';panel.setAttribute('aria-label','Class 1 interactive practice');
   const top=document.createElement('div');top.className='class1-top';top.append(button('← Back',onBack),Object.assign(document.createElement('strong'),{textContent:'ଶ୍ରେଣୀ ୧ · Practice'}));panel.append(top);
   if(index>=questions.length){const title=document.createElement('h2');title.textContent='ଅଭ୍ୟାସ ସମ୍ପୂର୍ଣ୍ଣ · Practice complete';const summary=document.createElement('p');summary.textContent=`${correct} of ${questions.length} activities completed. Attempts: ${attempts}.`;panel.append(title,summary,button('ପୁଣି ଖେଳନ୍ତୁ · Try again',()=>{index=0;correct=0;attempts=0;completed.clear();draw()},'class1-primary'));container.append(panel);return}
   const item=questions[index],progress=document.createElement('p');progress.className='class1-progress';progress.textContent=`${index+1} / ${questions.length} · ${math?'ଗଣିତ · Maths':'ଓଡ଼ିଆ · Odia'}`;const title=document.createElement('h2');title.textContent=item.q.split(' · ')[0];const visual=document.createElement('div');visual.className='class1-visual';visual.textContent=item.visual;const choices=document.createElement('div');choices.className='class1-choices';const feedback=document.createElement('p');feedback.className='class1-feedback';feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');const actions=document.createElement('div');actions.className='class1-actions';const next=button('ପରବର୍ତ୍ତୀ · Next →',()=>{index++;answered=false;draw()},'class1-primary');next.hidden=true;
   item.choices.forEach((choice,i)=>{const b=button(choice,()=>{if(answered)return;attempts++;if(i===item.answer){answered=true;if(!completed.has(index)){completed.add(index);correct++}feedback.textContent='✓ ଶାବାସ୍! · Well done!';next.hidden=false;choices.querySelectorAll('button').forEach(x=>x.disabled=true);b.classList.add('correct');next.focus()}else{feedback.textContent='ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ। '+item.hint.split(' · ')[0];b.classList.add('try-again')}},'class1-choice');choices.append(b)});
   const hint=button('💡 Hint',()=>{feedback.textContent=item.hint.split(' · ')[0]});actions.append(hint);
   if('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window){actions.append(button('🔊 Listen',()=>{const msg=new SpeechSynthesisUtterance(item.q.split(' · ')[0]);msg.lang='or-IN';window.speechSynthesis.cancel();window.speechSynthesis.speak(msg)}))}
   actions.append(button('Reset',()=>{answered=false;draw()}),next);panel.append(progress,title,visual,choices,feedback,actions);container.append(panel);
  }draw();
 };
})();
