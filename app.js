(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const data = window.HSK_DATA || [];
  const book = window.HSK_STUDY || {words:{},contrasts:[],grammar:[],passages:[],production:{}};
  const examplePinyin=window.HSK_EXAMPLE_PINYIN||{};
  const exampleVi=window.HSK_EXAMPLE_VI||{};
  const officialText=window.HSK_OFFICIAL_TEXT||{};
  for(const key of ['1','2','3','4','5','5B','6','6B','7','7B','8','8B','9','9B','GRAMMAR']){
    const extra=window[`HSK_PRACTICE_EXTRA_${key}`];
    if(!extra)continue;
    if(extra.passages)book.passages.push(...extra.passages);
    if(extra.orders)book.orders.push(...extra.orders);
    book.grammarQuiz||(book.grammarQuiz={});
    for(const [id,list] of Object.entries(extra.grammarQuiz||{}))(book.grammarQuiz[id]||(book.grammarQuiz[id]=[])).push(...list);
    Object.assign(book.productionExtra||(book.productionExtra={}),extra.production||{});
    Object.assign(book.challengesExtra||(book.challengesExtra={}),extra.challenges||{});
  }
  const papers=window.HSK_EXAMS||{};
  const official=window.HSK_OFFICIAL||{};
  const NEW=window.HSK_NEW||{};
  const lessons=window.HSK_LESSONS||[];
  const hskkData=window.HSKK||{levels:{},sections:[]};
  const customWord=v=>{
    if(Object.hasOwn(book.words,v.w))return book.words[v.w];
    // 7–9 级没有手写短句，但词条自带原句：连同已标注的拼音、越译一起当作双语短句用
    const zh=Array.isArray(v.ex)?v.ex.find(x=>typeof x==='string'&&x.trim()):'';
    if(!zh)return null;
    return {phrases:[],zh,p:examplePinyin[zh.trim()]||'',vi:exampleVi[zh.trim()]||''};
  };
  // 一至六级人工例句（词|搭配|例句|越南语）并入自定义词条，未覆盖的才补，避免盖掉精修内容
  for(const [key,item] of Object.entries(window.HSK_EXAMPLE_BASIC||{})){
    if(!Object.hasOwn(book.words,key))book.words[key]=item;
  }
  for(const [key,item] of Object.entries(window.HSK_EXAMPLE_MORE||{})){
    if(!Object.hasOwn(book.words,key))book.words[key]=item;
  }

  // ===== 语言切换 · Chuyển ngôn ngữ =====
  const langKey='hsk_lang';
  let lang='zh';
  try{lang=localStorage.getItem(langKey)==='vi'?'vi':'zh';}catch{}
  const L=(zh,vi)=>lang==='vi'?vi:zh;
  function applyStatic(){
    document.documentElement.dataset.lang=lang;
    document.documentElement.lang=lang==='vi'?'vi':'zh-CN';
    document.querySelectorAll('[data-zh]').forEach(el=>{const text=el.dataset[lang];if(text!=null)el.textContent=text;});
    document.querySelectorAll('[data-zh-ph]').forEach(el=>{const text=el.dataset[`${lang}Ph`];if(text!=null)el.placeholder=text;});
    const toggle=$('lang-toggle');
    applyBgMotion(false);
    if(toggle){toggle.textContent=lang==='zh'?'Tiếng Việt':'中文';toggle.lang=lang==='zh'?'vi':'zh-CN';toggle.setAttribute('aria-label',lang==='zh'?'切换到越南语 · Chuyển sang tiếng Việt':'切换到中文 · Chuyển sang tiếng Trung');}
  }

  // ===== 主题切换 · Đổi giao diện =====
  const themeKey='hsk_theme', themeChoices=['matcha','bamboo','lilac','rose','sakura','cream','night','mint','peach','animal'];
  const bgKey='hsk_bg_motion';
  let bgMotion=(()=>{try{return localStorage.getItem(bgKey)!=='0';}catch{return true;}})();
  function applyBgMotion(persist){
    document.documentElement.dataset.bg=bgMotion?'on':'off';
    const b=document.querySelector('[data-bg-toggle]');
    if(b){
      b.setAttribute('aria-pressed',String(bgMotion));
      b.textContent=bgMotion?L('动画','Nền động'):L('静止','Nền tĩnh');
      b.title=bgMotion?L('关闭背景动画','Tắt nền động'):L('开启背景动画','Bật nền động');
    }
    if(persist){try{localStorage.setItem(bgKey,bgMotion?'1':'0');}catch{}}
  }
  function applyTheme(next,persist=true){
    const theme=themeChoices.includes(next)?next:'matcha';
    document.documentElement.dataset.theme=theme;
    if(persist){try{localStorage.setItem(themeKey,theme);}catch{}}
    document.querySelectorAll('[data-theme-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeChoice===theme)));
  }
  let initialTheme=document.documentElement.dataset.theme||'matcha';
  try{initialTheme=localStorage.getItem(themeKey)||initialTheme;}catch{}
  applyTheme(initialTheme,false);

  // ===== 宠物 · Thú cưng =====
  const petSvg=(o={})=>`<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="petBodyGrad" cx="38%" cy="32%" r="75%"><stop offset="0%" stop-color="#ffffff"/><stop offset="55%" stop-color="var(--pet-fur)"/><stop offset="100%" stop-color="var(--pet-fur-2)"/></radialGradient></defs>${o.behind||''}<ellipse cx="14" cy="70" rx="6.5" ry="15" fill="var(--pet-fur)" stroke="var(--pet-line)" stroke-width="3" transform="rotate(12 14 70)"/><ellipse cx="106" cy="70" rx="6.5" ry="15" fill="var(--pet-fur)" stroke="var(--pet-line)" stroke-width="3" transform="rotate(-12 106 70)"/>${o.body||'<ellipse cx="60" cy="63" rx="45" ry="46" fill="var(--pet-fur)" stroke="var(--pet-line)" stroke-width="3"/>'}${o.belly||'<ellipse cx="60" cy="80" rx="27" ry="24" fill="var(--pet-face)"/>'}<ellipse cx="43" cy="105" rx="10" ry="6" fill="${o.foot||'var(--pet-fur)'}" stroke="var(--pet-line)" stroke-width="2.5"/><ellipse cx="77" cy="105" rx="10" ry="6" fill="${o.foot||'var(--pet-fur)'}" stroke="var(--pet-line)" stroke-width="2.5"/>${o.face||''}<ellipse cx="44" cy="50" rx="9" ry="11.5" fill="#fff"/><ellipse cx="76" cy="50" rx="9" ry="11.5" fill="#fff"/><circle cx="44.5" cy="51" r="5.2" fill="var(--pet-detail)"/><circle cx="76.5" cy="51" r="5.2" fill="var(--pet-detail)"/><circle cx="42.5" cy="48" r="1.8" fill="#fff"/><circle cx="74.5" cy="48" r="1.8" fill="#fff"/><ellipse cx="33" cy="68" rx="8" ry="4" fill="var(--pet-blush)" opacity=".75"/><ellipse cx="87" cy="68" rx="8" ry="4" fill="var(--pet-blush)" opacity=".75"/>${o.top||''}</svg>`;
  const PETS={
    penguin:{name:['小Q','Tiểu Q'],svg:petSvg({
      foot:'var(--pet-ear)',
      belly:'<ellipse cx="60" cy="84" rx="26" ry="21" fill="var(--pet-face)"/>',
      face:'<path d="M60 60l-8 5 8 5 8-5z" fill="var(--pet-ear)" stroke="var(--pet-line)" stroke-width="2" stroke-linejoin="round"/><path d="M21 87q39 13 78 0v10q-39 13-78 0z" fill="var(--pet-accent)"/><rect x="87" y="92" width="9" height="19" rx="4" fill="var(--pet-accent)" stroke="var(--pet-line)" stroke-width="2" transform="rotate(-10 91 101)"/>',
      top:'<path d="M57 22q-6-11 3-16q4 8 10 9" fill="none" stroke="var(--pet-line)" stroke-width="3" stroke-linecap="round"/>'})},
    cat:{name:['团子','Bánh Bao'],svg:petSvg({
      behind:'<path d="M24 46L17 13l28 18z" fill="var(--pet-ear)" stroke="var(--pet-line)" stroke-width="3" stroke-linejoin="round"/><path d="M28 43l-5-19 17 11z" fill="var(--pet-blush)"/><path d="M96 46l7-33-28 18z" fill="var(--pet-ear)" stroke="var(--pet-line)" stroke-width="3" stroke-linejoin="round"/><path d="M92 43l5-19-17 11z" fill="var(--pet-blush)"/>',
      face:'<ellipse cx="60" cy="66" rx="12" ry="8.5" fill="var(--pet-face)"/><ellipse cx="60" cy="61" rx="3.2" ry="2.4" fill="var(--pet-detail)"/>',
      top:'<path d="M22 66h-9M22 72h-9M98 66h9M98 72h9" stroke="var(--pet-line)" stroke-width="2" stroke-linecap="round" opacity=".55"/>'})},
    bunny:{name:['糯米','Nếp'],svg:petSvg({
      body:'<ellipse cx="60" cy="68" rx="42" ry="40" fill="var(--pet-fur)" stroke="var(--pet-line)" stroke-width="3"/>',
      behind:'<ellipse cx="44" cy="17" rx="8.5" ry="19" fill="var(--pet-ear)" stroke="var(--pet-line)" stroke-width="3" transform="rotate(-7 44 17)"/><ellipse cx="76" cy="17" rx="8.5" ry="19" fill="var(--pet-ear)" stroke="var(--pet-line)" stroke-width="3" transform="rotate(7 76 17)"/><ellipse cx="44" cy="18" rx="3.8" ry="12.5" fill="var(--pet-blush)" transform="rotate(-7 44 18)"/><ellipse cx="76" cy="18" rx="3.8" ry="12.5" fill="var(--pet-blush)" transform="rotate(7 76 18)"/>',
      face:'<ellipse cx="60" cy="66" rx="12" ry="8.5" fill="var(--pet-face)"/><ellipse cx="60" cy="61" rx="3" ry="2.3" fill="var(--pet-detail)"/>'})},
    panda:{name:['竹竹','Trúc Trúc'],svg:petSvg({
      behind:'<circle cx="28" cy="27" r="15" fill="var(--pet-ear)"/><circle cx="92" cy="27" r="15" fill="var(--pet-ear)"/>',
      body:'<ellipse cx="60" cy="63" rx="45" ry="46" fill="url(#petBodyGrad)" stroke="var(--pet-line)" stroke-width="3"/>',
      face:'<ellipse cx="44" cy="50" rx="16" ry="18" fill="var(--pet-ear)" transform="rotate(-14 44 50)"/><ellipse cx="76" cy="50" rx="16" ry="18" fill="var(--pet-ear)" transform="rotate(14 76 50)"/><ellipse cx="60" cy="68" rx="11" ry="7.5" fill="var(--pet-face)"/><ellipse cx="60" cy="63.5" rx="3" ry="2.3" fill="var(--pet-detail)"/><ellipse cx="50" cy="44" rx="6" ry="9" fill="#fff" opacity=".5" transform="rotate(-20 50 44)"/><ellipse cx="70" cy="44" rx="6" ry="9" fill="#fff" opacity=".5" transform="rotate(20 70 44)"/>',
      top:'<ellipse cx="44" cy="14" rx="9" ry="5" fill="#fff" opacity=".35"/>'})},
    fox:{name:['小橘','Cam Cam'],svg:petSvg({
      behind:'<path d="M22 44L14 8l30 18z" fill="var(--pet-ear)" stroke="var(--pet-line)" stroke-width="3" stroke-linejoin="round"/><path d="M26 40l-6-20 18 11z" fill="var(--pet-face)"/><path d="M98 44l8-36-30 18z" fill="var(--pet-ear)" stroke="var(--pet-line)" stroke-width="3" stroke-linejoin="round"/><path d="M94 40l6-20-18 11z" fill="var(--pet-face)"/>',
      face:'<ellipse cx="60" cy="66" rx="13" ry="9" fill="var(--pet-face)"/><ellipse cx="60" cy="61" rx="3.2" ry="2.4" fill="var(--pet-detail)"/>'})},
    dog:{name:['豆豆','Đậu Đậu'],svg:petSvg({
      behind:'<ellipse cx="24" cy="52" rx="13" ry="20" fill="var(--pet-ear)" stroke="var(--pet-line)" stroke-width="3" transform="rotate(12 24 52)"/><ellipse cx="96" cy="52" rx="13" ry="20" fill="var(--pet-ear)" stroke="var(--pet-line)" stroke-width="3" transform="rotate(-12 96 52)"/>',
      face:'<ellipse cx="60" cy="70" rx="15" ry="11" fill="var(--pet-face)"/><ellipse cx="60" cy="64" rx="4.6" ry="3.4" fill="var(--pet-detail)"/><path d="M60 69v5" stroke="var(--pet-detail)" stroke-width="2" stroke-linecap="round"/><path d="M55 78q5 5 10 0z" fill="var(--pet-blush)" stroke="var(--pet-line)" stroke-width="1.6" stroke-linejoin="round"/>',
      top:'<path d="M26 88q34 12 68 0" fill="none" stroke="var(--pet-accent)" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="99" r="5" fill="var(--pet-ear)" stroke="var(--pet-line)" stroke-width="2"/>'})},
    pig:{name:['布丁','Bánh Pudding'],svg:petSvg({
      behind:'<path d="M28 40L16 14l30 14z" fill="var(--pet-ear)" stroke="var(--pet-line)" stroke-width="3" stroke-linejoin="round"/><path d="M92 40L104 14 74 28z" fill="var(--pet-ear)" stroke="var(--pet-line)" stroke-width="3" stroke-linejoin="round"/>',
      face:'<ellipse cx="60" cy="68" rx="15" ry="12" fill="var(--pet-ear)" stroke="var(--pet-line)" stroke-width="2"/><ellipse cx="54.5" cy="68" rx="2.2" ry="3" fill="var(--pet-detail)"/><ellipse cx="65.5" cy="68" rx="2.2" ry="3" fill="var(--pet-detail)"/>',
      top:'<path d="M60 17q8-3 11 5" fill="none" stroke="var(--pet-line)" stroke-width="2.5" stroke-linecap="round"/>'})}
  };
  const PET_LINES=[
    ['今天也要开心学一点哦！','Hôm nay cũng học vui vẻ nhé!'],
    ['你已经很棒啦，摸摸头～','Bạn giỏi lắm rồi, xoa đầu nhé~'],
    ['要不要先复习 10 个词？','Ôn 10 từ trước nhé?'],
    ['学累了就休息一下，我陪你。','Mệt thì nghỉ chút, mình ở bên bạn.'],
    ['每次进步一点点，就很了不起！','Mỗi ngày tiến bộ một chút là giỏi lắm rồi!']
  ];
  const PET_ACTIONS=[
    ['wave','挥挥手','Vẫy tay'],
    ['spin','转个圈','Xoay vòng'],
    ['dance','跳个舞','Nhảy múa'],
    ['stretch','伸懒腰','Vươn vai'],
    ['look','四处看看','Nhìn quanh'],
    ['hop','蹦一下','Nhảy lên']
  ];
  const PET_ACT_LINES={
    wave:['你好呀～','Xin chào~'], spin:['转个圈！','Xoay một vòng!'],
    dance:['一起动一动～','Cùng nhún nhảy nào~'], stretch:['伸个懒腰，好舒服','Vươn vai thật đã'],
    look:['看看你在做什么','Xem bạn đang làm gì'], hop:['跳！','Nhảy!']
  };
  const petKey='hsk_pet', petHiddenKey='hsk_pet_hidden';
  let pet='panda', petHidden=false, petTimer, petGreeted=false;
  try{
    const savedPet=localStorage.getItem(petKey);
    // 一次性迁移：旧版本默认是 penguin，若保存的正是旧默认值且未显式选择过，则清掉回到新默认 panda
    if(savedPet==='penguin'&&localStorage.getItem('hsk_pet_chosen')!=='1'){localStorage.removeItem(petKey);}
    else if(PETS[savedPet])pet=savedPet;
    petHidden=localStorage.getItem(petHiddenKey)==='1';
  }catch{}
  const petName=()=>PETS[pet].name[lang==='vi'?1:0];
  // 熊猫用 3D 萌系图片，其余用 SVG
  function petHtml(key){return key==='panda'?`<img src="assets/pet-panda.png" alt="" aria-hidden="true" style="width:100%;height:100%;object-fit:contain;display:block">`:PETS[key].svg;}
  function savePet(){try{localStorage.setItem(petKey,pet);localStorage.setItem(petHiddenKey,petHidden?'1':'0');localStorage.setItem('hsk_pet_chosen','1');}catch{}}
  function renderPet(){
    const el=$('pet');if(!el)return;
    el.hidden=petHidden;el.dataset.pet=pet;
    const body=$('pet-body');
    if(body){body.innerHTML=petHtml(pet);if(pet==='panda'){body.classList.remove('pet-3d');body.querySelector('canvas')?.remove();}else{window.HSK_PET3D?.mount?.();}}
    const bubble=$('pet-bubble');
    if(bubble){
      bubble.textContent=L(`${petName()}在这里陪你学习～右键可以问 AI 哦`,`${petName()} ở đây cùng bạn học~ Nhấp phải để hỏi AI`);
      if(petHidden)bubble.classList.remove('show');
    }
    if(!petGreeted){
      petGreeted=true;
      setTimeout(()=>{
        const b=$('pet-bubble');
        if(!b||petHidden)return;
        b.classList.add('show');
        setTimeout(()=>b.classList.remove('show'),5000);
      },900);
    }
  }
  function petStats(){
    const exp=master.size+doneLessons.size*3+(Number(stats.practice)||0)*2+(Number(stats.exam)||0)*3;
    const level=Math.min(9,1+Math.floor(exp/25));
    return {exp,level,inLevel:exp%25,need:25-exp%25};
  }
  // ===== 养成系：饱食度/心情/清洁度（随时间衰减，需喂食/互动/清洁） =====
  const careKey='hsk_pet_care';
  let care={satiety:80,mood:80,clean:80,ts:Date.now()};
  try{const saved=JSON.parse(localStorage.getItem(careKey)||'null');if(saved&&Number.isFinite(saved.satiety))care=saved;}catch{}
  function careTick(){ // 按时间衰减（每 10 分钟掉 1 点）
    const now=Date.now();const mins=(now-care.ts)/60000;care.ts=now;
    care.satiety=Math.max(0,Math.round((care.satiety-mins/10)*10)/10);
    care.mood=Math.max(0,Math.round((care.mood-mins/12)*10)/10);
    care.clean=Math.max(0,Math.round((care.clean-mins/15)*10)/10);
    saveCare();
  }
  function saveCare(){try{localStorage.setItem(careKey,JSON.stringify(care));}catch{}}
  function renderCareStatus(){ // 养成状态变化时更新（当前主要在卡片内，这里做兜底）
    const box=$('pet-card');if(box)return; // 卡片内已含状态，无需额外渲染
  }
  function careBar(label,val,color){return `<div class="care-row"><span class="care-label">${label}</span><div class="care-track"><div class="care-fill" style="width:${Math.max(0,Math.min(100,val))}%;background:${color}"></div></div><b class="care-num">${Math.round(val)}</b></div>`;}
  function careAction(type){
    careTick();
    if(type==='feed'){care.satiety=Math.min(100,care.satiety+30);petSay(L('竹竹吃竹子啦，好满足～','Trúc Trúc ăn trúc, no bụng~'));}
    else if(type==='clean'){care.clean=Math.min(100,care.clean+40);petSay(L('洗得干干净净，香喷喷！','Tắm sạch sẽ, thơm tho!'));}
    else if(type==='play'){care.mood=Math.min(100,care.mood+25);petSay(L('一起玩好开心！','Chơi cùng vui quá!'));}
    saveCare();renderPetCard();renderCareStatus();
  }
  function renderPetCard(){
    const box=$('pet-card');if(!box)return;
    careTick();
    const {exp,level,inLevel,need}=petStats();
    const mood=exp<10?L('有点害羞','Hơi ngại'):exp<40?L('精神满满','Tràn đầy năng lượng'):L('超级开心','Siêu vui');
    box.innerHTML=`<div class="row between"><h2>${L('我的宠物','Thú cưng của tôi')}</h2><span class="badge">Lv.${level}</span></div><div class="pet-card-body"><div class="pet-preview" data-pet="${pet}">${petHtml(pet)}</div><div class="stack" style="flex:1;min-width:190px"><div class="row between"><b>${esc(petName())}</b><small class="dim">${mood}</small></div><p class="dim secondary">${L(`亲密度 ${exp} · 再 ${need} 点升级`,`Độ thân thiết ${exp} · còn ${need} điểm để lên cấp`)}</p><progress value="${inLevel}" max="25" aria-label="${L('宠物亲密度','Độ thân thiết')}"></progress><div class="care-wrap">${careBar(L('饱食度','Độ no'),care.satiety,'linear-gradient(90deg,#ffb45f,#ff8a4c)')}${careBar(L('心情','Tâm trạng'),care.mood,'linear-gradient(90deg,#ff8fb3,#ff5f8f)')}${careBar(L('清洁度','Độ sạch'),care.clean,'linear-gradient(90deg,#6fd6e8,#3fb6cf)')}</div><div class="row pet-choice">${Object.entries(PETS).map(([k,v])=>`<button type="button" data-pet-choice="${k}" aria-pressed="${k===pet}">${v.name[lang==='vi'?1:0]}</button>`).join('')}</div><div class="row pet-acts" aria-label="${L('养成宠物','Chăm sóc thú cưng')}"><button type="button" data-pet-care="feed">🍃 ${L('喂竹子','Cho ăn')}</button><button type="button" data-pet-care="play">🎾 ${L('玩耍','Chơi')}</button><button type="button" data-pet-care="clean">🛁 ${L('清洁','Tắm')}</button></div><div class="row pet-acts" aria-label="${L('让宠物做动作','Cho thú cưng làm động tác')}">${PET_ACTIONS.map(([k,zh,vi])=>`<button type="button" data-pet-act="${k}">${L(zh,vi)}</button>`).join('')}</div></div></div><div class="row"><button type="button" data-pet-export>${L('导出 .glb 模型','Xuất mô hình .glb')}</button><button type="button" data-pet-roam aria-pressed="${petRoam}">${petRoam?L('结束桌宠模式','Tắt chế độ thú cưng'):L('桌宠模式','Chế độ thú cưng')}</button><button type="button" data-pet-show="${petHidden?'1':'0'}">${petHidden?L('显示宠物','Hiện thú cưng'):L('隐藏宠物','Ẩn thú cưng')}</button><span class="dim secondary">${L('完成学习增加亲密度；喂食、玩耍、清洁让它更开心。','Học tập tăng thân thiết; cho ăn, chơi, tắm để nó vui hơn.')}</span></div><p class="dim secondary">${L('拖动宠物可以搬到页面任意位置（会记住位置），双击回到右下角；按住 Shift 拖动可以让它转身。','Kéo thú cưng để đặt ở bất kỳ đâu (sẽ ghi nhớ), nhấp đúp để về góc; giữ Shift và kéo để xoay người.')}</p>`;
  }
  function petSay(text){
    const bubble=$('pet-bubble');if(!bubble)return;
    bubble.textContent=text;
    bubble.classList.add('show');
    clearTimeout(petTimer);
    petTimer=setTimeout(()=>{
      bubble.classList.remove('show');
      bubble.textContent=L(`${petName()}在这里陪你学习～`,`${petName()} ở đây cùng bạn học~`);
    },6000);
  }
  let petActTimer=0;
  function petAct(name,quiet){
    if(!PET_ACT_LINES[name])return;
    petWake();
    const el=$('pet');
    const handled=pet3d().act?pet3d().act(name):false;
    if(!handled&&el){
      const cls='act-'+name;
      el.classList.remove('acting','act-wave','act-spin','act-dance','act-stretch','act-look','act-hop');
      void el.offsetWidth;
      el.classList.add('acting',cls);
      clearTimeout(petActTimer);
      const dur={wave:2300,spin:1200,dance:2500,stretch:1600,look:2300,hop:1000}[name]||1700;
      petActTimer=setTimeout(()=>el.classList.remove('acting',cls),dur);
    }
    if(!quiet&&Math.random()<.78){
      const line=PET_ACT_LINES[name];
      petSay(L(line[0],line[1]));
    }
  }
  function petReact(){
    if(Date.now()<roamState.suppress)return;
    petWake();
    if(pet3d().mood)pet3d().mood('happy');
    setTimeout(()=>{if(pet3d().mood)pet3d().mood('normal');},1500);
    const acts=['wave','hop','dance','spin','stretch','look'];
    petAct(acts[Math.floor(Math.random()*acts.length)],true);
    const line=PET_LINES[Math.floor(Math.random()*PET_LINES.length)];
    petSay(L(line[0],line[1]));
    const body=$('pet-body'), r=body&&body.getBoundingClientRect?body.getBoundingClientRect():null;
    const baseX=r?r.left:-90, baseY=r?r.top:-90, w=r?r.width:94;
    for(let i=0;i<6;i++){
      const heart=document.createElement('span');heart.className='pet-heart';heart.textContent='♥';
      heart.style.left=`${baseX+w*.2+Math.random()*w*.7}px`;
      heart.style.top=`${baseY+Math.random()*14}px`;
      heart.style.right='auto';heart.style.bottom='auto';
      heart.style.color=Math.random()>.5?'var(--red)':'var(--green)';
      document.body.appendChild(heart);setTimeout(()=>heart.remove(),1000);
    }
  }

  // ===== 桌宠模式 · Chế độ thú cưng =====
  const petRoamKey='hsk_pet_roam';
  let petRoam=false, petRoamRAF=0, petRoamLine=0;
  try{petRoam=localStorage.getItem(petRoamKey)==='1';}catch{}
  const roamState={x:0,y:0,tx:0,wait:0,idle:0,drag:false,suppress:0,nextAct:0,groundY:0};
  const petPosKey='hsk_pet_pos';
  const pet3d=()=>window.HSK_PET3D||{};
  const raf=fn=>window.requestAnimationFrame?window.requestAnimationFrame(fn):setTimeout(fn,80);
  const caf=id=>{if(window.cancelAnimationFrame)window.cancelAnimationFrame(id);else clearTimeout(id);};
  function petBounds(){
    const el=$('pet'), body=$('pet-body');
    const w=(el&&el.offsetWidth)||(body&&body.offsetWidth)||94;
    const h=(el&&el.offsetHeight)||(body&&body.offsetHeight)||94;
    return {w,h,maxX:Math.max(8,(window.innerWidth||1200)-w-8),maxY:Math.max(8,(window.innerHeight||800)-h-8)};
  }
  function placePet(x,y){
    const el=$('pet');if(!el)return;
    const b=petBounds();
    roamState.x=Math.min(b.maxX,Math.max(8,x));
    roamState.y=Math.min(b.maxY,Math.max(8,y));
    el.style.left=roamState.x+'px';
    el.style.top=roamState.y+'px';
    el.classList.toggle('flip',roamState.x<230);
  }
  function savePetPos(){
    try{localStorage.setItem(petPosKey,JSON.stringify({x:Math.round(roamState.x),y:Math.round(roamState.y)}));}catch{}
  }
  function applyPetPos(){
    if(petRoam)return false;
    const el=$('pet');if(!el)return false;
    let p=null;try{p=JSON.parse(localStorage.getItem(petPosKey)||'null');}catch{}
    if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y))return false;
    el.classList.add('free');el.style.right='auto';el.style.bottom='auto';
    placePet(p.x,p.y);
    return true;
  }
  function resetPetPos(){
    const el=$('pet');if(!el)return;
    el.classList.remove('free','flip','dragging');
    el.style.left='';el.style.top='';el.style.right='';el.style.bottom='';
    try{localStorage.removeItem(petPosKey);}catch{}
  }
  function petWake(){
    roamState.idle=Date.now();
    roamState.nextAct=Date.now()+4500;
    const el=$('pet');
    if(el&&el.classList.contains('sleeping')){
      el.classList.remove('sleeping');
      pet3d().mood&&pet3d().mood('normal');
    }
  }
  function petRoamTick(ts){
    const el=$('pet');
    if(!petRoam||!el){petRoamRAF=0;return;}
    const now=Date.now();
    const ts2=typeof ts==='number'?ts:Date.now();
    const dt=Math.min(64,Math.max(8,ts2-(roamState.last||ts2)));
    roamState.last=ts2;
    if(!roamState.drag){
      const bd=petBounds();
      // 重力：熊猫高于"地面"(groundY)时落到地面；拖动后 groundY 更新为拖到的位置
      const gY=roamState.groundY||bd.maxY;
      if(roamState.y<gY-0.5)placePet(roamState.x,Math.min(gY,roamState.y+0.5*dt));
      if(now>=roamState.wait){
        const dx=roamState.tx-roamState.x;
        if(Math.abs(dx)<2){
          roamState.wait=now+1400+Math.random()*2800;
          if(pet3d().walk)pet3d().walk(false);
          if(pet3d().face)pet3d().face(0);
          roamState.tx=8+Math.random()*Math.max(1,petBounds().maxX-8);
          if(now>=roamState.nextAct&&!el.classList.contains('sleeping')){
            roamState.nextAct=now+6000+Math.random()*7000;
            const pool=['wave','look','stretch','nod','hop','dance'];
            if(pet3d().act)pet3d().act(pool[Math.floor(Math.random()*pool.length)]);
          }
          if(now-petRoamLine>26000&&Math.random()<0.5){
            petRoamLine=now;
            petSay(L('陪你学一会儿～','Học cùng bạn một chút nhé~'));
          }
        }else{
          const dir=dx>0?1:-1;
          if(pet3d().face)pet3d().face(dir);
          if(pet3d().walk)pet3d().walk(true);
          placePet(roamState.x+dir*Math.min(Math.abs(dx),0.1*dt),roamState.y);
        }
      }else if(pet3d().walk)pet3d().walk(false);
      if(now-roamState.idle>26000&&!el.classList.contains('sleeping')){
        el.classList.add('sleeping');
        if(pet3d().mood)pet3d().mood('sleepy');
      }
    }
    petRoamRAF=raf(petRoamTick);
  }
  function setPetRoam(on,quiet){
    const el=$('pet');if(!el)return;
    const prevRect=el.getBoundingClientRect();
    petRoam=!!on;
    try{localStorage.setItem(petRoamKey,petRoam?'1':'0');}catch{}
    el.classList.toggle('roam',petRoam);
    if(pet3d().roam)pet3d().roam(petRoam);
    if(petRoam){
      if(petHidden){petHidden=false;savePet();el.hidden=false;}
      el.classList.remove('free');
      el.style.right='';el.style.bottom='';
      const b=petBounds();
      placePet(Math.min(prevRect.left||(b.maxX-40),b.maxX),Math.min(Math.max(prevRect.top||0,8),b.maxY));
      roamState.tx=8+Math.random()*Math.max(1,b.maxX-8);roamState.wait=0;roamState.idle=Date.now();petRoamLine=Date.now();roamState.nextAct=Date.now()+5000;roamState.groundY=b.maxY;
      if(!petRoamRAF)petRoamRAF=raf(petRoamTick);
      if(!quiet)petSay(L('我可以到处走啦，拖动我试试～','Mình đi loanh quanh được rồi, kéo thử nhé~'));
    }else{
      if(petRoamRAF){caf(petRoamRAF);petRoamRAF=0;}
      el.classList.remove('sleeping','dragging','flip','free');
      el.style.left='';el.style.top='';el.style.right='';el.style.bottom='';
      if(pet3d().mood)pet3d().mood('normal');
      if(pet3d().walk)pet3d().walk(false);
      if(pet3d().face)pet3d().face(0);
    }
    renderPetCard();
  }
  (function bindPetDrag(){
    const body=$('pet-body'),el=$('pet');if(!body||!el)return;
    let sx=0,sy=0,moved=false;
    const onMove=e=>{
      if(!roamState.drag)return;
      if(e.isPrimary===false)return;
      const nx=e.clientX-sx, ny=e.clientY-sy;
      if(!moved){
        if(Math.abs(nx-roamState.x)<2&&Math.abs(ny-roamState.y)<2)return;
        moved=true;
        el.classList.add('dragging');
      }
      placePet(nx,ny);
    };
    const end=()=>{
      if(!roamState.drag)return;
      roamState.drag=false;
      el.classList.remove('dragging');
      document.removeEventListener('pointermove',onMove,true);
      document.removeEventListener('pointerup',end,true);
      document.removeEventListener('pointercancel',end,true);
      if(!moved)return;
      if(pet3d().spring)pet3d().spring();
      roamState.suppress=Date.now()+240;
      roamState.idle=Date.now();
      if(petRoam){roamState.tx=roamState.x;roamState.wait=Date.now()+800;roamState.groundY=roamState.y;}
      else{savePetPos();if(pet3d().face)pet3d().face(0);}
    };
    body.addEventListener('pointerdown',e=>{
      if(roamState.drag)return;
      if(petRoam){sx=e.clientX-roamState.x;sy=e.clientY-roamState.y;}
      else{
        const r=el.getBoundingClientRect();
        roamState.x=r.left||0;roamState.y=r.top||0;
        sx=e.clientX-roamState.x;sy=e.clientY-roamState.y;
        // 立即切换到 left/top 定位并停掉悬浮动画，保证拖动跟手
        if(!el.classList.contains('free')){
          el.classList.add('free');el.style.right='auto';el.style.bottom='auto';
          placePet(roamState.x,roamState.y);
        }
      }
      roamState.drag=true;moved=false;
      try{body.setPointerCapture(e.pointerId);}catch{}
      document.addEventListener('pointermove',onMove,true);
      document.addEventListener('pointerup',end,true);
      document.addEventListener('pointercancel',end,true);
      petWake();
    });
    body.addEventListener('dblclick',()=>{
      openAiChat();
    });
    window.addEventListener('resize',()=>{
      if(petRoam||el.classList.contains('free'))placePet(roamState.x,roamState.y);
    });
  })();

  const levels = ['1','2','3','4','5','6','7','8','9'];
  const groups = [...levels.slice(0,6),'7-9'];
  const groupOf = level => ['7','8','9'].includes(level) ? '7-9' : level;
  const normLevel = raw => String(raw).split('（')[0];
  const surface = word => word.replace(/[0-9]+$/u,'');
  const strip = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/đ/g,'d');
  const keySound = value => String(value ?? '').normalize('NFC').toLowerCase().replace(/[\s’'\-·–—]+/g,'');
  const esc = value => String(value ?? '').replace(/[&<>"']/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x]);
  const shuffle = list => {const out=[...list];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
  const listData = data.map((v,id) => ({...v,id,han:surface(v.w),level:normLevel(v.lvl),search:strip(`${v.w} ${v.p} ${v.vi}`)}));
  const orderKey='hsk_word_order';
  let wordOrder=(()=>{try{return localStorage.getItem(orderKey)==='data'?'data':'random';}catch{return 'random';}})();
  let orderedData=wordOrder==='random'?shuffle(listData):listData;
  const bySound = new Map(), byHan = new Map(), byPart = new Map();
  function index(map,key,v){ if (!key) return; if(!map.has(key)) map.set(key,[]);map.get(key).push(v); }
  for(const v of listData){
    index(bySound,keySound(v.p),v);index(byHan,v.han,v);
    const chars=Array.from(v.han), fragments=new Set();
    for(let i=0;i<chars.length;i++) for(let n=1;n<=Math.min(4,chars.length-1,chars.length-i);n++) fragments.add(chars.slice(i,i+n).join(''));
    fragments.forEach(part=>index(byPart,part,v));
  }
  function notice(text){$('notice').textContent=text;$('notice').hidden=!text;}
  function read(key,fallback){try{const raw=localStorage.getItem(key);return raw?JSON.parse(raw):fallback;}catch{return fallback;}}
  const legacyKey='hsk_center_mastered', stateKey='hsk_study_progress_v1';
  const legacy=read(legacyKey,[]), stored=read(stateKey,{}) || {};
  const master=new Set(Array.isArray(legacy)?legacy:[]);
  const doneLessons=new Set(Array.isArray(stored.lessons)?stored.lessons:[]);
  const history=Array.isArray(stored.history)?stored.history:[];
  const stats=stored.stats && typeof stored.stats==='object'?stored.stats:Object.fromEntries(['practice','exam'].map(k=>[k,history.filter(e=>e.module===k).length]));
  const wrong=stored.wrong&&typeof stored.wrong==='object'?stored.wrong:{};
  const wrongKey=(level,q)=>JSON.stringify([level,q.type,q.source||q.prompt,q.material||'',q.answer]);
  function mistakeItems(level){return Object.values(wrong).filter(x=>x.level===level).map(x=>x.q);}
  function save(){try{
    const snapshot={lessons:[...doneLessons],history,stats,wrong};
    let size=JSON.stringify(snapshot).length;
    for(let i=history.length-1;i>=0&&size>1200000;i--){if(history[i].review){size-=JSON.stringify(history[i].review).length;delete history[i].review;}}
    localStorage.setItem(legacyKey,JSON.stringify([...master]));localStorage.setItem(stateKey,JSON.stringify(snapshot));
  }catch{notice(L('浏览器不允许保存学习记录；本次操作刷新后可能丢失。','Trình duyệt không cho phép lưu tiến độ; thao tác này có thể mất sau khi tải lại.'));}}
  function log(entry){if(entry.module==='practice'||entry.module==='exam')stats[entry.module]=(Number(stats[entry.module])||0)+1;history.unshift({...entry,time:new Date().toISOString()});history.splice(300);save();renderDash();}
  const lv={words:'1',grammar:'1',practice:'1',exam:'1',speak:'3',hskk:'primary',translate:'all'};
  const moduleName=name=>({words:L('词汇','Từ vựng'),grammar:L('语法','Ngữ pháp'),practice:L('练习','Luyện tập'),exam:L('考试','Thi thử')})[name]||name;
  let view='home', wordMode='list', listPage=0, flashIndex=0, flashStage=0, relatedId=null;
  let flashCharIndex=0;  // 闪卡背面当前选中的字（用于逐字笔顺/手写）
  // 听写模式（中→越 / 越→中）状态
  let writeState={mode:'zh2vi', pool:[], idx:0, status:'', revealed:false};
  let currentLessonId=null;
  let strokeSpeed=(()=>{try{const v=Number(localStorage.getItem('hsk_stroke_speed'));return v>0?v:1;}catch{return 1;}})();
  let speakMode='read', speakItem=null, speakRevealed=false;
  const pageSize=20;
  const speakButton=(text,label)=> `<button type="button" class="listen" data-say="${esc(text)}" title="${esc(label||L('发音','Nghe'))}" aria-label="${esc(label||L('发音','Nghe'))}">▶</button>`;
  let readRate=(()=>{try{const r=parseFloat(localStorage.getItem('hsk_read_rate'));return r>=.5&&r<=1.5?r:.88;}catch{return .88;}})();
  let readSeqToken=0, readingSeq=false;
  function speak(text,onEnd){
    if(!window.speechSynthesis || typeof SpeechSynthesisUtterance==='undefined'){notice(L('此浏览器不支持朗读。','Trình duyệt này không hỗ trợ đọc.'));return false;}
    const utterance=new SpeechSynthesisUtterance(text);utterance.lang='zh-CN';utterance.rate=readRate;
    const voices=window.speechSynthesis.getVoices();const voice=voices.find(x=>/^zh-(cn|hans)\b/i.test(x.lang)) || voices.find(x=>/^zh/i.test(x.lang));
    if(voice) utterance.voice=voice;
    utterance.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))notice(L('朗读未能播放，请检查浏览器或系统是否安装中文语音。','Không phát được âm thanh; hãy kiểm tra giọng đọc tiếng Trung trên thiết bị.'));};
    if(onEnd) utterance.onend=()=>onEnd();
    window.speechSynthesis.cancel();window.speechSynthesis.speak(utterance);
    return true;
  }
  // 停止连续朗读并清高亮，返回新令牌
  function cancelRead(){
    readSeqToken++; readingSeq=false;
    try{window.speechSynthesis&&window.speechSynthesis.cancel();}catch{}
    document.querySelectorAll('.reading').forEach(el=>el.classList.remove('reading'));
    return readSeqToken;
  }
  // 连续朗读：逐条朗读、同步高亮、自动滚动、可随时停止
  function speakSeq(texts){
    const token=cancelRead();
    if(!window.speechSynthesis || typeof SpeechSynthesisUtterance==='undefined'){notice(L('此浏览器不支持朗读。','Trình duyệt này không hỗ trợ đọc.'));return;}
    readingSeq=true;
    const rate=readRate;
    let i=0;
    const setBtn=on=>{const b=document.querySelector('[data-lesson-read]');if(b)b.textContent=on?L('■ 停止','■ Dừng'):L('🔊 朗读全文','🔊 Đọc cả bài');};
    setBtn(true);
    const step=()=>{
      if(token!==readSeqToken)return;
      document.querySelectorAll('[data-read-idx]').forEach(el=>el.classList.remove('reading'));
      if(i>=texts.length){readingSeq=false;setBtn(false);return;}
      const cur=document.querySelector('[data-read-idx="'+i+'"]');
      if(cur){cur.classList.add('reading');try{cur.scrollIntoView({block:'nearest',behavior:'smooth'});}catch{}}
      const u=new SpeechSynthesisUtterance(texts[i]);u.lang='zh-CN';u.rate=rate;
      const vs=window.speechSynthesis.getVoices();const v=vs.find(x=>/^zh-(cn|hans)\b/i.test(x.lang))||vs.find(x=>/^zh/i.test(x.lang));
      if(v)u.voice=v;
      u.onend=()=>{i++;setTimeout(step,170);};
      u.onerror=()=>{i++;setTimeout(step,120);};
      window.speechSynthesis.speak(u);
    };
    step();
  }
  const levelText = level => level==='all'?L('全部','Tất cả'):`HSK ${level}`;
  function renderLevels(module,all=false){
    const list=all?['all',...levels]:levels;
    $(`${module==='words'?'word':module}-levels`).innerHTML=list.map(x=>`<button type="button" data-level="${x}" data-module="${module}" aria-pressed="${String(lv[module]===x)}"${module==='exam'&&((sessions.exam&&!sessions.exam.finished)||(sessions.official&&!sessions.official.finished))?' disabled':''}>${x==='all'?L('全部','Tất cả'):x}</button>`).join('');
  }
  const poolFor = level => level==='all'?orderedData:orderedData.filter(x=>x.level===groupOf(level));
  function changeView(next){
    view=next;
    document.documentElement.dataset.view=view;
    ['home','words','grammar','practice','speak','hskk','translate','lesson','exam','me','luna'].forEach(id=>{const el=$(id);if(el)el.hidden=id!==view;});
    $('nav').querySelectorAll('[data-view]').forEach(btn=>{
      const is=btn.dataset.view===view;
      btn.classList.toggle('active',is);
      btn.removeAttribute('style');
      if(is)btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');
    });
    document.body.classList.remove('nav-open');
    if(view==='me')renderMe();
    if(view==='luna'&&window.LUNA_APP)window.LUNA_APP.render();
    if(view==='speak')renderSpeak();
    if(view==='hskk')renderHskk();
    if(view==='translate')renderTranslate();
    if(view==='lesson')renderLessonList();
    if(view==='home')renderDash();
    window.scrollTo(0,0);
  }
  const sentence=(zh,p,vi,highlight='')=>`<div class="sentence"><div class="row"><span>${highlight?String(zh).split(highlight).map(esc).join(`<mark class="vocab-highlight">${esc(highlight)}</mark>`):esc(zh)}</span>${speakButton(zh,L('朗读例句','Nghe câu'))}</div>${p?`<div class="py">${esc(p)}</div>`:''}${vi?`<div lang="vi">${esc(vi)}</div>`:''}</div>`;
  const noContent = text => `<div class="empty">${text}</div>`;
  function uniqueBy(list,get){const seen=new Set();return list.filter(x=>{const key=get(x);if(seen.has(key))return false;seen.add(key);return true;});}
  function detailWord(v){
    const custom=customWord(v);
    const contrasts=book.contrasts.filter(x=>x[0]===v.han||x[1]===v.han);
    const sound=uniqueBy((bySound.get(keySound(v.p))||[]).filter(x=>x.han!==v.han),x=>x.han).slice(0,5);
    const sense=keySound(v.p);
    const otherSenses=(byHan.get(v.han)||[]).filter(x=>x.id!==v.id&&(x.w!==v.w||keySound(x.p)!==sense)).slice(0,3);
    const related=uniqueBy((byPart.get(v.han)||[]).slice(0,180).sort((a,b)=>Number(!a.han.startsWith(v.han))-Number(!b.han.startsWith(v.han))||a.han.length-b.han.length),x=>x.han).slice(0,5);
    const parts=[];
    for(const c of new Set(v.han)){
      const entries=byHan.get(c);
      if(v.han.length>1&&entries?.length)parts.push(entries[0]);
    }
    const link=x=>`<button type="button" data-related="${x.id}" title="${esc(L('查看词条','Xem từ'))}">${esc(x.han)} <small>${esc(x.p)}${x.vi?' · '+esc(x.vi):''}</small></button>`;
    const original=Array.isArray(v.ex)?[...new Set(v.ex.filter(x=>typeof x==='string'&&x.trim()&&x!==custom?.zh))].slice(0,2):[];
    return `<div class="stack detail">
      <div class="related"><h3>${L('同音易混','Đồng âm và dễ nhầm')}</h3>${contrasts.map(([a,b,z,t])=>`<div><b>${esc(a)} / ${esc(b)}</b>：${esc(z)} <small lang="vi">${esc(t)}</small></div>`).join('')}${sound.length?`<div class="dim secondary">${L('同音候选（按词库带声调拼音匹配）','Gợi ý cùng âm (khớp pinyin có thanh điệu)')}</div>${sound.map(link).join('')}`:contrasts.length||otherSenses.length?'':`<div class="dim">${L('未找到同音候选。','Chưa tìm thấy từ đồng âm.')}</div>`}${otherSenses.length?`<div class="dim secondary">${L('同形其他读音或义项','Cách đọc hoặc nghĩa khác')}</div>${otherSenses.map(link).join('')}`:''}</div>
      <div class="related"><h3>${L('构词与搭配','Từ ghép và kết hợp từ')}</h3>${custom&&custom.phrases&&custom.phrases.length?`<div>${custom.phrases.map(esc).join('　·　')}</div>`:''}${related.length?`<div class="dim secondary">${L('词库中的含字词（不一定同义）','Từ chứa cùng chữ trong kho (không hẳn đồng nghĩa)')}</div>${related.map(link).join('')}`:(custom&&custom.phrases&&custom.phrases.length)||parts.length?'':`<div class="dim">${L('暂无可用搭配。','Chưa có kết hợp từ.')}</div>`}${parts.length?`<details><summary>${L('拆字参考（不代表本词中的字义）','Tham khảo từng chữ (không phải nghĩa trong từ này)')}</summary>${parts.map(link).join('')}</details>`:''}</div>
      <div><h3>${L('短句','Câu ví dụ')}</h3>${custom?sentence(custom.zh,custom.p,custom.vi,v.han):''}${original.length?`<div class="dim secondary">${L('原有例句 · 拼音与越南语译文为自动标注','Ví dụ gốc · pinyin và bản dịch tiếng Việt được gán tự động')}</div>${original.map(x=>sentence(x,examplePinyin[x.trim()],exampleVi[x.trim()],v.han)).join('')}`:''}${!custom&&!original.length?`<p class="dim secondary">${L('本词暂未收录例句。','Từ này chưa có câu ví dụ.')}</p>`:''}</div></div>`;
  }
  function masterButton(v){const known=master.has(v.w);return `<button type="button" aria-pressed="${known}" data-master="${v.id}">${known?L('已掌握','Đã thuộc'):L('标为已掌握','Đánh dấu đã thuộc')}</button>`;}
  function wordHeader(v){return `<div class="row"><span class="han">${esc(v.han)}</span>${speakButton(v.han)}${v.w===v.han?'':`<span class="badge">${L('义项','Nghĩa')} ${esc(v.w.slice(v.han.length))}</span>`}</div><div><span class="py">${esc(v.p)}</span>${v.pos?` <small>${esc(v.pos)}</small>`:''}</div>`;}
  function resetWords(){listPage=0;flashIndex=0;flashStage=0;relatedId=null;flashCharIndex=0;}
  function renderWords(){
    renderLevels('words',true);
    $('word-note').textContent=groupOf(lv.words)==='7-9'?L('7、8、9 级共用高等词库。','Cấp 7–9 dùng chung bảng từ nâng cao.'):'';
    const pool=poolFor(lv.words), known=pool.filter(v=>master.has(v.w)).length;
    const q=strip($('search').value.trim()), status=$('status').value||'all';
    const content=$('word-content').value||'all';
    const matching=pool.filter(v=>(!q||v.search.includes(q))&&(status==='all'||master.has(v.w)===(status==='known'))&&(content==='all'||Boolean(customWord(v))||(content==='examples'&&v.ex?.length)));
    const wordCount=matching.filter(v=>customWord(v)).length;
    $('word-stats').textContent=L(
      `已掌握 ${known} · 未掌握 ${pool.length-known} · 匹配 ${matching.length} · 有双语短句 ${wordCount}`,
      `Đã thuộc ${known} · Chưa thuộc ${pool.length-known} · Kết quả ${matching.length} · Có câu song ngữ ${wordCount}`
    );
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(wordMode===b.dataset.mode)));
    const orderBtn=document.querySelector('[data-word-order]');
    if(orderBtn){const wide=wordOrder==='random'?L('随机顺序','Ngẫu nhiên'):L('固定顺序','Thứ tự gốc');const short=wordOrder==='random'?L('随机','Ngẫu nhiên'):L('固定','Thứ tự gốc');orderBtn.innerHTML=`<span class="when-wide">${esc(wide)}</span><span class="when-narrow">${esc(short)}</span>`;orderBtn.title=L('切换词汇出现顺序','Đổi thứ tự xuất hiện');orderBtn.setAttribute('aria-pressed',String(wordOrder==='random'));}
    let body='';
    if(!data.length) body=noContent(L('无法加载词库。请确认 hsk_data.js 和网页在同一目录。','Không tải được kho từ. Hãy kiểm tra hsk_data.js cùng thư mục với trang.'));
    else if(!matching.length) body=noContent(L('没有符合条件的词。','Không có từ phù hợp.'));
    else if(wordMode==='zh2vi'||wordMode==='vi2zh') body=renderWrite(matching,wordMode);
    else if(wordMode==='flash') {
      flashIndex=Math.max(0,Math.min(flashIndex,matching.length-1));const v=matching[flashIndex],chars=Array.from(v.han).length;
      body=`<div class="flash-layout"><div class="flip-scene"><div class="flip-card ${flashStage?'flipped':''}" data-flash-card tabindex="0" role="button" aria-label="${esc(L('点击卡片翻到手写','Bấm thẻ để sang mặt viết'))}"><div class="flip-face flip-front"><div class="row between"><span class="badge">${levelText(v.level)} · ${flashIndex+1} / ${matching.length}</span><span class="dim secondary">${L('点击翻到手写','Bấm sang viết')}</span></div><div class="front-word"><div class="row center"><span class="han" data-len="${Math.min(4,chars)}">${esc(v.han)}</span>${speakButton(v.han)}</div><div class="py">${esc(v.p)} <small>${esc(v.pos)}</small></div><div class="front-extra"><div lang="vi">${esc(v.vi)}</div><div class="flip-detail">${detailWord(v)}</div></div></div><div class="row center"><span class="flip-cta">${L('点击卡片翻到手写','Bấm thẻ sang mặt viết')}</span></div></div><div class="flip-face flip-back"><div class="row between"><span class="badge">${levelText(v.level)} · ${flashIndex+1} / ${matching.length}</span><button type="button" data-flip aria-expanded="${flashStage>0}">${L('翻回词义','Về nghĩa')}</button></div>${Array.from(v.han).length>1?`<div class="row flash-chars" role="group" aria-label="${esc(L('选择要练习的字','Chọn chữ cần luyện'))}"><span class="dim secondary">${L('选字：','Chọn chữ:')}</span>${Array.from(v.han).map((c,i)=>`<button type="button" class="char-pick" data-char-pick="${i}" aria-pressed="${i===flashCharIndex}">${esc(c)}</button>`).join('')}</div>`:''}<div class="back-grid"><section class="back-stroke"><div class="row between"><h3>${L('笔顺动画','Thứ tự nét')}</h3><button type="button" data-stroke-replay>${L('重播','Phát lại')}</button></div><div class="stroke-stage" data-stroke-stage data-word="${esc(Array.from(v.han)[flashCharIndex]||v.han)}" data-count="1"></div><div class="row between speed-row"><div class="speed-group" role="group" aria-label="${esc(L('播放速度','Tốc độ'))}">${[0.5,1,1.5,2].map(x=>`<button type="button" data-stroke-speed="${x}" aria-pressed="${strokeSpeed===x}">${x}×</button>`).join('')}</div><p class="dim secondary back-note">${L('看笔顺，再在右边写。','Xem nét rồi viết bên phải.')}</p></div></section><div class="back-write"><div class="row between"><h3>${L('写一写','Viết thử')}</h3><div class="write-tools"><button type="button" data-write-clear>${L('清空','Xóa')}</button><button type="button" data-write-ghost-toggle aria-pressed="true">${L('显示范字','Hiện chữ mẫu')}</button></div></div><div class="write-grid"><span class="write-ghost" data-write-ghost data-len="1">${esc(Array.from(v.han)[flashCharIndex]||v.han)}</span><canvas data-write-canvas aria-label="${esc(L('手写练习区','Vùng viết tay'))}"></canvas></div><p class="dim secondary">${L('用鼠标或手指在格子里写，和浅色范字对比。','Dùng chuột hoặc ngón tay viết trong ô, đối chiếu chữ mẫu mờ.')}</p></div></div><aside class="back-hint"><span class="hint-label">${L('拼音','Pinyin')}</span><b class="hint-py" lang="vi">${esc(v.p)}</b><span class="hint-label">${L('词性','Từ loại')}</span><span class="hint-pos">${esc(v.pos||'—')}</span><span class="hint-label">${L('释义','Nghĩa')}</span><span class="hint-vi" lang="vi">${esc(v.vi||'—')}</span><span class="hint-tip">${L('先看拼音回想字形，再动笔写。','Nhìn pinyin nhớ mặt chữ rồi viết.')}</span></aside><div class="flash-dictate"><div class="row between"><h3>${L('双向听写','Viết song ngữ')}</h3><span class="dim secondary">${L('把两侧都写对，才算掌握这个词','Viết đúng cả hai chiều mới là thuộc từ này')}</span></div><div class="fd-row" data-fd="zh2vi"><div class="fd-prompt">${esc(v.han)} <small class="py">${esc(v.p)}</small> <span class="dim secondary">${L('→ 越南语','→ tiếng Việt')}</span></div><input class="fd-input" data-fd-input="zh2vi" type="text" placeholder="${esc(L('写越南语…','Viết tiếng Việt…'))}" autocomplete="off"><button type="button" class="fd-check" data-fd-check="zh2vi">${L('比对','So')}</button><span class="fd-result" data-fd-result="zh2vi"></span></div><div class="fd-row" data-fd="vi2zh"><div class="fd-prompt">${esc(v.vi)} <span class="dim secondary">${L('→ 中文','→ tiếng Trung')}</span></div><input class="fd-input" data-fd-input="vi2zh" type="text" placeholder="${esc(L('写中文…','Viết tiếng Trung…'))}" autocomplete="off"><button type="button" class="fd-check" data-fd-check="vi2zh">${L('比对','So')}</button><span class="fd-result" data-fd-result="vi2zh"></span></div></div></div></div><div class="row center flash-nav"><button type="button" data-step="-1" ${flashIndex===0?'disabled':''}>${L('上一词','Từ trước')}</button><button type="button" data-flip aria-expanded="${flashStage>0}">${flashStage?L('翻回词义','Về nghĩa'):L('翻到手写','Sang viết')}</button>${masterButton(v)}<button type="button" data-step="1" ${flashIndex===matching.length-1?'disabled':''}>${L('下一词','Từ tiếp')}</button></div></div>`;
    } else {
      const totalPages=Math.ceil(matching.length/pageSize);listPage=Math.max(0,Math.min(listPage,totalPages-1));
      body=`<div class="panel">${matching.slice(listPage*pageSize,(listPage+1)*pageSize).map(v=>`<article class="word-row"><div>${wordHeader(v)}</div><div class="word-meaning" lang="vi">${esc(v.vi)}${customWord(v)?`<div class="item-preview"><span class="badge">${L('中／拼／越','Trung / pinyin / Việt')}</span> ${esc(customWord(v).zh)}</div>`:v.ex?.length?`<div class="item-preview">${esc(v.ex[0])}</div>`:''}</div><div>${masterButton(v)}</div><div class="word-body"><details data-detail="${v.id}"><summary>${L('构词、易混与例句','Từ ghép, dễ nhầm và ví dụ')}</summary><div></div></details></div></article>`).join('')}<div class="row center pager"><button type="button" data-step="-1" ${listPage===0?'disabled':''}>${L('上一页','Trang trước')}</button><span>${L(`第 ${listPage+1} / ${totalPages} 页`,`Trang ${listPage+1} / ${totalPages}`)}</span><button type="button" data-step="1" ${listPage===totalPages-1?'disabled':''}>${L('下一页','Trang sau')}</button></div></div>`;
    }
    if(relatedId!==null){const v=listData[relatedId];if(v)body=`<aside class="panel stack" id="linked-word"><div class="row between"><b>${L('关联词','Từ liên quan')}</b><button data-close-related type="button">${L('关闭','Đóng')}</button></div>${wordHeader(v)}<div lang="vi">${esc(v.vi)}</div>${detailWord(v)}${masterButton(v)}</aside>`+body;}
    $('word-area').innerHTML=body;
    if(wordMode==='flash'&&flashStage){setupFlashWriter();startStrokeAnimation();}
    if(wordMode==='zh2vi'||wordMode==='vi2zh')focusWriteInput();
  }

  // ============ 单词双向听写 ============
  function renderWrite(matching, mode){
    // 池子只在进入/切换模式或换级别时重建
    if(writeState.mode!==mode || !writeState.pool.length){ writeState={mode, pool:matching, idx:0, status:'', revealed:false}; }
    if(writeState.idx>=writeState.pool.length){ writeState.idx=writeState.pool.length-1; }
    const v=writeState.pool[writeState.idx];
    const prompt = mode==='zh2vi' ? v.han : v.vi;
    const promptLabel = mode==='zh2vi' ? L('请写出它的越南语意思','Hãy viết nghĩa tiếng Việt của từ này') : L('请写出它的中文（汉字）','Hãy viết chữ Hán của từ này');
    const answer = mode==='zh2vi' ? v.vi : v.han;
    const fbCls = writeState.status==='ok'?'ok':writeState.status==='bad'?'bad':'';
    const feedback = writeState.status==='ok'
      ? `<div class="write-feedback ok">${L('✅ 答对了！','✅ Đúng rồi!')}</div>`
      : writeState.status==='bad'
        ? `<div class="write-feedback bad">${esc(writeState.msg)}</div>`
        : '';
    const reveal = writeState.revealed || writeState.status==='ok'
      ? `<div class="write-reveal">${L('正确答案：','Đáp án:')} <b lang="${mode==='zh2vi'?'vi':'zh'}">${esc(answer)}</b>${v.p?` <span class="py">${esc(v.p)}</span>`:''}</div>`
      : '';
    return `<div class="write-stage panel stack">
      <div class="row between">
        <span class="badge">${levelText(v.level)} · ${writeState.idx+1} / ${writeState.pool.length}</span>
        <div class="row"><button type="button" data-write-reveal>${L('看答案','Xem đáp án')}</button><button type="button" data-write-skip>${L('跳过','Bỏ qua')}</button></div>
      </div>
      <div class="write-prompt">${esc(prompt)}<small>${esc(promptLabel)}</small></div>
      ${v.p && mode==='zh2vi' ? `<div class="py" style="text-align:center">${esc(v.p)}</div>` : ''}
      ${mode==='vi2zh' ? `<div class="py" style="text-align:center">${esc(v.p||'')}</div>` : ''}
      <textarea class="write-input" data-write-input aria-label="${esc(L('输入答案','Nhập câu trả lời'))}" placeholder="${esc(mode==='zh2vi'?L('在这里输入越南语…','Nhập tiếng Việt tại đây…'):L('在这里输入中文…','Nhập tiếng Trung tại đây…'))}"></textarea>
      ${feedback}
      ${reveal}
      <div class="row center">
        <button type="button" class="primary" data-write-check>${L('比对答案','So đáp án')}</button>
        ${writeState.status==='ok'?`<button type="button" class="primary" data-write-next>${L('下一个','Từ tiếp')} →</button>`:''}
      </div>
      <p class="dim secondary center">${L('写对才能进入下一个；系统会提示错在哪里。','Viết đúng mới sang từ tiếp theo; hệ thống sẽ chỉ ra chỗ sai.')}</p>
    </div>`;
  }
  function focusWriteInput(){const el=$('word-area')?.querySelector('[data-write-input]');if(el)el.focus();}

  function writeCheck(){
    const el=$('word-area')?.querySelector('[data-write-input]');if(!el)return;
    const v=writeState.pool[writeState.idx];if(!v)return;
    const answer = writeState.mode==='zh2vi' ? v.vi : v.han;
    let r;
    if(NEW.compareAnswer){ r = NEW.compareAnswer(answer, el.value, writeState.mode); }
    else { const e=NEW.normLoose?NEW.normLoose(answer):answer, g=NEW.normLoose?NEW.normLoose(el.value):el.value; r={ok:e===g,code:e===g?'ok':'mismatch',seg:''}; }
    writeState.status = r.ok?'ok':'bad';
    if(r.code==='empty') writeState.msg = L('还没有输入答案，请先写一写。','Bạn chưa nhập câu trả lời, hãy viết trước.');
    else if(r.code==='mismatch') writeState.msg = writeState.mode==='zh2vi'
      ? L(`还没写对哦～参考「${answer}」，你的答案从「${r.seg||'这里'}」开始不太一样，请检查后重写。`,`Chưa đúng nhé~ Tham khảo "${answer}", câu trả lời của bạn từ "${r.seg||'đây'}" bắt đầu chưa khớp, hãy kiểm tra và viết lại.`)
      : L(`还没写对哦～正确答案从「${r.seg||answer}」附近开始和你写的不一样，请检查后重写。`,`Chưa đúng nhé~ Đáp án từ "${r.seg||answer}" bắt đầu chưa khớp với bạn viết, hãy kiểm tra và viết lại.`);
    else writeState.msg='';
    if(r.ok){
      writeState.revealed=true;
      const vv=listData.find(x=>x.han===v.han&&String(x.level)===v.level);
      if(vv&&!master.has(vv.w)){master.add(vv.w);log({module:'words',level:vv.level,han:vv.han,action:'add'});}
    }
    renderWords();renderDash();
  }
  function writeNext(){
    writeState.idx = Math.min(writeState.idx+1, writeState.pool.length-1);
    writeState.status='';writeState.revealed=false;
    renderWords();
  }
  function writeReveal(){
    writeState.revealed=true;writeState.status=writeState.status==='ok'?'ok':'';renderWords();
  }
  function writeSkip(){
    writeState.idx = Math.min(writeState.idx+1, writeState.pool.length-1);
    writeState.status='';writeState.revealed=false;renderWords();
  }
  // 闪卡内的双向听写：比对当前闪卡词条的译文
  function flashDictateCheck(dir){
    const v=listData[flashIndex];
    const input=$('word-area')?.querySelector(`[data-fd-input="${dir}"]`);
    const result=$('word-area')?.querySelector(`[data-fd-result="${dir}"]`);
    if(!v||!input||!result)return;
    const ans = dir==='zh2vi' ? v.vi : v.han;
    const r=NEW.compareAnswer(ans, input.value, dir);
    if(r.ok){
      result.className='fd-result ok'; result.textContent=L('✅ 对了','✅ Đúng');
      // 两个方向都对了才标记掌握
      const other=$('word-area')?.querySelector(`[data-fd-result="${dir==='zh2vi'?'vi2zh':'zh2vi'}"]`);
      if(other&&other.classList.contains('ok')&&!master.has(v.w)){master.add(v.w);log({module:'words',level:v.level,han:v.han,action:'add'});renderDash();}
    } else {
      result.className='fd-result bad';
      result.textContent = r.code==='empty' ? L('请先输入','Hãy nhập trước')
        : L(`不对：${ans}`,`Sai: ${ans}`);
    }
  }

  // ============ 翻译（按 HSK 级出题 + 答题，支持单词/整句） ============
  let trDir='zh2vi';           // 出题方向：zh2vi 看中文写越南语 / vi2zh 看越南语写中文
  let trType='word';           // 题型：word 单词 / sentence 整句
  let trState={idx:0,pool:[],status:'',revealed:false};
  const trSentences=window.HSK_TRANSLATE_SENT||{};
  function renderTranslate(){
    renderTrLevels();
    document.querySelectorAll('[data-tr-type]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.trType===trType)));
    const pool=trPool();
    // 用 长度+首尾id+方向+题型 判断是否重建
    const poolKey=pool.length+':'+(pool[0]?.id??pool[0]?.zh??'')+':'+(pool[pool.length-1]?.id??pool[pool.length-1]?.zh??'')+':'+trDir+':'+trType;
    if(trState.poolKey!==poolKey){ trState={idx:0,pool,poolKey,status:'',revealed:false}; }
    if(!trState.pool.length){ $('tr-question').innerHTML=noContent(L('该级别暂无可用翻译题。','Cấp độ này chưa có câu dịch.')); $('tr-feedback').innerHTML=''; return; }
    trState.idx=Math.min(trState.idx,trState.pool.length-1);
    const v=trState.pool[trState.idx];
    const q=trDir==='zh2vi'?(v.han||v.zh):(v.vi);
    const ans=trDir==='zh2vi'?v.vi:(v.han||v.zh);
    const fb = trState.status==='ok' ? `<div class="write-feedback ok">${L('✅ 答对了！','✅ Đúng rồi!')}</div>`
      : trState.status==='bad' ? `<div class="write-feedback bad">${esc(trState.msg)}</div>` : '';
    const reveal = trState.revealed || trState.status==='ok'
      ? `<div class="write-reveal">${L('参考译文：','Bản dịch mẫu: ')} <b lang="${trDir==='zh2vi'?'vi':'zh'}">${esc(ans)}</b>${v.p?` <span class="py">${esc(v.p)}</span>`:''}</div>` : '';
    $('tr-question').innerHTML = `
      <div class="row between"><span class="badge">HSK ${esc(v.level)} · ${trState.idx+1} / ${trState.pool.length}</span>
        <span class="dim secondary">${trDir==='zh2vi'?L('把下面这句话翻译成越南语','Dịch câu sau sang tiếng Việt'):L('把下面这句话翻译成中文','Dịch câu sau sang tiếng Trung')}</span></div>
      <div class="write-prompt" style="text-align:left">${esc(q)}${trDir==='zh2vi'&&v.p?`<small>${esc(v.p)}</small>`:''}</div>`;
    $('tr-feedback').innerHTML = fb + reveal;
    $('tr-stats').textContent = L(`共 ${trState.pool.length} 题 · ${trType==='word'?'单词':'整句'} · 方向：${trDir==='zh2vi'?'中→越':'越→中'}`,`Tổng ${trState.pool.length} câu · ${trType==='word'?'từ':'câu'} · Chiều: ${trDir==='zh2vi'?'Trung→Việt':'Việt→Trung'}`);
    $('tr-input').value='';
    const dirBtn=$('[data-tr-dir-toggle]'); if(dirBtn)dirBtn.setAttribute('aria-pressed','true');
    const nextBtn=$('[data-tr-next]'); if(nextBtn)nextBtn.hidden=trState.status!=='ok';
  }
  function renderTrLevels(){
    const box=$('tr-levels'); if(!box)return;
    box.innerHTML=['all',...levels].map(x=>`<button type="button" data-module="translate" data-level="${esc(x)}" aria-pressed="${String(lv.translate===x)}">${x==='all'?L('全部','Tất cả'):x}</button>`).join('');
  }
  function trPool(){
    const grp = lv.translate==='all' ? null : (['7','8','9'].includes(lv.translate)?'7-9':lv.translate);
    if(trType==='sentence'){
      // 整句翻译题：从 translate-sentences 取，合并所有级别（若选全部）或指定级别
      const keys = grp ? [grp] : Object.keys(trSentences);
      const list=[];
      for(const k of keys) for(const s of (trSentences[k]||[])) list.push({...s, level:k});
      return list;
    }
    return orderedData
      .filter(v=> grp? v.level===grp : true)
      .filter(v=> v.han && typeof v.vi==='string' && v.vi.trim() && v.han.length>=2)
      .map(v=>({...v}));
  }
  function trToggleDir(){ trDir=trDir==='zh2vi'?'vi2zh':'zh2vi'; trState={idx:0,pool:[],poolKey:'',status:'',revealed:false}; renderTranslate(); }
  function trSetType(t){ if(trType===t)return; trType=t; trState={idx:0,pool:[],poolKey:'',status:'',revealed:false}; renderTranslate(); }
  function trCheck(){
    const inp=$('tr-input'); if(!inp)return;
    const v=trState.pool[trState.idx]; if(!v)return;
    const ans=trDir==='zh2vi'?v.vi:(v.han||v.zh);
    const r=NEW.compareAnswer(ans,inp.value,trDir==='zh2vi'?'zh2vi':'vi2zh');
    trState.status=r.ok?'ok':'bad';
    trState.msg = r.code==='empty' ? L('请先输入你的译文。','Hãy nhập bản dịch trước.')
      : r.code==='mismatch' ? L(`还没译对哦～正确答案「${ans}」和你写的从「${r.seg||'这里'}」开始不一样，请修改。`,`Chưa đúng~ Đáp án "${ans}" khác với bạn từ "${r.seg||'đây'}", hãy sửa lại.`)
      : '';
    if(r.ok){ trState.revealed=true;
      const vv=listData.find(x=>x.han===v.han&&String(x.level)===v.level);
      if(vv&&!master.has(vv.w)){master.add(vv.w);log({module:'words',level:vv.level,han:vv.han,action:'add'});}
    }
    renderTranslate();renderDash();
  }
  function trNext(){
    trState.idx=Math.min(trState.idx+1,trState.pool.length-1);
    trState.status='';trState.revealed=false;renderTranslate();
  }
  function trSkip(){ trNext(); }

  // ============ 课文 ============
  let lessonCat='all';
  const LAYOUT_KEY='hsk_lesson_layout';
  let lessonLayout=(()=>{try{return localStorage.getItem(LAYOUT_KEY)==='line'?'line':'para';}catch{return 'para';}})();
  const lessonCats=[['all','全部','Tất cả'],['culture','传统知识','Kiến thức truyền thống'],['story','日常故事','Câu chuyện đời thường'],['history','历史文化','Lịch sử văn hóa'],['festival','节日节气','Lễ hội và tiết khí'],['myth','神话故事','Thần thoại'],['idiom','成语典故','Điển tích thành ngữ'],['prose','散文文学','Tản văn văn học']];
  function renderLessonList(){
    renderLessonCats();
    const box=$('lesson-list'); if(!box)return;
    box.hidden=false;
    const items=lessons.filter(x=>lessonCat==='all'||x.cat===lessonCat);
    if(!items.length){ box.innerHTML=noContent(L('该分类暂无课文。','Chưa có bài khóa nào trong mục này.')); $('lesson-area').innerHTML=''; return; }
    box.innerHTML = items.map(x=>`
      <button type="button" class="lesson-card" data-lesson-open="${esc(x.id)}">
        <span class="lesson-card-img"><img src="assets/lesson-${esc(x.img)}.jpg" alt="${esc(x.title.zh)}" loading="lazy"></span>
        <span class="lesson-card-body">
          <span class="lesson-card-tags"><span class="badge">HSK ${esc(x.level)}</span><span class="badge cat">${esc(lessonCatLabel(x.cat))}</span></span>
          <b class="lesson-card-title">${esc(x.title.zh)}</b>
          <small class="lesson-card-vi" lang="vi">${esc(x.title&&x.title.vi)}</small>
          <span class="lesson-card-intro">${esc(x.intro&&x.intro.zh)}</span>
          <span class="lesson-card-go">${L('开始阅读','Đọc ngay')} →</span>
        </span>
      </button>`).join('');
    $('lesson-area').innerHTML='';
  }
  function renderLessonCats(){
    const box=$('lesson-cats'); if(!box)return;
    box.innerHTML=lessonCats.map(([k,zh,vi])=>`<button type="button" data-lesson-cat="${esc(k)}" aria-pressed="${String(lessonCat===k)}">${esc(L(zh,vi))}</button>`).join('');
  }
  function lessonCatLabel(c){
    const f=lessonCats.find(x=>x[0]===c); return f?L(f[1],f[2]):c;
  }
  function renderLesson(id){
    const x=lessons.find(t=>t.id===id); if(!x)return;
    currentLessonId=id;
    const area=$('lesson-area');
    const listBox=$('lesson-list'); if(listBox)listBox.hidden=true;
    const annotKey='hsk_lesson_annot';
    let showAnnot=true; try{showAnnot=localStorage.getItem(annotKey)!=='0';}catch{}
    area.innerHTML = `<div class="panel stack">
      <div class="row between"><button type="button" data-lesson-back>← ${L('返回课文列表','Về danh sách')}</button>
        <button type="button" data-lesson-annot aria-pressed="${showAnnot}">${showAnnot?L('隐藏注释','Ẩn chú thích'):L('显示注释','Hiện chú thích')}</button></div>
      <div class="lesson-hero"><img src="assets/lesson-${esc(x.img)}.jpg" alt="${esc(x.title.zh)}"></div>
      <div class="row between"><div><span class="badge">HSK ${esc(x.level)}</span> <span class="badge cat">${esc(lessonCatLabel(x.cat))}</span> <span class="dim secondary">${esc(x.title&&x.title.vi)}</span></div></div>
      <div class="row lesson-tools">
        <button type="button" class="primary" data-lesson-read>${L('🔊 朗读全文','🔊 Đọc cả bài')}</button>
        <span class="mode" role="group" aria-label="${esc(L('排版','Bố cục'))}">
          <button type="button" data-lesson-layout="para" aria-pressed="${lessonLayout==='para'}">${L('成段','Theo đoạn')}</button>
          <button type="button" data-lesson-layout="line" aria-pressed="${lessonLayout==='line'}">${L('逐句对照','Từng câu')}</button>
        </span>
        <span class="mode" role="group" aria-label="${esc(L('语速','Tốc độ'))}">
          ${[[0.7,'慢','Chậm'],[0.88,'正常','Vừa'],[1.05,'快','Nhanh']].map(([r,z,v])=>`<button type="button" data-read-rate="${r}" aria-pressed="${Math.abs(readRate-r)<0.02}">${L(z,v)}</button>`).join('')}
        </span>
      </div>
      <h2 style="font-size:1.5rem">${esc(x.title.zh)}</h2>
      <p class="dim secondary">${esc(x.intro&&x.intro.zh)} <span lang="vi">${esc(x.intro&&x.intro.vi)}</span></p>
      <div class="lesson-annotate" data-hidden="${showAnnot?'0':'1'}">
        ${renderLessonBody(x,showAnnot,lessonLayout)}
      </div>
    </div>`;
  }
  // 课文正文：段落模式（散文/长文，成段显示）或逐行模式（短句，一句一行）
  function renderLessonBody(x,showAnnot,layout){
    const isLine=layout==='line';
    const mk=(zh,py,vi,i,label)=>{
      const cls=isLine?'lesson-line':'lesson-para';
      const follow=`<button type="button" class="lesson-follow" data-lesson-follow="${esc(zh)}" title="${esc(L('跟读比对','Đọc theo & so sánh'))}">🎤${isLine?'':' '+L('跟读比对','Đọc theo & so sánh')}</button><span class="lesson-follow-result" hidden></span>`;
      return `<div class="${cls}" data-read-idx="${i}">
        <div class="zh">${esc(zh)} <button type="button" class="listen" data-say="${esc(zh)}" title="${esc(label)}">▶</button>${isLine?follow:''}</div>
        ${py?`<div class="py">${esc(py)}</div>`:''}
        ${vi?`<div class="vi" lang="vi">${esc(vi)}</div>`:''}
        ${isLine?'':`<div class="lesson-rec">${follow}</div>`}
      </div>`;
    };
    if(x.paragraphs&&x.paragraphs.length){
      return x.paragraphs.map((pg,i)=>mk(pg.zh,pg.p,pg.vi,i,L('朗读本段','Đọc đoạn này'))).join('');
    }
    const lines=x.lines||[];
    if(isLine) return lines.map((l,i)=>mk(l.zh,l.p,l.vi,i,L('朗读本句','Đọc câu này'))).join('');
    // 成段：每 4 句合成一段
    const SZ=4, paras=[];
    for(let i=0;i<lines.length;i+=SZ){
      const grp=lines.slice(i,i+SZ);
      paras.push(mk(grp.map(l=>l.zh).join(''),grp.map(l=>l.p).join(' '),grp.map(l=>l.vi).join(' '),paras.length,L('朗读本段','Đọc đoạn này')));
    }
    return paras.join('');
  }
  // 与正文块一一对应的朗读文本
  function lessonReadTexts(x){
    if(x.paragraphs&&x.paragraphs.length) return x.paragraphs.map(p=>p.zh);
    const lines=x.lines||[];
    if(lessonLayout==='line') return lines.map(l=>l.zh);
    const out=[],SZ=4;
    for(let i=0;i<lines.length;i+=SZ) out.push(lines.slice(i,i+SZ).map(l=>l.zh).join(''));
    return out;
  }

  // ============ HSKK ============
  function renderHskk(){
    renderHskkLevels();
    const secs = hskkData.sections.filter(s=>s.level===lv.hskk);
    const area=$('hskk-area'); if(!area)return;
    if(!secs.length){ area.innerHTML=noContent(L('该级别暂无训练内容。','Cấp độ này chưa có nội dung luyện tập.')); return; }
    area.innerHTML = secs.map(sec=>`
      <div class="panel stack" style="margin-bottom:14px">
        <div class="row between"><h2>${esc(sec.title.zh)} <small class="dim">${esc(sec.title.vi)}</small></h2><span class="badge">${esc(hskkData.levels[sec.level]?.zh||'')}</span></div>
        <p class="dim secondary">${esc(sec.desc.zh)} <span lang="vi">${esc(sec.desc.vi)}</span></p>
        ${sec.items.map((it,i)=>renderHskkItem(it,i)).join('')}
      </div>`).join('');
  }
  function renderHskkLevels(){
    const box=$('hskk-levels'); if(!box)return;
    box.innerHTML = Object.entries(hskkData.levels).map(([k,v])=>`<button type="button" data-module="hskk" data-level="${esc(k)}" aria-pressed="${lv.hskk===k}">${esc(v.zh)}</button>`).join('');
  }
  function renderHskkItem(it,i){
    const kindLabel={repeat:L('听后重复','Nghe rồi nhắc lại'),answer:L('回答问题','Trả lời câu hỏi'),read:L('朗读短文','Đọc đoạn văn'),describe:L('看图说话','Nhìn tranh nói'),video:L('视频理解','Hiểu video')};
    let media='';
    if(it.kind==='video'&&it.video){ media=`<video class="hskk-video" controls preload="metadata"><source src="${esc(it.video)}" type="video/mp4">${L('你的浏览器不支持视频播放。','Trình duyệt không hỗ trợ phát video.')}</video>`; }
    if(it.kind==='describe'&&it.img){ media=`<img class="hskk-img" src="${esc(it.img)}" alt="${esc(it.zh)}">`; }
    const q = it.q ? `<div class="question">${esc(it.q.zh)} <span lang="vi" class="dim secondary">${esc(it.q.vi)}</span></div>` : '';
    const ref = it.ref ? `<div class="hskk-ref">${L('参考答案：','Đáp án tham khảo: ')}<b>${esc(it.ref.zh)}</b> <span lang="vi" class="dim">${esc(it.ref.vi)}</span></div>` : '';
    const prompt = it.prompt ? `<p class="hskk-tip">${esc(it.prompt.zh)} <span lang="vi">${esc(it.prompt.vi)}</span></p>` : '';
    const tip = it.tip ? `<p class="hskk-tip">${esc(it.tip.zh)} <span lang="vi">${esc(it.tip.vi)}</span></p>` : '';
    const target = it.zh;
    return `<div class="hskk-card" data-hskk-target="${esc(target)}">
      <span class="badge">${i+1} · ${esc(kindLabel[it.kind]||'')}</span>
      <div class="hskk-item-zh">${esc(it.zh)}${it.p?`<span class="py">${esc(it.p)}</span>`:''}</div>
      ${it.vi?`<div class="dim" lang="vi">${esc(it.vi)}</div>`:''}
      ${media}
      ${q}
      <div class="row" style="margin-top:10px">
        <button type="button" data-say="${esc(it.zh)}">${L('听一遍','Nghe')}</button>
        <button type="button" class="hskk-rec" data-hskk-rec="${i}">${L('点我读一遍','Đọc một lần')}</button>
        <button type="button" data-hskk-show-ref="${i}">${L('看参考答案','Xem đáp án')}</button>
      </div>
      <div class="hskk-score" data-hskk-score="${i}" hidden></div>
      <div class="hskk-ref" data-hskk-ref-box="${i}" hidden>${ref||L('本题无参考答案，请自行评价。','Câu này không có đáp án mẫu, hãy tự đánh giá.')}</div>
      ${prompt}${tip}
    </div>`;
  }

  // HSKK 语音识别评分：点击「读一遍」→ 自动识别 → 和原句比对打分
  let hskkListening=false, hskkRecognition=null, hskkActiveCard=null;
  async function toggleHskkRec(btn){
    if(hskkListening){ stopHskkRec(); return; }
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    const card=btn.closest('.hskk-card');
    if(!SR){
      const scoreBox=card?.querySelector('[data-hskk-score]');
      if(scoreBox){scoreBox.hidden=false;scoreBox.innerHTML=`<p class="bad">${L('当前浏览器不支持语音识别，请用 Chrome / Edge 打开。','Trình duyệt chưa hỗ trợ nhận dạng giọng nói, hãy dùng Chrome / Edge.')}</p>`;}
      return;
    }
    if(window.isSecureContext===false){
      const scoreBox=card?.querySelector('[data-hskk-score]');
      if(scoreBox){scoreBox.hidden=false;scoreBox.innerHTML=`<p class="bad">${L('语音识别需要 https 或 localhost 环境，请通过本地服务器打开本页。','Nhận dạng cần môi trường https hoặc localhost, hãy mở qua máy chủ cục bộ.')}</p>`;}
      return;
    }
    try{
      await primeMic();
      hskkListening=true; hskkActiveCard=card;
      hskkFinalText=''; hskkHeardText='';
      const target=card?.dataset.hskkTarget||'';
      btn.classList.add('recording'); btn.textContent=L('正在听…','Đang nghe…');
      const scoreBox=card?.querySelector('[data-hskk-score]');
      if(scoreBox){scoreBox.hidden=false;scoreBox.innerHTML=`<p class="dim secondary">${L('请对着麦克风朗读上面的内容…','Hãy đọc nội dung phía trên vào micro…')}</p>`;}
      hskkRecognition=new SR();
      hskkRecognition.lang='zh-CN';
      hskkRecognition.interimResults=true;
      hskkRecognition.continuous=false;
      let finalText='', interimText='';
      hskkRecognition.onresult=e=>{
        for(let i=0;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)finalText+=r[0].transcript;else interimText+=r[0].transcript;}
        hskkFinalText=finalText; hskkHeardText=finalText+interimText;
        const heard=hskkHeardText;
        if(scoreBox){ scoreBox.hidden=false; scoreBox.innerHTML=`<p class="dim secondary">${L('听到','Nghe được')}：${esc(heard)||'…'}</p>`; }
        if(finalText){ clearTimeout(hskkTimer); hskkTimer=setTimeout(()=>finishHskkRec(btn),700); }
      };
      hskkRecognition.onerror=e=>{
        if(scoreBox){scoreBox.hidden=false;scoreBox.innerHTML=`<p class="bad">${e.error==='no-speech'?L('没听到声音，请再试一次','Không nghe thấy, thử lại'):L('识别失败：','Lỗi nhận dạng: ')+esc(e.error)}</p>`;}
        resetHskkRec(btn);
      };
      hskkRecognition.onend=()=>{ if(hskkListening){ finishHskkRec(btn); } };
      hskkRecognition.start();
    }catch{
      const scoreBox=card?.querySelector('[data-hskk-score]');
      if(scoreBox){scoreBox.hidden=false;scoreBox.innerHTML=`<p class="bad">${L('无法启动语音识别','Không khởi động được nhận dạng')}</p>`;}
      resetHskkRec(btn);
    }
  }
  let hskkTimer=null, hskkFinalText='', hskkHeardText='';
  function finishHskkRec(btn){
    const card=hskkActiveCard||btn.closest('.hskk-card');
    const scoreBox=card?.querySelector('[data-hskk-score]');
    const target=card?.dataset.hskkTarget||'';
    const heard=hskkFinalText||hskkHeardText||'';
    if(scoreBox){
      const pct=speakSimilarity(target, heard);
      const verdict=pct>=85?L('发音很好！','Phát âm rất tốt!'):pct>=60?L('不错，继续加油。','Khá tốt, cố lên.'):L('再练练，先听一遍原句。','Luyện thêm, nghe lại câu mẫu nhé.');
      scoreBox.hidden=false;
      scoreBox.innerHTML=`<div class="row between"><span class="speak-score ${pct>=80?'good':pct>=50?'':'bad'}">${pct}%</span><span class="dim secondary">${verdict}</span></div><p class="dim secondary">${L('听到','Nghe được')}：${esc(heard)||L('（未识别到）','(chưa nhận được)')}</p>`;
    }
    resetHskkRec(btn);
  }
  function stopHskkRec(){ if(hskkRecognition){try{hskkRecognition.onend=null;hskkRecognition.stop();}catch{}hskkRecognition=null;} resetHskkRec(hskkActiveCard?.querySelector('[data-hskk-rec]')); }
  function resetHskkRec(btn){
    hskkListening=false;
    if(btn){btn.classList.remove('recording');btn.textContent=L('点我读一遍','Đọc một lần');}
  }

  // 课文跟读比对：点击「跟读比对」→ 识别朗读 → 和原段文字比对打分
  let lessonRecListening=false, lessonRecognition=null, lessonRecBtn=null, lessonRecTimer=null, lessonRecFinal='';
  async function toggleLessonFollow(btn){
    if(lessonRecListening){ stopLessonFollow(); return; }
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    const resultBox=btn?.parentElement?.querySelector('.lesson-follow-result');
    if(!SR){
      if(resultBox){resultBox.hidden=false;resultBox.innerHTML=`<span class="bad">${L('当前浏览器不支持语音识别，请用 Chrome / Edge 打开。','Trình duyệt chưa hỗ trợ nhận dạng giọng nói, hãy dùng Chrome / Edge.')}</span>`;}
      return;
    }
    if(window.isSecureContext===false){
      if(resultBox){resultBox.hidden=false;resultBox.innerHTML=`<span class="bad">${L('语音识别需要 https 或 localhost 环境，请通过本地服务器打开本页。','Nhận dạng cần môi trường https hoặc localhost, hãy mở qua máy chủ cục bộ.')}</span>`;}
      return;
    }
    try{
      await primeMic();
      lessonRecListening=true; lessonRecBtn=btn; lessonRecFinal='';
      const target=btn?.dataset.lessonFollow||'';
      btn.classList.add('recording'); btn.textContent=L('正在听…','Đang nghe…');
      if(resultBox){resultBox.hidden=false;resultBox.innerHTML=`<span class="dim secondary">${L('请对着麦克风朗读上面的内容…','Hãy đọc nội dung phía trên vào micro…')}</span>`;}
      lessonRecognition=new SR();
      lessonRecognition.lang='zh-CN';
      lessonRecognition.interimResults=true;
      lessonRecognition.continuous=false;
      lessonRecognition.onresult=e=>{
        let final='',interim='';
        for(let i=0;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)final+=r[0].transcript;else interim+=r[0].transcript;}
        lessonRecFinal=final;
        const heard=final+interim;
        if(resultBox){resultBox.hidden=false;resultBox.innerHTML=`<span class="dim secondary">${L('听到','Nghe được')}：${esc(heard)||'…'}</span>`;}
        if(final){clearTimeout(lessonRecTimer);lessonRecTimer=setTimeout(()=>finishLessonFollow(btn),700);}
      };
      lessonRecognition.onerror=e=>{
        if(resultBox){resultBox.hidden=false;resultBox.innerHTML=`<span class="bad">${e.error==='no-speech'?L('没听到声音，请再试一次','Không nghe thấy, thử lại'):L('识别失败：','Lỗi nhận dạng: ')+esc(e.error)}</span>`;}
        resetLessonFollow(btn);
      };
      lessonRecognition.onend=()=>{ if(lessonRecListening){ finishLessonFollow(btn); } };
      lessonRecognition.start();
    }catch{
      const resultBox=btn?.parentElement?.querySelector('.lesson-follow-result');
      if(resultBox){resultBox.hidden=false;resultBox.innerHTML=`<span class="bad">${L('无法启动语音识别','Không khởi động được nhận dạng')}</span>`;}
      resetLessonFollow(btn);
    }
  }
  function finishLessonFollow(btn){
    const resultBox=btn?.parentElement?.querySelector('.lesson-follow-result');
    const target=btn?.dataset.lessonFollow||'';
    const heard=lessonRecFinal||'';
    if(resultBox){
      const pct=speakSimilarity(target, heard);
      const verdict=pct>=85?L('发音很好！','Phát âm rất tốt!'):pct>=60?L('不错，继续加油。','Khá tốt, cố lên.'):L('再练练，先听一遍原句。','Luyện thêm, nghe lại câu mẫu nhé.');
      resultBox.hidden=false;
      resultBox.innerHTML=`<span class="speak-score ${pct>=80?'good':pct>=50?'':'bad'}">${pct}%</span> <span class="dim secondary">${verdict}</span> <span class="dim secondary">${L('听到','Nghe được')}：${esc(heard)||L('（未识别到）','(chưa nhận được)')}</span>`;
    }
    resetLessonFollow(btn);
  }
  function stopLessonFollow(){ if(lessonRecognition){try{lessonRecognition.onend=null;lessonRecognition.stop();}catch{}lessonRecognition=null;} resetLessonFollow(lessonRecBtn); }
  function resetLessonFollow(btn){
    lessonRecListening=false;
    if(btn){btn.classList.remove('recording');btn.textContent='🎤 '+L('跟读比对','Đọc theo & so sánh');}
  }

  function setupWriter(canvas){
    if(!canvas||typeof canvas.getContext!=='function')return;
    const ctx=canvas.getContext('2d');if(!ctx)return;
    canvas.width=600;canvas.height=600;
    let color='#1f3a2e';
    try{if(typeof getComputedStyle==='function')color=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()||color;}catch{}
    ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=12;ctx.strokeStyle=color;ctx.fillStyle=color;
    let drawing=false,last=null;
    const point=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*600/(r.width||1),y:(e.clientY-r.top)*600/(r.height||1)};};
    canvas.addEventListener('pointerdown',e=>{if(e.button!==undefined&&e.button!==0)return;e.preventDefault();drawing=true;last=point(e);if(canvas.setPointerCapture)canvas.setPointerCapture(e.pointerId);ctx.beginPath();ctx.arc(last.x,last.y,6,0,Math.PI*2);ctx.fill();});
    canvas.addEventListener('pointermove',e=>{if(!drawing)return;e.preventDefault();const p=point(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p;});
    ['pointerup','pointercancel','pointerleave'].forEach(ev=>canvas.addEventListener(ev,()=>{drawing=false;}));
  }
  function setupFlashWriter(){
    const area=$('word-area');if(!area)return;
    setupWriter(area.querySelector('[data-write-canvas]'));
  }
  let hanziDataPromise=null;
  function ensureHanziData(){
    if(window.HSK_HANZI_DATA)return Promise.resolve(window.HSK_HANZI_DATA);
    if(hanziDataPromise)return hanziDataPromise;
    hanziDataPromise=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='hanzi-data.js';
      script.onload=()=>resolve(window.HSK_HANZI_DATA||{});
      script.onerror=()=>reject(new Error('hanzi data load failed'));
      document.head.appendChild(script);
    });
    return hanziDataPromise;
  }
  function cssVar(name,fallback){
    try{return getComputedStyle(document.documentElement).getPropertyValue(name).trim()||fallback;}catch{return fallback;}
  }
  function startStrokeAnimation(){
    const stage=$('word-area')?.querySelector('[data-stroke-stage]');if(!stage)return;
    const chars=Array.from(stage.dataset.word||'');if(!chars.length)return;
    stage.innerHTML=chars.map(c=>`<div class="stroke-char"><span class="stroke-fallback">${esc(c)}</span></div>`).join('');
    const HW=window.HanziWriter||(typeof HanziWriter!=='undefined'?HanziWriter:null);
    if(!HW)return;
    ensureHanziData().then(data=>{
      if(!data)return;
      stage.innerHTML=chars.map(()=>`<div class="stroke-char"></div>`).join('');
      const targets=[...stage.querySelectorAll('.stroke-char')];
      const size=Math.max(78,Math.min(150,Math.floor(((stage.clientWidth||360)-12)/chars.length)-6));
      const writers=targets.map((el,i)=>{
        const char=chars[i];
        if(!data[char]){el.innerHTML=`<span class="stroke-fallback">${esc(char)}</span>`;return null;}
        try{
          return HW.create(el,char,{width:size,height:size,padding:4,showOutline:true,strokeColor:cssVar('--ink','#1f3a2e'),radicalColor:cssVar('--green','#2f7d5c'),delayBetweenStrokes:90,strokeAnimationSpeed:1,charDataLoader:(ch,cb)=>cb(data[ch])});
        }catch(e){el.innerHTML=`<span class="stroke-fallback">${esc(char)}</span>`;return null;}
      });
      const animate=i=>{
        if(i>=writers.length)return;
        const writer=writers[i];
        if(!writer){animate(i+1);return;}
        writer.animateCharacter({strokeAnimationSpeed:strokeSpeed,delayBetweenStrokes:Math.max(8,Math.round(90/strokeSpeed)),onComplete:()=>animate(i+1)});
      };
      animate(0);
    }).catch(()=>{});
  }
  function setFlashStage(next){
    const area=$('word-area'),card=area?.querySelector('.flip-card');if(!card)return;
    flashStage=next?1:0;
    const flipped=flashStage===1;
    card.classList.toggle('flipped',flipped);
    area.querySelectorAll('[data-flip]').forEach(btn=>{
      btn.textContent=flipped?L('翻回词义','Về nghĩa'):L('翻到手写','Sang viết');
      btn.setAttribute('aria-expanded',String(flipped));
    });
    if(flipped){setupFlashWriter();startStrokeAnimation();}
  }
  function advanceFlash(){setFlashStage(flashStage?0:1);}

  // ===== 口语跟读 · Luyện nói =====
  let speakRecognition=null, speakRecording=false, speakPauseTimer=null, speakFinalText='', speakHeardText='';
  function speakPool(level){
    const graded=(window.HSK_SPEAK&&window.HSK_SPEAK[level]||[]).map(x=>({word:x.word||Array.from(x.zh).slice(0,2).join(''),zh:x.zh,p:x.p||'',vi:x.vi||'',level}));
    return graded.concat(poolFor(level).map(v=>{
      const custom=customWord(v);
      const zh=(custom?.zh||(Array.isArray(v.ex)?v.ex.find(x=>typeof x==='string'&&x.trim()):'')||'').trim();
      if(!zh)return null;
      const len=Array.from(zh).length;
      if(len<3||len>42)return null;
      return {word:v.han,zh,p:custom?.p||examplePinyin[zh]||'',vi:custom?.vi||'',level:v.level};
    }).filter(Boolean));
  }
  function nextSpeakItem(){
    const pool=speakPool(lv.speak);
    if(!pool.length){speakItem=null;renderSpeak();return;}
    let next=pool[Math.floor(Math.random()*pool.length)];
    if(pool.length>1)while(next.zh===speakItem?.zh)next=pool[Math.floor(Math.random()*pool.length)];
    speakItem=next;speakRevealed=false;renderSpeak();
    if(speakMode==='listen')setTimeout(()=>speak(speakItem.zh),150);
  }
  function renderSpeak(){
    if(speakRecording)stopSpeakListening();
    renderLevels('speak');
    document.querySelectorAll('[data-speak-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.speakMode===speakMode)));
    const area=$('speak-area');if(!area)return;
    const pool=speakPool(lv.speak);
    if(!pool.length){area.innerHTML=noContent(L('本级暂无口语句子。','Cấp này chưa có câu luyện nói.'));return;}
    if(!speakItem||!pool.some(x=>x.zh===speakItem.zh))speakItem=pool[Math.floor(Math.random()*pool.length)];
    const item=speakItem, hidden=speakMode==='listen'&&!speakRevealed;
    area.innerHTML=`<article class="panel stack speak-card"><div class="row between"><span class="badge">${levelText(lv.speak)} · ${L('跟读练习','Luyện đọc theo')}</span><span class="dim secondary">${speakMode==='read'?L('先听，再跟读','Nghe rồi đọc theo'):L('先只听，再跟读','Chỉ nghe rồi đọc theo')}</span></div><div class="speak-text ${hidden?'blurred':''}" data-speak-text><p class="speak-sentence">${esc(item.zh)}</p>${item.p?`<p class="py">${esc(item.p)}</p>`:''}${item.vi?`<p class="dim" lang="vi">${esc(item.vi)}</p>`:''}</div><div class="row"><button type="button" data-speak-play>${L('朗读','Đọc')}</button>${hidden?`<button type="button" data-speak-reveal>${L('显示文本','Hiện văn bản')}</button>`:''}<button type="button" data-speak-next>${L('出题 / 换一题','Ra đề / Câu khác')}</button></div></article><div class="mic-bar" data-mic="unknown"><span class="mic-dot" aria-hidden="true"></span><span data-mic-state></span><button type="button" data-speak-mic></button></div><div class="speak-grid"><div class="panel stack"><div class="row between"><h3>${L('跟读比对','So sánh đọc theo')}</h3><span id="speak-status" class="dim secondary"></span></div><div class="row"><button type="button" class="primary speak-record" id="speak-record" data-speak-record>${L('开始跟读','Bắt đầu đọc')}</button><button type="button" id="speak-stop" data-speak-stop disabled>${L('停止','Dừng')}</button></div><div id="speak-result" class="stack"></div><p class="dim secondary">${L('念出句子，边说边和原句比对，不用录音回放。','Đọc câu, so sánh trực tiếp với câu mẫu, không cần ghi âm.')}</p></div><div class="panel stack"><h3>${L('听写 / 默写','Nghe viết / viết lại')}</h3><label for="speak-input">${L('输入你听到或读出的句子','Nhập câu bạn nghe hoặc đọc')}</label><textarea id="speak-input" rows="3"></textarea><div class="row"><button type="button" data-speak-check>${L('检查','Kiểm tra')}</button><span id="speak-input-result" class="dim"></span></div></div><div class="panel stack write-panel"><div class="row between"><h3>${L('手写关键词','Viết tay từ khóa')}</h3><div class="write-tools"><button type="button" data-write-clear>${L('清空','Xóa')}</button><button type="button" data-write-ghost-toggle aria-pressed="true">${L('显示范字','Hiện chữ mẫu')}</button></div></div><div class="write-grid"><span class="write-ghost" data-write-ghost data-len="${Math.min(4,Array.from(item.word).length)}">${esc(item.word)}</span><canvas data-speak-write-canvas aria-label="${esc(L('手写练习区','Vùng viết tay'))}"></canvas></div></div></div>`;
    setupWriter(area.querySelector('[data-speak-write-canvas]'));
    updateMicUI();
  }
  function speakNorm(value){return String(value||'').replace(/[\s，。！？、；：,.!?;:（）()“”‘’"']/gu,'').toLowerCase();}
  function speakSimilarity(target,heard){
    const a=Array.from(speakNorm(target)),b=Array.from(speakNorm(heard));
    if(!a.length)return 0;
    const dp=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));
    for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);
    return Math.round(dp[a.length][b.length]/a.length*100);
  }
  function setSpeakStatus(text){const el=$('speak-status');if(el)el.textContent=text;}
  function updateSpeakButtons(){
    const rec=$('speak-record'),stop=$('speak-stop');
    if(rec){rec.disabled=speakRecording;rec.classList.toggle('recording',speakRecording);rec.textContent=speakRecording?L('跟读中…','Đang đọc…'):L('开始跟读','Bắt đầu đọc');}
    if(stop)stop.disabled=!speakRecording;
  }
  function speakChars(text){return Array.from(String(text||'')).filter(ch=>!/[\s，。！？、；：,.!?;:（）()“”‘’"']/u.test(ch)).map(ch=>ch.toLowerCase());}
  function matchSpeakChars(target,heard){
    const orig=Array.from(String(target||'')).filter(ch=>!/[\s，。！？、；：,.!?;:（）()“”‘’"']/u.test(ch));
    const a=orig.map(ch=>ch.toLowerCase()),b=speakChars(heard);
    const dp=Array.from({length:a.length+1},()=>new Array(b.length+1).fill(0));
    for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);
    const hit=new Set();let i=a.length,j=b.length;
    while(i>0&&j>0){
      if(a[i-1]===b[j-1]){hit.add(i-1);i--;j--;}
      else if(dp[i-1][j]>=dp[i][j-1])i--;
      else j--;
    }
    return {chars:orig,hit,total:a.length};
  }
  function renderSpeakCompare(heard,final){
    const box=$('speak-result');if(!box)return;
    const target=speakItem?.zh||'';
    const {chars,hit,total}=matchSpeakChars(target,heard);
    const pct=total?Math.round(hit.size/total*100):0;
    const verdict=pct>=85?L('发音贴合，可以下一题了。','Rất khớp, có thể sang câu khác.'):pct>=50?L('接近了，把没对上的字再读清楚些。','Gần đúng, đọc rõ những chữ chưa khớp.'):L('先听一遍原句，再跟着慢慢读。','Nghe lại câu mẫu rồi đọc chậm theo.');
    const chips=chars.map((ch,idx)=>`<span class="speak-chip ${hit.has(idx)?'ok':final?'miss':''}">${esc(ch)}</span>`).join('');
    box.innerHTML=`<div class="speak-chips">${chips}</div>`+
      `<p class="speak-heard">${L('听到','Nghe được')}：${heard?esc(heard):`<span class="dim">${L('还没听到声音','Chưa nghe thấy')}</span>`}</p>`+
      `<div class="row between">`+
        (final?`<span class="speak-score ${pct>=80?'good':pct>=50?'':'bad'}">${pct}%</span><span class="dim secondary">${verdict}</span>`
              :`<span class="dim secondary">${L(`已对上 ${hit.size}/${total} 字`,`Khớp ${hit.size}/${total} chữ`)}</span><span class="dim secondary">${L('说完会自动停止','Nói xong sẽ tự dừng')}</span>`)+
      `</div>`;
  }
  let micState='unknown', micPrime=null, speakStarting=false;
  const micLabel=()=>micState==='granted'?L('麦克风已授权，本页不再重复询问。','Đã cấp quyền micro, trang này sẽ không hỏi lại.'):micState==='denied'?L('麦克风被拒绝：点地址栏的麦克风图标改为“允许”，再点右侧按钮重试。','Micro bị từ chối: đổi sang "Cho phép" trên thanh địa chỉ rồi thử lại.'):L('首次跟读会请求一次麦克风权限，允许后本页不再反复询问。','Lần đầu sẽ xin quyền micro một lần, sau đó không hỏi lại.');
  function updateMicUI(){
    document.querySelectorAll('.mic-bar').forEach(el=>el.dataset.mic=micState);
    document.querySelectorAll('[data-mic-state]').forEach(el=>el.textContent=micLabel());
    document.querySelectorAll('[data-speak-mic]').forEach(b=>{
      b.textContent=micState==='granted'?L('已授权','Đã cấp quyền'):L('授权麦克风','Cấp quyền micro');
      b.disabled=micState==='granted';
    });
  }
  async function primeMic(){
    if(micState==='granted')return true;
    if(micPrime)return micPrime;
    micPrime=(async()=>{
      try{
        if(navigator.permissions&&navigator.permissions.query){
          try{const st=await navigator.permissions.query({name:'microphone'});if(st.state==='granted'){micState='granted';return true;}if(st.state==='denied'){micState='denied';return false;}}catch{}
        }
        if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return false;
        const stream=await navigator.mediaDevices.getUserMedia({audio:true});
        stream.getTracks().forEach(t=>t.stop());
        micState='granted';return true;
      }catch{micState='denied';return false;}
    })();
    const ok=await micPrime;micPrime=null;updateMicUI();return ok;
  }
  async function syncMicState(){
    try{const st=await navigator.permissions.query({name:'microphone'});if(st.state==='granted')micState='granted';else if(st.state==='denied')micState='denied';updateMicUI();}catch{}
  }
  async function startSpeakListening(){
    if(speakRecording||speakStarting)return;
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    const box=$('speak-result');
    if(!SR){
      if(box)box.innerHTML=`<p class="dim">${L('当前浏览器不支持语音识别，请用 Chrome / Edge 打开；也可以先用下面的听写框自测。','Trình duyệt chưa hỗ trợ nhận dạng giọng nói, hãy dùng Chrome / Edge; có thể dùng ô nghe viết bên dưới.')}</p>`;
      return;
    }
    // Web Speech API 只在安全上下文（https 或 localhost）可用，且需联网
    const secure = window.isSecureContext!==false;
    if(!secure){
      if(box)box.innerHTML=`<p class="bad">${L('语音识别需要 https 或 localhost 环境。请通过本地服务器（如 python -m http.server）打开本页，或用浏览器预览面板的 http 地址访问。','Nhận dạng giọng nói cần môi trường https hoặc localhost. Hãy mở trang qua máy chủ cục bộ (python -m http.server) hoặc địa chỉ http của bảng xem trước.')}</p>`;
      return;
    }
    try{
      speakStarting=true;
      setSpeakStatus(L('正在准备麦克风…','Đang chuẩn bị micro…'));
      await primeMic();
      speakStarting=false;
      if(speakRecording)return;
      speakFinalText='';speakHeardText='';
      speakRecognition=new SR();
      speakRecognition.lang='zh-CN';
      speakRecognition.interimResults=true;
      speakRecognition.continuous=false;      // 单次识别更稳，说完自动结束
      speakRecognition.maxAlternatives=1;
      speakRecognition.onresult=e=>{
        if(!speakRecording)return;
        let interim='', final='';
        for(let i=0;i<e.results.length;i++){
          const r=e.results[i];
          if(r.isFinal)final+=r[0].transcript;
          else interim+=r[0].transcript;
        }
        speakFinalText=final; speakHeardText=final+interim;
        renderSpeakCompare(speakHeardText,false);
        // 有最终结果就停止
        if(final){ clearTimeout(speakPauseTimer); speakPauseTimer=setTimeout(()=>stopSpeakListening(),700); }
      };
      speakRecognition.onerror=e=>{
        const fatal=e.error==='not-allowed'||e.error==='service-not-allowed'||e.error==='no-speech'||e.error==='network'||e.error==='language-not-supported';
        if(!fatal)return;
        if(e.error==='no-speech'){ setSpeakStatus(L('没听到声音，请再试一次','Không nghe thấy, thử lại')); }
        else if(e.error==='network'){ setSpeakStatus(L('语音识别需要联网，请检查网络','Nhận dạng cần mạng, hãy kiểm tra kết nối')); }
        else if(e.error==='language-not-supported'){ setSpeakStatus(L('浏览器不支持中文识别','Trình duyệt không hỗ trợ nhận dạng tiếng Trung')); }
        else { setSpeakStatus(L('麦克风未授权','Chưa cấp quyền micro')); micState='denied';updateMicUI(); }
        if(e.error!=='no-speech'){micState=e.error==='not-allowed'?'denied':micState;updateMicUI();}
        if(speakRecognition){try{speakRecognition.onend=null;speakRecognition.stop();}catch{}speakRecognition=null;}
        speakRecording=false;updateSpeakButtons();
      };
      speakRecognition.onend=()=>{ if(speakRecording){ speakRecording=false;updateSpeakButtons();setSpeakStatus('');renderSpeakCompare(speakFinalText||speakHeardText,true); } };
      speakRecording=true;updateSpeakButtons();
      speakRecognition.start();
      setSpeakStatus(L('正在听…','Đang nghe…'));
      if(box)box.innerHTML=`<p class="dim secondary">${L('对着麦克风朗读上面的句子，说完会自动停止并评分。','Đọc câu phía trên vào micro, nói xong sẽ tự dừng và chấm điểm.')}</p>`;
    }catch{setSpeakStatus(L('无法启动语音识别','Không khởi động được nhận dạng'));}
  }
  function stopSpeakListening(){
    clearTimeout(speakPauseTimer);
    if(speakRecognition){try{speakRecognition.onend=null;speakRecognition.stop();}catch{}speakRecognition=null;}
    if(!speakRecording)return;
    speakRecording=false;updateSpeakButtons();setSpeakStatus('');
    renderSpeakCompare(speakFinalText||speakHeardText,true);
  }
  function checkSpeakInput(){
    const out=$('speak-input-result'),val=$('speak-input')?.value||'',score=speakSimilarity(speakItem?.zh||'',val);
    if(!out)return;
    out.className=score>=80?'good':score>=50?'':'bad';
    out.textContent=`${score}%`;
  }
  function renderGrammar(){
    renderLevels('grammar');
    const selected=book.grammar.filter(g=>g.level===lv.grammar);
    $('grammar-area').innerHTML=`<div class="panel row between"><b>${levelText(lv.grammar)} · ${L(`${selected.length} 课`,`${selected.length} bài`)}</b><span class="dim" id="grammar-progress">${L(`已完成 ${selected.filter(g=>doneLessons.has(g.id)).length}/${selected.length}`,`Đã học ${selected.filter(g=>doneLessons.has(g.id)).length}/${selected.length}`)}</span></div>`+selected.map((g,i)=>`<details class="panel study-details" ${i===0?'open':''}><summary>${esc(g.title)} ${doneLessons.has(g.id)?`<span class="badge">${L('已学完','Đã học')}</span>`:''}</summary><article class="stack"><div class="grammar-pattern">${esc(g.pattern)}</div><p>${lang==='vi'?`<span lang="vi">${esc(g.vi)}</span>`:esc(g.zh)}</p><div><h3>${L('例句','Ví dụ')}</h3>${(g.examples||[[g.ex,g.p,g.translation]]).map(x=>sentence(...x)).join('')}</div><div class="lesson-q stack" data-lesson-box="${g.id}"><h3>${L('小测','Kiểm tra nhanh')}</h3><p>${esc(g.prompt)}</p><div class="row">${shuffle(g.options).map(o=>`<button type="button" data-lesson="${g.id}" data-answer="${esc(o)}">${esc(o)}</button>`).join('')}</div><p role="status"></p></div></article></details>`).join('');
  }
  const modes={listen:['听力理解','Nghe hiểu'],read:['阅读理解','Đọc hiểu'],vocab:['词义辨析','Chọn nghĩa'],grammar:['语法填空','Điền ngữ pháp'],order:['组句排序','Sắp xếp câu'],cloze:['语境选词','Chọn từ theo ngữ cảnh'],write:['写作','Viết'],translate:['越译中','Dịch Việt–Trung'],speak:['口语','Nói'],mistakes:['错题回练','Luyện lại câu sai'],officialText:['官方文字题','Đề chính thức dạng chữ'],听力:['听力','Nghe'],阅读:['阅读','Đọc'],写作:['写作','Viết'],翻译:['翻译','Dịch'],口语:['口语','Nói']};
  const modeName=key=>modes[key]?L(modes[key][0],modes[key][1]):key;
  const sessions={practice:null,exam:null,official:null}, practicesByLevel=new Map();
  const draftKey='hsk_exam_draft_v2', officialKey='hsk_official_v1';
  let examPaper='A';
  const savedOfficial=read(officialKey,null);
  if(savedOfficial&&official[savedOfficial.level]&&!savedOfficial.finished&&Number.isFinite(savedOfficial.deadline)){
    sessions.official=savedOfficial;lv.exam=savedOfficial.level;
    examPaper=savedOfficial.speaking?'S':`O-${savedOfficial.scope||'all'}`;
  }
  const remembered=read(draftKey,null);
  const restoreShape=remembered?.answers&&remembered.orders&&remembered.flags&&remembered.plays;
  if(restoreShape&&Array.isArray(remembered.items)&&remembered.items.length&&Number.isInteger(remembered.index)&&remembered.index>=0&&remembered.index<remembered.items.length&&levels.includes(remembered.level)&&['A','B'].includes(remembered.paper)&&Number.isFinite(remembered.deadline)&&!remembered.finished){sessions.exam=remembered;lv.exam=remembered.level;examPaper=remembered.paper;}
  function draft(s){try{if(s)localStorage.setItem(draftKey,JSON.stringify(s));else localStorage.removeItem(draftKey);}catch{notice(L('无法保存考试草稿。请保持本页打开。','Không lưu được bài đang làm. Hãy giữ trang này mở.'));}}
  const officialTextFor=level=>officialText[level]||(['7','8','9'].includes(level)?officialText['7-9']:[])||[];
  function practiceModes(level){return ['listen','read','vocab','grammar','order',...(book.challenges?.[level]?['cloze']:[]),...Object.keys(book.production[level]||{}),...(officialTextFor(level).length?['officialText']:[])];}
  function objective(type, prompt, options, answer, explain, material=''){return {type,prompt,options:shuffle(options),answer,explain,material};}
  const isObjective=q=>Boolean(q.options||q.tokens);
  const normalizeAnswer=s=>String(s??'').replace(/[\s，。！？、；：,.!?;:]/gu,'');
  const correctAnswer=(q,value)=>isObjective(q)&&(q.tokens?normalizeAnswer(value)===normalizeAnswer(q.answer):value===q.answer);
  function passageQuestions(rows){return rows.flatMap(g=>g.questions.map(([prompt,a,b,c,why])=>objective(g.type,prompt,[a,b,c],a,why,g.text)));}
  function questions(level, type, limit=10){
    if(type==='listen'||type==='read'){
      return passageQuestions(book.passages.filter(g=>g.level===level&&g.type===type&&!g.examOnly));
    }
    if(type==='grammar')return book.grammar.filter(g=>g.level===level).flatMap(g=>[
      objective(type,g.prompt,g.options,g.answer,L(g.zh,g.vi)),
      ...(book.grammarQuiz?.[g.id]||[]).map(([prompt,options,answer,explain])=>objective(type,prompt,options,answer,explain))
    ]);
    if(type==='order')return (book.orders||[]).filter(x=>x.level===level).map(x=>({type,prompt:L('点击词块组成完整句子。','Bấm các cụm từ để sắp xếp thành câu hoàn chỉnh.'),tokens:shuffle(x.tokens),answer:x.model,explain:x.explain}));
    if(type==='cloze'){
      const c=book.challenges?.[level]?.cloze;
      const extra=book.challengesExtra?.[level]?.cloze||[];
      const grammar=book.grammar.filter(g=>g.level===level).slice(-2).map(g=>objective(type,g.prompt,g.options,g.answer,L(g.zh,g.vi)));
      return [...(c?[objective(type,...c)]:[]),...extra.map(x=>objective(type,...x)),...grammar];
    }
    if(type==='officialText'){
      return shuffle(officialTextFor(level)).slice(0,limit).map(q=>q.options
        ?{type:q.type,prompt:q.prompt,options:shuffle(q.options),answer:q.answer,explain:q.explain,audio:q.audio||''}
        :{type:'write',prompt:q.prompt,hint:q.explain,model:q.model,explain:q.explain,audio:q.audio||''});
    }
    if(type==='vocab'){
      const pool=uniqueBy(poolFor(level).filter(x=>x.vi&&x.p),v=>v.han);
      if(pool.length<4)return [];
      return shuffle(pool).slice(0,limit).map(v=>{
        const alternatives=[];const seen=new Set([strip(v.vi)]);
        for(const x of shuffle(pool)){const k=strip(x.vi);if(seen.has(k))continue;seen.add(k);alternatives.push(x.vi);if(alternatives.length===3)break;}
        return objective(type,L(`「${v.han}」的越南语意思是？`,`Nghĩa của 「${v.han}」 là gì?`),[v.vi,...alternatives],v.vi,`${v.han}（${v.p}）：${v.vi}`);
      });
    }
    const prod=book.production[level]?.[type];
    const extra=book.productionExtra?.[level]?.[type]||[];
    const variants=type==='translate'?[...(book.challenges?.[level]?.translate||[]),...(book.challengesExtra?.[level]?.translate||[])]:[];
    return [...(prod?[prod]:[]),...extra,...variants].map(([prompt,hint,model])=>({type,prompt,hint,model}));
  }
  function renderPractice(){
    renderLevels('practice');
    const n=mistakeItems(lv.practice).length;
    const labels={listen:['多段材料，答后看原文','Nhiều đoạn, xem lời thoại sau khi trả lời'],read:['定位细节与归纳主旨','Tìm chi tiết và ý chính'],vocab:['10 题随机词义','10 câu nghĩa từ ngẫu nhiên'],grammar:['本级句型与解析','Mẫu câu và giải thích'],order:['点击词块，组成句子','Bấm cụm từ để xếp câu'],cloze:['根据上下文选词','Chọn từ theo ngữ cảnh'],write:['作答后对照示例','Viết rồi đối chiếu bài mẫu'],speak:['自主口述，检查表达要点','Tự nói, kiểm tra ý chính'],translate:['越南语原文与中译参考','Bản Việt và bản dịch tham khảo'],officialText:['官方样卷抽题，按官方答案评分','Trích đề chính thức, chấm theo đáp án']};
    $('practice-options').innerHTML=[...practiceModes(lv.practice), 'mistakes'].map(key=>`<button type="button" class="panel" data-practice="${key}" ${key==='mistakes'&&!n?'disabled':''}><strong>${modeName(key)}</strong><div class="item-preview">${key==='mistakes'?L(`${n} 道待复习`,`${n} câu cần ôn`):L(labels[key][0],labels[key][1])}</div></button>`).join('');
    renderSession('practice');
  }
  const answered = val => val===true || typeof val==='string' && Boolean(val.trim());
  const clockText=seconds=>`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
  const limits=level=>+level<=2?18:+level<=6?32:100;
  function examItems(level,paper){
    const form=paper==='B'?1:0;
    if(+level<7){
      const pick=type=>{const pool=book.passages.filter(g=>g.level===level&&g.type===type);return passageQuestions([pool.filter(g=>!g.examOnly)[form],pool.filter(g=>g.examOnly)[form]].filter(Boolean));};
      const listen=pick('listen'), read=pick('read');
      const grammatical=questions(level,'grammar');
      return [...listen,...read,...questions(level,'vocab',6),...grammatical.filter((_,i)=>i%2===form),...questions(level,'order').slice(form,form+1),...(+level>=3?questions(level,'write'):[])];
    }
    const original=papers[level]?.[paper];if(!original)return [];
    const get=type=>original.items.filter(q=>q.type===type).map(q=>({...q,options:shuffle(q.options),section:type,explain:L('依据该卷参考答案；请对照原材料。','Theo đáp án của đề; hãy đối chiếu bài gốc.')}));
    const chart=original.table.split('\n').map(x=>x.trim().replace(/^\||\|$/g,'').split('|').map(y=>y.trim()).join('　|　')).join('\n');
    return [
      ...get('listen'),...get('read'),...questions(level,'cloze').slice(0,1).map(q=>({...q,section:'read'})),...questions(level,'order').slice(form,form+1).map(q=>({...q,section:'read'})),
      {type:'write',prompt:L('描述下列数据，比较主要差异或变化，并解释你的判断。','Mô tả số liệu dưới đây, so sánh khác biệt hoặc thay đổi chính và giải thích nhận định của bạn.'),hint:L('建议 150–250 字。','Gợi ý: 150–250 chữ.'),material:chart,model:L('自评要点：① 概括最显著趋势或差异；② 引用至少两项数据；③ 区分观察与推测；④ 不增添材料未给出的事实。','Tự chấm: ① nêu xu hướng/khác biệt rõ nhất; ② dẫn ít nhất hai số liệu; ③ phân biệt quan sát và suy đoán; ④ không thêm dữ kiện không có trong đề.')},
      {type:'write',prompt:original.essay,hint:L('写一篇议论文，提出观点、给出论据并作结论。','Viết bài nghị luận: nêu luận điểm, dẫn chứng và kết luận.'),model:L('自评要点：① 正面回应题意；② 明确观点并分层论证；③ 例子能支持观点；④ 考虑反例或限制；⑤ 核对结构和语言。','Tự chấm: ① trả lời đúng yêu cầu đề; ② luận điểm rõ, lập luận theo tầng; ③ ví dụ phù hợp; ④ có phản biện/giới hạn; ⑤ soát cấu trúc và ngôn ngữ.')},
      ...questions(level,'translate').slice(0,1),...questions(level,'translate').slice(form+1,form+2),
      ...original.speech.map(prompt=>({type:'speak',prompt,hint:L('准备 30 秒，表达约 2 分钟。','Chuẩn bị 30 giây, sau đó nói khoảng 2 phút.'),model:L('自评要点：是否直接回应题目？是否给出理由与具体例子？是否用连接语组织观点并作简短总结？','Tự chấm: có trả lời trực tiếp? có lý do và ví dụ cụ thể? có dùng từ nối để tổ chức ý và kết luận ngắn?')}))
    ];
  }
  function sectionKey(q){return q.section||q.type;}
  function sectionCounts(items){const result={};items.forEach(q=>result[sectionKey(q)]=(result[sectionKey(q)]||0)+1);return result;}
  const isOfficialPaper=id=>typeof id==='string'&&id.startsWith('O-');
  const isSpeakingPaper=id=>id==='S';
  function papersFor(level){
    const list=[{id:'A',kind:'mock',label:L('自编 A 卷','Tự biên A')},{id:'B',kind:'mock',label:L('自编 B 卷','Tự biên B')}];
    const pack=officialPack(level);
    if(pack){
      const sections=officialCounts(pack);
      list.push({id:'O-all',kind:'official',scope:'all',label:L('官方全卷','Chính thức')});
      if(sections['听力'])list.push({id:'O-听力',kind:'official',scope:'听力',label:L('官方听力','Nghe')});
      if(sections['阅读'])list.push({id:'O-阅读',kind:'official',scope:'阅读',label:L('官方阅读','Đọc')});
      if(sections['写作']||sections['翻译'])list.push({id:'O-写作',kind:'official',scope:'写作',label:L('官方写作翻译','Viết–dịch')});
    }
    if(official[`${level}s`])list.push({id:'S',kind:'speaking',label:L('官方口语','Nói')});
    return list;
  }
  function currentPaper(){return papersFor(lv.exam).find(p=>p.id===examPaper)||papersFor(lv.exam)[0];}
  function examRunning(){
    const paper=currentPaper();
    if(paper.kind==='official'||paper.kind==='speaking')return Boolean(sessions.official&&!sessions.official.finished);
    return Boolean(sessions.exam&&!sessions.exam.finished);
  }
  function renderExamSetup(){
    renderLevels('exam');
    const list=papersFor(lv.exam);
    if(!list.some(p=>p.id===examPaper))examPaper=list[0].id;
    const running=examRunning();
    $('exam-papers').innerHTML=list.map(p=>`<button type="button" aria-pressed="${p.id===examPaper}" data-exam-paper="${esc(p.id)}" ${p.kind==='mock'?`data-paper="${esc(p.id)}"`:''} ${running?'disabled':''}>${esc(p.label)}</button>`).join('');
    const start=$('exam-start');
    start.disabled=running;
    const paper=currentPaper();
    start.textContent=paper.kind==='mock'?L('开始模拟','Bắt đầu'):paper.kind==='speaking'?L('开始口语练习','Luyện nói'):L('开始作答','Bắt đầu');
  }
  // ===== 官方样卷 =====
  function officialPack(level){return official[level]||(['7','8','9'].includes(level)?official['7-9']:null)||null;}
  function officialOptions(pack){
    // 按板块推断可选答案：判断对错用 √×〇，选择题用该板块出现过的字母
    const bySection={};
    for(const item of Object.values(pack.answers)){
      if(item.open||item.noKey) continue;
      (bySection[item.s]||(bySection[item.s]=new Set())).add(item.a);
    }
    const out={};
    for(const [section,set] of Object.entries(bySection)){
      out[section]={
        marks:[...set].filter(x=>'√×〇'.includes(x)).sort((a,b)=>'√×〇'.indexOf(a)-'√×〇'.indexOf(b)),
        letters:[...set].filter(x=>/^[A-G]$/.test(x)).sort(),
      };
    }
    return out;
  }
  function officialCounts(pack){const r={};for(const item of Object.values(pack.answers)) r[item.s]=(r[item.s]||0)+1;return r;}
  const scopeMatch=(item,scope)=>scope==='all'||item.s===scope||(scope==='写作'&&item.s==='翻译');
  function scopeItems(pack,scope){
    return Object.entries(pack.answers).filter(([,item])=>scopeMatch(item,scope));
  }
  function scopeMinutes(pack,scope){
    if(scope==='all')return pack.minutes;
    const total=Object.keys(pack.answers).length||1;
    const part=scopeItems(pack,scope).length;
    return Math.max(5,Math.round(pack.minutes*part/total));
  }
  function saveOfficial(){
    const s=sessions.official;
    try{
      if(s&&!s.finished) localStorage.setItem(officialKey,JSON.stringify(s));
      else localStorage.removeItem(officialKey);
    }catch{notice(L('无法保存作答进度。','Không lưu được tiến độ làm bài.'));}
  }
  function startOfficial(scope='all',speaking=false){
    const level=lv.exam, pack=speaking?official[`${level}s`]:officialPack(level);
    if(!pack){notice(L('该等级暂无此卷。','Cấp này chưa có đề này.'));return;}
    if(sessions.official&&!sessions.official.finished)return;
    notice('');
    const minutes=speaking?pack.minutes:scopeMinutes(pack,scope);
    sessions.official={level,scope,speaking,answers:{},start:Date.now(),deadline:Date.now()+minutes*60000,finished:false};
    saveOfficial();renderExamSetup();renderOfficial();
    $('exam-area').scrollIntoView({block:'nearest'});
  }
  function renderOfficial(){
    const area=$('exam-area'), s=sessions.official, paper=currentPaper();
    const speaking=paper.kind==='speaking';
    const pack=speaking?official[`${lv.exam}s`]:officialPack(lv.exam);
    if(!pack){area.innerHTML=noContent(L('该等级暂无此卷。','Cấp này chưa có đề này.'));return;}
    if(s&&s.finished){renderOfficialResult();return;}
    if(!s){
      const counts=speaking?{口语:pack.count}:officialCounts(pack);
      const scope=paper.scope||'all';
      const scopeCount=speaking?pack.count:scopeItems(pack,scope).length;
      const keyed=speaking?0:scopeItems(pack,scope).filter(([,i])=>!i.open&&!i.noKey).length;
      area.innerHTML=`<article class="panel stack"><div class="row between"><h2>${esc(pack.title)}${scope==='all'?'':` · ${modeName(scope)}`}</h2><span class="badge">${L(`${scopeCount} 题 · ${speaking?pack.minutes:scopeMinutes(pack,scope)} 分钟`,`${scopeCount} câu · ${speaking?pack.minutes:scopeMinutes(pack,scope)} phút`)}</span></div><div class="grid result-grid">${Object.entries(counts).map(([k,n])=>`<div><strong>${modeName(k)}</strong><br>${L(`${n} 题`,`${n} câu`)}</div>`).join('')}</div><p class="dim secondary">${speaking?L('口语样卷含官方音频与原卷，按原卷流程自行录音/口述，本站不评分，只记录完成。','Đề nói có audio và nguyên đề chính thức; tự ghi âm/nói theo quy trình, trang chỉ ghi nhận hoàn thành.'):L(`原卷 ${pack.pages.length} 页站内可看，听力为官方音频；交卷后按官方答案评分（本卷 ${keyed} 题可自动判分），写作、翻译、填空按参考答案自评。`,`Nguyên đề ${pack.pages.length} trang; audio chính thức; chấm theo đáp án chính thức (${keyed} câu tự động), phần viết/dịch/điền tự chấm.`)}</p></article>`;
      return;
    }
    const scope=s.scope||'all';
    const items=speaking?[]:scopeItems(pack,scope);
    const optionsBySection=officialOptions(pack);
    const counts=speaking?{口语:pack.count}:items.reduce((r,[,i])=>(r[i.s]=(r[i.s]||0)+1,r),{});
    const done=Object.values(s.answers).filter(answered).length;
    const rows=items.map(([no,item])=>{
      const value=s.answers[no]||'';
      const control=(item.open||item.noKey)
        ? `<input type="text" data-official-text="${no}" value="${esc(value)}" placeholder="${esc(item.noKey?L('本卷未给答案','Đề không có đáp án'):L('填写答案','Điền đáp án'))}" ${item.noKey?'disabled':''}>`
        : ((item.a&&'√×〇'.includes(item.a))?optionsBySection[item.s].marks:(optionsBySection[item.s]?.letters||['A','B','C','D'])).map(o=>`<button type="button" data-official-pick="${no}" data-value="${esc(o)}" aria-pressed="${value===o}">${esc(o)}</button>`).join('');
      return `<div class="sheet-row" data-official-row="${no}"><span class="no">${no}</span>${control}</div>`;
    }).join('');
    area.innerHTML=`<article class="panel stack" data-official><div class="row between"><span class="badge">${esc(pack.title)}${scope==='all'?'':` · ${modeName(scope)}`} · ${speaking?L('口语','Nói'):`${items.length} ${L('题','câu')}`}</span><span class="timer" id="otimer">${clockText(Math.max(0,Math.ceil((s.deadline-Date.now())/1000)))}</span></div>
      ${pack.audio?`<div><audio controls preload="metadata" src="${esc(pack.audio)}"></audio><p class="dim secondary">${L('官方音频，可拖动进度条反复听。','Audio chính thức, có thể tua lại.')}</p></div>`:''}
      <details class="study-details" ${speaking?'open':''}><summary>${L(`原卷 · ${pack.pages.length} 页`,`Nguyên đề · ${pack.pages.length} trang`)}</summary><div class="paper-pages">${pack.pages.map((src,i)=>`<img loading="lazy" src="${esc(src)}" alt="${esc(L(`第 ${i+1} 页`,`Trang ${i+1}`))}">`).join('')}</div></details>
      ${speaking?`<p class="dim secondary">${L('按原卷要求准备并作答；完成后点下方按钮记录。','Chuẩn bị và trả lời theo yêu cầu của đề; xong thì bấm nút bên dưới để ghi nhận.')}</p>`:`<div><div class="row between"><h3>${L('答题卡','Phiếu trả lời')}</h3><span class="dim secondary" id="official-done">${L(`已作答 ${done} / ${items.length}`,`Đã làm ${done} / ${items.length}`)}</span></div><div class="row section-strip" style="margin:8px 0">${Object.entries(counts).map(([k,n])=>`<span class="badge">${modeName(k)} ${n}</span>`).join('')}</div><div class="sheet">${rows}</div></div>`}
      <div class="row section-actions"><button type="button" class="primary" data-official-submit>${speaking?L('完成练习','Hoàn thành'):L('交卷','Nộp bài')}</button><button type="button" data-official-end>${L('放弃本次','Bỏ bài này')}</button></div></article>`;
  }
  function finishOfficial(auto=false){
    const s=sessions.official;
    if(!s||s.finished)return;
    const speaking=Boolean(s.speaking);
    const pack=speaking?official[`${s.level}s`]:officialPack(s.level);
    if(!pack)return;
    s.finished=true;s.auto=auto;
    const per={},wrong=[],openList=[];
    if(!speaking){
      for(const [no,item] of scopeItems(pack,s.scope||'all')){
        const value=s.answers[no]||'';
        const stat=per[item.s]||(per[item.s]={total:0,keyed:0,correct:0,done:0});
        stat.total++;stat.done+=Number(answered(value));
        if(item.open||item.noKey){openList.push({no,...item,value});continue;}
        stat.keyed++;
        if(value===item.a)stat.correct++;else wrong.push({no,answer:item.a,value});
      }
    }
    const duration=Math.max(0,Math.round((Math.min(Date.now(),s.deadline)-s.start)/1000));
    const keyed=Object.values(per).reduce((n,x)=>n+x.keyed,0);
    const correct=Object.values(per).reduce((n,x)=>n+x.correct,0);
    s.result={per,wrong,openList,duration,keyed,correct,speaking};
    log({module:'exam',level:s.level,name:speaking?L('官方口语','Nói chính thức'):L('官方样卷','Đề mẫu chính thức'),count:keyed,correct,open:openList.length,openAnswered:openList.filter(x=>answered(x.value)).length,duration});
    saveOfficial();renderExamSetup();renderOfficialResult();
  }
  function renderOfficialResult(){
    const s=sessions.official, r=s.result;
    const pack=s.speaking?official[`${s.level}s`]:officialPack(s.level);
    if(r.speaking){
      $('exam-area').innerHTML=`<article class="panel stack"><div class="badge">${L('已完成','Đã hoàn thành')} · ${esc(pack.title)}</div><p>${L('用时','Thời gian')}：${clockText(r.duration)}</p><p class="dim secondary">${L('口语由人工评分，本站不自动打分；已记入学习历史。','Phần nói do người chấm; trang không tự chấm điểm, đã ghi vào lịch sử.')}</p><div class="row"><button type="button" data-official-end>${L('返回','Quay lại')}</button></div></article>`;
      return;
    }
    const per=Object.entries(r.per).map(([k,x])=>`<div><strong>${modeName(k)}</strong><br>${x.keyed?L(`${x.correct}/${x.keyed} 正确`,`${x.correct}/${x.keyed} đúng`):L(`${x.done}/${x.total} 已答（自评）`,`${x.done}/${x.total} đã làm (tự chấm)`)}</div>`).join('');
    const wrongHtml=r.wrong.length?r.wrong.map(x=>`<div class="review-item"><b>${L('第','Câu')} ${x.no}</b> · ${L('你的答案','Bài làm')}：${esc(x.value||L('未作答','Bỏ trống'))} · ${L('正确答案','Đáp án')}：<b>${esc(x.answer)}</b></div>`).join(''):`<p class="good">${L('客观题全部正确。','Toàn bộ câu trắc nghiệm đều đúng.')}</p>`;
    const openHtml=r.openList.map(x=>`<div class="review-item"><b>${L('第','Câu')} ${x.no}</b> · ${L('你的作答','Bài làm')}：${esc(x.value||L('未作答','Bỏ trống'))}<br>${L('参考答案','Đáp án tham khảo')}：${x.noKey?L('本卷未提供','Đề không cung cấp'):esc(x.a)}</div>`).join('');
    $('exam-area').innerHTML=`<article class="panel stack"><div class="badge">${s.auto?L('时间到，已自动交卷','Hết giờ, đã tự nộp'):L('已交卷','Đã nộp')} · ${esc(pack.title)}${s.scope&&s.scope!=='all'?` · ${modeName(s.scope)}`:''}</div><div class="score">${L('客观题','Trắc nghiệm')}：${r.correct}/${r.keyed}</div><p>${L('用时','Thời gian')}：${clockText(r.duration)} · ${L(`主观题 ${r.openList.filter(x=>answered(x.value)).length}/${r.openList.length} 已作答（自评）`,`Tự luận ${r.openList.filter(x=>answered(x.value)).length}/${r.openList.length} đã làm (tự chấm)`)}</p><div class="grid result-grid">${per}</div><details open><summary>${L(`错题 · ${r.wrong.length} 题`,`Câu sai · ${r.wrong.length}`)}</summary>${wrongHtml}</details><details><summary>${L('主观题与参考答案','Câu tự luận và bài mẫu')}</summary>${openHtml||`<p class="dim">${L('本卷无主观题。','Đề này không có câu tự luận.')}</p>`}</details><div class="row"><button type="button" data-official-end>${L('返回','Quay lại')}</button></div></article>`;
  }
  function startSession(module,type){
    const level=lv[module], exam=module==='exam';
    const cur=sessions[module];
    if(exam&&cur&&!cur.finished){renderSession(module);return;}
    if(!exam&&cur&&!cur.finished&&Object.values(cur.answers).some(answered)&&!window.confirm(L('开始新练习会替换本级尚未完成的练习。继续吗？','Bắt đầu bài mới sẽ thay thế bài đang làm. Tiếp tục?')))return;
    const items=exam?examItems(level,examPaper):type==='mistakes'?mistakeItems(level).slice(0,15).map(q=>({...q,options:q.options?shuffle(q.options):undefined,tokens:q.tokens?shuffle(q.tokens):undefined})):questions(level,type);
    if(!items.length){notice(L('本级暂无此类题目。','Cấp này chưa có dạng bài này.'));return;}
    notice('');
    sessions[module]={level,paper:exam?examPaper:null,type,items,index:0,answers:{},orders:{},flags:{},checked:{},plays:{},start:Date.now(),deadline:exam?Date.now()+limits(level)*60000:null,finished:false};
    if(exam){draft(sessions.exam);renderExamSetup();}else practicesByLevel.set(level,sessions.practice);
    renderSession(module);
    $(`${module}-area`).scrollIntoView({block:'nearest'});
  }
  function renderSession(module){
    if(module==='exam'&&(isOfficialPaper(examPaper)||isSpeakingPaper(examPaper))){renderOfficial();return;}
    const s=sessions[module], area=$(`${module}-area`), exam=module==='exam';
    if(exam)$('exam-start').disabled=Boolean(s&&!s.finished);
    if(!s){
      if(exam){const layout=sectionCounts(examItems(lv.exam,examPaper));const entries=Object.entries(layout);area.innerHTML=entries.length?`<article class="panel stack"><div class="row between"><h2>${levelText(lv.exam)} · ${L(`${examPaper} 卷`,`Đề ${examPaper}`)}</h2><span class="badge">${L(`${limits(lv.exam)} 分钟`,`${limits(lv.exam)} phút`)}</span></div><div class="grid result-grid">${entries.map(([k,n])=>`<div><strong>${modeName(k)}</strong><br>${L(`${n} 题`,`${n} câu`)}</div>`).join('')}</div><p class="dim secondary">${L('听力使用浏览器合成语音，每段最多两次。可标记题目，刷新后恢复答题，倒计时不会暂停。交卷才显示答案。写作、翻译、口语按参考要点自评。','Bài nghe dùng giọng tổng hợp của trình duyệt, mỗi đoạn tối đa hai lượt. Có thể đánh dấu câu; tải lại vẫn giữ bài làm nhưng đồng hồ không dừng. Đáp án chỉ hiện sau khi nộp. Phần viết, dịch, nói tự chấm theo gợi ý.')}</p><div class="row"><button type="button" data-say="你好，中文听力试听。">${L('试听中文语音','Nghe thử giọng tiếng Trung')}</button></div></article>`:noContent(L('本套模拟卷未加载。','Không tải được đề này.'));}else area.innerHTML='';
      return;
    }
    if(s.finished){renderResult(module);return;}
    const q=s.items[s.index], val=s.answers[s.index]??'', feedback=!exam&&s.checked[s.index];
    const played=s.plays[s.index]||0, numAnswered=s.items.filter((_,i)=>answered(s.answers[i])).length;
    const chosen=s.orders?.[s.index]||[];
    const sections=[...new Set(s.items.map(sectionKey))];
    const orderAnswered=q.tokens?chosen.length===q.tokens.length:answered(val);
    const blocks=q.tokens?`<div class="passage" aria-live="polite">${chosen.length?esc(chosen.map(i=>q.tokens[i]).join('　')):L('请依次选择下方词块。','Hãy chọn lần lượt các cụm từ bên dưới.')}</div><div class="row">${q.tokens.map((token,i)=>`<button type="button" data-token="${i}" ${feedback||chosen.includes(i)?'disabled':''}>${esc(token)}</button>`).join('')}</div>${!feedback?`<button type="button" data-reset-order>${L('重排','Xếp lại')}</button>`:''}`:'';
    area.innerHTML=`<article class="panel stack" data-session="${module}"><div class="row between"><span class="badge">${levelText(s.level)}${exam?` · ${L(`${s.paper} 卷`,`Đề ${s.paper}`)}`:''} · ${modeName(q.type)} · ${s.index+1}/${s.items.length}</span>${exam?`<span class="timer" id="timer">${clockText(Math.max(0,Math.ceil((s.deadline-Date.now())/1000)))}</span>`:`<span class="dim secondary">${L(`已检查 ${Object.keys(s.checked).length} / ${s.items.length}`,`Đã kiểm tra ${Object.keys(s.checked).length} / ${s.items.length}`)}</span>`}</div>
      ${exam?`<div class="section-strip" aria-label="${esc(L('考试分区','Phần thi'))}">${sections.map(k=>`<button type="button" data-jump="${s.items.findIndex(x=>sectionKey(x)===k)}" aria-pressed="${sectionKey(q)===k}">${modeName(k)}</button>`).join('')}</div>`:''}
      ${q.material&&q.type!=='listen'?`<div class="passage">${esc(q.material)}</div>`:''}${q.audio?`<div><audio controls preload="metadata" src="${esc(q.audio)}"></audio><p class="dim secondary">${L('官方样卷原声，可反复听。','Audio đề chính thức, có thể tua lại.')}</p></div>`:''}${q.type==='listen'?`<div class="row"><button type="button" data-play ${exam&&played>=2?'disabled':''}>${L('播放听力','Phát bài nghe')}${exam?`（${played}/2）`:''}</button>${!exam?`<span class="dim secondary">${L('可重听，作答后查看原文','Có thể nghe lại; xem lời thoại sau khi trả lời')}</span>`:''}</div>`:''}
      <p class="question">${esc(q.prompt)}</p>${q.hint?`<p lang="vi">${esc(q.hint)}</p>`:''}
      ${q.options?`<div class="choices">${q.options.map((o,i)=>`<button type="button" data-choice="${i}" aria-pressed="${val===o}" class="${feedback?(o===q.answer?'right':val===o?'wrong':''):val===o?'selected':''}" ${feedback?'disabled':''}>${String.fromCharCode(65+i)}. ${esc(o)}</button>`).join('')}</div>`:q.tokens?blocks:q.type==='speak'?`<p class="dim secondary">${L('自行口述，不录音，不自动评分。','Tự nói thành tiếng; không ghi âm, không tự chấm.')}</p><button type="button" data-spoken aria-pressed="${Boolean(val)}" ${feedback?'disabled':''}>${val?L('已口述','Đã nói'):L('标记已口述','Đánh dấu đã nói')}</button>`:`<label for="response-${module}">${L('你的作答','Bài làm của bạn')}</label><textarea id="response-${module}" data-response maxlength="2000" ${feedback?'readonly':''}>${esc(val)}</textarea><small id="response-count">${L(`${Array.from(String(val).trim()).length} 字符`,`${Array.from(String(val).trim()).length} ký tự`)}</small>`}
      ${feedback?showFeedback(q,val):''}
      <div class="row section-actions">${s.index>0?`<button type="button" data-question="-1">${L('上一题','Câu trước')}</button>`:''}${!exam&&!feedback?`<button type="button" class="primary" data-check ${orderAnswered?'':'disabled'}>${L('检查答案','Kiểm tra')}</button>`:''}${!exam&&!feedback?`<button type="button" data-skip>${L('跳过','Bỏ qua')}</button>`:''}${(exam||feedback)&&s.index<s.items.length-1?`<button type="button" class="primary" data-question="1">${L('下一题','Câu tiếp')}</button>`:''}${exam?`<button type="button" data-flag aria-pressed="${Boolean(s.flags[s.index])}">${s.flags[s.index]?L('取消标记','Bỏ đánh dấu'):L('标记稍后检查','Đánh dấu xem lại')}</button>`:''}${(exam||feedback&&s.index===s.items.length-1)?`<button type="button" data-submit ${s.confirm?'class="primary"':''}>${exam?L('交卷','Nộp bài'):L('完成练习','Hoàn thành')}</button>`:''}</div>
      ${s.confirm?`<p class="notice" role="status">${L(`已作答 ${numAnswered}/${s.items.length}${s.items.length-numAnswered?`；还有 ${s.items.length-numAnswered} 题未作答`:''}。再次点「交卷」确认，或继续检查。`,`Đã làm ${numAnswered}/${s.items.length}${s.items.length-numAnswered?`; còn ${s.items.length-numAnswered} câu chưa làm`:''}. Nhấn 「Nộp bài」 lần nữa để xác nhận, hoặc tiếp tục kiểm tra.`)}</p>`:''}${exam?`<p class="dim secondary">${L('答题卡','Phiếu trả lời')} <span id="answered-count">${numAnswered}</span>/${s.items.length} · <span id="pending-count">${s.items.length-numAnswered}</span> ${L('题待答；橙线＝标记','câu chưa làm; gạch cam = đã đánh dấu')}</p><div class="question-nav" aria-label="${esc(L('答题卡','Phiếu trả lời'))}">${s.items.map((_,i)=>`<button type="button" class="listen ${s.index===i?'active':''} ${answered(s.answers[i])?'answered':''} ${s.flags[i]?'flagged':''}" data-jump="${i}" title="${esc(L(`第 ${i+1} 题${answered(s.answers[i])?'，已答':'，未答'}${s.flags[i]?'，已标记':''}`,`Câu ${i+1}${answered(s.answers[i])?', đã làm':', chưa làm'}${s.flags[i]?', đã đánh dấu':''}`))}">${i+1}${answered(s.answers[i])?' ·':''}</button>`).join('')}</div>`:''}</article>`;
  }
  function showFeedback(q,val){
    if(!isObjective(q))return `<div class="passage"><b>${L('参考答案（自行对照，不计分）','Bài mẫu (tự đối chiếu, không tính điểm)')}</b><br>${esc(q.model)} ${speakButton(q.model,L('朗读参考答案','Nghe bài mẫu'))}</div>`;
    const correct=correctAnswer(q,val);
    return `<div class="${correct?'good':'bad'}"><strong>${correct?L('正确','Đúng'):L(`参考答案：${esc(q.answer)}`,`Đáp án: ${esc(q.answer)}`)}</strong><br>${esc(q.explain)}</div>${q.type==='listen'?`<details><summary>${L('听力原文','Lời thoại')}</summary>${sentence(q.material)}</details>`:''}`;
  }
  function finish(module, timedOut=false){
    const s=sessions[module];if(!s||s.finished)return;
    s.finished=true;s.timedOut=timedOut;
    const count=s.items.filter(isObjective).length;
    const correct=s.items.reduce((n,x,i)=>n+Number(correctAnswer(x,s.answers[i])),0);
    const open=s.items.length-count;
    const openAnswered=s.items.filter((x,i)=>!isObjective(x)&&answered(s.answers[i])).length;
    const duration=Math.max(0,Math.round((Math.min(Date.now(),s.deadline??Infinity)-s.start)/1000));
    const perSection={};
    const review=s.items.map((q,i)=>{
      const value=s.answers[i]||'', checked=correctAnswer(q,value), objective=isObjective(q);
      const stat=perSection[sectionKey(q)]||(perSection[sectionKey(q)]={total:0,correct:0,done:0,objective});
      stat.total++;stat.correct+=Number(checked);stat.done+=Number(answered(value));
      if(objective&&(module==='exam'||s.checked[i])){const key=wrongKey(s.level,q);if(checked)delete wrong[key];else wrong[key]={level:s.level,q};}
      return {type:q.type,prompt:q.prompt,material:q.material||'',hint:q.hint||'',options:objective,correct:checked,answer:q.answer||q.model,explain:q.explain||'',value};
    });
    const keys=Object.keys(wrong);if(keys.length>160)for(const k of keys.slice(0,keys.length-160))delete wrong[k];
    s.result={module,level:s.level,name:module==='exam'?L(`计时模拟 · ${s.paper} 卷`,`Thi thử có giờ · Đề ${s.paper}`):modeName(s.type),count,correct,open,openAnswered,duration,review,perSection};
    log(s.result);
    if(module==='exam'){draft(null);renderExamSetup();}else renderPractice();
    renderSession(module);
  }
  function reviewHtml(review){
    return review.map((q,i)=>`<div class="review-item"><b>${i+1}. ${esc(q.prompt)}</b>${q.hint?`<p lang="vi">${esc(q.hint)}</p>`:''}${q.material?`<details><summary>${q.type==='listen'?L('听力原文','Lời thoại'):L('阅读材料','Bài đọc')}</summary>${sentence(q.material)}</details>`:''}<p>${L('作答','Bài làm')}：${q.value?esc(q.value===true?L('已口述','Đã nói'):q.value):L('未作答','Bỏ trống')}</p><p class="${q.options?((q.correct??q.value===q.answer)?'good':'bad'):'dim'}">${q.options?L('答案','Đáp án'):L('参考（不计分）','Bài mẫu (không tính điểm)')}：${esc(q.answer)}</p>${q.explain?`<small>${esc(q.explain)}</small>`:''}</div>`).join('');
  }
  function scoreText(r){return r.count?L(`客观题：${r.correct}/${r.count}`,`Trắc nghiệm: ${r.correct}/${r.count}`):L(`自评作答：${r.openAnswered}/${r.open}`,`Tự đánh giá: ${r.openAnswered}/${r.open}`);}
  function renderResult(module){
    const s=sessions[module], r=s.result;
    const misses=r.review.filter(q=>q.options&&!q.correct);
    const sections=Object.entries(r.perSection).map(([type,o])=>`<div><strong>${modeName(type)}</strong><br>${o.objective?L(`${o.correct}/${o.total} 正确`,`${o.correct}/${o.total} đúng`):L(`${o.done}/${o.total} 已答（自评）`,`${o.done}/${o.total} đã làm (tự chấm)`)}</div>`).join('');
    $(`${module}-area`).innerHTML=`<article class="panel stack"><div class="badge">${s.timedOut?L('时间到，已自动交卷','Hết giờ, đã tự nộp bài'):L('已完成','Đã hoàn thành')} · ${levelText(r.level)}${s.paper?` · ${L(`${s.paper} 卷`,`Đề ${s.paper}`)}`:''}</div><div class="score">${scoreText(r)}</div><p>${L('用时','Thời gian')}：${clockText(r.duration)}${r.open&&r.count?` · ${L(`主观题完成 ${r.openAnswered}/${r.open}（不计分）`,`Tự luận đã làm ${r.openAnswered}/${r.open} (không tính điểm)`)}`:''}</p><div class="grid result-grid">${sections}</div>${misses.length?`<details open><summary>${L(`错题与漏答 · ${misses.length} 题`,`Câu sai và bỏ trống · ${misses.length} câu`)}</summary>${reviewHtml(misses)}</details>`:''}<details ${misses.length?'':'open'}><summary>${L('全部作答与参考答案','Toàn bộ bài làm và đáp án')}</summary>${reviewHtml(r.review)}</details><div class="row"><button type="button" data-end="${module}">${L('返回选择','Quay lại')}</button>${mistakeItems(r.level).length?`<button type="button" class="primary" data-retry-level="${r.level}">${L('去错题回练','Luyện lại câu sai')}</button>`:''}</div></article>`;
  }
  const COURSES=[
    {lvl:'HSK 5',zh:'中国文化：故宫之美',vi:'Văn hóa Trung Hoa: Vẻ đẹp Tử Cấm Thành',subZh:'了解中华文化，感受中文魅力',subVi:'Hiểu văn hóa, cảm nhận sức hút tiếng Trung',tagZh:'中级',tagVi:'Trung cấp',time:12,img:'lesson-gugong.jpg'},
    {lvl:'HSK 3',zh:'生活场景：在餐厅点餐',vi:'Tình huống: Gọi món ở nhà hàng',subZh:'常用口语，即学即用',subVi:'Khẩu ngữ thường dùng, học là dùng được',tagZh:'初级',tagVi:'Sơ cấp',time:8,img:'lesson-tea.jpg'},
    {lvl:'HSK 1',zh:'入门第一课：你好',vi:'Bài đầu tiên: Xin chào',subZh:'从零开始，打好发音基础',subVi:'Bắt đầu từ số 0, nền tảng phát âm',tagZh:'入门',tagVi:'Nhập môn',time:6,img:'lesson-day.jpg'}
  ];
  let courseIndex=0;
  function renderCourse(){
    if(!$('course-title'))return;
    const c=COURSES[courseIndex];if(!c)return;
    $('course-level').textContent=c.lvl;
    $('course-title').textContent=lang==='vi'?c.vi:c.zh;
    $('course-sub').textContent=lang==='vi'?c.subVi:c.subZh;
    $('course-time').textContent=String(c.time);
    $('course-tag').textContent=lang==='vi'?c.tagVi:c.tagZh;
    $('course-thumb').className='course-thumb c'+(courseIndex+1);
    const img=$('course-thumb').querySelector('img');
    if(img&&c.img)img.src='assets/'+c.img;
  }
  function dayKey(value){const d=value instanceof Date?value:new Date(value);return d.getFullYear()+'-'+d.getMonth()+'-'+d.getDate();}
  function streakDays(){
    if(!history.length)return 0;
    const days=new Set(history.map(h=>dayKey(h.time)));
    const d=new Date();
    if(!days.has(dayKey(d)))d.setDate(d.getDate()-1);
    let n=0;
    while(days.has(dayKey(d))){n++;d.setDate(d.getDate()-1);}
    return n;
  }
  function renderDash(){
    if(!$('dash-percent'))return;
    const pool=poolFor(lv.words);
    const known=pool.filter(v=>master.has(v.w)).length;
    const pct=pool.length?Math.round(known/pool.length*100):0;
    const ring=$('dash-ring');
    if(ring){const c=2*Math.PI*50;ring.setAttribute('stroke-dasharray',c.toFixed(2));ring.setAttribute('stroke-dashoffset',(c*(1-pct/100)).toFixed(2));}
    $('dash-percent').textContent=pct+'%';
    const stage=Number(lv.words)<=2?L('起步中','Mới bắt đầu'):Number(lv.words)<=4?L('打基础','Xây nền'):Number(lv.words)<=6?L('进阶中','Đang tiến bộ'):L('冲刺中','Tăng tốc');
    $('dash-level').textContent='HSK '+lv.words+' · '+stage;
    $('dash-mastered').textContent=known+' / '+pool.length;
    const today=history.filter(h=>dayKey(h.time)===dayKey(new Date())).length;
    $('dash-today').textContent=today+' '+L('次','lần');
    const streak=streakDays();
    $('dash-streak').textContent=streak+' '+L('天','ngày');
    if($('top-streak'))$('top-streak').textContent=String(streak);
    const totalKnown=listData.filter(v=>master.has(v.w)).length;
    const points=totalKnown*5+history.length*2+(Number(stats.practice)||0)*10+(Number(stats.exam)||0)*25;
    if($('top-points'))$('top-points').textContent=String(points);
    const badge=$('dash-checkin-badge'),text=$('dash-checkin-text');
    if(badge){badge.textContent=today?L('已打卡','Đã điểm danh'):L('未打卡','Chưa điểm danh');badge.classList.toggle('off',!today);}
    if(text)text.textContent=today?L('太棒了！今天也坚持学习啦~','Tuyệt vời! Hôm nay bạn vẫn kiên trì học~'):L('今天还没开始，先学 10 个词吧~','Hôm nay chưa bắt đầu, học 10 từ nhé~');
    renderCourse();
  }
  function renderMe(){
    renderPetCard();
    const metrics=[[L('词汇','Từ vựng'),listData.filter(x=>master.has(x.w)).length,data.length],[L('语法','Ngữ pháp'),book.grammar.filter(g=>doneLessons.has(g.id)).length,book.grammar.length],[L('练习','Luyện tập'),Number(stats.practice)||0,null],[L('考试','Thi thử'),Number(stats.exam)||0,null]];
    $('summary').innerHTML=metrics.map(([label,n,total])=>`<article class="panel"><h2>${label}</h2><div class="stat-number">${n}${total!==null?' / '+total:''}</div>${total?`<progress aria-label="${label}" value="${n}" max="${total}"></progress>`:''}</article>`).join('');
    $('level-summary').innerHTML=`<h2>${L('分级词汇掌握','Từ đã thuộc theo cấp')}</h2><div class="grid">${groups.map(level=>{const pool=poolFor(level),n=pool.filter(x=>master.has(x.w)).length;return `<div><div class="row between"><b>${levelText(level)}</b><small>${n} / ${pool.length}</small></div><progress aria-label="${levelText(level)}" value="${n}" max="${pool.length||1}"></progress></div>`;}).join('')}</div>`;
    const filter=$('history-type').value||'all';
    const list=history.filter(e=>filter==='all'||e.module===filter);
    const label=e=>e.han?`${e.han} · ${e.action==='remove'?L('取消掌握','Bỏ đánh dấu'):L('标为已掌握','Đánh dấu đã thuộc')}`:(e.name||'');
    $('history').innerHTML=list.length?list.map(e=>`<div class="history-row"><div class="row between"><b>${esc(moduleName(e.module))} · ${esc(label(e))}${e.level?' · '+esc(levelText(e.level)):''}</b><small>${esc(new Date(e.time).toLocaleString(lang==='vi'?'vi-VN':'zh-CN'))}</small></div>${e.count||e.open?`<div>${scoreText(e)} · ${clockText(e.duration)}</div>`:''}${Array.isArray(e.review)?`<details><summary>${L('回看作答','Xem lại bài làm')}</summary>${reviewHtml(e.review)}</details>`:''}</div>`).join(''):noContent(L('暂无学习记录。','Chưa có lịch sử học.'));
  }
  function renderAll(){
    renderWords();renderGrammar();renderPractice();renderExamSetup();renderSession('exam');renderPet();renderDash();
    renderTranslate();renderLessonList();
    injectHeroAnimals();
    if(view==='speak')renderSpeak();
    if(view==='hskk')renderHskk();
    if(view==='me')renderMe();
  }
  // 给各模块 Hero 注入饱满动物头像角标 + 治愈系背景主题
  function injectHeroAnimals(){
    const map={
      words:{img:'panda-words',bg:'cream'},
      grammar:{img:'panda-grammar',bg:'pink'},
      practice:{img:'panda-practice',bg:'meadow'},
      speak:{img:'panda-speak',bg:'sky'},
      hskk:{img:'panda-hskk',bg:'forest'},
      translate:{img:'panda-translate',bg:'sea'},
      lesson:{img:'panda-lesson',bg:'notebook'},
      exam:{img:'panda-exam',bg:'aurora'},
      me:{img:'panda-me',bg:'bamboo'},
    };
    for(const [id,cfg] of Object.entries(map)){
      const sec=document.getElementById(id); if(!sec)continue;
      const hero=sec.querySelector('.hero'); if(!hero)continue;
      hero.setAttribute('data-hero-bg', cfg.bg);
      // 注入半透明遮罩（保证文字在背景图上可读）
      if(!hero.querySelector('.hero-scrim')){
        const scrim=document.createElement('div');
        scrim.className='hero-scrim'; scrim.setAttribute('aria-hidden','true');
        hero.insertBefore(scrim, hero.firstChild);
      }
      if(hero.querySelector('.hero-animal'))continue;
      const img=document.createElement('img');
      img.className='hero-animal';
      img.src=`assets/${cfg.img}.png`;
      img.alt=''; img.setAttribute('aria-hidden','true');
      img.loading='lazy';
      hero.appendChild(img);
    }
    // 给主按钮注入动物爪印角标（可爱化）
    document.querySelectorAll('.primary, .btn-primary').forEach(btn=>{
      if(btn.querySelector('.paw-mark'))return;
      const paw=document.createElementNS('http://www.w3.org/2000/svg','svg');
      paw.setAttribute('class','paw-mark'); paw.setAttribute('viewBox','0 0 64 64'); paw.setAttribute('aria-hidden','true');
      const u=document.createElementNS('http://www.w3.org/2000/svg','use');
      u.setAttribute('href','#paw-print');
      paw.appendChild(u);
      btn.insertBefore(paw, btn.firstChild);
    });
  }
  function setLang(next){
    if(next===lang)return;
    lang=next==='vi'?'vi':'zh';
    try{localStorage.setItem(langKey,lang);}catch{}
    applyStatic();renderAll();
    const toggle=$('lang-toggle');if(toggle)toggle.focus({preventScroll:true});
  }

  for(const id of ['search','status','word-content']) $(id).addEventListener(id==='search'?'input':'change',()=>{resetWords();renderWords();});
  $('history-type').addEventListener('change',renderMe);
  $('exam-start').addEventListener('click',()=>{
    const paper=currentPaper();
    if(paper.kind==='mock')startSession('exam','mixed');
    else if(paper.kind==='speaking')startOfficial('all',true);
    else startOfficial(paper.scope||'all',false);
  });
  $('nav-toggle')?.addEventListener('click',()=>document.body.classList.toggle('nav-open'));
  $('nav-scrim')?.addEventListener('click',()=>document.body.classList.remove('nav-open'));
  $('theme-btn')?.addEventListener('click',()=>{
    const pop=$('theme-pop');if(!pop)return;
    pop.hidden=!pop.hidden;
    $('theme-btn').setAttribute('aria-expanded',String(!pop.hidden));
  });
  document.addEventListener('click',e=>{
    const pop=$('theme-pop');
    if(pop&&!pop.hidden&&!(e.target.closest&&e.target.closest('.theme-wrap'))){pop.hidden=true;$('theme-btn')?.setAttribute('aria-expanded','false');}
  });
  $('course-swap')?.addEventListener('click',()=>{courseIndex=(courseIndex+1)%COURSES.length;renderCourse();});
  const globalSearch=$('global-search');
  if(globalSearch){
    globalSearch.addEventListener('input',()=>{
      const q=globalSearch.value.trim();if(!q)return;
      changeView('words');
      const box=$('search');
      if(box){box.value=q;const ev=document.createEvent('Event');ev.initEvent('input',true,false);box.dispatchEvent(ev);}
    });
    document.addEventListener('keydown',e=>{
      if((e.ctrlKey||e.metaKey)&&String(e.key||'').toLowerCase()==='k'){e.preventDefault();globalSearch.focus();}
    });
  }
  $('lang-toggle').addEventListener('click',()=>setLang(lang==='zh'?'vi':'zh'));
  // AI 助手：右键熊猫唤起菜单，点击跳转到外部 AI 网页（不消耗本站额度）
  const AI_URLS={
    copilot:'https://copilot.microsoft.com',
    chatgpt:'https://chatgpt.com',
    gemini:'https://gemini.google.com',
    deepseek:'https://chat.deepseek.com',
    qianwen:'https://tongyi.aliyun.com/qianwen',
    doubao:'https://www.doubao.com',
    wenxin:'https://yiyan.baidu.com'
  };
  const aiMenu=$('ai-menu'), petEl=$('pet'), petBody=$('pet-body');
  if(aiMenu&&petEl){
    const openAiMenu=(x,y)=>{
      aiMenu.hidden=false;
      // 菜单定位在鼠标附近（右对齐熊猫，若靠近右边缘则调整）
      const mw=aiMenu.offsetWidth||160, mh=aiMenu.offsetHeight||280;
      const px=Math.max(8,Math.min(window.innerWidth-mw-8,x-mw));
      const py=Math.max(8,Math.min(window.innerHeight-mh-8,y-mh));
      aiMenu.style.left=px+'px';aiMenu.style.top=py+'px';
      aiMenu.style.right='auto';aiMenu.style.bottom='auto';
      aiMenu.style.position='fixed';
    };
    const closeAiMenu=()=>{aiMenu.hidden=true;};
    // 右键唤起（阻止浏览器默认右键菜单）
    petBody.addEventListener('contextmenu',e=>{
      e.preventDefault();e.stopPropagation();
      if(aiMenu.hidden){openAiMenu(e.clientX,e.clientY);}else{closeAiMenu();}
    });
    // 点击 AI 项跳转
    aiMenu.addEventListener('click',e=>{
      const item=e.target.closest('.ai-item');if(!item)return;
      const url=AI_URLS[item.dataset.ai];
      if(url)window.open(url,'_blank','noopener');
      closeAiMenu();
    });
    // 点击别处关闭
    document.addEventListener('click',e=>{
      if(aiMenu.hidden)return;
      if(!e.target.closest('.ai-menu')&&!e.target.closest('#pet')){closeAiMenu();}
    });
    document.addEventListener('contextmenu',e=>{
      if(aiMenu.hidden)return;
      if(!e.target.closest('#pet')&&!e.target.closest('.ai-menu')){closeAiMenu();}
    });
  }
  // ===== 站内 AI 对话窗口（用自己的 API key，OpenAI 兼容接口）=====
  const AI_KEY='hsk_ai_config', AI_HISTORY='hsk_ai_history';
  const AI_DEFAULTS={
    deepseek:{base:'https://api.deepseek.com',model:'deepseek-chat'},
    openai:{base:'https://api.openai.com/v1',model:'gpt-4o-mini'},
    qianwen:{base:'https://dashscope.aliyuncs.com/compatible-mode/v1',model:'qwen-plus'},
    custom:{base:'',model:''}
  };
  let aiCfg=(()=>{try{return JSON.parse(localStorage.getItem(AI_KEY)||'null');}catch{return null;}})()||{provider:'deepseek',key:'',base:'',model:''};
  let aiHistory=(()=>{try{const h=JSON.parse(localStorage.getItem(AI_HISTORY)||'null');return Array.isArray(h)?h:[];}catch{return [];}})();
  function aiSaveCfg(){try{localStorage.setItem(AI_KEY,JSON.stringify(aiCfg));}catch{}}
  function aiSaveHistory(){try{localStorage.setItem(AI_HISTORY,JSON.stringify(aiHistory.slice(-40)));}catch{}}
  function aiSetStatus(state){ // state: 'off' | 'on' | 'busy'
    const el=$('ai-status');if(!el)return;
    el.classList.toggle('on',state==='on');
    el.classList.toggle('busy',state==='busy');
    const zh=state==='on'?L('已连接','已连接'):state==='busy'?L('思考中…','思考中…'):L('未连接','未连接');
    const vi=state==='on'?'Đã kết nối':state==='busy'?'Đang suy nghĩ…':'Chưa kết nối';
    el.querySelector('[data-ai-status-zh]').textContent=zh;
    el.querySelector('[data-ai-status-vi]').textContent=vi;
  }
  function aiClearWelcome(){
    const body=$('ai-chat-body');if(!body)return;
    const w=body.querySelector('.ai-welcome');if(w)w.remove();
  }
  function aiAddMsg(role,text){
    const body=$('ai-chat-body');if(!body)return;
    aiClearWelcome();
    const d=document.createElement('div');
    d.className='ai-msg '+(role==='user'?'ai-msg-user':role==='error'?'ai-msg-error':'ai-msg-bot');
    d.textContent=text;
    body.appendChild(d);
    body.scrollTop=body.scrollHeight;
    return d;
  }
  function aiRestoreHistory(){
    const body=$('ai-chat-body');if(!body)return;
    body.querySelectorAll('.ai-msg, .ai-welcome').forEach(m=>m.remove());
    aiHistory.forEach(h=>aiAddMsg(h.role,h.content));
    // 若无历史则显示欢迎页
    if(!aiHistory.length){
      const w=document.createElement('div');
      w.className='ai-welcome';
      w.innerHTML='<div class="ai-welcome-emoji">🐼</div><div class="ai-welcome-title">'+L('你好，我是竹竹 AI 助手！','Xin chào, tôi là trợ lý AI Trúc Trúc!')+'</div><div class="ai-welcome-sub">'+L('可以问我汉语单词、语法、造句、翻译等问题','Có thể hỏi tôi về từ vựng, ngữ pháp, đặt câu, dịch thuật')+'</div><div class="ai-quick">'+[['这个字怎么读？','🔤 查字音'],['帮我用这个词造个句子：','✍️ 造句'],['这句话什么意思？','🌏 翻译'],['请给我讲讲这个语法：','📖 学语法']].map(([q,l])=>'<button type="button" class="ai-quick-chip" data-ai-quick="'+esc(q)+'">'+l+'</button>').join('')+'</div>';
      body.appendChild(w);
    }
  }
  function openAiChat(){
    const chat=$('ai-chat');if(!chat)return;
    chat.hidden=false;
    aiRestoreHistory();
    const cfg=$('ai-chat-settings');if(cfg)cfg.hidden=true;
    aiSetStatus(aiCfg.key?'on':'off');
    setTimeout(()=>{$('ai-input')?.focus();},100);
  }
  function closeAiChat(){const chat=$('ai-chat');if(chat)chat.hidden=true;}
  function fillAiCfg(){
    const prov=$('ai-provider'),base=$('ai-base-url'),model=$('ai-model'),key=$('ai-key-input');
    if(!prov)return;
    prov.value=aiCfg.provider||'deepseek';
    key.value=aiCfg.key||'';
    base.value=aiCfg.base||'';
    model.value=aiCfg.model||'';
    const syncPlaceholder=()=>{
      const def=AI_DEFAULTS[prov.value]||{};
      base.placeholder=def.base?('默认：'+def.base):'API 地址';
      model.placeholder=def.model?('默认：'+def.model):'模型名';
    };
    prov.addEventListener('change',syncPlaceholder);
    syncPlaceholder();
  }
  async function aiSend(){
    const input=$('ai-input');if(!input)return;
    const q=input.value.trim();if(!q)return;
    if(!aiCfg.key){const s=$('ai-chat-settings');if(s)s.hidden=false;fillAiCfg();aiAddMsg('error',L('请先设置 API Key（点 ⚙ 或上方面板填写）。','Hãy cài API Key trước (bấm ⚙ hoặc điền ở bảng trên).'));return;}
    input.value='';input.style.height='auto';
    aiAddMsg('user',q);
    aiHistory.push({role:'user',content:q});
    const typing=aiAddMsg('bot','');
    typing.className='ai-msg ai-msg-bot ai-typing';
    aiSetStatus('busy');
    const sendBtn=$('ai-send');if(sendBtn)sendBtn.disabled=true;
    const def=AI_DEFAULTS[aiCfg.provider]||{};
    const baseUrl=(aiCfg.base||def.base||'https://api.deepseek.com').replace(/\/+$/,'');
    const model=aiCfg.model||def.model||'deepseek-chat';
    const url=baseUrl+(/\/chat\/completions$/.test(baseUrl)?'':'/chat/completions');
    const messages=[
      {role:'system',content:L('你是中文学习助手，帮助越南学生学习汉语。回答要简洁、准确，可适当用拼音和越南语解释。','Bạn là trợ lý học tiếng Trung, giúp học sinh Việt Nam. Trả lời ngắn gọn, chính xác, có thể dùng bính âm và tiếng Việt.')},
      ...aiHistory.slice(-12).map(h=>({role:h.role,content:h.content}))
    ];
    try{
      const res=await fetch(url,{
        method:'POST',
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+aiCfg.key},
        body:JSON.stringify({model,messages,stream:false,temperature:0.7})
      });
      if(!res.ok){
        const err=await res.text().catch(()=>'');
        throw new Error('HTTP '+res.status+' '+err.slice(0,200));
      }
      const data=await res.json();
      const reply=data.choices?.[0]?.message?.content||'';
      if(typing)typing.remove();
      aiAddMsg('bot',reply);
      aiHistory.push({role:'assistant',content:reply});
      aiSaveHistory();
      aiSetStatus('on');
    }catch(err){
      if(typing)typing.remove();
      aiAddMsg('error',L('调用失败：','Gọi lỗi: ')+esc(err.message||err));
      aiSetStatus('off');
    }finally{
      if(sendBtn)sendBtn.disabled=false;
      input.focus();
    }
  }
  // 绑定对话窗事件
  $('ai-chat-close')?.addEventListener('click',closeAiChat);
  $('ai-settings-toggle')?.addEventListener('click',()=>{const s=$('ai-chat-settings');if(s){s.hidden=!s.hidden;if(!s.hidden)fillAiCfg();}});
  $('ai-key-save')?.addEventListener('click',()=>{
    aiCfg={provider:$('ai-provider')?.value||'deepseek',key:$('ai-key-input')?.value.trim()||'',base:$('ai-base-url')?.value.trim()||'',model:$('ai-model')?.value.trim()||''};
    aiSaveCfg();
    const s=$('ai-chat-settings');if(s)s.hidden=true;
    aiSetStatus(aiCfg.key?'on':'off');
    aiAddMsg('bot',L('已保存配置，现在可以问我问题了！','Đã lưu cấu hình, giờ có thể hỏi tôi rồi!'));
  });
  $('ai-send')?.addEventListener('click',aiSend);
  $('ai-input')?.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();aiSend();}});
  // 输入框自动增高
  $('ai-input')?.addEventListener('input',e=>{const t=e.target;t.style.height='auto';t.style.height=Math.min(t.scrollHeight,120)+'px';});
  // 快捷建议 chip
  $('ai-chat-body')?.addEventListener('click',e=>{
    const chip=e.target.closest('.ai-quick-chip');if(!chip)return;
    const q=chip.dataset.aiQuick||'';
    const input=$('ai-input');if(!input)return;
    input.value=q;input.focus();input.style.height='auto';input.style.height=Math.min(input.scrollHeight,120)+'px';
  });
  $('pet-body')?.addEventListener('click',petReact);
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&petRoam)setPetRoam(false);});
  $('pet-hide')?.addEventListener('click',()=>{if(petRoam)setPetRoam(false);petHidden=true;savePet();renderPet();renderPetCard();});
  $('word-area').addEventListener('toggle',e=>{if(e.target.open&&e.target.matches('details[data-detail]')&&!e.target.lastElementChild.hasChildNodes())e.target.lastElementChild.innerHTML=detailWord(listData[Number(e.target.dataset.detail)]);},true);
  $('word-area').addEventListener('click',e=>{
    if(!e.target.closest('[data-flash-card]'))return;
    if(e.target.closest('button,a,summary,details,input,canvas,audio,select,textarea,label'))return;
    advanceFlash();
  });
  $('word-area').addEventListener('keydown',e=>{
    // 闪卡听写输入框里按回车 = 比对
    if(e.key==='Enter'&&e.target.matches?.('[data-fd-input]')){
      e.preventDefault(); flashDictateCheck(e.target.dataset.fdInput); return;
    }
    if(e.key!=='Enter'&&e.key!==' ')return;
    // 输入框/文本域等交互元素内不翻卡（避免打字时误翻）
    if(e.target.closest('button,input,textarea,select,canvas,a,summary,details,label'))return;
    if(!e.target.closest('[data-flash-card]'))return;
    e.preventDefault();advanceFlash();
  });
  let draftTimer;
  document.addEventListener('input',e=>{
    if(e.target.matches('input[data-official-text]')){
      const s=sessions.official;if(!s||s.finished)return;
      s.answers[e.target.dataset.officialText]=e.target.value;saveOfficial();updateOfficialDone();return;
    }
    if(!e.target.matches('textarea[data-response]'))return;const box=e.target.closest('[data-session]'),s=sessions[box.dataset.session];s.answers[s.index]=e.target.value;s.confirm=false;const check=box.querySelector('[data-check]');if(check)check.disabled=!e.target.value.trim();if($('response-count'))$('response-count').textContent=L(`${Array.from(e.target.value.trim()).length} 字符`,`${Array.from(e.target.value.trim()).length} ký tự`);
    if(box.dataset.session==='exam'){
      const num=s.items.filter((_,i)=>answered(s.answers[i])).length;
      const marker=box.querySelector(`.question-nav [data-jump="${s.index}"]`);
      const has=answered(e.target.value);marker?.classList.toggle('answered',has);
      if(marker){marker.textContent=`${s.index+1}${has?' ·':''}`;marker.title=L(`第 ${s.index+1} 题${has?'，已答':'，未答'}${s.flags[s.index]?'，已标记':''}`,`Câu ${s.index+1}${has?', đã làm':', chưa làm'}${s.flags[s.index]?', đã đánh dấu':''}`);}
      if($('pending-count'))$('pending-count').textContent=String(s.items.length-num);
      if($('answered-count'))$('answered-count').textContent=String(num);
      const confirmation=box.querySelector('.section-actions + .notice');if(confirmation)confirmation.hidden=true;
      clearTimeout(draftTimer);draftTimer=setTimeout(()=>{if(!s.finished)draft(s);},250);
    }
  });
  window.addEventListener('pagehide',()=>{const s=sessions.exam;if(s&&!s.finished)draft(s);});
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button');if(!btn||btn.disabled)return;const d=btn.dataset;
    if(d.say!==undefined){
      cancelRead();
      const blk=btn&&btn.closest?btn.closest('[data-read-idx]'):null;
      if(blk)blk.classList.add('reading');
      speak(d.say,()=>{if(blk)blk.classList.remove('reading');});
      return;
    }
    if(d.themeChoice){applyTheme(d.themeChoice);return;}
    if(d.bgToggle!==undefined){bgMotion=!bgMotion;applyBgMotion(true);return;}
    if(d.petChoice){pet=d.petChoice;savePet();renderPet();renderPetCard();return;}
    if(d.petAct){petAct(d.petAct);return;}
    if(d.petCare){careAction(d.petCare);return;}
    if(d.petExport!==undefined){
      const p3=window.HSK_PET3D;
      if(!p3||!p3.exportGLB){petSay(L('当前浏览器不支持 3D 导出','Trình duyệt không hỗ trợ xuất 3D'));return;}
      const label=btn?btn.textContent:'';
      if(btn){btn.disabled=true;btn.textContent=L('导出中…','Đang xuất…');}
      p3.exportGLB().then(b64=>{
        const bin=atob(b64),arr=new Uint8Array(bin.length);
        for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
        const url=URL.createObjectURL(new Blob([arr],{type:'model/gltf-binary'}));
        const a=document.createElement('a');
        a.href=url;a.download='hsk-pet-'+pet+'.glb';
        document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),1200);
        setTimeout(()=>URL.revokeObjectURL(url),5000);
        petSay(L('已导出 .glb，可拖进 Blender 继续做骨骼～','Đã xuất .glb, kéo vào Blender để rig tiếp~'));
      }).catch(()=>petSay(L('导出失败，请刷新后重试','Xuất thất bại, hãy tải lại trang')))
        .finally(()=>{if(btn){btn.disabled=false;btn.textContent=label;}});
      return;
    }
    if(d.petRoam!==undefined){setPetRoam(!petRoam);return;}
    if(d.petShow!==undefined){if(petRoam)setPetRoam(false);petHidden=!petHidden;savePet();renderPet();renderPetCard();return;}
    if(d.writeClear!==undefined){
      const box=btn.closest('.write-panel, .flip-face, .speak-grid'),c=box?.querySelector('canvas'),ctx=c?.getContext?.('2d');
      if(ctx)ctx.clearRect(0,0,c.width,c.height);
      return;
    }
    if(d.writeGhostToggle!==undefined){
      const box=btn.closest('.write-panel, .flip-face, .speak-grid'),g=box?.querySelector('.write-ghost');
      if(g){const off=g.style.opacity==='0';g.style.opacity=off?'':'0';btn.setAttribute('aria-pressed',String(off));btn.textContent=off?L('显示范字','Hiện chữ mẫu'):L('隐藏范字','Ẩn chữ mẫu');}
      return;
    }
    if(d.speakMode){
      if(d.speakMode!==speakMode){speakMode=d.speakMode;speakRevealed=false;renderSpeak();if(speakMode==='listen')setTimeout(()=>speak(speakItem?.zh||''),150);}
      return;
    }
    if(d.speakPlay!==undefined){speak(speakItem?.zh||'');return;}
    if(d.speakReveal!==undefined){
      speakRevealed=true;
      $('speak-area')?.querySelector('[data-speak-text]')?.classList.remove('blurred');
      btn.hidden=true;return;
    }
    if(d.speakNext!==undefined){nextSpeakItem();return;}
    if(d.speakMic!==undefined){primeMic();return;}
    if(d.speakRecord!==undefined){startSpeakListening();return;}
    if(d.speakStop!==undefined){stopSpeakListening();return;}
    if(d.speakCheck!==undefined){checkSpeakInput();return;}
    if(d.startPractice){changeView('practice');startSession('practice',d.startPractice);return;}
    if(d.view){if(d.view!=='speak'&&speakRecording)stopSpeakListening();changeView(d.view);return;}
    if(d.examPaper){
      if(d.examPaper===examPaper)return;
      if(examRunning()&&!window.confirm(L('当前还有未交的卷，切换会保留进度但先离开本题。继续？','Còn bài chưa nộp; chuyển đề sẽ giữ tiến độ nhưng rời khỏi bài này. Tiếp tục?')))return;
      examPaper=d.examPaper;
      renderExamSetup();renderSession('exam');return;
    }
    if(d.officialPick!==undefined){
      const s=sessions.official;if(!s||s.finished)return;
      s.answers[d.officialPick]=d.value;saveOfficial();
      const row=btn.closest('[data-official-row]');
      row.querySelectorAll('[data-official-pick]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===d.value)));
      updateOfficialDone();return;
    }
    if(d.officialSubmit!==undefined){finishOfficial(false);return;}
    if(d.officialEnd!==undefined){
      const running=sessions.official&&!sessions.official.finished;
      if(running&&!window.confirm(L('放弃后本次作答将清除，确定吗？','Bỏ bài này sẽ xoá bài đang làm. Chắc chắn?')))return;
      sessions.official=null;saveOfficial();renderExamSetup();renderOfficial();return;
    }
    if(d.paper){examPaper=d.paper;if(sessions.exam?.finished)sessions.exam=null;renderExamSetup();renderSession('exam');return;}
    if(d.retryLevel){lv.practice=d.retryLevel;sessions.practice=practicesByLevel.get(lv.practice)||null;changeView('practice');renderPractice();startSession('practice','mistakes');return;}
    if(d.level){
      if(lv[d.module]===d.level)return;
      lv[d.module]=d.level;
      if(d.module==='words'){resetWords();writeState={mode:wordMode,pool:[],idx:0,status:'',revealed:false};renderWords();}
      if(d.module==='grammar')renderGrammar();
      if(d.module==='practice'){sessions.practice=practicesByLevel.get(d.level)||null;renderPractice();}
      if(d.module==='speak'){speakItem=null;speakRevealed=false;renderSpeak();}
      if(d.module==='hskk')renderHskk();
      if(d.module==='translate'){trState={idx:0,pool:[],poolKey:'',status:'',revealed:false};renderTranslate();}
      if(d.module==='exam'){if(sessions.exam?.finished)sessions.exam=null;renderExamSetup();renderSession('exam');}
      return;
    }
    if(d.wordOrder!==undefined){wordOrder=wordOrder==='random'?'data':'random';try{localStorage.setItem(orderKey,wordOrder);}catch{}orderedData=wordOrder==='random'?shuffle(listData):listData;resetWords();renderWords();return;}
    if(d.mode){if(d.mode!==wordMode){wordMode=d.mode;resetWords();writeState={mode:d.mode,pool:[],idx:0,status:'',revealed:false};renderWords();}return;}
    // ===== 听写 =====
    if(d.writeCheck!==undefined){writeCheck();return;}
    if(d.writeNext!==undefined){writeNext();return;}
    if(d.writeReveal!==undefined){writeReveal();return;}
    if(d.writeSkip!==undefined){writeSkip();return;}
    // ===== 翻译 =====
    if(d.trType){trSetType(d.trType);return;}
    if(d.trDirToggle!==undefined){trToggleDir();return;}
    if(d.trCheck!==undefined){trCheck();return;}
    if(d.trNext!==undefined){trNext();return;}
    if(d.trSay!==undefined){const v=trState.pool[trState.idx];if(v)speak(trDir==='zh2vi'?v.han:v.vi);return;}
    if(d.trSkip!==undefined){trSkip();return;}
    // ===== 课文 =====
    if(d.lessonCat){if(d.lessonCat!==lessonCat){lessonCat=d.lessonCat;renderLessonList();}return;}
    if(d.lessonOpen){renderLesson(d.lessonOpen);return;}
    if(d.lessonBack!==undefined){renderLessonList();return;}
    if(d.lessonRead!==undefined){
      const x=lessons.find(t=>t.id===currentLessonId);if(!x)return;
      if(readingSeq){cancelRead();const b=document.querySelector('[data-lesson-read]');if(b)b.textContent=L('🔊 朗读全文','🔊 Đọc cả bài');return;}
      speakSeq(lessonReadTexts(x));return;
    }
    if(d.lessonLayout){
      if(d.lessonLayout!==lessonLayout){lessonLayout=d.lessonLayout==='line'?'line':'para';try{localStorage.setItem(LAYOUT_KEY,lessonLayout);}catch{}cancelRead();if(currentLessonId)renderLesson(currentLessonId);}
      return;
    }
    if(d.readRate){
      const r=Number(d.readRate);if(r>=.5&&r<=1.5){readRate=r;try{localStorage.setItem('hsk_read_rate',String(r));}catch{}}
      document.querySelectorAll('[data-read-rate]').forEach(b=>b.setAttribute('aria-pressed',String(Math.abs(Number(b.dataset.readRate)-readRate)<0.02)));
      const cur=lessons.find(t=>t.id===currentLessonId);if(cur&&readingSeq)speakSeq(lessonReadTexts(cur));
      return;
    }
    if(d.lessonAnnot!==undefined){
      const box=$('lesson-area')?.querySelector('.lesson-annotate');if(!box)return;
      const hidden=box.dataset.hidden!=='1'; box.dataset.hidden=hidden?'1':'0';
      btn.setAttribute('aria-pressed',String(!hidden)); btn.textContent=hidden?L('显示注释','Hiện chú thích'):L('隐藏注释','Ẩn chú thích');
      try{localStorage.setItem('hsk_lesson_annot',hidden?'0':'1');}catch{}
      return;
    }
    // ===== HSKK =====
    if(d.hskkRec!==undefined){toggleHskkRec(btn);return;}
    if(d.hskkShowRef!==undefined){const box=document.querySelector(`[data-hskk-ref-box="${d.hskkShowRef}"]`);if(box){box.hidden=!box.hidden;}return;}
    // ===== 课文跟读比对 =====
    if(d.lessonFollow!==undefined){toggleLessonFollow(btn);return;}
    if(d.step){if(wordMode==='flash'){flashIndex+=Number(d.step);flashStage=0;flashCharIndex=0;}else listPage+=Number(d.step);relatedId=null;renderWords();return;}
    if(d.flip!==undefined){advanceFlash();$('word-area').querySelector('[data-flip]')?.focus();return;}
    if(d.strokeReplay!==undefined){startStrokeAnimation();return;}
    if(d.strokeSpeed!==undefined){const v=Number(d.strokeSpeed);if(v&&v!==strokeSpeed){strokeSpeed=v;try{localStorage.setItem('hsk_stroke_speed',String(v));}catch{}$('word-area')?.querySelectorAll('[data-stroke-speed]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.strokeSpeed)===v)));startStrokeAnimation();}return;}
    if(d.related!==undefined){relatedId=Number(d.related);renderWords();$('linked-word')?.scrollIntoView({block:'nearest'});return;}
    if(d.closeRelated!==undefined){relatedId=null;renderWords();return;}
    if(d.fdCheck!==undefined){flashDictateCheck(d.fdCheck);return;}
    if(d.charPick!==undefined){flashCharIndex=Number(d.charPick);renderWords();setupFlashWriter();startStrokeAnimation();return;}
    if(d.master!==undefined){
      const v=listData[Number(d.master)], already=master.has(v.w);if(already)master.delete(v.w);else master.add(v.w);
      log({module:'words',level:v.level,han:v.han,action:already?'remove':'add'});
      const open=[...$('word-area').querySelectorAll('details[data-detail][open]')].map(x=>x.dataset.detail);
      renderWords();renderDash();open.forEach(id=>{const detail=$('word-area').querySelector(`details[data-detail="${id}"]`);if(detail)detail.open=true;});
      $('word-area').querySelector(`[data-master="${v.id}"]`)?.focus({preventScroll:true});return;
    }
    if(d.lesson){
      const g=book.grammar.find(x=>String(x.id)===d.lesson), box=btn.closest('[data-lesson-box]'), correct=d.answer===g.answer;
      const status=box.querySelector('[role=status]');status.className=correct?'good':'bad';
      status.textContent=correct?L('正确，已记录本课完成。','Đúng, đã ghi nhận hoàn thành bài học.'):L(`再试一次。${g.zh}`,`Thử lại. ${g.vi}`);
      if(correct&&!doneLessons.has(g.id)){
        doneLessons.add(g.id);log({module:'grammar',level:g.level,name:g.title});
        const list=book.grammar.filter(x=>x.level===g.level);
        if($('grammar-progress'))$('grammar-progress').textContent=L(`已完成 ${list.filter(x=>doneLessons.has(x.id)).length}/${list.length}`,`Đã học ${list.filter(x=>doneLessons.has(x.id)).length}/${list.length}`);
        const span=document.createElement('span');span.className='badge';span.textContent=L('已学完','Đã học');box.closest('details').querySelector('summary').append(span);
      }return;
    }
    if(d.practice){startSession('practice',d.practice);return;}
    if(d.end){sessions[d.end]=null;if(d.end==='exam')renderExamSetup();else practicesByLevel.delete(lv.practice);renderSession(d.end);return;}
    const sessionBox=btn.closest('[data-session]');if(!sessionBox)return;
    const module=sessionBox.dataset.session, s=sessions[module];if(!s||s.finished)return;const q=s.items[s.index];
    if(module==='exam'&&Date.now()>=s.deadline){finish(module,true);return;}
    if(d.play!==undefined){
      if(!window.speechSynthesis||typeof SpeechSynthesisUtterance==='undefined'){speak(q.material);return;}
      const group=s.items.map((x,i)=>x.type==='listen'&&x.material===q.material?i:-1).filter(i=>i>=0);
      if(module==='exam'&&(s.plays[s.index]||0)>=2)return;
      if(module==='exam'){const n=(s.plays[s.index]||0)+1;group.forEach(i=>{s.plays[i]=n;});btn.disabled=n>=2;btn.textContent=`${L('播放听力','Phát bài nghe')}（${n}/2）`;draft(s);}
      speak(q.material);return;
    }
    if(d.choice!==undefined){s.answers[s.index]=q.options[Number(d.choice)];s.confirm=false;}
    else if(d.token!==undefined){const i=Number(d.token), seq=s.orders[s.index]||[];if(!seq.includes(i))seq.push(i);s.orders[s.index]=seq;if(seq.length===q.tokens.length)s.answers[s.index]=seq.map(k=>q.tokens[k]).join('');else delete s.answers[s.index];s.confirm=false;}
    else if(d.resetOrder!==undefined){delete s.orders[s.index];delete s.answers[s.index];s.confirm=false;}
    else if(d.flag!==undefined){s.flags[s.index]=!s.flags[s.index];s.confirm=false;}
    else if(d.spoken!==undefined){s.answers[s.index]=!s.answers[s.index];s.confirm=false;}
    else if(d.check!==undefined){if(!answered(s.answers[s.index]))return;s.checked[s.index]=true;}
    else if(d.skip!==undefined){delete s.answers[s.index];s.checked[s.index]=true;}
    else if(d.question){s.index=Math.max(0,Math.min(s.items.length-1,s.index+Number(d.question)));s.confirm=false;}
    else if(d.jump!==undefined){s.index=Number(d.jump);s.confirm=false;}
    else if(d.submit!==undefined){
      if(module==='exam'&&!s.confirm){s.confirm=true;renderSession(module);return;}
      finish(module);return;
    } else return;
    if(module==='exam')draft(s);
    renderSession(module);
  });
  function updateOfficialDone(){
    const s=sessions.official;
    if(!s||s.finished||s.speaking)return;
    const pack=officialPack(s.level);
    if(!pack)return;
    const total=scopeItems(pack,s.scope||'all').length;
    const done=Object.values(s.answers).filter(answered).length;
    const el=$('official-done');
    if(el)el.textContent=L(`已作答 ${done} / ${total}`,`Đã làm ${done} / ${total}`);
  }
  setInterval(()=>{
    const off=sessions.official;
    if(off&&!off.finished){
      const left=Math.ceil((off.deadline-Date.now())/1000);
      if(left<=0){finishOfficial(true);return;}
      if($('otimer'))$('otimer').textContent=`${clockText(left)} · ${L('剩余','còn lại')}`;
      return;
    }
    const s=sessions.exam;if(!s||s.finished)return;
    const seconds=Math.ceil((s.deadline-Date.now())/1000);
    if(seconds<=0){finish('exam',true);return;}
    if($('timer'))$('timer').textContent=`${clockText(seconds)} · ${L('剩余','còn lại')}`;
  },500);

  applyStatic();
  renderAll();
  changeView('home');
  syncMicState();
  if(petRoam)setPetRoam(true,true);
  else applyPetPos();
  window.addEventListener('load',()=>{if(!petRoam)applyPetPos();});
  if(sessions.exam&&Date.now()>=sessions.exam.deadline)finish('exam',true);
})();
