// Game State
const gameState = {
    currentScreen: 'title',
    gameMode: null, // 'singleplayer' or 'multiplayer'
    playerName: 'Player',
    playerId: null,
    isRunning: false,
    isPaused: false,
    score: 0,
    time: 0,
    checkpointCount: 0
};

// Three.js Scene Setup
let scene, camera, renderer;
let playerCar, otherCars = new Map();
let cityEnvironment;
let checkpoints = [];
let checkpointMeshes = [];

function initThreeJS() {
    // Scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);
    scene.fog = new THREE.Fog(0x87ceeb, 2000, 3000);

    // Camera
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 5000);

    // Renderer
    const canvas = document.getElementById('gameCanvas');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowShadowMap;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
    sunLight.position.set(100, 200, 100);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 4096;
    sunLight.shadow.mapSize.height = 4096;
    sunLight.shadow.camera.left = -1000;
    sunLight.shadow.camera.right = 1000;
    sunLight.shadow.camera.top = 1000;
    sunLight.shadow.camera.bottom = -1000;
    scene.add(sunLight);

    // Handle window resize
    window.addEventListener('resize', onWindowResize);
}

function onWindowResize() {
    if (camera && renderer) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
}

function createCityEnvironment() {
    // Ground
    const groundGeometry = new THREE.PlaneGeometry(2000, 2000);
    const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x2d5016 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Roads
    createRoads();

    // Buildings
    createBuildings();

    // Trees
    createTrees();

    // Checkpoints
    createCheckpoints();
}

function createRoads() {
    const roadMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });

    // Horizontal road
    const road1 = new THREE.Mesh(new THREE.PlaneGeometry(2000, 80), roadMaterial);
    road1.rotation.x = -Math.PI / 2;
    road1.position.z = 0;
    road1.position.y = 0.01;
    road1.receiveShadow = true;
    scene.add(road1);

    // Vertical road
    const road2 = new THREE.Mesh(new THREE.PlaneGeometry(80, 2000), roadMaterial);
    road2.rotation.x = -Math.PI / 2;
    road2.position.x = 0;
    road2.position.y = 0.01;
    road2.receiveShadow = true;
    scene.add(road2);

    // Road markings
    const markingGeometry = new THREE.PlaneGeometry(30, 2);
    const markingMaterial = new THREE.MeshLambertMaterial({ color: 0xffff00 });
    
    for (let i = -1000; i < 1000; i += 100) {
        const marking1 = new THREE.Mesh(markingGeometry, markingMaterial);
        marking1.rotation.x = -Math.PI / 2;
        marking1.position.set(i, 0.02, 0);
        scene.add(marking1);

        const marking2 = new THREE.Mesh(markingGeometry, markingMaterial);
        marking2.rotation.x = -Math.PI / 2;
        marking2.position.set(0, 0.02, i);
        scene.add(marking2);
    }
}

function createBuildings() {
    const positions = [
        { x: -300, z: -300 }, { x: 300, z: -300 },
        { x: -300, z: 300 }, { x: 300, z: 300 },
        { x: -600, z: 0 }, { x: 600, z: 0 },
        { x: 0, z: -600 }, { x: 0, z: 600 }
    ];

    positions.forEach(pos => {
        const building = createBuilding(pos.x, pos.z);
        scene.add(building);
    });
}

function createBuilding(x, z) {
    const width = Math.random() * 100 + 80;
    const depth = Math.random() * 100 + 80;
    const height = Math.random() * 200 + 100;

    const group = new THREE.Group();

    // Walls
    const wallMaterial = new THREE.MeshLambertMaterial({ 
        color: new THREE.Color().setHSL(Math.random(), 0.5, 0.5)
    });
    const walls = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        wallMaterial
    );
    walls.position.set(x, height / 2, z);
    walls.castShadow = true;
    walls.receiveShadow = true;
    group.add(walls);

    // Roof
    const roofGeometry = new THREE.ConeGeometry(Math.max(width, depth) / 2, 30, 4);
    const roofMaterial = new THREE.MeshLambertMaterial({ color: 0x8b0000 });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.set(x, height + 15, z);
    roof.castShadow = true;
    group.add(roof);

    // Windows
    for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
            const windowGeometry = new THREE.BoxGeometry(15, 15, 2);
            const windowMaterial = new THREE.MeshLambertMaterial({ color: 0x87ceeb });
            const window = new THREE.Mesh(windowGeometry, windowMaterial);
            window.position.set(
                x - width / 2 + 20 + i * 30,
                height - 30 - j * 40,
                z + depth / 2 + 1
            );
            group.add(window);
        }
    }

    return group;
}

function createTrees() {
    for (let i = 0; i < 50; i++) {
        const x = (Math.random() - 0.5) * 1800;
        const z = (Math.random() - 0.5) * 1800;
        
        // Skip road areas
        if ((Math.abs(x) < 100 && Math.abs(z) < 100) || 
            (Math.abs(x) < 50 || Math.abs(z) < 50)) {
            continue;
        }

        const tree = createTree(x, z);
        scene.add(tree);
    }
}

function createTree(x, z) {
    const group = new THREE.Group();

    // Trunk
    const trunkGeometry = new THREE.CylinderGeometry(10, 15, 40, 8);
    const trunkMaterial = new THREE.MeshLambertMaterial({ color: 0x8b4513 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.set(x, 20, z);
    trunk.castShadow = true;
    group.add(trunk);

    // Foliage
    const foliageGeometry = new THREE.SphereGeometry(50, 8, 8);
    const foliageMaterial = new THREE.MeshLambertMaterial({ color: 0x228b22 });
    const foliage = new THREE.Mesh(foliageGeometry, foliageMaterial);
    foliage.position.set(x, 60, z);
    foliage.castShadow = true;
    group.add(foliage);

    return group;
}

function createCheckpoints() {
    for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;
        const radius = 500;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        const checkpoint = {
            id: i,
            position: { x, y: 0, z },
            radius: 30,
            hit: false
        };

        checkpoints.push(checkpoint);

        // Create visual checkpoint
        const geometry = new THREE.RingGeometry(25, 35, 32);
        const material = new THREE.MeshBasicMaterial({ color: 0xff3300 });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(x, 0.5, z);
        scene.add(mesh);
        checkpointMeshes.push(mesh);
    }
}

function createPlayerCar() {
    const group = new THREE.Group();

    // Body
    const bodyGeometry = new THREE.BoxGeometry(20, 15, 40);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0xff0000 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 10;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Cabin
    const cabinGeometry = new THREE.BoxGeometry(18, 12, 20);
    const cabinMaterial = new THREE.MeshLambertMaterial({ color: 0xdd0000 });
    const cabin = new THREE.Mesh(cabinGeometry, cabinMaterial);
    cabin.position.set(0, 18, -5);
    cabin.castShadow = true;
    group.add(cabin);

    // Windows
    const windowGeometry = new THREE.BoxGeometry(8, 8, 8);
    const windowMaterial = new THREE.MeshLambertMaterial({ color: 0x87ceeb });
    
    const leftWindow = new THREE.Mesh(windowGeometry, windowMaterial);
    leftWindow.position.set(-10, 18, -8);
    group.add(leftWindow);

    const rightWindow = new THREE.Mesh(windowGeometry, windowMaterial);
    rightWindow.position.set(10, 18, -8);
    group.add(rightWindow);

    // Wheels
    createWheel(group, -10, 5, -12);
    createWheel(group, 10, 5, -12);
    createWheel(group, -10, 5, 12);
    createWheel(group, 10, 5, 12);

    group.position.set(0, 0, 0);
    group.castShadow = true;
    scene.add(group);

    return group;
}

function createWheel(parent, x, y, z) {
    const wheelGeometry = new THREE.CylinderGeometry(8, 8, 6, 16);
    const wheelMaterial = new THREE.MeshLambertMaterial({ color: 0x000000 });
    const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(x, y, z);
    wheel.castShadow = true;
    parent.add(wheel);

    // Rim
    const rimGeometry = new THREE.CylinderGeometry(5, 5, 6.5, 16);
    const rimMaterial = new THREE.MeshLambertMaterial({ color: 0x888888 });
    const rim = new THREE.Mesh(rimGeometry, rimMaterial);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(x, y, z);
    parent.add(rim);
}

function gameLoop() {
    requestAnimationFrame(gameLoop);

    if (!gameState.isRunning) return;

    // Update player car
    if (playerCar) {
        // Camera follows car
        const carPos = playerCar.position;
        camera.position.set(
            carPos.x,
            carPos.y + 40,
            carPos.z + 60
        );
        camera.lookAt(carPos.x, carPos.y + 10, carPos.z - 20);

        // Update checkpoints
        checkpoints.forEach((cp, idx) => {
            const dx = playerCar.position.x - cp.position.x;
            const dz = playerCar.position.z - cp.position.z;
            const dist = Math.sqrt(dx * dx + dz * dz);

            if (dist < cp.radius && !cp.hit) {
                cp.hit = true;
                gameState.checkpointCount++;
                gameState.score += 100;
                
                if (networking.socket) {
                    networking.socket.emit('checkpoint_hit', { playerId: gameState.playerId });
                }
                
                showCheckpointNotification();
            }

            // Update checkpoint mesh color
            if (cp.hit) {
                checkpointMeshes[idx].material.color.set(0x00ff00);
            }
        });
    }

    // Update time
    gameState.time += 0.016; // ~60fps

    // Render
    renderer.render(scene, camera);
}

function showCheckpointNotification() {
    const notif = document.getElementById('checkpointNotif');
    notif.style.display = 'block';
    setTimeout(() => {
        notif.style.display = 'none';
    }, 2000);
}

function showAchievementNotification(title) {
    const notif = document.getElementById('achievementNotif');
    document.getElementById('achievementText').textContent = title;
    notif.style.display = 'block';
    setTimeout(() => {
        notif.style.display = 'none';
    }, 3000);
}

// Start game
function startGame(mode) {
    gameState.gameMode = mode;
    gameState.playerName = document.getElementById('playerNameInput').value || 'Player';
    
    if (!gameState.playerName) {
        alert('Please enter your player name!');
        return;
    }

    if (mode === 'singleplayer') {
        gameState.playerId = 'local_' + Date.now();
    }

    // Initialize Three.js if not done
    if (!scene) {
        initThreeJS();
        createCityEnvironment();
        playerCar = createPlayerCar();
    }

    gameState.isRunning = true;
    gameState.isPaused = false;
    gameState.currentScreen = 'game';
    
    showScreen('gameScreen');
    gameLoop();
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// UI Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('singleplayerBtn').addEventListener('click', () => {
        startGame('singleplayer');
    });

    document.getElementById('multiplayerBtn').addEventListener('click', () => {
        document.getElementById('loadingSpinner').style.display = 'block';
        networking.connectToServer(() => {
            startGame('multiplayer');
            document.getElementById('loadingSpinner').style.display = 'none';
        });
    });

    document.getElementById('quitBtn').addEventListener('click', () => {
        window.close();
    });

    document.getElementById('resumeBtn').addEventListener('click', () => {
        togglePause();
    });

    document.getElementById('quitToMenuBtn').addEventListener('click', () => {
        gameState.isRunning = false;
        gameState.isPaused = false;
        showScreen('titleScreen');
    });

    // Window resize
    window.addEventListener('resize', onWindowResize);
});

// Expose for external use
window.gameState = gameState;
window.gameLoop = gameLoop;

function togglePause() {
    gameState.isPaused = !gameState.isPaused;
    document.getElementById('pauseMenu').style.display = gameState.isPaused ? 'flex' : 'none';
}
