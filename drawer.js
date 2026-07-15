document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // DOM Elements
    // ==========================================
    
    // Header & Backdrop
    const readingProgress = document.getElementById('reading-progress');
    const openDrawerBtn = document.getElementById('open-drawer-btn');
    const closeDrawerBtn = document.getElementById('close-drawer-btn');
    const drawerBackdrop = document.getElementById('drawer-backdrop');
    const settingsDrawer = document.getElementById('settings-drawer');
    
    // Reading Content Column
    const readingArticle = document.getElementById('reading-article');
    
    // Drawer Control Elements
    const themeButtons = document.querySelectorAll('[data-drawer-theme]');
    const fontFamilySelect = document.getElementById('font-family-select');
    
    // Size Slider
    const fontSizeSlider = document.getElementById('font-size-slider');
    const fontSizeVal = document.getElementById('font-size-val');
    
    // Spacing Slider
    const lineSpacingSlider = document.getElementById('line-spacing-slider');
    const lineSpacingVal = document.getElementById('line-spacing-val');
    
    // Width Slider
    const contentWidthSlider = document.getElementById('content-width-slider');
    const contentWidthVal = document.getElementById('content-width-val');
    
    // Reset Trigger
    const resetSettingsBtn = document.getElementById('reset-settings-btn');

    // ==========================================
    // Constants & Defaults
    // ==========================================
    const defaults = {
        theme: 'theme-sepia',
        fontFamily: 'font-serif',
        fontSize: '18',
        lineSpacing: '1.8',
        contentWidth: '680'
    };

    // ==========================================
    // 1. Load User Preferences
    // ==========================================
    initPreferences();

    async function initPreferences() {
        const prefs = await apiGetPreferences('drawer-');
        
        // Theme load
        setTheme(prefs.theme || defaults.theme);

        // Font family load
        setFontFamily(prefs.fontFamily || defaults.fontFamily);

        // Font size load
        setFontSize(prefs.fontSize || defaults.fontSize);

        // Line spacing load
        setLineSpacing(prefs.lineSpacing || defaults.lineSpacing);

        // Content width load
        setContentWidth(prefs.contentWidth || defaults.contentWidth);

        // Restore reading progress scroll position matching this page if logged in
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
                    }, 100);
                }
            } catch (err) {
                console.warn('Could not restore scroll progress:', err);
            }
        }
    }

    // ==========================================
    // 2. Settings Drawer Toggle Actions
    // ==========================================
    function openDrawer() {
        settingsDrawer.classList.add('open');
        drawerBackdrop.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock background scrolling
        
        // Refresh slider tracks fill when drawer opens
        updateSliderTrackFill(fontSizeSlider);
        updateSliderTrackFill(lineSpacingSlider);
        updateSliderTrackFill(contentWidthSlider);
    }

    function closeDrawer() {
        settingsDrawer.classList.remove('open');
        drawerBackdrop.classList.remove('active');
        document.body.style.overflow = ''; // Unlock background scrolling
    }

    if (openDrawerBtn) openDrawerBtn.addEventListener('click', openDrawer);
    if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);
    if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);

    // Escape Key closes drawer
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && settingsDrawer.classList.contains('open')) {
            closeDrawer();
        }
    });

    // ==========================================
    // 3. Theme Select Logic
    // ==========================================
    themeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.getAttribute('data-drawer-theme');
            setTheme(theme);
            apiSavePreference({ theme }, 'drawer-');
        });
    });

    function setTheme(themeClass) {
        document.body.className = '';
        document.body.classList.add(themeClass);

        themeButtons.forEach(btn => {
            if (btn.getAttribute('data-drawer-theme') === themeClass) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    // ==========================================
    // 4. Font Family Selector Logic
    // ==========================================
    if (fontFamilySelect) {
        fontFamilySelect.addEventListener('change', (e) => {
            const font = e.target.value;
            setFontFamily(font);
            apiSavePreference({ fontFamily: font }, 'drawer-');
        });
    }

    function setFontFamily(fontClass) {
        readingArticle.classList.remove('font-serif', 'font-sans', 'font-mono', 'font-lexend');
        readingArticle.classList.add(fontClass);
        if (fontFamilySelect) {
            fontFamilySelect.value = fontClass;
        }
    }

    // ==========================================
    // 5. Font Size Slider Logic
    // ==========================================
    if (fontSizeSlider) {
        fontSizeSlider.addEventListener('input', (e) => {
            const val = e.target.value;
            setFontSize(val);
            apiSavePreference({ fontSize: val }, 'drawer-');
        });
    }

    function setFontSize(val) {
        fontSizeVal.textContent = `${val}px`;
        readingArticle.style.fontSize = `${val}px`;
        if (fontSizeSlider) {
            fontSizeSlider.value = val;
            updateSliderTrackFill(fontSizeSlider);
        }
    }

    // ==========================================
    // 6. Line Spacing Slider Logic
    // ==========================================
    if (lineSpacingSlider) {
        lineSpacingSlider.addEventListener('input', (e) => {
            const val = e.target.value;
            setLineSpacing(val);
            apiSavePreference({ lineSpacing: val }, 'drawer-');
        });
    }

    function setLineSpacing(val) {
        lineSpacingVal.textContent = `${val}x`;
        readingArticle.style.lineHeight = val;
        if (lineSpacingSlider) {
            lineSpacingSlider.value = val;
            updateSliderTrackFill(lineSpacingSlider);
        }
    }

    // ==========================================
    // 7. Content Width Slider Logic
    // ==========================================
    if (contentWidthSlider) {
        contentWidthSlider.addEventListener('input', (e) => {
            const val = e.target.value;
            setContentWidth(val);
            apiSavePreference({ contentWidth: val }, 'drawer-');
        });
    }

    function setContentWidth(val) {
        contentWidthVal.textContent = `${val}px`;
        readingArticle.style.maxWidth = `${val}px`;
        if (contentWidthSlider) {
            contentWidthSlider.value = val;
            updateSliderTrackFill(contentWidthSlider);
        }
    }

    // Helper: Style range slider track background with colored progress fill
    function updateSliderTrackFill(slider) {
        if (!slider) return;
        const min = parseFloat(slider.min) || 0;
        const max = parseFloat(slider.max) || 100;
        const val = parseFloat(slider.value) || 0;
        
        const percentage = ((val - min) / (max - min)) * 100;
        
        // Dynamically set track fill color using custom background linear-gradients
        slider.style.background = `linear-gradient(90deg, var(--accent-color) 0%, var(--accent-color) ${percentage}%, var(--border-color) ${percentage}%, var(--border-color) 100%)`;
    }

    // ==========================================
    // 8. Reset Settings Trigger
    // ==========================================
    if (resetSettingsBtn) {
        resetSettingsBtn.addEventListener('click', () => {
            setTheme(defaults.theme);
            setFontFamily(defaults.fontFamily);
            setFontSize(defaults.fontSize);
            setLineSpacing(defaults.lineSpacing);
            setContentWidth(defaults.contentWidth);
            
            // Reset DB preferences
            apiSavePreference({
                theme: defaults.theme,
                fontFamily: defaults.fontFamily,
                fontSize: defaults.fontSize,
                lineSpacing: defaults.lineSpacing,
                contentWidth: defaults.contentWidth
            }, 'drawer-');
        });
    }

    // ==========================================
    // 9. Scroll Progress Indicator
    // ==========================================
    let progressSaveTimeout = null;
    function updateProgress() {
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
                    const articleTitle = articleTitleEl ? articleTitleEl.textContent.trim() : 'Cognitive Load Theory (Drawer)';
                    const articleDomain = 'focusread.edu';
                    apiSaveProgress(window.location.href, articleTitle, articleDomain, percentage);
                    progressSaveTimeout = null;
                }, 1500);
            }
        }
    }

    window.addEventListener('scroll', updateProgress);
    window.addEventListener('resize', updateProgress);
    updateProgress();
});
