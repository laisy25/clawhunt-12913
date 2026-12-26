import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DObject, CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import { RATE_PERIODS, ratePeriodFor, valueFor } from "./data.js";

export const STORE_COLORS = {
  N1: "#35c9b4",
  N2: "#79c6ff",
  S1: "#c067e6",
  S2: "#b8c9bf",
};

const ALERT_COLOR = "#ff7863";
const BAR_MAX_HEIGHT = 7.15;
const BAR_BASE = 0.04;
const X_STEP = 0.84;
const Z_STEP = 1.5;
const BAR_WIDTH = 0.58;
const BAR_DEPTH = 0.78;

const cameraTarget = new THREE.Vector3(0, 2.15, 0);
const cameraStart = new THREE.Vector3(13.6, 17.2, 25.2);

function makeLabel(content, className) {
  const wrapper = document.createElement("div");
  wrapper.className = "scene-label-wrap";
  const inner = document.createElement("div");
  if (className) inner.className = className;
  if (typeof content === "string") inner.textContent = content;
  else inner.append(content);
  wrapper.append(inner);
  const object = new CSS2DObject(wrapper);
  return { object, inner, wrapper };
}

/**
 * Build the Three.js scene. The caller owns the data and passes a complete
 * view model into update(); this module only owns rendering and hit testing.
 */
export function createScene(container, callbacks = {}) {
  const onHover = callbacks.onHover ?? (() => {});
  const onSelect = callbacks.onSelect ?? (() => {});
  const errorNode = document.querySelector("#scene-error");

  if (!window.WebGLRenderingContext && !window.WebGL2RenderingContext) {
    throw new Error("WebGL is unavailable in this browser.");
  }

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x06121c, 0.011);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 120);
  camera.position.copy(cameraStart);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch (error) {
    if (errorNode) errorNode.hidden = false;
    throw error;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  container.prepend(renderer.domElement);

  const labelRenderer = new CSS2DRenderer();
  labelRenderer.domElement.style.position = "absolute";
  labelRenderer.domElement.style.inset = "0";
  labelRenderer.domElement.style.pointerEvents = "none";
  labelRenderer.domElement.setAttribute("aria-hidden", "true");
  container.append(labelRenderer.domElement);

  const hemi = new THREE.HemisphereLight(0xb7e9ff, 0x07131b, 0.85);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xc6f2ff, 2.35);
  keyLight.position.set(11, 18, 12);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -14;
  keyLight.shadow.camera.right = 14;
  keyLight.shadow.camera.top = 14;
  keyLight.shadow.camera.bottom = -10;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 45;
  keyLight.shadow.bias = -0.0004;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x5fa8ff, 0.85);
  rimLight.position.set(-13, 8, -9);
  scene.add(rimLight);

  const deckMaterial = new THREE.MeshStandardMaterial({
    color: 0x081c29,
    roughness: 0.82,
    metalness: 0.18,
  });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(22.3, 0.28, 7.1), deckMaterial);
  deck.position.y = -0.18;
  deck.receiveShadow = true;
  scene.add(deck);

  const lowerDeck = new THREE.Mesh(
    new THREE.BoxGeometry(23.2, 0.12, 8.0),
    new THREE.MeshStandardMaterial({ color: 0x050f18, roughness: 0.95, metalness: 0.1 }),
  );
  lowerDeck.position.y = -0.35;
  scene.add(lowerDeck);

  const grid = new THREE.GridHelper(21.1, 24, 0x2a5b6a, 0x173747);
  grid.position.y = 0.006;
  grid.scale.z = 6.8 / 21.1;
  grid.material.transparent = true;
  grid.material.opacity = 0.36;
  grid.material.depthWrite = false;
  scene.add(grid);

  const borderPoints = [
    new THREE.Vector3(-11.15, 0.01, -3.55),
    new THREE.Vector3(11.15, 0.01, -3.55),
    new THREE.Vector3(11.15, 0.01, 3.55),
    new THREE.Vector3(-11.15, 0.01, 3.55),
  ];
  const border = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(borderPoints),
    new THREE.LineBasicMaterial({ color: 0x3c7482, transparent: true, opacity: 0.42 }),
  );
  scene.add(border);

  const storeLabelNodes = new Map();
  const labelLayerNodes = [];

  function addStoreLines(stores) {
    stores.forEach((store, index) => {
      const z = (index - (stores.length - 1) / 2) * Z_STEP;
      const color = STORE_COLORS[store.id] ?? "#76e2d6";

      const tint = new THREE.Mesh(
        new THREE.PlaneGeometry(21.2, 1.12),
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.045,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      tint.rotation.x = -Math.PI / 2;
      tint.position.set(0, 0.008, z);
      scene.add(tint);

      const labelContent = document.createElement("b");
      labelContent.textContent = store.id;
      const label = makeLabel(labelContent, "store-label");
      label.inner.style.setProperty("--store-color", color);
      label.object.position.set(-11.35, 0.62, z);
      scene.add(label.object);
      storeLabelNodes.set(store.id, label.inner);
      labelLayerNodes.push(label.object);
    });
  }

  function addHourLabels(hours) {
    const ticks = hours.filter((hour) => hour % 3 === 0);
    for (const hour of ticks) {
      const label = makeLabel(
        String(hour).padStart(2, "0"),
        "hour-label",
      );
      label.object.position.set((hour - 11.5) * X_STEP, 0.2, 3.75);
      scene.add(label.object);
      labelLayerNodes.push(label.object);
    }
  }

  const periodRailGeometry = new THREE.BoxGeometry(X_STEP * 0.86, 0.045, 0.15);
  const periodRail = [];

  function buildPeriodRail() {
    for (let hour = 0; hour < 24; hour += 1) {
      const material = new THREE.MeshBasicMaterial({
        color: RATE_PERIODS.off.color,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      });
      const segment = new THREE.Mesh(periodRailGeometry, material);
      segment.position.set((hour - 11.5) * X_STEP, 0.045, 2.98);
      segment.renderOrder = 4;
      scene.add(segment);
      periodRail.push(segment);
    }
  }

  const thresholdMaterial = new THREE.MeshBasicMaterial({
    color: 0xffb562,
    transparent: true,
    opacity: 0.028,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const thresholdGeometry = new THREE.PlaneGeometry(21.4, 6.9);
  const thresholdPlane = new THREE.Mesh(thresholdGeometry, thresholdMaterial);
  thresholdPlane.rotation.x = -Math.PI / 2;
  thresholdPlane.renderOrder = 2;
  scene.add(thresholdPlane);

  const thresholdBorder = new THREE.LineSegments(
    new THREE.EdgesGeometry(thresholdGeometry),
    new THREE.LineBasicMaterial({
      color: 0xffb562,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
  );
  thresholdBorder.rotation.x = -Math.PI / 2;
  thresholdBorder.renderOrder = 3;
  scene.add(thresholdBorder);

  const thresholdLabel = makeLabel("", "threshold-label");
  thresholdLabel.object.position.set(10.85, 1, 3.6);
  scene.add(thresholdLabel.object);
  labelLayerNodes.push(thresholdLabel.object);

  const barGeometry = new THREE.BoxGeometry(BAR_WIDTH, 1, BAR_DEPTH);
  const bars = [];
  const barsByKey = new Map();
  let storeIndex = new Map();

  function buildBars(stores) {
    storeIndex = new Map(stores.map((store, index) => [store.id, index]));
    for (const store of stores) {
      const color = STORE_COLORS[store.id] ?? "#76e2d6";
      for (let hour = 0; hour < 24; hour += 1) {
        const material = new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.06,
          roughness: 0.38,
          metalness: 0.16,
          transparent: true,
          opacity: 1,
        });
        const bar = new THREE.Mesh(barGeometry, material);
        bar.position.x = (hour - 11.5) * X_STEP;
        bar.position.z = (storeIndex.get(store.id) - (stores.length - 1) / 2) * Z_STEP;
        bar.castShadow = true;
        bar.receiveShadow = true;
        bar.userData = {
          storeId: store.id,
          hour,
          storeColor: color,
          baseEmissive: 0.06,
          isAlert: false,
          isDimmed: false,
        };
        scene.add(bar);
        bars.push(bar);
        barsByKey.set(`${store.id}|${hour}`, bar);
      }
    }
  }

  function heightFor(value, metric) {
    const normalized = Math.max(0, Math.min(1.08, value / metric.domainMax));
    return BAR_BASE + normalized * BAR_MAX_HEIGHT;
  }

  function applyBarLook(bar, isHovered = false) {
    const { storeColor, isAlert, isDimmed } = bar.userData;
    bar.material.color.set(isAlert ? ALERT_COLOR : storeColor);
    bar.material.emissive.set(isAlert ? ALERT_COLOR : storeColor);
    bar.userData.baseEmissive = isAlert ? 0.28 : 0.06;
    bar.material.emissiveIntensity = bar.userData.baseEmissive + (isHovered ? 0.58 : 0);
    bar.material.opacity = isDimmed ? 0.15 : 1;
    bar.material.depthWrite = !isDimmed;
    bar.material.needsUpdate = false;
  }

  function update(model) {
    if (!model) return;
    setHover(null);
    const { rows, metric, threshold, focus } = model;
    const rowsByKey = new Map(rows.map((row) => [`${row.store_id}|${row.hour}`, row]));

    for (const bar of bars) {
      const row = rowsByKey.get(`${bar.userData.storeId}|${bar.userData.hour}`);
      if (!row) {
        bar.visible = false;
        continue;
      }
      bar.visible = true;
      const value = valueFor(row, metric);
      const height = heightFor(value, metric);
      bar.scale.y = height;
      bar.position.y = height / 2;
      bar.userData.row = row;
      bar.userData.value = value;
      bar.userData.isAlert = value > threshold;
      bar.userData.isDimmed = Boolean(focus && focus !== bar.userData.storeId);
      applyBarLook(bar, false);
    }

    for (const [storeId, label] of storeLabelNodes) {
      label.classList.toggle("is-dim", Boolean(focus && focus !== storeId));
    }

    if (rows[0]) {
      const dayIndex = rows[0].day_index;
      for (let hour = 0; hour < periodRail.length; hour += 1) {
        periodRail[hour].material.color.set(RATE_PERIODS[ratePeriodFor(dayIndex, hour)].color);
      }
    }

    const planeY = heightFor(threshold, metric) + 0.006;
    thresholdPlane.position.y = planeY;
    thresholdBorder.position.y = planeY + 0.003;
    thresholdLabel.object.position.y = planeY;
    thresholdLabel.inner.textContent = `阈值 ${threshold} ${metric.threshold.unit}`;
  }

  // Labels require scene labels to know store positions; builders are called
  // by initSceneWithData below once stores/hours are known.
  function buildStaticParts({ stores, hours }) {
    addStoreLines(stores);
    addHourLabels(hours);
    buildPeriodRail();
    buildBars(stores);
  }

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.enablePan = false;
  controls.rotateSpeed = 0.65;
  controls.zoomSpeed = 0.8;
  controls.minDistance = 14.5;
  controls.maxDistance = 38;
  controls.minPolarAngle = 0.58;
  controls.maxPolarAngle = 1.47;
  controls.minAzimuthAngle = -0.35;
  controls.maxAzimuthAngle = 1.22;
  controls.target.copy(cameraTarget);
  controls.update();
  controls.saveState();

  controls.addEventListener("start", () => {
    setHover(null);
    onHover(null);
  });

  let hoveredBar = null;
  setHover(null);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function setHover(bar) {
    if (hoveredBar === bar) return;
    if (hoveredBar) {
      applyBarLook(hoveredBar, false);
      hoveredBar = null;
    }
    if (bar) {
      hoveredBar = bar;
      applyBarLook(bar, true);
    }
    renderer.domElement.style.cursor = bar ? "pointer" : "grab";
  }

  function findBarAt(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(bars, false);
    return hits.length ? hits[0].object : null;
  }

  function handlePointerMove(event) {
    if (event.buttons !== 0) return;
    const bar = findBarAt(event);
    setHover(bar);
    if (bar) {
      onHover({ row: bar.userData.row, value: bar.userData.value, event });
    } else {
      onHover(null);
    }
  }

  function handlePointerLeave() {
    setHover(null);
    onHover(null);
  }

  let pointerDown = null;
  function handlePointerDown(event) {
    pointerDown = { x: event.clientX, y: event.clientY };
  }

  function handlePointerUp(event) {
    if (!pointerDown || event.button !== 0) return;
    const moved =
      Math.abs(event.clientX - pointerDown.x) > 5 ||
      Math.abs(event.clientY - pointerDown.y) > 5;
    if (moved) {
      pointerDown = null;
      return;
    }
    pointerDown = null;
    const bar = findBarAt(event);
    if (bar) onSelect(bar.userData.storeId);
  }

  renderer.domElement.addEventListener("pointermove", handlePointerMove);
  renderer.domElement.addEventListener("pointerleave", handlePointerLeave);
  renderer.domElement.addEventListener("pointerdown", handlePointerDown);
  renderer.domElement.addEventListener("pointerup", handlePointerUp);

  function resize() {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    labelRenderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  function resetCamera() {
    controls.reset();
    camera.position.copy(cameraStart);
    controls.target.copy(cameraTarget);
    controls.update();
    setHover(null);
    onHover(null);
  }

  function render() {
    controls.update();
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
  }
  renderer.setAnimationLoop(render);

  function dispose() {
    renderer.setAnimationLoop(null);
    resizeObserver.disconnect();
    renderer.domElement.removeEventListener("pointermove", handlePointerMove);
    renderer.domElement.removeEventListener("pointerleave", handlePointerLeave);
    renderer.domElement.removeEventListener("pointerdown", handlePointerDown);
    renderer.domElement.removeEventListener("pointerup", handlePointerUp);
    controls.dispose();
    renderer.dispose();
  }

  return {
    buildStaticParts,
    update,
    resetCamera,
    dispose,
    getStoreOrder: () => storeIndex,
  };
}
