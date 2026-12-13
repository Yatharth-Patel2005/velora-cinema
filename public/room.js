import * as T from "./vendor.js";
import { software } from "./software.js";
export function room(host, m, art, pick, hover) {
  let { seats, cols, rows, w, h, pitch, start, rise, live, format, aisles } = m;
  let R;
  try {
    R = new T.WebGLRenderer({ antialias: true });
  } catch {
    R = software(m, () => cv);
  }
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(54, 1, 0.035, 155),
    canvas = R.domElement;
  host.replaceChildren(canvas);
  canvas.tabIndex = 0;
  canvas.ariaLabel =
    "Venue. Drag to orbit, scroll to zoom, arrows to turn. Use seat map for keyboard selection.";
  scene.background = new T.Color(0x101015);
  let quality = 1.4,
    dirty = true,
    stop = false,
    playing = false,
    fx = false,
    reduce = matchMedia("(prefers-reduced-motion: reduce)").matches,
    eye = null;
  const add = (geo, mat, x, y, z) => {
    let a = new T.Mesh(geo, mat);
    scene.add(a);
    a.position.set(x, y, z);
    return a;
  };
  const paint = (color, roughness = 0.78) =>
      new T.MeshStandardMaterial({ color, roughness }),
    flat = (color) => new T.MeshBasicMaterial({ color });
  const cube = new T.BoxGeometry(),
    box = (x, y, z, a, b, c, mat) => {
      let obj = add(cube, mat, x, y, z);
      obj.scale.set(a, b, c);
      return obj;
    };
  let noise = new Uint8Array(128 * 128 * 4);
  for (let i = 0; i < noise.length; i += 4) {
    noise.fill(90 + Math.random() * 160, i, i + 3);
    noise[i + 3] = 255;
  }
  let cloth = new T.DataTexture(noise, 128, 128);
  cloth.wrapS = cloth.wrapT = T.RepeatWrapping;
  cloth.repeat.set(5, 5);
  cloth.needsUpdate = true;
  let rug = paint(0x41313b),
    wall = paint(0x282639),
    black = paint(0x15131d, 0.48),
    trim = paint(0x725542, 0.36),
    led = flat(0xffb966),
    steel = paint(0x5f606a, 0.24);
  rug.map = cloth;
  wall.map = cloth;
  const half = Math.max(cols * 0.405 + 2.7, w / 2 + 1.3),
    end = seats.at(-1).z + 2.3,
    roof = Math.max(h + 3, seats.at(-1).y + 4.6);
  let shell = new T.Group();
  scene.add(shell);
  const interior = (o) => {
    shell.add(o);
    return o;
  };
  box(0, -0.29, end / 2, half * 2, 0.5, end + 2, rug);
  box(0, h / 2 + 1, 0, w + 0.65, h + 0.68, 0.52, black);
  box(0, roof / 2, -0.5, half * 2, roof, 0.45, wall);
  let screenMat = flat(0xffffff),
    img = new Image();
  img.src = art;
  let cv = document.createElement("canvas");
  cv.width = 1024;
  cv.height = Math.round((1024 * h) / w);
  let ctx = cv.getContext("2d"),
    tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  screenMat.map = tex;
  let plane = new T.PlaneGeometry(w, h, 80, 1),
    pos = plane.attributes.position;
  if (format === "Infinity Vision")
    for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.014 * pos.getX(i) ** 2);
  add(plane, screenMat, 0, h / 2 + 1, 0.31);
  function draw(t) {
    let scale =
      Math.max(cv.width / img.width, cv.height / img.height) *
      (playing ? 1.08 + 0.08 * Math.sin(t) : 1);
    if (img.naturalWidth)
      ctx.drawImage(
        img,
        (cv.width - img.width * scale) / 2,
        (cv.height - img.height * scale) *
          (live ? 0.18 : art.includes("hero") ? 0.5 : 0.27),
        img.width * scale,
        img.height * scale,
      );
    if (playing) {
      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < 180; i++) {
        ctx.fillStyle = "rgba(255,215,132,.6)";
        ctx.beginPath();
        ctx.arc(
          (i * 79 + t * (10 + (i % 25))) % 1024,
          (i * 63 + Math.sin(i + t) * 26) % cv.height,
          1 + (i % 3),
          0,
          7,
        );
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    }
    tex.needsUpdate = true;
    dirty = true;
  }
  img.onload = () => draw(0);
  if (img.complete) draw(0);
  let lamps = [];
  for (let d of [-1, 1]) {
    for (let z = 1; z < end; z += 1.5) {
      interior(box(d * half, roof / 2, z, 0.35, roof, 1.46, wall));
      interior(
        box(d * (half - 0.2), roof * 0.48, z, 0.08, roof * 0.81, 0.07, trim),
      );
      if (z % 3 === 1) {
        interior(box(d * (half - 0.23), roof * 0.55, z, 0.04, 2, 0.06, led));
        let l = new T.PointLight(0xffad6d, 8, 5);
        scene.add(l);
        l.position.set(d * (half - 0.65), roof * 0.55, z);
        lamps.push(l);
      }
    }
    interior(box(d * (half - 1.35), 1.22, 1.1, 1.55, 2.5, 0.15, black));
    let sign = document.createElement("canvas"),
      c = sign.getContext("2d");
    c.fillStyle = "#007453";
    c.fillRect(0, 0, 300, 150);
    c.fillStyle = "white";
    c.font = "bold 90px sans-serif";
    c.fillText("EXIT", 43, 107);
    let exit = flat(0xffffff);
    exit.map = new T.CanvasTexture(sign);
    interior(box(d * (half - 1.35), 2.78, 1.15, 1, 0.44, 0.06, exit));
  }
  for (let z = 1; z < end; z += 2) {
    interior(box(0, roof, z, half * 2, 0.25, 1.96, wall));
    for (let d of [-1, 1])
      interior(box(d * half * 0.64, roof - 0.15, z, 1.6, 0.05, 0.08, led));
  }
  const rearWall=interior(box(0, roof / 2, end, half * 2, roof, 0.2, wall));
  for (let r = 0; r < rows; r++) {
    let s = seats[r * cols];
    box(0, s.y - 0.14, s.z, 2 * half, 0.28, pitch, rug);
    box(0, s.y - 0.24, s.z - pitch / 2, 2 * half, 0.46, 0.08, black);
    for (let x of [half - 1, (cols * 0.5 - aisles[0]) * 0.81 + 0.55])
      for (let d of [-1, 1]) {
        box(d * x, s.y + 0.008, s.z - 0.51, 0.86, 0.018, 0.045, led);
        if (live && r === 9)
          box(d * half * 0.5, s.y - 0.98, s.z - 0.65, half, 1.93, 0.15, wall);
      }
  }
  let beams = [];
  const drops = new Float32Array(900);
  for (let i = 0; i < 900; i += 3) {
    drops[i] = (Math.random() - 0.5) * half * 2;
    drops[i + 1] = Math.random() * roof;
    drops[i + 2] = Math.random() * end;
  }
  let mist = new T.Points(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.BufferAttribute(drops, 3),
    ),
    new T.PointsMaterial({
      size: 0.035,
      color: 0xcadfff,
      transparent: true,
      opacity: 0.6,
    }),
  );
  mist.visible = false;
  scene.add(mist);
  if (live) {
    box(0, 0.44, 1.45, w + 3, 0.9, 3, black);
    if (format === "Thrust stage") box(0, 0.41, 3.7, 3, 0.82, 4, black);
    for (let d of [-1, 1]) {
      for (let i = 0; i < 9; i++)
        box(d * (w / 2 + 0.65), 8 - i * 0.45, 1, 0.85, 0.4, 0.78, black);
      box(d * (w / 2 + 2), 4.5, 0.52, 1.5, 6, 0.2, screenMat);
      for (let i = 0; i < 7; i++) {
        let b = add(
          new T.ConeGeometry(1.15, 11, 18, 1, true),
          new T.MeshBasicMaterial({
            color: i % 2 ? 0x6f83ff : 0xff875e,
            transparent: true,
            opacity: 0.105,
            depthWrite: false,
          }),
          d * (i + 1),
          5.4,
          2.5,
        );
        b.rotation.x = -0.28;
        beams.push(b);
      }
    }
  }
  let parts = [],
    hits = [],
    pod = format === "4DX";
  function part(geo, mat, x, y, z, rx = 0, color = false) {
    let inst = new T.InstancedMesh(geo, mat, seats.length),
      a = new T.Object3D();
    scene.add(inst);
    seats.forEach((s, i) => {
      let k = s.type === "Recliner" ? 1.13 : 1;
      a.position.set(s.x + x, s.y + y * k, s.z + z * k);
      a.rotation.x = rx;
      a.scale.set(1, k, k);
      if (s.floor || s.type === "Accessible") a.scale.setScalar(0);
      a.updateMatrix();
      inst.setMatrixAt(i, a.matrix);
    });
    if (color) parts.push(inst);
    hits.push(inst);
    return inst;
  }
  const pad = (a, b, c, r = 0.08) => new T.RoundedBoxGeometry(a, b, c, 3, r);
  let fabric = paint(0xffffff, pod ? 0.45 : 0.88);
  fabric.map = cloth;
  part(pad(0.66, 0.95, 0.22, 0.105), black, 0, 0.73, 0.294, 0.13);
  part(pad(0.62, 0.84, 0.22, 0.1), fabric, 0, 0.77, 0.23, 0.13, true);
  part(pad(0.53, 0.32, 0.23, 0.09), fabric, 0, 1.076, 0.218, 0.13, true);
  part(pad(0.53, 0.29, 0.13), fabric, 0, 0.74, 0.12, 0.13, true);
  part(pad(0.59, 0.18, 0.59), fabric, 0, 0.428, -0.09, -0.055, true);
  part(pad(0.56, 0.31, 0.49), black, 0, 0.224, -0.035);
  if (pod) part(pad(0.79, 0.16, 0.91), steel, 0, 0.1, 0);
  for (let d of [-1, 1]) {
    part(pad(0.106, 0.4, 0.6, 0.045), black, d * 0.35, 0.38, 0.008);
    part(pad(0.119, 0.115, 0.62, 0.05), black, d * 0.35, 0.63, -0.038);
    part(
      new T.TorusGeometry(0.04, 0.008, 6, 16),
      steel,
      d * 0.35,
      0.69,
      -0.213,
      Math.PI / 2,
    );
  }
  let markers = seats.map((s) => {
    if (!s.floor && s.type !== "Accessible") return;
    let a = add(
      new T.CylinderGeometry(0.31, 0.31, 0.05, 28),
      flat(0xffcc51),
      s.x,
      s.y + 0.05,
      s.z,
    );
    a.userData.seat = s;
    hits.push(a);
    return a;
  });
  let selection = [],
    busy = () => false;
  function colors(selected, blocked) {
    selection = selected;
    busy = blocked;
    seats.forEach((s, i) => {
      let color = new T.Color(
        selected.includes(s.id)
          ? 0xffcf39
          : blocked(s) === "Held"
            ? 0x547fc2
            : blocked(s)
              ? 0x454250
              : s.type === "Accessible"
                ? 0x5ad7cf
                : live
                  ? s.floor
                    ? 0xd69055
                    : 0x465ea0
                  : s.type === "Recliner"
                    ? 0xba7541
                    : s.type === "Premium"
                      ? 0xb02136
                      : 0x891832,
      );
      parts.forEach((a) => a.setColorAt(i, color));
      if (markers[i]) markers[i].material.color = color;
    });
    parts.forEach((a) => (a.instanceColor.needsUpdate = true));
    dirty = true;
  }
  let fill = new T.HemisphereLight(0xfff1e7, 0xa28ea6, 1.65),
    sun = new T.DirectionalLight(0xffe1bc, 2.2),
    wash = new T.PointLight(0xffca85, 160, 32);
  wash.position.set(0, h * 0.6, 3);
  sun.position.set(-3, 9, -5);
  scene.add(fill, sun, wash);
  // Contact falloff under each chair, independent of the moving key.
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64
  const brush=shadowCanvas.getContext('2d'),fade=brush.createRadialGradient(32,32,4,32,32,32)
  fade.addColorStop(0,'#000e');fade.addColorStop(1,'#0000');brush.fillStyle=fade;brush.fillRect(0,0,64,64)
  const occlusion=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false})
  part(new T.PlaneGeometry(1.22,1.24),occlusion,0,.014,0,-Math.PI/2)
  hits.pop()
  const accent=flat(live?0xa993ff:pod?0x73caff:format==='IMAX'?0x97caff:0xffba71)
  for(let side of [-1,1]){
    part(pad(.103,.56,.16,.05),fabric,side*.253,.79,.104,.13,true)
    if(pod){part(pad(.16,.39,.36),black,side*.318,1.045,.14);part(pad(.05,.12,.04),accent,side*.318,1.07,-.042)}
    for(let r=0;r<rows;r++){
      let s=seats[r*cols],x=side*(half-.84)
      for(let j=0;j<3;j++){
        let z=s.z-pitch/2+j*pitch/3
        box(x,s.y-rise*(2-j)/3-.11,z,.95,.22,pitch/3,rug)
        box(x,s.y-rise*(2-j)/3+.005,z-pitch/6,.83,.014,.023,accent)
      }
      if(r%2===0){box(x,.48+s.y,s.z,.038,.96,.038,steel)
      box(x,s.y+.95,s.z,.047,.05,pitch*2.15,steel).rotation.x=-Math.atan(rise/pitch)}
    }
    for(let j=0;j<9;j++){
      const z=1+j*end/9
      interior(box(side*(half-.35),roof*.68,z,.1,roof*.47,.037,accent))
      interior(box(side*(half-.34),roof*.68,z+.4,.17,roof*.52,.7,black)).rotation.y=side*.22
    }
    box(side*(w/2+.16),h*.5+1,.32,.07,h+.24,.08,accent)
  }
  let target = [0, 2, end * 0.5, -.38, 0.57, end * 1.38, 52],
    state = target.slice(),
    ray = new T.Raycaster(),
    points = new Map(),
    drag = 0;
  let flight
  function fly(){
    target[3]+=Math.round((state[3]-target[3])/(2*Math.PI))*2*Math.PI
    flight={start:performance.now(),from:state.slice(),to:target.slice()}
    dirty=true
  }
  function view(s) {
    eye = typeof s === "object" ? s : null;
    let ratio = Math.max(1, 1.13 / cam.aspect);
    target = eye
      ? [
          s.x,
          s.y + (s.floor ? 1.62 : 1.19),
          s.z - 0.115,
          Math.atan2(s.x, s.z),
          -s.vertical / 57.3,
          0.001,
          74,
        ]
      : [
          0,
          live ? 4.2 : h * 0.37,
          end * 0.5,
          0,
          s === "top" ? 1.53 : 0.87,
          end * (s === "top" ? 1.13 : 1.13) * ratio,
          52,
        ];
    fly();
  }
  function resize() {
    R.setPixelRatio(Math.min(devicePixelRatio, quality));
    R.setSize(host.clientWidth, host.clientHeight);
    cam.aspect = host.clientWidth / host.clientHeight;
    cam.updateProjectionMatrix();
    if (!eye) view("wide");
    dirty = true;
  }
  let ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();
  function at(e) {
    let b = canvas.getBoundingClientRect();
    if (R.hit) return R.hit(e.clientX - b.x, e.clientY - b.y);
    ray.setFromCamera(
      new T.Vector2(
        ((e.clientX - b.x) / b.width) * 2 - 1,
        1 - ((e.clientY - b.y) / b.height) * 2,
      ),
      cam,
    );
    let hit = ray.intersectObjects(hits, false)[0];
    return hit && (hit.object.userData.seat || seats[hit.instanceId]);
  }
  function zoom(k) {
    if (eye) target[6] = T.MathUtils.clamp(target[6] * k, 38, 100);
    else target[5] = T.MathUtils.clamp(target[5] * k, 4, 95);
    dirty = true;
  }
  canvas.onwheel = (e) => {
    e.preventDefault();
    zoom(Math.exp(e.deltaY * 0.001));
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    points.set(e.pointerId, e);
    drag = points.size > 1 ? 20 : 0;
  };
  canvas.onpointermove = (e) => {
    let p = points.get(e.pointerId);
    if (!p) {
      if (!eye) hover(at(e));
      return;
    }
    let x = e.clientX - p.clientX,
      y = e.clientY - p.clientY;
    drag += Math.hypot(x, y);
    let other = [...points.values()].find((a) => a !== p);
    if (other)
      zoom(
        Math.hypot(other.clientX - p.clientX, other.clientY - p.clientY) /
          (Math.hypot(other.clientX - e.clientX, other.clientY - e.clientY) ||
            1),
      );
    else if (e.shiftKey && !eye) {
      target[0] -= x * 0.025;
      target[2] -= y * 0.025;
    } else {
      target[3] -= x * 0.006;
      target[4] = T.MathUtils.clamp(
        target[4] + y * 0.006,
        eye ? -1.25 : 0.19,
        1.55,
      );
    }
    points.set(e.pointerId, e);
    dirty = true;
  };
  canvas.onpointerup = (e) => {
    points.delete(e.pointerId);
    if (drag < 6 && !eye) {
      let s = at(e);
      if (s) pick(s);
    }
  };
  canvas.onpointercancel = (e) => points.delete(e.pointerId);
  canvas.onkeydown = (e) => {
    if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      target[3] +=
        e.key === "ArrowLeft" ? 0.12 : e.key === "ArrowRight" ? -0.12 : 0;
      target[4] = T.MathUtils.clamp(
        target[4] +
          (e.key === "ArrowUp" ? -0.1 : e.key === "ArrowDown" ? 0.1 : 0),
        -1,
        1.55,
      );
      dirty = true;
    }
  };
  let dim = 1,
    last = 0,
    frame;
  let sample = 0,
    started = 0;
  function tick(ms) {
    if (stop) return;
    frame = requestAnimationFrame(tick);
    if (!dirty && !playing && !fx) return;
    if (ms - last * 1000 > 2000) {
      sample = 0;
      started = ms;
    }
    if (!sample) started = ms;
    if (++sample === 10) {
      let fps = Math.round(9000 / (ms - started));
      if (host.isConnected)
        document.getElementById("fps").textContent =
          (R.hit ? "Software" : "WebGL") + " · " + fps + " fps";
      sample = 0;
    }
    let t = ms / 1000,
      delta = Math.min(0.09, t - last);
    last = t;
    let a = reduce ? 1 : 1 - Math.exp(-delta * 6);
    dirty = false;
    if(flight && !reduce && target.every((v,i)=>v===flight.to[i])){
      const u=Math.min(1,Math.max(0,(ms-flight.start)/1450)),k=u*u*u*(10+u*(-15+6*u))
      state=flight.from.map((v,i)=>v+(target[i]-v)*k)
      state[1]+=Math.sin(k*Math.PI)*Math.min(3,Math.abs(target[5]-flight.from[5])*.24)
      if(u===1)flight=null
      dirty=true
    }else state.forEach((v, i) => {
      state[i] += (target[i] - v) * a;
      if (Math.abs(state[i] - target[i]) > 0.001) dirty = true;
    });
    let [x, y, z, yaw, tilt, d, fov] = state,
      cos = Math.cos(tilt);
    cam.position.set(
      x + d * cos * Math.sin(yaw),
      y + d * Math.sin(tilt),
      z + d * cos * Math.cos(yaw),
    );
    cam.lookAt(x, y, z);
    cam.fov = fov;
    cam.updateProjectionMatrix();
    shell.visible=true
    for(let o of shell.children)o.visible=o.position.y>=roof-.2?d<3:Math.abs(cam.position.x)<half||o.position.x*cam.position.x<0
    rearWall.visible=cam.position.z<end
    
    dim += ((playing ? 0.24 : 1) - dim) * a;
    if (Math.abs(dim - (playing ? 0.24 : 1)) > 0.005) dirty = true;
    fill.intensity = dim * 1.65;
    sun.intensity = dim * 2.2;
    wash.intensity = playing ? 110 + 42 * Math.sin(t) : 150;
    if (playing) draw(t);
    beams.forEach(
      (b, i) =>
        (b.rotation.z = fx ? 0.47 * Math.sin(i + t) : 0.21 * Math.cos(i)),
    );
    if (pod) {
      mist.visible = fx;
      if (fx) {
        for (let i = 0; i < 900; i += 3) {
          drops[i] += 0.32 * delta;
          drops[i + 1] -= delta * 4;
          if (drops[i + 1] < 0) {
            drops[i + 1] = roof;
            drops[i] = (Math.random() - 0.5) * half * 2;
          }
        }
        mist.geometry.attributes.position.needsUpdate = true;
        wash.intensity = 160 + 80 * Math.sin(t * 1.5);
      }
    }
    if (pod)
      hits.forEach((o) => {
        if (o.isInstancedMesh) o.position.y = fx ? 0.055 * Math.sin(t * 4) : 0;
      });
    if (R.hit) R.render(cam, selection, busy, dim, fx, t);
    else R.render(scene, cam);
  }
  frame = requestAnimationFrame(tick);
  return {
    canvas,
    view,
    colors,
    zoom,
    quality: (q) => {
      quality = q;
      resize();
    },
    motion: (v) => {
      reduce = v;
      dirty = true;
    },
    play: (v) => {
      playing = v;
      dirty = true;
    },
    effects: (v) => {
      fx = v;
      dirty = true;
    },
    focus: (s) => {
      eye = null;
      target = [s.x, s.y, s.z, -.27, .84, 5.1, 49];fly();
      dirty = true;
    },
    dispose() {
      stop = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
        if (o.isInstancedMesh) o.dispose();
      });
      R.dispose();
    },
  };
}
