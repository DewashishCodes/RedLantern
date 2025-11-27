// Inject styles
const style = document.createElement('style');
style.textContent = `
  .rl-badge {
    position: fixed; z-index: 9999; padding: 8px 12px; border-radius: 6px;
    font-family: sans-serif; font-size: 13px; font-weight: bold;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15); pointer-events: none;
    transition: opacity 0.3s; bottom: 80px; right: 20px;
  }
  .rl-loading { background: #2563eb; color: white; }
  .rl-error { background: #ef4444; color: white; }

  /* New Top Bar */
  .rl-top-bar {
    position: fixed; top: 0; left: 0; width: 100%;
    background: #1e1e1e; color: #e0e0e0;
    border-bottom: 2px solid #10b981;
    padding: 12px 0; z-index: 10000;
    font-family: 'Roboto', sans-serif; font-size: 14px;
    display: flex; justify-content: center; gap: 30px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.3);
    animation: slideDown 0.4s ease-out;
  }
  .rl-stat { font-weight: bold; color: white; }
  .rl-highlight { color: #10b981; font-weight: bold; }

  @keyframes slideDown {
    from { transform: translateY(-100%); }
    to { transform: translateY(0); }
  }
`;
document.head.appendChild(style);

export const UI = {
    showBadge: (text, type = 'loading') => {
        const old = document.querySelector('.rl-badge');
        if (old) old.remove();
        const badge = document.createElement('div');
        badge.className = `rl-badge rl-${type}`;
        badge.innerText = text;
        document.body.appendChild(badge);
    },

    showStats: (orig, opt, saved) => {
        const old = document.querySelector('.rl-top-bar');
        if (old) old.remove();

        const bar = document.createElement('div');
        bar.className = 'rl-top-bar';
        bar.innerHTML = `
            <span>Input: <span class="rl-stat">${orig}</span> chars</span>
            <span>Optimized: <span class="rl-stat">${opt}</span> chars</span>
            <span class="rl-highlight">⚡ Tokens Saved: ~${saved}%</span>
        `;
        document.body.appendChild(bar);

        // Hide after 8 seconds
        setTimeout(() => {
            bar.style.opacity = '0';
            setTimeout(() => bar.remove(), 500);
        }, 8000);
    },

    hideBadge: () => {
        const b = document.querySelector('.rl-badge');
        if(b) b.remove();
    }
};