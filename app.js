
const canvas = document.getElementById("christmas");
const ctx = canvas.getContext("2d");

let width, height;
let snow = [];
let particles = [];
let photos = [];
let stars = [];

const TAU = Math.PI * 2;

function random(min, max) {
    return Math.random() * (max - min) + min;
}

function resize() {
    width = window.innerWidth;
    height = window.innerHeight;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createSnow();
    createStars();
}

window.addEventListener("resize", resize);

// Nội dung lời chúc
document.getElementById("title").textContent = CONFIG.title;
document.getElementById("subtitle").textContent = CONFIG.subtitle;
document.getElementById("message").textContent = CONFIG.message;
document.getElementById("signature").textContent = CONFIG.signature;

const letter = document.getElementById("letterDialog");
const photoDialog = document.getElementById("photoDialog");

// Nhạc nền
const music = document.getElementById("music");
const musicBtn = document.getElementById("musicBtn");

music.src = CONFIG.music;
music.volume = CONFIG.volume;

function playMusic() {
    music.play().catch(() => {
        console.log("Kiểm tra file nhạc trong assets.");
    });
}

musicBtn.onclick = () => {
    if (music.paused) {
        playMusic();
    } else {
        music.pause();
    }
};

music.onplay = () => {
    musicBtn.textContent = "⏸";
};

music.onpause = () => {
    musicBtn.textContent = "🎵";
};

// Mở và đóng thư
document.getElementById("openLetter").onclick = () => {
    letter.showModal();

    if (music.paused) {
        playMusic();
    }
};

document.getElementById("closeLetter").onclick = () => {
    letter.close();
};

document.getElementById("closePhoto").onclick = () => {
    photoDialog.close();
};

// Tạo ảnh kỷ niệm
CONFIG.photos.forEach((src, index) => {
    const frame = document.createElement("button");

    frame.className = "photo";
    frame.setAttribute("aria-label", `Ảnh ${index + 1}`);

    const image = document.createElement("img");

    image.src = src;
    image.alt = `Kỷ niệm ${index + 1}`;

    image.onerror = () => {
        frame.innerHTML =
            '<div class="photo-placeholder">♡</div>';

        frame.disabled = true;
    };

    frame.appendChild(image);

    frame.onclick = () => {
        document.getElementById("largePhoto").src = src;
        photoDialog.showModal();
    };

    document.getElementById("photos").appendChild(frame);

    photos.push(frame);
});

// Tạo tuyết
function createSnow() {
    snow = [];

    for (let i = 0; i < CONFIG.snowCount; i++) {
        snow.push({
            x: random(0, width),
            y: random(0, height),
            size: random(0.6, 3.2),
            speed: random(18, 85),
            phase: random(0, TAU),
            opacity: random(0.3, 0.95)
        });
    }
}

// Tạo sao trên nền trời
function createStars() {
    stars = [];

    for (let i = 0; i < 130; i++) {
        stars.push({
            x: random(0, width),
            y: random(0, height),
            size: random(0.4, 1.6),
            phase: random(0, TAU)
        });
    }
}

// Tạo các hạt ánh sáng cho cây thông
function createTree() {
    const colors = [
        "#ffe7a3",
        "#ffd36a",
        "#fff8dd",
        "#92e2b0",
        "#4eb884",
        "#1d7751"
    ];

    for (let i = 0; i < CONFIG.particleCount; i++) {
        const level = Math.random();

        const layer = 1 - (level * 7 % 1) * 0.2;

        particles.push({
            y: level,
            angle: random(0, TAU),
            radius: (0.08 + level * 0.92)
                * Math.sqrt(Math.random()) * layer,
            size: random(0.6, 2.1),
            phase: random(0, TAU),
            color: colors[
                Math.floor(Math.random() * colors.length)
            ]
        });
    }
}

// Vẽ ngôi sao trên đỉnh cây
function drawStar(x, y, radius, time) {
    ctx.save();

    ctx.translate(x, y);
    ctx.rotate(-Math.PI / 2);

    ctx.shadowBlur = 25 + Math.sin(time * 2) * 10;
    ctx.shadowColor = "#ffd700";
    ctx.fillStyle = "#fff0aa";

    ctx.beginPath();

    for (let i = 0; i < 10; i++) {
        const angle = i * Math.PI / 5;
        const r = i % 2 === 0 ? radius : radius * 0.43;

        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;

        if (i === 0) {
            ctx.moveTo(px, py);
        } else {
            ctx.lineTo(px, py);
        }
    }

    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

resize();
createTree();

let lastTime = 0;
let elapsed = 0;

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

// Vòng lặp hiệu ứng
function animate(timestamp) {
    const dt = Math.min(
        (timestamp - (lastTime || timestamp)) / 1000,
        0.05
    );

    lastTime = timestamp;

    if (!reducedMotion) {
        elapsed += dt;
    }

    const time = elapsed;

    ctx.clearRect(0, 0, width, height);

    const centerX = width / 2;
    const top = height * 0.24;
    const treeHeight = height * 0.53;
    const treeWidth = Math.min(width * 0.35, height * 0.28);

    // Nền sao lấp lánh
    stars.forEach(star => {
        ctx.globalAlpha =
            0.45 + Math.sin(time * 2 + star.phase) * 0.3;

        ctx.fillStyle = "#fff3cf";

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, TAU);
        ctx.fill();
    });

    ctx.globalAlpha = 1;

    // Vẽ cây thông xoay 3D
    particles.forEach(p => {
        const angle = p.angle + time * CONFIG.treeSpeed;

        const depth = Math.sin(angle) * p.radius;

        const x = centerX +
            Math.cos(angle) * p.radius * treeWidth;

        const y = top +
            p.y * treeHeight -
            depth * treeWidth * 0.16;

        const brightness =
            0.7 + Math.sin(time * 3 + p.phase) * 0.3;

        const perspective = 0.8 + depth * 0.3;

        ctx.globalAlpha = brightness * (0.7 + depth * 0.3);

        ctx.fillStyle = p.color;

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            p.size * perspective,
            0,
            TAU
        );

        ctx.fill();
    });

    ctx.globalAlpha = 1;

    // Dải đèn vàng xoắn quanh cây
    for (let i = 0; i < 850; i++) {
        const level = i / 850;

        const angle =
            level * Math.PI * 16 +
            time * CONFIG.treeSpeed;

        const radius = level * treeWidth;

        const x = centerX + Math.cos(angle) * radius;

        const y = top + level * treeHeight
            - Math.sin(angle) * radius * 0.15;

        ctx.globalAlpha = 0.6 + Math.sin(angle) * 0.4;

        ctx.fillStyle = "#ffe099";

        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, TAU);
        ctx.fill();
    }

    ctx.globalAlpha = 1;

    drawStar(centerX, top - 14, 20, time);

    // Vòng sáng dưới chân cây
    for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = `rgba(255, 215, 120, ${0.2 - i * 0.04})`;

        ctx.beginPath();

        ctx.ellipse(
            centerX,
            top + treeHeight + i * 6,
            treeWidth + i * 15,
            12 + i * 5,
            0,
            0,
            TAU
        );

        ctx.stroke();
    }

    // Tuyết rơi từ trên xuống
    snow.forEach(p => {
        if (!reducedMotion) {
            p.y += p.speed * dt;

            p.x += Math.sin(time + p.phase) * 15 * dt;

            if (p.y > height + 5) {
                p.y = -5;
                p.x = random(0, width);
            }
        }

        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = "#ffffff";

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, TAU);
        ctx.fill();
    });

    ctx.globalAlpha = 1;

    // Ảnh kỷ niệm chuyển động quanh cây
    photos.forEach((frame, index) => {
        const angle =
            index * TAU / photos.length +
            time * CONFIG.photoSpeed;

        const depth = Math.sin(angle);

        const orbit = Math.min(
            width * 0.38,
            treeWidth * 1.6
        );

        const x = centerX + Math.cos(angle) * orbit;

        const y = height * 0.5 +
            depth * treeHeight * 0.25;

        const scale = 0.75 + (depth + 1) * 0.15;

        frame.style.left = x + "px";
        frame.style.top = y + "px";

        frame.style.transform =
            `translate(-50%, -50%)
             scale(${scale})
             rotate(${Math.sin(angle) * 12}deg)`;

        frame.style.opacity = 0.65 + (depth + 1) * 0.175;

        frame.style.zIndex = Math.round((depth + 1) * 8);
    });

    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
const giftScreen = document.getElementById("giftScreen");
const openGift = document.getElementById("openGift");

openGift.addEventListener("click", () => {
    playMusic();

    giftScreen.classList.add("hide");

    setTimeout(() => {
        giftScreen.remove();
    }, 1000);
}, { once: true });