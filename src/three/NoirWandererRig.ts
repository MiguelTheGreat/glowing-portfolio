import * as THREE from 'three';
import { addInkOutline, createToonMaterial, getSoftGlowTexture } from './toonMaterials';

export interface WandererUpdateParams {
  dt: number;
  time: number;
  /** World X position along the architectural route */
  worldX: number;
  /** Normalized gait speed: 0 = idle, 0.3 = walk, 0.65 = jog, 1.0 = sprint */
  gaitSpeed: number;
  /** 0..1 climax intensity where the hip lamp flickers and Wanderer cups hand over it */
  climaxCupFactor: number;
  /** 0..1 intensity of the hip lamp flame (dips during bridge gust, roars back bright) */
  lampStrength: number;
  /** Callback fired on each boot ground contact for synced foley */
  onFootstep?: () => void;
}

/**
 * High-craft 2.5D cel-shaded anime Noir Wanderer with multi-bone human locomotion,
 * flowing coat panels, windswept hair, and a brass-and-glass belt lantern hanging
 * from the right hip belt loop of their pants with real pendulum physics.
 */
export class NoirWandererRig {
  public readonly root = new THREE.Group();
  public readonly lampLight: THREE.PointLight;
  public readonly lampWorldPos = new THREE.Vector3();

  private readonly hips = new THREE.Group();
  private readonly torso = new THREE.Group();
  private readonly headGroup = new THREE.Group();
  private readonly scarfTail: THREE.Mesh;

  private readonly leftUpperArm = new THREE.Group();
  private readonly leftForearm = new THREE.Group();
  private readonly rightUpperArm = new THREE.Group();
  private readonly rightForearm = new THREE.Group();

  private readonly leftThigh = new THREE.Group();
  private readonly leftShin = new THREE.Group();
  private readonly rightThigh = new THREE.Group();
  private readonly rightShin = new THREE.Group();

  private readonly coatPanels: THREE.Group[] = [];
  private readonly hairLocks: THREE.Group[] = [];

  private readonly lanternPivot = new THREE.Group();
  private readonly lanternGlassMat: THREE.MeshBasicMaterial;
  private readonly lanternGlowSprite: THREE.Sprite;

  private stridePhase = 0;
  private lastStepHalf = 0;
  private lanternAngleZ = 0;
  private lanternVelZ = 0;
  private prevWorldX = 0;

  constructor() {
    // Stylized Noir Wanderer palette
    const matCoat = createToonMaterial(0x1f222c);
    const matCoatInner = createToonMaterial(0x2d2a38);
    const matPants = createToonMaterial(0x161820);
    const matBoots = createToonMaterial(0x101116);
    const matSkin = createToonMaterial(0xf3d7c3);
    const matHair = createToonMaterial(0x161620);
    const matScarf = createToonMaterial(0x8e3b2e);
    const matBrass = createToonMaterial(0xc89549, 0x3a2208, 0.2);

    this.hips.position.set(0, 1.02, 0);
    this.root.add(this.hips);

    // Pelvis / belted trouser waist
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.22, 10), matPants);
    addInkOutline(pelvis, 1.07);
    this.hips.add(pelvis);

    // Belt around pants waist
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.055, 12), matBoots);
    belt.position.y = 0.06;
    this.hips.add(belt);

    // Brass belt buckle on right hip
    const carabiner = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.009, 6, 12), matBrass);
    carabiner.position.set(0.04, 0.04, 0.185);
    carabiner.rotation.y = Math.PI / 2;
    this.hips.add(carabiner);

    // =====================================================
    // THE HIP LAMP (Swinging Brass & Glass Belt Lantern)
    // =====================================================
    this.lanternPivot.position.set(0.04, 0.02, 0.205);
    this.hips.add(this.lanternPivot);

    const lanternBody = new THREE.Group();
    lanternBody.position.set(0, -0.15, 0);
    this.lanternPivot.add(lanternBody);

    // Top brass hood
    const hood = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.06, 8), matBrass);
    hood.position.y = 0.085;
    addInkOutline(hood, 1.08);
    lanternBody.add(hood);

    // Glowing faceted warm glass chamber
    this.lanternGlassMat = new THREE.MeshBasicMaterial({ color: 0xffd27d });
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.046, 0.13, 8), this.lanternGlassMat);
    lanternBody.add(glass);

    // Brass protective cage bars around glass
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.145, 5), matBrass);
      bar.position.set(Math.cos(angle) * 0.056, 0, Math.sin(angle) * 0.056);
      lanternBody.add(bar);
    }

    // Bottom brass oil reservoir
    const baseCap = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.044, 0.042, 8), matBrass);
    baseCap.position.y = -0.082;
    addInkOutline(baseCap, 1.08);
    lanternBody.add(baseCap);

    // Volumetric glow sprite centered on the hip lamp
    const spriteMat = new THREE.SpriteMaterial({
      map: getSoftGlowTexture(),
      color: 0xffbe66,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.lanternGlowSprite = new THREE.Sprite(spriteMat);
    this.lanternGlowSprite.scale.set(0.95, 0.95, 1);
    lanternBody.add(this.lanternGlowSprite);

    // Live warm point light illuminating legs, coat, wet ground & passing 3D signs
    this.lampLight = new THREE.PointLight(0xffa94d, 4.8, 17, 1.45);
    this.lampLight.position.set(0.05, 0, 0.12);
    lanternBody.add(this.lampLight);

    // =====================================================
    // TORSO, NOIR COAT & CAPELET
    // =====================================================
    this.torso.position.set(0, 0.1, 0);
    this.hips.add(this.torso);

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.145, 0.48, 10), matCoat);
    chest.position.y = 0.25;
    addInkOutline(chest, 1.06);
    this.torso.add(chest);

    // High Noir standing collar
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, 0.12, 10, 1, true), matCoatInner);
    collar.position.y = 0.51;
    this.torso.add(collar);

    // Crimson-rust scarf wrap + flowing tail
    const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.036, 7, 14), matScarf);
    scarfRing.position.y = 0.5;
    scarfRing.rotation.x = Math.PI / 2;
    addInkOutline(scarfRing, 1.08);
    this.torso.add(scarfRing);

    const tailGeo = new THREE.BoxGeometry(0.46, 0.09, 0.035);
    tailGeo.translate(-0.23, 0, 0);
    this.scarfTail = new THREE.Mesh(tailGeo, matScarf);
    this.scarfTail.position.set(-0.08, 0.49, 0.06);
    addInkOutline(this.scarfTail, 1.09);
    this.torso.add(this.scarfTail);

    // Shoulder capelet mantle
    const capelet = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.27, 0.22, 10), matCoat);
    capelet.position.set(-0.02, 0.39, 0);
    addInkOutline(capelet, 1.055);
    this.torso.add(capelet);

    // Articulated long Noir coat tails hinged at the waist (billow backward as Wanderer sprints)
    const panelSpecs = [
      { z: 0, x: -0.13, w: 0.24, rotY: 0 },
      { z: -0.12, x: -0.06, w: 0.2, rotY: 0.35 },
      { z: 0.12, x: -0.06, w: 0.18, rotY: -0.35 },
    ];
    for (const spec of panelSpecs) {
      const pivot = new THREE.Group();
      pivot.position.set(spec.x, 0.04, spec.z);
      pivot.rotation.y = spec.rotY;
      const geo = new THREE.BoxGeometry(0.055, 0.68, spec.w);
      geo.translate(0, -0.34, 0);
      const panel = new THREE.Mesh(geo, matCoat);
      addInkOutline(panel, 1.07);
      pivot.add(panel);
      this.torso.add(pivot);
      this.coatPanels.push(pivot);
    }

    // =====================================================
    // ANIME HEAD & WINDSWEPT HAIR
    // =====================================================
    this.headGroup.position.set(0.02, 0.54, 0);
    this.torso.add(this.headGroup);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.1, 8), matSkin);
    neck.position.y = 0.04;
    this.headGroup.add(neck);

    // Stylized anime head silhouette
    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), matSkin);
    headMesh.scale.set(0.96, 1.06, 0.9);
    headMesh.position.set(0.01, 0.19, 0);
    addInkOutline(headMesh, 1.065);
    this.headGroup.add(headMesh);

    // Sculpted dark anime hair crown
    const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.168, 12, 10), matHair);
    hairCrown.scale.set(1.04, 1.0, 0.96);
    hairCrown.position.set(-0.02, 0.22, 0);
    addInkOutline(hairCrown, 1.06);
    this.headGroup.add(hairCrown);

    // Swept anime bangs & trailing hair spikes
    const lockSpecs = [
      { pos: [0.11, 0.22, 0.06], rot: [0.2, 0, -0.55], len: 0.14 },
      { pos: [0.12, 0.23, -0.05], rot: [-0.15, 0, -0.45], len: 0.13 },
      { pos: [-0.12, 0.22, 0.05], rot: [0.1, 0, 1.15], len: 0.22 },
      { pos: [-0.14, 0.19, 0], rot: [0, 0, 1.25], len: 0.25 },
      { pos: [-0.12, 0.21, -0.06], rot: [-0.15, 0, 1.1], len: 0.21 },
    ];
    for (const ls of lockSpecs) {
      const lockPivot = new THREE.Group();
      lockPivot.position.set(ls.pos[0], ls.pos[1], ls.pos[2]);
      lockPivot.rotation.set(ls.rot[0], ls.rot[1], ls.rot[2]);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.042, ls.len, 6), matHair);
      cone.position.y = ls.len * 0.45;
      addInkOutline(cone, 1.08);
      lockPivot.add(cone);
      this.headGroup.add(lockPivot);
      this.hairLocks.push(lockPivot);
    }

    // =====================================================
    // ARTICULATED ARMS (Right Arm Reaches to Cup Hip Lamp!)
    // =====================================================
    const buildArm = (upperPivot: THREE.Group, forePivot: THREE.Group, zOffset: number) => {
      upperPivot.position.set(0, 0.44, zOffset);
      this.torso.add(upperPivot);

      const upperGeo = new THREE.CylinderGeometry(0.056, 0.048, 0.3, 8);
      upperGeo.translate(0, -0.15, 0);
      const upper = new THREE.Mesh(upperGeo, matCoat);
      addInkOutline(upper, 1.08);
      upperPivot.add(upper);

      forePivot.position.set(0, -0.29, 0);
      upperPivot.add(forePivot);

      const foreGeo = new THREE.CylinderGeometry(0.046, 0.038, 0.28, 8);
      foreGeo.translate(0, -0.14, 0);
      const fore = new THREE.Mesh(foreGeo, matCoat);
      addInkOutline(fore, 1.08);
      forePivot.add(fore);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), matSkin);
      hand.position.set(0, -0.29, 0);
      addInkOutline(hand, 1.09);
      forePivot.add(hand);
    };

    buildArm(this.leftUpperArm, this.leftForearm, -0.22);
    buildArm(this.rightUpperArm, this.rightForearm, 0.22);

    // =====================================================
    // ARTICULATED LEGS & BOOTS
    // =====================================================
    const buildLeg = (thighPivot: THREE.Group, shinPivot: THREE.Group, zOffset: number) => {
      thighPivot.position.set(0, -0.06, zOffset);
      this.hips.add(thighPivot);

      const thighGeo = new THREE.CylinderGeometry(0.078, 0.062, 0.46, 9);
      thighGeo.translate(0, -0.23, 0);
      const thigh = new THREE.Mesh(thighGeo, matPants);
      addInkOutline(thigh, 1.07);
      thighPivot.add(thigh);

      shinPivot.position.set(0, -0.45, 0);
      thighPivot.add(shinPivot);

      const shinGeo = new THREE.CylinderGeometry(0.06, 0.048, 0.44, 9);
      shinGeo.translate(0, -0.22, 0);
      const shin = new THREE.Mesh(shinGeo, matBoots);
      addInkOutline(shin, 1.07);
      shinPivot.add(shin);

      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.1), matBoots);
      boot.position.set(0.05, -0.46, 0);
      addInkOutline(boot, 1.08);
      shinPivot.add(boot);
    };

    buildLeg(this.leftThigh, this.leftShin, -0.095);
    buildLeg(this.rightThigh, this.rightShin, 0.095);
  }

  public update({
    dt,
    time,
    worldX,
    gaitSpeed,
    climaxCupFactor,
    lampStrength,
    onFootstep,
  }: WandererUpdateParams): void {
    const safeDt = Math.min(dt, 0.05);
    const speed = Math.max(0, Math.min(1.1, gaitSpeed));

    this.root.position.x = worldX;

    // Advance stride phase proportionally to human cadence (idle breathes, walk=5.5, sprint=11.5)
    const cadence = speed > 0.03 ? 4.4 + speed * 7.2 : 0;
    this.stridePhase += cadence * safeDt;

    // Fire footstep callback on heel strikes
    if (speed > 0.06 && onFootstep) {
      const currentHalf = Math.floor(this.stridePhase / Math.PI);
      if (currentHalf !== this.lastStepHalf) {
        this.lastStepHalf = currentHalf;
        onFootstep();
      }
    }

    const s = Math.sin(this.stridePhase);
    const c = Math.cos(this.stridePhase);
    const runBlend = Math.min(1, speed * 1.25);

    // 1. Vertical stride bounce + idle breathing
    const idleBreath = Math.sin(time * 2.1) * 0.018 * (1 - runBlend);
    const strideBounce = Math.abs(s) * (0.04 + speed * 0.085);
    this.hips.position.y = 0.98 + strideBounce + idleBreath;

    // 2. Forward torso lean (crouches slightly more during bridge climax & full sprint)
    const sprintLean = -(0.04 + speed * 0.34 + climaxCupFactor * 0.16);
    this.torso.rotation.z = sprintLean;
    this.torso.rotation.y = s * 0.12 * runBlend;

    // 3. Head counter-pitch to keep eyes forward (glances slightly down toward hip lamp at climax)
    this.headGroup.rotation.z = -sprintLean * 0.72 - climaxCupFactor * 0.32;
    this.headGroup.rotation.y = -s * 0.06 * runBlend + climaxCupFactor * 0.35;

    // 4. Leg gait cycle (realistic human hip flexion + knee bend on swing recovery)
    const legAmp = 0.12 + speed * 0.88;
    const lHipAngle = s * legAmp;
    const rHipAngle = -s * legAmp;

    this.leftThigh.rotation.z = lHipAngle;
    this.rightThigh.rotation.z = rHipAngle;

    // Knee bends backward (negative Z when facing +X) during recovery swing
    const lKneeBend = -Math.max(0, -c) * (0.28 + speed * 1.12) - 0.08;
    const rKneeBend = -Math.max(0, c) * (0.28 + speed * 1.12) - 0.08;
    this.leftShin.rotation.z = lKneeBend;
    this.rightShin.rotation.z = rKneeBend;

    // 5. Arm counter-swing + Climax Right-Hand Hip-Lamp Cupping!
    const armAmp = 0.1 + speed * 0.85;
    this.leftUpperArm.rotation.z = -s * armAmp;
    this.leftForearm.rotation.z = 0.25 + speed * 0.85 + Math.max(0, -s) * 0.35;

    const normalRightUpperZ = s * armAmp;
    const normalRightForeZ = 0.25 + speed * 0.85 + Math.max(0, s) * 0.35;

    // Blend smoothly into cupping hand over the swinging brass hip lamp during bridge downpour
    const cupBlend = climaxCupFactor;
    this.rightUpperArm.rotation.z = normalRightUpperZ * (1 - cupBlend) + 0.18 * cupBlend;
    this.rightUpperArm.rotation.x = -0.14 * cupBlend;
    this.rightForearm.rotation.z = normalRightForeZ * (1 - cupBlend) + 0.72 * cupBlend;
    this.rightForearm.rotation.x = -0.22 * cupBlend;

    // 6. Flowing Noir Coat & Scarf trailing physics
    const windBillow = 0.14 + speed * 0.72 + climaxCupFactor * 0.42;
    this.coatPanels.forEach((panel, idx) => {
      const wave = Math.sin(time * (4.5 + speed * 6) + idx * 1.3) * (0.06 + speed * 0.09);
      panel.rotation.z = -(windBillow + wave);
    });

    this.scarfTail.rotation.z = 0.08 + windBillow * 0.55 + Math.sin(time * 7.5) * 0.12;
    this.scarfTail.rotation.y = Math.cos(time * 5.2) * 0.16;

    // Windswept anime hair flutter
    this.hairLocks.forEach((lock, idx) => {
      if (idx >= 2) {
        lock.rotation.z = 1.15 + speed * 0.25 + Math.sin(time * 8 + idx) * (0.05 + speed * 0.08);
      }
    });

    // 7. Swinging Brass Hip Lamp Pendulum Physics
    const deltaX = worldX - this.prevWorldX;
    this.prevWorldX = worldX;
    const accelImpulse = -deltaX * 2.4 + c * speed * 0.9;
    const springK = 26;
    const damping = 5.4;
    const angularAcc = -springK * this.lanternAngleZ - damping * this.lanternVelZ + accelImpulse;
    this.lanternVelZ += angularAcc * safeDt;
    this.lanternAngleZ = Math.max(-0.68, Math.min(0.68, this.lanternAngleZ + this.lanternVelZ * safeDt));

    this.lanternPivot.rotation.z = this.lanternAngleZ;
    this.lanternPivot.rotation.x = 0.08 + Math.sin(this.stridePhase) * 0.09 * runBlend;

    // 8. Hip Lamp Flicker & Glow Dynamics
    const organicFlicker = 0.93 + 0.07 * Math.sin(time * 17.3) * Math.cos(time * 9.7);
    const stormFlicker =
      climaxCupFactor > 0.1 && lampStrength < 0.7
        ? 0.45 + 0.55 * Math.abs(Math.sin(time * 28))
        : 1;
    const finalLamp = Math.max(0.18, lampStrength * organicFlicker * stormFlicker);

    this.lampLight.intensity = 5.2 * finalLamp;
    const glowScale = 0.55 + finalLamp * 0.75;
    this.lanternGlowSprite.scale.set(glowScale, glowScale, 1);
    (this.lanternGlowSprite.material as THREE.SpriteMaterial).opacity = Math.min(1, 0.4 + finalLamp * 0.55);

    const glassColor = new THREE.Color().setHSL(0.095, 0.95, 0.36 + finalLamp * 0.36);
    this.lanternGlassMat.color.copy(glassColor);

    this.lanternPivot.getWorldPosition(this.lampWorldPos);
  }
}
