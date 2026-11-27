// HUD and menus for Gobble Getaway: the in-play bar (score, distance,
// lives, stage, farmer threat) and the title, pause and end screens.
import { VIEW_W, VIEW_H, GOAL_DISTANCE } from './config.js';

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || 'rgba(43,26,14,0.82)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = '#f1c40f';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export class Hud {
  drawBar(ctx, state) {
    const { score, distance, lives, stage, threat } = state;
    ctx.fillStyle = 'rgba(43,26,14,0.85)';
    ctx.fillRect(0, 0, VIEW_W, 52);
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SCORE ' + score, 16, 33);
    // Distance progress bar to the forest gate.
    const bw = 260;
    const bx = 300;
    ctx.fillStyle = '#5d3413';
    ctx.fillRect(bx, 18, bw, 16);
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(bx, 18, bw * Math.min(1, distance / GOAL_DISTANCE), 16);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(Math.floor(distance) + 'm / ' + GOAL_DISTANCE + 'm  ' + stage.name, bx, 46);
    // Lives as hearts.
    ctx.textAlign = 'left';
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
      const hx = 620 + i * 34;
      ctx.beginPath();
      ctx.arc(hx, 26, 9, 0, Math.PI * 2);
      ctx.arc(hx + 12, 26, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hx - 8, 30); ctx.lineTo(hx + 20, 30); ctx.lineTo(hx + 6, 44);
      ctx.closePath(); ctx.fill();
    }
    // Farmer threat meter.
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('FARMER', 740, 22);
    ctx.fillStyle = '#5d3413';
    ctx.fillRect(740, 28, 150, 12);
    ctx.fillStyle = threat > 0.65 ? '#e74c3c' : '#f39c12';
    ctx.fillRect(740, 28, 150 * threat, 12);
    if (threat > 0.65) {
      ctx.fillStyle = '#e74c3c';
      ctx.font = 'bold 18px sans-serif';
      ctx.strokeStyle = 'rgba(0,0,0,0.7)';
      ctx.lineWidth = 4;
      ctx.strokeText('HE IS CLOSE!', 740, 78);
      ctx.fillText('HE IS CLOSE!', 740, 78);
    }
  }

  drawTitle(ctx, drawTurkey) {
    ctx.fillStyle = 'rgba(43,26,14,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    panel(ctx, 130, 30, 700, 480, 'rgba(43,26,14,0.92)');
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOBBLE', VIEW_W / 2, 128);
    ctx.fillStyle = '#e67e22';
    ctx.fillText('GETAWAY', VIEW_W / 2, 193);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('The Great Thanksgiving Escape', VIEW_W / 2, 230);
    drawTurkey(ctx, 480, 305, 0.6, { always: true });
    ctx.fillStyle = '#fdebd0';
    ctx.font = '18px sans-serif';
    ctx.fillText('Thanksgiving is coming — and you are the main course!', VIEW_W / 2, 388);
    ctx.fillText('Outrun the farmer, dodge the oven and the carving knife,', VIEW_W / 2, 413);
    ctx.fillText('grab corn, hide in haystacks, and reach the forest 1200m away.', VIEW_W / 2, 438);
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Arrows / WASD move  •  SPACE or CLICK jump  •  H hide  •  P pause', VIEW_W / 2, 468);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Press ENTER or CLICK to start', VIEW_W / 2, 498);
  }

  drawPaused(ctx) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW_W / 2, VIEW_H / 2);
    ctx.font = '20px sans-serif';
    ctx.fillText('Press P or click to keep running', VIEW_W / 2, VIEW_H / 2 + 40);
  }

  drawEnd(ctx, won, state, drawTurkey) {
    ctx.fillStyle = 'rgba(43,26,14,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    panel(ctx, 180, 70, 600, 400, 'rgba(43,26,14,0.94)');
    ctx.textAlign = 'center';
    if (won) {
      ctx.fillStyle = '#27ae60';
      ctx.font = 'bold 56px sans-serif';
      ctx.fillText('ESCAPED!', VIEW_W / 2, 160);
      ctx.fillStyle = '#fff';
      ctx.font = '22px sans-serif';
      ctx.fillText('You made it to the forest. No Thanksgiving dinner today!', VIEW_W / 2, 200);
    } else {
      ctx.fillStyle = '#e74c3c';
      ctx.font = 'bold 56px sans-serif';
      ctx.fillText('CAUGHT!', VIEW_W / 2, 160);
      ctx.fillStyle = '#fff';
      ctx.font = '22px sans-serif';
      ctx.fillText('The farmer got you... but a turkey never gives up.', VIEW_W / 2, 200);
    }
    drawTurkey(ctx, 480, 300, 0.6, { always: true, worried: !won });
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('SCORE ' + state.score + '   •   DISTANCE ' + Math.floor(state.distance) + 'm', VIEW_W / 2, 390);
    ctx.fillStyle = '#fff';
    ctx.font = '20px sans-serif';
    ctx.fillText('Corn eaten: ' + state.corn + '   •   Best stage: ' + state.stage.name, VIEW_W / 2, 424);
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('Press R or CLICK to run again', VIEW_W / 2, 460 - 8);
  }

  toast(ctx, text, alpha) {
    if (!text || alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 5;
    ctx.strokeText(text, VIEW_W / 2, 120);
    ctx.fillText(text, VIEW_W / 2, 120);
    ctx.restore();
  }
}
