import * as T from 'three';

// Visual mesh only. The file contains 89 reduced parts, no B-rep or construction history.
// See the repository README for the little-endian record layout.
async function loadObjects() {
  const response = await fetch(new URL('./assets/arati/hull.bin',import.meta.url));
  if (!response.ok) throw new Error('Mesh unavailable');
  const bytes = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const materials = [0xd42c19,0xe7e6de,0x242932,0x4c5154,0x8b929a,0xd06d35,0x92bed6,0xb7c4c7,0x22554a,0x111215].map((color,i) =>
    new T.MeshPhongMaterial({color, specular:i===0||i===6 ? 0x888888:0x3d3d3d, shininess:i===0?68:36, side:T.DoubleSide,
      transparent:i===6, opacity:i===6 ? .33 : 1,depthWrite:i!==6}));
  const objects=[];
  let cursor=0;
  while (cursor<bytes.byteLength) {
    const [id,system,material] = new Uint8Array(bytes,cursor,3);
    const [n,k] = new Uint16Array(bytes,cursor+4,2);
    const shift = new T.Vector3(...new Int16Array(bytes,cursor+8,3));
    cursor+=14;
    const geometry=new T.BufferGeometry();
    const xyz=Float32Array.from(new Int16Array(bytes,cursor,n*3),v=>v/8);
    geometry.setAttribute('position',new T.BufferAttribute(xyz,3));
    cursor+=n*6;
    geometry.setAttribute('normal',new T.BufferAttribute(new Int8Array(bytes,cursor,n*3),3,true));
    cursor+=n*3+n%2;
    geometry.setIndex(new T.BufferAttribute(new Uint16Array(bytes,cursor,k*3),1));
    cursor+=k*6;
    const mesh = new T.Mesh(geometry,materials[material]);
    // The bow end cap stays with the fairing. The upper tab belongs to the housing.
    const nose=[48,65,66,71].includes(id);
    if(nose) shift.x=-220;
    if(id===70)shift.x=42;
    geometry.computeBoundingBox();
    const centre=geometry.boundingBox.getCenter(new T.Vector3());
    objects.push({mesh,shift,system:nose?1:id===70?4:system,id,centre,finish:mesh.material});
  }
  if (objects.length!==89) throw new Error('Incomplete mesh');
  return objects;
}

export async function mount(host) {
  const get = sel=>document.querySelector(sel);
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if (!context) throw new Error('3D unavailable');
  const parts = await loadObjects();
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-600,600,400,-400,1,6000);
  camera.up.set(0,0,1);
  const sky=new T.HemisphereLight(0xf3f8ff,0xc7d4e4,1.5);
  sky.position.set(0,0,1);
  scene.add(sky);
  function softbox(x,y,z,color,power) {
    const light=new T.DirectionalLight(color,power);
    light.position.set(x,y,z);
    scene.add(light);
  }
  softbox(-4,-5,8,0xfff4e7,2.05);
  softbox(1,6,2,0xd3e1ff,2.15);
  softbox(7,-1,1,0xffe0c7,1);
  for (const part of parts) scene.add(part.mesh);
  const slider=get('#spread');
  let yaw=-.46, pitch=.53, zoom=1, group=0, spread=+slider.value/100;
  let frame, ratio, axis='all';
  const accent=new T.MeshPhongMaterial({color:0xe33118,specular:0x775c4a,side:T.DoubleSide});
  const idle=new T.MeshPhongMaterial({color:0x76818c,transparent:true,opacity:.23,depthWrite:false});
  const drive={
    all:[[], 'Pick a motion to locate its thrusters in red.'],
    surge:[[11,29,38,43], 'One propeller at the stern drives the length of the hull.'],
    yaw:[[3,7,8,13,14,15,16,20,54,55], 'The side-facing pair can push the hull sideways or turn it about its vertical axis.'],
    heave:[[4,5,6,12,19,42,52,69,81,82], 'The fore and aft vertical pair can move the hull up and down or pitch the bow.'],
    roll:[[0,1,2,10,25,83], 'The wide spacing between the outboard thrusters gives them leverage to level the hull.']
  };
  const modes=[...document.querySelectorAll('[data-axis]')];
  function selectAxis(key) {
    axis=key;
    for(const button of modes) button.setAttribute('aria-pressed',button.dataset.axis===key);
    get('#axis-note').textContent=drive[key][1];
    draw();
  }
  for(const button of modes)button.onclick=()=>selectAxis(button.dataset.axis);
  get('.axes').hidden=false;
  function paint() {
    frame=0;
    const span = (group===6 ? 436+214*spread : group===4 ? 510+310*spread : group===3 ? 775+282*spread : 785+485*spread) / zoom;
    const half=span/2*Math.max(1,ratio*.64);
    const z = group===6 ? -18 : group===4 ? spread*90 : spread*29;
    camera.left=-half; camera.right=half;
    camera.top=half/ratio; camera.bottom=-camera.top;
    camera.position.set(1900*Math.sin(yaw)*Math.cos(pitch),-1900*Math.cos(yaw)*Math.cos(pitch),1900*Math.sin(pitch)+z);
    camera.lookAt(0,0,z);
    camera.updateProjectionMatrix();
    for (const {mesh,shift,system,id,centre,finish} of parts) {
      mesh.position.copy(shift).multiplyScalar(spread);
      if(group===6) {
        mesh.position.z+=centre.z * spread * 1.18;
        mesh.position.y+=centre.y * spread * .45;
      }
      mesh.material=group===3 && axis!=='all' ? (drive[axis][0].includes(id)?accent:idle) : finish;
      mesh.visible=!group || group===system || (group===4 && system===6);
    }
    renderer.render(scene,camera);
  }
  function draw(){if(!frame) frame=requestAnimationFrame(paint)}
  function measure(){
    const w=host.clientWidth, h=host.clientHeight;
    ratio=w/h;
    renderer.setSize(w,h,false);
    draw();
  }
  function turn(x,y=0){
    yaw+=x; pitch=Math.max(-1.51,Math.min(1.51,pitch+y)); draw();
  }
  function magnify(z){zoom=Math.min(2.6,Math.max(.72,zoom*z)); draw()}
  function setSpread(){spread=+slider.value/100;draw()}
  function reset(){
    yaw=-.46; pitch=.53; zoom=1; slider.value=86; setSpread();
  }
  slider.oninput=setSpread;
  get('#reset').onclick=()=>{get('#layers summary').click();reset()};
  get('#left').onclick=()=>turn(-.36);
  get('#right').onclick=()=>turn(.36);
  get('#plus').onclick=()=>magnify(1.22);
  get('#minus').onclick=()=>magnify(1/1.22);
  canvas.tabIndex=0;
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','Arati in 3D. Drag or use the arrow keys to rotate. Plus and minus zoom. Home resets the camera.');
  canvas.onkeydown=e=>{
    const action={ArrowLeft:()=>turn(-.16),ArrowRight:()=>turn(.16),ArrowUp:()=>turn(0,.13),ArrowDown:()=>turn(0,-.13),
      Home:reset,'+':()=>magnify(1.22),'=':()=>magnify(1.22),'-':()=>magnify(1/1.22)}[e.key];
    if (action){e.preventDefault();action()}
  };
  let prev;
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    prev=[e.clientX,e.clientY];
  };
  canvas.onpointermove=e=>{
    if(!prev||!canvas.hasPointerCapture(e.pointerId))return;
    turn((prev[0]-e.clientX)*.009,(e.clientY-prev[1])*.009);
    prev=[e.clientX,e.clientY];
  };
  canvas.onlostpointercapture=()=>{prev=null};
  const watcher=new ResizeObserver(measure);
  watcher.observe(host); measure(); paint();
  host.append(canvas);
  get('#fallback').hidden=true;
  get('.tools').hidden=get('.scale').hidden=false;
  canvas.addEventListener('webglcontextlost',()=>{
    canvas.hidden=true;get('#fallback').hidden=false;
    get('.tools').hidden=get('.scale').hidden=get('.axes').hidden=true;
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    canvas.hidden=false;get('#fallback').hidden=true;
    get('.tools').hidden=get('.scale').hidden=get('.axes').hidden=false;measure();
  });
  return selected=>{group=selected;zoom=1;selectAxis('all');draw()};
}
