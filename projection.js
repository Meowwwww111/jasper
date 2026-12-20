// A 200-unit drawing space keeps the line weights independent of pixel ratio.
// Positive Z faces the viewer. The parent animation supplies the clock.
window.createProjection = function createProjection(canvas) {
  const ctx = canvas.getContext('2d');
  const {sin, cos, PI} = Math;
  const tau = 2 * PI;
  const samples = (n, fn) => Array.from({length:n}, (_, i) => fn(tau*i/n, i));
  const ring = (r, z, x=0, y=0) => samples(48, a => [x+r*cos(a),y+r*sin(a),z]);
  let project, light, glow;
  function camera(yaw, pitch, roll=0) {
    const cy=cos(yaw), sy=sin(yaw), cp=cos(pitch), sp=sin(pitch), cr=cos(roll), sr=sin(roll);
    project = ([x,y,z]) => {
      const u = x*cy+z*sy, depth = z*cy-x*sy;
      const v = y*cp+depth*sp;
      const scale = 700/(700-depth*cp+y*sp);
      return [(u*cr-v*sr)*scale, (v*cr+u*sr)*scale];
    };
  }

  function line(points, strength=1, closed=false, fill=0) {
    const path = new Path2D();
    path.moveTo(...project(points[0]));
    for (let i=1; i<points.length; i++) path.lineTo(...project(points[i]));
    if (closed) path.closePath();
    if (fill) {
      ctx.globalAlpha = fill;
      ctx.fillStyle = '#ff7023';
      ctx.fill(path);
    }
    ctx.lineWidth = 1+strength*.7;
    ctx.strokeStyle = light;
    ctx.globalAlpha = strength;
    ctx.stroke(path);
    if (strength >= .85) glow.addPath(path);
  }
  const face = (points, fill=.12, strength=1) => line(points,strength,true,fill);

  function pin(point, radius=2) {
    const [u,v] = project(point);
    const halo = ctx.createRadialGradient(u,v,0,u,v,radius*4);
    halo.addColorStop(0,'#ff9c46');
    halo.addColorStop(.32,'#ff600576');
    halo.addColorStop(1,'#ff630000');
    ctx.globalAlpha = 1;
    ctx.fillStyle = halo;
    ctx.fillRect(u-radius*4,v-radius*4,radius*8,radius*8);
    ctx.fillStyle = '#ffedba';
    ctx.beginPath();
    ctx.arc(u,v,radius,0,tau);
    ctx.fill();
  }

  function layers(t, pulse, index) {
    camera(.72+.22*sin(t*.65),.48+.05*sin(t*.8));
    const plate = y => [[-45,y,-45],[45,y,-45],[45,y,45],[-45,y,45]];
    const spacing = 32+pulse*5;
    for (let i=2; i>=0; i--) {
      const y = (i-1)*spacing;
      const top = plate(y-7), bottom = plate(y+7);
      const active = i===index%3;
      face(top,.07,.54);
      line(bottom,.2,true);
      face([top[0],top[3],bottom[3],bottom[0]],active ? .29 : .12);
      face([top[3],top[2],bottom[2],bottom[3]],active ? .38 : .19);
      line([[-32,y,45],[2,y,45]],.8);
      for (let j=0;j<3;j++) pin([17+8*j,y,45],active?2.1:1.2);
    }
    const h = -spacing-7;
    face([[-16,h,-16],[16,h,-16],[16,h,16],[-16,h,16]],.3,.95);
    for (const k of [-9,0,9]) {
      for (const s of [-1,1]) {
        line([[k,h,16*s],[k,h,27*s]],.68);
        line([[16*s,h,k],[27*s,h,k]],.68);
      }
    }
  }

  function atom(t, pulse) {
    camera(.14*sin(.7*t),.12*cos(.8*t),.1*sin(t*.5));
    for (let i=0;i<3;i++) {
      const a = i*PI/3;
      const orbit = b => [70*cos(b)*cos(a)-24*sin(b)*sin(a),70*cos(b)*sin(a)+24*sin(b)*cos(a),66*sin(b)];
      const path = samples(72,orbit);
      line(path.slice(36).concat([path[0]]),.5);
      line(path.slice(0,37));
      pin(orbit(t*1.35+2*i+pulse*.4),3.6);
    }
    face(ring(12+pulse*2,0),.32);
    pin([0,0,0],6);
  }

  function gear(t, pulse) {
    camera(-.42+.18*sin(.7*t),.22);
    const teeth = z => samples(8,a => {
      const turn = a+t*.22+pulse*.18;
      return [[-.26,52],[-.17,68],[.17,68],[.26,52]].map(([b,r])=>[r*cos(turn+b),r*sin(turn+b),z]);
    }).flat();
    const front=teeth(11), back=teeth(-11);
    line(back,.4,true);
    front.forEach((p,i)=>line([p,back[i]],.34));
    face(front,.09);
    line(ring(44,11),.56,true);
    line(ring(28,11),.56,true);
    line(ring(19,-11),.5,true);
    line(ring(19,11),1,true);
    for (let i=0;i<8;i++) {
      const a = tau*i/8+t*.22+pulse*.18;
      pin([36*cos(a),36*sin(a),11],1.65);
    }
  }

  function cap(t, pulse) {
    const yaw = .76+.16*sin(t*.65);
    camera(yaw,.45+.04*cos(t*.5));
    // Start the cylinder at its silhouette to keep the far rim behind the crown.
    const rim = y => samples(56,a=>[44*cos(a+yaw),y,44*sin(a+yaw)]);
    const band = rim(40);
    line(band.slice(28).concat([band[0]]),.31);
    face([...rim(-13).slice(0,29),...band.slice(0,29).reverse()],.13,.9);
    line(rim(32).slice(0,29),.76);
    const board = y => [[-52,y,-52],[52,y,-52],[52,y,52],[-52,y,52]];
    const top = board(-25), base = board(-19);
    face([top[0],base[0],base[3],base[2],top[2],top[3]],.18,.8);
    face(top,.24);
    const drop = 53+4*sin(t*1.7)+pulse*9;
    line([[0,-26,0],[52,-26,52],[drop,11,52]]);
    pin([0,-26,0],3);
    pin([drop,11,52],2.5);
    face([[drop,13,52],[drop+5,35,52],[drop-5,35,52]],.36);
  }

  function equalizer(t, pulse) {
    camera(-.32+.17*sin(.7*t),.2);
    for (let i=-4;i<=4;i++) {
      const x = i*16;
      const h = 12+(4-Math.abs(i))*(7+4*sin(i*3.6+t*3)+pulse*2)+6*cos(i+t*4);
      const row = y => [[x-5,y,-6],[x+5,y,-6],[x+5,y,6],[x-5,y,6]];
      const top=row(-h), bottom=row(h);
      face([top[0],bottom[0],bottom[3],top[3]],.1,.65);
      face([top[2],top[3],bottom[3],bottom[2]],.19+.09*sin(i+t*4),.91);
      face(top,.55);
      for (let y=-h+8;y<h-2;y+=8) line([[x-5,y,6],[x+5,y,6]],.51);
      line([[x-5,-h-6,0],[x+5,-h-6,0]]);
    }
  }

  function plane(t, pulse) {
    camera(.21*sin(t*.7),.24*cos(t*.78),.09*sin(t)-pulse*.18);
    const tip = [70,-59,0], ridge = [-25,9,32], fold = [-15,54,14], keel = [-9,18,0];
    face([ridge,fold,[5,29,0]],.08);
    face([fold,keel,tip,ridge],.28);
    face([[-72,-12,0],ridge,tip],.12);
    face([keel,[43,62,2],tip],.23);
    line([[6,20,1],[36,46,2],[57,-30,2]],.52);
    pin(tip,2.6);
  }

  function envelope(t, pulse) {
    camera(.28*sin(.75*t),.1,-.06*cos(t));
    const left=[-64,-15,7], right=[64,-15,7], a=[-64,60,7], b=[64,60,7];
    face([left,[0,-65,-10],right],.15,.84);
    const top=-43-14*pulse+2*sin(t*1.7);
    face([[-49,top,0],[49,top,0],[49,19,0],[-49,19,0]],.24,.5);
    line([[-49,-5,0],[-49,top,0],[49,top,0],[49,-5,0]]);
    for (let i=0;i<3;i++) {
      const y=top+12+i*10;
      line([[-36,y,0],[i===2?2:35,y,0]],.86);
    }
    face([a,left,[0,30,9],right,b],.13);
    face([a,[-12,22,10],[12,22,10],b],.1,.9);
    pin([0,29,11],3);
  }

  // The landing page keeps its orbital scene when JN-01 moves to chat.
  // A Fibonacci sphere spaces the nodes evenly. Connect neighbours once.
  let nodes, edges;
  function network(t) {
    if (!nodes) {
      nodes = Array.from({length:300}, (_,i) => {
        const y = 1 - (i+.5)/150;
        const theta = i*2.399963 + .05*sin(i*7);
        const r = 68*Math.sqrt(1-y*y);
        return [r*cos(theta), 68*y, r*sin(theta)];
      });
      edges=[];
      nodes.forEach(([x,y,z],i) => {
        for (let j=0;j<i;j++) {
          const [u,v,w]=nodes[j];
          if ((x-u)**2+(y-v)**2+(z-w)**2<340) edges.push([i,j]);
        }
      });
    }
    const turn=t*.13, tilt=.27*sin(t*.31);
    camera(turn,tilt,-.22);
    const dots=nodes.map(([x,y,z])=>[...project([x,y,z]),((z*cos(turn)-x*sin(turn))*cos(tilt)-y*sin(tilt))/68]);
    ctx.strokeStyle='#ff833c';
    for (const [i,j] of edges) {
      const [x,y,d]=dots[i], [u,v]=dots[j];
      ctx.globalAlpha=.24+.19*d;
      ctx.lineWidth=.26;
      ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(u,v); ctx.stroke();
    }
    dots.forEach(([x,y,d],i)=>{
      const bright=(1+sin(t*1.5+i*7))*.5;
      if (d>0 && i%9===0) { pin(nodes[i],.7+bright*.6); return; }
      ctx.fillStyle=d>.3 ? '#ffd49f' : '#ff7533';
      ctx.globalAlpha=.56+.37*d;
      ctx.beginPath(); ctx.arc(x,y,.47+.24*d+.23*bright,0,tau); ctx.fill();
    });
  }

  const icons = {network, work:layers, about:atom, experience:gear, education:cap, cca:equalizer, 'side-hustle':plane, contact:envelope};
  return function draw(sectionId, seconds, reaction=0, index=0) {
    const size = canvas.width/200;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (!icons[sectionId]) return;
    ctx.save();
    ctx.translate(canvas.width/2,canvas.height/2);
    ctx.scale(size,size);
    ctx.lineCap=ctx.lineJoin='round';
    light=ctx.createLinearGradient(0,-65,0,66);
    light.addColorStop(0,'#ffdb96');
    light.addColorStop(.5,'#ff9346');
    light.addColorStop(1,'#ff6323');
    glow = new Path2D();
    icons[sectionId](seconds,reaction,index);
    // Share the glow pass across all of the bright edges.
    ctx.globalCompositeOperation='lighter';
    ctx.strokeStyle='#ff6514';
    ctx.lineWidth=5;
    ctx.globalAlpha=.11+.12*reaction;
    ctx.stroke(glow);
    ctx.restore();
  };
};
