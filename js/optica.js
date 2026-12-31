// La óptica del planeta: cómo recibe la luz cada material y qué le pasa a la imagen antes de llegar a la pantalla.
(function (g) {
  'use strict';
  const RUIDO = `float hz(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float nz(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hz(i),hz(i+vec3(1,0,0)),f.x),mix(hz(i+vec3(0,1,0)),hz(i+vec3(1,1,0)),f.x),f.y),mix(mix(hz(i+vec3(0,0,1)),hz(i+vec3(1,0,1)),f.x),mix(hz(i+vec3(0,1,1)),hz(i+vec3(1,1,1)),f.x),f.y),f.z);}
    vec3 relieve(vec3 n,vec3 p,float h){vec3 a=dFdx(p),b=dFdy(p);vec3 r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 q=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-q);}`;
  // Dispersión interna (piel, hojas, nieve) y luz del borde. Se suma a la luz normal de cada material
  const LUZ = `
    #if NUM_DIR_LIGHTS>0
    {vec3 dc=diffuseColor.rgb,vw=normalize(vViewPosition),sl=directionalLights[0].direction,lc=directionalLights[0].color*RECIPROCAL_PI;float nl=dot(normal,sl),nv=saturate(dot(normal,vw));
     float hoja=clamp((dc.g-max(dc.r,dc.b))*6.,0.,1.),niv=smoothstep(.82,.95,min(dc.r,min(dc.g,dc.b)));
     vec3 sc=vec3(1.,.34,.2)*pielK*.5+vec3(.62,.9,.22)*hoja*.45+vec3(.3,.55,.75)*niv*.22;float w=saturate((nl+.55)/1.55);
     float pas=smoothstep(0.,.36,w)*(1.-smoothstep(.36,.8,w)),atr=pow(saturate(dot(vw,-normalize(sl+normal*.4))),3.);
     reflectedLight.directDiffuse+=dc*sc*lc*(pas*.75+atr*1.1);
     float bo=pow(1.-nv,3.)*borde;vec3 cc=lc*(.25+.75*smoothstep(-.4,.7,nl));
     #if NUM_HEMI_LIGHTS>0
     cc+=hemisphereLights[0].skyColor*RECIPROCAL_PI*.7;
     #endif
     totalEmissiveRadiance+=mix(dc,vec3(1.),.35)*cc*bo;}
    #endif`;
  const clase = m => m.userData.suelo ? 's' : m.userData.cuerpo ? 'c' : 'o';
  function tela(s, m) {
    const c = clase(m), T = g.THREE, u = m.userData; s.uniforms.borde = { value: c === 's' ? 0 : u.borde !== undefined ? u.borde : m.side === T.DoubleSide ? 0 : .6 }; s.uniforms.pielU = { value: u.piel || 0 };
    if (c === 'c') s.uniforms.tonos = { value: u.cuerpo.map(x => new T.Color(x)) };
    if (c !== 's') {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;' + (c === 'c' ? 'attribute vec4 parte;attribute float hueco;varying vec4 vPa;varying float vHu;' : '')).replace('#include <begin_vertex>', `#include <begin_vertex>
        {mat4 mm=modelMatrix;
        #ifdef USE_INSTANCING
        mm=mm*instanceMatrix;
        #endif
        vT=position*vec3(length(mm[0].xyz),length(mm[1].xyz),length(mm[2].xyz))+vec3(mm[1].x)*0.;}` + (c === 'c' ? 'vPa=parte;vHu=hueco;' : ''));
      const z = new T.Color(m.color), madera = c === 'o' && z.r > z.g * 1.25 && z.g > z.b * 1.05 && z.r < .72;
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vT;uniform float borde,pielU;uniform vec3 grano;' + (c === 'c' ? 'varying vec4 vPa;varying float vHu;uniform vec3 tonos[4];' : '') + RUIDO)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float pielK=pielU,cerca=1.-smoothstep(9.,26.,vViewPosition.z),rh=0.;` + (c === 'c' ? 'vec4 pz=vPa*vPa*vPa*vPa;pz/=dot(pz,vec4(1.));diffuseColor.rgb*=tonos[0]*pz.x+tonos[1]*pz.y+tonos[2]*pz.z+tonos[3]*pz.w;pielK=pz.y;' : '') + `
        if(cerca>0.){float a=nz(vT*grano),b=nz(vT*grano*3.1+4.);rh=a*.62+b*.38;float fu=${c === 'c' ? 'mix(.16,.045,pielK)' : '.2'};diffuseColor.rgb*=1.+(rh-.5)*fu*cerca;}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if(cerca>0.)normal=relieve(normal,-vViewPosition,rh*${c === 'c' ? 'mix(.0035,.0008,pielK)' : '.007'}*cerca);`);
      s.uniforms.grano = { value: madera ? new T.Vector3(26, 3.2, 26) : c === 'c' ? new T.Vector3(34, 34, 34) : new T.Vector3(9, 9, 9) };
      if (c === 'c') s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=vHu;reflectedLight.directDiffuse*=mix(1.,vHu,.45);');
    } else s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float borde;');
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>' + (c === 's' ? '\nfloat pielK=0.;' : '') + LUZ);
    // En el borde del terreno puede salir un número imposible, y el resplandor lo convertía en una mancha blanca
    s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n{vec3 q=clamp(gl_FragColor.rgb,0.,40.);float s=q.r+q.g+q.b;gl_FragColor.rgb=s>30.||s<=0.?diffuseColor.rgb*.35:q;}');
  }
  let listo = false;
  function materiales(T, movil) {
    if (listo) return; listo = true; const L = T.MeshLambertMaterial.prototype; L.onBeforeCompile = function (s) { tela(s, this); }; L.customProgramCacheKey = function () { return 'optica' + clase(this); };
    // Sombras suaves: más nítidas junto a quien las proyecta y más difusas al alejarse
    const c = T.ShaderChunk, a = c.shadowmap_pars_fragment, i = a.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), j = a.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )');
    if (i > 0 && j > i) c.shadowmap_pars_fragment = a.slice(0, i) + `#if defined(SHADOWMAP_TYPE_PCF)||defined(SHADOWMAP_TYPE_PCF_SOFT)
      {float gi=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853,bl=0.,nb=0.;vec2 px=1./shadowMapSize;
      for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.)*.0075,an=float(i)*2.399963+gi,z=unpackRGBAToDepth(texture2D(shadowMap,shadowCoord.xy+vec2(cos(an),sin(an))*r));if(z<shadowCoord.z){bl+=z;nb+=1.;}}
      if(nb>0.){float ra=clamp((shadowCoord.z-bl/nb)*.2,1.4*px.x,.0085);shadow=0.;for(int i=0;i<${movil ? 9 : 16};i++){float r=sqrt((float(i)+.5)/${movil ? 9 : 16}.)*ra,an=float(i)*2.399963+gi;shadow+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(an),sin(an))*r,shadowCoord.z);}shadow/=${movil ? 9 : 16}.;}}
      ` + a.slice(j);
  }

  // ---- la imagen: oclusión, niebla, tinta, resplandor y tono
  function crear({ T, ren, R, movil }) {
    const gl2 = ren.capabilities.isWebGL2, puede = gl2 && (ren.extensions.has('EXT_color_buffer_float') || ren.extensions.has('EXT_color_buffer_half_float')); let W = 2, H = 2, A = null, B = null, E = null, res = [];
    const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const cam0 = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), esc = new T.Scene(), hoja = new T.Mesh(tri); hoja.frustumCulled = false; esc.add(hoja);
    const VS = 'varying vec2 u,u2;void main(){u=u2=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', paso = (fs, un, ex) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false, toneMapped: false, ...ex }), v = x => ({ value: x });
    const nada = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); nada.needsUpdate = true;
    const Q = { tC: v(null), tD: v(null), tB: v(null), tG: v(null), tS: v(nada), iP: v(new T.Matrix4()), P: v(new T.Matrix4()), iV: v(new T.Matrix4()), mS: v(new T.Matrix4()), pv: v(new T.Vector2()), hs: v(0), k: v(0), t: v(0), niebla: v(0), cNie: v(new T.Color()), cSol: v(new T.Color()), sd: v(new T.Vector3()), radio: v(.5), noche: v(0) };
    const POS = 'uniform sampler2D tD;uniform mat4 iP;vec3 pos(vec2 q){vec4 p=iP*vec4(q*2.-1.,texture2D(tD,q).x*2.-1.,1.);return p.xyz/p.w;}float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}';
    const media = (n, m) => paso(`#include <packing>
      varying vec2 u2;uniform vec2 pv;uniform mat4 P,iV,mS;uniform sampler2D tS;uniform float hs,k,t,niebla,radio;uniform vec3 sd;` + POS + RUIDO + `
      void main(){vec2 u=(floor(u2/pv+.25)+.5)*pv;float d=texture2D(tD,u).x,gi=ign(gl_FragCoord.xy);vec3 p=pos(u);float ao=1.;
        if(d<1.){vec3 a=pos(u+vec2(pv.x,0.))-p,a2=p-pos(u-vec2(pv.x,0.)),b=pos(u+vec2(0.,pv.y))-p,b2=p-pos(u-vec2(0.,pv.y));if(abs(a2.z)<abs(a.z))a=a2;if(abs(b2.z)<abs(b.z))b=b2;vec3 n=normalize(cross(a,b));
          float r=radio,s=0.;vec2 rs=min(vec2(P[0][0],P[1][1])*r/-p.z*.5,vec2(.14));for(int i=0;i<${n};i++){float f=(float(i)+.5+gi*.6)/${n}.,an=float(i)*2.399963+gi*6.2831853;vec3 q=pos(u+vec2(cos(an),sin(an))*f*rs)-p;float vv=dot(q,q),vn=dot(q,n)-.012*r-.0009*-p.z,c=max(r*r-vv,0.)/(r*r);s+=c*c*c*max(vn/(vv+.01*r*r),0.)*r;}ao=max(0.,1.-s*2.3/${n}.);}
        float ni=0.,lu=0.;
        if(niebla>0.){vec3 C=iV[3].xyz,X=(iV*vec4(p,1.)).xyz,D=X-C;float L=length(D);D/=L;L=min(L,30.);float st=L/${m}.,T=1.;for(int i=0;i<${m};i++){vec3 x=C+D*st*(float(i)+gi);float h=max(0.,length(x)-${R}.),de=exp(-h*1.25)*(.25+1.3*smoothstep(.3,.75,nz(x*.42+vec3(t*.13,t*.03,t*.09))))+.05*exp(-h*.25);float vis=1.;if(hs>.5){vec4 q=mS*vec4(x,1.);q.xyz/=q.w;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.)vis=step(q.z-.002,unpackRGBAToDepth(texture2D(tS,q.xy)));}float o=1.-exp(-de*niebla*st);ni+=T*o;lu+=T*o*vis;T*=1.-o;}
          lu*=.35+.9*pow(max(dot(D,sd),0.),4.);}
        gl_FragColor=vec4(ao,ni,lu,min(-p.z,900.));}`, Q);
    const brillo = paso('varying vec2 u;uniform sampler2D tC;uniform vec2 pv;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 q=min(texture2D(tC,u+pv*vec2(float(i-(i/2)*2)*2.-1.,float(i/2)*2.-1.)).rgb,vec3(6.));float l=max(q.r,max(q.g,q.b));c+=q*smoothstep(1.12,1.75,l)/(1.+l*.25);}gl_FragColor=vec4(c*.25,1.);}', { tC: v(null), pv: v(new T.Vector2()) });
    const abajo = paso('varying vec2 u;uniform sampler2D tC;uniform vec2 pv;void main(){vec4 c=texture2D(tC,u)*4.;for(int i=0;i<4;i++)c+=texture2D(tC,u+pv*vec2(float(i-(i/2)*2)*2.-1.,float(i/2)*2.-1.));gl_FragColor=c/8.;}', { tC: v(null), pv: v(new T.Vector2()) });
    const arriba = paso('varying vec2 u;uniform sampler2D tC;uniform vec2 pv;void main(){vec4 c=vec4(0.);for(int i=0;i<4;i++){vec2 s=vec2(float(i-(i/2)*2)*2.-1.,float(i/2)*2.-1.);c+=texture2D(tC,u+pv*s)*2.+texture2D(tC,u+pv*2.*(i<2?vec2(s.x,0.):vec2(0.,s.x)));}gl_FragColor=c/12.;}', { tC: v(null), pv: v(new T.Vector2()) }, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation, transparent: true });
    const final = paso(`varying vec2 u;uniform sampler2D tC,tB,tG;uniform vec2 pv;uniform float k,noche;uniform vec3 cNie,cSol;` + POS + RUIDO + `
      float raw(vec2 q){return texture2D(tD,q).x;}
      vec3 tono(vec3 c){float p=max(c.r,max(c.g,c.b)),s=.74;if(p<s)return c;float d=1.-s,n=1.-d*d/(p+d-s);c*=n/p;float q=1.-1./(.22*(p-n)+1.);return mix(c,vec3(n),q);}
      void main(){vec4 c=texture2D(tC,u);float d=raw(u),z=min(-pos(u).z,900.);
        vec4 m=vec4(0.);float ws=0.;vec2 q2=pv*2.;for(int i=0;i<9;i++){vec2 o=vec2(float(i-(i/3)*3)-1.,float(i/3)-1.);vec4 b=texture2D(tB,u+o*q2);float w=1./(.02+abs(b.a-z)/max(z,.1));m+=b*w;ws+=w;}m/=ws;
        float ao=mix(1.,m.r,mix(.6,.85,k)),l=max(c.r,max(c.g,c.b));ao=mix(ao,1.,smoothstep(1.,1.8,l));c.rgb*=mix(vec3(.2,.17,.3),vec3(1.),ao);
        // contorno de tinta: donde la profundidad se quiebra
        vec2 g=pv*mix(1.,1.35,k);float dx=raw(u+vec2(g.x,0.))+raw(u-vec2(g.x,0.))-2.*d,dy=raw(u+vec2(0.,g.y))+raw(u-vec2(0.,g.y))-2.*d,cz=max(1.-d,1e-6);
        float dg=raw(u+g*.7)+raw(u-g*.7)-2.*d,mi=min(cz,1.-min(min(raw(u+vec2(g.x,0.)),raw(u-vec2(g.x,0.))),min(raw(u+vec2(0.,g.y)),raw(u-vec2(0.,g.y)))));float e=max(max(abs(dx),abs(dy)),abs(dg))/max(1.-min(d,min(raw(u+vec2(g.x,0.)),raw(u-vec2(g.x,0.)))),1e-6);
        float ti=smoothstep(mix(.014,.0075,k),mix(.05,.026,k),e)*mix(.5,.82*(1.-smoothstep(11.,24.,z)*.75),k);ti*=.72+.28*nz(vec3(u/pv*.045,1.));ti*=1.-smoothstep(1.05,1.6,l);
        c.rgb=mix(c.rgb,vec3(.045,.1,.12)*max(ti,c.a),ti);c.a=max(c.a,ti);
        vec3 fo=mix(cNie,cSol,clamp(m.b/max(m.g,1e-3),0.,1.)*.75);c.rgb=c.rgb*(1.-m.g)+fo*m.g;c.a+=(1.-c.a)*m.g;
        vec3 br=texture2D(tG,u).rgb*mix(.42,.6,noche);c.rgb+=br;c.a=max(c.a,min(1.,max(br.r,max(br.g,br.b))*.6));
        c.rgb=tono(max(c.rgb,0.));float lu=dot(c.rgb,vec3(.3,.59,.11));c.rgb=max(mix(vec3(lu),c.rgb,1.07),0.);c.rgb=mix(c.rgb,c.rgb*c.rgb*(3.-2.*c.rgb),.16);
        gl_FragColor=vec4(c.rgb+(ign(gl_FragCoord.xy)-.5)/255.*c.a,c.a);}`, Q, { blending: T.NoBlending });
    const mitad = [media(6, 6), media(movil ? 9 : 12, movil ? 8 : 12)];
    const rt = (w, h, ex) => new T.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, ...ex });
    const api = { puede, nivel: !puede ? 0 : movil ? 1 : 2, tam, pinta, refleja, suelta };
    function suelta() { for (const x of [A, B, E, ...res]) if (x) { if (x.depthTexture) x.depthTexture.dispose(); x.dispose(); } A = B = E = null; res = []; }
    function tam(w, h) { const p = ren.getPixelRatio(); W = Math.floor(w * p); H = Math.floor(h * p); suelta(); }
    function monta() { const dt = new T.DepthTexture(W, H, T.UnsignedIntType); dt.minFilter = dt.magFilter = T.NearestFilter; A = rt(W, H, { depthBuffer: true, depthTexture: dt, samples: api.nivel > 1 || ren.getPixelRatio() < 1.5 ? 4 : 0 }); B = rt(W / 2, H / 2, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); let w = W / 2, h = H / 2; for (let i = 0; i < (movil ? 4 : 5); i++) { res.push(rt(w, h)); w /= 2; h /= 2; } }
    const tira = (m, a) => { hoja.material = m; ren.setRenderTarget(a); ren.render(esc, cam0); };
    function pinta(escena, cam, x) {
      const auto = ren.shadowMap.autoUpdate; if (!api.nivel) { ren.setRenderTarget(null); ren.render(escena, cam); ren.shadowMap.autoUpdate = false; capa(escena, cam); ren.shadowMap.autoUpdate = auto; return; }
      if (!A) monta(); ren.setRenderTarget(A); ren.clear(); ren.render(escena, cam); ren.shadowMap.autoUpdate = false; const ac = ren.autoClear; ren.autoClear = false;
      Q.tC.value = A.texture; Q.tD.value = A.depthTexture; Q.iP.value.copy(cam.projectionMatrixInverse); Q.P.value.copy(cam.projectionMatrix); Q.iV.value.copy(cam.matrixWorld); Q.pv.value.set(1 / W, 1 / H); Q.k.value = x.k; Q.t.value = x.t; Q.radio.value = 1.7 + (.42 - 1.7) * x.k; Q.niebla.value = x.niebla; Q.cNie.value.copy(x.cNie); Q.cSol.value.copy(x.cSol); Q.sd.value.copy(x.sd); Q.noche.value = x.noche;
      const sh = x.sol.shadow; if (x.sol.castShadow && sh.map) { Q.tS.value = sh.map.texture; Q.mS.value.copy(sh.matrix); Q.hs.value = 1; } else { Q.tS.value = nada; Q.hs.value = 0; }
      tira(mitad[api.nivel - 1], B); Q.tB.value = B.texture;
      brillo.uniforms.tC.value = A.texture; brillo.uniforms.pv.value.set(1 / W, 1 / H); tira(brillo, res[0]); for (let i = 1; i < res.length; i++) { abajo.uniforms.tC.value = res[i - 1].texture; abajo.uniforms.pv.value.set(1 / res[i - 1].width, 1 / res[i - 1].height); tira(abajo, res[i]); } for (let i = res.length - 1; i > 0; i--) { arriba.uniforms.tC.value = res[i].texture; arriba.uniforms.pv.value.set(.7 / res[i].width, .7 / res[i].height); tira(arriba, res[i - 1]); }
      Q.tG.value = res[0].texture; tira(final, null); ren.autoClear = ac; capa(escena, cam); ren.shadowMap.autoUpdate = auto;
    }
    // Los iconos van encima de todo, sin tinta ni niebla
    function capa(escena, cam) { const m = cam.layers.mask, ac = ren.autoClear; ren.autoClear = false; cam.layers.set(1); ren.render(escena, cam); cam.layers.mask = m; ren.autoClear = ac; }
    // Reflejo plano: la escena vista desde debajo del agua, recortada por el plano del mar
    const cr = new T.PerspectiveCamera(), n = new T.Vector3(), p0 = new T.Vector3(), a1 = new T.Vector3(), a2 = new T.Vector3(), a3 = new T.Vector3(), pl = new T.Plane(), cp = new T.Vector4(), q = new T.Vector4();
    function refleja(escena, cam, dir, U, oculta) {
      if (!E) { E = rt(W / 2, H / 2, { depthBuffer: true, samples: 0 }); } n.copy(dir); p0.copy(dir).multiplyScalar(R); a1.copy(p0).sub(cam.position); if (a1.dot(n) > 0) return false; a1.reflect(n).negate().add(p0); a2.set(0, 0, -1).applyQuaternion(cam.quaternion).add(cam.position); a3.copy(p0).sub(a2).reflect(n).negate().add(p0); cr.position.copy(a1); cr.up.set(0, 1, 0).applyQuaternion(cam.quaternion).reflect(n); cr.lookAt(a3); cr.near = cam.near; cr.far = cam.far; cr.updateMatrixWorld(); cr.projectionMatrix.copy(cam.projectionMatrix);
      U.mRef.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(cr.projectionMatrix).multiply(cr.matrixWorldInverse); pl.setFromNormalAndCoplanarPoint(n, p0).applyMatrix4(cr.matrixWorldInverse); cp.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const M = cr.projectionMatrix.elements; q.x = (Math.sign(cp.x) + M[8]) / M[0]; q.y = (Math.sign(cp.y) + M[9]) / M[5]; q.z = -1; q.w = (1 + M[10]) / M[14]; cp.multiplyScalar(2 / cp.dot(q)); M[2] = cp.x; M[6] = cp.y; M[10] = cp.z + 1 - .003; M[14] = cp.w; cr.projectionMatrixInverse.copy(cr.projectionMatrix).invert();
      const v0 = oculta.map(o => o.visible), auto = ren.shadowMap.autoUpdate; oculta.forEach(o => o.visible = false); ren.shadowMap.autoUpdate = false; ren.setRenderTarget(E); ren.clear(); ren.render(escena, cr); ren.setRenderTarget(null); ren.shadowMap.autoUpdate = auto; oculta.forEach((o, i) => o.visible = v0[i]); U.tRef.value = E.texture; return true;
    }
    return api;
  }
  g.Optica = { materiales, crear, tela, RUIDO };
})(window);
