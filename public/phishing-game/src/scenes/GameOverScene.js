// ============================================================
//  src/scenes/GameOverScene.js  –  Results Screen
//  Security Awareness Training Game  |  Phaser 3
//
//  SAGP Integration:
//    - Shows ONLY pass/fail + training recommendation to employee
//    - Score, accuracy, per-email breakdown, response times are
//      sent to the parent window via postMessage for DB storage
//    - Admin can view all metrics via Supabase — employee cannot
// ============================================================

export default class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
  }

  init(data) {
    this.sessionData = data.sessionData || {};
    this.won         = data.won         || false;
    this.playerName  = data.playerName  || 'Agent';
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    this._buildBackground(W, H);
    this.scrollSpeeds = { far: 0.04, mid: 0.10, fg: 0.22 };
    this.cameras.main.fadeIn(700, 0, 0, 0);

    // ── Play result music (win only) ──────────────────────
    if (this.won) {
      this.sound.add('winMusic', { loop: false, volume: 0.5 }).play();
    }

    // ── Character ─────────────────────────────────────────
    this.character = this.add.sprite(W - 90, H - 28, 'character')
      .setScale(2.2).setOrigin(0.5, 1).setDepth(12);

    this.character.on('animationcomplete', (anim) => {
      if (anim.key === 'spell' || anim.key === 'cast') this.character.play('idle');
      else if (anim.key === 'death') this.character.stop();
    });

    if (this.won) {
      this.character.play('spell');
    } else {
      this.character.play('death');
    }

    // ── Advisor NPC ───────────────────────────────────────
    const advisorIdx = Phaser.Math.Between(1, 4);
    this.add.image(70, H - 55, `sprite${advisorIdx}${this.won ? 'happy' : 'sad'}`)
      .setScale(0.75).setDepth(14);

    // ── Result panel (pass/fail only) ─────────────────────
    this._buildResultPanel(W, H);

    // ── Send data to parent window for DB storage ─────────
    //    Done immediately (non-blocking) — the DB write is
    //    handled by the Next.js parent page, not the game
    this._postResultToParent();
  }

  update() {
    if (!this.cloudsFar) return;
    this.cloudsFar.tilePositionX -= this.scrollSpeeds.far;
    this.cloudsMid.tilePositionX -= this.scrollSpeeds.mid;
    this.cloudsFg.tilePositionX  -= this.scrollSpeeds.fg;
  }

  // ----------------------------------------------------------
  //  Send full session data to parent (Next.js frame) for DB
  // ----------------------------------------------------------
  _postResultToParent() {
    try {
      window.parent.postMessage(
        {
          type:        'GAME_COMPLETE',
          won:         this.won,
          sessionData: this.sessionData,
        },
        window.location.origin   // same-origin only
      );
    } catch (e) {
      // Standalone mode — no parent to message, that's fine
      console.log('[GameOverScene] No parent frame to notify (standalone mode)');
    }
  }

  // ----------------------------------------------------------
  //  Result panel — pass/fail + recommendation ONLY
  // ----------------------------------------------------------
  _buildResultPanel(W, H) {
    const won    = this.won;
    const name   = this.playerName;

    const bannerColor = won ? '#22cc66' : '#cc3333';
    const bannerBg    = won ? '#0a2e14' : '#2e0a0a';
    const bannerText  = won ? '🏆  MISSION COMPLETE!'   : '💀  MISSION FAILED';
    const statusText  = won ? '✓  Cleared'              : '⚠  Retraining Required';
    const statusColor = won ? '#22cc66'                  : '#ff6666';
    const bodyText    = won
      ? `Well done, ${name}! You demonstrated strong phishing awareness. No additional training is required at this time.`
      : `${name}, you fell for too many phishing emails. Please review the training materials and try again — your organisation's security depends on your vigilance!`;

    const panelHTML = `
      <div id="go-panel" style="
        width: 480px;
        background: rgba(6,14,28,0.97);
        border: 1.5px solid #2a5070;
        border-radius: 14px;
        font-family: 'Segoe UI', Arial, sans-serif;
        color: #c8dde8;
        box-shadow: 0 0 60px rgba(0,0,0,0.8);
        overflow: hidden;
      ">
        <!-- Banner -->
        <div style="
          background: ${bannerBg};
          border-bottom: 1.5px solid ${bannerColor}44;
          padding: 22px 28px 18px;
          text-align: center;
        ">
          <div style="font-size:24px; font-weight:bold; color:${bannerColor}; letter-spacing:1px;">
            ${bannerText}
          </div>
        </div>

        <!-- Status pill -->
        <div style="text-align:center; padding:22px 28px 0;">
          <span style="
            display:inline-block; padding:8px 24px;
            border-radius:999px; border:1.5px solid ${bannerColor}66;
            background:${bannerBg}; color:${statusColor};
            font-size:18px; font-weight:bold; letter-spacing:0.5px;
          ">${statusText}</span>
        </div>

        <!-- Message -->
        <div style="padding:18px 28px 8px; font-size:13px; color:#9ab8cc; line-height:1.7; text-align:center;">
          ${bodyText}
        </div>

        <!-- Buttons -->
        <div style="padding:16px 28px 22px; display:flex; gap:12px; justify-content:center;">
          <button id="tryAgainBtn" style="
            flex:1; max-width:180px; padding:12px;
            background: linear-gradient(135deg,#1a3d5e,#0d2a4a);
            color:#ffffff; border:1.5px solid #4a9fd4; border-radius:8px;
            font-size:13px; font-family:'Segoe UI',Arial,sans-serif;
            font-weight:bold; cursor:pointer; letter-spacing:0.5px;
          ">▶  Play Again</button>
          <button id="returnBtn" style="
            flex:1; max-width:180px; padding:12px;
            background: linear-gradient(135deg,#1a3d14,#0d2a0a);
            color:#ffffff; border:1.5px solid #4a9fd4; border-radius:8px;
            font-size:13px; font-family:'Segoe UI',Arial,sans-serif;
            font-weight:bold; cursor:pointer; letter-spacing:0.5px;
          ">← Back to Training</button>
        </div>
      </div>
    `;

    this.domPanel = this.add.dom(W / 2 - 30, H / 2).createFromHTML(panelHTML);
    this.domPanel.setDepth(30).setAlpha(0);
    this.tweens.add({ targets: this.domPanel, alpha: 1, duration: 600, delay: 300 });

    this.domPanel.addListener('click');
    this.domPanel.on('click', (e) => {
      if (e.target.id === 'tryAgainBtn') {
        this._tryAgain();
      } else if (e.target.id === 'returnBtn') {
        this._returnToDashboard();
      }
    });
  }

  // ----------------------------------------------------------
  //  Play Again — restart InboxScene with same player name
  // ----------------------------------------------------------
  _tryAgain() {
    if (this.domPanel) this.domPanel.destroy();
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('Start');
    });
  }

  // ----------------------------------------------------------
  //  Return to dashboard — tell parent frame to navigate
  // ----------------------------------------------------------
  _returnToDashboard() {
    try {
      window.parent.postMessage({ type: 'RETURN_TO_GAMES' }, window.location.origin);
    } catch {
      // Standalone — just go to Start
      this._tryAgain();
    }
  }

  // ----------------------------------------------------------
  //  Background
  // ----------------------------------------------------------
  _buildBackground(W, H) {
    this.add.tileSprite(0, 0, W, H, 'sky').setOrigin(0, 0).setScrollFactor(0);
    this.add.tileSprite(0, 0, W, H, 'bg_dark').setOrigin(0, 0).setAlpha(0.35).setScrollFactor(0);
    this.cloudsFar = this.add.tileSprite(0, 0, W, H, 'clouds_far').setOrigin(0, 0).setScrollFactor(0);
    this.cloudsMid = this.add.tileSprite(0, H * 0.18, W, H * 0.65, 'clouds_mid').setOrigin(0, 0).setScrollFactor(0);
    this.cloudsFg  = this.add.tileSprite(0, H - 185, W, 225, 'clouds_fg').setOrigin(0, 0).setScrollFactor(0);
  }
}
