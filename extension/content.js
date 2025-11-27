(async () => {
    const src = chrome.runtime.getURL('ui.js');
    const { UI } = await import(src);

    console.log("🚀 RedLantern: Loaded (Screenshot Fix)");

    // --- HELPER: Find the Run Button based on your Screenshot ---
    function getRunButton(target) {
        // 1. If we clicked something, check if it's inside the run button
        if (target) {
            const btn = target.closest('button');
            // Check specific attributes from your screenshot
            if (btn) {
                if (btn.getAttribute('aria-label') === 'Run') return btn;
                if (btn.classList.contains('run-button')) return btn;
                if (btn.type === 'submit') return btn; // AI Studio uses submit types
            }
        }

        // 2. Fallback: Search the whole document for the exact button
        return document.querySelector('button[aria-label="Run"]') || 
               document.querySelector('button.run-button') ||
               document.querySelector('button[type="submit"]');
    }

    // --- MAIN LOGIC ---
    async function handleOptimization(event, triggerType) {
        // 1. LOGGING: Let's see if this triggers
        console.log(`⚡ RedLantern Triggered via: ${triggerType}`);

        const settings = await chrome.storage.local.get(['isEnabled']);
        if (settings.isEnabled === false) {
            console.log("❌ Extension is disabled in popup");
            return;
        }

        // 2. Find Textarea (AI Studio usually uses textarea, but we check carefully)
        const textarea = document.querySelector('textarea') || 
                         document.querySelector('[contenteditable="true"]'); // Fallback for rich text divs

        if (!textarea) {
            console.error("❌ Could not find prompt box!");
            return;
        }

        const originalText = textarea.value || textarea.innerText;
        if (!originalText || originalText.trim() === "") {
            console.log("❌ Prompt is empty, ignoring.");
            return;
        }

        // 3. Stop the Google Run Event
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();

        console.log("✅ Event stopped. Starting optimization...");
        UI.showBadge("🐍 Optimizing...", "loading");

        try {
            // 4. Send to Python
            const response = await fetch('http://127.0.0.1:5000/translate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: originalText })
            });

            if (!response.ok) throw new Error("Server Error");
            const data = await response.json();

            const suffix = "";
            const finalText = data.translated + suffix;

            // 5. Update Text (Handle both Textarea and Divs)
            if (textarea.tagName === 'TEXTAREA') {
                const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
                nativeInputValueSetter.call(textarea, finalText);
                textarea.dispatchEvent(new Event('input', { bubbles: true }));
            } else {
                textarea.innerText = finalText; // For contenteditable divs
            }

            // 6. Update Stats
            const validSavings = Math.max(0, originalText.length - data.translated.length); // Don't count suffix in savings math
            chrome.storage.local.get(['totalCharsSaved'], (res) => {
                const current = parseInt(res.totalCharsSaved) || 0;
                chrome.storage.local.set({ totalCharsSaved: current + validSavings });
            });

            // UI
            const percent = Math.round((1 - (data.translated.length / originalText.length)) * 100);
            UI.hideBadge();
            UI.showStats(originalText.length, data.translated.length, percent);

            // 7. AUTO-RUN
            const btnToClick = getRunButton(null); // Search fresh

            if (btnToClick) {
                console.log("⚡ Found button, clicking...", btnToClick);
                btnToClick.dataset.redlanternBypass = "true";
                btnToClick.click();
                setTimeout(() => delete btnToClick.dataset.redlanternBypass, 1000);
            } else {
                console.error("⚠️ Could not find button to auto-click");
                UI.showBadge("Translated (Click Run Manually)", "error");
            }

        } catch (err) {
            console.error(err);
            UI.showBadge("❌ Error (Check Console)", "error");
            setTimeout(UI.hideBadge, 4000);
        }
    }

    // --- EVENT LISTENERS (CAPTURE PHASE) ---

    // 1. Click Listener
    window.addEventListener('click', (e) => {
        const target = e.target;
        
        // Check if we clicked the Run button (or inside it)
        const btn = getRunButton(target);

        if (btn) {
            // Check bypass flag
            if (btn.dataset.redlanternBypass === "true") return;

            // Only run if button is NOT disabled
            if (btn.hasAttribute('disabled') || btn.getAttribute('aria-disabled') === 'true') {
                console.log("⚠️ Button is disabled, ignoring click.");
                return;
            }

            handleOptimization(e, 'Click');
        }
    }, true); // True = Capture phase (Run before Google's code)

    // 2. Keyboard Listener (Ctrl+Enter)
    window.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            // Only capture if we are inside the text box
            const active = document.activeElement;
            if (active && (active.tagName === 'TEXTAREA' || active.getAttribute('contenteditable') === 'true')) {
                handleOptimization(e, 'Ctrl+Enter');
            }
        }
    }, true);

})();