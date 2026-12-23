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
 lathe([[-3,0],[-2.98,.09],[-2.92,.17],[-2.8,.24],[-2.54,.34],[-2.29,.403],[-2,.418],[1.5,.418],[1.9,.38],[2.5,.21],[3.1,.044],[3.14,0]],white);
 lathe([[1.52,.42],[1.9,.384],[2.5,.215],[3.1,.046]],blue);
 lathe([[1.39,.42],[1.48,.42]],orange);
 function foil(points,c,v=false){
 let s=new T.Shape(points.map(p=>new T.Vector2(...p)));
 let m=mesh(new T.ExtrudeGeometry(s,{depth:.045,bevelSize:.014,bevelThickness:.014,bevelSegments:3}),c,0,v?0:-.085,v?-.024:0);
 if(!v)m.rotation.x=Math.PI/2;return m}
 foil([[1.62,.25],[2.6,1.35],[2.99,1.35],[2.89,.1]],blue,true);
 foil([[2.39,1.09],[2.61,1.34],[2.98,1.34],[2.96,1.09]],orange,true).position.z=-.028;
 for(let k of [-1,1]){
 for(let i=0;i<24;i++)if(i!==12)oval(-1.91+i*.132,.089,k*.406,.037,.056,.015,ink);
 oval(-2.575,.15,k*.156,.205,.085,.176,ink).rotation.z=.34;
 foil([[-.72,k*.25],[1.04,k*3.1],[1.35,k*3.1],[.81,k*.28]],white);
 foil([[2.04,k*.1],[2.89,k*1.27],[3.09,k*1.27],[2.8,k*.1]],white).position.y=.12;
 let tip=foil([[1.03,-.08],[1.26,.29],[1.39,.29],[1.35,-.08]],orange,true);tip.position.z=k*3.1;
 box(-.15,-.23,k*1.14,.6,.35,.08,metal);
 lathe([[-.86,.235],[-.81,.265],[-.68,.275],[-.25,.25],[.01,.167]],blue,0,-.469,k*1.14);
 lathe([[-.79,.265],[-.86,.246],[-.87,.22],[-.83,.20]],metal,0,-.469,k*1.14);
 oval(-.83,-.469,k*1.14,.014,.218,.218,ink);
 oval(-.86,-.469,k*1.14,.06,.065,.065,metal);
 }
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
 let yaw=0,pitch=0,down=null,last=-1,spin=0;
 canvas.onpointerdown=e=>{down=e;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(down){yaw+=(e.clientX-down.clientX)*.012;pitch+=(e.clientY-down.clientY)*.012;down=e}};
 canvas.onlostpointercapture=()=>down=null;
 function render(time){
 let i=window.pageNo, m=[jet,bag,null,null,null,bag,jet,book,null,null,jet,jet][i];
 canvas.style.display=m?'block':'none';
 for(let item of [jet,bag,book])item.visible=item===m;
 if(last!==i){yaw=pitch=0;last=i;spin=1}
 if(m){
 let t=window.still?0:time/1000;spin=window.still?0:spin*.90;
 m.rotation.set((m===jet?.42:.18)+pitch+.05*Math.sin(t), (m===jet?(i===10?1.25:i===6?.95:i===11?.36:.64):i===5?.63:-.46)+yaw+.14*Math.sin(.82*t)+spin*1.6,(m===jet?i===11?-.38:-.12:.12)+.045*Math.sin(t*.7),'ZXY');
 m.position.set(spin*3,.11*Math.sin(t*1.3),0);
 renderer.render(scene,camera);
 }}
 window.drawModel=()=>render(0);
 function tick(t){if(!window.still)render(t);requestAnimationFrame(tick)}tick(0)
}
try{flight()}catch(e){console.warn(e);document.body.classList.add('fallback')}

