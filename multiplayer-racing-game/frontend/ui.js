// UI Controller
const UI = {
    currentView: 'game'
};

document.addEventListener('DOMContentLoaded', () => {
    // Pause menu buttons
    document.getElementById('resumeBtn').addEventListener('click', () => {
        togglePause();
    });

    document.getElementById('leaderboardBtn').addEventListener('click', () => {
        if (networking.socket && networking.connected) {
            networking.getLeaderboard();
        }
        showLeaderboard();
    });

    document.getElementById('achievementsBtn').addEventListener('click', () => {
        if (networking.socket && networking.connected) {
            networking.getAchievements();
        } else {
            // For singleplayer, show local achievements
            updateAchievementsUI([
                { icon: '🏁', title: 'Track Master', description: 'Hit all 10 checkpoints' },
                { icon: '⚡', title: 'Speed Demon', description: 'Reach 50+ speed units' },
                { icon: '🎯', title: 'Precision Driver', description: 'Hit 5 checkpoints in a row' },
                { icon: '🏆', title: 'Champion', description: 'Complete 10 races' },
                { icon: '💨', title: 'Drift King', description: 'Perform 10 handbrakes' },
                { icon: '🌟', title: 'Star Driver', description: 'Earn 1000 points' }
            ]);
        }
        showAchievements();
    });

    document.getElementById('settingsBtn').addEventListener('click', () => {
        showSettings();
    });

    document.getElementById('backFromLeaderboardBtn').addEventListener('click', () => {
        showScreen('gameScreen');
        document.getElementById('pauseMenu').style.display = 'flex';
    });

    document.getElementById('backFromAchievementsBtn').addEventListener('click', () => {
        showScreen('gameScreen');
        document.getElementById('pauseMenu').style.display = 'flex';
    });

    // Leaderboard auto-refresh
    setInterval(() => {
        if (gameState.isRunning && gameState.gameMode === 'multiplayer' && UI.currentView === 'leaderboard') {
            networking.getLeaderboard();
        }
    }, 5000);
});

function showLeaderboard() {
    UI.currentView = 'leaderboard';
    showScreen('leaderboardScreen');
}

function showAchievements() {
    UI.currentView = 'achievements';
    showScreen('achievementsScreen');
}

function showSettings() {
    alert('Settings panel coming soon!\n\nCurrent Settings:\n- Graphics: High\n- Sound: On\n- Difficulty: Medium');
}

// Minimap
function updateMinimap() {
    const canvas = document.getElementById('minimapCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, width, height);

    // Draw border
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, width, height);

    // Scale
    const scale = width / 2000;

    // Draw player car
    if (playerCar) {
        const px = (playerCar.position.x + 1000) * scale;
        const pz = (playerCar.position.z + 1000) * scale;

        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.arc(px, pz, 5, 0, Math.PI * 2);
        ctx.fill();

        // Direction indicator
        const angle = playerCar.rotation.y;
        ctx.strokeStyle = '#ff0000';
        ctx.beginPath();
        ctx.moveTo(px, pz);
        ctx.lineTo(
            px + Math.sin(angle) * 15,
            pz + Math.cos(angle) * 15
        );
        ctx.stroke();
    }

    // Draw other players
    otherCars.forEach((car) => {
        const px = (car.mesh.position.x + 1000) * scale;
        const pz = (car.mesh.position.z + 1000) * scale;

        ctx.fillStyle = '#0000ff';
        ctx.beginPath();
        ctx.arc(px, pz, 4, 0, Math.PI * 2);
        ctx.fill();
    });

    // Draw checkpoints
    checkpoints.forEach((cp) => {
        const px = (cp.position.x + 1000) * scale;
        const pz = (cp.position.z + 1000) * scale;

        ctx.fillStyle = cp.hit ? '#00ff00' : '#ff3300';
        ctx.beginPath();
        ctx.arc(px, pz, 3, 0, Math.PI * 2);
        ctx.fill();
    });

    // Draw road
    ctx.strokeStyle = '#444444';
    ctx.lineWidth = 3;
    // Horizontal road
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();
    // Vertical road
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.stroke();
}

// Update minimap in game loop
const originalGameLoop = window.gameLoop;
window.gameLoop = function() {
    originalGameLoop();
    updateMinimap();
};

// Toggle pause menu
function togglePause() {
    if (!gameState.isRunning) return;

    gameState.isPaused = !gameState.isPaused;
    const pauseMenu = document.getElementById('pauseMenu');

    if (gameState.isPaused) {
        pauseMenu.style.display = 'flex';
    } else {
        pauseMenu.style.display = 'none';
    }
}

// Race completion
function completeRace() {
    const time = gameState.time;
    const score = gameState.score;

    if (gameState.gameMode === 'multiplayer') {
        networking.finishRace(time, score);
    }

    alert(`Race Completed!\n\nTime: ${Math.floor(time)}s\nScore: ${score}\nCheckpoints: ${gameState.checkpointCount}/10`);
}

// Export for external use
window.UI = UI;
window.completeRace = completeRace;
window.togglePause = togglePause;
