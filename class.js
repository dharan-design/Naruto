(function () {
    const hero = document.getElementById("hero");
    const canvas = document.getElementById("cv");
    const ctx = canvas.getContext("2d");
    const scroll = document.getElementById("scroll");
    const DPR = Math.min(window.devicePixelRatio || 1, 2);

    const topImg = new Image();
    const bottomImg = new Image();
    let loaded = 0;

    // these were used but never declared
    let HEAD_RADIUS = 150;
    const TRAIL_LENGTH = 18;
    const OVERLAY = "rgba(4, 4, 15, 0.45)";
    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const smooth = { x: mouse.x, y: mouse.y };
    const trail = [];
    const btn = document.querySelector(".btn");
    let fire = null;
    const embers = [];

    function onLoad() {
        if (++loaded === 2) draw();
    }
    function onError(e) {
        console.error("Image failed to load:", e.target.src);
    }

    topImg.onload = bottomImg.onload = onLoad;
    topImg.onerror = bottomImg.onerror = onError;

    topImg.src = "./image/Over%20powerful.png";
    bottomImg.src = "./image/Naruto.png";

    const off = document.createElement("canvas");
    const offc = off.getContext("2d");

    function cover(img, cw, ch) {
        const ir = img.width / img.height,
            cr = cw / ch;
        let w, h, x, y;
        if (ir > cr) {
            h = ch;
            w = ch * ir;
            x = (cw - w) / 2;
            y = 0;
        } else {
            w = cw;
            h = cw / ir;
            x = 0;
            y = (ch - h) / 2;
        }
        return [x, y, w, h];
    }

    function resize() {
        const w = hero.offsetWidth,
            h = hero.offsetHeight;
        canvas.width = w * DPR;
        canvas.height = h * DPR;
        off.width = w * DPR;
        off.height = h * DPR;
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        offc.setTransform(DPR, 0, 0, DPR, 0, 0);
        HEAD_RADIUS = Math.max(130, Math.min(w, h) * 0.24);
    }
    resize();
    window.addEventListener("resize", resize);
    btn.addEventListener("click", function () {
        console.log("clicked");
        const r = btn.getBoundingClientRect();
        const hr = hero.getBoundingClientRect();
        const x = r.left - hr.left + r.width / 2;
        const y = r.top - hr.top + r.height / 2;

    fire = { x: x, y: y, r: 0, life: 1 };

    for (let i = 0; i < 90; i++) {
        embers.push({
            x: x + (Math.random() - 0.5) * r.width,
            y: y + (Math.random() - 0.5) * r.height,
            vx: (Math.random() - 0.5) * 6,
            vy: -(Math.random() * 7 + 2),
            size: Math.random() * 6 + 2,
            life: 1,
            decay: Math.random() * 0.015 + 0.01
        });
    }
});

    hero.addEventListener("mousemove", function (e) {
        const r = hero.getBoundingClientRect();
        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
        scroll.style.opacity = 0;
    });
    hero.addEventListener(
        "touchmove",
        function (e) {
            const r = hero.getBoundingClientRect();
            const t = e.touches[0];
            mouse.x = t.clientX - r.left;
            mouse.y = t.clientY - r.top;
            scroll.style.opacity = 0;
        },
        { passive: true }
    );

    function draw() {
        const w = hero.offsetWidth,
            h = hero.offsetHeight;
        smooth.x += (mouse.x - smooth.x) * 0.13;
        smooth.y += (mouse.y - smooth.y) * 0.13;

        trail.unshift({ x: smooth.x, y: smooth.y });
        if (trail.length > TRAIL_LENGTH) trail.length = TRAIL_LENGTH;

        ctx.clearRect(0, 0, w, h);
        const cb = cover(bottomImg, w, h);
        ctx.drawImage(bottomImg, cb[0], cb[1], cb[2], cb[3]);
        ctx.fillStyle = OVERLAY;
        ctx.fillRect(0, 0, w, h);

        offc.clearRect(0, 0, w, h);
        offc.globalCompositeOperation = "source-over";
        for (let i = 0; i < trail.length; i++) {
            const t = 1 - i / trail.length;
            const r = HEAD_RADIUS * (0.25 + 0.75 * t);
            const alpha = Math.pow(t, 1.5);
           const g = offc.createRadialGradient(
         trail[i].x, trail[i].y, r * 0.4,   
         trail[i].x, trail[i].y, r         
    );
        g.addColorStop(0, "rgba(0,0,0," + alpha + ")");
        g.addColorStop(1, "rgba(0,0,0,0)");
        offc.fillStyle = g;
        offc.beginPath();
        offc.arc(trail[i].x, trail[i].y, r, 0, Math.PI * 2);
        offc.fill();
        }
        offc.globalCompositeOperation = "source-in";
        const ct = cover(topImg, w, h);
        offc.drawImage(topImg, ct[0], ct[1], ct[2], ct[3]);
        offc.globalCompositeOperation = "source-atop";
        offc.fillStyle = OVERLAY;
        offc.fillRect(0, 0, w, h);

        ctx.drawImage(off, 0, 0, w, h);

        if (trail.length) {
            const head = trail[0];
            const glow = ctx.createRadialGradient(
                head.x,
                head.y,
                0,
                head.x,
                head.y,
                HEAD_RADIUS * 1.45
            );
            glow.addColorStop(0, "rgba(255,245,215,0.30)");
            glow.addColorStop(0.45, "rgba(244,196,48,0.14)");
            glow.addColorStop(1, "rgba(0,0,0,0)");
            ctx.beginPath();
            ctx.arc(head.x, head.y, HEAD_RADIUS * 1.45, 0, Math.PI * 2);
            ctx.fillStyle = glow;
            ctx.fill();
        }

        ctx.save();
ctx.globalCompositeOperation = "lighter";   // fire maari bright ah kalakkum

// fire glow (expanding)
if (fire) {
    fire.r += 24;           // <-- expand speed
    fire.life -= 0.012;     // <-- fade speed (kammi = neram irukkum)
    if (fire.life <= 0) {
        fire = null;
    } else {
        const f = ctx.createRadialGradient(fire.x, fire.y, 0, fire.x, fire.y, fire.r);
        f.addColorStop(0,    "rgba(255,240,150," + 0.9 * fire.life + ")");  // yellow
        f.addColorStop(0.3,  "rgba(255,170,30,"  + 0.7 * fire.life + ")");  // orange
        f.addColorStop(0.65, "rgba(255,80,0,"    + 0.4 * fire.life + ")");  // red-orange
        f.addColorStop(1,    "rgba(255,60,0,0)");
        ctx.fillStyle = f;
        ctx.beginPath();
        ctx.arc(fire.x, fire.y, fire.r, 0, Math.PI * 2);
        ctx.fill();
    }
}

// ember sparks (mela parakkum)
for (let i = embers.length - 1; i >= 0; i--) {
    const e = embers[i];
    e.x += e.vx;
    e.y += e.vy;
    e.vx *= 0.99;
    e.vy *= 0.985;
    e.life -= e.decay;
    if (e.life <= 0) { embers.splice(i, 1); continue; }

    ctx.shadowColor = "#ff9a00";
    ctx.shadowBlur = 15;
    ctx.fillStyle = "rgba(255," + (120 + Math.random() * 100 | 0) + ",0," + e.life + ")";
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.size * e.life, 0, Math.PI * 2);
    ctx.fill();
}
ctx.restore();
        requestAnimationFrame(draw);
    }

})();