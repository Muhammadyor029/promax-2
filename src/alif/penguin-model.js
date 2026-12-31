import { seasonForMonth } from './penguin.js';

export function buildPenguin(THREE, group, materialEffect, season = seasonForMonth(new Date().getMonth())) {
  const sphere = new THREE.SphereGeometry(1, 24, 16);
  const paints = new Map();
  function paint(color) {
    if (!paints.has(color)) {
      paints.set(color, materialEffect(new THREE.MeshPhysicalMaterial({
        color, roughness: 0.68, metalness: 0, emissive: color, emissiveIntensity: 0.28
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
  const down = '#fff3e5', plum = '#454362', bill = '#efab76';
  oval('body', plum, [0,-0.36,0], [.72,.85,.58]);
  oval('belly', down, [0,-.4,.32], [.58,.66,.34]);
  oval('head', plum, [0,.42,.02], [.72,.65,.61]);
  const eyes = [];
  for (const side of [-1,1]) {
    oval('cheek', down, [side*.23,.37,.43], [.36,.4,.22]);
    const eye = new THREE.Group();
    eye.name = 'eye';
    eye.position.set(side*.25,.45,.63);
    group.add(eye);
    oval('pupil','#252039',[0,0,0],[.072,.099,.042],eye);
    oval('glint','#ffffff',[.018,.036,.035],[.023,.023,.012],eye);
    eyes.push(eye);
    oval('blush','#dfa9a9',[side*.39,.30,.63],[.088,.032,.017]);
    oval('foot',bill,[side*.35,-1.12,.16],[.28,.115,.34]).rotation.y = side*.22;
    const wing = oval('flipper',plum,[side*.68,side===1?-.08:-.37,.02],[.16,.54,.25]);
    wing.rotation.z = side===1 ? -.86 : -.32;
  }
  oval('beak',bill,[0,.28,.69],[.14,.083,.16]);
  oval('scarf','#8b7eba',[0,-.09,.025],[.71,.13,.6]);
  oval('scarf end','#ab9ace',[.40,-.29,.49],[.115,.22,.06]).rotation.z=.28;
  const jewel = oval('star clasp','#ffdfa4',[.10,-.1,.616],[.078,.078,.025]);
  jewel.geometry = new THREE.CylinderGeometry(1,1,1,4);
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
  return eyes;
}
