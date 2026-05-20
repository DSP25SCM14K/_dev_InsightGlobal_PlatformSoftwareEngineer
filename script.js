const signals = [
  "GKE and Cloud Run services shipped through Terraform and GitHub Actions",
  "Artifact Registry-backed containers turned weekly rollouts into on-demand deploys",
  "Gemini-class RAG workflows moved from prototype to internal platform services",
  "Cloud Logging, Prometheus, and Grafana kept support and on-call loops grounded",
  "OpenAPI contracts translated fuzzy stakeholder needs into deployable services",
  "SRE runbooks and alerting sustained 99.9% uptime at sub-800ms p95 latency"
];

const dynamicSignal = document.querySelector("#dynamic-signal");
let signalIndex = 0;
let charIndex = 0;
let deleting = false;

function typeSignal() {
  if (!dynamicSignal) return;
  const phrase = signals[signalIndex];
  dynamicSignal.textContent = phrase.slice(0, charIndex) || "\u00a0";

  if (!deleting && charIndex < phrase.length) {
    charIndex += 1;
    setTimeout(typeSignal, 32);
    return;
  }

  if (!deleting && charIndex === phrase.length) {
    deleting = true;
    setTimeout(typeSignal, 1450);
    return;
  }

  if (deleting && charIndex > 0) {
    charIndex -= 1;
    setTimeout(typeSignal, 16);
    return;
  }

  deleting = false;
  signalIndex = (signalIndex + 1) % signals.length;
  setTimeout(typeSignal, 240);
}

typeSignal();

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const metricObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const target = entry.target;
    const finalValue = Number(target.dataset.count);
    const duration = 960;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      target.textContent = Math.round(finalValue * eased);
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
    metricObserver.unobserve(target);
  });
}, { threshold: 0.45 });

document.querySelectorAll("[data-count]").forEach((metric) => metricObserver.observe(metric));

const canvas = document.querySelector("#platform-canvas");
const ctx = canvas.getContext("2d");
let width = 0;
let height = 0;
let scale = Math.min(window.devicePixelRatio || 1, 2);
let particles = [];
let traces = [];

function resizeCanvas() {
  width = window.innerWidth;
  height = window.innerHeight;
  scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(width * scale);
  canvas.height = Math.floor(height * scale);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  const particleCount = width < 640 ? 42 : 92;
  const traceCount = width < 640 ? 8 : 20;
  particles = Array.from({ length: particleCount }, () => createParticle(true));
  traces = Array.from({ length: traceCount }, () => createTrace());
}

function createParticle(randomizeY = false) {
  return {
    x: Math.random() * width,
    y: randomizeY ? Math.random() * height : height + 60,
    vx: 0.12 + Math.random() * 0.48,
    vy: -0.06 - Math.random() * 0.22,
    size: 1 + Math.random() * 2.7,
    phase: Math.random() * Math.PI * 2,
    color: Math.random() > 0.72 ? "141, 167, 255" : Math.random() > 0.48 ? "120, 242, 176" : Math.random() > 0.22 ? "53, 217, 255" : "247, 201, 72"
  };
}

function createTrace() {
  return {
    x: -140 - Math.random() * width,
    y: height * (0.14 + Math.random() * 0.74),
    length: 110 + Math.random() * 300,
    speed: 0.68 + Math.random() * 1.55,
    bend: 18 + Math.random() * 54,
    alpha: 0.09 + Math.random() * 0.16,
    color: Math.random() > 0.5 ? "120, 242, 176" : "53, 217, 255"
  };
}

function drawCanvas(time) {
  ctx.clearRect(0, 0, width, height);

  traces.forEach((trace, index) => {
    trace.x += trace.speed;
    if (trace.x > width + 190) traces[index] = createTrace();

    ctx.beginPath();
    ctx.moveTo(trace.x, trace.y);
    ctx.quadraticCurveTo(trace.x + trace.length * 0.5, trace.y - trace.bend, trace.x + trace.length, trace.y + trace.bend * 0.2);
    ctx.strokeStyle = `rgba(${trace.color}, ${trace.alpha})`;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(trace.x + trace.length, trace.y + trace.bend * 0.2, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${trace.color}, ${trace.alpha + 0.24})`;
    ctx.fill();
  });

  particles.forEach((node, index) => {
    const wave = Math.sin(time * 0.00115 + node.phase) * 0.28;
    node.x += node.vx + wave;
    node.y += node.vy;

    if (node.x > width + 24 || node.y < -24) {
      particles[index] = createParticle(false);
      particles[index].x = -24;
      particles[index].y = height * (0.14 + Math.random() * 0.78);
      return;
    }

    ctx.beginPath();
    ctx.arc(node.x, node.y, node.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${node.color}, 0.48)`;
    ctx.fill();

    const neighbor = particles[index + 1];
    if (neighbor) {
      const dx = node.x - neighbor.x;
      const dy = node.y - neighbor.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 150) {
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(neighbor.x, neighbor.y);
        ctx.strokeStyle = `rgba(${node.color}, ${0.13 * (1 - distance / 150)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  });

  requestAnimationFrame(drawCanvas);
}

resizeCanvas();
requestAnimationFrame(drawCanvas);
window.addEventListener("resize", resizeCanvas, { passive: true });
