import { seasonForMonth } from './penguin.js';

export function buildPenguin(THREE, group, materialEffect, season = seasonForMonth(new Date().getMonth())) {
  const sphere = new THREE.SphereGeometry(1, 24, 16);
  const paints = new Map();
  function paint(color) {
    if (!paints.has(color)) {
      paints.set(color, materialEffect(new THREE.MeshPhysicalMaterial({
        color, roughness: 0.78, metalness: 0, emissive: color, emissiveIntensity: 0.28
      })));
    }
    return paints.get(color);
  }
  function oval(name, color, position, scale, parent = group) {
    const mesh = new THREE.Mesh(sphere, paint(color));
    mesh.name = name;
    mesh.position.set(...position);
    mesh.scale.set(...scale);
    parent.add(mesh);
    return mesh;
  }
  function feathers(name, position, scale, mask) {
    const geometry = new THREE.SphereGeometry(1,64,40);
    const points = geometry.attributes.position;
    const colors = new Float32Array(points.count*3);
    const back = new THREE.Color('#303c59'), front = new THREE.Color('#fff7e9');
    const color = new THREE.Color();
    for (let i=0;i<points.count;i++) {
      const x=points.getX(i), y=points.getY(i), z=points.getZ(i);
      color.copy(back).lerp(front,THREE.MathUtils.smoothstep(mask(x,y,z),-.045,.045));
      color.toArray(colors,i*3);
    }
    geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
    const material=materialEffect(new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.82,envMapIntensity:1.1}));
    const mesh=new THREE.Mesh(geometry,material);
    mesh.name=name; mesh.scale.set(...scale); mesh.position.set(...position); group.add(mesh);
  }
  const plum='#344562', bill='#ffae61';
  feathers('body',[0,-.31,0],[.73,.88,.61],(x,y,z)=>z-.59-.15*y);
  feathers('head',[0,.43,.015],[.72,.64,.62],(x,y,z)=>Math.min(z-.36,.22+.56*Math.sin(Math.min(1,Math.abs(x)/.51)*Math.PI/2)-y,y+.78));
  const eyes = [];
  for (const side of [-1,1]) {
    const eye = new THREE.Group();
    eye.name = 'eye';
    eye.scale.set(.87,.87,.87);
    eye.rotation.y = side*.28;
    eye.position.set(side*.264,.46,.595);
    group.add(eye);
    const ink = oval('eye contour','#2c233c',[0,0,0],[.119,.148,.054],eye);
    ink.rotation.z = -side*.10;
    oval('iris','#66639a',[0,-.009,.032],[.098,.122,.036],eye);
    oval('lower iris','#9dbdd4',[0,-.058,.056],[.074,.056,.018],eye);
    oval('pupil','#372a49',[0,.011,.060],[.052,.084,.022],eye);
    oval('catchlight','#fffaf3',[-.038,.057,.077],[.033,.038,.012],eye);
    oval('reflected light','#ecedff',[.046,-.058,.076],[.015,.018,.009],eye);
    eyes.push(eye);
    oval('foot',bill,[side*.32,-1.045,.23],[.28,.115,.34]).rotation.y = side*.22;
    const wing = oval('flipper',plum,[side*.68,-.37,.02],[.145,.53,.235]);
    wing.rotation.z = side===1 ? -.86 : -.32;
  }
  oval('lower bill','#d68e65',[.005,.25,.642],[.117,.059,.151]);
  oval('beak',bill,[0,.285,.622],[.135,.077,.185]);
  for(const part of group.children.filter(mesh=>mesh.name==='beak'||mesh.name==='lower bill')) {
    part.geometry=sphere.clone();
    const vertices=part.geometry.attributes.position;
    for(let i=0;i<vertices.count;i++){
      const z=vertices.getZ(i), taper=1-.67*Math.max(0,z);
      vertices.setXYZ(i,vertices.getX(i)*taper,vertices.getY(i)*taper-.18*Math.max(0,z),z);
    }
    part.geometry.computeVertexNormals();
  }
  const collar = new THREE.Mesh(new THREE.TorusGeometry(.585,.093,10,40), paint('#9282bc'));
  collar.rotation.x = Math.PI / 2 - .09;
  collar.scale.set(1.09,1,.86);
  collar.position.set(0,-.09,.055);
  group.add(collar);
  oval('scarf end','#ab9ace',[.40,-.29,.49],[.115,.22,.06]).rotation.z=.28;
  const jewel = oval('star clasp','#ffdfa4',[.10,-.1,.616],[.078,.078,.025]);
  jewel.geometry = new THREE.CylinderGeometry(1,1,1,4);
  jewel.scale.set(.078,.032,.093);
  jewel.rotation.x = Math.PI/2;
  const crown = (color,position,scale) => oval('hat',color,position,scale);
  if (season === 'winter') {
    crown('#a494d4',[0,.87,0],[.69,.45,.59]);
    crown('#e9e0f6',[0,.82,.015],[.75,.13,.64]);
    crown('#fff2f4',[-.15,1.31,0],[.14,.14,.14]);
    for (const side of [-1,1]) crown('#8c7eb8',[side*.63,.64,0],[.13,.23,.30]);
  } else if (season === 'spring') {
    crown('#539e96',[0,.82,.02],[.70,.10,.61]);
    crown('#8bcdc0',[.05,.97,-.03],[.77,.25,.63]).rotation.z=.14;
    for (let i=0;i<5;i++) {
      const angle=2*Math.PI*i/5;
      crown('#fff2dc',[.31+.073*Math.cos(angle),.97+.073*Math.sin(angle),.53],[.060,.060,.03]);
    }
    crown(bill,[.31,.97,.56],[.047,.047,.03]);
  } else if (season === 'summer') {
    crown('#6cbfce',[0,.85,0],[.70,.39,.58]);
    crown('#487893',[.12,.78,.52],[.66,.067,.40]);
    crown('#cce8dc',[0,1.22,0],[.07,.05,.07]);
  } else {
    crown('#985f50',[0,.83,0],[.71,.105,.60]);
    crown('#d99570',[-.08,.93,.02],[.75,.27,.65]).rotation.z=-.13;
    crown('#ffce8c',[.40,1.04,.46],[.065,.15,.04]).rotation.z=-.65;
  }
  const torso = new THREE.Group(), head = new THREE.Group();
  const headParts = new Set(['head','eye','hat','beak','lower bill','brow']);
  const feet = [], shoulders = [];
  head.position.set(0,.12,0);
  for (const part of [...group.children]) {
    if (part.name === 'foot') { feet.push(part); continue; }
    if (headParts.has(part.name)) {
      part.position.y -= head.position.y;
      head.add(part);
    } else if (part.name === 'flipper') {
      const side = Math.sign(part.position.x);
      const pivot = new THREE.Group();
      pivot.position.set(side*.57,.06,0);
      part.position.set(side*.09,-.40,.025);
      part.rotation.set(0,0,0);
      pivot.add(part); torso.add(pivot); shoulders.push(pivot);
    } else torso.add(part);
  }
  torso.add(head); group.add(torso);
  function pose(time, lookX=0, lookY=0, greeting=0) {
    const beat=time*Math.PI*2, gait=Math.sin(beat);
    const walk=Math.min(1,Math.max(0,1.6*Math.sin(time*Math.PI/5)));
    const rock=.084*gait*walk;
    torso.rotation.z=rock;
    torso.position.set(-.055*gait*walk,.028*(1-Math.cos(2*beat))*walk+.009*Math.sin(time*2),0);
    head.rotation.set(.09*Math.cos(2*beat)*walk+lookY*.28,lookX*.62+.12*Math.sin(time*1.7),-.63*rock);
    feet.forEach((foot,i)=>{
      const phase=beat+i*Math.PI, lift=Math.max(0,Math.sin(phase))*walk;
      foot.position.y=-1.045+.115*lift;
      foot.position.z=.23-.14*Math.cos(phase)*walk;
      foot.rotation.x=-.25*lift;
    });
    shoulders.forEach((wing,i)=>{
      const side=i===0?-1:1;
      const wave=i===1?greeting*(1.55+.27*Math.sin(time*12)):0;
      wing.rotation.z=side*(.17+.16*Math.sin(beat+.5)*walk*side+wave);
      wing.rotation.x=side*.19*Math.cos(beat)*walk;
    });
  }
  pose(0);
  return {eyes,pose};
}
