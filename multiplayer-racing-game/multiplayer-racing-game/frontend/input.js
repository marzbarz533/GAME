// Input Handler
const inputState = {
    forward: false,
    backward: false,
    left: false,
    right: false,
    handbrake: false,
    pause: false
};

const keys = {};

// Keyboard controls
document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    keys[key] = true;

    if (key === 'escape') {
        if (gameState.isRunning) {
            togglePause();
        }
    }

    if (key === ' ') {
        e.preventDefault();
        if (gameState.isRunning && !gameState.isPaused) {
            inputState.handbrake = true;
        }
    }

    updateInputState();
});

document.addEventListener('keyup', (e) => {
    const key = e.key.toLowerCase();
    keys[key] = false;

    if (key === ' ') {
        inputState.handbrake = false;
    }

    updateInputState();
});

function updateInputState() {
    // Arrow keys
    inputState.forward = keys['arrowup'];
    inputState.backward = keys['arrowdown'];
    inputState.left = keys['arrowleft'];
    inputState.right = keys['arrowright'];

    // WASD
    inputState.forward = inputState.forward || keys['w'];
    inputState.backward = inputState.backward || keys['s'];
    inputState.left = inputState.left || keys['a'];
    inputState.right = inputState.right || keys['d'];
}

// Mobile/Touch controls
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
});

document.addEventListener('touchmove', (e) => {
    const touchX = e.touches[0].clientX;
    const touchY = e.touches[0].clientY;

    const diffX = touchX - touchStartX;
    const diffY = touchY - touchStartY;

    // Horizontal swipe for steering
    if (Math.abs(diffX) > 30) {
        inputState.left = diffX < 0;
        inputState.right = diffX > 0;
    }

    // Vertical swipe for throttle
    if (Math.abs(diffY) > 30) {
        inputState.forward = diffY < 0;
        inputState.backward = diffY > 0;
    }
});

document.addEventListener('touchend', () => {
    inputState.forward = false;
    inputState.backward = false;
    inputState.left = false;
    inputState.right = false;
});

// Gamepad support
let gamepadIndex = null;

window.addEventListener('gamepadconnected', (e) => {
    console.log('Gamepad connected:', e.gamepad.id);
    gamepadIndex = e.gamepad.index;
});

window.addEventListener('gamepaddisconnected', () => {
    gamepadIndex = null;
});

function updateGamepadInput() {
    if (gamepadIndex === null) return;

    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gamepad = gamepads[gamepadIndex];

    if (!gamepad) return;

    // Analog stick
    inputState.left = gamepad.axes[0] < -0.5 || gamepad.buttons[14].pressed;
    inputState.right = gamepad.axes[0] > 0.5 || gamepad.buttons[15].pressed;
    inputState.forward = gamepad.axes[1] < -0.5 || gamepad.buttons[12].pressed;
    inputState.backward = gamepad.axes[1] > 0.5 || gamepad.buttons[13].pressed;

    // Buttons
    inputState.handbrake = gamepad.buttons[0].pressed; // A button
}

// Main input loop
let lastFrameTime = Date.now();

function inputLoop() {
    const now = Date.now();
    const deltaTime = (now - lastFrameTime) / 1000;
    lastFrameTime = now;

    if (gameState.isRunning && !gameState.isPaused) {
        updateGamepadInput();
        
        if (carPhysics) {
            updatePhysics(inputState, deltaTime);
            
            // Send position to server if multiplayer
            if (gameState.gameMode === 'multiplayer' && networking.socket) {
                networking.sendPlayerMove({
                    playerId: gameState.playerId,
                    position: {
                        x: playerCar.position.x,
                        y: playerCar.position.y,
                        z: playerCar.position.z
                    },
                    rotation: {
                        x: playerCar.rotation.x,
                        y: playerCar.rotation.y,
                        z: playerCar.rotation.z
                    },
                    velocity: carPhysics.velocity
                });
            }
        }
    }

    requestAnimationFrame(inputLoop);
}

// Start input loop when game starts
document.addEventListener('DOMContentLoaded', () => {
    inputLoop();
    
    // Initialize physics when game starts
    const originalStartGame = window.startGame;
    window.startGame = function(mode) {
        originalStartGame(mode);
        initPhysics();
    };
});

window.inputState = inputState;
