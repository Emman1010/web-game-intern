let currentXP = 0;
let boss;
let hp = 250;
let equippedItem = null;
let playerSpeed = 160;
let inventory = [
    { name: "Cheap Keyboard", speed: 160, weight: 10 },
    { name: "Mechanical Keyboard", speed: 300, weight: 20 },
    { name: "Fiber Optic Cable", speed: 500, weight: 30 }
];

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 400,
    parent: 'game-container',
    scene: { preload, create, update }
};

const game = new Phaser.Game(config);

function preload() {
    this.load.image('player', 'assets/player.png');
    this.load.image('boss', 'assets/boss.png');
    this.load.image('victory', 'assets/victory.png'); // victory popup image
}

function create() {

    // --- GUIDE TEXT ---
const guideText = this.add.text(20, 360, "Use arrow keys to move the player", {
    fontSize: '16px',
    fill: '#000',
    backgroundColor: 'rgba(255,255,255,0.7)',
    padding: { x: 10, y: 5 },
    borderRadius: 5
}).setDepth(10);

// Fade out guide after 5 seconds
this.tweens.add({
    targets: guideText,
    alpha: 0,
    duration: 2000,
    delay: 5000,
    onComplete: () => guideText.destroy()
});
    // Player
    this.player = this.add.image(100, 200, 'player').setDisplaySize(70, 80);
    this.cursors = this.input.keyboard.createCursorKeys();
    window.sceneRef = this;

    // Boss
    boss = this.add.image(400, 200, 'boss').setDisplaySize(100, 100);

    // HP text
    this.hpText = this.add.text(350, 50, 'HP: ' + hp, { fontSize: '20px', fill: '#000' });

    // Load saved XP
    const savedXP = localStorage.getItem('intern_xp');
    if (savedXP) {
        currentXP = parseInt(savedXP);
        updateXPUI();
    }

    applyTheme();

    // Attack event
    window.addEventListener('attack', (event) => {
        const damage = event.detail;
        hp -= damage;
        if (hp < 0) hp = 0;

        boss.setAlpha(Phaser.Math.Clamp(hp / 500, 0, 1));
        this.hpText.setText('HP: ' + hp);

        if (hp === 0 && boss.active !== false) {
            boss.active = false;

            // Fade out boss
            this.tweens.add({ targets: boss, alpha: 0, duration: 500 });

            // Show alert first
            alert("Congratulations! You defeated the boss!");

            // Then show toast and victory popup
            setTimeout(() => {
                showNotification("Boss defeated! 🎉");

                const popup = this.add.image(400, 200, 'victory')
                    .setDisplaySize(200, 200)
                    .setDepth(10)
                    .setAlpha(0);

                this.tweens.add({ targets: popup, alpha: 1, duration: 500 });
            }, 50);
        }
    });
}

function update(time, delta) {
    const scene = window.sceneRef;
    if (!scene || !scene.player) return;

    const moveAmount = playerSpeed * delta / 1000;

    if (scene.cursors.left.isDown) scene.player.x -= moveAmount;
    if (scene.cursors.right.isDown) scene.player.x += moveAmount;
    if (scene.cursors.up.isDown) scene.player.y -= moveAmount;
    if (scene.cursors.down.isDown) scene.player.y += moveAmount;

    scene.player.x = Phaser.Math.Clamp(scene.player.x, 25, 775);
    scene.player.y = Phaser.Math.Clamp(scene.player.y, 25, 375);
}

// Attack button
function attackBoss(damage) {
    window.dispatchEvent(new CustomEvent('attack', { detail: damage }));
    currentXP += damage;
    updateXPUI();
    saveXP();
    showNotification("Loot Found! +" + damage + " XP");
}

// Equip item
function equipItem(index) {
    equippedItem = inventory[index];
    playerSpeed = equippedItem.speed;
    showNotification(`Equipped: ${equippedItem.name} | Speed: ${equippedItem.speed}`);
    checkWeight();
}

// Weight system
function checkWeight() {
    let totalWeight = equippedItem ? equippedItem.weight : 0;
    const player = game.scene.scenes[0].player;
    if (totalWeight > 25) {
        player.setTint(0xff0000);
        playerSpeed = 0;
    } else {
        player.clearTint();
    }
}

// Inventory UI
function updateInventoryUI() {
    const list = document.getElementById("inventory-list");
    list.innerHTML = "";
    inventory.forEach(item => {
        const li = document.createElement("li");
        li.textContent = `${item.name} (Speed: ${item.speed}, Weight: ${item.weight})`;
        list.appendChild(li);
    });
}

// XP UI
function updateXPUI() {
    document.getElementById("xp-text").textContent = "XP: " + currentXP;
}

// Save XP
function saveXP() { localStorage.setItem('intern_xp', currentXP); }

// Prestige
function prestige() {
    if (currentXP >= 1000) {
        currentXP = 0;
        localStorage.setItem('golden_theme', 'true');
        applyTheme();
        updateXPUI();
        saveXP();
        showNotification("Prestige unlocked! Golden Theme activated ✨");
    } else {
        showNotification("You need 1000 XP!");
    }
}

// Theme
function applyTheme() {
    const isGolden = localStorage.getItem('golden_theme');
    if (isGolden === 'true') {
        const colors = ["gold", "orange", "pink", "lightblue", "lightgreen", "violet"];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        document.body.style.setProperty("background", randomColor, "important");
        document.body.style.color = "black";
    } else {
        document.body.style.setProperty("background", "white", "important");
        document.body.style.color = "black";
    }
}

// Notifications
let notifCount = 0;
function showNotification(message) {
    if (notifCount >= 3) return;
    notifCount++;
    const notif = document.createElement("div");
    notif.textContent = message;
    notif.style.position = "fixed";
    notif.style.top = (20 + notifCount * 50) + "px";
    notif.style.right = "20px";
    notif.style.background = "black";
    notif.style.color = "white";
    notif.style.padding = "10px";
    notif.style.borderRadius = "5px";
    notif.style.transition = "opacity 0.5s";
    notif.style.opacity = "1";
    document.body.appendChild(notif);
    setTimeout(() => notif.style.opacity = "0", 2500);
    setTimeout(() => { notif.remove(); notifCount--; }, 3000);
}