import { Vector3 } from "./vendor.js";
// Canvas projection fallback. Reuses the WebGL camera, model, screen and navigation.
export function software(model, getSource) {
  let canvas = document.createElement("canvas"),
    c = canvas.getContext("2d"),
    dpr = 1,
    W,
    H,
    boxes = [],
    cache = {};
  const { w, h, seats, live, format, cols, end } = model;
  function cushion(color, front) {
    let key = color + front;
    if (cache[key]) return cache[key];
    let a = document.createElement("canvas");
    a.width = 126;
    a.height = 194;
    let g = a.getContext("2d");
    function pad(x, y, b, l, r, base) {
      let grad = g.createLinearGradient(x, y, x + b, y + l);
      grad.addColorStop(0, base);
      grad.addColorStop(0.6, base);
      grad.addColorStop(1, "#100c15");
      g.fillStyle = grad;
      g.beginPath();
      g.roundRect(x, y, b, l, r);
      g.fill();
      g.strokeStyle = "#ffffff25";
      g.lineWidth = 2;
      g.stroke();
      let shade = g.createLinearGradient(x, y, x, y + l);
      shade.addColorStop(0, "#ffffff44");
      shade.addColorStop(0.12, "#0000");
      shade.addColorStop(0.75, "#0003");
      shade.addColorStop(1, "#000a");
      g.fillStyle = shade;
      g.fill();
    }
    g.fillStyle = "#0009";
    g.beginPath();
    g.ellipse(63, 177, 62, 15, 0, 0, 7);
    g.fill();
    pad(20, 85, 86, 91, 10, "#171620");
    pad(9, 6, 108, 145, 24, "#211822");
    pad(12, 3, 102, 124, 23, color);
    pad(18, 8, 90, 44, 17, color);
    pad(18, 56, 90, 64, 15, color);
    for(let x of [11,98])pad(x,52,17,76,8,color)
    if(format==='4DX')for(let x of [1,105]){pad(x,5,20,65,8,'#191a24');pad(x+5,16,9,19,3,'#4baac1')}
    if (front) pad(14, 108, 98, 46, 14, color);
    for (let x of [1, 108]) {
      pad(x, 88, 17, 66, 8, "#322b31");
      pad(x, 82, 17, 29, 7, "#4b4145");
      pad(x + 2, 91, 13, 13, 6, "#08070a");
    }
    const pixels=g.getImageData(0,0,126,194);for(let n=0;n<pixels.data.length;n+=4){let grain=(Math.random()-.5)*20;for(let k=0;k<3;k++)pixels.data[n+k]+=grain}g.putImageData(pixels,0,0)
    return (cache[key] = a);
  }
  function render(cam, selected, blocked, dim, fx, t) {
    const source = getSource();
    cam.updateMatrixWorld();
    boxes = [];
    const p = (x, y, z) => {
      let v = new Vector3(x, y, z).project(cam);
      return [((1 + v.x) * W) / 2, ((1 - v.y) * H) / 2, v.z];
    };
    const poly = (pts, color) => {
      c.fillStyle = color;
      c.beginPath();
      pts.forEach(([x, y]) => c.lineTo(x, y));
      c.closePath();
      c.fill();
    };
    let bg = c.createRadialGradient(
      W / 2,
      H * 0.3,
      1,
      W / 2,
      H * 0.3,
      W * 0.72,
    );
    bg.addColorStop(0, live ? "#44244f" : "#392934");
    bg.addColorStop(1, "#090910");
    c.fillStyle = bg;
    c.fillRect(0, 0, W, H);
    let eye =
      cam.position.z < seats.at(-1).z + 1 &&
      cam.position.y < seats.at(-1).y + 3;
    let half = Math.max(w / 2 + 1.3, cols * 0.405 + 2.7);
    const accent=live?'#bd8cff':format==='IMAX'?'#8cbaff':format==='4DX'?'#52dadc':'#ffa55e'
    const face=(points,fill)=>{if(points.every(q=>q[2]<1&&q[2]>-1))poly(points,fill)}
    const edge=(a,b,color,width=1)=>{if(a[2]>=1||b[2]>=1)return;c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
    let last=seats.at(-1).z+1,roof=h+3
    face([p(-half,0,0),p(half,0,0),p(half,0,last),p(-half,0,last)],'#14131c')
    for(let r=0;r<model.rows;r++){
      let s=seats[r*cols],y=s.y,z=s.z-model.pitch*.5
      face([p(-half,y,z),p(half,y,z),p(half,y,z+model.pitch),p(-half,y,z+model.pitch)],r%2?'#28232d':'#241f29')
      edge(p(-half,y,z),p(half,y,z),'#07070b',3)
      for(let d of [-1,1]){
        let x=d*(half-.8)
        for(let j=0;j<3;j++)edge(p(x-.4,y,z+j*.4),p(x+.4,y,z+j*.4),accent,1.6)
        edge(p(x,y,z),p(x,y+1,z),'#8f8791',2)
        edge(p(x,y+1,z),p(x,y+1+model.rise,z+model.pitch),'#c2b4aa',2)
      }
    }
    for(let d of [-1,1]){
      let x=d*half
      if(cam.position.x*d>half)continue
      for(let z=0;z<last;z+=1.5){
        let top=eye?roof:Math.max(1.4,(z-model.start)*model.rise/model.pitch+1.5)
        face([p(x,0,z),p(x,top,z),p(x,top,z+1.48),p(x,0,z+1.48)],z%3?'#282534':'#1a1822')
        edge(p(x,top*.36,z),p(x,top*.91,z),accent,2)
      }
    }
    if(eye)for(let z=0;z<cam.position.z-1;z+=2){
      face([p(-half,roof,z),p(half,roof,z),p(half,roof,z+1.95),p(-half,roof,z+1.95)],'#15141b')
      edge(p(-half*.8,roof,z),p(half*.8,roof,z),'#514553',2)
    }
    if (eye)
      for (let side of [-1, 1])
        for (let z = 0; z < cam.position.z - 1.1; z += 1.4) {
          let x = side * half;
          let pts = [
            p(x, 0, z),
            p(x, h + 4, z),
            p(x, h + 4, z + 1.32),
            p(x, 0, z + 1.32),
          ];
          if (pts.every((a) => a[2] < 1)) poly(pts, "#231f2d");
          let a = p(x, 3, z),
            b = p(x, h, z);
          if (a[2] < 1 && b[2] < 1) {
            c.strokeStyle = "#eab16b";
            c.lineWidth = 2;
            c.shadowColor = "#ffad69";
            c.shadowBlur = 0;
            c.beginPath();
            c.moveTo(...a.slice(0, 2));
            c.lineTo(...b.slice(0, 2));
            c.stroke();
            c.shadowBlur = 0;
          }
        }
    function screen(x, y, z, width, height) {
      let a = p(x - width / 2, y + height, z),
        b = p(x + width / 2, y + height, z),
        d = p(x - width / 2, y, z),
        e = p(x + width / 2, y, z);
      if ([a, b, d, e].some((t) => t[2] > 1)) return;
      c.save();
      c.shadowColor = live ? "#e256cc" : "#ffbf7a";
      c.shadowBlur = 0;
      poly([a, b, e, d], "#f4bf8b");
      c.shadowBlur = 0;
      // Two clipped affine triangles per panel avoid repeated canvas readbacks.
      function triangle(A, B, D, flip) {
        c.save();
        c.beginPath();
        c.moveTo(...A.slice(0, 2));
        c.lineTo(...B.slice(0, 2));
        c.lineTo(...D.slice(0, 2));
        c.closePath();
        c.clip();
        c.transform(
          B[0] - A[0],
          B[1] - A[1],
          D[0] - A[0],
          D[1] - A[1],
          A[0],
          A[1],
        );
        if (flip) {
          c.translate(1, 1);
          c.scale(-1, -1);
        }
        c.drawImage(source, 0, 0, 1, 1);
        c.restore();
      }
      triangle(a, b, d, false);
      triangle(e, d, b, true);
      c.restore();
    }
    screen(0, 1, 0.3, w, h);
    if (live) {
      for (let d of [-1, 1]) {
        screen(d * (w / 2 + 1.8), 2, 0.6, 1.8, 6);
        for (let i = 0; i < 6; i++) {
          let x = d * (1 + i * 1.5),
            l = x + (fx ? Math.sin(t + i) * 3 : 1);
          poly(
            [p(x, 9, 1), p(l - 1, 0, 5), p(l + 1, 0, 5)],
            i % 2 ? "#c788ff32" : "#ffcc992e",
          );
        }
      }
      poly(
        [p(-10, 0.9, 0), p(10, 0.9, 0), p(10, 0.9, 3), p(-10, 0.9, 3)],
        "#282137",
      );
    }
    let list = seats
      .map((s) => [
        s,
        p(s.x, s.y, s.z),
        cam.position.distanceTo(new Vector3(s.x, s.y, s.z)),
      ])
      .sort((a, b) => b[2] - a[2]);
    for (let [s, a, dist] of list) {
      if (a[2] >= 1 || dist < 1.5) continue;
      let [x, y] = a,
        scale = ((H / (2 * Math.tan((cam.fov * Math.PI) / 360))) * 0.79) / dist;
      if (x < -scale || x > W + scale || y < 0 || y > H + scale * 2) continue;
      let height =
        scale * (1.58 - (0.66 * Math.abs(cam.position.y - s.y)) / dist);
      if (fx && format === "4DX") y += scale * 0.1 * Math.sin(4 * t);
      let color = selected.includes(s.id)
        ? "#ffcc49"
        : blocked(s)
          ? blocked(s) === "Held"
            ? "#4975a1"
            : "#494753"
          : s.type === "Accessible"
            ? "#59c9cd"
            : live
              ? s.floor
                ? "#ce9049"
                : "#555fac"
              : s.type === "Recliner"
                ? "#b86835"
                : s.type === "Premium"
                  ? format==="IMAX"?"#385378":format==="4DX"?"#23646a":"#952338"
                  : format==="IMAX"?"#223855":"#68182c";
      let dot = s.floor || s.type === "Accessible";
      if (dot) {
        height = scale * 0.6;
        c.fillStyle = color;
        c.beginPath();
        c.ellipse(x, y - height / 2, scale * 0.37, height / 2, 0, 0, 7);
        c.fill();
      } else
        c.drawImage(
          cushion(color, cam.position.z < s.z || cam.position.y>s.y+4),
          x - scale / 2,
          y - height,
          scale,
          height,
        );
      boxes.push([s, x, y, scale, height]);
      if (s.aisle && !dot) {
        c.fillStyle = "#ffd085";
        c.fillRect(x - scale * 0.42, y - 1, scale * 0.23, 1.7);
      }
    }
    if (fx && format === "4DX") {
      c.strokeStyle = "#b4dfff66";
      c.beginPath();
      for (let i = 0; i < 120; i++) {
        let x = (i * 191 + t * 34) % W,
          y = (i * 47 + t * 320) % H;
        c.moveTo(x, y);
        c.lineTo(x + 1, y + 7);
      }
      c.stroke();
    }
    c.fillStyle = "rgba(0,0,8," + (1 - dim) * 0.38 + ")";
    c.fillRect(0, 0, W, H);
  }
  return {
    domElement: canvas,
    render,
    hit(x, y) {
      return boxes.findLast(
        ([, a, b, w, h]) => Math.abs(a - x) < w * 0.5 && y <= b && y >= b - h,
      )?.[0];
    },
    dispose() {},
    setPixelRatio(v) {
      dpr = v;
    },
    setSize(w, h) {
      W = w;
      H = h;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    },
  };
}
