const canvas = document.getElementById("canvas");
const context = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
canvas.style.touchAction = "none";

const particleArray = [];

class Particle {
  constructor(x = 0, y = 0, isTrail = false) {
    this.x = x;
    this.y = y;
    this.radius = isTrail ? Math.random() * 12 + 4 : Math.random() * 35 + 5;
    this.dx = (Math.random() - 0.5) * 3;
    this.dy = Math.random() * 4 + 1.5;
    this.wobble = Math.random() * Math.PI * 2;
    this.alpha = 1;
    this.popping = false;
    this.popY = Math.random() * (canvas.height * 0.25) + canvas.height * 0.05;
  }

  draw() {
    context.save();
    context.globalAlpha = Math.max(0, this.alpha);

    context.beginPath();
    context.arc(this.x, this.y, this.radius, 0, 2 * Math.PI);
    context.strokeStyle = "rgba(144, 224, 239, 0.8)";
    context.lineWidth = this.popping ? 2.5 : 1.5;
    context.stroke();

    if (!this.popping) {
      const gradient = context.createRadialGradient(
        this.x - this.radius * 0.3,
        this.y - this.radius * 0.3,
        this.radius * 0.1,
        this.x,
        this.y,
        this.radius,
      );
      gradient.addColorStop(0, "rgba(255, 255, 255, 0.8)");
      gradient.addColorStop(0.5, "rgba(173, 232, 244, 0.3)");
      gradient.addColorStop(1, "rgba(144, 224, 239, 0.5)");

      context.fillStyle = gradient;
      context.fill();
    }

    context.restore();
  }

  move() {
    if (this.popping) {
      this.radius += 2.5;
      this.alpha -= 0.08;
      return;
    }

    this.wobble += 0.05;
    this.x += this.dx + Math.sin(this.wobble) * 0.5;
    this.y -= this.dy;

    if (this.y <= this.popY) {
      this.popping = true;
    }
  }
}

const spawnBubbles = (x, y, count, isTrail) => {
  for (let i = 0; i < count; i++) {
    particleArray.push(new Particle(x, y, isTrail));
  }
};

// Mouse events
canvas.addEventListener("click", (e) => {
  spawnBubbles(e.clientX, e.clientY, 40, false);
});

canvas.addEventListener("mousemove", (e) => {
  spawnBubbles(e.clientX, e.clientY, 2, true);
});

// Touch events (supports multi-touch)
canvas.addEventListener(
  "touchstart",
  (e) => {
    e.preventDefault();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      spawnBubbles(touch.clientX, touch.clientY, 40, false);
    }
  },
  { passive: false },
);

canvas.addEventListener(
  "touchmove",
  (e) => {
    e.preventDefault();
    for (let i = 0; i < e.touches.length; i++) {
      const touch = e.touches[i];
      spawnBubbles(touch.clientX, touch.clientY, 2, true);
    }
  },
  { passive: false },
);

const animate = () => {
  context.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = particleArray.length - 1; i >= 0; i--) {
    const particle = particleArray[i];
    particle.move();
    particle.draw();

    if (particle.alpha <= 0 || particle.y + particle.radius < 0) {
      particleArray.splice(i, 1);
    }
  }

  requestAnimationFrame(animate);
};

animate();

window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});
