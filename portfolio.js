(() => {
  const root = document.documentElement;
  const header = document.querySelector('.header');
  const hero = document.querySelector('.hero');
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#main-nav');
  const motion = document.querySelector('.motion');
  const sound = document.querySelector('.sound');
  const topLink = document.querySelector('.back-to-top');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 760px)');
  root.classList.add('js');

  // Never initiate audio before the listener explicitly opts in.
  let audio;
  function chime(notes, volume=.04) {
    if (!audio || sound.getAttribute('aria-pressed') === 'false') return;
    notes.forEach((hz,i) => {
      const t = audio.currentTime + i*.075;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(hz, t);
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(volume,t+.015);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.34);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(t);
      oscillator.stop(t+.36);
    });
  }
  sound.hidden = !window.AudioContext;
  sound.addEventListener('click', () => {
    const on = sound.getAttribute('aria-pressed') !== 'true';
    if (on) {
      audio ??= new AudioContext();
      audio.resume();
    }
    sound.setAttribute('aria-pressed',String(on));
    sound.title = on ? 'Turn sound off' : 'Turn sound on';
    if (on) chime([440,660,880]);
    else audio.suspend();
  });
  document.addEventListener('robot-greeting', () => chime([659,988,880,1318]));
  document.addEventListener('click', event => {
    if (event.target.closest('a,summary,button:not(.sound,.companion)')) chime([660],.024);
  });

  function showMenu(open) {
    menu.setAttribute('aria-expanded',String(open));
  }
  menu.addEventListener('click', () => showMenu(menu.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click',event => {
    if (!menu.contains(event.target)) showMenu(false);
  });
  document.addEventListener('focusin',event => {
    if (!nav.contains(event.target) && event.target !== menu) showMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      showMenu(false);
      menu.focus();
    }
  });
  small.addEventListener('change',()=>showMenu(false));

  const clock = document.querySelector('#clock');
  const singaporeTime = new Intl.DateTimeFormat('en-GB',{
    timeZone:'Asia/Singapore',hour:'2-digit',minute:'2-digit',second:'2-digit'
  });
  function tick() { clock.textContent = singaporeTime.format(new Date()); }
  tick();
  setInterval(tick,1000);

  const sections = [...nav.querySelectorAll('a')].map(link=>[link,document.querySelector(link.hash)]);
  let previousY = 0;
  const scene = document.querySelector('.scene');
  function reflectScroll() {
    const y = window.scrollY;
    header.classList.toggle('scrolled',y > 20);
    if (previousY !== y) {
      topLink.hidden = y < 450 || y > previousY || y+innerHeight >= root.scrollHeight-80;
      previousY = y;
    }
    let current = sections[0][0];
    for (const [link,section] of sections) {
      if (section.getBoundingClientRect().top < innerHeight*.4 &&
          (!link.classList.contains('compact-only') || small.matches)) current = link;
    }
    if (y+innerHeight >= root.scrollHeight-30) current = sections.at(-1)[0];
    if (!current.hasAttribute('aria-current')) {
      nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
      current.setAttribute('aria-current','location');
    }
    if (root.dataset.motion==='on' && y<innerHeight && !small.matches) {
      scene.style.translate = '0 ' + (Math.max(0,y)*.14) + 'px';
    } else scene.style.translate = '';
  }
  window.addEventListener('scroll',reflectScroll,{passive:true});
  window.addEventListener('resize',reflectScroll);
  // Keep the newly opened project in view as the previous one closes.
  const projects = document.querySelectorAll('.project');
  projects.forEach(project => {
    const summary=project.querySelector('summary');
    project.addEventListener('toggle',()=>{
      if (!project.open) return;
      for (const other of projects) if (other !== project) other.open=false;
      if (summary.getBoundingClientRect().top < header.offsetHeight) {
        summary.scrollIntoView({block:'start'});
      }
    });
  });
  // Sparse, seeded points keep the composition stable on every visit.
  const dust = document.querySelector('.dust');
  const orbit = document.querySelector('.universe');
  let seed = 39;
  const random = () => (seed = 16807*seed%2147483647)/2147483647;
  for (let i=0;i<125;i++) {
    const point = document.createElement('i');
    const x = 100*Math.pow(random(),.71);
    const bright = i%7===0;
    point.classList.toggle('bright', bright);
    point.style.width = point.style.height = (.8+random()*(bright ? 2.6 : 1.5))+'px';
    point.style.left = x+'%';
    point.style.top = 100*random()+'%';
    point.style.opacity = (x<44 ? .28 : .72)*random()+.07;
    point.style.animationDelay = (-9*random())+'s';
    dust.append(point);
  }
  let tx=0,ty=0,x=0,y=0,frame;
  function parallax() {
    x+=(tx-x)*.085;
    y+=(ty-y)*.085;
    orbit.style.translate = (x*13)+'px '+(y*12)+'px';
    dust.style.translate = (-x*19)+'px '+(-y*17)+'px';
    frame = Math.abs(x-tx)+Math.abs(y-ty)>.002 ? requestAnimationFrame(parallax) : null;
  }
  function aim(a,b) {
    tx=a;
    ty=b;
    if (!frame) frame=requestAnimationFrame(parallax);
  }
  hero.addEventListener('pointermove',event => {
    if (event.pointerType === 'mouse' && root.dataset.motion==='on') {
      aim(event.clientX/innerWidth*2-1, event.clientY/innerHeight*2-1);
    }
  });
  hero.addEventListener('pointerleave',()=>aim(0,0));

  const hoverTargets = document.querySelectorAll('.magnet, .illustration');
  function clearHover(target) {
    for (const key of ['--pitch','--yaw','--mx','--my']) target.style.removeProperty(key);
  }
  for (const target of hoverTargets) {
    target.addEventListener('pointermove',event=>{
      if (root.dataset.motion!=='on' || event.pointerType!=='mouse') return;
      const rect = target.getBoundingClientRect();
      const dx = (event.clientX-rect.left)/rect.width-.5;
      const dy = (event.clientY-rect.top)/rect.height-.5;
      if (target.classList.contains('illustration')) {
        target.style.setProperty('--pitch',(-dy*15)+'deg');
        target.style.setProperty('--yaw',(dx*16)+'deg');
      } else {
        target.style.setProperty('--mx',(dx*13)+'px');
        target.style.setProperty('--my',(dy*10)+'px');
      }
    });
    target.addEventListener('pointerleave',()=>clearHover(target));
  }

  function setMotion(animate) {
    root.dataset.motion = animate ? 'on' : 'off';
    motion.title = animate ? 'Pause motion' : 'Resume motion';
    motion.setAttribute('aria-label',motion.title);
    if (!animate) {
      tx=ty=x=y=0;
      cancelAnimationFrame(frame);
      frame=null;
      dust.style.translate = orbit.style.translate = '';
      hoverTargets.forEach(clearHover);
    }
    reflectScroll();
    document.dispatchEvent(new Event('motionchange'));
  }
  setMotion(!preference.matches);
  motion.hidden=false;
  motion.addEventListener('click',()=>setMotion(root.dataset.motion==='off'));
  preference.addEventListener('change',()=>setMotion(!preference.matches));

  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries=>{
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (entry.boundingClientRect.top > innerHeight*.6) entry.target.classList.add('reveal');
        reveal.unobserve(entry.target);
      }
    });
    document.querySelectorAll('main h2, .showcase, .portrait img, .job, .education-card, .side-hustle-card')
      .forEach(node => reveal.observe(node));
  }
})();
