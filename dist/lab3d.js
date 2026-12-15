/* Locally bundled Three.js workbench. All readings are ideal teaching models. */
let benchCleanup=()=>{};
function disposeLab3D(){benchCleanup();benchCleanup=()=>{};}
function modelReading(mode,a,b){
  if(mode==='circuit')return {value:a/b,unit:'A',detail:`${a.toFixed(1)} V / ${b} Ω`,x:a};
  if(mode==='pendulum')return {value:2*Math.PI*Math.sqrt(a/9.81),unit:'s per oscillation',detail:`Length ${a.toFixed(2)} m · small-angle model`,x:a};
  if(mode==='density')return {value:b/a,unit:'g/cm³',detail:`Mass ${b} g / displaced volume ${a} cm³`,x:a};
  if(mode==='osmosis')return {value:100*(b-a)/a,unit:'% mass change',detail:`Initial ${a.toFixed(2)} g; final ${b.toFixed(2)} g. Entered example masses, not a prediction of tissue behaviour.`,x:a};
  if(mode==='microscope')return {value:Math.round(a*b),unit:'× magnification',detail:`Eyepiece ${a}× · objective ${b}×`,x:b};
  if(mode==='neutralization'){const excess=.1*(a-25)/1000,volume=(25+a)/1000;const ph=Math.abs(excess)<1e-12?7:excess>0?14+Math.log10(excess/volume):-Math.log10(-excess/volume);return {value:ph,unit:'pH (ideal)',detail:`25 mL 0.10 mol/L strong acid + ${a} mL 0.10 mol/L strong alkali at 25°C`,x:a};}
  if(mode==='chromatography')return {value:.65,unit:'Rf, purple component',detail:`Solvent front ${a} cm; component ${(a*.65).toFixed(1)} cm. Illustrative ink.`,x:a};
  if(mode==='spring')return {value:a/b,unit:'m extension',detail:`Ideal elastic region: extension = ${a} N / ${b} N m⁻¹. Real spring limits must be established safely.`,x:a};
  if(mode==='lever')return {value:a*b,unit:'N m moment',detail:`Moment = ${a} N × ${b} m perpendicular distance. One force only; this does not establish beam balance.`,x:b};
  if(mode==='refraction')return {value:Math.asin(Math.sin(a*Math.PI/180)/b)*180/Math.PI,unit:'° refracted angle',detail:`Air (n≈1) to medium n=${b.toFixed(1)}. Both angles measured from the normal; incidence ${a}°.`,x:a};
  if(mode==='expansion')return {value:a,unit:'°C bath setting',detail:'Balloon size is a qualitative illustration, not a measured or predicted gas volume. No gas-law numerical treatment is implied.',x:a};
  return {value:a,unit:'% of separation demonstrated',detail:'Insoluble sand remains as residue; water passes through. Filtrate is not drinking water.',x:a};
}
function mountLab3D(mode){
  disposeLab3D();const host=document.querySelector('#bench-canvas');
  if(!host||!host.appendChild||typeof THREE==='undefined'||!document.createElement)return;
  let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});}catch{host.innerHTML='<p class="bench-fallback">3D graphics are unavailable on this device. Use the realistic reference, apparatus list and drawing guide below.</p>';return;}
  const scene=new THREE.Scene();scene.background=new THREE.Color('#e6dfd2');
  const camera=new THREE.PerspectiveCamera(42,1,.1,100);let az=.55,el=.65,distance=10;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));host.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','Interactive three-dimensional apparatus. Drag to rotate; use the zoom buttons.');renderer.domElement.setAttribute('role','img');
  scene.add(new THREE.HemisphereLight(0xffffff,0x605949,2));const light=new THREE.DirectionalLight(0xffffff,2.2);light.position.set(2,8,5);scene.add(light);
  const group=new THREE.Group();scene.add(group);const moving=[];
  const mat=(c,alpha=1)=>new THREE.MeshStandardMaterial({color:c,roughness:.38,metalness:c===0xaaaaaa?.65:.12,side:THREE.DoubleSide,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1});
  function mesh(geo,c,x,y,z,name,alpha=1,parent=group){const o=new THREE.Mesh(geo,mat(c,alpha));o.position.set(x,y,z);o.userData.label=name||'';parent.add(o);return o;}
  const box=(x,y,z,w,h,d,c,n,parent)=>mesh(new THREE.BoxGeometry(w,h,d),c,x,y,z,n,1,parent);
  const cyl=(x,y,z,r,h,c,n,alpha=1)=>mesh(new THREE.CylinderGeometry(r,r,h,32,1,alpha<1),c,x,y,z,n,alpha);
  const ball=(x,y,z,r,c,n)=>mesh(new THREE.SphereGeometry(r,24,16),c,x,y,z,n);
  function line(points,c,r=.035,n='Connecting lead'){const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return mesh(new THREE.TubeGeometry(curve,40,r,8,false),c,0,0,0,n);}
  function label(text,x,y,z){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=96;const ctx=canvas.getContext('2d');if(!ctx)return;ctx.fillStyle='#fdf9ef';ctx.fillRect(0,0,512,96);ctx.fillStyle='#282522';ctx.font='bold 32px sans-serif';ctx.textAlign='center';ctx.fillText(text,256,61);const map=new THREE.CanvasTexture(canvas),sp=new THREE.Sprite(new THREE.SpriteMaterial({map,depthTest:false}));sp.scale.set(1.8,.34,1);sp.position.set(x,y,z);group.add(sp);}
  function beaker(x,z,name,colour=0x78b9bc){cyl(x,.95,z,.52,1.55,0xcde9eb,name,.24);cyl(x,.55,z,.48,.7,colour,'Liquid in '+name,.45);label(name,x,1.95,z);}
  box(0,-.2,0,7,.25,4.6,0x98816b,'Laboratory bench');
  if(mode==='circuit'){
    box(-2,.15,0,1.1,.55,.8,0x353535,'Low-voltage battery holder');cyl(-2,.53,0,.2,.25,0xaaaaaa,'Battery terminals');label('Low voltage only',-2,1.35,0);
    box(0,.05,1,1.3,.18,.7,0xc4ad8c,'Resistor board');cyl(0,.35,1,.18,.65,0xb29a6a,'Resistor').rotation.z=Math.PI/2;label('Resistor',0,1,1);
    for(const [x,z,s] of [[2,0,'A'],[0,-1.25,'V']]){box(x,.5,z,1.1,.9,.55,0x292c2d,s==='A'?'Ammeter: series':'Voltmeter: parallel');box(x,.68,z+.29,.86,.42,.025,0xf1ead8,'Meter display');for(const dx of [-.3,.3])ball(x+dx,.21,z+.31,.09,dx<0?0x151515:0xc34340,'Banana socket');label(s,x,1.25,z);}
    line([[-2,.35,.45],[-2.3,.1,1.3],[-.6,.22,1]],0xc8423d);line([[.6,.22,1],[2.3,.08,1],[2.3,.21,.32]],0xc8423d);line([[1.7,.21,.32],[2.4,.08,-.7],[-1.5,.1,-.7],[-2,.35,-.4]],0x242424);
    line([[-.6,.22,1],[-.8,.1,-1],[-.3,.21,-.94]],0x242424);line([[.6,.22,1],[.8,.1,-1],[.3,.21,-.94]],0xc8423d);
  }else if(mode==='pendulum'){
    box(-1.6,0,0,1.5,.15,1.4,0x363636,'Retort stand base');cyl(-1.6,1.7,0,.045,3.4,0xaaaaaa,'Stand');box(-.6,3.35,0,2,.09,.1,0xaaaaaa,'Support arm');
    const pivot=new THREE.Group();pivot.position.set(.3,3.3,0);group.add(pivot);const string=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,2.2),mat(0xeeeeee));string.position.y=-1.1;pivot.add(string);const bob=new THREE.Mesh(new THREE.SphereGeometry(.23,24,16),mat(0xaaaaaa));bob.position.y=-2.2;pivot.add(bob);moving.push({pivot,string,bob});label('Pivot → string → bob',.3,3.85,0);
  }else if(mode==='microscope'){
    box(0,.08,0,1.7,.25,1.3,0x282c2d,'Microscope base');box(-.55,1.2,-.15,.3,2.2,.45,0xd6d7d0,'Microscope arm');box(.1,1.15,.15,1.6,.12,1,0x272b2c,'Stage');box(.15,1.24,.15,.7,.025,.28,0x9bc5c0,'Prepared onion epidermis slide');cyl(.1,1.8,.15,.1,.6,0xaaaaaa,'Objective lens');cyl(.1,2.4,.15,.2,.65,0xd6d7d0,'Body tube');cyl(.1,2.85,.15,.13,.3,0x25292c,'Eyepiece');ball(-.75,1.5,.15,.18,0x282c2d,'Focus knob');cyl(.1,.45,.15,.22,.1,0xffffff,'Illuminator');label('Eyepiece',.1,3.25,.15);label('Stage & slide',.4,.8,1.1);
  }else if(mode==='filtration'){
    box(-1.3,0,0,1.3,.12,1.1,0x333333,'Stand base');cyl(-1.3,1.6,0,.045,3.2,0xaaaaaa,'Retort stand');line([[-1.3,2.6,0],[-.2,2.6,0]],0xaaaaaa,.045,'Clamp');
    const funnel=mesh(new THREE.ConeGeometry(.65,.9,40,1,true),0xcae2e6,0,2.3,0,'Filter funnel',.35);funnel.rotation.z=Math.PI;const paper=mesh(new THREE.ConeGeometry(.56,.75,40,1,true),0xf5efe0,0,2.36,0,'Filter paper',.8);paper.rotation.z=Math.PI; cyl(0,1.6,0,.08,.65,0xcde7ea,'Funnel stem',.4);beaker(0,0,'Filtrate');ball(0,2.1,0,.2,0xa0835b,'Sand residue');beaker(2,0,'Sand + water',0xb19570);
  }else if(mode==='neutralization'){
    box(-1.3,0,0,1.2,.12,1.2,0x333333,'Stand base');cyl(-1.3,1.8,0,.04,3.6,0xaaaaaa,'Stand');line([[-1.3,3,0],[0,3,0]],0xaaaaaa,.04,'Burette clamp');cyl(0,2.6,0,.1,2.1,0xd9edef,'Burette',.4);cyl(0,1.45,0,.035,.25,0xaaaaaa,'Burette tip');box(0,1.55,0,.4,.06,.07,0x292c2d,'Tap');mesh(new THREE.CylinderGeometry(.18,.65,.9,40,1,true),0xd1e9e9,0,.55,0,'Conical flask',.3);const liquid=cyl(0,.22,0,.5,.25,0xdfa4b5,'Indicator solution',.6);moving.push({liquid});label('Burette: alkali',.4,3.9,0);label('Flask: acid',.8,.8,1);
  }else if(mode==='chromatography'){
    cyl(0,1.2,0,1,2.4,0xd3e4e5,'Chromatography chamber',.22);cyl(0,.2,0,.94,.25,0x8ab8ba,'Solvent, below baseline',.4);box(0,1.4,0,.7,2,.025,0xf4eee0,'Chromatography paper');box(0,.56,.03,.68,.018,.02,0x666666,'Pencil baseline');for(const [y,c]of [[.95,0xbe659b],[1.5,0x7f69ae],[1.95,0x5b897a]])box(0,y,.035,.55,.14,.01,c,'Separated pigment band');label('Paper & solvent front',0,2.9,0);
  }else if(mode==='density'){
    cyl(0,1.35,0,.48,2.7,0xcfe3e7,'Measuring cylinder',.25);cyl(0,.65,0,.44,1.3,0x64a7b3,'Water',.5);box(0,.45,0,.45,.55,.4,0x7d7366,'Irregular solid, represented by block');box(-2,.15,0,1.3,.3,1,0xd9d9d1,'Balance');label('Read meniscus at eye level',0,3,0);label('Balance',-2,.9,0);
  }else if(mode==='spring'){
    box(-1.5,0,0,1.4,.15,1.4,0x333333,'Stand base');cyl(-1.5,1.8,0,.045,3.6,0xaaaaaa,'Clamp stand');box(-.6,3.55,0,1.9,.08,.1,0xaaaaaa,'Clamp arm');
    const points=Array.from({length:121},(_,i)=>{const t=i/120;return [.3+.18*Math.cos(t*Math.PI*18),3.4-1.3*t,.18*Math.sin(t*Math.PI*18)];});const spring=line(points,0xb3a06d,.035,'Spring coils');const load=cyl(.3,1.8,0,.24,.35,0x555555,'Load hanger');box(1.15,1.8,0,.12,3.1,.1,0xf2e9d5,'Vertical ruler');label('Unloaded length + extension',.2,4,0);moving.push({spring,load});
  }else if(mode==='lever'){
    box(0,.05,0,1.4,.15,1.2,0x333333,'Stable base');mesh(new THREE.ConeGeometry(.45,1,4),0xaaaaaa,0,.65,0,'Pivot support');box(0,1.2,0,4,.13,.32,0xc2ac81,'Rigid beam');const load=cyl(-1, .75,0,.22,.5,0x555555,'Applied force load');label('Pivot',0,1.85,0);label('Perpendicular distance',-1.2,2.5,0);moving.push({load});
  }else if(mode==='refraction'){
    box(0,.15,.6,4,.35,1.8,0xabcfd6,'Transparent medium',group);line([[0,.4,-1.7],[0,.4,1.7]],0x777777,.018,'Normal to boundary');const incident=line([[-1.4,.45,-1.4],[0,.45,0]],0xc44747,.028,'Incident light ray');const refracted=line([[0,.45,0],[.8,.45,1.2]],0xc44747,.028,'Refracted light ray');label('Air',-1.3,1,-1.2);label('Higher-index medium',.8,1.1,1.1);moving.push({incident,refracted,last:''});
  }else if(mode==='expansion'){
    beaker(0,0,'Warm-water bath',0x8db5ba);mesh(new THREE.CylinderGeometry(.17,.35,.8,32),0xcce4e4,0,.8,0,'Flask with air',.38);cyl(0,1.45,0,.1,.5,0xcce4e4,'Flask neck',.38);const balloon=ball(0,1.92,0,.25,0xcfa3b5,'Flexible balloon');cyl(1.4,1.15,0,.035,1.5,0xdddddd,'Bath thermometer',.65);label('Qualitative expansion',.3,3,0);moving.push({balloon});
  }else {beaker(-1.2,0,'Distilled water');beaker(1.2,0,'Salt solution');for(const x of [-1.2,1.2])box(x,.65,0,.18,1,.18,0xe8d8a0,'Potato strip');label('Equal starting strips',0,2.6,0);}
  const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let drag=null,stopped=false,frame=0,running=true,time=0,last=0;
  const resize=()=>{const w=host.clientWidth||600,h=host.clientHeight||380;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();};resize();const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;observer?.observe(host);
  function down(e){drag={x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY};renderer.domElement.setPointerCapture?.(e.pointerId);}
  function move(e){if(!drag)return;az-=(e.clientX-drag.x)*.008;el=Math.max(.18,Math.min(1.35,el+(e.clientY-drag.y)*.006));drag.x=e.clientX;drag.y=e.clientY;}
  function up(e){if(drag&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<8){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(group.children,true).find(x=>x.object.userData.label);if(hit)document.querySelector('#bench-part').textContent=hit.object.userData.label;}drag=null;}
  renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',()=>drag=null);
  const action=e=>{const id=e.target.closest('button')?.id;if(id==='bench-in')distance=Math.max(4,distance-1);if(id==='bench-out')distance=Math.min(16,distance+1);if(id==='bench-reset'){az=.55;el=.65;distance=10;}if(id==='bench-play'){running=!running;e.target.textContent=running?'Pause motion':'Resume motion';}};document.addEventListener('click',action);
  function tick(now){if(stopped)return;const dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(running)time+=dt;const a=Number(document.querySelector('#model-a')?.value||1);if(mode==='pendulum'){const m=moving[0],length=a*2;m.string.scale.y=length/2.2;m.string.position.y=-length/2;m.bob.position.y=-length;m.pivot.rotation.z=.18*Math.cos(time*Math.sqrt(9.81/a));}if(mode==='neutralization')moving[0].liquid.material.color.set(a<24.9?0xe0b7c9:a>25.1?0xb291bb:0xc7dac1);const b=Number(document.querySelector('#model-b')?.value||1);if(mode==='expansion'){const factor=1+Math.max(0,a-20)*.012;moving[0].balloon.scale.set(factor,factor,factor);}if(mode==='spring'){const m=moving[0],extension=a/b;m.spring.scale.y=1+extension;m.spring.position.y=-3.4*extension;m.load.position.y=1.8-1.3*extension;}if(mode==='lever')moving[0].load.position.x=-b*1.7;if(mode==='refraction'){const m=moving[0],key=a+':'+b;if(m.last!==key){const ir=a*Math.PI/180,rr=Math.asin(Math.sin(ir)/b);for(const [o,pts]of [[m.incident,[[-1.6*Math.sin(ir),.45,-1.6*Math.cos(ir)],[0,.45,0]]],[m.refracted,[[0,.45,0],[1.6*Math.sin(rr),.45,1.6*Math.cos(rr)]]]]){o.geometry.dispose();o.geometry=new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...pts[0]),new THREE.Vector3(...pts[1])),2,.028,8,false);}m.last=key;}}camera.position.set(distance*Math.cos(el)*Math.sin(az),distance*Math.sin(el),distance*Math.cos(el)*Math.cos(az));camera.lookAt(0,1.2,0);renderer.render(scene,camera);frame=requestAnimationFrame(tick);}frame=requestAnimationFrame(tick);
  benchCleanup=()=>{stopped=true;cancelAnimationFrame(frame);observer?.disconnect();document.removeEventListener('click',action);scene.traverse(o=>{o.geometry?.dispose();const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];ms.forEach(m=>{m.map?.dispose();m.dispose();});});renderer.dispose();renderer.domElement.remove();};
}
