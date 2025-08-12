let level = 1;
const maxLevel = 500;
let enemies;
let player;
let levelText;
let cursors;
let coins = parseInt(localStorage.getItem('coins')) || 0;

class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, type) {
    let texture = 'enemy1';
    if (type === 'fast') texture = 'enemy2';
    else if (type === 'jumper') texture = 'enemy3';
    super(scene, x, y, texture);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.type = type;

    this.setCollideWorldBounds(true);
    this.setBounce(1);

    if (type === 'fast') {
      this.speed = 300;
      this.setVelocityX(this.speed);
    } else if (type === 'jumper') {
      this.speed = 150;
      this.setVelocityX(Phaser.Math.Between(-this.speed, this.speed));
      this.setVelocityY(-300);
      this.jumpTimer = scene.time.addEvent({
        delay: 2000,
        callback: () => {
          if (this.body.blocked.down) this.setVelocityY(-300);
        },
        loop: true
      });
    } else {
      this.speed = 100;
      this.setVelocityX(this.speed);
    }
  }
}

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 500 }, debug: false }
  },
  scene: {
    preload,
    create,
    update
  }
};

const game = new Phaser.Game(config);

function preload() {
  this.load.image('background', 'https://i.imgur.com/mXqYkp6.png');
  this.load.spritesheet('player', 'https://i.imgur.com/t6rX0RZ.png', { frameWidth: 32, frameHeight: 48 });
  this.load.image('enemy1', 'https://i.imgur.com/SYdP9Rb.png'); // عدو عادي
  this.load.image('enemy2', 'https://i.imgur.com/Q4fGwyH.png'); // عدو سريع
  this.load.image('enemy3', 'https://i.imgur.com/7z1pYVL.png'); // عدو يقفز
  this.load.image('platform', 'https://i.imgur.com/3k7aLmN.png');
}

function create() {
  this.add.image(400, 300, 'background');

  const platforms = this.physics.add.staticGroup();
  platforms.create(400, 580, 'platform').setScale(2).refreshBody();

  player = this.physics.add.sprite(100, 450, 'player');
  player.setBounce(0.2);
  player.setCollideWorldBounds(true);

  this.physics.add.collider(player, platforms);

  this.anims.create({
    key: 'left',
    frames: this.anims.generateFrameNumbers('player', { start: 0, end: 3 }),
    frameRate: 10,
    repeat: -1
  });

  this.anims.create({
    key: 'turn',
    frames: [ { key: 'player', frame: 4 } ],
    frameRate: 20
  });

  this.anims.create({
    key: 'right',
    frames: this.anims.generateFrameNumbers('player', { start: 5, end: 8 }),
    frameRate: 10,
    repeat: -1
  });

  enemies = this.physics.add.group();

  this.physics.add.collider(enemies, platforms);
  this.physics.add.collider(player, enemies, hitEnemy, null, this);

  cursors = this.input.keyboard.createCursorKeys();

  levelText = this.add.text(16, 16, 'المستوى: 1', { fontSize: '32px', fill: '#fff' });

  startLevel.call(this);

  document.getElementById('nextLevelBtn').addEventListener('click', () => {
    nextLevel.call(this);
  });

  document.getElementById('buyCoinsBtn').addEventListener('click', () => {
    alert("لشحن العملات: حول 70 ج على 01044101582 ثم أرسل إثبات التحويل على واتساب 01030154528.\nبعد التحقق يدوياً سيتم إضافة العملات لحسابك.");
    const phone = localStorage.getItem('playerPhone') || 'غير معروف';
    const waLink = `https://wa.me/201030154528?text=${encodeURIComponent("أريد شحن عملات - رقم داخل اللعبة: " + phone)}`;
    window.open(waLink, '_blank');
  });

  updateCoinsDisplay();
}

function update() {
  if (!player) return;

  if (cursors.left.isDown) {
    player.setVelocityX(-160);
    player.anims.play('left', true);
  } else if (cursors.right.isDown) {
    player.setVelocityX(160);
    player.anims.play('right', true);
  } else {
    player.setVelocityX(0);
    player.anims.play('turn');
  }

  if (cursors.up.isDown && player.body.touching.down) {
    player.setVelocityY(-330);
  }
}

function startLevel() {
  levelText.setText(`المستوى: ${level}`);

  enemies.clear(true, true);

  const enemyCount = Math.min(3 + level, 50);

  for (let i = 0; i < enemyCount; i++) {
    const x = Phaser.Math.Between(50, 750);

    let type;
    const rand = Phaser.Math.Between(1, 3);
    if (rand === 1) type = 'normal';
    else if (rand === 2) type = 'fast';
    else type = 'jumper';

    const enemy = new Enemy(this, x, 0, type);
    enemies.add(enemy);
  }
}

function hitEnemy(player, enemy) {
  alert('ضربك عدو! أعد المحاولة.');
  level = 1;
  this.scene.restart();
}

function nextLevel() {
  level++;
  if (level > maxLevel) {
    alert("لقد أكملت اللعبة! تهانينا!");
    level = maxLevel;
    return;
  }
  startLevel.call(this);

  if (level === 155) {
    alert("مبروك وصلت المستوى 155! ارسل بياناتك لاستلام 50 ج.");
  }
}

function updateCoinsDisplay() {
  document.getElementById('coinsCount').innerText = `العملات: ${coins}`;
}

function addCoins(amount) {
  coins += amount;
  localStorage.setItem('coins', coins);
  updateCoinsDisplay();
}
