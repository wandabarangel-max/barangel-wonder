/* barAngel 3D Workshop — dependency-free WebGL geometry and kinematic demonstrator. */
(function(){
'use strict';
const BW=window.BW;
if(!BW||!BW.views)return;
const esc=BW.esc||((v)=>String(v));
function markup(){
 return '<section class="ba3d-shell" id="ba-virtual-workshop"><header><span>BARANGEL ENGINEERING CENTRE · INTERACTIVE 3D</span><h3>Virtual Workshop & Mechanism Simulator</h3><p>Inspect real 3D geometry, orbit the model, change dimensions and run a simple gear-train kinematics demonstration. Runs locally in the browser; no external 3D library is required.</p></header><div class="ba3d-layout"><div class="ba3d-stage"><canvas id="ba3d-canvas" aria-label="Interactive WebGL 3D engineering model"></canvas><div class="ba3d-overlay"><span id="ba3d-renderer">Checking WebGL…</span><span>Drag: orbit · Wheel: zoom</span></div></div><aside class="ba3d-controls"><label>Workshop model<select id="ba3d-model"><option value="gears">Meshing gear pair</option><option value="shaft">Stepped shaft</option><option value="block">Machined block</option><option value="bracket">L-bracket</option></select></label><div class="ba3d-dimensions"><label>Input gear teeth<input id="ba3d-t1" type="number" min="8" max="80" value="20"></label><label>Output gear teeth<input id="ba3d-t2" type="number" min="8" max="100" value="40"></label><label>Input speed (rpm)<input id="ba3d-rpm" type="number" min="1" max="3000" value="120"></label></div><div class="ba3d-results"><small>IDEAL GEAR-TRAIN KINEMATICS</small><b id="ba3d-ratio">2.00 : 1</b><span id="ba3d-output">Output: −60 rpm · reverse direction</span></div><div class="ba3d-actions"><button type="button" id="ba3d-run" class="primary">Run simulation</button><button type="button" id="ba3d-reset">Reset view</button></div><p id="ba3d-status" role="status">Ready. Select a model or start the gear animation.</p></aside></div><p class="ba3d-disclaimer">Engineering scope: this is an interactive 3D geometry and ideal kinematics demonstrator—not a finite-element, CFD, contact-stress, fatigue or certified design solver. Gear tooth contact, backlash, material strength, lubrication and losses are not calculated.</p></section>';
}
function init(root){
 const shell=root.querySelector('#ba-virtual-workshop');if(!shell||shell.dataset.ready)return;shell.dataset.ready='1';
 const $=id=>shell.querySelector('#'+id),canvas=$('ba3d-canvas'),gl=canvas.getContext('webgl',{antialias:true,alpha:false});
 if(!gl){$('ba3d-renderer').textContent='WebGL unavailable';$('ba3d-status').textContent='This browser/device did not provide WebGL. Existing CAD and OpenSCAD tools remain available.';return;}
 const vs='attribute vec3 aPosition; attribute vec3 aColor; uniform mat4 uMvp; varying vec3 vColor; void main(){gl_Position=uMvp*vec4(aPosition,1.0);vColor=aColor;}';
 const fs='precision mediump float; varying vec3 vColor; void main(){gl_FragColor=vec4(vColor,1.0);}';
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s;}
 let program;
 try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));}
 catch(e){$('ba3d-status').textContent='3D renderer could not initialise: '+e.message;return;}
 gl.useProgram(program);
 const posLoc=gl.getAttribLocation(program,'aPosition'),colLoc=gl.getAttribLocation(program,'aColor'),mvpLoc=gl.getUniformLocation(program,'uMvp');
 gl.enable(gl.DEPTH_TEST);gl.clearColor(.018,.035,.065,1);
 function ident(){return [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];}
 function mul(a,b){let o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;}
 function perspective(fovy,aspect,near,far){let f=1/Math.tan(fovy/2),nf=1/(near-far);return [f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*nf,-1,0,0,2*far*near*nf,0];}
 function lookAt(eye,center,up){let z=norm(sub(eye,center)),x=norm(cross(up,z)),y=cross(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1];}
 function sub(a,b){return a.map((v,i)=>v-b[i]);}function dot(a,b){return a.reduce((s,v,i)=>s+v*b[i],0);}function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}function norm(a){let l=Math.hypot(...a)||1;return a.map(v=>v/l);}
 function rotY(a){let c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];}
 function rotX(a){let c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1];}
 function translate(x,y,z){let m=ident();m[12]=x;m[13]=y;m[14]=z;return m;}
 function scale(x,y,z){let m=ident();m[0]=x;m[5]=y;m[10]=z;return m;}
 function mesh(){return {p:[],c:[]};}
 function tri(m,a,b,c,color){for(const v of [a,b,c]){m.p.push(...v);m.c.push(...color);}}
 function quad(m,a,b,c,d,color){tri(m,a,b,c,color);tri(m,a,c,d,color);}
 function box(m,cx,cy,cz,sx,sy,sz,color){let x=sx/2,y=sy/2,z=sz/2,p=[[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]].map(v=>[v[0]+cx,v[1]+cy,v[2]+cz]);quad(m,p[0],p[1],p[2],p[3],color.map(v=>v*.55));quad(m,p[4],p[7],p[6],p[5],color);quad(m,p[0],p[4],p[5],p[1],color.map(v=>v*.78));quad(m,p[1],p[5],p[6],p[2],color.map(v=>v*.65));quad(m,p[2],p[6],p[7],p[3],color.map(v=>v*.82));quad(m,p[3],p[7],p[4],p[0],color.map(v=>v*.7));}
 function cylinder(m,cx,cy,cz,r,len,color,segments=36){for(let i=0;i<segments;i++){let a=i*Math.PI*2/segments,b=(i+1)*Math.PI*2/segments,p0=[cx+Math.cos(a)*r,cy+Math.sin(a)*r,cz-len/2],p1=[cx+Math.cos(b)*r,cy+Math.sin(b)*r,cz-len/2],p2=[cx+Math.cos(b)*r,cy+Math.sin(b)*r,cz+len/2],p3=[cx+Math.cos(a)*r,cy+Math.sin(a)*r,cz+len/2];quad(m,p0,p1,p2,p3,color.map(v=>v*(.76+.24*Math.cos(a))));tri(m,[cx,cy,cz+len/2],p3,p2,color);tri(m,[cx,cy,cz-len/2],p1,p0,color.map(v=>v*.58));}}
 function gear(m,cx,cy,cz,r,thick,teeth,angle,color){let pts=[],n=teeth*4;for(let i=0;i<n;i++){let a=i*2*Math.PI/n+angle,rr=r*(i%4===1||i%4===2?1:.84);pts.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr]);}let center=[cx,cy];for(let i=0;i<n;i++){let j=(i+1)%n,a=pts[i],b=pts[j],ab=[a[0],a[1],cz+thick/2],bb=[b[0],b[1],cz+thick/2],at=[a[0],a[1],cz-thick/2],bt=[b[0],b[1],cz-thick/2];tri(m,[cx,cy,cz+thick/2],ab,bb,color);tri(m,[cx,cy,cz-thick/2],bt,at,color.map(v=>v*.55));quad(m,at,bt,bb,ab,color.map(v=>v*.78));}}
 function makeModel(kind,a1,a2,ang1,ang2){let m=mesh(),items=[];if(kind==='gears'){let r1=Math.max(.65,a1/20),r2=Math.max(.65,a2/20),spacing=r1+r2-.03;gear(m,-spacing/2,0,0,r1,.28,a1,ang1,[.78,.54,.23]);gear(m,spacing/2,0,0,r2,.28,a2,ang2,[.23,.58,.78]);cylinder(m,-spacing/2,0,-.27,.13,.42,[.7,.75,.82]);cylinder(m,spacing/2,0,-.27,.13,.42,[.7,.75,.82]);box(m,0,0,-.58,spacing+2.4,.8,.12,[.13,.25,.35]);}
 else if(kind==='shaft'){cylinder(m,0,0,0,.58,3.1,[.68,.75,.82]);cylinder(m,-.95,0,0,.82,.65,[.78,.55,.23]);cylinder(m,.95,0,0,.42,.65,[.23,.58,.78]);}
 else if(kind==='bracket'){box(m,-.55,0,0,2,.28,1.25,[.7,.52,.24]);box(m,0,.63,0,.28,1.25,1.25,[.25,.57,.78]);}
 else{box(m,0,0,0,2.2,1.35,.55,[.26,.58,.75]);box(m,-.6,0,.4,.55,.8,.28,[.78,.56,.25]);}
 const p=gl.createBuffer(),c=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,p);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.p),gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,c);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.c),gl.STATIC_DRAW);return {p,c,count:m.p.length/3};}
 let yaw=.72,pitch=.48,distance=6,drag=null,playing=false,last=0,angle=0,raf=0;
 function resize(){let rect=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.8),w=Math.max(1,Math.floor(rect.width*dpr)),h=Math.max(1,Math.floor(rect.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}}
 function draw(t){resize();let teeth1=Math.max(8,Math.min(80,Number($('ba3d-t1').value)||20)),teeth2=Math.max(8,Math.min(100,Number($('ba3d-t2').value)||40)),rpm=Math.max(1,Math.min(3000,Number($('ba3d-rpm').value)||120));if(playing&&last)angle+=(t-last)*Math.PI*2*rpm/60/1000;last=t;let kind=$('ba3d-model').value,meshData=makeModel(kind,teeth1,teeth2,angle,-angle*teeth1/teeth2);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);let aspect=canvas.width/canvas.height,view=mul(rotX(pitch),rotY(yaw)),cam=lookAt([Math.sin(yaw)*distance,Math.sin(pitch)*distance*.55,Math.cos(yaw)*distance],[0,0,0],[0,1,0]),proj=perspective(Math.PI/4,aspect,.1,100),mvp=mul(proj,mul(cam,view));gl.useProgram(program);gl.uniformMatrix4fv(mvpLoc,false,new Float32Array(mvp));gl.bindBuffer(gl.ARRAY_BUFFER,meshData.p);gl.enableVertexAttribArray(posLoc);gl.vertexAttribPointer(posLoc,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,meshData.c);gl.enableVertexAttribArray(colLoc);gl.vertexAttribPointer(colLoc,3,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,meshData.count);gl.deleteBuffer(meshData.p);gl.deleteBuffer(meshData.c);if(kind==='gears'){$('ba3d-ratio').textContent=(teeth2/teeth1).toFixed(2)+' : 1';$('ba3d-output').textContent='Output: −'+(rpm*teeth1/teeth2).toFixed(1)+' rpm · reverse direction';}if(playing)raf=requestAnimationFrame(draw);else raf=0;}
 function render(){if(!raf)raf=requestAnimationFrame(t=>{raf=0;draw(t);});}
 function reset(){yaw=.72;pitch=.48;distance=6;render();}
 canvas.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.008;pitch=Math.max(-1.2,Math.min(1.2,pitch+(e.clientY-drag[1])*.008));drag=[e.clientX,e.clientY];render();});
 canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);
 canvas.addEventListener('wheel',e=>{e.preventDefault();distance=Math.max(3,Math.min(13,distance+e.deltaY*.008));render();},{passive:false});
 $('ba3d-model').addEventListener('change',()=>{if($('ba3d-model').value!=='gears')stop();render();});
 ['ba3d-t1','ba3d-t2','ba3d-rpm'].forEach(id=>$(id).addEventListener('input',()=>{let a=Math.max(8,Number($('ba3d-t1').value)||20),b=Math.max(8,Number($('ba3d-t2').value)||40),r=Math.max(1,Number($('ba3d-rpm').value)||120);$('ba3d-ratio').textContent=(b/a).toFixed(2)+' : 1';$('ba3d-output').textContent='Output: −'+(r*a/b).toFixed(1)+' rpm · reverse direction';render();}));
 function stop(){playing=false;last=0;if(raf)cancelAnimationFrame(raf);raf=0;$('ba3d-run').textContent='Run simulation';$('ba3d-status').textContent='Simulation paused. Ideal output speed is calculated from the tooth-count ratio.';render();}
 $('ba3d-run').addEventListener('click',()=>{if(playing){stop();return;}if($('ba3d-model').value!=='gears'){$('ba3d-model').value='gears';}playing=true;last=0;$('ba3d-run').textContent='Pause simulation';$('ba3d-status').textContent='Running ideal external gear-pair rotation. The driven gear rotates in the opposite direction.';render();});
 $('ba3d-reset').addEventListener('click',reset);
 $('ba3d-renderer').textContent='WebGL · local 3D renderer ready';
 $('ba3d-status').textContent='3D model loaded. Drag to orbit and use the wheel to zoom.';
 render();
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop();});
}
function add(){
 const root=document.getElementById('v-workshops');if(!root)return;
 const lab=root.querySelector('#ba-inventor-lab');if(!lab)return;
 if(!lab.querySelector('[data-bail-tab="3dworkshop"]')){
  const nav=lab.querySelector('.bail-nav'),panel=lab.querySelector('.bail-panel[data-bail-panel="cadcraft"]');
  if(!nav||!panel)return;
  const tab=document.createElement('button');tab.type='button';tab.dataset.bailTab='3dworkshop';tab.textContent='3D Workshop';nav.appendChild(tab);
  const section=document.createElement('section');section.className='bail-panel';section.dataset.bailPanel='3dworkshop';section.hidden=true;section.innerHTML=markup();panel.insertAdjacentElement('afterend',section);
  tab.addEventListener('click',()=>{lab.querySelectorAll('[data-bail-tab]').forEach(x=>x.classList.toggle('active',x===tab));lab.querySelectorAll('[data-bail-panel]').forEach(x=>x.hidden=x!==section);init(section);});
 }
}
const previous=BW.views.workshops&&BW.views.workshops.show;
if(BW.views.workshops)BW.views.workshops.show=function(){if(previous)previous.apply(this,arguments);add();};
window.BA_WEBGL_WORKSHOP={open:function(){BW.go('workshops');setTimeout(add,0);},version:'1.0.0'};
})();