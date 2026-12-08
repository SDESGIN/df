/* MACALORANT - Tutorial de primeiro acesso v1.0
   Complemento isolado: nao altera funcionalidades, rotas nem dados da arena.
   Instale com: <script src="/tutorial.js" defer></script>
*/
(() => {
  'use strict';
  if (window.MacalorantTutorial) return;
  const STORAGE_KEY = 'macalorant:onboarding:completed:v1';
  const storageKey = () => `${STORAGE_KEY}:${document.documentElement.getAttribute('data-macalorant-user') || 'anon'}`;
  const STEPS = [
    {
      title: 'Boas-vindas à Macalorant',
      eyebrow: 'SUA ARENA, SUAS REGRAS',
      text: 'Aqui você encontra jogadores, organiza partidas de VALORANT e acompanha sua evolução na comunidade. Este guia é rápido e opcional.',
      match: []
    },
    {
      title: 'Encontre uma sala',
      eyebrow: 'LOBBYS',
      text: 'Abra Lobbys para ver salas disponíveis. Confira o formato (1v1 a 5v5), vagas, regras e condições de entrada antes de participar.',
      match: ['lobbys', 'lobbies', 'salas disponíveis', 'salas abertas']
    },
    {
      title: 'Crie seu próprio lobby',
      eyebrow: 'CRIAR SALA',
      text: 'Em Criar Sala você escolhe o modo e organiza os participantes. Depois, compartilhe a sala para que outros jogadores entrem.',
      match: ['criar sala', 'nova sala']
    },
    {
      title: 'Combine a partida',
      eyebrow: 'TIMES E CHAT',
      text: 'Dentro do lobby, entre no time vermelho ou azul quando houver vaga. Use o chat para combinar o código da partida no VALORANT, o mapa e as regras. O site não cria automaticamente uma sala dentro do jogo.',
      match: ['lobbys', 'lobbies', 'partidas']
    },
    {
      title: 'Entenda o Ranked',
      eyebrow: 'SISTEMA DE RANQUES',
      text: 'Os ranques vão de Recruta a Rei da Selva. Na progressão da comunidade, uma vitória soma 15%, uma derrota reduz 10% e 100% completa o avanço. Não é o ranque oficial da Riot.',
      match: ['ranked']
    },
    {
      title: 'Resgate o Passe grátis',
      eyebrow: 'RECOMPENSAS',
      text: 'Todo dia há uma recompensa para resgatar: 100 moedas, título Expert, 200 moedas, título Aimbot e 300 moedas. Depois do quinto dia resgatado, o ciclo recomeça.',
      match: ['passe']
    },
    {
      title: 'Acompanhe a classificação',
      eyebrow: 'RANKING',
      text: 'Na tabela de Ranking você acompanha jogadores com mais progresso e vitórias confirmadas dentro da Macalorant.',
      match: ['ranking', 'classificação', 'classificacao']
    },
    {
      title: 'Jogue com sua equipe',
      eyebrow: 'EQUIPES E CAMPEONATOS',
      text: 'Crie ou participe de uma equipe para disputar campeonatos. Os eventos são criados e administrados pela equipe da Macalorant.',
      match: ['equipes', 'campeonatos']
    },
    {
      title: 'Tudo pronto. Boa partida!',
      eyebrow: 'FIM DO GUIA',
      text: 'Agora é com você! Use o botão “Como usar” no canto da tela sempre que quiser rever este tutorial.',
      match: []
    }
  ];
  let opened = false;
  let step = 0;
  let rendered = false;
  let scanTimeout = null;
  let lastFocus = null;
  let host, shadow, screen, modal, launcher, spot, scrim, prevBtn, nextBtn, skipBtn;
  const storage = {
    read() { try { return localStorage.getItem(storageKey()) === 'yes'; } catch { return false; } },
    done() { try { localStorage.setItem(storageKey(), 'yes'); } catch {} },
    reset() { try { localStorage.removeItem(storageKey()); } catch {} }
  };
  const normalize = value => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const visible = node => {
    const rect = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    return rect.width > 12 && rect.height > 12 && style.display !== 'none' && style.visibility !== 'hidden';
  };
  const candidates = () => Array.from(document.querySelectorAll(`aside a, aside button, nav a, nav button, [role="navigation"] a, [role="navigation"] button, .sidebar a, .sidebar button, [data-nav], [data-page], [class*="nav"] a, [class*="nav"] button, [class*="side"] a, [class*="side"] button`));
  function findTarget(names) {
    if (!names.length) return null;
    const available = candidates().filter(node => !host?.contains(node) && visible(node));
    for (const name of names) {
      const wanted = normalize(name);
      const exact = available.find(node => normalize(node.textContent) === wanted || normalize(node.getAttribute('aria-label')) === wanted);
      if (exact) return exact;
      const partial = available.find(node => normalize(node.textContent).includes(wanted) || normalize(node.getAttribute('aria-label')).includes(wanted));
      if (partial) return partial;
    }
    return null;
  }
  function arenaReady() {
    if (document.documentElement.hasAttribute('data-macalorant-tutorial-demo')) return true;
    const all = candidates().filter(visible).map(n => normalize(`${n.textContent || ''} ${n.getAttribute('aria-label') || ''}`));
    const labels = ['lobbys','lobbies','criar sala','ranked','passe','equipes','ranking','campeonatos'];
    const count = labels.filter(label => all.some(t => t.includes(label))).length;
    return count >= 3;
  }
  function button(label, cls, text) { return `<button type="button" class="${cls}" aria-label="${label}">${text}</button>`; }
  function ensureUI() {
    if (rendered || !document.body) return;
    rendered = true;
    host = document.createElement('div');
    host.id = 'macalorant-tour-root';
    host.setAttribute('data-macalorant-tutorial', 'true');
    shadow = host.attachShadow({mode:'open'});
    shadow.innerHTML = `
      <style>
      :host{all:initial;position:fixed;inset:0;z-index:2147483640;pointer-events:none;font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}
      *{box-sizing:border-box}
      #launcher{position:fixed;right:22px;bottom:24px;pointer-events:auto;display:flex;align-items:center;gap:9px;background:#17191f;color:#fff;border:1px solid #e12142;border-radius:999px;padding:12px 16px;font-family:inherit;font-weight:700;font-size:13px;line-height:1.1;box-shadow:0 12px 30px #0007;cursor:pointer;transition:background .15s,transform .15s}
      #launcher:hover{background:#27272e;transform:translateY(-2px)}
      #launcher svg{width:16px;height:16px;stroke:#ff3455;fill:none;stroke-width:2}
      #screen{display:none;position:fixed;inset:0;pointer-events:auto}
      #scrim{position:absolute;inset:0;background:rgba(0,0,0,.74)}
      #spot{display:none;position:absolute;border:2px solid #f52c4c;border-radius:13px;box-shadow:0 0 0 100vmax rgba(0,0,0,.75),0 0 0 5px rgba(245,44,76,.15);pointer-events:none}
      #modal{position:absolute;bottom:35px;right:35px;width:min(435px,calc(100vw - 30px));max-height:calc(100dvh - 38px);overflow-y:auto;background:#121319;color:#f7f8fa;border:1px solid #393a42;border-radius:19px;padding:27px;box-shadow:0 24px 90px #000b}
      .top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}
      .eyebrow{font-size:10px;font-weight:800;letter-spacing:1.7px;color:#fa4160}
      .counter{font:600 12px/1.3 inherit;color:#a7a9b5;white-space:nowrap}
      .progress{height:4px;background:#32333b;border-radius:99px;overflow:hidden;margin-bottom:23px}
      #fill{background:#ee2345;height:100%;width:10%;border-radius:99px;transition:width .22s ease}
      h2{font-size:26px;font-weight:800;letter-spacing:-.6px;line-height:1.15;margin:0 0 13px;color:#fff}
      p{font-size:14px;line-height:1.75;color:#bfc0c9;margin:0 0 25px}
      .actions{display:flex;align-items:center;gap:9px;justify-content:space-between;flex-wrap:wrap}
      .actionright{display:flex;gap:9px;margin-left:auto}
      button{font-family:inherit;cursor:pointer;transition:background .15s,border-color .15s}
      #skip{border:0;background:none;color:#aeb0bc;padding:10px 0;font-size:12px;font-weight:700}
      #skip:hover{color:#fff}
      #prev,#next{border-radius:9px;min-height:42px;padding:0 16px;font-size:13px;font-weight:750}
      #prev{color:#e4e5e9;background:#25262d;border:1px solid #454650}
      #prev:hover{background:#30313b}
      #next{color:#fff;background:#e92347;border:1px solid #e92347}
      #next:hover{background:#c91537}
      #prev:disabled{opacity:.4;cursor:default}
      button:focus-visible{outline:3px solid #fff;outline-offset:3px}
      @media(max-width:650px){#modal{left:14px;right:14px;bottom:90px;width:auto;max-height:calc(100dvh - 104px);padding:22px}h2{font-size:23px}p{font-size:13px;margin-bottom:19px}#launcher{right:15px;bottom:84px;padding:11px 13px}}
      @media(prefers-reduced-motion:reduce){*,*:before,*:after{transition:none!important}}
      </style>
      <button type="button" id="launcher" style="display:none" title="Rever tutorial"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.9.8c0 2-3 2.2-3 4.2"/><path d="M12 17.5h.01"/></svg>Como usar</button>
      <div id="screen" role="presentation">
        <div id="scrim"></div><div id="spot" aria-hidden="true"></div>
        <section id="modal" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text">
          <div class="top"><span class="eyebrow" id="eyebrow"></span><span class="counter" id="counter"></span></div>
          <div class="progress"><div id="fill"></div></div>
          <h2 id="tour-title"></h2><p id="tour-text"></p>
          <div class="actions"><button type="button" id="skip">Pular tutorial</button><div class="actionright"><button type="button" id="prev">Voltar</button><button type="button" id="next">Próximo</button></div></div>
        </section>
      </div>`;
    document.body.append(host);
    screen = shadow.getElementById('screen');
    modal = shadow.getElementById('modal');
    launcher = shadow.getElementById('launcher');
    spot = shadow.getElementById('spot');
    scrim = shadow.getElementById('scrim');
    prevBtn = shadow.getElementById('prev');
    nextBtn = shadow.getElementById('next');
    skipBtn = shadow.getElementById('skip');
    launcher.addEventListener('click', () => open(0));
    prevBtn.addEventListener('click', () => renderStep(Math.max(0,step-1)));
    nextBtn.addEventListener('click', () => step === STEPS.length-1 ? finish() : renderStep(step+1));
    skipBtn.addEventListener('click', finish);
    window.addEventListener('resize', placeSpot, {passive:true});
    window.addEventListener('scroll', placeSpot, {passive:true, capture:true});
    document.addEventListener('keydown', keyboard, true);
  }
  function placeSpot() {
    if (!opened || !spot || !scrim) return;
    const target = findTarget(STEPS[step].match);
    if (!target) {spot.style.display='none';scrim.style.display='block';return;}
    const r = target.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) {spot.style.display='none';scrim.style.display='block';return;}
    const pad=6;
    spot.style.display='block';
    scrim.style.display='none';
    spot.style.left=`${Math.max(2,r.left-pad)}px`;
    spot.style.top=`${Math.max(2,r.top-pad)}px`;
    spot.style.width=`${Math.min(innerWidth-4,r.width+pad*2)}px`;
    spot.style.height=`${r.height+pad*2}px`;
  }
  function renderStep(index) {
    if (!rendered) ensureUI();
    step = index;
    const s=STEPS[step];
    shadow.getElementById('eyebrow').textContent=s.eyebrow;
    shadow.getElementById('counter').textContent=`${step+1} / ${STEPS.length}`;
    shadow.getElementById('tour-title').textContent=s.title;
    shadow.getElementById('tour-text').textContent=s.text;
    shadow.getElementById('fill').style.width=`${(step+1)/STEPS.length*100}%`;
    prevBtn.disabled=step===0;
    nextBtn.textContent=step===STEPS.length-1?'Concluir':'Próximo';
    placeSpot();
    nextBtn.focus({preventScroll:true});
  }
  function open(index=0) {
    ensureUI();
    if (!rendered || !arenaReady()) return false;
    lastFocus = shadow.activeElement || document.activeElement;
    opened=true;
    screen.style.display='block';
    launcher.style.display='none';
    renderStep(Math.min(STEPS.length-1, Math.max(0, index)));
    return true;
  }
  function finish() {
    storage.done();opened=false;
    if (screen) screen.style.display='none';
    if (launcher) {launcher.style.display='flex';launcher.focus({preventScroll:true});}
    if (lastFocus && lastFocus !== document.body && lastFocus.isConnected && lastFocus !== launcher) {
      // Keep keyboard focus on the "Como usar" button, which stays accessible.
    }
  }
  function keyboard(e) {
    if (!opened) return;
    if (e.key==='Escape') {e.preventDefault();finish();return;}
    if (e.key==='ArrowRight') {e.preventDefault();step===STEPS.length-1?finish():renderStep(step+1);return;}
    if (e.key==='ArrowLeft') {e.preventDefault();renderStep(Math.max(0,step-1));return;}
    if (e.key==='Tab') {
      const tabbable=[skipBtn,prevBtn,nextBtn].filter(btn=>!btn.disabled);
      const current=tabbable.indexOf(shadow.activeElement);
      e.preventDefault();tabbable[(current+(e.shiftKey?-1:1)+tabbable.length)%tabbable.length].focus();
    }
  }
  function scan() {
    scanTimeout=null;
    if (!document.body) return;
    if (!arenaReady()) {
      if (rendered) { launcher.style.display='none'; screen.style.display='none'; opened=false; }
      return;
    }
    ensureUI();
    if (!opened && launcher.style.display!=='flex' && storage.read()) launcher.style.display='flex';
    if (!opened && !storage.read()) open(0);
  }
  function requestScan() {
    if (scanTimeout!==null) return;
    scanTimeout=window.setTimeout(scan,350);
  }
  function start() {
    requestScan();
    new MutationObserver(mutations => {
      if (mutations.every(m=>host && host.contains(m.target))) return;
      requestScan();
    }).observe(document.body,{childList:true,subtree:true});
  }
  window.MacalorantTutorial={open:()=>open(0),reset:()=>{storage.reset();return open(0);},version:'1.0.0'};
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
