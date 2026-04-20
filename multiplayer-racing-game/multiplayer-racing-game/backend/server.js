const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const GameServer = require('./gameServer');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Game server instance
const gameServer = new GameServer();

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Player joins single player
  socket.on('join_singleplayer', (data) => {
    const playerId = uuidv4();
    const player = gameServer.createPlayer(playerId, data.playerName || 'Player');
    
    socket.emit('player_created', {
      playerId: playerId,
      playerData: player
    });
  });

  // Player joins multiplayer
  socket.on('join_multiplayer', (data) => {
    const playerId = uuidv4();
    const player = gameServer.createPlayer(playerId, data.playerName || 'Player');
    
    socket.join('multiplayer_room');
    socket.emit('player_created', {
      playerId: playerId,
      playerData: player
    });
    
    // Broadcast to other players
    socket.broadcast.to('multiplayer_room').emit('player_joined', {
      playerId: playerId,
      playerName: data.playerName || 'Player'
    });
    
    // Send all existing players to new player
    io.to(socket.id).emit('existing_players', {
      players: gameServer.getPlayersInMultiplayer()
    });
  });

  // Player movement update
  socket.on('player_move', (data) => {
    gameServer.updatePlayerPosition(data.playerId, data.position, data.rotation, data.velocity);
    
    // Broadcast to multiplayer room
    socket.broadcast.to('multiplayer_room').emit('player_moved', {
      playerId: data.playerId,
      position: data.position,
      rotation: data.rotation,
      velocity: data.velocity
    });
  });

  // Player collision with food/checkpoint
  socket.on('checkpoint_hit', (data) => {
    const achievement = gameServer.processCheckpoint(data.playerId);
    socket.emit('checkpoint_reached', achievement);
  });

  // Player finished race
  socket.on('race_finished', (data) => {
    const result = gameServer.finishRace(data.playerId, data.time, data.score);
    io.to('multiplayer_room').emit('race_result', result);
  });

  // Get leaderboard
  socket.on('get_leaderboard', () => {
    const leaderboard = gameServer.getLeaderboard();
    socket.emit('leaderboard_update', leaderboard);
  });

  // Get achievements
  socket.on('get_achievements', (data) => {
    const achievements = gameServer.getPlayerAchievements(data.playerId);
    socket.emit('achievements_update', achievements);
  });

  // Player disconnects
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    socket.broadcast.to('multiplayer_room').emit('player_left', {
      playerName: socket.id
    });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🎮 Multiplayer Racing Game Server running on port ${PORT}`);
  console.log(`Frontend available at http://localhost:${PORT}`);
});
