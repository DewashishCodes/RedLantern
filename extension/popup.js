document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('toggle');
    const totalSavedEl = document.getElementById('totalSaved');

    // 1. Load Saved Settings
    chrome.storage.local.get(['isEnabled', 'totalCharsSaved'], (result) => {
        toggle.checked = result.isEnabled !== false;
        
        // Ensure it's a number
        const num = parseInt(result.totalCharsSaved) || 0;
        totalSavedEl.innerText = num.toLocaleString();
    });

    // 2. Handle Toggle
    toggle.addEventListener('change', () => {
        chrome.storage.local.set({ isEnabled: toggle.checked });
    });

    // 3. Live Updates
    chrome.storage.onChanged.addListener((changes) => {
        if (changes.totalCharsSaved) {
            const num = parseInt(changes.totalCharsSaved.newValue) || 0;
            totalSavedEl.innerText = num.toLocaleString();
        }
    });
});