// A continuous three-lobed tube with a moving studio reflection. No external models.
(() => {
  'use strict';
  const canvas=document.querySelector('#sculpture');
  if(!canvas)return;
  const gl=canvas.getContext('webgl',{alpha:true, antialias:true, premultipliedAlpha:false});
  if(!gl)return;
  function shader(type,src){
    const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    return s;
  }
  const prog=gl.createProgram();
  gl.attachShader(prog,shader(gl.VERTEX_SHADER,`
    attribute vec3 position, normal;
    attribute float occlusion;
    uniform vec3 angles, offset;
    uniform float size;
    varying vec3 N,P;
    varying float ao;
    mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
    vec3 orient(vec3 v) {
      v.yz=rot(angles.x)*v.yz;
      v.xz=rot(angles.y)*v.xz;
      v.xy=rot(angles.z)*v.xy;
      return v;
    }
    void main(){
      P=orient(position)*size+offset;N=orient(normal);ao=occlusion;
      float d=(13.0-P.z)/13.0;
      gl_Position=vec4(P.x/4.58,P.y/3.94,-P.z/9.0,d);
    }
  `));
  gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec3 N,P;
    varying float ao;
    uniform float time, material;
    float box(float a,float b,float s){return smoothstep(a-s,a+s,b);}
    float strip(float d,float w,float blur){return 1.-smoothstep(w,w+blur,abs(d));}
    void main(){
      vec3 n=normalize(N);
      vec3 v=normalize(vec3(0.,0.,13.)-P);
      vec3 r=reflect(-v,n);
      float spin=time*0.6;
      float k=r.y+.24*r.x+.11*sin(r.z*3.+spin)+.052*P.y;
      float a=r.x+.54*r.z+.09*P.x+.19*sin(spin);
      float rim=pow(1.-clamp(dot(n,v),0.,1.),2.8);
      float luminance=clamp(.59+.23*n.y-.24*n.x+.085*P.z,0.,1.);
      vec3 ink=vec3(.105,.03,.38);
      vec3 violet=vec3(.365,.105,.905);
      vec3 pearl=vec3(.861,.836,1.);
      vec3 blue=vec3(.305,.59,1.);
      if(material>0.5){ink=vec3(.195,.136,.314);violet=vec3(.655,.586,.838);pearl=vec3(1.);blue=vec3(.76,.93,1.);}
      vec3 c=mix(ink,violet,luminance);
      c=mix(c,pearl,smoothstep(.0,1.,luminance)*.63);
      c=mix(c,vec3(.18,.022,.65),(.26+.18*sin(a*2.))*smoothstep(-.8,.6,-P.y)*float(material<.5));
      c=mix(c,blue,.79*strip(k+.51,.057,.44)*smoothstep(-1.,.52,r.x));
      c=mix(c,vec3(.92,.56,1.),.63*strip(k-.19,.017,.38)*smoothstep(-.82,.73,-a));
      c=mix(c,ink,.74*strip(k+.07,.033,.24)*smoothstep(-.88,.3,r.z));
      c=mix(c,ink,.54*strip(a-.4,.017,.29));
      c=mix(c,pearl,.88*strip(k-.59,.074,.34));
      c=mix(c,vec3(.9,1.,1.),.96*strip(k-.72,.048,.104)*smoothstep(-1.,.19,r.z));
      c=mix(c,vec3(.99,.95,1.),.78*strip(a+.86,.061,.146)*smoothstep(-.76,.4,r.y));
      c=mix(c,vec3(1.,.83,1.),.84*strip(k+.65,.019,.095)*smoothstep(-.73,.35,-a));
      c+=vec3(.404,.62,.76)*strip(a-.73,.024,.072)*smoothstep(-.33,.51,r.z);
      c=mix(c,vec3(.537,.25,.973),.59*rim);
      c=mix(c,vec3(.94,.952,1.),pow(rim,2.3)*.94);
      c*=mix(vec3(.35,.21,.59),vec3(1.),ao);
      gl_FragColor=vec4(c,1.);
    }
  `));
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return;
  gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);
  const {sin,cos,PI,hypot}=Math, tau=2*PI;
  const center=t=>[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.09*sin(3*t)];
  const unit=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)};
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  function mesh(seg,side,sphere=false){
    const vertices=[],ix=[];
    const samples=Array.from({length:57},(_,j)=>center(j*tau/57));
    for(let i=0;i<=seg;i++){
      const u=i/seg,t=u*tau;
      let C=center(t),D=unit([cos(t)+4*cos(2*t),-sin(t)+4*sin(2*t),-3.27*cos(3*t)]);
      const A=unit(cross(D,[0,0,1])),B=cross(A,D);
      for(let j=0;j<=side;j++){
        const b=tau*j/side;
        const N=sphere?[cos(b)*sin(u*PI),sin(b)*sin(u*PI),cos(u*PI)]:A.map((x,n)=>x*cos(b)+B[n]*sin(b));
        const V=sphere?N:N.map((x,n)=>C[n]+x*.824);
        let shade=1;
        if(!sphere){
          let nearest=9;
          for(let a=0;a<samples.length;a++){
            const du=Math.abs(u-a/samples.length);if(du<.097||du>.903)continue;
            const w=samples[a],dx=V[0]-w[0],dy=V[1]-w[1],dz=V[2]-w[2];
            nearest=Math.min(nearest,dx*dx+dy*dy+dz*dz);
          }
          shade=.1+.9*Math.min(1,Math.max(0,(Math.sqrt(nearest)-.88)/1.9));
        }
        vertices.push(...V,...N,shade);
        if(i&&j){const d=i*(side+1)+j;ix.push(d-side-2,d-1,d,d-side-2,d,d-side-1)}
      }
    }
    const buffer=gl.createBuffer(),elements=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
    return {buffer,elements,length:ix.length};
  }
  const small=matchMedia('(max-width: 720px)');
  const knot=mesh(small.matches?180:276,small.matches?46:76),ball=mesh(36,44,true);
  const loc=n=>gl.getUniformLocation(prog,n);
  const angle=loc('angles'),offset=loc('offset'),scale=loc('size'),mat=loc('material'),time=loc('time');
  const attrs=['position','normal','occlusion'].map(x=>gl.getAttribLocation(prog,x));
  function draw(obj,a,b,c,x,y,z,s,m){
    gl.bindBuffer(gl.ARRAY_BUFFER,obj.buffer);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,obj.elements);
    attrs.forEach((l,i)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,i===2?1:3,gl.FLOAT,false,28,i*12)});
    gl.uniform3f(angle,a,b,c);gl.uniform3f(offset,x,y,z);gl.uniform1f(scale,s);gl.uniform1f(mat,m);
    gl.drawElements(gl.TRIANGLES,obj.length,gl.UNSIGNED_SHORT,0);
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let pitch=0,yaw=0,x=0,y=0,drag,active=true,loop=0,last=0,t=0;
  function size(){
    const w=Math.min(1440,Math.max(1,Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2))));
    canvas.width=w;canvas.height=Math.round(w*3.94/4.58);gl.viewport(0,0,w,canvas.height);
  }
  function paint(){
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(time,t);
    draw(knot,-.24+.12*sin(t*.57)+pitch,.19+.19*sin(t*.47)+yaw,.44+.12*sin(t*.4),.13,.06+.103*sin(t*1.11),0,.947,0);
    draw(ball,0,0,0,3.04,2.52+.15*sin(t*1.3),.26,.345,1);
    draw(ball,0,0,0,-3.41,-1.91+.16*cos(t*1.17),.88,.399,0);
    draw(ball,0,0,0,-3.11,2.6+.14*cos(t),-.11,.148,1);
    draw(ball,0,0,0,3.42,-1.32+.128*cos(t*1.67),1,.169,0);
  }
  function animate(now){
    loop=0;if(!active||document.hidden)return;
    const dt=now-last;
    if(!last||dt>=(small.matches?32:21)||drag){
      t+=reduce.matches?0:Math.min(.05,dt/1000);last=now;
      pitch+=(y-pitch)*.14;yaw+=(x-yaw)*.14;paint();
    }
    if(!reduce.matches||Math.abs(x-yaw)+Math.abs(y-pitch)>.004)loop=requestAnimationFrame(animate);
  }
  const start=()=>{if(!loop&&active&&!document.hidden)loop=requestAnimationFrame(animate)};
  size();paint();canvas.classList.add('ready');
  canvas.addEventListener('webglcontextlost',()=>{active=false;canvas.classList.remove('ready')});
  canvas.addEventListener('pointerdown',event=>{
    if(!event.isPrimary)return;canvas.setPointerCapture(event.pointerId);
    drag=[event.clientX,event.clientY,x,y];canvas.classList.add('grabbing');
  });
  canvas.addEventListener('pointermove',event=>{
    if(drag){
      x=drag[2]+(event.clientX-drag[0])*.009;y=drag[3]+(event.clientY-drag[1])*.006;
    }else if(!reduce.matches&&event.pointerType==='mouse'){
      const b=canvas.getBoundingClientRect();x=(event.clientX-b.left-b.width*.5)*.001;y=(event.clientY-b.top-b.height*.5)*.001;
    }
    start();
  });
  const reset=()=>{x=y=0;drag=null;canvas.classList.remove('grabbing');start()};
  canvas.addEventListener('lostpointercapture',reset);
  canvas.addEventListener('pointerleave',()=>{if(!drag)reset()});
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Home'].includes(e.key))return;
    e.preventDefault();
    if(e.key==='Home')reset();else{ x+=(e.key==='ArrowRight')*.25-(e.key==='ArrowLeft')*.25;y+=(e.key==='ArrowDown')*.25-(e.key==='ArrowUp')*.25;start() }
  });
  new ResizeObserver(()=>{size();paint()}).observe(canvas);
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;start()}).observe(canvas);
  document.addEventListener('visibilitychange',start);reduce.addEventListener('change',start);start();
})();
