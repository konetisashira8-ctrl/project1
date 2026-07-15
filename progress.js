document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // DOM Elements
    // ==========================================
    
    // Progress Indicators
    const progressBar = document.getElementById('progress-bar');
    const progressCapsule = document.getElementById('progress-capsule');
    const progressPercent = document.getElementById('progress-percent');
    const progressTimeRemaining = document.getElementById('progress-time-remaining');
    
    // Capsule Sub-Containers
    const capsuleNormalState = document.getElementById('capsule-normal-state');
    const capsuleCompleteState = document.getElementById('capsule-complete-state');
    
    // Theme Selectors
    const themeButtons = document.querySelectorAll('.theme-toggle-btn');
    
    // Reading Content
    const articleBody = document.querySelector('.article-body');

    // ==========================================
    // State Variables
    // ==========================================
    let totalReadingTimeMins = 4; // Default baseline in minutes
    
    // Calculate reading time based on word count
    if (articleBody) {
        const text = articleBody.innerText || "";
        const wordCount = text.split(/\s+/).filter(w => w.length > 0).length;
        // Average adult reading speed is ~200-230 words per minute
        totalReadingTimeMins = Math.max(1, Math.ceil(wordCount / 200));
        
        // Update initial badge just in case
        const badge = document.getElementById('reading-time-badge');
        if (badge) {
            badge.textContent = `${totalReadingTimeMins} min read`;
        }
    }

    // ==========================================
    // 1. Theme Toggle Logic
    // ==========================================
    themeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.getAttribute('data-theme');
            setTheme(theme);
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
        
        // Save choice in localStorage
        localStorage.setItem('progress-theme', themeClass);
        
        // Save choice to database if logged in
        apiSavePreference({ theme: themeClass }, 'focusread-');
    }

    // Load saved theme on load
    if (isAuthenticated()) {
        apiGetPreferences('focusread-').then(prefs => {
            if (prefs && prefs.theme) {
                setTheme(prefs.theme);
            }
        }).catch(err => {
            const savedTheme = localStorage.getItem('progress-theme') || 'theme-light';
            setTheme(savedTheme);
        });
        
        // Recover reading progress scroll position matching this page if logged in
        apiGetHistory().then(history => {
            const matched = history.find(h => h.url === window.location.href);
            if (matched && matched.progress > 0) {
                setTimeout(() => {
                    const totalScrollable = document.documentElement.scrollHeight - window.innerHeight;
                    if (totalScrollable > 0) {
                        window.scrollTo(0, (matched.progress / 100) * totalScrollable);
                    }
                }, 100);
            }
        }).catch(err => console.warn('Could not restore scroll progress:', err));
    } else {
        const savedTheme = localStorage.getItem('progress-theme') || 'theme-light';
        setTheme(savedTheme);
    }

    // ==========================================
    // 2. Reading Progress Calculation
    // ==========================================
    let progressSaveTimeout = null;
    function trackReadingProgress() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight;
        const clientHeight = window.innerHeight;
        
        const totalScrollable = scrollHeight - clientHeight;
        let percentage = 0;
        
        if (totalScrollable > 0) {
            percentage = Math.min(100, Math.max(0, (scrollTop / totalScrollable) * 100));
        }
        
        // Update top linear progress bar width
        progressBar.style.width = `${percentage}%`;
        
        // Update capsule state based on progress
        if (percentage >= 95) {
            // Show complete success state
            if (capsuleNormalState.style.display !== 'none') {
                capsuleNormalState.style.display = 'none';
                capsuleCompleteState.style.display = 'flex';
                progressCapsule.classList.add('complete');
            }
        } else {
            // Show normal reading status state
            if (capsuleNormalState.style.display === 'none') {
                capsuleNormalState.style.display = 'flex';
                capsuleCompleteState.style.display = 'none';
                progressCapsule.classList.remove('complete');
            }
            
            // Calculate progress parameters
            progressPercent.textContent = `${Math.round(percentage)}% read`;
            
            // Calculate dynamic remaining reading time
            const remainingFraction = 1 - (percentage / 100);
            const remainingMins = Math.ceil(totalReadingTimeMins * remainingFraction);
            
            if (remainingMins <= 1) {
                progressTimeRemaining.textContent = "Less than 1 min left";
            } else {
                progressTimeRemaining.textContent = `${remainingMins} min left`;
            }
        }

        // Sync scroll progress to DB (throttled to once every 1.5 seconds)
        if (totalScrollable > 0 && isAuthenticated()) {
            if (!progressSaveTimeout) {
                progressSaveTimeout = setTimeout(() => {
                    const articleTitleEl = document.querySelector('.article-title');
                    const articleTitle = articleTitleEl ? articleTitleEl.textContent.trim() : 'Cognitive Load Theory (Progress)';
                    const articleDomain = 'focusread.edu';
                    apiSaveProgress(window.location.href, articleTitle, articleDomain, percentage);
                    progressSaveTimeout = null;
                }, 1500);
            }
        }
    }

    // Attach scroll and resize event listeners
    window.addEventListener('scroll', trackReadingProgress);
    window.addEventListener('resize', trackReadingProgress);
    
    // Initial run
    trackReadingProgress();
});
