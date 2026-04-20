class GameServer {
  constructor() {
    this.players = new Map();
    this.leaderboard = [];
    this.achievements = new Map();
    this.checkpoints = this.generateCheckpoints();
  }

  generateCheckpoints() {
    // Generate 10 checkpoints around the city
    const checkpoints = [];
    for (let i = 0; i < 10; i++) {
      checkpoints.push({
        id: i,
        x: Math.random() * 2000 - 1000,
        y: 10,
        z: Math.random() * 2000 - 1000,
        radius: 30
      });
    }
    return checkpoints;
  }

  createPlayer(playerId, playerName) {
    const player = {
      id: playerId,
      name: playerName,
      position: { x: 0, y: 1, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      velocity: { x: 0, y: 0, z: 0 },
      speed: 0,
      score: 0,
      time: 0,
      checkpointsHit: [],
      achievements: [],
      racesCompleted: 0
    };
    
    this.players.set(playerId, player);
    this.achievements.set(playerId, []);
    return player;
  }

  updatePlayerPosition(playerId, position, rotation, velocity) {
    const player = this.players.get(playerId);
    if (player) {
      player.position = position;
      player.rotation = rotation;
      player.velocity = velocity;
      player.speed = Math.sqrt(velocity.x ** 2 + velocity.z ** 2);
    }
  }

  processCheckpoint(playerId) {
    const player = this.players.get(playerId);
    if (!player) return null;

    player.checkpointsHit.push(Date.now());
    player.score += 100;

    let achievement = null;

    // Check for achievements
    if (player.checkpointsHit.length === 10) {
      achievement = {
        title: 'Track Master',
        description: 'Hit all 10 checkpoints',
        icon: '🏁'
      };
      player.achievements.push(achievement);
    }

    if (player.speed > 50) {
      achievement = {
        title: 'Speed Demon',
        description: 'Reach over 50 speed units',
        icon: '⚡'
      };
      if (!player.achievements.find(a => a.title === 'Speed Demon')) {
        player.achievements.push(achievement);
      }
    }

    return achievement;
  }

  finishRace(playerId, time, score) {
    const player = this.players.get(playerId);
    if (!player) return null;

    player.time = time;
    player.score += score;
    player.racesCompleted++;

    // Update leaderboard
    this.updateLeaderboard();

    return {
      playerId: playerId,
      playerName: player.name,
      score: player.score,
      time: time,
      racesCompleted: player.racesCompleted
    };
  }

  updateLeaderboard() {
    this.leaderboard = Array.from(this.players.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 100)
      .map((player, index) => ({
        rank: index + 1,
        name: player.name,
        score: player.score,
        racesCompleted: player.racesCompleted
      }));
  }

  getLeaderboard() {
    return this.leaderboard;
  }

  getPlayerAchievements(playerId) {
    return this.achievements.get(playerId) || [];
  }

  getPlayersInMultiplayer() {
    return Array.from(this.players.values());
  }
}

module.exports = GameServer;
