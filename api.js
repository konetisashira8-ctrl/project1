// ==========================================
// FocusRead Client-Side Database Sync helper (api.js)
// ==========================================

const API_BASE = window.location.protocol === 'file:' ? 'http://localhost:8080' : '';

// Authentication State Helpers
function getAuthToken() {
    return localStorage.getItem('focusread_token');
}

function getAuthUser() {
    const userStr = localStorage.getItem('focusread_user');
    try {
        return userStr ? JSON.parse(userStr) : null;
    } catch (e) {
        return null;
    }
}

function isAuthenticated() {
    return !!getAuthToken();
}

// Perform Signup Request
async function apiSignup(name, email, password) {
    try {
        const response = await fetch(`${API_BASE}/api/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'Failed to sign up.');
        }
        
        // Save auth state
        localStorage.setItem('focusread_token', data.token);
        localStorage.setItem('focusread_user', JSON.stringify(data.user));
        return { success: true, data };
    } catch (err) {
        console.error('Signup error:', err);
        return { success: false, error: err.message };
    }
}

// Perform Login Request
async function apiLogin(email, password) {
    try {
        const response = await fetch(`${API_BASE}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || 'Failed to log in.');
        }
        
        // Save auth state
        localStorage.setItem('focusread_token', data.token);
        localStorage.setItem('focusread_user', JSON.stringify(data.user));
        return { success: true, data };
    } catch (err) {
        console.error('Login error:', err);
        return { success: false, error: err.message };
    }
}

// Perform Logout
function apiLogout() {
    localStorage.removeItem('focusread_token');
    localStorage.removeItem('focusread_user');
    window.location.reload();
}

// Get User Preferences (with LocalStorage fallback)
async function apiGetPreferences(keyPrefix = 'focusread-') {
    if (!isAuthenticated()) {
        // Standalone guest fallback
        if (keyPrefix === 'drawer-') {
            return {
                theme: localStorage.getItem('drawer-theme') || 'theme-sepia',
                fontFamily: localStorage.getItem('drawer-font') || 'font-serif',
                fontSize: localStorage.getItem('drawer-font-size') || '18',
                lineSpacing: localStorage.getItem('drawer-line-spacing') || '1.8',
                contentWidth: localStorage.getItem('drawer-content-width') || '680'
            };
        } else {
            // General reader fallback
            return {
                theme: localStorage.getItem('focusread-theme') || 'theme-light',
                fontFamily: localStorage.getItem('focusread-font') || 'font-serif',
                fontSize: localStorage.getItem('focusread-size-idx') || '1', // default index
                lineSpacing: localStorage.getItem('focusread-spacing') || 'spacing-comfortable',
                contentWidth: localStorage.getItem('focusread-width') || 'width-medium'
            };
        }
    }

    try {
        const response = await fetch(`${API_BASE}/api/preferences`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });
        if (!response.ok) throw new Error('Failed to fetch preferences');
        const dbPrefs = await response.json();
        
        // Cache DB values locally in localStorage
        if (keyPrefix === 'drawer-') {
            localStorage.setItem('drawer-theme', dbPrefs.theme);
            localStorage.setItem('drawer-font', dbPrefs.fontFamily);
            localStorage.setItem('drawer-font-size', dbPrefs.fontSize);
            localStorage.setItem('drawer-line-spacing', dbPrefs.lineSpacing);
            localStorage.setItem('drawer-content-width', dbPrefs.contentWidth);
        } else {
            localStorage.setItem('focusread-theme', dbPrefs.theme);
            localStorage.setItem('focusread-font', dbPrefs.fontFamily);
            localStorage.setItem('focusread-size-idx', dbPrefs.fontSize);
            localStorage.setItem('focusread-spacing', dbPrefs.lineSpacing);
            localStorage.setItem('focusread-width', dbPrefs.contentWidth);
        }

        return dbPrefs;
    } catch (err) {
        console.warn('API error retrieving preferences. Using cached copy.', err);
        // Fall back to current localStorage copy
        return apiGetPreferences(keyPrefix); 
    }
}

// Save User Preferences
async function apiSavePreference(fieldUpdates, keyPrefix = 'focusread-') {
    // Map fields dynamically based on context prefixes
    const payload = {};
    
    // Save locally immediately for speed & offline compatibility
    Object.keys(fieldUpdates).forEach(key => {
        let storageKey = key;
        if (keyPrefix === 'drawer-') {
            if (key === 'fontFamily') storageKey = 'font';
            if (key === 'fontSize') storageKey = 'font-size';
            if (key === 'lineSpacing') storageKey = 'line-spacing';
            if (key === 'contentWidth') storageKey = 'content-width';
            localStorage.setItem(`drawer-${storageKey}`, fieldUpdates[key]);
        } else {
            if (key === 'fontFamily') storageKey = 'font';
            if (key === 'fontSize') storageKey = 'size-idx';
            if (key === 'lineSpacing') storageKey = 'spacing';
            if (key === 'contentWidth') storageKey = 'width';
            localStorage.setItem(`focusread-${storageKey}`, fieldUpdates[key]);
        }
        
        // Assign to payloads for backend schema mapping
        payload[key] = fieldUpdates[key];
    });

    if (!isAuthenticated()) return;

    try {
        await fetch(`${API_BASE}/api/preferences`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`
            },
            body: JSON.stringify(payload)
        });
    } catch (err) {
        console.error('API error saving preferences to database:', err);
    }
}

// Get user reading history
async function apiGetHistory() {
    if (!isAuthenticated()) {
        const localHist = localStorage.getItem('focusread_local_history');
        return localHist ? JSON.parse(localHist) : [];
    }

    try {
        const response = await fetch(`${API_BASE}/api/history`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`
            }
        });
        if (!response.ok) throw new Error('Failed to fetch reading history.');
        return await response.json();
    } catch (err) {
        console.warn('API error loading history. Using local copy.', err);
        const localHist = localStorage.getItem('focusread_local_history');
        return localHist ? JSON.parse(localHist) : [];
    }
}

// Log or update reading progress
async function apiSaveProgress(url, title, domain, progress = 0) {
    const timestamp = new Date().toISOString();
    
    // Save to local history list for display
    let localHist = [];
    try {
        const rawHist = localStorage.getItem('focusread_local_history');
        localHist = rawHist ? JSON.parse(rawHist) : [];
    } catch (e) {
        localHist = [];
    }
    
    const existingIndex = localHist.findIndex(h => h.url === url);
    if (existingIndex > -1) {
        localHist[existingIndex].progress = progress;
        localHist[existingIndex].updatedAt = timestamp;
    } else {
        localHist.unshift({ url, title, domain, progress, updatedAt: timestamp });
    }
    // Limit local history cache
    localStorage.setItem('focusread_local_history', JSON.stringify(localHist.slice(0, 10)));

    if (!isAuthenticated()) return;

    try {
        await fetch(`${API_BASE}/api/history`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`
            },
            body: JSON.stringify({ url, title, domain, progress })
        });
    } catch (err) {
        console.error('API error logging reading progress:', err);
    }
}
