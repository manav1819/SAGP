// ============================================================
//  src/scenes/Start.js  –  Security Awareness Training Game
//  Phaser 3  |  Title / Boot Scene
//
//  SAGP Integration:
//    If URL params contain ?playerName=... the scene skips
//    the name-entry form and launches InboxScene immediately.
// ============================================================

export default class Start extends Phaser.Scene {
  constructor() {
    super({ key: 'Start' });
  }

  // ----------------------------------------------------------
  //  PRELOAD
  // ----------------------------------------------------------
  preload() {
    this._buildLoadingBar();

    this.load.image('sky',        'assets/Clouds 5/1.png');
    this.load.image('bg_dark',    'assets/Clouds 5/2.png');
    this.load.image('clouds_far', 'assets/Clouds 5/3.png');
    this.load.image('clouds_mid', 'assets/Clouds 5/4.png');
    this.load.image('clouds_fg',  'assets/Clouds 5/5.png');

    this.load.spritesheet('character', 'assets/Character 9.png', {
      frameWidth:  64,
      frameHeight: 64,
    });

    for (let i = 1; i <= 4; i++) {
      this.load.image(`sprite${i}happy`, `assets/sprite${i} happy.png`);
      this.load.image(`sprite${i}angry`, `assets/sprite${i} angry.png`);
      this.load.image(`sprite${i}sad`,   `assets/sprite${i} sad.png`);
    }

    this.load.json('emails', 'assets/emails.json');

    this.load.audio('menuMusic',    'assets/music/Music/MP3/Main_theme_prison_loopable.mp3');
    this.load.audio('gameMusic',    'assets/music/Music/MP3/Alternative_theme_prison.mp3');
    this.load.audio('winMusic',     'assets/music/Music/MP3/Prisoners_escape_theme.mp3');
    this.load.audio('sfxEmailOpen', 'assets/music/Sounds/Prison_cell_open.wav');
    this.load.audio('sfxCorrect',   'assets/music/Sounds/Laser.wav');
    this.load.audio('sfxWrong',     'assets/music/Sounds/Trap_electric_shock.wav');
    this.load.audio('sfxHurt',      'assets/music/Sounds/Blood_1.wav');
    this.load.audio('sfxDeath',     'assets/music/Sounds/Prison_buzzer.wav');
    this.load.audio('sfxGlitch',    'assets/music/Sounds/Glitch.wav');
    this.load.audio('sfxPunch',     'assets/music/Sounds/Punch_with_electricity.wav');
    this.load.audio('sfxAlarm',     'assets/music/Sounds/Alarm_loopable.wav');
  }

  // ----------------------------------------------------------
  //  CREATE
  // ----------------------------------------------------------
  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    // ── Read URL params injected by the SAGP platform ──────
    const params     = new URLSearchParams(window.location.search);
    const urlName    = params.get('playerName');
    const sessionRef = params.get('sessionRef') || '';

    // Store globally so InboxScene / GameOverScene can read them
    window.SAGP_CONFIG = {
      playerName: urlName || '',
      sessionRef: sessionRef,
      embedded:   !!urlName,
    };

    this._buildBackground(W, H);
    this._registerAnims();

    this.character = this.add.sprite(W * 0.5, H - 160, 'character')
      .setScale(2.5)
      .setOrigin(0.5, 1)
      .setDepth(10);
    this.character.play('idle');

    this.scrollSpeeds = { far: 0.08, mid: 0.22, fg: 0.55 };

    this.menuMusic = this.sound.add('menuMusic', { loop: true, volume: 0.45 });
    this.menuMusic.play();

    if (window.SAGP_CONFIG.embedded) {
      this._buildEmbeddedHUD(W, H, window.SAGP_CONFIG.playerName);
    } else {
      this._buildHUD(W, H);
    }
  }

  // ----------------------------------------------------------
  //  UPDATE
  // ----------------------------------------------------------
  update() {
    this.cloudsFar.tilePositionX -= this.scrollSpeeds.far;
    this.cloudsMid.tilePositionX -= this.scrollSpeeds.mid;
    this.cloudsFg.tilePositionX  -= this.scrollSpeeds.fg;
  }

  // ----------------------------------------------------------
  //  Loading bar
  // ----------------------------------------------------------
  _buildLoadingBar() {
    const W = this.scale.width;
    const H = this.scale.height;

    const box = this.add.graphics();
    const bar = this.add.graphics();

    box.fillStyle(0x0a1628, 0.9);
    box.fillRect(W * 0.25, H * 0.44, W * 0.5, 34);
    box.lineStyle(1, 0x4a9fd4, 0.8);
    box.strokeRect(W * 0.25, H * 0.44, W * 0.5, 34);

    this.add.text(W * 0.5, H * 0.38, '🔐 Loading Security Training...', {
      fontFamily: '"Segoe UI", Arial, sans-serif',
      fontSize: '16px', color: '#82bde0',
    }).setOrigin(0.5);

    this.load.on('progress', (v) => {
      bar.clear();
      bar.fillStyle(0x4a9fd4, 1);
      bar.fillRect(W * 0.25 + 2, H * 0.44 + 2, (W * 0.5 - 4) * v, 30);
    });
    this.load.on('complete', () => { bar.destroy(); box.destroy(); });
  }

  // ----------------------------------------------------------
  //  Background layers
  // ----------------------------------------------------------
  _buildBackground(W, H) {
    this.add.tileSprite(0, 0, W, H, 'sky').setOrigin(0, 0).setScrollFactor(0);
    this.add.tileSprite(0, 0, W, H, 'bg_dark').setOrigin(0, 0).setAlpha(0.18).setScrollFactor(0);
    this.cloudsFar = this.add.tileSprite(0, 0, W, H, 'clouds_far').setOrigin(0, 0).setScrollFactor(0);
    this.cloudsMid = this.add.tileSprite(0, H * 0.18, W, H * 0.65, 'clouds_mid').setOrigin(0, 0).setScrollFactor(0);
    this.cloudsFg  = this.add.tileSprite(0, H - 185, W, 225, 'clouds_fg').setOrigin(0, 0).setScrollFactor(0);
  }

  // ----------------------------------------------------------
  //  Register character animations
  // ----------------------------------------------------------
  _registerAnims() {
    if (this.anims.exists('idle')) return;
    const a   = this.anims;
    const row = (r, c0, c1) =>
      a.generateFrameNumbers('character', { start: r * 12 + c0, end: r * 12 + c1 });

    a.create({ key: 'idle',         frames: row(0, 0, 3),                                  frameRate: 6,  repeat: -1 });
    a.create({ key: 'walk_down',    frames: row(1, 0, 3),                                  frameRate: 8,  repeat: -1 });
    a.create({ key: 'walk_left',    frames: row(2, 0, 5),                                  frameRate: 8,  repeat: -1 });
    a.create({ key: 'walk_right',   frames: row(3, 0, 5),                                  frameRate: 8,  repeat: -1 });
    a.create({ key: 'walk_up',      frames: [...row(4, 0, 2), ...row(5, 0, 3)],            frameRate: 8,  repeat: -1 });
    a.create({ key: 'attack',       frames: row(6, 0, 7),                                  frameRate: 12, repeat: 0  });
    a.create({ key: 'attack_heavy', frames: row(7, 0, 8),                                  frameRate: 10, repeat: 0  });
    a.create({ key: 'hurt',         frames: row(8, 0, 8),                                  frameRate: 10, repeat: 0  });
    a.create({ key: 'death',        frames: a.generateFrameNumbers('character', { start: 9 * 12 + 5, end: 9 * 12 + 11 }), frameRate: 8, repeat: 0 });
    a.create({ key: 'cast',         frames: row(10, 0, 7),                                 frameRate: 8,  repeat: 0  });
    a.create({ key: 'spell',        frames: [...row(19, 0, 9), ...row(20, 0, 11), ...row(21, 0, 9)], frameRate: 12, repeat: 0 });
  }

  // ----------------------------------------------------------
  //  EMBEDDED HUD (platform mode — skip name form)
  // ----------------------------------------------------------
  _buildEmbeddedHUD(W, H, playerName) {
    const g = this.add.graphics().setDepth(20);
    g.fillStyle(0x0a1628, 0.82);
    g.fillRoundedRect(W * 0.5 - 310, 18, 620, 130, 18);
    g.lineStyle(1.5, 0x4a9fd4, 0.55);
    g.strokeRoundedRect(W * 0.5 - 310, 18, 620, 130, 18);

    this.add.text(W * 0.5, 42, '🔐  Phishing Simulator', {
      fontFamily: '"Segoe UI", "Trebuchet MS", Arial, sans-serif',
      fontSize: '26px', fontStyle: 'bold',
      color: '#e8f4ff', stroke: '#071020', strokeThickness: 4,
    }).setOrigin(0.5, 0).setDepth(21);

    this.add.text(W * 0.5, 80, `Welcome, ${playerName}! Can you spot the phishing emails?`, {
      fontFamily: '"Segoe UI", Arial, sans-serif',
      fontSize: '13px', color: '#82bde0',
    }).setOrigin(0.5, 0).setDepth(21);

    this.add.text(W * 0.5, 104, '3 Lives  ·  10 Emails  ·  Stay alert!', {
      fontFamily: '"Courier New", monospace',
      fontSize: '11px', color: '#4a7a9a',
    }).setOrigin(0.5, 0).setDepth(21);

    const startTxt = this.add.text(W * 0.5, H - 22, '▶  CLICK  or  PRESS  SPACE  TO  BEGIN  ◀', {
      fontFamily: '"Segoe UI", Arial, sans-serif',
      fontSize: '15px', fontStyle: 'bold',
      color: '#ffffff', stroke: '#0a1628', strokeThickness: 5,
    }).setOrigin(0.5, 1).setDepth(21);

    this.tweens.add({
      targets: startTxt, alpha: 0.15, duration: 720,
      ease: 'Sine.easeInOut', yoyo: true, repeat: -1,
    });

    this._demoAnims();

    const launch = () => {
      if (this.menuMusic) this.menuMusic.stop();
      this.cameras.main.fadeOut(550, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('InboxScene', { playerName });
      });
    };

    this.input.keyboard.once('keydown-SPACE', launch);
    this.input.once('pointerdown', launch);
  }

  // ----------------------------------------------------------
  //  STANDALONE HUD (dev / demo mode — name entry form)
  // ----------------------------------------------------------
  _buildHUD(W, H) {
    const g = this.add.graphics().setDepth(20);
    g.fillStyle(0x0a1628, 0.82);
    g.fillRoundedRect(W * 0.5 - 310, 18, 620, 130, 18);
    g.lineStyle(1.5, 0x4a9fd4, 0.55);
    g.strokeRoundedRect(W * 0.5 - 310, 18, 620, 130, 18);

    this.add.text(W * 0.5, 42, '🔐  Phishing Simulator', {
      fontFamily: '"Segoe UI", "Trebuchet MS", Arial, sans-serif',
      fontSize: '26px', fontStyle: 'bold',
      color: '#e8f4ff', stroke: '#071020', strokeThickness: 4,
    }).setOrigin(0.5, 0).setDepth(21);

    this.add.text(W * 0.5, 80, 'Can you spot the phishing emails? Train your instincts!', {
      fontFamily: '"Segoe UI", Arial, sans-serif',
      fontSize: '13px', color: '#82bde0',
    }).setOrigin(0.5, 0).setDepth(21);

    this.add.text(W * 0.5, 104, '3 Lives  ·  10 Emails  ·  Speed Bonuses  ·  Streaks', {
      fontFamily: '"Courier New", monospace',
      fontSize: '11px', color: '#4a7a9a',
    }).setOrigin(0.5, 0).setDepth(21);

    const startTxt = this.add.text(W * 0.5, H - 22, '▶  PRESS  SPACE  or  CLICK  TO  BEGIN  ◀', {
      fontFamily: '"Segoe UI", Arial, sans-serif',
      fontSize: '15px', fontStyle: 'bold',
      color: '#ffffff', stroke: '#0a1628', strokeThickness: 5,
    }).setOrigin(0.5, 1).setDepth(21);

    this.tweens.add({
      targets: startTxt, alpha: 0.15, duration: 720,
      ease: 'Sine.easeInOut', yoyo: true, repeat: -1,
    });

    this._demoAnims();
    this.input.keyboard.once('keydown-SPACE', () => this._startGame());
    this.input.once('pointerdown',            () => this._startGame());
  }

  _demoAnims() {
    const seq = [
      { anim: 'idle',       dur: 2000 },
      { anim: 'walk_right', dur: 1000 },
      { anim: 'attack',     dur: 800  },
      { anim: 'cast',       dur: 900  },
      { anim: 'spell',      dur: 1600 },
      { anim: 'idle',       dur: 99999 },
    ];
    let i = 0;
    const next = () => {
      if (i >= seq.length) return;
      const { anim, dur } = seq[i++];
      this.character.play(anim);
      this.time.delayedCall(dur, next);
    };
    next();
  }

  _startGame() {
    const W = this.scale.width;
    const H = this.scale.height;

    const dimRect = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.55).setDepth(40);

    this.tweens.add({ targets: this.character, x: W * 0.15, duration: 400, ease: 'Power2' });

    const formHTML = `
      <div id="name-form" style="
        background: rgba(8,18,36,0.98); padding:36px 44px; border-radius:16px;
        border:1.5px solid #4a9fd4; text-align:center;
        font-family:'Segoe UI',Arial,sans-serif; min-width:380px;
        box-shadow:0 0 40px rgba(74,159,212,0.25);">
        <div style="font-size:32px;margin-bottom:8px;">🛡️</div>
        <h2 style="color:#e8f4ff;margin:0 0 6px;font-size:20px;letter-spacing:1px;">SECURITY TRAINING</h2>
        <p style="color:#82bde0;font-size:12px;margin:0 0 24px;">Enter your name to begin the simulation</p>
        <input id="playerNameInput" type="text" placeholder="Your name" maxlength="24" autocomplete="off"
          style="width:100%;padding:11px 16px;background:rgba(255,255,255,0.06);border:1.5px solid #4a9fd4;
          border-radius:8px;color:#fff;font-size:15px;font-family:'Segoe UI',Arial,sans-serif;
          outline:none;box-sizing:border-box;">
        <button id="beginBtn"
          style="width:100%;margin-top:14px;padding:13px;
          background:linear-gradient(135deg,#1a5276,#1a3a6b);color:#fff;
          border:1.5px solid #4a9fd4;border-radius:8px;font-size:15px;
          font-family:'Segoe UI',Arial,sans-serif;font-weight:bold;cursor:pointer;letter-spacing:1px;">
          ▶ BEGIN SIMULATION</button>
      </div>`;

    const nameForm = this.add.dom(W * 0.62, H * 0.5).createFromHTML(formHTML);
    nameForm.setDepth(50).setAlpha(0);
    this.tweens.add({ targets: nameForm, alpha: 1, y: H * 0.5 - 10, duration: 350, ease: 'Power2' });
    this.time.delayedCall(400, () => {
      const inp = nameForm.getChildByID('playerNameInput');
      if (inp) inp.focus();
    });

    const launch = () => {
      const inp  = nameForm.getChildByID('playerNameInput');
      const name = (inp ? inp.value.trim() : '') || 'Agent';
      nameForm.destroy(); dimRect.destroy();
      if (this.menuMusic) this.menuMusic.stop();
      this.cameras.main.fadeOut(550, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('InboxScene', { playerName: name });
      });
    };

    nameForm.addListener('click');
    nameForm.on('click', (e) => { if (e.target.id === 'beginBtn') launch(); });
    nameForm.addListener('keydown');
    nameForm.on('keydown', (e) => { if (e.key === 'Enter') launch(); });
  }
}
