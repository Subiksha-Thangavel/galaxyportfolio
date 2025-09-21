// background.js
(() => {
  const canvas = document.getElementById('background-canvas');
  const ctx = canvas.getContext('2d');

  let width, height;
  let points = [];
  const POINT_COUNT = 80;
  const MAX_DISTANCE = 150;

  // Track mouse position
  let mouse = { x: null, y: null };

  // Resize canvas to fill screen
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }

  window.addEventListener('resize', resize);
  resize();

  // Create point object
  class Point {
    constructor(x, y, vx, vy) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.radius = 2 + Math.random() * 1.5;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;

      // Bounce off edges
      if (this.x < 0 || this.x > width) this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;
    }
    draw() {
      ctx.beginPath();
      let gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius * 4);
      gradient.addColorStop(0, 'rgba(0, 255, 255, 0.9)');
      gradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
      ctx.fillStyle = gradient;
      ctx.shadowColor = 'cyan';
      ctx.shadowBlur = 10;
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Initialize points randomly
  function initPoints() {
    points = [];
    for (let i = 0; i < POINT_COUNT; i++) {
      let x = Math.random() * width;
      let y = Math.random() * height;
      let vx = (Math.random() - 0.5) * 0.4;
      let vy = (Math.random() - 0.5) * 0.4;
      points.push(new Point(x, y, vx, vy));
    }
  }

  // Draw connecting lines between close points and to mouse
  function connectPoints() {
    for (let i = 0; i < points.length; i++) {
      let p1 = points[i];
      for (let j = i + 1; j < points.length; j++) {
        let p2 = points[j];
        let dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        if (dist < MAX_DISTANCE) {
          const opacity = 1 - dist / MAX_DISTANCE;
          ctx.strokeStyle = `rgba(0, 255, 255, ${opacity * 0.3})`;
          ctx.lineWidth = 1;
          ctx.shadowColor = 'cyan';
          ctx.shadowBlur = 4;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
      // Connect to mouse if close
      if (mouse.x !== null && mouse.y !== null) {
        let distMouse = Math.hypot(p1.x - mouse.x, p1.y - mouse.y);
        if (distMouse < MAX_DISTANCE) {
          const opacity = 1 - distMouse / MAX_DISTANCE;
          ctx.strokeStyle = `rgba(0, 255, 255, ${opacity * 0.5})`;
          ctx.lineWidth = 1.5;
          ctx.shadowColor = 'cyan';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Update and draw points
    points.forEach(p => {
      p.update();
      p.draw();
    });

    connectPoints();

    requestAnimationFrame(animate);
  }

  // Track mouse movements
  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  initPoints();
  animate();
})();
(() => {
  const canvas = document.getElementById('background-canvas');
  const ctx = canvas.getContext('2d');
  let width, height;

  // Particle class
  class Particle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = 1 + Math.random() * 2;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.speedY = (Math.random() - 0.5) * 0.3;
      this.baseX = this.x;
      this.baseY = this.y;
      this.color = 'rgba(255, 255, 255, 0.8)';
    }
    update(mouse) {
      // Move particle
      this.x += this.speedX;
      this.y += this.speedY;

      // Boundary wrap-around
      if (this.x > width) this.x = 0;
      if (this.x < 0) this.x = width;
      if (this.y > height) this.y = 0;
      if (this.y < 0) this.y = height;

      // Calculate distance to mouse
      if (mouse.x !== null && mouse.y !== null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 100;

        if (dist < maxDist) {
          // Push particle away from mouse pointer
          const force = (maxDist - dist) / maxDist;
          const angle = Math.atan2(dy, dx);
          this.x += Math.cos(angle) * force * 4;
          this.y += Math.sin(angle) * force * 4;
        }
      }
    }
    draw(ctx) {
      ctx.beginPath();
      ctx.fillStyle = this.color;
      ctx.shadowColor = '#00ffff';
      ctx.shadowBlur = 4;
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Setup canvas size
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
  }
  window.addEventListener('resize', resize);
  resize();

  // Create particles
  const particleCount = 150;
  const particles = [];
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  // Track mouse position
  const mouse = { x: null, y: null };
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Animation loop
  function animate() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => {
      p.update(mouse);
      p.draw(ctx);
    });

    // Optional: Draw lines between nearby particles
    for (let i = 0; i < particleCount; i++) {
      for (let j = i + 1; j < particleCount; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 120) {
          ctx.strokeStyle = 'rgba(0, 255, 255, 0.15)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
})();

