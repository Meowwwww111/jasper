// The hologram follows the reading position. Chat anchors JN-01 independently.
window.mountCompanion = function mountCompanion(stage, requestDraw) {
  const root = document.documentElement;
  const anchor = document.querySelector('.scene');
  const header = document.querySelector('header');
  const originalPause = document.querySelector('.motion');
  const wide = matchMedia('(min-width: 1050px) and (min-height: 570px)');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n,min=0,max=1) => Math.min(max,Math.max(min,n));
  const smooth = t => clamp(t)**2 * (3-2*clamp(t));
  const mix = (a,b,t) => a + (b-a)*t;
  const sectionNames = {
    work:'Projects', about:'About me', experience:'Experience', education:'Education',
    cca:'Off the clock', 'side-hustle':'Telegram channels', contact:'Contact'
  };
  const sections = [...document.querySelectorAll('main > section[id]')];
  const flight = document.createElement('div');
  const toggle = document.createElement('button');
  toggle.type='button';
  toggle.className='flight-toggle';
  let drawProjection, controls, label, number, foot;
  let dirty = true, lastY=scrollY, lastProjection=-1;
  let projecting = false;
  const storyParts = [...document.querySelectorAll('.story section, .directory .grid li')];
  let reading = null;
  let interaction=null, activeSection='', index=0, caption='', pulse=0;
  let yOffset=0, targetY=0, targetX=0, xOffset=0;
  let baseX=0, baseY=0, heroSize=0, width=0;
  let lastTransform = '';
  const pose = {section:'', progress:0, reaction:0, velocity:0, aim:0, width:0, centerX:0, centerY:0};

  if (anchor) {
    root.classList.add('touring');
    flight.style.width=anchor.offsetWidth+'px';
    controls = anchor.querySelector('.scene-controls');
    foot = document.querySelector('.hero-foot');
    document.querySelector('.talk').setAttribute('aria-label','Let’s talk');
    document.querySelector('.tools').prepend(toggle);
    flight.className='flight';
    flight.innerHTML=`<div class="hologram" aria-hidden="true">
      <div class="landing"><i></i><i></i><i></i></div>
      <canvas width="480" height="480"></canvas>
      <div class="projection-label"><b></b><span></span></div>
    </div>`;
    label=flight.querySelector('.projection-label span');
    number=flight.querySelector('b');
    drawProjection=window.createProjection(flight.querySelector('canvas'));
    flight.prepend(stage);
    document.querySelector('.hero').after(flight);
    toggle.addEventListener('click',()=>originalPause.click());
  } else {
    root.classList.add('has-perch');
    flight.className='perch';
    flight.append(stage,toggle);
    header.querySelector('a').after(flight);
    let paused=false;
    try { paused = sessionStorage.getItem('jn-paused')==='true'; } catch {}
    root.dataset.motion = preference.matches || paused ? 'off' : 'on';
    function motion(on) {
      root.dataset.motion = on ? 'on' : 'off';
      document.dispatchEvent(new Event('motionchange'));
    }
    toggle.addEventListener('click',()=>{
      paused = root.dataset.motion==='on';
      try { sessionStorage.setItem('jn-paused',String(paused)); } catch {}
      motion(!paused);
    });
    preference.addEventListener('change',()=>motion(!paused && !preference.matches));
  }
  function updatePause() {
    toggle.title = root.dataset.motion==='off' ? 'Resume motion' : 'Pause motion';
    toggle.setAttribute('aria-label',toggle.title);
    if (root.dataset.motion==='off') {
      interaction?.classList.remove('responding');
      pulse=0;
    }
    dirty=true;
    requestDraw();
  }
  document.addEventListener('motionchange', updatePause);
  updatePause();

  // Each section has a pose. Individual items steer the eyes and the projection.
  const targets = [
    '.project', '.project-index li', '.portrait', '.skill-group', '.job',
    '.education-card', '.cca-item', '.side-hustle-card', '#contact a',
    '.filters button', '.story section', 'figure', '.turn a', '.options label'
  ].join(',');
  function respond(item, force=false) {
    if (!force && item===interaction) return;
    interaction?.classList.remove('responding');
    interaction=item;
    if (item && root.dataset.motion==='on') {
      item.classList.add('responding');
      pulse=1;
    }
    dirty=true;
    requestDraw();
  }
  document.addEventListener('pointerover',e=>{
    if (e.pointerType!=='mouse' || !(e.target instanceof Element)) return;
    respond(e.target.closest(targets));
  });
  document.addEventListener('focusin',e=>respond(e.target.closest(targets)));
  document.addEventListener('click',e=>{
    const item=e.target.closest(targets);
    if (item) respond(item,true);
  });
  document.addEventListener('robot-greeting',()=>{ pulse=1; lastProjection=-1; });
  function invalidate() { dirty=true; requestDraw(); }
  document.addEventListener('toggle',invalidate,true);
  window.addEventListener('resize',invalidate);
  window.addEventListener('scroll',invalidate,{passive:true});
  window.addEventListener('pageshow',invalidate);
  const observer=new ResizeObserver(invalidate);
  for (const element of [header,anchor,document.body,...sections]) {
    if (element) observer.observe(element);
  }

  function readSection() {
    const y=Math.max(0,scrollY), h=innerHeight;
    const still=root.dataset.motion==='off';
    const desktop=anchor && wide.matches;
    const chat=root.classList.contains('has-chat');
    pose.velocity=still ? 0 : clamp(pose.velocity+(y-lastY)/140,-1,1);
    lastY=y;
    let current = null;
    if (anchor) {
      const start=anchor.getBoundingClientRect();
      const initialY=start.top + y + start.width*.5;
      const endY=header.offsetHeight/2;
      const travel=desktop ? y/(h*.67) : y/(initialY-endY);
      const progress=still ? Number(y>=foot.offsetTop + foot.offsetHeight-header.offsetHeight) : smooth(travel);
      const dock = !desktop && progress>.91;
      const leaving = y>12;
      root.classList.toggle('docking',!desktop && leaving);
      toggle.hidden = !leaving;
      flight.classList.toggle('docked',dock);
      controls.classList.toggle('departed',leaving);
      const marker=h*.48;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= marker) current=section;
      }
      if (y+h>=root.scrollHeight-12) current=sections.at(-1);
      if (desktop && !current && progress>.72) current=sections[0];
      const nav=header.querySelector('.nav-row').getBoundingClientRect();
      const gutter=Math.min(innerWidth*.26,398);
      const right=nav.right;
      // On landscape tablets approach from the right, clear of the intro text.
      const tablet=innerWidth>760;
      const left=tablet ? header.querySelector('nav').getBoundingClientRect().right :
        nav.left+header.querySelector('.brand').offsetWidth;
      const gap=header.querySelector('.tools').getBoundingClientRect().left-left;
      const dockSize=Math.min(header.offsetHeight*1.09,Math.max(45,gap-4));
      const roomForIcon=gap>=dockSize*1.65;
      const compactIcon=dock && roomForIcon;
      flight.classList.toggle('with-icon',compactIcon);
      const laneX=right - gutter*.44;
      const midpoint=(gap - (roomForIcon ? dockSize*.57 : 0))/2;
      const destinationX=desktop ? laneX : left + (tablet ? midpoint : Math.min(midpoint,dockSize*.68));
      let destinationY=endY;
      let finalSize=dockSize;
      targetX=targetY=0;
      if (desktop) {
        const room=h-header.offsetHeight;
        finalSize=Math.min(gutter*.96,room*.47);
        const sectionNumber=Math.max(0,sections.indexOf(current));
        const fraction=current ? clamp((marker-current.getBoundingClientRect().top)/current.offsetHeight) : 0;
        const phase=(sectionNumber+fraction)*Math.PI;
        destinationY=header.offsetHeight+room*.48-finalSize*.57;
        targetY=still ? 0 : Math.cos(phase)*Math.min(44,room*.059);
        targetX=still ? 0 : Math.sin(phase)*gutter*.07;
      }
      const startX=start.left+start.width*.5;
      baseX=mix(startX,destinationX,progress);
      if (still) baseY=progress ? destinationY : initialY-y;
      else if (desktop) baseY=mix(initialY,destinationY,progress) - Math.sin(progress*Math.PI)*h*.09;
      else baseY=Math.max(endY,initialY-y);
      width=mix(start.width,finalSize,progress);
      heroSize=start.width;
      flight.style.width=heroSize+'px';
      pose.progress=progress;
      const projection=desktop && current ? smooth((progress-.76)/.24) : 0;
      const heroGraphic = chat && !current && progress < .85;
      projecting=heroGraphic || projection>0 || (compactIcon && !!current);
      flight.classList.toggle('hero-graphic',heroGraphic);
      flight.style.setProperty('--projection',compactIcon && current ? 1 : projection);
      flight.style.setProperty('--label-size',clamp(innerWidth*.008,10.5,12)*heroSize/width+'px');
      root.style.setProperty('--home-strength',1-smooth(progress*2.2));
      root.style.setProperty('--lane-strength',projection);
      root.style.setProperty('--lane-x',laneX+'px');
      // Keep hero links clear as they pass behind the descending companion.
      const shift=desktop && !still ? smooth(y/(h*.34)) : 0;
      foot.style.setProperty('--weather-x',chat ? '0px' : -nav.width*.31*shift+'px');
      foot.style.setProperty('--scroll-x',-nav.width*.16*shift+'px');
    } else {
      const rect=stage.getBoundingClientRect();
      baseX=rect.x+rect.width*.5; baseY=rect.y+rect.height*.5;
      width=rect.width;
      pose.progress=1;
      // Greet each new passage or gallery row as it passes the reading line.
      let part=null;
      for (const node of storyParts) {
        if (!node.hidden && node.getBoundingClientRect().top<=h*.48) part=node;
      }
      if (part!==reading) {
        reading=part;
        pulse=still ? 0 : 1;
      }
    }

    if (interaction) {
      const box=interaction.getBoundingClientRect();
      if (box.bottom<header.offsetHeight || box.top>h || !box.width) respond(null);
      else if (anchor && pose.progress>.8) current=interaction.closest('main > section') || current;
    }
    const id=anchor ? current?.id || '' : document.querySelector('.player') ? 'weather' : 'work';
    pose.aim=0;
    let nextCaption=sectionNames[id] || '';
    let item=interaction;
    if (current && !current.contains(item)) item=null;
    if (item) {
      const box=item.getBoundingClientRect();
      pose.aim=clamp((baseY - box.top - Math.min(box.height/2,80))/(h*.42),-1,1);
      index=[...item.parentElement.children].indexOf(item);
      const title=item.querySelector('.org') || item.querySelector('h3, h2, summary, figcaption, a') || item;
      const text=title.textContent.trim().replace(/^\d\d(?=[A-Za-z])/,'').replace(/[↗→]/g,'').trim();
      if (text && text.length<42) nextCaption=text;
    } else if (id==='work' && anchor) {
      index=Math.max(0,[...current.querySelectorAll('.project')].findIndex(p=>p.open));
    } else index=0;
    if (id!==activeSection || !flight.hasAttribute('data-section')) {
      activeSection=pose.section=flight.dataset.section=id;
      pulse=still || !id ? 0 : 1;
      lastProjection=-1;
      if (drawProjection && id && !still) {
        flight.querySelector('.hologram canvas').animate([
          {clipPath:'inset(50% 0 50% 0)',opacity:0},
          {clipPath:'inset(0)',opacity:1}
        ],{duration:340,easing:'ease-out'});
      }
    }
    if (label && caption!==nextCaption) {
      caption=label.textContent=nextCaption;
      number.textContent=String(sections.indexOf(current)+1).padStart(2,'0');
    }
  }

  function update(time,dt) {
    const still=root.dataset.motion==='off';
    const changed=dirty;
    if (dirty) { dirty=false; readSection(); }
    pose.velocity*=Math.exp(-dt*6);
    pulse*=Math.exp(-dt*2.8);
    pose.reaction=still ? 0 : pulse;
    const follow=still ? 1 : 1-Math.exp(-dt*6);
    xOffset+=follow*(targetX-xOffset);
    yOffset+=follow*(targetY-yOffset);
    pose.centerX=baseX+xOffset*pose.progress;
    pose.centerY=baseY+yOffset*pose.progress;
    pose.width=width;
    if (anchor && heroSize) {
      const x=(pose.centerX-width*.5).toFixed(2);
      const y=(pose.centerY-width*.5).toFixed(2);
      const transform='translate3d('+x+'px,'+y+'px,0) scale('+width/heroSize+')';
      if (transform!==lastTransform) flight.style.transform=lastTransform=transform;
      if (projecting && (lastProjection<0 || (still && changed) || time-lastProjection>.033)) {
        drawProjection(activeSection || 'network',still ? 0 : time,pose.reaction,index);
        lastProjection=time;
      }
    }
    if (stage.classList.contains('jn-launch')) {
      const box = stage.getBoundingClientRect();
      pose.centerX = box.left + box.width/2;
      pose.centerY = box.top + box.height/2;
      pose.width = box.width;
    }
    return pose;
  }
  return update;
};
