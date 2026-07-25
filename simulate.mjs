import * as THREE from '../vendor/three.js';

export class RendererHost {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.quality = 'high';
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x8cc7ff);
    this.scene.fog = new THREE.Fog(0x8cc7ff, 48, 330);
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.1, 520);
    this.clock = new THREE.Clock();
    this.setupLights();
    this.resize = this.resize.bind(this);
    window.addEventListener('resize', this.resize);
    this.resize();
  }
  setupLights() {
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x40522e, 2.25));
    this.sun = new THREE.DirectionalLight(0xfff8e8, 3.1);
    this.sun.position.set(55, 80, 35);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sun.shadow.camera, { near: 1, far: 250, left: -110, right: 110, top: 110, bottom: -110 });
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);
    const fill = new THREE.DirectionalLight(0x84b8ff, 0.7);
    fill.position.set(-30, 25, -40);
    this.scene.add(fill);
  }
  setQuality(quality) {
    this.quality = quality;
    const ratioLimit = quality === 'low' ? 1 : quality === 'medium' ? 1.35 : 1.75;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratioLimit));
    this.renderer.shadowMap.enabled = quality !== 'low';
    const shadowSize = quality === 'high' ? 2048 : 1024;
    this.sun.shadow.mapSize.set(shadowSize, shadowSize);
    this.sun.shadow.map?.dispose?.();
    this.sun.shadow.map = null;
    this.resize();
  }
  resize() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }
  updateLighting(target) {
    if (!target) return;
    this.sun.position.set(target.x + 55, target.y + 80, target.z + 35);
    this.sun.target.position.set(target.x, target.y, target.z);
    this.sun.target.updateMatrixWorld();
  }
  render() { this.renderer.render(this.scene, this.camera); }
  projectToScreen(position) {
    const vector = position.clone().project(this.camera);
    return { x: (vector.x * 0.5 + 0.5) * window.innerWidth, y: (-vector.y * 0.5 + 0.5) * window.innerHeight, visible: vector.z < 1 };
  }
}
