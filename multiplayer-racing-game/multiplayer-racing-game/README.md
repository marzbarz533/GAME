# 🏎️ NITRO STREET RACING - Multiplayer Racing Game

A modern, feature-rich multiplayer car racing game built with **Three.js**, **Node.js**, and **Socket.io**. Race against friends, unlock achievements, and climb the leaderboard!

## 🎮 Features

### Core Gameplay
- 🚗 **Realistic Car Physics** - Acceleration, friction, aerodynamic drag, handbrake mechanics
- 🏙️ **Large Open City Map** - 2000x2000 unit world with buildings, trees, roads
- 🎯 **10 Checkpoint Race** - Drive through checkpoints to earn points
- 📊 **Leaderboard System** - Global ranking and score tracking
- 🏆 **Achievements** - Unlock badges for various accomplishments

### Multiplayer
- 👥 **Real-time Multiplayer Racing** - Race against up to 100+ players simultaneously
- 🌐 **Live Player Tracking** - See other players' positions on the map
- 💬 **Player Join/Leave Notifications**
- 📍 **Minimap** - Real-time minimap showing all players and checkpoints

### Graphics & UI
- 🎨 **3D Graphics** powered by Three.js
- 🎮 **Responsive HUD** with speed display, score, and time
- 🖥️ **Multiple Screens** - Title, Game, Leaderboard, Achievements, Pause Menu
- 📱 **Mobile Responsive** - Touch and gamepad support

### Controls
- ⬆️ **Arrow Keys** or **WASD** - Move
- **Space** - Handbrake
- **ESC** - Pause Menu
- 🎮 **Gamepad Support** - Full Xbox/PlayStation controller support

## 📋 Requirements

### Backend
- Node.js 14+
- npm or yarn

### Frontend
- Modern web browser (Chrome, Firefox, Edge, Safari)
- WebGL support

## 🚀 Installation & Setup

### 1. Install Backend Dependencies
```bash
cd backend
npm install
```

### 2. Start the Server
```bash
npm start
```
The server will run on `http://localhost:3000`

### 3. Open in Browser
Navigate to `http://localhost:3000` in your web browser

## 🎯 How to Play

1. **Enter your player name** on the title screen
2. **Choose a game mode:**
   - **Singleplayer** - Race alone and compete against yourself
   - **Multiplayer** - Connect to the server and race against others
3. **Navigate the city** - Drive through checkpoints to earn points
4. **Use the minimap** - Track your position and other players
5. **Climb the leaderboard** - Earn points and complete races to rank up
6. **Unlock achievements** - Complete challenges to earn badges

## 🎓 Game Mechanics

### Scoring System
- **100 points** per checkpoint hit
- **50 points** per race completed
- **Bonus points** for consecutive checkpoints
- **Achievement bonuses** - Up to 200 points per achievement

### Physics System
- **Acceleration** - Forward/backward movement
- **Steering** - Left/right directional control
- **Handbrake** - Press Space for drifting and turning
- **Friction** - Realistic deceleration
- **Drag** - Air resistance affecting speed
- **Gravity** - Vertical movement and suspension

### Achievements
- 🏁 **Track Master** - Hit all 10 checkpoints
- ⚡ **Speed Demon** - Reach 50+ speed units
- 🎯 **Precision Driver** - Hit 5 checkpoints in a row
- 🏆 **Champion** - Complete 10 races
- 💨 **Drift King** - Perform 10 handbrakes
- 🌟 **Star Driver** - Earn 1000 points

## 🏗️ Architecture

### Frontend (`/frontend`)
```
├── index.html          # Main HTML structure
├── style.css           # Global styles and animations
├── game.js             # Main game engine (Three.js)
├── physics.js          # Car physics simulation
├── input.js            # Input handling (keyboard, gamepad, touch)
├── networking.js       # Socket.io client communication
└── ui.js               # UI controller and screens
```

### Backend (`/backend`)
```
├── server.js           # Express & Socket.io server
├── gameServer.js       # Game logic and state management
└── package.json        # Dependencies
```

## 🔧 Configuration

### Backend Port
Edit `backend/server.js`:
```javascript
const PORT = process.env.PORT || 3000;
```

### Game Settings
Edit `frontend/physics.js` to adjust car properties:
```javascript
this.maxSpeed = 100;           // Maximum car speed
this.acceleration_factor = 1.5; // Acceleration multiplier
this.friction = 0.95;          // Friction coefficient
```

## 📦 Deployment

### Local Network
1. Get your computer's local IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. Share the IP with friends on the same network
3. They can access at `http://YOUR_IP:3000`

### Cloud Deployment (Heroku Example)
```bash
# Install Heroku CLI
heroku login
heroku create your-app-name
git push heroku main
```

### Docker Deployment
```bash
docker build -t racing-game .
docker run -p 3000:3000 racing-game
```

## 🐛 Troubleshooting

### Can't connect to multiplayer?
- Check if server is running: `npm start`
- Verify port 3000 is not blocked by firewall
- Check console for error messages (F12)

### Low FPS/Performance?
- Reduce number of buildings in `createBuildings()`
- Disable shadows: `renderer.shadowMap.enabled = false`
- Lower graphics quality in settings

### Physics feels weird?
- Adjust friction and acceleration in `physics.js`
- Check deltaTime calculation in physics loop
- Verify car mass and force calculations

## 🎨 Customization

### Change Car Color
Edit `frontend/game.js` in `createPlayerCar()`:
```javascript
const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0xFF0000 }); // Change hex color
```

### Add More Buildings
Edit `createBuildings()` to add more coordinates to the `positions` array.

### Modify City Size
Change `2000` to desired size in `createCityEnvironment()`:
```javascript
const groundGeometry = new THREE.PlaneGeometry(2000, 2000); // Change dimensions
```

## 📚 API Reference

### Server Events
```javascript
// Client -> Server
'join_singleplayer'      // Start single player
'join_multiplayer'       // Join multiplayer
'player_move'            // Send position update
'checkpoint_hit'         // Checkpoint reached
'race_finished'          // Race completed
'get_leaderboard'        // Request leaderboard
'get_achievements'       // Request achievements

// Server -> Client
'player_created'         // Player created with ID
'player_joined'          // Another player joined
'player_moved'           // Other player position update
'checkpoint_reached'     // Checkpoint achievement
'leaderboard_update'     // Leaderboard data
'achievements_update'    // Achievements data
```

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs and issues
- Suggest new features
- Submit pull requests
- Improve documentation

## 📄 License

MIT License - Feel free to use this project for personal and commercial purposes.

## 🎓 Learning Resources

- **Three.js Documentation**: https://threejs.org/docs/
- **Socket.io Documentation**: https://socket.io/docs/
- **Express.js Guide**: https://expressjs.com/
- **WebGL Fundamentals**: https://webglfundamentals.org/

## 🎉 Credits

Created with ❤️ using cutting-edge web technologies.

---

**Happy Racing! 🏁**

For issues, questions, or suggestions, please create an issue in the repository.
