// Physics Engine for Car
class CarPhysics {
    constructor(mesh) {
        this.mesh = mesh;
        this.velocity = { x: 0, y: 0, z: 0 };
        this.acceleration = { x: 0, y: 0, z: 0 };
        this.rotationVelocity = { x: 0, y: 0, z: 0 };
        
        // Car properties
        this.mass = 1500; // kg
        this.maxSpeed = 100; // m/s
        this.acceleration_factor = 1.5;
        this.friction = 0.95;
        this.aerodynamicDrag = 0.02;
        this.wheelTraction = 0.85;
        this.steerAngle = 0;
        this.maxSteerAngle = 0.4;
        this.isHandbraking = false;
        
        // Suspension
        this.suspensionHeight = 5;
        this.groundHeight = 0;
    }

    applyForces(inputState, deltaTime = 0.016) {
        // Calculate forward/backward force
        let forceX = 0;
        let forceZ = 0;

        if (inputState.forward) {
            forceZ -= this.acceleration_factor * this.mass;
        }
        if (inputState.backward) {
            forceZ += this.acceleration_factor * this.mass;
        }
        if (inputState.left) {
            forceX -= this.acceleration_factor * this.mass * 0.5;
        }
        if (inputState.right) {
            forceX += this.acceleration_factor * this.mass * 0.5;
        }

        // Apply handbrake (increase friction/drag)
        const handbrakeMultiplier = this.isHandbraking ? 1.5 : 1;

        // Drag force (air resistance)
        const dragX = -this.velocity.x * this.aerodynamicDrag * this.mass;
        const dragZ = -this.velocity.z * this.aerodynamicDrag * this.mass;

        // Total acceleration
        this.acceleration.x = (forceX + dragX) / this.mass;
        this.acceleration.z = (forceZ + dragZ) / this.mass;

        // Apply friction
        this.velocity.x *= this.friction * (1 / handbrakeMultiplier);
        this.velocity.z *= this.friction * (1 / handbrakeMultiplier);

        // Update velocity
        this.velocity.x += this.acceleration.x * deltaTime;
        this.velocity.z += this.acceleration.z * deltaTime;

        // Cap max speed
        const speed = Math.sqrt(this.velocity.x ** 2 + this.velocity.z ** 2);
        if (speed > this.maxSpeed) {
            const ratio = this.maxSpeed / speed;
            this.velocity.x *= ratio;
            this.velocity.z *= ratio;
        }

        // Gravity
        this.velocity.y -= 9.81 * deltaTime;

        // Update position
        this.mesh.position.x += this.velocity.x * deltaTime;
        this.mesh.position.y += this.velocity.y * deltaTime;
        this.mesh.position.z += this.velocity.z * deltaTime;

        // Ground collision
        if (this.mesh.position.y < this.suspensionHeight) {
            this.mesh.position.y = this.suspensionHeight;
            this.velocity.y = 0;
        }

        // Steering
        if (inputState.left) {
            this.steerAngle = Math.min(this.steerAngle + 0.05, this.maxSteerAngle);
        } else if (inputState.right) {
            this.steerAngle = Math.max(this.steerAngle - 0.05, -this.maxSteerAngle);
        } else {
            // Return to center
            this.steerAngle *= 0.9;
        }

        // Apply rotation based on velocity and steering
        if (speed > 1) {
            this.mesh.rotation.y += this.steerAngle * speed * deltaTime * 0.01;
        }

        // Tilt based on steering
        this.mesh.rotation.z = this.steerAngle * 0.3;
    }

    getSpeed() {
        return Math.sqrt(this.velocity.x ** 2 + this.velocity.z ** 2);
    }

    setHandbrake(active) {
        this.isHandbraking = active;
    }

    checkCollision(point) {
        // Simple AABB collision with world boundaries
        const maxBound = 1000;
        if (Math.abs(this.mesh.position.x) > maxBound || 
            Math.abs(this.mesh.position.z) > maxBound) {
            // Bounce back
            if (Math.abs(this.mesh.position.x) > maxBound) {
                this.velocity.x *= -0.5;
                this.mesh.position.x = Math.sign(this.mesh.position.x) * (maxBound - 10);
            }
            if (Math.abs(this.mesh.position.z) > maxBound) {
                this.velocity.z *= -0.5;
                this.mesh.position.z = Math.sign(this.mesh.position.z) * (maxBound - 10);
            }
        }
    }
}

// Create physics instance
let carPhysics = null;

function initPhysics() {
    if (playerCar) {
        carPhysics = new CarPhysics(playerCar);
    }
}

function updatePhysics(inputState, deltaTime = 0.016) {
    if (!carPhysics) return;

    carPhysics.applyForces(inputState, deltaTime);
    carPhysics.checkCollision();

    // Update HUD
    const speedKmh = Math.round(carPhysics.getSpeed() * 3.6); // Convert m/s to km/h
    document.getElementById('speedValue').textContent = speedKmh;
    
    const minutes = Math.floor(gameState.time / 60);
    const seconds = Math.floor(gameState.time % 60);
    document.getElementById('hudTime').textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    document.getElementById('hudScore').textContent = gameState.score;
}

// Expose physics for external use
window.CarPhysics = CarPhysics;
window.initPhysics = initPhysics;
window.updatePhysics = updatePhysics;
