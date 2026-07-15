document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // DOM Elements
    // ==========================================
    
    // Header & Navigation
    const readingProgress = document.getElementById('reading-progress');
    
    // Article Container
    const articleContent = document.getElementById('article-content');
    
    // Floating Settings Controls
    const settingsWidget = document.getElementById('settings-widget');
    const floatingBtn = document.getElementById('floating-settings-btn');
    const settingsPopover = document.getElementById('settings-popover');
    
    // Customize Option Buttons
    const themeButtons = document.querySelectorAll('.theme-btn');
    const fontButtons = document.querySelectorAll('[data-font]');
    const widthButtons = document.querySelectorAll('[data-width]');
    const spacingButtons = document.querySelectorAll('[data-spacing]');
    
    // Font Size Selectors
    const decreaseSizeBtn = document.getElementById('decrease-size');
    const increaseSizeBtn = document.getElementById('increase-size');
    const sizeLabel = document.getElementById('size-label');

    // ==========================================
    // State & Constants
    // ==========================================
    const fontSizes = [
        { class: 'size-small', label: 'Small' },
        { class: 'size-medium', label: 'Medium' },
        { class: 'size-large', label: 'Large' },
        { class: 'size-xlarge', label: 'Extra Large' }
    ];
    let currentSizeIndex = 1; // Default to 'Medium'

    // ==========================================
    // 1. Load User Preferences
    // ==========================================
    initPreferences();

    async function initPreferences() {
        const prefs = await apiGetPreferences('focusread-');
        
        // Theme load
        setTheme(prefs.theme || 'theme-light');

        // Font load
        setFont(prefs.fontFamily || 'font-serif');

        // Font Size load
        if (prefs.fontSize !== undefined && prefs.fontSize !== null) {
            currentSizeIndex = parseInt(prefs.fontSize, 10);
            if (isNaN(currentSizeIndex)) currentSizeIndex = 1;
        } else {
            currentSizeIndex = 1;
        }
        setFontSize(currentSizeIndex);

        // Column Width load
        setColumnWidth(prefs.contentWidth || 'width-medium');

        // Spacing load
        setLineSpacing(prefs.lineSpacing || 'spacing-comfortable');

        // Restore reading progress from history if logged in
        if (isAuthenticated()) {
            try {
                const history = await apiGetHistory();
                const matched = history.find(h => h.url === window.location.href);
                if (matched && matched.progress > 0) {
                    setTimeout(() => {
                        const totalScrollable = document.documentElement.scrollHeight - window.innerHeight;
                        if (totalScrollable > 0) {
                            window.scrollTo(0, (matched.progress / 100) * totalScrollable);
                        }
                    }, 100); // Small delay to let fonts and DOM settle
                }
            } catch (err) {
                console.warn('Could not restore scroll progress:', err);
            }
        }
    }

    // ==========================================
    // 2. Settings Popover Toggle
    // ==========================================
    floatingBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = settingsPopover.style.display === 'flex';
        settingsPopover.style.display = isOpen ? 'none' : 'flex';
        floatingBtn.setAttribute('aria-expanded', !isOpen);
    });

    // Close popover when clicking outside the settings widget
    document.addEventListener('click', (e) => {
        if (!settingsWidget.contains(e.target)) {
            settingsPopover.style.display = 'none';
            floatingBtn.setAttribute('aria-expanded', 'false');
        }
    });

    // Close popover on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            settingsPopover.style.display = 'none';
            floatingBtn.setAttribute('aria-expanded', 'false');
        }
    });

    // ==========================================
    // 3. Theme Controls Handler
    // ==========================================
    themeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.getAttribute('data-theme');
            setTheme(theme);
            apiSavePreference({ theme }, 'focusread-');
        });
    });

    function setTheme(themeClass) {
        document.body.className = '';
        document.body.classList.add(themeClass);

        themeButtons.forEach(btn => {
            if (btn.getAttribute('data-theme') === themeClass) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // ==========================================
    // 4. Font Family Controls Handler
    // ==========================================
    fontButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const font = btn.getAttribute('data-font');
            setFont(font);
            apiSavePreference({ fontFamily: font }, 'focusread-');
        });
    });

    function setFont(fontClass) {
        articleContent.classList.remove('font-serif', 'font-sans', 'font-mono');
        articleContent.classList.add(fontClass);

        fontButtons.forEach(btn => {
            if (btn.getAttribute('data-font') === fontClass) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // ==========================================
    // 5. Font Size Controls Handler
    // ==========================================
    decreaseSizeBtn.addEventListener('click', () => {
        if (currentSizeIndex > 0) {
            currentSizeIndex--;
            setFontSize(currentSizeIndex);
            apiSavePreference({ fontSize: currentSizeIndex.toString() }, 'focusread-');
        }
    });

    increaseSizeBtn.addEventListener('click', () => {
        if (currentSizeIndex < fontSizes.length - 1) {
            currentSizeIndex++;
            setFontSize(currentSizeIndex);
            apiSavePreference({ fontSize: currentSizeIndex.toString() }, 'focusread-');
        }
    });

    function setFontSize(index) {
        // Reset classes
        fontSizes.forEach(f => articleContent.classList.remove(f.class));
        
        // Add new class
        const selectedSize = fontSizes[index];
        articleContent.classList.add(selectedSize.class);
        
        // Update label
        sizeLabel.textContent = selectedSize.label;

        // Toggle disabled states
        decreaseSizeBtn.style.opacity = index === 0 ? '0.4' : '1';
        decreaseSizeBtn.style.cursor = index === 0 ? 'not-allowed' : 'pointer';
        
        increaseSizeBtn.style.opacity = index === fontSizes.length - 1 ? '0.4' : '1';
        increaseSizeBtn.style.cursor = index === fontSizes.length - 1 ? 'not-allowed' : 'pointer';
    }

    // ==========================================
    // 6. Column Width Controls Handler
    // ==========================================
    widthButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const width = btn.getAttribute('data-width');
            setColumnWidth(width);
            apiSavePreference({ contentWidth: width }, 'focusread-');
        });
    });

    function setColumnWidth(widthClass) {
        articleContent.classList.remove('width-narrow', 'width-medium', 'width-wide');
        articleContent.classList.add(widthClass);

        widthButtons.forEach(btn => {
            if (btn.getAttribute('data-width') === widthClass) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // ==========================================
    // 7. Line Spacing Controls Handler
    // ==========================================
    spacingButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const spacing = btn.getAttribute('data-spacing');
            setLineSpacing(spacing);
            apiSavePreference({ lineSpacing: spacing }, 'focusread-');
        });
    });

    function setLineSpacing(spacingClass) {
        articleContent.classList.remove('spacing-tight', 'spacing-comfortable', 'spacing-loose');
        articleContent.classList.add(spacingClass);

        spacingButtons.forEach(btn => {
            if (btn.getAttribute('data-spacing') === spacingClass) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // ==========================================
    // 8. Scroll Progress Handler
    // ==========================================
    let progressSaveTimeout = null;
    function updateScrollProgress() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight;
        const clientHeight = window.innerHeight;
        
        const totalScrollable = scrollHeight - clientHeight;
        let percentage = 0;
        
        if (totalScrollable > 0) {
            percentage = Math.min(100, Math.max(0, (scrollTop / totalScrollable) * 100));
            readingProgress.style.width = `${percentage}%`;
        } else {
            readingProgress.style.width = '0%';
        }

        // Sync scroll progress to DB (throttled to once every 1.5 seconds)
        if (totalScrollable > 0 && isAuthenticated()) {
            if (!progressSaveTimeout) {
                progressSaveTimeout = setTimeout(() => {
                    const articleTitleEl = document.querySelector('.article-title');
                    const articleTitle = articleTitleEl ? articleTitleEl.textContent.trim() : 'Cognitive Load Theory';
                    const articleDomain = 'focusread.edu';
                    apiSaveProgress(window.location.href, articleTitle, articleDomain, percentage);
                    progressSaveTimeout = null;
                }, 1500);
            }
        }
    }

    window.addEventListener('scroll', updateScrollProgress);
    window.addEventListener('resize', updateScrollProgress);
    
    // Run initial progress calculation
    updateScrollProgress();
});
