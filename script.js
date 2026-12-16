(() => {
  // Libro automático: se abre al cargar y avanza cada 5 segundos.
  const pages = [...document.querySelectorAll('.page')];
  const controls = document.getElementById('bookControls');
  const prev = document.getElementById('prevPage');
  const next = document.getElementById('nextPage');
  const indicator = document.getElementById('pageIndicator');
  const hint = document.getElementById('readingHint');
  const toggleAuto = document.getElementById('toggleAuto');
  let current = 0, busy = false, autoEnabled = true, autoTimer = null;
  const names = ['Portada', 'Nuestra invitación', 'Detalles del evento', 'Confirmación'];

  function updateControls() {
    controls.hidden = current === 0;
    prev.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    indicator.textContent = `${names[current]} · ${current}/${pages.length - 1}`;
    toggleAuto.innerHTML = autoEnabled ? 'Ⅱ <span>Pausar</span>' : '▶ <span>Continuar</span>';
    toggleAuto.setAttribute('aria-pressed', String(autoEnabled));
    hint.textContent = current === pages.length - 1
      ? 'Has llegado al final de la invitación. ¡Feliz Año Nuevo!'
      : (autoEnabled ? 'Las páginas avanzan automáticamente · Puedes pausar cuando quieras' : 'Pulsa Continuar o usa las flechas para pasar las páginas');
  }

  function stopAutoplay() {
    if (autoTimer) window.clearInterval(autoTimer);
    autoTimer = null;
  }
  function startAutoplay() {
    stopAutoplay();
    if (!autoEnabled || current >= pages.length - 1) return;
    autoTimer = window.setInterval(() => {
      if (!busy && !document.hidden && !document.getElementById('modal').classList.contains('open')) {
        if (current < pages.length - 1) renderPage(current + 1);
        else { autoEnabled = false; stopAutoplay(); updateControls(); }
      }
    }, 5000);
  }
  function renderPage(target) {
    if (busy || target < 0 || target >= pages.length || target === current) return;
    busy = true;
    const oldPage = pages[current], newPage = pages[target];
    oldPage.classList.remove('active'); oldPage.classList.add('turning-out');
    oldPage.setAttribute('aria-hidden', 'true');
    newPage.classList.add('active', 'turning-in'); newPage.setAttribute('aria-hidden', 'false');
    current = target; updateControls();
    window.setTimeout(() => {
      oldPage.classList.remove('turning-out'); newPage.classList.remove('turning-in'); busy = false;
      if (current === pages.length - 1) { autoEnabled = false; stopAutoplay(); updateControls(); }
    }, 740);
  }

  document.getElementById('openBook').addEventListener('click', () => { renderPage(1); startAutoplay(); });
  prev.addEventListener('click', () => { renderPage(current - 1); startAutoplay(); });
  next.addEventListener('click', () => { renderPage(current + 1); startAutoplay(); });
  toggleAuto.addEventListener('click', () => {
    autoEnabled = !autoEnabled;
    if (autoEnabled) startAutoplay(); else stopAutoplay();
    updateControls();
  });
  document.addEventListener('keydown', e => {
    if (document.getElementById('modal').classList.contains('open')) return;
    if (e.key === 'ArrowRight') { renderPage(current + 1); startAutoplay(); }
    if (e.key === 'ArrowLeft') { renderPage(current - 1); startAutoplay(); }
  });
  let touchStartX = 0;
  document.getElementById('book').addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; }, {passive:true});
  document.getElementById('book').addEventListener('touchend', e => {
    const delta = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(delta) > 55 && current > 0) { renderPage(current + (delta < 0 ? 1 : -1)); startAutoplay(); }
  }, {passive:true});
  // Abre el libro solo tras un breve momento para que se aprecie la portada.
  window.setTimeout(() => {
    if (current === 0) { renderPage(1); startAutoplay(); }
  }, 1800);

  // Chispas doradas: cursor en ordenador y toque en pantalla táctil.
  const canvas = document.getElementById('sparkCanvas'), ctx = canvas.getContext('2d');
  let width, height, particles = [], fireworks = [], enabled = true, lastPointer = 0;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = width * dpr; canvas.height = height * dpr;
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize); resize();
  class Spark {
    constructor(x,y,power=1){this.x=x;this.y=y;const a=Math.random()*Math.PI*2,s=(Math.random()*2.7+.5)*power;this.vx=Math.cos(a)*s;this.vy=Math.sin(a)*s-.6;this.life=1;this.decay=.014+Math.random()*.025;this.size=Math.random()*2.2+.6;this.hue=35+Math.random()*20;}
    update(){this.x+=this.vx;this.y+=this.vy;this.vy+=.035;this.vx*=.985;this.life-=this.decay;}
    draw(){ctx.globalAlpha=Math.max(0,this.life);ctx.fillStyle=`hsl(${this.hue},95%,${65+Math.random()*20}%)`;ctx.shadowBlur=12;ctx.shadowColor='#f6c66d';ctx.beginPath();ctx.arc(this.x,this.y,this.size,0,Math.PI*2);ctx.fill();}
  }
  class Firework {
    constructor(){this.x=Math.random()*width;this.y=height*(.12+Math.random()*.42);this.radius=0;this.max=22+Math.random()*35;this.hue=35+Math.random()*22;}
    update(){this.radius+=1.5;if(this.radius>this.max)return false;for(let i=0;i<2;i++){const a=Math.random()*Math.PI*2,p=new Spark(this.x+Math.cos(a)*this.radius,this.y+Math.sin(a)*this.radius,.45);p.hue=this.hue;p.life=.7;particles.push(p);}return true;}
  }
  function burst(x,y,count=18,power=1){if(!enabled)return;for(let i=0;i<count;i++)particles.push(new Spark(x,y,power));}
  function animate(){ctx.clearRect(0,0,width,height);if(enabled&&Math.random()<.012)fireworks.push(new Firework());fireworks=fireworks.filter(f=>f.update());particles=particles.filter(p=>p.life>0);particles.forEach(p=>{p.update();p.draw();});ctx.globalAlpha=1;ctx.shadowBlur=0;requestAnimationFrame(animate);}
  animate();
  window.addEventListener('pointermove',e=>{const now=performance.now();if(now-lastPointer>22){burst(e.clientX,e.clientY,3,.55);lastPointer=now;}});
  window.addEventListener('pointerdown',e=>burst(e.clientX,e.clientY,24,1.2));
  // En móviles, reduce la frecuencia de partículas para cuidar batería y rendimiento.
  if (matchMedia('(pointer:coarse)').matches) { const original = burst; window.addEventListener('touchmove', e => {const t=e.touches[0], now=performance.now();if(now-lastPointer>75){original(t.clientX,t.clientY,2,.45);lastPointer=now;}},{passive:true}); }

  // Cuenta regresiva hasta el 1 de enero de 2027, hora local del dispositivo.
  const target = new Date(2027,0,1,0,0,0).getTime();
  const $ = id => document.getElementById(id);
  function updateCountdown(){let diff=Math.max(0,target-Date.now());const d=Math.floor(diff/86400000);diff%=86400000;const h=Math.floor(diff/3600000);diff%=3600000;const m=Math.floor(diff/60000),s=Math.floor((diff%60000)/1000);$('days').textContent=String(d).padStart(2,'0');$('hours').textContent=String(h).padStart(2,'0');$('minutes').textContent=String(m).padStart(2,'0');$('seconds').textContent=String(s).padStart(2,'0');if(target<=Date.now())document.querySelector('.countdown-box .eyebrow').textContent='¡FELIZ AÑO NUEVO 2027!';}
  updateCountdown();setInterval(updateCountdown,1000);

  // Confirmación demostrativa en pantalla (no envía datos a un servidor).
  const modal=$('modal');
  const openModal=()=>{stopAutoplay();modal.classList.add('open');modal.setAttribute('aria-hidden','false');$('guestName').focus();};
  const closeModal=()=>{modal.classList.remove('open');modal.setAttribute('aria-hidden','true');if(autoEnabled)startAutoplay();};
  $('rsvpButton').addEventListener('click',openModal);$('closeModal').addEventListener('click',closeModal);
  modal.addEventListener('click',e=>{if(e.target===modal)closeModal();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
  $('rsvpForm').addEventListener('submit',e=>{e.preventDefault();const name=$('guestName').value.trim(),guests=$('guestCount').value;if(!name)return;$('formMessage').textContent=`¡Gracias, ${name}! Tu confirmación para ${guests} ${guests==='1'?'persona':'personas'} ha quedado registrada en esta página.`;$('rsvpForm').reset();});
})();
