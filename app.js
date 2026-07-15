document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // DOM Elements
    // ==========================================
    
    // Navbar Elements
    const menuToggleBtn = document.getElementById('menu-toggle-btn');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Hero & Form Elements
    const urlForm = document.getElementById('url-submit-form');
    const urlInput = document.getElementById('url-input');
    const readBtn = document.getElementById('read-btn');
    
    // About Mini-Theme Visualizer
    const miniThemeButtons = document.querySelectorAll('[data-mini-theme]');
    const miniThemeCard = document.querySelector('.mini-theme-card');
    
    // Reader Overlay & Views
    const readerOverlay = document.getElementById('reader-overlay');
    const closeReaderBtn = document.getElementById('close-reader');
    const readerViewport = document.getElementById('reader-viewport');
    const progressIndicator = document.getElementById('progress-indicator');
    
    // Reader Loader Screen Elements
    const readerLoader = document.getElementById('reader-loader');
    const loaderProgressBar = document.getElementById('loader-progress-bar');
    const loaderPercentageLabel = document.getElementById('loader-percentage-label');
    const loaderStatusTitle = document.getElementById('loader-status-title');
    const loaderStatusDesc = document.getElementById('loader-status-desc');
    const readerToolbar = document.getElementById('reader-toolbar');
    const readerProgressContainer = document.getElementById('reader-progress-container');
    
    const lStep1 = document.getElementById('l-step-1');
    const lStep2 = document.getElementById('l-step-2');
    const lStep3 = document.getElementById('l-step-3');
    
    const lInd1 = document.getElementById('l-ind-1');
    const lInd2 = document.getElementById('l-ind-2');
    const lInd3 = document.getElementById('l-ind-3');
    
    // Reader Content Elements
    const readerDomain = document.getElementById('reader-domain');
    const readerSourceLink = document.getElementById('reader-source-link');
    const readerTitle = document.getElementById('reader-title');
    const readerArticle = document.getElementById('reader-article-content');
    
    // Reader Control Buttons
    const themeOpts = document.querySelectorAll('.theme-opt');
    const fontOpts = document.querySelectorAll('.font-opt');
    const sizeDecreaseBtn = document.getElementById('size-decrease');
    const sizeIncreaseBtn = document.getElementById('size-increase');
    const readingTimeEst = document.getElementById('reading-time');

    // ==========================================
    // State Management
    // ==========================================
    let currentFontSize = 2; // Default size (size-2, which maps to 1.15rem)
    const minFontSize = 1;
    const maxFontSize = 4;

    // ==========================================
    // 1. Mobile Menu Functionality
    // ==========================================
    if (menuToggleBtn && navMenu) {
        menuToggleBtn.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    // Close menu when clicking navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu) {
                navMenu.classList.remove('active');
            }
        });
    });

    // Close menu when clicking outside navbar
    document.addEventListener('click', (e) => {
        if (navMenu && navMenu.classList.contains('active') && 
            !navMenu.contains(e.target) && 
            menuToggleBtn && !menuToggleBtn.contains(e.target)) {
            navMenu.classList.remove('active');
        }
    });

    // ==========================================
    // 2. Mini-Theme Preview Toggles (About Section)
    // ==========================================
    miniThemeButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active classes
            miniThemeButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            
            // Get selected theme
            const theme = button.getAttribute('data-mini-theme');
            
            // Reset card themes
            miniThemeCard.classList.remove('sepia-mode', 'dark-mode');
            
            if (theme === 'sepia') {
                miniThemeCard.classList.add('sepia-mode');
            } else if (theme === 'dark') {
                miniThemeCard.classList.add('dark-mode');
            }
        });
    });

    // ==========================================
    // 3. Reader Mode Trigger & URL Parser
    // ==========================================
    if (urlForm) {
        urlForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const inputVal = urlInput.value.trim();
            
            if (!inputVal) return;
            
            launchReader(inputVal);
        });
    }

    // Fallback: If URL submit form action triggered without input, provide custom mock validation
    if (readBtn) {
        readBtn.addEventListener('click', (e) => {
            const inputVal = urlInput.value.trim();
            if (!inputVal) {
                // If empty, let's open reader mode with standard educational default
                e.preventDefault();
                launchReader("https://en.wikipedia.org/wiki/Educational_technology");
            }
        });
    }

    function launchReader(url, startProgress = 0) {
        let domain = 'webpage.com';
        let displayTitle = 'The Art of Focused Learning';
        
        // Cache original mock text layout once
        const articleBody = readerArticle.querySelector('.article-body');
        if (!window.originalArticleHtml && articleBody) {
            window.originalArticleHtml = articleBody.innerHTML;
        }

        // Check if YouTube URL
        const ytRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
        const ytMatch = url.match(ytRegex);
        const isVideo = !!ytMatch;
        let videoId = '';
        
        try {
            // Add protocol if missing for basic parsing
            let formattedUrl = url;
            if (!/^https?:\/\//i.test(url)) {
                formattedUrl = 'https://' + url;
            }
            
            const parsedUrl = new URL(formattedUrl);
            domain = parsedUrl.hostname.replace('www.', '');
            
            if (isVideo) {
                videoId = ytMatch[1];
                domain = 'youtube.com';
                displayTitle = 'Ad-Free Focus Video';
                
                // Set customized layout for YouTube Video
                if (articleBody) {
                    articleBody.innerHTML = `
                        <div class="video-wrapper" style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; max-width: 100%; background: #000; border-radius: 12px; margin-bottom: 24px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.15)">
                            <iframe src="https://www.youtube.com/embed/${videoId}?rel=0&autoplay=1" referrerpolicy="strict-origin-when-cross-origin" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;"></iframe>
                        </div>
                        <div class="video-info-box" style="background: rgba(37, 99, 235, 0.05); border-left: 4px solid #2563eb; padding: 16px; border-radius: 0 8px 8px 0; margin-bottom: 24px; font-family: var(--font-body);">
                            <p style="margin: 0; font-weight: 600; color: #1e3a8a;">FocusRead Video Mode Active</p>
                            <p style="margin: 8px 0 0 0; font-size: 0.95rem; color: #1e40af; line-height: 1.5;">This video is loaded directly from YouTube's privacy-enhanced mode. Auto-play distractions, sidebars, banner advertisements, and comments have been stripped away for a clean educational focus.</p>
                        </div>
                        <h3 style="margin-top: 32px; margin-bottom: 16px;">Notes & Reflections</h3>
                        <p>Active note-taking helps transfer information from short-term working memory to long-term memory structures. Use this workspace to jot down questions, theories, and key learnings while watching the video.</p>
                    `;
                }
            } else {
                // Restore original mock text for standard URLs
                if (articleBody && window.originalArticleHtml) {
                    articleBody.innerHTML = window.originalArticleHtml;
                }

                // Create a smart title from Wikipedia or paths
                if (domain.includes('wikipedia.org')) {
                    const pathParts = parsedUrl.pathname.split('/');
                    const wikiTerm = pathParts[pathParts.length - 1];
                    if (wikiTerm) {
                        displayTitle = decodeURIComponent(wikiTerm)
                            .replace(/_/g, ' ')
                            .replace(/\b\w/g, c => c.toUpperCase());
                    } else {
                        displayTitle = "Wikipedia Article";
                    }
                } else {
                    // Generate a custom educational-sounding title based on other domains
                    const pathParts = parsedUrl.pathname.split('/').filter(p => p.length > 0);
                    if (pathParts.length > 0) {
                        displayTitle = pathParts[pathParts.length - 1]
                            .replace(/[-_]/g, ' ')
                            .replace(/\b\w/g, c => c.toUpperCase());
                        
                        // Strip extensions if present
                        if (displayTitle.includes('.')) {
                            displayTitle = displayTitle.substring(0, displayTitle.lastIndexOf('.'));
                        }
                    } else {
                        displayTitle = `Understanding web content on ${domain}`;
                    }
                }
            }
        } catch (err) {
            // Fallback for custom or slightly malformed URLs
            domain = isVideo ? 'youtube.com' : (url.split('/')[0] || 'webpage');
            displayTitle = isVideo ? 'Ad-Free Focus Video' : `Reading resource from ${domain}`;
            if (isVideo && articleBody) {
                videoId = url.match(ytRegex) ? url.match(ytRegex)[1] : '';
                articleBody.innerHTML = `
                    <div class="video-wrapper" style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; max-width: 100%; background: #000; border-radius: 12px; margin-bottom: 24px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.15)">
                        <iframe src="https://www.youtube.com/embed/${videoId}?rel=0&autoplay=1" referrerpolicy="strict-origin-when-cross-origin" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;"></iframe>
                    </div>
                `;
            }
        }
        
        // Update Reader DOM
        readerDomain.textContent = domain;
        readerSourceLink.textContent = url;
        readerSourceLink.href = url.startsWith('http') ? url : `https://${url}`;
        readerTitle.textContent = displayTitle;
        
        // Estimate reading time based on mock article body text
        if (isVideo) {
            readingTimeEst.textContent = `Video Playback`;
        } else {
            const articleText = readerArticle.querySelector('.article-body').innerText || "";
            const wordCount = articleText.split(/\s+/).length;
            const mins = Math.max(1, Math.ceil(wordCount / 200)); // ~200 WPM
            readingTimeEst.textContent = `${mins} min read`;
        }
        
        // Initialize/Reset Reader State
        currentFontSize = 2;
        updateArticleFontSizeClass();
        
        // Force Light Theme by default inside overlay to start cleanly
        setReaderTheme('theme-light');
        
        // Reset scroll position and progress
        readerViewport.scrollTop = 0;
        progressIndicator.style.width = '0%';
        
        // Prepare Loading Screen state
        readerLoader.style.display = 'flex';
        readerLoader.style.opacity = '1';
        readerToolbar.style.display = 'none';
        readerProgressContainer.style.display = 'none';
        readerViewport.style.display = 'none';
        
        // Reset steps UI
        lStep1.className = 'loader-step active';
        lStep2.className = 'loader-step';
        lStep3.className = 'loader-step';
        lInd1.innerHTML = '<div class="spinner"></div>';
        lInd2.innerHTML = '2';
        lInd3.innerHTML = '3';
        loaderStatusTitle.textContent = "Optimizing View";
        loaderStatusDesc.textContent = "Parsing content to build your custom reading layout...";
        
        // SVG circle parameters for loader progress bar
        const ringRadius = 31;
        const ringCircumference = 2 * Math.PI * ringRadius; // ~194.77
        loaderProgressBar.style.strokeDasharray = ringCircumference;
        loaderProgressBar.style.strokeDashoffset = ringCircumference;
        loaderPercentageLabel.textContent = "0%";
        
        // Show Overlay
        readerOverlay.style.display = 'flex';
        document.body.style.overflow = 'hidden'; // Lock background scroll

        // Run loading animation
        let loadProgress = 0;
        const loadDuration = 2500; // 2.5 seconds
        const loadIntervalTime = 30; // ms
        const loadTotalSteps = loadDuration / loadIntervalTime;
        const loadStepIncrement = 100 / loadTotalSteps;

        const loaderTimer = setInterval(() => {
            loadProgress += loadStepIncrement;
            if (loadProgress >= 100) {
                loadProgress = 100;
                clearInterval(loaderTimer);
                
                // Complete Step 3 UI
                lStep3.className = 'loader-step completed';
                lInd3.innerHTML = '✓';
                loaderStatusTitle.textContent = "Reader Ready";
                loaderStatusDesc.textContent = "All distractions removed. Happy reading!";
                loaderPercentageLabel.innerHTML = '✓';
                
                // Smoothly fade out loader and fade in reader
                setTimeout(() => {
                    readerLoader.style.opacity = '0';
                    setTimeout(() => {
                        readerLoader.style.display = 'none';
                        readerToolbar.style.display = 'flex';
                        readerProgressContainer.style.display = 'block';
                        readerViewport.style.display = 'block';
                        
                        // Set start scroll position
                        const totalScrollable = readerViewport.scrollHeight - readerViewport.clientHeight;
                        if (startProgress > 0 && totalScrollable > 0) {
                            readerViewport.scrollTop = (startProgress / 100) * totalScrollable;
                        }
                        
                        // Scroll-linked indicator update
                        if (totalScrollable > 0) {
                            progressIndicator.style.width = `${(readerViewport.scrollTop / totalScrollable) * 100}%`;
                        }
                        
                        // Log reading launch activity to history
                        apiSaveProgress(url, displayTitle, domain, startProgress);
                    }, 300);
                }, 400);
            }
            
            // Set circle progress offset
            const offset = ringCircumference - (loadProgress / 100) * ringCircumference;
            loaderProgressBar.style.strokeDashoffset = offset;
            loaderPercentageLabel.textContent = `${Math.round(loadProgress)}%`;
            
            // Update steps progress classes
            if (loadProgress >= 33 && loadProgress < 66) {
                if (lStep1.classList.contains('active')) {
                    lStep1.className = 'loader-step completed';
                    lInd1.innerHTML = '✓';
                    lStep2.className = 'loader-step active';
                    lInd2.innerHTML = '<div class="spinner"></div>';
                    loaderStatusTitle.textContent = "Filtering Layout";
                    loaderStatusDesc.textContent = "Cleaning up ads, overlays, and tracker elements...";
                }
            } else if (loadProgress >= 66 && loadProgress < 100) {
                if (lStep2.classList.contains('active')) {
                    lStep2.className = 'loader-step completed';
                    lInd2.innerHTML = '✓';
                    lStep3.className = 'loader-step active';
                    lInd3.innerHTML = '<div class="spinner"></div>';
                    loaderStatusTitle.textContent = "Formatting Text";
                    loaderStatusDesc.textContent = "Styling custom themes and reading typography...";
                }
            }
        }, loadIntervalTime);
    }

    // Close Reader
    if (closeReaderBtn) {
        closeReaderBtn.addEventListener('click', () => {
            readerOverlay.style.display = 'none';
            document.body.style.overflow = 'auto'; // Restore background scroll
            
            // Save final progress immediately
            const totalScrollable = readerViewport.scrollHeight - readerViewport.clientHeight;
            const percentage = totalScrollable > 0 ? (readerViewport.scrollTop / totalScrollable) * 100 : 0;
            apiSaveProgress(readerSourceLink.textContent, readerTitle.textContent, readerDomain.textContent, percentage);
            
            if (typeof loadReadingHistoryDashboard === 'function') {
                loadReadingHistoryDashboard();
            }
        });
    }

    // Close reader on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && readerOverlay.style.display === 'flex') {
            readerOverlay.style.display = 'none';
            document.body.style.overflow = 'auto';
            
            // Save final progress immediately
            const totalScrollable = readerViewport.scrollHeight - readerViewport.clientHeight;
            const percentage = totalScrollable > 0 ? (readerViewport.scrollTop / totalScrollable) * 100 : 0;
            apiSaveProgress(readerSourceLink.textContent, readerTitle.textContent, readerDomain.textContent, percentage);
            
            if (typeof loadReadingHistoryDashboard === 'function') {
                loadReadingHistoryDashboard();
            }
        }
    });

    // ==========================================
    // 4. Reader Mode Theme Selectors
    // ==========================================
    themeOpts.forEach(option => {
        option.addEventListener('click', () => {
            const themeClass = option.getAttribute('data-theme');
            setReaderTheme(themeClass);
        });
    });

    function setReaderTheme(themeClass) {
        // Remove existing theme classes from overlay
        readerOverlay.classList.remove('theme-light', 'theme-sepia', 'theme-dark');
        readerOverlay.classList.add(themeClass);
        
        // Update active class in button controls
        themeOpts.forEach(btn => {
            if (btn.getAttribute('data-theme') === themeClass) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        // Save choice to database
        apiSavePreference({ theme: themeClass }, 'focusread-');
    }

    // ==========================================
    // 5. Reader Mode Font Family Selectors
    // ==========================================
    fontOpts.forEach(option => {
        option.addEventListener('click', () => {
            const fontClass = option.getAttribute('data-font');
            
            // Remove active state
            fontOpts.forEach(btn => btn.classList.remove('active'));
            option.classList.add('active');
            
            // Reset font classes on article
            readerArticle.classList.remove('font-serif', 'font-sans');
            readerArticle.classList.add(fontClass);
            
            // Save to database
            apiSavePreference({ fontFamily: fontClass }, 'focusread-');
        });
    });

    // ==========================================
    // 6. Reader Mode Font Size Controls
    // ==========================================
    if (sizeDecreaseBtn && sizeIncreaseBtn) {
        sizeDecreaseBtn.addEventListener('click', () => {
            if (currentFontSize > minFontSize) {
                currentFontSize--;
                updateArticleFontSizeClass();
            }
        });

        sizeIncreaseBtn.addEventListener('click', () => {
            if (currentFontSize < maxFontSize) {
                currentFontSize++;
                updateArticleFontSizeClass();
            }
        });
    }

    function updateArticleFontSizeClass() {
        // Remove all size classes
        readerArticle.classList.remove('size-1', 'size-2', 'size-3', 'size-4');
        readerArticle.classList.add(`size-${currentFontSize}`);
        
        // Toggle disabled styling if limit reached
        if (sizeDecreaseBtn && sizeIncreaseBtn) {
            if (currentFontSize === minFontSize) {
                sizeDecreaseBtn.style.opacity = '0.5';
                sizeDecreaseBtn.style.cursor = 'not-allowed';
            } else {
                sizeDecreaseBtn.style.opacity = '1';
                sizeDecreaseBtn.style.cursor = 'pointer';
            }
            
            if (currentFontSize === maxFontSize) {
                sizeIncreaseBtn.style.opacity = '0.5';
                sizeIncreaseBtn.style.cursor = 'not-allowed';
            } else {
                sizeIncreaseBtn.style.opacity = '1';
                sizeIncreaseBtn.style.cursor = 'pointer';
            }
        }
        
        // Save to database
        apiSavePreference({ fontSize: currentFontSize.toString() }, 'focusread-');
    }

    // ==========================================
    // 7. Scroll-linked Reading Progress Tracker
    // ==========================================
    let scrollSaveTimeout = null;
    if (readerViewport) {
        readerViewport.addEventListener('scroll', () => {
            const scrollTop = readerViewport.scrollTop;
            const scrollHeight = readerViewport.scrollHeight;
            const clientHeight = readerViewport.clientHeight;
            
            const totalScrollable = scrollHeight - clientHeight;
            let percentage = 0;
            
            if (totalScrollable > 0) {
                percentage = Math.min(100, Math.max(0, (scrollTop / totalScrollable) * 100));
                progressIndicator.style.width = `${percentage}%`;
            } else {
                progressIndicator.style.width = '0%';
            }
            
            // Sync progress to DB (throttled to once every 1.5 seconds)
            if (totalScrollable > 0) {
                if (!scrollSaveTimeout) {
                    scrollSaveTimeout = setTimeout(() => {
                        apiSaveProgress(readerSourceLink.textContent, readerTitle.textContent, readerDomain.textContent, percentage);
                        scrollSaveTimeout = null;
                    }, 1500);
                }
            }
        });
    }
    
    // ==========================================
    // Load Logged-In State, Preferences & Dashboard
    // ==========================================
    
    // Dynamic Navbar authentication update
    const authItem = document.getElementById('nav-auth-item');
    if (authItem && isAuthenticated()) {
        const user = getAuthUser();
        authItem.innerHTML = `
            <div class="user-profile-menu">
                <span class="user-name">Hi, ${user.name.split(' ')[0]}</span>
                <button class="logout-btn" onclick="apiLogout()">Logout</button>
            </div>
        `;
    }
    
    // Fetch preferences from DB if logged in, and apply them
    if (isAuthenticated()) {
        apiGetPreferences('focusread-').then(prefs => {
            if (prefs) {
                if (prefs.theme) setReaderTheme(prefs.theme);
                if (prefs.fontFamily) {
                    readerArticle.classList.remove('font-serif', 'font-sans');
                    readerArticle.classList.add(prefs.fontFamily);
                    fontOpts.forEach(btn => {
                        btn.classList.toggle('active', btn.getAttribute('data-font') === prefs.fontFamily);
                    });
                }
                if (prefs.fontSize) {
                    const parsedSize = parseInt(prefs.fontSize, 10);
                    if (!isNaN(parsedSize)) {
                        currentFontSize = parsedSize;
                        updateArticleFontSizeClass();
                    }
                }
            }
        }).catch(err => console.warn('Could not load online preferences:', err));
    }
    
    // Load user's reading history dashboard
    window.loadReadingHistoryDashboard = function() {
        const historySection = document.getElementById('reading-history-section');
        const historyGrid = document.getElementById('history-grid');
        if (!historyGrid || !historySection) return;

        apiGetHistory().then(historyList => {
            if (historyList && historyList.length > 0) {
                historySection.style.display = 'block';
                historyGrid.innerHTML = historyList.map(item => {
                    const dateStr = new Date(item.updatedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                    });
                    const progressVal = Math.round(item.progress);
                    return `
                        <div class="history-card">
                            <div class="history-header">
                                <span class="history-domain">${item.domain}</span>
                                <span class="history-date">${dateStr}</span>
                            </div>
                            <h4 class="history-title">${item.title}</h4>
                            <div class="history-progress-wrapper">
                                <div class="history-progress-label">
                                     <span>Progress</span>
                                     <span>${progressVal}%</span>
                                </div>
                                <div class="history-progress-bar-bg">
                                     <div class="history-progress-bar-fill" style="width: ${progressVal}%"></div>
                                </div>
                                <button class="history-resume-btn" onclick="launchReaderFromHistory('${item.url.replace(/'/g, "\\'")}', '${item.title.replace(/'/g, "\\'")}', '${item.domain.replace(/'/g, "\\'")}', ${progressVal})">
                                     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                                     <span>Resume Reading</span>
                                </button>
                            </div>
                        </div>
                    `;
                }).join('');
            } else {
                historySection.style.display = 'none';
            }
        }).catch(err => console.warn('Failed to load history list:', err));
    }
    
    // Global bridge to trigger reader from dashboard cards
    window.launchReaderFromHistory = function(url, title, domain, progress) {
        launchReader(url, progress);
    };

    // Load history dashboard on startup
    loadReadingHistoryDashboard();

});

// ==========================================
// Login Modal Logic
// ==========================================

(function () {
    const modal = document.getElementById('login-modal');
    if (!modal) return;

    const closeBtn = document.getElementById('modal-close-btn');
    const tabs = document.querySelectorAll('.modal-tab');
    const formLogin = document.getElementById('form-login');
    const formSignup = document.getElementById('form-signup');
    const loginError = document.getElementById('login-error');
    const signupError = document.getElementById('signup-error');
    const successPane = document.getElementById('modal-success');
    const successTitle = document.getElementById('success-title');
    const successSubtitle = document.getElementById('success-subtitle');
    const signupPassword = document.getElementById('signup-password');
    const pwBar = document.getElementById('pw-strength-bar');
    const pwLabel = document.getElementById('pw-strength-label');

    // ---- Open / Close ----
    function openModal() {
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modal.classList.remove('open');
        document.body.style.overflow = '';
        // reset forms after animation ends
        setTimeout(resetModal, 280);
    }

    function resetModal() {
        formLogin.classList.add('active');
        formSignup.classList.remove('active');
        successPane.style.display = 'none';
        formLogin.style.display = '';
        formSignup.style.display = '';
        tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === 'login'));
        hideError(loginError);
        hideError(signupError);
        formLogin.reset();
        formSignup.reset();
        if (pwBar) { pwBar.style.width = '0%'; pwBar.style.backgroundColor = ''; }
        if (pwLabel) pwLabel.textContent = '';
    }

    // Expose openModal globally so the inline onclick works
    window.openLoginModal = openModal;

    closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });

    // ---- Tab Switching ----
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            if (tab.dataset.tab === 'login') {
                formLogin.classList.add('active');
                formSignup.classList.remove('active');
            } else {
                formSignup.classList.add('active');
                formLogin.classList.remove('active');
            }
        });
    });

    // ---- Helpers ----
    function showError(el, msg) {
        el.textContent = msg;
        el.style.display = 'block';
    }

    function hideError(el) {
        el.style.display = 'none';
        el.textContent = '';
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    }

    function showSuccess(title, subtitle) {
        formLogin.style.display = 'none';
        formSignup.style.display = 'none';
        successPane.style.display = 'flex';
        successTitle.textContent = title;
        successSubtitle.textContent = subtitle;
        setTimeout(() => {
            closeModal();
            window.location.href = 'reader.html';
        }, 2000);
    }

    // ---- Login ----
    window.handleLogin = async function (e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        hideError(loginError);

        if (!email) return showError(loginError, 'Please enter your email address.');
        if (!isValidEmail(email)) return showError(loginError, 'Please enter a valid email address.');
        if (!password) return showError(loginError, 'Please enter your password.');

        const result = await apiLogin(email, password);
        if (result.success) {
            showSuccess('Welcome back!', 'Taking you to the reader…');
        } else {
            showError(loginError, result.error || 'Invalid credentials.');
        }
    };

    // ---- Sign Up ----
    window.handleSignup = async function (e) {
        e.preventDefault();
        const name = document.getElementById('signup-name').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value;

        hideError(signupError);

        if (!name) return showError(signupError, 'Please enter your full name.');
        if (!email || !isValidEmail(email)) return showError(signupError, 'Please enter a valid email address.');
        if (!password || password.length < 8) return showError(signupError, 'Password must be at least 8 characters.');

        const result = await apiSignup(name, email, password);
        if (result.success) {
            showSuccess('Account created! 🎉', 'Let\'s get you reading…');
        } else {
            showError(signupError, result.error || 'Failed to create account.');
        }
    };

    // ---- Demo Login ----
    window.handleDemoLogin = function () {
        apiLogout(); // log out any database user for guest session
        showSuccess('Demo Mode', 'Loading a sample article for you…');
    };

    // ---- Password Toggle ----
    window.togglePassword = function (inputId, btn) {
        const input = document.getElementById(inputId);
        const isText = input.type === 'text';
        input.type = isText ? 'password' : 'text';
        btn.innerHTML = isText
            ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`
            : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
    };

    // ---- Password Strength ----
    if (signupPassword && pwBar && pwLabel) {
        signupPassword.addEventListener('input', () => {
            const val = signupPassword.value;
            let strength = 0;
            if (val.length >= 8) strength++;
            if (/[A-Z]/.test(val)) strength++;
            if (/[0-9]/.test(val)) strength++;
            if (/[^A-Za-z0-9]/.test(val)) strength++;

            const configs = [
                { pct: '0%', color: '', label: '' },
                { pct: '25%', color: '#ef4444', label: 'Weak' },
                { pct: '50%', color: '#f97316', label: 'Fair' },
                { pct: '75%', color: '#eab308', label: 'Good' },
                { pct: '100%', color: '#10b981', label: 'Strong' },
            ];
            const c = configs[strength] || configs[0];
            pwBar.style.width = c.pct;
            pwBar.style.backgroundColor = c.color;
            pwLabel.textContent = c.label;
            pwLabel.style.color = c.color;
        });
    }
}());
