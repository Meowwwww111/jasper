/* The portfolio companion. All geometry, light panels, and decals are local. */
(() => {
  const stage = document.querySelector('.companion');
  const canvas = stage.querySelector('canvas');
  if (!window.THREE) return;
  const T = THREE;
  const pi = Math.PI;
  const tau = 2 * pi;
  const { sin, cos, abs, pow } = Math;

  function makeStudio(renderer) {
    // The soft boxes are reflected in the curved glass and enamel.
    const studio = new T.Scene();
    const panel = (x, y, z, w, h, power, color, tilt = 0) => {
      const light = new T.Mesh(new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power) }));
      light.position.set(x, y, z);
      light.lookAt(0, 0, 0);
      light.rotateZ(tilt);
      studio.add(light);
    };
    studio.background = new T.Color(0x28272a);
    panel(-4, 6, 3, 6, 2.8, 4, 0xfff6e7, .34);
    panel(-6, 3, 1, .7, 4.5, 3, 0xfff7ed, .18);
    panel(2, 5, -4, 8, 2, 4, 0xd9e2ff, .1);
    panel(5, 1.5, 2, 1, 4.5, 2.6, 0xffebdf, -.35);
    panel(2, 2.8, 6, 5, .3, .65, 0xc4dfff, -.1);
    panel(-4, -2, -4, 3, 5, 6, 0xff691f);
    panel(4, -3, -2, 3, 6, 5, 0xff5a15);
    panel(0, -5, 0, 4, 3, 1.5, 0xff7d38);
    const pmrem = new T.PMREMGenerator(renderer);
    const map = pmrem.fromScene(studio, .018);
    studio.children.forEach(p => { p.geometry.dispose(); p.material.dispose(); });
    pmrem.dispose();
    return map.texture;
  }

  // Project a smooth superellipsoid onto a subdivided cube. This keeps a
  // continuous, rounded shoulder without pinched triangles at either pole.
  function shellGeometry(rx, ry, rz, n, ao) {
    const geometry = new T.BoxGeometry(2, 2, 2, 38, 32, 30);
    const {position, normal} = geometry.attributes;
    const colors = [];
    const gradient = a => Math.sign(a) * pow(abs(a), n - 1);
    const v = new T.Vector3();
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i), y = position.getY(i), z = position.getZ(i);
      const s = pow(pow(abs(x),n) + pow(abs(y),n) + pow(abs(z),n), -1/n);
      position.setXYZ(i, x*s*rx, y*s*ry, z*s*rz);
      v.set(gradient(x)/rx, gradient(y)/ry, gradient(z)/rz).normalize();
      normal.setXYZ(i, v.x, v.y, v.z);
      if (ao) {
        const c = ao(x*s*rx, y*s*ry, z*s*rz);
        colors.push(c,c,c);
      }
    }
    if (ao) geometry.setAttribute('color', new T.Float32BufferAttribute(colors,3));
    return geometry;
  }

  // A lathed stack lets the side dials and engine use real rolled edges.
  function turned(radius, depth, bevel) {
    const r = radius - bevel, z = depth/2 - bevel;
    const profile = [new T.Vector2(0,-depth/2)];
    for (const side of [-1,1]) {
      for (let i = 0; i <= 6; i++) {
        const a = pi/2 * (i/6 - (side < 0 ? 1 : 0));
        profile.push(new T.Vector2(r + bevel*cos(a), z*side + bevel*sin(a)));
      }
    }
    profile.push(new T.Vector2(0,depth/2));
    return new T.LatheGeometry(profile,72).rotateX(pi/2);
  }

  function paint(w,h,draw) {
    const surface = document.createElement('canvas');
    surface.width = w;
    surface.height = h;
    draw(surface.getContext('2d'), w, h);
    const map = new T.CanvasTexture(surface);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }

  function buildRobot(head) {
    const finish = (color, metalness, roughness, options) =>
      new T.MeshStandardMaterial({color, metalness, roughness, ...options});
    const enamel = finish(0xf9f7f4, .23, .31, { vertexColors: true });
    const ivory = finish(0xfff8ee, .23, .28);
    const orange = finish(0xff5505, .29, .24);
    const rubber = finish(0x131316, .17, .6);
    const graphite = finish(0x313136, .7, .32);
    const steel = finish(0x918e89, .89, .23);
    const glass = finish(0x06070b, .12, .165);
    const black = finish(0x070709, .25, .3);
    const hot = new T.MeshBasicMaterial({color:0xff8628});
    const whiteHot = new T.MeshBasicMaterial({color:0xffe8ad});
    function attach(parent, object, x=0, y=0, z=0) {
      object.position.set(x,y,z);
      parent.add(object);
      return object;
    }
    const mesh = (group, geometry, material, ...position) =>
      attach(group, new T.Mesh(geometry,material), ...position);
    const disc = (parent, mat, z, r, depth, bevel = .01) =>
      mesh(parent, turned(r,depth,bevel), mat, 0,0,z);
    const ring = (parent, mat, z, radius, width) =>
      mesh(parent, new T.TorusGeometry(radius,width,10,96), mat, 0,0,z);
    const block = (parent, mat, x,y,z,w,h,d) =>
      mesh(parent, new T.BoxGeometry(w,h,d), mat, x,y,z);
    const line = (parent, mat, points, width, closed=false) => {
      const curve = new T.CatmullRomCurve3(points, closed);
      return mesh(parent, new T.TubeGeometry(curve, points.length*3, width, 6, closed),mat);
    };
    const glow = paint(128,128,ctx => {
      const g = ctx.createRadialGradient(64,64,0,64,64,64);
      for (const [r,a] of [[0,1],[.08,.9],[.24,.45],[.54,.1],[1,0]]) {
        g.addColorStop(r,`rgba(255,255,255,${a})`);
      }
      ctx.fillStyle = g;
      ctx.fillRect(0,0,128,128);
    });
    function flare(parent, x,y,z, size, opacity) {
      const material = new T.SpriteMaterial({map:glow, color:0xff5a0b,
        transparent:true, opacity, blending:T.AdditiveBlending, depthWrite:false});
      const sprite = attach(parent,new T.Sprite(material),x,y,z);
      sprite.scale.setScalar(size);
      return sprite;
    }

    const exp = 2.65;
    const shell = [1.54, 1.23, 1.24];
    const occlusion = (x,y,z) => {
      const ear = Math.hypot(y+.04, z+.12);
      const shadow = Math.max(0, 1 - Math.max(0, ear - .712)*4.6);
      const seam = Math.exp(-abs(z+.23)*18);
      return (1 - .73*shadow)*(1-.34*seam)*(y < -1.09 ? .82:1);
    };
    mesh(head, shellGeometry(...shell,exp,occlusion), enamel);
    const project = t => Math.sign(t)*pow(abs(t),2/exp);
    function seam(z, width, material) {
      const points = [];
      const s = pow(1-pow(abs(z/shell[2]),exp),1/exp);
      for (let i=0;i<96;i++) {
        const a = tau*i/96;
        points.push(new T.Vector3(shell[0]*s*project(cos(a)),shell[1]*s*project(sin(a)),z));
      }
      line(head, material, points, width,true);
    }
    seam(-.23,.014,graphite);
    seam(-.258,.008,ivory);
    seam(-.81,.011,rubber);
    // Seals behind the convex smoked glass.
    mesh(head,shellGeometry(1.413,.977,.706,2.7),rubber,0,-.025,.651);
    mesh(head,shellGeometry(1.391,.953,.695,2.7),steel,0,-.025,.686);
    mesh(head,shellGeometry(1.38,.931,.698,2.7),black,0,-.025,.708);
    mesh(head,shellGeometry(1.346,.909,.662,2.7),glass,0,-.025,.778);

    // Project luminous LED artwork onto the actual front surface of the visor.
    function eyeMap(happy) {
      return paint(256,384,(c,w,h) => {
        c.translate(w/2,h/2);
        const shape = new Path2D();
        if (happy) {
          shape.moveTo(-78,28);
          shape.quadraticCurveTo(0,-140,78,28);
        } else {
          shape.moveTo(0,-65);
          shape.lineTo(0,65);
        }
        c.lineCap = 'round';
        for (const [width,color,blur] of [[105,'#ff4800',50],[91,'#ff7000',22],[77,'#ffae43',9],[66,'#ffeab1',0]]) {
          c.lineWidth = happy ? width*.47 : width;
          c.shadowBlur = blur;
          c.strokeStyle = c.shadowColor = color;
          c.stroke(shape);
        }
        c.globalCompositeOperation = 'source-atop';
        c.fillStyle = '#e8420030';
        for (let i=-192;i<192;i+=6) c.fillRect(-128,i,256,1.35);
      });
    }
    const open = eyeMap(false), happy = eyeMap(true);
    const eyes = [-1,1].map(side => {
      const surface = new T.PlaneGeometry(.805,1.21,18,24);
      const mat = new T.MeshBasicMaterial({map:open, transparent:true, depthWrite:false});
      const eye = mesh(head,surface,mat);
      const {position, uv} = surface.attributes;
      let previous = '';
      return (lookX,lookY,lid,smile) => {
        const state = [lookX, lookY, lid,smile].join();
        if (previous === state) return;
        previous = state;
        eye.material.map = smile ? happy : open;
        for (let i=0;i<position.count;i++) {
          const x = (uv.getX(i)-.5)*.805 + side*.508 + lookX;
          const y = (uv.getY(i)-.5)*1.21*lid + lookY;
          const z = .778 + .662*pow(1-pow(abs(x/1.346),2.7)-pow(abs(y/.909),2.7),1/2.7);
          position.setXYZ(i,x,y-.025,z+.006);
        }
        position.needsUpdate = true;
      };
    });
    // Small stamped marks on the ceramic chin.
    for (let i=-2;i<=2;i++) {
      const x=i*.077, y=-1.115;
      const z=shell[2]*pow(1-pow(abs(x/shell[0]),exp)-pow(abs(y/shell[1]),exp),1/exp);
      mesh(head,new T.SphereGeometry(.024,12,10),graphite,x,y,z);
    }
    const nameplate = paint(512,128,c => {
      c.fillStyle = '#1a1a1e';
      c.font='bold 90px Arial';
      c.fillText('JN-01',165,95);
      c.fillStyle='#fa5007';
      for (let i=0;i<2;i++) {
        const x=12+i*65;
        c.beginPath();
        c.moveTo(x,96); c.lineTo(x+30,30);
        c.lineTo(x+78,30); c.lineTo(x+48,96);
        c.fill();
      }
    });
    const plate = new T.PlaneGeometry(1,1,24,8);
    const coords = plate.attributes.position;
    for (let i=0;i<coords.count;i++) {
      const x = .56 + coords.getX(i)*.51;
      const z = .818 - coords.getY(i)*.161;
      const y = shell[1]*pow(1-pow(abs(x/shell[0]),exp)-pow(abs(z/shell[2]),exp),1/exp);
      coords.setXYZ(i,x,y+.003,z);
    }
    mesh(head,plate,finish(0xffffff,.14,.4,{map:nameplate,transparent:true,depthWrite:false}));
    const logo = paint(256,256,c => {
      c.fillStyle='#fff6e6';
      c.translate(22,54); c.scale(4.3,4.3);
      c.fill(new Path2D('M0 24h6.7c1.75 0 2.8-.9 3.2-2.56L14.6 3H22L17 22.5c-1.6 6.2-4.45 8.5-10.25 8.5H0ZM18.2 31 25.4 3h6.65l6.38 15.13L42.35 3H50l-7.25 28h-6.4L29.8 15.78 25.87 31ZM2.3 3H11L9.25 10H.55Z'));
    });
    const decal = finish(0xffffff,.15,.5,{map:logo, transparent:true,depthWrite:false});
    for (const side of [-1,1]) {
      const ear = attach(head, new T.Group(), 1.39*side,-.031,-.141);
      ear.rotation.y = side*pi/2;
      disc(ear, rubber, .015,.77,.24,.065);
      disc(ear, steel, .155,.738,.076,.023);
      disc(ear, black, .204,.731,.075,.018);
      disc(ear, orange, .296,.693,.221,.083);
      ring(ear, black,.399,.566,.012);
      disc(ear, graphite, .414,.478,.084,.036);
      ring(ear, steel,.449,.431,.013);
      disc(ear, rubber,.459,.4,.046,.02);
      ring(ear, hot, .486,.32,.014);
      disc(ear, graphite,.48,.293,.05,.022);
      mesh(ear,new T.PlaneGeometry(.47,.47),decal,0,0,.508);
      for (let i=0;i<6;i++) {
        const a = i*tau/6+pi/6;
        const x = cos(a)*.526, y = sin(a)*.526;
        mesh(ear, new T.CircleGeometry(.026,12), black,x,y,.409);
        block(ear,steel,x,y,.411,.03,.009,.003).rotation.z=a;
      }
      for (let i=-3;i<=3;i++) {
        const a = i*.074;
        block(ear,rubber,.637*sin(a),.637*cos(a),.403,.019,.053,.012).rotation.z=-a;
      }
    }
    const antenna = attach(head,new T.Group(),1.31,.43,-.34);
    antenna.rotation.set(-.2,0,-.275);
    const shaft = (mat, r1,r2,h,y) => mesh(antenna,new T.CylinderGeometry(r1,r2,h,32),mat,0,y,0);
    shaft(graphite,.117,.155,.47,.22);
    shaft(steel,.105,.105,.067,.48);
    shaft(black,.05,.079,.64,.79);
    shaft(orange,.067,.068,.14,.595);
    shaft(graphite,.115,.09,.145,1.13);
    mesh(antenna,new T.SphereGeometry(.108,32,24),hot,0,1.224,0);
    const beacon = flare(antenna,0,1.26,.09,.64,.68);
    // Rear exhaust vents and a recessed charging socket.
    const back = attach(head,new T.Group(),0,0,-1.227);
    back.rotation.y = pi;
    disc(back, rubber,0,.455,.042);
    disc(back, graphite,.022,.384,.036);
    for (let i=-3;i<=3;i++) {
      block(back,black,0,i*.075,.042,.56-.018*i*i,.032,.009);
    }
    for (const side of [-1,1]) {
      for (let i=-2;i<=2;i++) {
        const y = i*.106;
        const z = 1.24*pow(1-pow(.835/1.54,exp)-pow(abs(y/1.23),exp),1/exp);
        const vent = block(head,rubber,side*.835,y,-z,.295,.045,.009);
        vent.rotation.y = -side*.308;
      }
    }
    const engine = attach(head,new T.Group(),0,-1.145,-.11);
    engine.rotation.x = pi/2;
    disc(engine,black,.005,.76,.2,.04);
    disc(engine,steel,.105,.665,.117,.025);
    disc(engine,rubber,.2,.601,.118,.018);
    for (let i=0;i<40;i++) {
      const a=tau*i/40;
      block(engine,graphite,.602*sin(a),.602*cos(a),.192,.045,.043,.11).rotation.z=-a;
    }
    disc(engine,orange,.282,.635,.084,.019);
    disc(engine,graphite,.351,.564,.086,.018);
    disc(engine,hot,.405,.499,.062,.024);
    disc(engine,whiteHot,.439,.434,.016,.007);
    const jet = flare(engine,0,0,.478,1.95,.54);
    jet.scale.y=.65;

    // Share draw calls between rigid parts with the same finish.
    head.updateMatrixWorld(true);
    const batches = new Map();
    head.traverse(child => {
      if (!child.isMesh || child.material.transparent || child.material.vertexColors) return;
      const buffers = batches.get(child.material) || [];
      buffers.push(child);
      batches.set(child.material,buffers);
    });
    for (const [material,parts] of batches) {
      if (parts.length<2) continue;
      const shapes=parts.map(part => part.geometry.applyMatrix4(part.matrixWorld));
      const merged=T.mergeGeometries(shapes);
      if (!merged) continue;
      mesh(head,merged,material);
      for (const part of parts) { part.removeFromParent(); part.geometry.dispose(); }
    }
    return (x,y,blink,smile,pulse) => {
      for (const update of eyes) update(x,y,blink,smile);
      beacon.material.opacity = .68+pulse*.26;
      jet.material.opacity = .57+pulse*.13;
    };
  }

  function start(context) {
    const renderer = new T.WebGLRenderer({canvas, context, alpha:true, antialias:true});
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(27,1,.1,30);
    camera.position.z = 10;
    scene.environment = makeStudio(renderer);
    const key = new T.DirectionalLight(0xfff7ed,1.8);
    key.position.set(-4,6,3);
    const rim = new T.DirectionalLight(0xff6930,3.0);
    rim.position.set(3,1,-5);
    const bounce = new T.PointLight(0xff661f,2.2,3);
    bounce.position.set(-.3,-2.3,1.1);
    scene.add(key,rim,bounce,new T.HemisphereLight(0xfffaf5,0x55271b,.59));
    const head = new T.Group();
    scene.add(head);
    const expression = buildRobot(head);
    head.rotation.order='YXZ';

    let frame, last=0, time=0, active=true, ready=false;
    let origin=null, yaw=0, pitch=0, spin=0, nod=0, aimX=0, aimY=0, x=0, y=0;
    let activated = -10, keyboardHold = 0, moved=false;
    let still = document.documentElement.dataset.motion === 'off';
    const clamp = T.MathUtils.clamp;
    const wrap = a => Math.atan2(sin(a),cos(a));

    function requestDraw() {
      if (!frame && active && !document.hidden && !context.isContextLost()) {
        frame = requestAnimationFrame(draw);
      }
    }
    function size() {
      const width = canvas.clientWidth;
      if (!width) return;
      const resolution = Math.min(1440, Math.round(width * Math.min(devicePixelRatio,2)));
      if (canvas.width !== resolution) renderer.setSize(resolution,resolution,false);
      requestDraw();
    }
    function draw(now) {
      frame = 0;
      const dt = Math.min(.05, (now-last)/1000);
      last = now;
      time += dt;
      const t = still ? 0 : time;
      const age = time - activated;
      const smile = age < 1.25;
      const jump = still || !smile ? 0 : sin(age*8)*Math.exp(-age*3.4);
      const follow = still ? 1 : 1 - Math.exp(-dt*7.2);
      if (!origin && time > keyboardHold && !still) {
        spin *= Math.exp(-dt*3);
        nod *= Math.exp(-dt*3);
      }
      yaw += (spin-yaw)*(origin ? .38 : follow);
      pitch += (nod-pitch)*follow;
      x += (aimX-x)*follow;
      y += (aimY-y)*follow;
      head.rotation.set(.127 + pitch - y*.137 + .027*sin(t*1.6) - jump*.26,
        -.51 + yaw + x*.235 + .038*sin(t*1.06),
        -.194 + .031*cos(t*1.27) - x*.045 - jump*.13);
      head.position.y = .064*sin(t*1.95)+jump*.37;
      const blink = Math.min(1, .076 + Math.abs((t+.45)%4.1-2.05)*10);
      expression(.069*x, .08*y, blink, smile, sin(t*3));
      renderer.render(scene,camera);
      if (!ready) {
        ready = true;
        stage.classList.add('rendered');
        stage.disabled = false;
      }
      if (!still || smile) requestDraw();
    }
    function greet() {
      activated=time;
      stage.dispatchEvent(new CustomEvent('robot-greeting',{bubbles:true}));
      requestDraw();
    }
    stage.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button!==0) return;
      stage.setPointerCapture(event.pointerId);
      origin = {x:event.clientX,y:event.clientY,spin:yaw,nod:pitch,id:event.pointerId};
      moved=false;
      aimX=aimY=0;
    });
    window.addEventListener('pointermove',event => {
      if (!active || !event.isPrimary) return;
      if (origin) {
        if (origin.id !== event.pointerId) return;
        const dx=event.clientX-origin.x, dy=event.clientY-origin.y;
        if (Math.hypot(dx,dy)>5) moved=true;
        spin=origin.spin+dx*6/stage.clientWidth;
        nod=clamp(origin.nod+dy*3/stage.clientWidth,-.65,.65);
        requestDraw();
      } else if (!still && event.pointerType==='mouse') {
        aimX=clamp(event.clientX/innerWidth*2-1,-1,1);
        aimY=clamp(1-event.clientY/innerHeight*2,-1,1);
      }
    },{passive:true});
    function release(event) {
      if (!origin || event.pointerId!==origin.id) return;
      origin=null;
      spin=yaw=wrap(yaw);
      keyboardHold=time+.16;
      if (still) requestDraw();
    }
    stage.addEventListener('lostpointercapture',release);
    stage.addEventListener('click',event => {
      if (event.detail===0 || !moved) greet();
    });
    stage.addEventListener('keydown',event => {
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key)) return;
      event.preventDefault();
      if (event.key==='Home') spin=nod=0;
      else if (event.key==='ArrowLeft') spin-=pi/5;
      else if (event.key==='ArrowRight') spin+=pi/5;
      else nod=clamp(nod+(event.key==='ArrowUp'?-.19:.19),-.65,.65);
      keyboardHold=time+1.7;
      requestDraw();
    });
    document.addEventListener('mouseleave',()=>{ aimX=aimY=0; });
    document.addEventListener('motionchange',() => {
      still = document.documentElement.dataset.motion === 'off';
      aimX=aimY=spin=nod=0;
      requestDraw();
    });
    document.addEventListener('visibilitychange',requestDraw);
    new IntersectionObserver(([entry])=>{
      active=entry.isIntersecting;
      if (active) requestDraw();
    }).observe(stage);
    new ResizeObserver(size).observe(stage);
    canvas.addEventListener('webglcontextlost',() => {
      ready=false;
      stage.classList.remove('rendered');
      stage.disabled=true;
    });
    canvas.addEventListener('webglcontextrestored',()=>{
      scene.environment.dispose();
      scene.environment=makeStudio(renderer);
      requestDraw();
    });
    size();
  }
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true});
  if (context) start(context);
})();
