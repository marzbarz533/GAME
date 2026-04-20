## ⚡ QUICK START GUIDE

### 🚀 Get the Game Running in 3 Minutes

#### Step 1: Extract the ZIP File
Extract `multiplayer-racing-game.zip` to any folder on your computer.

#### Step 2: Install Dependencies
Open a terminal/command prompt and navigate to the backend folder:
```bash
cd multiplayer-racing-game/backend
npm install
```

#### Step 3: Start the Server
```bash
npm start
```

You should see:
```
🎮 Multiplayer Racing Game Server running on port 3000
Frontend available at http://localhost:3000
```

#### Step 4: Play the Game
Open your web browser and go to:
```
http://localhost:3000
```

That's it! 🎉

---

### 🎮 Playing the Game

**On Title Screen:**
1. Enter your player name
2. Click **SINGLEPLAYER** to play alone
   - OR -
3. Click **MULTIPLAYER** to connect to server and race others
4. Click **QUIT GAME** to exit

**In Game:**
- **Arrow Keys** or **WASD** - Move around the city
- **Space** - Handbrake (drift)
- **ESC** - Pause/Menu

---

### 🌐 Play with Friends on Local Network

1. Find your computer's IP address:
   - Windows: Open Command Prompt and type `ipconfig` (look for "IPv4 Address")
   - Mac/Linux: Open Terminal and type `ifconfig` (look for "inet")

2. Share this with your friends: `http://YOUR_IP:3000`

3. Your friends can now connect from any device on the same network!

---

### 🐛 Troubleshooting

**"Cannot find module" error?**
- Make sure you ran `npm install` in the backend folder
- Delete `node_modules` folder and try again

**"Port 3000 already in use"?**
- Change the port in `backend/server.js` line 48
- Or close the other application using port 3000

**Game won't load?**
- Make sure the server is running (you should see the message above)
- Refresh the browser page (Ctrl+R or Cmd+R)
- Check the browser console for errors (F12)

**Low FPS or lag?**
- Close other applications to free up memory
- Try lowering graphics settings
- Check your internet connection for multiplayer

---

### 📦 Deploying to Cloud

**Option 1: Heroku (Free)**
1. Create account at heroku.com
2. Download Heroku CLI
3. Run: `heroku login`
4. From the game folder: `heroku create your-app-name`
5. `git push heroku main`

**Option 2: Railway.app (Easy)**
1. Go to railway.app
2. Click "Deploy Now"
3. Select GitHub or upload the folder
4. Done! Your game is live!

**Option 3: DigitalOcean (Affordable)**
1. Create a droplet
2. SSH into server
3. Clone repository
4. Run `npm install` and `npm start`

---

### 🎨 Customize Your Game

**Change the car color:**
Open `frontend/game.js` and find the line with `0xff0000` (red), change it to any hex color.

**Add more buildings:**
Edit `frontend/game.js` - add more coordinates to the `positions` array in `createBuildings()`.

**Adjust car speed:**
Open `frontend/physics.js` and change `this.maxSpeed = 100`.

---

### 📚 Full Documentation

See `README.md` for complete documentation, API reference, and advanced configuration.

---

### 🎉 Have Fun!

You now have a fully functional multiplayer racing game! 

**Tips for Best Experience:**
- Play multiplayer with friends for more fun
- Try to hit all 10 checkpoints in one race
- Unlock all achievements
- Climb to the top of the leaderboard

**Questions?** Check the README.md file or the code comments.

Happy Racing! 🏁🚗💨
