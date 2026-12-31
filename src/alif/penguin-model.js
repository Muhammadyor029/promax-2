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
  const down = '#fff4e9', plum = '#534a72', bill = '#efab76';
  oval('body', plum, [0,-0.36,0], [.72,.85,.58]);
  oval('belly', down, [0,-.4,.32], [.58,.66,.34]);
  oval('head', plum, [0,.42,.02], [.747,.685,.62]);
  oval('face mask',down,[0,.28,.495],[.47,.32,.163]);
  const eyes = [];
  for (const side of [-1,1]) {
    oval('cheek', down, [side*.23,.37,.43], [.36,.4,.22]);
    const eye = new THREE.Group();
    eye.name = 'eye';
    eye.position.set(side*.245,.445,.665);
    group.add(eye);
    const ink = oval('eye contour','#2c233c',[0,0,0],[.119,.148,.054],eye);
    ink.rotation.z = -side*.10;
    oval('iris','#66639a',[0,-.009,.032],[.098,.122,.036],eye);
    oval('lower iris','#9dbdd4',[0,-.058,.056],[.074,.056,.018],eye);
    oval('pupil','#372a49',[0,.011,.060],[.052,.084,.022],eye);
    oval('catchlight','#fffaf3',[-.038,.057,.077],[.033,.038,.012],eye);
    oval('reflected light','#ecedff',[.046,-.058,.076],[.015,.018,.009],eye);
    eyes.push(eye);
    oval('blush','#eca9ac',[side*.407,.29,.637],[.089,.034,.019]);
    oval('foot',bill,[side*.32,-1.045,.23],[.28,.115,.34]).rotation.y = side*.22;
    const wing = oval('flipper',plum,[side*.68,side===1?-.08:-.37,.02],[.16,.54,.25]);
    wing.rotation.z = side===1 ? -.86 : -.32;
  }
  oval('lower bill','#d68e65',[.005,.247,.70],[.113,.063,.11]);
  oval('beak',bill,[0,.285,.71],[.141,.068,.16]);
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
  return eyes;
}
