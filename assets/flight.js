// Local Three.js scene. All models are built from geometry, including the swept wings.
function flight(){
 const T=THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,80);
 camera.position.z=13.45;
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(1100,1100,false);
 const canvas=renderer.domElement;
 document.querySelector('#stage').append(canvas);
 scene.add(new T.HemisphereLight(0xfffaff,0x7787cc,2.1));
 function light(x,y,z,c,p){const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)}
 light(-3,6,4,0xfff3e5,2);light(4,1,-2,0xffad59,3);
 const jet=new T.Group(),bag=new T.Group(),book=new T.Group();
 scene.add(jet,bag,book);
 const white=0xe6efff,ink=0x071429,blue=0x094aea,orange=0xff5210,metal=0xa7bada,gold=0xffbe55;
 let group=jet;
 function mesh(g,c,x=0,y=0,z=0){let m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.36,metalness:c===metal?.55:.14,side:T.DoubleSide}));m.position.set(x,y,z);group.add(m);return m}
 function oval(x,y,z,a,b,d,c){let m=mesh(new T.SphereGeometry(1,40,24),c,x,y,z);m.scale.set(a,b,d);return m}
 function box(x,y,z,a,b,d,c,r=.05){
 let s=new T.Shape();r=Math.min(r,a/3,b/3,d/3);let w=a/2-r,h=b/2-r;
 s.moveTo(-w,-h);s.lineTo(w,-h);s.lineTo(w,h);s.lineTo(-w,h);s.closePath();
 return mesh(new T.ExtrudeGeometry(s,{depth:d-2*r,bevelThickness:r,bevelSize:r,bevelSegments:6}),c,x,y,z-d/2+r)}
 function lathe(profile,c,x=0,y=0,z=0){let m=mesh(new T.LatheGeometry(profile.map(([u,r])=>new T.Vector2(r,u)),72),c,x,y,z);m.rotation.z=-Math.PI/2;return m}
 // Radius and centreline of each fuselage station, nose to tail.
 const stations=[[-3.4,.001,-.125],[-3.37,.078,-.12],[-3.29,.15,-.11],[-3.14,.216,-.084],[-3,.253,-.06],[-2.81,.325,-.009],[-2.64,.35,0],[-2.4,.357,0],[1.68,.357,0],[2.12,.33,.02],[2.56,.248,.076],[3.22,.08,.17],[3.37,.032,.18]];
 const navy=0x092960, copper=0xff722c, fans=[],lights=[];
 function grid(n,m,point,color){
  let pos=[],uv=[],faces=[];
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   let a=i/n,b=j/m,idx=pos.length/3;
   pos.push(...point(a,b));uv.push(a,b);
   if(i*j)faces.push(idx-m-2,idx-1,idx,idx-m-2,idx,idx-m-1);
  }
  let g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(faces);g.computeVertexNormals();return mesh(g,color)
 }
 // Print the livery onto the curved surface rather than placing flat decals.
 function paint(k){
  const c=document.createElement('canvas');c.width=4096;c.height=768;
  let p=c.getContext('2d');p.fillStyle='#f8fbff';p.fillRect(0,0,4096,768);
  p.fillStyle='#0a2857';p.beginPath();p.moveTo(0,563);p.bezierCurveTo(1800,590,2990,590,3340,287);p.lineTo(3630,0);p.lineTo(4096,0);p.lineTo(4096,768);p.lineTo(0,768);p.fill();
  p.strokeStyle='#ff752c';p.lineWidth=17;p.stroke();
  p.fillStyle='#082456';p.font='italic 900 126px Arial';p.save();p.translate(1260,244);p.scale(k,1);p.textAlign='center';p.fillText('A E R I S',0,0);p.restore();
  function rect(x,y,w,h,r,col){p.beginPath();p.roundRect(x,y,w,h,r);p.fillStyle=col;p.fill()}
  for(let x=763;x<3070;x+=57){
   if(Math.abs(x-1960)<72||Math.abs(x-2100)<72)continue;
   rect(x-3,318,33,52,15,'#a5afbe');rect(x,321,27,46,12,'#071932')
  }
  for(let x of [651,1960,2100,3150]){
   rect(x-53,264,106,250,19,'#758399');rect(x-48,269,96,240,15,'#edf3fc');
   rect(x-12,324,24,38,10,'#172a46');rect(x+9,405,23,6,2,'#30445b')
  }
  p.fillStyle='#06172c';
  for(let poly of [[[202,0],[275,0],[328,184],[244,231]],[[249,241],[331,195],[402,203],[380,286],[276,287]],[[393,286],[415,204],[486,238],[499,282]]]){
   p.beginPath();poly.forEach(([x,y])=>p.lineTo(x,y));p.fill()
  }
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map
 }
 function airfoil(rows,k,vertical,color){
  // Each cross section uses a rounded leading edge and a tapered trailing edge.
  let wing=grid(rows.length-1,48,(u,v)=>{
   let [span,x,chord,h,t]=rows[Math.round(u*(rows.length-1))],theta=v*Math.PI*2;
   let a=(1-Math.cos(theta))/2,y=h+Math.sin(theta)*t*(1-.63*a);
   return vertical?[x+a*chord,span,y]:[x+a*chord,y,k*span]
  },color);return wing
 }
 airfoil([[.17,1.71,1.34,0,.064],[.39,2.1,1,0,.056],[1.24,2.81,.4,0,.024],[1.27,2.84,.37,0,0]],1,true,navy);
 for(let k of [-1,1]){
  const body=grid(250,64,(u,v)=>{
   let x=-3.4+6.77*u,n=1;
   while(n<stations.length-1&&stations[n][0]<x)n++;
   let [a,r,h]=stations[n-1],[b,s,l]=stations[n],w=(x-a)/(b-a);
   let radius=r+w*(s-r);
   return [x,h+w*(l-h)-radius*Math.cos(v*Math.PI),k*radius*Math.sin(v*Math.PI)]
  },0xffffff);body.material.map=paint(k);
  let emblem=mesh(new T.ShapeGeometry(new T.Shape([[2.31,.45],[2.95,1.15],[2.75,.65],[3.06,.82],[2.64,.39],[2.81,.79]].map(p=>new T.Vector2(...p)))),copper);
  let attr=emblem.geometry.attributes.position;
  for(let j=0;j<attr.count;j++)attr.setZ(j,k*(.074-.033*attr.getY(j)));
  let rows=[[.16,-.97,1.89,-.175,.113],[.58,-.754,1.66,-.139,.091],[1.27,-.354,1.24,-.078,.067],[2.6,.47,.59,.109,.039],[3.04,.755,.384,.202,.024],[3.17,.862,.29,.26,.016]];
  airfoil(rows,k,false,0xc0cde0);
  airfoil([rows[5],[3.23,.93,.26,.34,.014],[3.34,1.09,.16,.575,.012],[3.35,1.14,.11,.61,0]],k,false,navy);
  airfoil([[.08,2.19,.94,.13,.048],[1.07,2.94,.26,.245,.017],[1.16,3.04,.13,.263,0]],k,false,0xc6d4e4);
  for(let j=1;j<4;j++){
   let [z,x,w,y]=rows[j];
   oval(x+w-.17,y-.02,k*z,.21,.048,.034,0x8293ab)
  }
  let z=k*1.14,y=-.423;
  oval(-.25,-.235,z,.47,.184,.073,metal);
  lathe([[-.98,.239],[-.926,.26],[-.78,.269],[-.58,.26],[-.26,.224],[-.24,.19],[-.31,.172]],navy,0,y,z);
  lathe([[-.87,.266],[-.954,.257],[-.988,.238],[-.984,.213],[-.94,.207],[-.81,.197]],metal,0,y,z);
  lathe([[-.43,.176],[-.15,.187],[-.101,.142],[-.08,.073],[.03,.026]],0x434d5b,0,y,z);
  lathe([[-.37,.242],[-.34,.238]],copper,0,y,z);
  oval(-.811,y,z,.014,.206,.206,ink);
  let rotor=new T.Group();rotor.position.set(-.83,y,z);jet.add(rotor);fans.push(rotor);
  for(let j=0;j<22;j++){
   let blade=mesh(new T.BoxGeometry(.012,.153,.022),0x637588);
   let a=j*Math.PI/11;blade.position.set(0,.122*Math.cos(a),.122*Math.sin(a));
   blade.rotation.set(a+.22,.54,0);rotor.add(blade)
  }
  oval(-.852,y,z,.091,.059,.059,0x233349);
  let bulb=oval(.93,.335,k*3.23,.032,.025,.025,k>0?0xfc3e23:0x1df29e);
  bulb.material.emissive.copy(bulb.material.color);lights.push(bulb)
 }
 lathe([[-.02,.035],[.015,.025]],ink,3.36,.18,0);
 jet.scale.setScalar(.955);

 group=bag;
 for(let i of [-1,1]){
 box(.58*i,1.94,0,.105,1.58,.12,metal);
 for(let j of [-1,1])oval(i*.98,-2.16,j*.42,.17,.23,.17,ink)}
 box(0,2.72,0,1.36,.185,.21,ink);
 box(0,-.23,0,2.76,3.8,1.44,orange,.28);
 box(0,-.23,0,2.8,3.82,.12,ink);
 for(let j of [-1,1])for(let i=-3;i<=3;i++)box(i*.337,-.23,j*.703,.14,3.19,.13,orange,.04);
 box(.73,.67,.835,.66,1,.08,white).rotation.z=-.24;
 for(let i=0;i<9;i++)box(.46+i*.05,.48,.89,i%2?.02:.036,.23,.02,ink).rotation.z=-.24;
 group=book;
 box(0,0,0,3.34,4.55,.29,0x031a56,.09);
 box(.04,0,.15,3.18,4.38,.16,white);
 box(0,0,.26,3.34,4.55,.11,0x052780);
 for(let w of [1,.51]){let ring=mesh(new T.TorusGeometry(.92,.032,10,90),gold,0,.14,.34);ring.scale.x=w}
 for(let i of [-1,0,1])box(0,.14+i*.42,.34,i?1.64:1.85,.049,.045,gold);
 box(0,.14,.34,.044,1.8,.045,gold);
 box(0,-1.45,.34,.7,.41,.035,gold);oval(0,-1.45,.37,.14,.14,.03,ink);
 let wide=false; let yaw=0,pitch=0,down=null,last=-1,epoch=0,mode='intro';
 const replay=document.querySelector('#replay');
 function launch(){
  if(window.still)return;
  yaw=pitch=0;mode='fly';epoch=performance.now();
 }
 replay.onclick=launch;
 document.getElementById('pay').addEventListener('click',()=>{if(paid)launch()});
 addEventListener('keydown',e=>{if(e.code==='KeyR'&&!replay.hidden)launch()});
 canvas.onpointerdown=e=>{down=e;mode='hold';canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(down){yaw+=(e.clientX-down.clientX)*.012;pitch+=(e.clientY-down.clientY)*.012;down=e;if(window.still)render(0)}};
 canvas.onlostpointercapture=()=>down=null;
 function smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 function render(time){
  let i=window.pageNo,m=[jet,bag,null,null,null,bag,jet,book,null,null,jet,jet][i];
  canvas.style.display=m?'block':'none';
  replay.hidden=m!==jet||window.still;
  for(let item of [jet,bag,book])item.visible=item===m;
  if(last!==i){yaw=pitch=0;last=i;epoch=performance.now();mode='intro'}
  let flying=mode==='fly'&&m===jet&&!window.still&&time-epoch<5500;
  if(flying!==wide){
   wide=flying;
   if(wide){
    renderer.setSize(1920,1080,false);
    camera.setViewOffset(670,670,-618,-24,1280,720);
    canvas.style.cssText='width:1280px;height:720px;right:0;top:0;pointer-events:none';
   }else{
    renderer.setSize(1100,1100,false);
    camera.clearViewOffset();camera.aspect=1;
    canvas.style.cssText=m?'':'display:none';
   }
   camera.updateProjectionMatrix()
  }
  if(!m)return;
  let t=window.still?0:time/1000,age=(time-epoch)/1000;
  let intro=window.still||mode==='hold'?0:1-smooth(age/(m===jet?2.45:.9));
  if(m===jet){
   let azimuth=({6:1.04,10:1.43,11:.43}[i]||.87)+.095*Math.sin(.63*t);
   let bank=.22+.095*Math.sin(t*.76),climb=(i===11?-.34:-.105)+.033*Math.sin(t*.8);
   let x=0,y=.078*Math.sin(t*1.1),z=0;
   if(mode==='fly'&&!window.still){
    // Tracking camera: approach, bank past the lens, rejoin from the horizon.
    if(age<2.1){
     let a=smooth(age/2.1),pass=Math.max(0,(age-1.14)/.96);
     azimuth+=(1.47-azimuth)*a;bank-=.93*a;climb-=.34*a;
     z=5.8*a+3*pass;x=-8.9*pass*pass;y+=4.4*pass*pass;
    }else{
     let a=1-smooth((age-2.1)/3.3);
     x=11*a;y-=1.5*a;z=-11*a;azimuth-=.78*a;bank+=.75*a;climb-=.32*a;
    }
   }else{
    x=6.9*intro;y-=1.7*intro;z=-8*intro;
    bank+=.7*intro;azimuth-=.6*intro;climb-=.28*intro;
   }
   m.rotation.set(bank+pitch,azimuth+yaw,climb,'ZXY');
   m.position.set(x,y,z);
   fans.forEach(f=>f.rotation.x=t*3.2);
   lights.forEach(l=>l.material.emissiveIntensity=t%1.6<.11?6:.65);
  }else{
   m.rotation.set(.18+pitch+.05*Math.sin(t),(i===5?.63:-.46)+yaw+.14*Math.sin(.82*t)+intro*1.6,.12+.045*Math.sin(t*.7),'ZXY');
   m.position.set(intro*3,.11*Math.sin(t*1.3),0);
  }
  renderer.render(scene,camera)
 }
 window.drawModel=()=>render(performance.now());
 function tick(t){if(!window.still)render(t);requestAnimationFrame(tick)}tick(performance.now())
}
try{flight()}catch(e){console.warn(e);document.body.classList.add('fallback')}



