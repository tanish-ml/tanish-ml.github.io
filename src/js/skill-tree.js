import * as d3 from "d3";
import "/adaptive-fps.js";

document.addEventListener("DOMContentLoaded", () => {
  document.body.addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (
      link &&
      link.hostname === window.location.hostname &&
      link.target !== "_blank" &&
      link.href.includes(".html")
    ) {
      if (link.hash && link.pathname === window.location.pathname) return;
      e.preventDefault();
      document.body.classList.add("page-leaving");
          setTimeout(() => {
        window.location.href = link.href;
      }, 180);
    }
  });
});

// --- PALETTE: 3-Tier Swiss-Cassette Hardware Hierarchy ---
const TIER_COLORS = {
  root: "#F2F0EA",
  tier1: "#FF9F1C",
  tier2: "#8E929B",
  tier3: "#555963",
  active: "#FF9F1C",
  bg: "#0E0F11",
};

function getNodeColor(d) {
  if (d.depth === 0) return TIER_COLORS.root;
  if (d.depth === 1) return TIER_COLORS.tier1;
  if (d.depth === 2) return TIER_COLORS.tier2;
  return TIER_COLORS.tier3;
}

function getTierLabel(depth) {
  if (depth === 0) return "CORE NODE";
  if (depth === 1) return "DOMAIN";
  if (depth === 2) return "DISCIPLINE";
  if (depth === 3) return "SYSTEM";
  return "SKILL";
}

// --- STRUCTURED D3 DATA ---
const treeData = {
  name: "Tanish Mittal",
  desc: "Core System. Architecting Intelligence at the Edge.",
  children: [
    {
      name: "Technical Skills",
      desc: "The engineering core. High-performance software and AI systems.",
      children: [
        {
          name: "Artificial Intelligence",
          desc: "The computational brain. Neural networks and classical learning.",
          children: [
            {
              name: "Deep Learning",
              desc: "High-dimensional neural architectures.",
              children: [
                {
                  name: "PyTorch",
                  desc: "Advanced tensor computation and dynamic neural networks.",
                },
                {
                  name: "Computer Vision",
                  desc: "Giving machines the ability to see and parse visual data.",
                  children: [
                    {
                      name: "CNN",
                      desc: "Convolutional Neural Networks for spatial feature extraction.",
                    },
                  ],
                },
                {
                  name: "NLP",
                  desc: "Natural Language Processing. Teaching machines to read and generate text.",
                  children: [
                    {
                      name: "Transformers",
                      desc: "Attention is all you need. State-of-the-art sequence models.",
                    },
                    {
                      name: "RNN",
                      desc: "Recurrent Neural Networks for temporal and sequential data.",
                    },
                  ],
                },
              ],
            },
            {
              name: "Machine Learning",
              desc: "Classical predictive modeling and statistical inference.",
              children: [
                {
                  name: "Scikit-Learn",
                  desc: "The standard library for baseline models and clustering.",
                },
                {
                  name: "Federated Learning",
                  desc: "Decentralized, privacy-preserving AI trained across edge devices.",
                },
              ],
            },
          ],
        },
        {
          name: "Data Systems",
          desc: "The circulatory system. Pipelines, processing, and persistence.",
          children: [
            {
              name: "Databases",
              desc: "High-performance storage architectures.",
              children: [
                {
                  name: "SQL",
                  desc: "Relational data structuring and complex querying.",
                },
                {
                  name: "MongoDB",
                  desc: "NoSQL document storage for unstructured data.",
                },
                {
                  name: "Redis",
                  desc: "In-memory data structure store for extreme speed caching.",
                },
                {
                  name: "Influx",
                  desc: "Time-series database built for high-frequency telemetry.",
                },
              ],
            },
            {
              name: "Data Processing",
              desc: "Wrangling and streaming massive datasets.",
              children: [
                {
                  name: "Pandas & NumPy",
                  desc: "Vectorized matrix operations and data manipulation.",
                },
                {
                  name: "Kafka",
                  desc: "High-throughput distributed event streaming platform.",
                },
                {
                  name: "MQTT",
                  desc: "Lightweight messaging protocol optimized for IoT and Edge devices.",
                },
              ],
            },
          ],
        },
        {
          name: "System Design",
          desc: "Architecting scalable, resilient, and highly available backends.",
          children: [
            {
              name: "Microservices",
              desc: "Decoupling monolithic architectures into independent, scalable services.",
            },
            {
              name: "Distributed Systems",
              desc: "Designing for fault tolerance, consensus, and horizontal scaling.",
            },
            {
              name: "Load Balancing",
              desc: "Efficiently routing traffic across multiple server instances.",
            },
            {
              name: "API Gateways",
              desc: "Managing authentication, rate limiting, and routing for external clients.",
            },
          ],
        },
        {
          name: "Software & Web",
          desc: "The interface. Bridging complex models to human interaction.",
          children: [
            {
              name: "Backend APIs",
              desc: "Serving ML models to the web securely and rapidly.",
              children: [
                {
                  name: "Flask & FastAPI",
                  desc: "High-performance Python routing and inference serving.",
                },
                {
                  name: "Firebase",
                  desc: "Real-time backend-as-a-service and authentication.",
                },
              ],
            },
            {
              name: "Frontend",
              desc: "User-facing architecture and visualizations.",
              children: [
                {
                  name: "WebDev",
                  desc: "HTML, CSS, JavaScript, and modern WebGL.",
                },
                {
                  name: "Streamlit",
                  desc: "Rapid dashboarding and data-app prototyping.",
                },
                {
                  name: "UI/UX",
                  desc: "Designing intuitive, high-precision technical interfaces.",
                },
              ],
            },
          ],
        },
        {
          name: "DevOps & Cloud",
          desc: "The infrastructure. Scalability and version control.",
          children: [
            {
              name: "AWS",
              desc: "Amazon Web Services. Cloud compute, S3, and scalable ML deployment.",
            },
            {
              name: "Docker",
              desc: "Containerizing environments to ensure 'it works on my machine' works everywhere.",
            },
            {
              name: "Git",
              desc: "Distributed version control and collaborative repository management.",
            },
          ],
        },
      ],
    },
    {
      name: "Non-Technical Skills",
      desc: "The human element. Strategy, leadership, and execution.",
      children: [
        {
          name: "Communication",
          desc: "Translating complex mathematical concepts into clear business value for stakeholders.",
        },
        {
          name: "Dedication",
          desc: "Relentless pursuit of optimization and seeing complex projects through to completion.",
        },
        {
          name: "Problem Solving",
          desc: "Analytical mindset to break down seemingly impossible architectures into viable steps.",
        },
        {
          name: "Cross-functional Leadership",
          desc: "Bridging the gap between Data Scientists, Backend Engineers, and Product Managers.",
        },
        {
          name: "Agile Execution",
          desc: "Iterative development, sprint planning, and rapid prototyping in fast-paced environments.",
        },
      ],
    },
  ],
};

// --- D3.js 2D TREE LOGIC ---
const container = document.getElementById("tree-container");
let width = container.clientWidth || window.innerWidth;
let height = container.clientHeight || window.innerHeight;

const dy = Math.max(210, Math.min(265, width / 5.4));
const dx = 48;

const zoom = d3
  .zoom()
  .scaleExtent([0.25, 3])
  .on("zoom", (event) => {
    g.attr("transform", event.transform);
  });

const svg = d3
  .select("#tree-container")
  .append("svg")
  .attr("width", width)
  .attr("height", height)
  .call(zoom)
  .on("click", () => {
    document.getElementById("terminal-popup").classList.remove("visible");
    selectedNodeId = null;
    updateActiveHighlight();
  });

const g = svg.append("g");

const tree = d3.tree().nodeSize([dx, dy]);
const root = d3.hierarchy(treeData);

root.x0 = 0;
root.y0 = 0;

let selectedNodeId = null;

// Keep level-0 and level-1 expanded on initial load
root.descendants().forEach((d, i) => {
  d.id = i;
  d._children = d.children;
  if (d.depth >= 2) {
    d.children = null;
  }
});

function getActiveAncestorIds(node) {
  const ids = new Set();
  let current = node;
  while (current) {
    ids.add(current.id);
    current = current.parent;
  }
  return ids;
}

function updateActiveHighlight() {
  const activeNode =
    selectedNodeId !== null
      ? root.descendants().find((d) => d.id === selectedNodeId)
      : null;
  const activeIds = activeNode ? getActiveAncestorIds(activeNode) : new Set();

  g.selectAll("g.node").classed("is-selected", (d) => d.id === selectedNodeId);

  g.selectAll("g.node circle.visual-node")
    .style("stroke", (d) =>
      d.id === selectedNodeId || activeIds.has(d.id)
        ? TIER_COLORS.active
        : getNodeColor(d),
    )
    .style("fill", (d) => {
      if (d.id === selectedNodeId) return TIER_COLORS.active;
      if (d._children && !d.children) return getNodeColor(d);
      return TIER_COLORS.bg;
    });

  g.selectAll("path.link")
    .style("stroke", (d) =>
      activeIds.has(d.target.id)
        ? TIER_COLORS.active
        : d.target.depth === 1
          ? "rgba(255, 159, 28, 0.38)"
          : "rgba(142, 146, 155, 0.28)",
    )
    .style("stroke-opacity", (d) =>
      activeIds.has(d.target.id) ? 0.95 : 0.7,
    );
}

// Compute fit transform using real rendered SVG getBBox() of <g>
function computeFitTransform() {
  const bbox = g.node().getBBox();
  if (!bbox || bbox.width === 0 || bbox.height === 0) {
    return d3.zoomIdentity.translate(width / 2, height / 2).scale(0.85);
  }

  const isMobile = width < 768;
  const padTop = isMobile ? 76 : 92;
  const padBottom = isMobile ? 140 : 120;
  const padLeft = isMobile ? 32 : 72;
  const padRight = isMobile ? 56 : 72;

  const availW = Math.max(width - padLeft - padRight, 180);
  const availH = Math.max(height - padTop - padBottom, 180);

  const scale = Math.max(
    0.35,
    Math.min(1.08, Math.min(availW / bbox.width, availH / bbox.height)),
  );

  const bboxCenterX = bbox.x + bbox.width / 2;
  const bboxCenterY = bbox.y + bbox.height / 2;

  const tx = padLeft + availW / 2 - bboxCenterX * scale;
  const ty = padTop + availH / 2 - bboxCenterY * scale;

  return d3.zoomIdentity.translate(tx, ty).scale(scale);
}

function fitTreeToView(duration = 450) {
  const target = computeFitTransform();
  if (duration > 0) {
    svg.transition().duration(duration).call(zoom.transform, target);
  } else {
    svg.call(zoom.transform, target);
  }
}

selectedNodeId = root.id;
update(root, 0);
// Re-measure pills after layout and webfont load so getBBox() never under-sizes labels
requestAnimationFrame(() => {
  updateLabelPill(g.selectAll("g.node"));
  fitTreeToView(0);
});
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    updateLabelPill(g.selectAll("g.node"));
    fitTreeToView(0);
  });
}
updateTerminal(root);

// Wire Zoom HUD Controls
const zoomInBtn = document.getElementById("zoom-in");
const zoomOutBtn = document.getElementById("zoom-out");
const zoomResetBtn = document.getElementById("zoom-reset");

if (zoomInBtn) {
  zoomInBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    svg.transition().duration(250).call(zoom.scaleBy, 1.25);
  });
}
if (zoomOutBtn) {
  zoomOutBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    svg.transition().duration(250).call(zoom.scaleBy, 0.8);
  });
}
if (zoomResetBtn) {
  zoomResetBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    fitTreeToView(450);
  });
}

function updateLabelPill(nodeGroup) {
  const padX = 11;
  const padY = 5;
  nodeGroup.each(function () {
    const group = d3.select(this);
    const textEl = group.select("text").node();
    if (!textEl) return;

    const bbox = textEl.getBBox();
    const computedLen =
      typeof textEl.getComputedTextLength === "function"
        ? textEl.getComputedTextLength()
        : bbox.width;
    const textWidth = Math.max(bbox.width, computedLen);
    const anchor = textEl.getAttribute("text-anchor");
    const textX = parseFloat(textEl.getAttribute("x") || "0");

    const rectX =
      anchor === "end"
        ? textX - textWidth - padX
        : anchor === "middle"
          ? textX - textWidth / 2 - padX
          : Math.min(bbox.x, textX) - padX;

    group
      .select("rect.label-bg")
      .attr("x", rectX)
      .attr("y", bbox.y - padY)
      .attr("width", Math.max(textWidth + padX * 2, 0))
      .attr("height", Math.max(bbox.height + padY * 2, 0))
      .attr("rx", 8)
      .attr("ry", 8);
  });
}

function update(source, duration = 420) {
  const nodes = root.descendants().reverse();
  const links = root.links();

  tree(root);

  nodes.forEach((d) => {
    d.y = d.depth * dy;
  });

  // --- NODES ---
  const node = g.selectAll("g.node").data(nodes, (d) => d.id);

  const nodeEnter = node
    .enter()
    .append("g")
    .attr("class", "node")
    .attr("transform", () => `translate(${source.y0},${source.x0})`)
    .on("click", (event, d) => {
      event.stopPropagation();
      if (d.children) {
        d._children = d.children;
        d.children = null;
      } else if (d._children) {
        d.children = d._children;
      }
      selectedNodeId = d.id;
      update(d, 400);
      updateTerminal(d);
      setTimeout(() => fitTreeToView(450), 420);
    });

  nodeEnter
    .append("circle")
    .attr("class", "hitbox")
    .attr("r", 22)
    .style("fill", "transparent")
    .style("cursor", "pointer");

  nodeEnter
    .append("circle")
    .attr("class", "visual-node")
    .attr("r", 1e-6)
    .style("fill", (d) => (d._children ? getNodeColor(d) : TIER_COLORS.bg))
    .style("stroke", (d) => getNodeColor(d))
    .style("stroke-width", "1.75px");

  nodeEnter
    .append("rect")
    .attr("class", "label-bg")
    .style("opacity", duration === 0 ? 1 : 1e-6);

  nodeEnter
    .append("text")
    .attr("dy", ".35em")
    .attr("x", (d) => (d.children ? -14 : 14))
    .attr("text-anchor", (d) => (d.children ? "end" : "start"))
    .text((d) => d.data.name)
    .style("fill-opacity", duration === 0 ? 1 : 1e-6)
    .style("fill", (d) =>
      d.depth === 0 ? TIER_COLORS.root : d.depth === 1 ? "#F2F0EA" : "#C5C7CE",
    );

  const nodeUpdate = nodeEnter.merge(node);

  nodeUpdate
    .select("text")
    .attr("x", (d) => (d.children ? -14 : 14))
    .attr("text-anchor", (d) => (d.children ? "end" : "start"))
    .style("fill", (d) =>
      d.depth === 0 ? TIER_COLORS.root : d.depth === 1 ? "#F2F0EA" : "#C5C7CE",
    );

  updateLabelPill(nodeUpdate);

  const nodeT =
    duration > 0 ? nodeUpdate.transition().duration(duration) : nodeUpdate;
  nodeT.attr("transform", (d) => `translate(${d.y},${d.x})`);

  nodeUpdate
    .select("circle.visual-node")
    .attr("r", (d) => (d.depth === 0 ? 7.5 : d.depth === 1 ? 6 : 5))
    .style("stroke-width", (d) =>
      d._children && !d.children ? "1.5px" : "2px",
    );

  if (duration > 0) {
    nodeUpdate
      .select("rect.label-bg")
      .transition()
      .duration(duration)
      .style("opacity", 1);
    nodeUpdate
      .select("text")
      .transition()
      .duration(duration)
      .style("fill-opacity", 1);
  } else {
    nodeUpdate.select("rect.label-bg").style("opacity", 1);
    nodeUpdate.select("text").style("fill-opacity", 1);
  }

  const nodeExit = node
    .exit()
    .transition()
    .duration(duration)
    .attr("transform", () => `translate(${source.y},${source.x})`)
    .remove();

  nodeExit.select("circle.visual-node").attr("r", 1e-6);
  nodeExit.select("rect.label-bg").style("opacity", 1e-6);
  nodeExit.select("text").style("fill-opacity", 1e-6);

  // --- LINKS ---
  const link = g.selectAll("path.link").data(links, (d) => d.target.id);

  const linkEnter = link
    .enter()
    .insert("path", "g")
    .attr("class", "link")
    .attr("d", () => {
      const o = { x: source.x0, y: source.y0 };
      return diagonal(o, o);
    });

  const linkUpdate = linkEnter.merge(link);
  const linkT =
    duration > 0 ? linkUpdate.transition().duration(duration) : linkUpdate;
  linkT.attr("d", (d) => diagonal(d.source, d.target));

  link
    .exit()
    .transition()
    .duration(duration)
    .attr("d", () => {
      const o = { x: source.x, y: source.y };
      return diagonal(o, o);
    })
    .remove();

  nodes.forEach((d) => {
    d.x0 = d.x;
    d.y0 = d.y;
  });

  updateActiveHighlight();
}

function diagonal(s, d) {
  return `M ${s.y} ${s.x}
          C ${(s.y + d.y) / 2} ${s.x},
            ${(s.y + d.y) / 2} ${d.x},
            ${d.y} ${d.x}`;
}

function updateTerminal(d) {
  const terminal = document.getElementById("terminal-popup");
  const tierEl = document.getElementById("terminal-tier");
  const countEl = document.getElementById("terminal-count");
  const titleEl = document.getElementById("terminal-title");
  const descEl = document.getElementById("terminal-desc");

  const childList = d.children || d._children;
  const childCount = childList ? childList.length : 0;

  tierEl.textContent = getTierLabel(d.depth);
  countEl.textContent =
    childCount === 0
      ? "LEAF NODE"
      : `${String(childCount).padStart(2, "0")} ${childCount === 1 ? "BRANCH" : "BRANCHES"}`;
  titleEl.textContent = d.data.name;
  descEl.textContent = d.data.desc;

  terminal.style.borderTopColor = "";
  const ledEl = document.getElementById("terminal-led");
  if (ledEl) {
    ledEl.classList.remove("led-amber", "led-lime");
    ledEl.classList.add(d.depth === 0 ? "led-lime" : "led-amber");
  }
  terminal.classList.add("visible");
}

// --- SUBTLE DPR-AWARE STARFIELD ---
const canvas = document.getElementById("particle-canvas");
const ctx = canvas.getContext("2d");
let pWidth = window.innerWidth;
let pHeight = window.innerHeight;

function sizeParticleCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  pWidth = window.innerWidth;
  pHeight = window.innerHeight;
  canvas.width = Math.floor(pWidth * dpr);
  canvas.height = Math.floor(pHeight * dpr);
  canvas.style.width = `${pWidth}px`;
  canvas.style.height = `${pHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

sizeParticleCanvas();

const particles = [];
const numParticles = 140;
const initialLimit = window.reduceParticles
  ? Math.floor(numParticles / 2)
  : numParticles;

for (let i = 0; i < initialLimit; i++) {
  particles.push({
    x: Math.random() * pWidth,
    y: Math.random() * pHeight,
    vx: (Math.random() - 0.5) * 0.18,
    vy: (Math.random() - 0.5) * 0.18,
    baseRadius: Math.random() * 1.15 + 0.55,
    alpha: Math.random() * 0.18 + 0.08,
  });
}

window.addEventListener("fpsDowngrade", () => {
  window.reduceParticles = true;
});

let isPaused = document.hidden;
let particleRafId = null;

function animateParticles() {
  if (isPaused) {
    particleRafId = null;
    return;
  }
  ctx.clearRect(0, 0, pWidth, pHeight);

  const maxCount = window.reduceParticles
    ? Math.floor(particles.length / 2)
    : particles.length;

  for (let i = 0; i < maxCount; i++) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;

    if (p.x < 0) p.x = pWidth;
    if (p.x > pWidth) p.x = 0;
    if (p.y < 0) p.y = pHeight;
    if (p.y > pHeight) p.y = 0;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.baseRadius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(242, 240, 234, ${p.alpha})`;
    ctx.fill();
  }

  particleRafId = requestAnimationFrame(animateParticles);
}

document.addEventListener("visibilitychange", () => {
  isPaused = document.hidden;
  if (!isPaused && particleRafId === null) {
    animateParticles();
  }
});

animateParticles();

// Handle Window Resize with Auto-Fit Re-centering
let resizeTimer = null;
window.addEventListener("resize", () => {
  const prevW = pWidth || 1;
  const prevH = pHeight || 1;
  sizeParticleCanvas();

  particles.forEach((p) => {
    p.x = (p.x / prevW) * pWidth;
    p.y = (p.y / prevH) * pHeight;
  });

  width = container.clientWidth || window.innerWidth;
  height = container.clientHeight || window.innerHeight;
  svg.attr("width", width).attr("height", height);

  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    fitTreeToView(300);
  }, 120);
});
