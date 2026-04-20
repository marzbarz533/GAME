// Networking Module
const networking = {
    socket: null,
    connected: false,
    serverUrl: window.location.origin || 'http://localhost:3000'
};

networking.connectToServer = function(callback) {
    try {
        networking.socket = io(networking.serverUrl, {
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: 5
        });

        networking.socket.on('connect', () => {
            console.log('✓ Connected to server');
            networking.connected = true;
            
            // Join multiplayer
            networking.socket.emit('join_multiplayer', {
                playerName: gameState.playerName
            });
        });

        networking.socket.on('player_created', (data) => {
            console.log('Player created:', data.playerId);
            gameState.playerId = data.playerId;
            if (callback) callback();
        });

        networking.socket.on('player_joined', (data) => {
            console.log('Player joined:', data.playerName);
            showNotification(`${data.playerName} joined the game`, 'info');
            updatePlayersCount();
        });

        networking.socket.on('existing_players', (data) => {
            console.log('Existing players:', data.players);
            data.players.forEach(player => {
                if (player.id !== gameState.playerId) {
                    addOtherPlayer(player);
                }
            });
            updatePlayersCount();
        });

        networking.socket.on('player_moved', (data) => {
            updateOtherPlayerPosition(data.playerId, data.position, data.rotation);
        });

        networking.socket.on('checkpoint_reached', (data) => {
            if (data) {
                showAchievementNotification(data.title || 'Checkpoint Hit!');
            }
        });

        networking.socket.on('race_result', (data) => {
            console.log('Race result:', data);
            updateLeaderboard();
        });

        networking.socket.on('leaderboard_update', (data) => {
            updateLeaderboardUI(data);
        });

        networking.socket.on('achievements_update', (data) => {
            updateAchievementsUI(data);
        });

        networking.socket.on('player_left', (data) => {
            console.log('Player left:', data.playerName);
            removeOtherPlayer(data.playerName);
            updatePlayersCount();
        });

        networking.socket.on('disconnect', () => {
            console.log('✗ Disconnected from server');
            networking.connected = false;
            showNotification('Disconnected from server', 'error');
        });

        networking.socket.on('error', (error) => {
            console.error('Socket error:', error);
            showNotification('Connection error: ' + error, 'error');
        });

    } catch (error) {
        console.error('Failed to connect to server:', error);
        showNotification('Failed to connect to server', 'error');
    }
};

networking.sendPlayerMove = function(data) {
    if (networking.socket && networking.connected) {
        networking.socket.emit('player_move', data);
    }
};

networking.finishRace = function(time, score) {
    if (networking.socket && networking.connected) {
        networking.socket.emit('race_finished', {
            playerId: gameState.playerId,
            time: time,
            score: score
        });
    }
};

networking.getLeaderboard = function() {
    if (networking.socket && networking.connected) {
        networking.socket.emit('get_leaderboard');
    }
};

networking.getAchievements = function() {
    if (networking.socket && networking.connected) {
        networking.socket.emit('get_achievements', {
            playerId: gameState.playerId
        });
    }
};

// Helper functions for managing other players
function addOtherPlayer(player) {
    if (otherCars.has(player.id)) return;

    // Create a simpler car mesh for other players
    const carGroup = new THREE.Group();
    
    const bodyGeometry = new THREE.BoxGeometry(20, 15, 40);
    const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x0000ff });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 10;
    body.castShadow = true;
    carGroup.add(body);

    carGroup.position.set(player.position.x, player.position.y, player.position.z);
    scene.add(carGroup);

    otherCars.set(player.id, {
        mesh: carGroup,
        lastUpdate: Date.now()
    });
}

function updateOtherPlayerPosition(playerId, position, rotation) {
    const otherCar = otherCars.get(playerId);
    if (otherCar) {
        otherCar.mesh.position.lerp(
            new THREE.Vector3(position.x, position.y, position.z),
            0.3
        );
        otherCar.mesh.rotation.lerp(
            new THREE.Euler(rotation.x, rotation.y, rotation.z),
            0.3
        );
        otherCar.lastUpdate = Date.now();
    }
}

function removeOtherPlayer(playerId) {
    const otherCar = otherCars.get(playerId);
    if (otherCar) {
        scene.remove(otherCar.mesh);
        otherCars.delete(playerId);
    }
}

function updatePlayersCount() {
    const count = otherCars.size + 1; // +1 for self
    document.getElementById('playersOnline').textContent = `Players: ${count}`;
}

function showNotification(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    // Could add a toast notification UI here
}

function updateLeaderboard() {
    networking.getLeaderboard();
}

function updateLeaderboardUI(data) {
    const tbody = document.getElementById('leaderboardBody');
    tbody.innerHTML = '';

    data.forEach(entry => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${entry.rank}</td>
            <td>${entry.name}</td>
            <td>${entry.score}</td>
            <td>${entry.racesCompleted}</td>
        `;
        tbody.appendChild(row);
    });
}

function updateAchievementsUI(data) {
    const container = document.getElementById('achievementsList');
    container.innerHTML = '';

    data.forEach(achievement => {
        const card = document.createElement('div');
        card.className = 'achievement-card';
        card.innerHTML = `
            <div class="achievement-icon">${achievement.icon}</div>
            <div class="achievement-title">${achievement.title}</div>
            <div class="achievement-desc">${achievement.description}</div>
        `;
        container.appendChild(card);
    });
}

window.networking = networking;
