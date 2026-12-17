
import * as THREE from 'three';
import './style.css';

// ===================================
// 1. CREATE OUR 3D WORLD
// ===================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xadd8e6);

// ===================================
// 2. CREATE OUR CAMERA
// ===================================

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);

camera.position.set(8, 7, 10);
camera.lookAt(0, 0, 0);

// ===================================
// 3. CREATE OUR RENDERER
// ===================================

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.querySelector('#app').appendChild(renderer.domElement);

// ===================================
// 4. CREATE OUR GRASS GROUND
// ===================================

const groundGeometry = new THREE.PlaneGeometry(200, 200);

const groundMaterial = new THREE.MeshStandardMaterial({
  color: 0x228b22
});

const ground = new THREE.Mesh(groundGeometry, groundMaterial);

ground.rotation.x = -Math.PI / 2;
ground.position.y = 0;
ground.receiveShadow = true;

scene.add(ground);

// ===================================
// 5. OBSTACLE AND COLLECTIBLE VARIABLES
// ===================================

const obstacles = [];

let coinsCollected = 0;
const totalCoins = 10;

const collectibles = [];

// HEALTH POTION SYSTEM
const totalHealthPotions = 5;
const healthPotions = [];

let healthPotionsInInventory = 0;

const potionHealAmount = 30;

// ===================================
// PLAYER LEVEL AND XP SYSTEM
// ===================================

let playerLevel = 1;
let playerXP = 0;

let xpToNextLevel = 100;
const xpPerCoin = 25;

// ===================================
// INVENTORY SYSTEM
// ===================================

let isInventoryOpen = false;

// ===================================
// 6. TREE CREATION SYSTEM
// ===================================

function createTree(x, z) {
  const tree = new THREE.Group();

  const trunkGeometry = new THREE.CylinderGeometry(
    0.25, 0.35, 2, 8
  );

  const trunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x79502b
  });

  const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);

  trunk.position.y = 1;
  trunk.castShadow = true;
  trunk.receiveShadow = true;

  tree.add(trunk);

  const leavesMaterial = new THREE.MeshStandardMaterial({
    color: 0x32a852
  });

  for (let i = 0; i < 3; i++) {
    const leavesGeometry = new THREE.ConeGeometry(
      1.5 - i * 0.3,
      2,
      8
    );

    const leaves = new THREE.Mesh(
      leavesGeometry,
      leavesMaterial
    );

    leaves.position.y = 2.5 + i * 0.9;
    leaves.castShadow = true;

    tree.add(leaves);
  }

  tree.position.set(x, 0, z);

  obstacles.push({
    x,
    z,
    radius: 0.55
  });

  scene.add(tree);
  return tree;
}

// Generate forest

for (let i = 0; i < 80; i++) {
  const x = Math.random() * 80 - 40;
  const z = Math.random() * 80 - 40;

  if (Math.abs(x) < 6 && Math.abs(z) < 6) {
    continue;
  }

  createTree(x, z);
}

// ===================================
// 7. ROCK CREATION SYSTEM
// ===================================

function createRock(x, z) {
  const rockGeometry = new THREE.DodecahedronGeometry(1, 0);

  const rockMaterial = new THREE.MeshStandardMaterial({
    color: 0x777777,
    flatShading: true
  });

  const rock = new THREE.Mesh(rockGeometry, rockMaterial);

  const scale = 0.5 + Math.random() * 1.2;

  rock.scale.set(scale, scale * 0.7, scale);

  rock.position.set(x, scale * 0.35, z);

  rock.rotation.set(
    Math.random(),
    Math.random(),
    Math.random()
  );

  rock.castShadow = true;
  rock.receiveShadow = true;

  obstacles.push({
    x,
    z,
    radius: scale * 0.8
  });

  scene.add(rock);
  return rock;
}

// Generate rocks

for (let i = 0; i < 50; i++) {
  const x = Math.random() * 80 - 40;
  const z = Math.random() * 80 - 40;

  if (Math.abs(x) < 6 && Math.abs(z) < 6) {
    continue;
  }

  createRock(x, z);
}

// ===================================
// 8. CREATE A 3D GRID
// ===================================

const grid = new THREE.GridHelper(100, 100);
grid.position.y = 0.02;

scene.add(grid);

// ===================================
// 9. PLAYER CHARACTER SYSTEM
// ===================================

const player = new THREE.Group();

const skinMaterial = new THREE.MeshStandardMaterial({
  color: 0xffcc99
});

const shirtMaterial = new THREE.MeshStandardMaterial({
  color: 0xff0000
});

const pantsMaterial = new THREE.MeshStandardMaterial({
  color: 0x333344
});

function createBodyPart(geometry, material, x, y, z) {
  const part = new THREE.Mesh(geometry, material);

  part.position.set(x, y, z);
  part.castShadow = true;
  part.receiveShadow = true;

  player.add(part);

  return part;
}

// Head

createBodyPart(
  new THREE.SphereGeometry(0.35, 16, 16),
  skinMaterial,
  0, 2.35, 0
);

// Body

createBodyPart(
  new THREE.BoxGeometry(0.8, 1, 0.4),
  shirtMaterial,
  0, 1.5, 0
);

// Arms

const leftArm = createBodyPart(
  new THREE.BoxGeometry(0.22, 0.8, 0.25),
  shirtMaterial,
  -0.55, 1.5, 0
);

const rightArm = createBodyPart(
  new THREE.BoxGeometry(0.22, 0.8, 0.25),
  shirtMaterial,
  0.55, 1.5, 0
);

// Legs

const leftLeg = createBodyPart(
  new THREE.BoxGeometry(0.3, 0.7, 0.3),
  pantsMaterial,
  -0.2, 0.65, 0
);

const rightLeg = createBodyPart(
  new THREE.BoxGeometry(0.3, 0.7, 0.3),
  pantsMaterial,
  0.2, 0.65, 0
);

player.position.set(0, 0, 0);
scene.add(player);

// ===================================
// 10. COLLISION DETECTION
// ===================================

const playerRadius = 0.45;

function isColliding(x, z) {
  for (const obstacle of obstacles) {
    const distance = Math.sqrt(
      (x - obstacle.x) ** 2 +
      (z - obstacle.z) ** 2
    );

    if (distance < playerRadius + obstacle.radius) {
      return true;
    }
  }

  return false;
}

// ===================================
// 11. COIN CREATION SYSTEM
// ===================================


function createCoin(x, z) {
  // Create a solid 3D coin
  const coinGeometry = new THREE.CylinderGeometry(
    0.45,
    0.45,
    0.12,
    32
  );

  const coinMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    emissive: 0xffaa00,
    emissiveIntensity: 0.8,
    metalness: 0.9,
    roughness: 0.2
  });

  const coin = new THREE.Mesh(
    coinGeometry,
    coinMaterial
  );

  // Stand the coin upright
  coin.rotation.x = Math.PI / 2;

  // Position the coin
  coin.position.set(x, 1.2, z);

  // Store its original height
  coin.userData.baseY = 1.2;

  // Give each coin a different floating phase
  coin.userData.floatOffset = Math.random() * Math.PI * 2;

  coin.castShadow = true;

  scene.add(coin);
  collectibles.push(coin);
}

function createHealthPotion(x, z) {
  const potion = new THREE.Group();

  // Potion bottle
  const bottleGeometry = new THREE.CylinderGeometry(
    0.25,
    0.3,
    0.65,
    16
  );

  const bottleMaterial = new THREE.MeshStandardMaterial({
    color: 0xff1744,
    emissive: 0xff0033,
    emissiveIntensity: 0.8,
    metalness: 0.3,
    roughness: 0.2
  });

  const bottle = new THREE.Mesh(
    bottleGeometry,
    bottleMaterial
  );

  bottle.position.y = 0.4;
  potion.add(bottle);

  // Bottle neck
  const neckGeometry = new THREE.CylinderGeometry(
    0.12,
    0.16,
    0.2,
    16
  );

  const neckMaterial = new THREE.MeshStandardMaterial({
    color: 0xff6688
  });

  const neck = new THREE.Mesh(
    neckGeometry,
    neckMaterial
  );

  neck.position.y = 0.82;
  potion.add(neck);

  // Bottle cap
  const capGeometry = new THREE.CylinderGeometry(
    0.14,
    0.14,
    0.12,
    16
  );

  const capMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    metalness: 0.7,
    roughness: 0.3
  });

  const cap = new THREE.Mesh(
    capGeometry,
    capMaterial
  );

  cap.position.y = 0.98;
  potion.add(cap);

  // Position and animation settings
  potion.position.set(x, 0, z);

  potion.userData.baseY = 0;
  potion.userData.floatOffset = Math.random() * Math.PI * 2;

  potion.traverse((part) => {
    if (part.isMesh) {
      part.castShadow = true;
    }
  });

  scene.add(potion);
  healthPotions.push(potion);
}

// ===================================
// COIN COLLECTION SYSTEM
// ===================================

function collectCoins() {
  for (let i = collectibles.length - 1; i >= 0; i--) {
    const coin = collectibles[i];

    const distance = player.position.distanceTo(
      new THREE.Vector3(
        coin.position.x,
        player.position.y,
        coin.position.z
      )
    );

    if (distance < 1.5) {
      // Remove coin from the world
      scene.remove(coin);

      // Dispose of its geometry and material
      coin.geometry.dispose();
      coin.material.dispose();

      // Remove coin from collectible array
      collectibles.splice(i, 1);

      // Increase collected coins
      coinsCollected++;

      // Award XP for collecting a coin
      addXP(xpPerCoin);
      updateInventory();

      // Update screen counter
      document.getElementById('coin-counter').textContent =
        `🪙 COINS: ${coinsCollected} / ${totalCoins}`;
    }
  }
}

function collectHealthPotions() {
  for (let i = healthPotions.length - 1; i >= 0; i--) {
    const potion = healthPotions[i];

    const distance = Math.hypot(
      player.position.x - potion.position.x,
      player.position.z - potion.position.z
    );

    if (distance < 1.5) {
      // Remove potion from the world
      scene.remove(potion);

      // Dispose of its geometry and materials
      potion.traverse((part) => {
        if (part.isMesh) {
          part.geometry.dispose();
          part.material.dispose();
        }
      });

      // Remove from the active potion list
      healthPotions.splice(i, 1);

      // Add potion to inventory
      healthPotionsInInventory++;

      // Refresh inventory display
      updateInventory();

      console.log(
        `Health Potions: ${healthPotionsInInventory}`
      );
    }
  }
}

// Generate 10 coins around the world

for (let i = 0; i < totalCoins; i++) {
  let x;
  let z;
  let attempts = 0;

  do {
    x = Math.random() * 70 - 35;
    z = Math.random() * 70 - 35;
    attempts++;
  } while (isColliding(x, z) && attempts < 100);

  if (!isColliding(x, z)) {
    createCoin(x, z);
  }
}

// GENERATE HEALTH POTIONS
for (let i = 0; i < totalHealthPotions; i++) {
  let x;
  let z;
  let attempts = 0;

  do {
    x = Math.random() * 70 - 35;
    z = Math.random() * 70 - 35;
    attempts++;
  } while (
    (isColliding(x, z) || Math.hypot(x, z) < 6) &&
    attempts < 100
  );

  if (
    !isColliding(x, z) &&
    Math.hypot(x, z) >= 6
  ) {
    createHealthPotion(x, z);
  }
}

// ===================================
// 12. PLAYER MOVEMENT VARIABLES
// ===================================

const movement = {
  forward: false,
  backward: false,
  left: false,
  right: false
};

const normalSpeed = 0.1;
const runningSpeed = 0.2;

let isRunning = false;

// ===================================
// 13. STAMINA SYSTEM
// ===================================

let stamina = 100;
const maxStamina = 100;

const staminaDrain = 0.5;
const staminaRecovery = 0.25;

// ===================================
// 14. HEALTH AND DEATH SYSTEM
// ===================================

let health = 100;
const maxHealth = 100;

let isDead = false;

const spawnPosition = new THREE.Vector3(0, 0, 0);

// ===================================
// 15. HEALTH BAR UPDATE FUNCTION
// ===================================

function updateHealthBar() {
  const healthFill = document.getElementById('health-fill');

  if (healthFill) {
    healthFill.style.width = `${health}%`;
  }
}

// ===================================
// XP UPDATE FUNCTION
// ===================================

function updateXPBar() {
  const xpFill = document.getElementById('xp-fill');
  const xpText = document.getElementById('xp-text');
  const levelLabel = document.getElementById('level-label');

  if (xpFill) {
    xpFill.style.width =
      `${(playerXP / xpToNextLevel) * 100}%`;
  }

  if (xpText) {
    xpText.textContent =
      `XP: ${playerXP} / ${xpToNextLevel}`;
  }

  if (levelLabel) {
    levelLabel.textContent = `LEVEL ${playerLevel}`;
  }
}

// ===================================
// UPDATE PLAYER INVENTORY
// ===================================


function updateInventory() {
  const levelElement = document.getElementById('inventory-level');
  const xpElement = document.getElementById('inventory-xp');
  const itemsElement = document.getElementById('inventory-items');

  if (levelElement) {
    levelElement.textContent = `Level: ${playerLevel}`;
  }

  if (xpElement) {
    xpElement.textContent =
      `XP: ${playerXP} / ${xpToNextLevel}`;
  }

  if (itemsElement) {
    let inventoryHTML = '';

    // Create 12 inventory slots
    for (let i = 0; i < 12; i++) {
      if (i === 0) {
        // GOLD COINS
        inventoryHTML += `
      <div class="inventory-slot" title="Gold Coins">
        🪙
        <span class="inventory-item-quantity">
          ${coinsCollected}
        </span>
      </div>
    `;
      } else if (i === 1) {
        // HEALTH POTIONS
        inventoryHTML += `
      <div class="inventory-slot" title="Health Potions">
        🧪
        <span class="inventory-item-quantity">
          ${healthPotionsInInventory}
        </span>
      </div>
    `;
      } else {
        // EMPTY SLOT
        inventoryHTML += `
      <div class="inventory-slot"></div>
    `;
      }
    }

    itemsElement.innerHTML = inventoryHTML;
  }
}

// ===================================
// LEVEL UP SYSTEM
// ===================================

function addXP(amount) {
  playerXP += amount;

  while (playerXP >= xpToNextLevel) {
    playerXP -= xpToNextLevel;

    playerLevel++;

    xpToNextLevel += 50;

    console.log(`LEVEL UP! You are now Level ${playerLevel}`);
  }

  updateXPBar();
}

// ===================================
// 16. JUMPING SYSTEM
// ===================================

let verticalVelocity = 0;

const jumpStrength = 0.25;
const gravity = 0.012;

let isOnGround = true;

// ===================================
// 17. WALKING ANIMATION
// ===================================

let walkTime = 0;
const walkAmount = 0.5;

// ===================================
// 18. CHARACTER ROTATION
// ===================================

const rotationSpeed = 0.12;

// ===================================
// 19. CAMERA FOLLOW
// ===================================

const cameraOffset = new THREE.Vector3(8, 7, 10);
const cameraFollowSpeed = 0.08;

// ===================================
// 20. PLAYER RESPAWN SYSTEM
// ===================================

function respawnPlayer() {
  player.position.copy(spawnPosition);
  player.rotation.set(0, 0, 0);

  health = maxHealth;
  stamina = maxStamina;

  updateHealthBar();

  const staminaFill = document.getElementById('stamina-fill');

  if (staminaFill) {
    staminaFill.style.width = `${stamina}%`;
  }

  verticalVelocity = 0;
  isOnGround = true;

  movement.forward = false;
  movement.backward = false;
  movement.left = false;
  movement.right = false;

  isRunning = false;

  leftArm.rotation.set(0, 0, 0);
  rightArm.rotation.set(0, 0, 0);
  leftLeg.rotation.set(0, 0, 0);
  rightLeg.rotation.set(0, 0, 0);

  walkTime = 0;

  camera.position.set(
    player.position.x + cameraOffset.x,
    player.position.y + cameraOffset.y,
    player.position.z + cameraOffset.z
  );

  isDead = false;
}

// ===================================
// 21. KEYBOARD CONTROLS
// ===================================

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();

  // Open and close inventory

  if (key === 'i' && !event.repeat) {
    isInventoryOpen = !isInventoryOpen;

    const inventory = document.getElementById('inventory-container');

    if (inventory) {
      inventory.style.display =
        isInventoryOpen ? 'block' : 'none';
    }

    updateInventory();
  }

  // USE HEALTH POTION
if (key === 'p' && !event.repeat && !isDead) {
  if (healthPotionsInInventory > 0 && health < maxHealth) {
    healthPotionsInInventory--;

    health = Math.min(
      health + potionHealAmount,
      maxHealth
    );

    updateHealthBar();
    updateInventory();

    console.log('Health potion used! Health:', health);
  }
}

  switch (key) {
    case 'w':
      movement.forward = true;
      break;

    case 's':
      movement.backward = true;
      break;

    case 'a':
      movement.left = true;
      break;

    case 'd':
      movement.right = true;
      break;
  }

  if (event.key === 'Shift' && !isDead) {
    isRunning = true;
  }

  if (event.code === 'Space' && isOnGround && !isDead) {
    event.preventDefault();

    verticalVelocity = jumpStrength;
    isOnGround = false;
  }

  // Test damage using H

  if (key === 'h' && !isDead) {
    health = Math.max(0, health - 10);

    updateHealthBar();

    if (health === 0) {
      isDead = true;
    }
  }

  // Respawn using R

  if (key === 'r' && isDead) {
    respawnPlayer();
  }
});

window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();

  switch (key) {
    case 'w':
      movement.forward = false;
      break;

    case 's':
      movement.backward = false;
      break;

    case 'a':
      movement.left = false;
      break;

    case 'd':
      movement.right = false;
      break;
  }

  if (event.key === 'Shift') {
    isRunning = false;
  }
});

// ===================================
// 22. LIGHTING
// ===================================

const ambientLight = new THREE.AmbientLight(
  0xffffff,
  0.7
);

scene.add(ambientLight);

const sunlight = new THREE.DirectionalLight(
  0xffffff,
  2
);

sunlight.position.set(10, 15, 10);
sunlight.castShadow = true;

sunlight.shadow.mapSize.width = 2048;
sunlight.shadow.mapSize.height = 2048;

scene.add(sunlight);

// ===================================
// 23. ANIMATION LOOP
// ===================================

function animate() {
  requestAnimationFrame(animate);

  if (isDead) {
    renderer.render(scene, camera);
    return;
  }

  // Determine movement direction

  let moveX = 0;
  let moveZ = 0;

  if (movement.forward) moveZ -= 1;
  if (movement.backward) moveZ += 1;
  if (movement.left) moveX -= 1;
  if (movement.right) moveX += 1;

  const isMoving = moveX !== 0 || moveZ !== 0;

  // Running

  const canRun = isRunning && stamina > 0 && isMoving;

  const currentSpeed = canRun
    ? runningSpeed
    : normalSpeed;

  // Player movement

  if (isMoving) {
    const direction = new THREE.Vector3(
      moveX,
      0,
      moveZ
    ).normalize();

    const nextX =
      player.position.x + direction.x * currentSpeed;

    const nextZ =
      player.position.z + direction.z * currentSpeed;

    if (!isColliding(nextX, player.position.z)) {
      player.position.x = nextX;
    }

    if (!isColliding(player.position.x, nextZ)) {
      player.position.z = nextZ;
    }

    // Character rotation

    const targetRotation = Math.atan2(
      direction.x,
      direction.z
    );

    let angleDifference =
      targetRotation - player.rotation.y;

    angleDifference = Math.atan2(
      Math.sin(angleDifference),
      Math.cos(angleDifference)
    );

    player.rotation.y += angleDifference * rotationSpeed;
  }

  // Walking and running animation

  if (isMoving) {
    walkTime += canRun ? 0.3 : 0.15;

    leftArm.rotation.x =
      Math.sin(walkTime) * walkAmount;

    rightArm.rotation.x =
      Math.sin(walkTime + Math.PI) * walkAmount;

    leftLeg.rotation.x =
      Math.sin(walkTime + Math.PI) * walkAmount;

    rightLeg.rotation.x =
      Math.sin(walkTime) * walkAmount;
  } else {
    leftArm.rotation.x = 0;
    rightArm.rotation.x = 0;
    leftLeg.rotation.x = 0;
    rightLeg.rotation.x = 0;
  }

  // Stamina system

  if (canRun) {
    stamina -= staminaDrain;
  } else {
    stamina += staminaRecovery;
  }

  stamina = THREE.MathUtils.clamp(
    stamina,
    0,
    maxStamina
  );

  const staminaFill = document.getElementById('stamina-fill');

  if (staminaFill) {
    staminaFill.style.width = `${stamina}%`;
  }

  // Jumping and gravity

  verticalVelocity -= gravity;
  player.position.y += verticalVelocity;

  if (player.position.y <= 0) {
    player.position.y = 0;
    verticalVelocity = 0;
    isOnGround = true;
  }

  // Camera follow

  const targetCameraPosition = new THREE.Vector3(
    player.position.x + cameraOffset.x,
    player.position.y + cameraOffset.y,
    player.position.z + cameraOffset.z
  );

  camera.position.lerp(
    targetCameraPosition,
    cameraFollowSpeed
  );

  camera.lookAt(
    player.position.x,
    player.position.y + 1,
    player.position.z
  );

  // Render scene

  renderer.render(scene, camera);


  // FLOATING AND SPINNING COINS

  const time = performance.now() * 0.002;

  for (const coin of collectibles) {
    // Spin the coin
    coin.rotation.z += 0.04;

    // Make the coin float up and down
    coin.position.y =
      coin.userData.baseY +
      Math.sin(time + coin.userData.floatOffset) * 0.25;
  }

  // HEALTH POTION ANIMATION
  for (const potion of healthPotions) {
    potion.rotation.y += 0.03;

    potion.position.y =
      potion.userData.baseY +
      Math.sin(time + potion.userData.floatOffset) * 0.2;
  }

  // CHECK FOR COLLECTED COINS
  collectCoins();

  collectHealthPotions();

}

animate();

// ===================================
// 24. HANDLE BROWSER RESIZING
// ===================================

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});
