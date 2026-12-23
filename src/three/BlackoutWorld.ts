import * as THREE from 'three';
import { ROUTE_MILESTONES, type RouteMilestone } from '../data/storyBeats';
import { addInkOutline, createToonMaterial, getSoftGlowTexture } from './toonMaterials';

export interface DiegeticSignEntry {
  milestone: RouteMilestone;
  mesh: THREE.Mesh;
  material: THREE.MeshStandardMaterial;
  glowSprite: THREE.Sprite;
  worldX: number;
}

function createSignCanvasTexture(milestone: RouteMilestone): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  // Dark anodized steel / architectural sign backing
  ctx.fillStyle = milestone.signKind === 'hilltop' ? '#241b16' : '#121620';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle architectural framing & corner rivets
  ctx.strokeStyle = milestone.signKind === 'bridge' ? '#e8954f' : '#d6a461';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

  ctx.strokeStyle = 'rgba(255, 224, 176, 0.25)';
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);

  // Zone / Departure header strip
  ctx.fillStyle = '#f5be6b';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(milestone.zoneLabel, 48, 78);

  // Divider hairline
  ctx.fillStyle = 'rgba(245, 190, 107, 0.35)';
  ctx.fillRect(48, 96, canvas.width - 96, 2);

  // Bold main project / milestone title
  ctx.fillStyle = '#fff7e8';
  ctx.font = '700 46px Georgia, serif';
  ctx.fillText(milestone.title, 48, 166);

  // Technical subtitle
  ctx.fillStyle = '#d4d8e4';
  ctx.font = '500 22px system-ui, -apple-system, sans-serif';
  ctx.fillText(milestone.subtitle, 48, 214);

  // Interactive hint footer
  ctx.fillStyle = 'rgba(245, 190, 107, 0.85)';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  const actionLabel =
    milestone.projectIds.length > 0
      ? 'CLICK SIGN TO INSPECT ENGINEERING NOTES ↗'
      : 'SCROLL DOWN TO UNLOCK FULL ARCHIVE & ATS RESUME ↓';
  ctx.fillText(actionLabel, 48, 272);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export class BlackoutWorld {
  public readonly root = new THREE.Group();
  public readonly signs: DiegeticSignEntry[] = [];
  public readonly clickableMeshes: THREE.Mesh[] = [];

  private readonly rainLines: THREE.LineSegments;
  private readonly rainPositions: Float32Array;
  private readonly rainCount = 360;
  private readonly rainMat: THREE.LineBasicMaterial;
  private readonly sunSprite: THREE.Sprite;

  constructor() {
    // Shared materials
    const matRoad = new THREE.MeshStandardMaterial({
      color: 0x161922,
      roughness: 0.32,
      metalness: 0.25,
    });
    const matPuddle = new THREE.MeshStandardMaterial({
      color: 0x1c2536,
      roughness: 0.06,
      metalness: 0.85,
    });
    const matConcrete = createToonMaterial(0x282d3a);
    const matDarkSteel = createToonMaterial(0x1b1f2b);
    const matBridgeSteel = createToonMaterial(0x3a252a);
    const matBuilding = createToonMaterial(0x141824);
    const matGrass = createToonMaterial(0x2e4532);

    // 1. Continuous Ground Plane (x = -15 to 175)
    const ground = new THREE.Mesh(new THREE.BoxGeometry(195, 0.5, 12), matRoad);
    ground.position.set(80, -0.25, -0.6);
    this.root.add(ground);

    // Subtle yellow/white dashed road markings across overpass & bridge
    const dashGeo = new THREE.PlaneGeometry(1.8, 0.1);
    const dashMat = new THREE.MeshBasicMaterial({ color: 0x6f685a });
    for (let x = -4; x < 128; x += 4.5) {
      const dash = new THREE.Mesh(dashGeo, dashMat);
      dash.rotation.x = -Math.PI / 2;
      dash.position.set(x, 0.015, 0.5);
      this.root.add(dash);
    }

    // 2. ZONE 1: Elevated Concrete Overpass (x = -6..32)
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(40, 0.95, 0.35), matConcrete);
    parapet.position.set(13, 0.48, -2.8);
    addInkOutline(parapet, 1.015);
    this.root.add(parapet);

    // Dead streetlamps along Overpass
    for (let x = 2; x <= 30; x += 9) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 6.2, 6), matDarkSteel);
      pole.position.set(x, 3.1, -2.9);
      this.root.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 1.5), matDarkSteel);
      arm.position.set(x, 6.1, -2.2);
      this.root.add(arm);
    }

    // Distant Dusk City Skyline Silhouettes (-Z parallax depth)
    for (let x = -12; x <= 125; x += 6.5) {
      const h = 7 + ((Math.abs(x * 19) % 13));
      const w = 3.8 + ((Math.abs(x * 7) % 3));
      const z = -11 - ((Math.abs(x * 5) % 8));
      const bldg = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3.5), matBuilding);
      bldg.position.set(x, h / 2 - 0.5, z);
      this.root.add(bldg);
    }

    // 3. ZONE 2: Wet Neon-Dead Alleyway (x = 32..64)
    for (let x = 34; x <= 62; x += 7) {
      const h = 9 + (x % 5);
      const wall = new THREE.Mesh(new THREE.BoxGeometry(6.4, h, 2.2), matConcrete);
      wall.position.set(x, h / 2, -4.4);
      this.root.add(wall);

      // Alley AC unit / pipe silhouette
      const ac = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.65, 0.5), matDarkSteel);
      ac.position.set(x + 1.4, 3.4 + (x % 2), -3.1);
      this.root.add(ac);
    }

    // Wet reflective alley puddles
    for (let x = 35; x <= 62; x += 5.5) {
      const puddle = new THREE.Mesh(new THREE.CircleGeometry(1.4 + (x % 2) * 0.5, 16), matPuddle);
      puddle.rotation.x = -Math.PI / 2;
      puddle.position.set(x, 0.018, 0.25);
      this.root.add(puddle);
    }

    // 4. ZONE 3: Flooded Train Platform (x = 64..96)
    const canopyRoof = new THREE.Mesh(new THREE.BoxGeometry(33, 0.26, 4.4), matDarkSteel);
    canopyRoof.position.set(80, 4.7, -2.0);
    this.root.add(canopyRoof);

    for (let x = 66; x <= 94; x += 7) {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 4.7, 8), matDarkSteel);
      pillar.position.set(x, 2.35, -3.1);
      this.root.add(pillar);
    }

    // Flooded mirror water sheet across platform floor
    const platformWater = new THREE.Mesh(new THREE.PlaneGeometry(34, 6.2), matPuddle);
    platformWater.rotation.x = -Math.PI / 2;
    platformWater.position.set(80, 0.022, -0.3);
    this.root.add(platformWater);

    // Tactile safety yellow strip along platform edge
    const safetyStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(33, 0.18),
      new THREE.MeshBasicMaterial({ color: 0x8f7438 })
    );
    safetyStrip.rotation.x = -Math.PI / 2;
    safetyStrip.position.set(80, 0.026, 1.35);
    this.root.add(safetyStrip);

    // 5. ZONE 4: Steel Suspension Bridge in Downpour (x = 96..132)
    const towerXs = [102, 124];
    for (const tx of towerXs) {
      const legBack = new THREE.Mesh(new THREE.BoxGeometry(0.65, 14, 0.65), matBridgeSteel);
      legBack.position.set(tx, 7, -3.2);
      addInkOutline(legBack, 1.03);
      this.root.add(legBack);

      const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 3.6), matBridgeSteel);
      crossBeam.position.set(tx, 10.5, -1.5);
      this.root.add(crossBeam);
    }

    // Sweeping bridge suspension cable & vertical hangers
    const cablePts: THREE.Vector3[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const cx = 96 + t * 36;
      const sag = Math.sin(t * Math.PI) * 5.2;
      const cy = 11.8 - sag;
      cablePts.push(new THREE.Vector3(cx, cy, -3.2));

      if (i % 2 === 0) {
        const hangerH = cy;
        const hanger = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, hangerH, 4), matDarkSteel);
        hanger.position.set(cx, hangerH / 2, -3.2);
        this.root.add(hanger);
      }
    }
    const cableGeo = new THREE.BufferGeometry().setFromPoints(cablePts);
    const cableLine = new THREE.Line(cableGeo, new THREE.LineBasicMaterial({ color: 0x5d4348 }));
    this.root.add(cableLine);

    // Bridge guardrail
    const bridgeRail = new THREE.Mesh(new THREE.BoxGeometry(36, 0.12, 0.12), matBridgeSteel);
    bridgeRail.position.set(114, 1.05, -2.5);
    this.root.add(bridgeRail);

    // 6. ZONE 5: Grassy Sunrise Hilltop (x = 132..166)
    const grassDeck = new THREE.Mesh(new THREE.BoxGeometry(36, 0.58, 12), matGrass);
    grassDeck.position.set(150, -0.22, -0.6);
    this.root.add(grassDeck);

    // Hilltop lookout fence
    for (let x = 134; x <= 160; x += 4) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.15, 0.12), matDarkSteel);
      post.position.set(x, 0.58, -2.8);
      this.root.add(post);
    }
    const topRail = new THREE.Mesh(new THREE.BoxGeometry(28, 0.08, 0.1), matDarkSteel);
    topRail.position.set(147, 1.1, -2.8);
    this.root.add(topRail);

    // Warm Sunrise Halo Sprite on the far morning horizon
    const sunMat = new THREE.SpriteMaterial({
      map: getSoftGlowTexture(),
      color: 0xffd596,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.sunSprite = new THREE.Sprite(sunMat);
    this.sunSprite.position.set(162, 7.5, -16);
    this.sunSprite.scale.set(28, 28, 1);
    this.root.add(this.sunSprite);

    // 7. PHYSICAL 3D DIEGETIC RESUME SIGNS (Dormant until Hip Lamp Passes!)
    for (const milestone of ROUTE_MILESTONES) {
      const tex = createSignCanvasTexture(milestone);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffd28c),
        emissiveIntensity: 0.06, // Dark in the blackout until hip lamp approaches
        roughness: 0.45,
        metalness: 0.18,
      });

      const signW = 5.4;
      const signH = 2.25;
      const signMesh = new THREE.Mesh(new THREE.BoxGeometry(signW, signH, 0.16), mat);
      const signY = milestone.signKind === 'platform' ? 3.25 : 2.85;
      signMesh.position.set(milestone.worldX, signY, -2.35);
      signMesh.userData.milestoneId = milestone.id;
      addInkOutline(signMesh, 1.015);
      this.root.add(signMesh);

      // Support posts holding the sign physically in the 3D architecture
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, signY, 6), matDarkSteel);
      postL.position.set(milestone.worldX - 2.1, signY / 2, -2.42);
      const postR = postL.clone();
      postR.position.x = milestone.worldX + 2.1;
      this.root.add(postL, postR);

      // Subtle warm glow halo behind the sign that blooms when awakened
      const glowMat = new THREE.SpriteMaterial({
        map: getSoftGlowTexture(),
        color: 0xffb866,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const glowSprite = new THREE.Sprite(glowMat);
      glowSprite.position.set(milestone.worldX, signY, -2.5);
      glowSprite.scale.set(7.5, 4.2, 1);
      this.root.add(glowSprite);

      this.signs.push({
        milestone,
        mesh: signMesh,
        material: mat,
        glowSprite,
        worldX: milestone.worldX,
      });
      this.clickableMeshes.push(signMesh);
    }

    // 8. 3D Slanted Anime Rain Volume (follows the runner cleanly)
    this.rainPositions = new Float32Array(this.rainCount * 6);
    for (let i = 0; i < this.rainCount; i++) {
      const rx = (Math.random() - 0.5) * 28;
      const ry = Math.random() * 14;
      const rz = (Math.random() - 0.5) * 14;
      const idx = i * 6;
      this.rainPositions[idx] = rx;
      this.rainPositions[idx + 1] = ry;
      this.rainPositions[idx + 2] = rz;
      this.rainPositions[idx + 3] = rx - 0.16;
      this.rainPositions[idx + 4] = ry - 0.72;
      this.rainPositions[idx + 5] = rz;
    }

    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(this.rainPositions, 3));
    this.rainMat = new THREE.LineBasicMaterial({
      color: 0xb9d6f4,
      transparent: true,
      opacity: 0,
    });
    this.rainLines = new THREE.LineSegments(rainGeo, this.rainMat);
    this.root.add(this.rainLines);
  }

  public update(dt: number, runnerX: number, lampStrength: number, rainIntensity: number, dawnFactor: number): void {
    const safeDt = Math.min(dt, 0.05);

    // 1. Awaken physical 3D signs smoothly as the Wanderer's hip lamp passes near them
    for (const entry of this.signs) {
      const dist = Math.abs(runnerX - entry.worldX);
      const proximity = Math.max(0, 1 - dist / 15.5);
      const ease = proximity * proximity * (3 - 2 * proximity);

      const targetEmissive = 0.06 + ease * (1.05 * Math.max(0.35, lampStrength)) + dawnFactor * 0.25;
      entry.material.emissiveIntensity += (targetEmissive - entry.material.emissiveIntensity) * 0.14;

      const spriteMat = entry.glowSprite.material as THREE.SpriteMaterial;
      spriteMat.opacity = ease * 0.38 * Math.max(0.3, lampStrength);
    }

    // 2. Animate slanted anime rain around the Wanderer
    this.rainLines.position.x = runnerX;
    this.rainMat.opacity = rainIntensity * 0.46;

    if (rainIntensity > 0.02) {
      const fallSpeed = 16 + rainIntensity * 12;
      const windSlant = 2.4 + rainIntensity * 5.2;
      for (let i = 0; i < this.rainCount; i++) {
        const idx = i * 6;
        let x = this.rainPositions[idx] - windSlant * safeDt;
        let y = this.rainPositions[idx + 1] - fallSpeed * safeDt;
        if (y < 0) {
          y = 12 + Math.random() * 3;
          x = (Math.random() - 0.5) * 28;
        }
        const streakLen = 0.55 + rainIntensity * 0.55;
        this.rainPositions[idx] = x;
        this.rainPositions[idx + 1] = y;
        this.rainPositions[idx + 3] = x - windSlant * 0.045;
        this.rainPositions[idx + 4] = y - streakLen;
      }
      this.rainLines.geometry.attributes.position.needsUpdate = true;
    }

    // 3. Sunrise glow intensity
    (this.sunSprite.material as THREE.SpriteMaterial).opacity = 0.15 + dawnFactor * 0.85;
  }
}
