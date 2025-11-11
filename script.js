// DOM Elements
const profileBtn = document.getElementById('profileBtn');
const settingsBtn = document.getElementById('settingsBtn');
const profileModal = document.getElementById('profileModal');
const settingsModal = document.getElementById('settingsModal');
const closeProfileModal = document.getElementById('closeProfileModal');
const closeSettingsModal = document.getElementById('closeSettingsModal');
const cancelProfile = document.getElementById('cancelProfile');
const profileForm = document.getElementById('profileForm');
const themeToggle = document.getElementById('themeToggle');
const fontSizeSlider = document.getElementById('fontSize');
const fontSizeValue = document.getElementById('fontSizeValue');

// Display elements
const displayName = document.getElementById('displayName');
const displayAge = document.getElementById('displayAge');
const displayHeight = document.getElementById('displayHeight');
const welcomeMessage = document.getElementById('welcomeMessage');

// Load saved data from localStorage
function loadSavedData() {
    // Load theme
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeToggle.checked = savedTheme === 'dark';

    // Load font size
    const savedFontSize = localStorage.getItem('fontSize') || '16';
    document.body.style.fontSize = savedFontSize + 'px';
    fontSizeSlider.value = savedFontSize;
    fontSizeValue.textContent = savedFontSize;

    // Load profile data
    const savedProfile = localStorage.getItem('profile');
    if (savedProfile) {
        const profile = JSON.parse(savedProfile);
        document.getElementById('name').value = profile.name || '';
        document.getElementById('age').value = profile.age || '';
        document.getElementById('height').value = profile.height || '';
        updateDashboard(profile);
    }
}

// Save profile data
function saveProfile(name, age, height) {
    const profile = { name, age, height };
    localStorage.setItem('profile', JSON.stringify(profile));
    updateDashboard(profile);
}

// Update dashboard with profile data
function updateDashboard(profile) {
    if (profile.name) {
        displayName.textContent = profile.name;
        displayAge.textContent = profile.age + ' years';
        displayHeight.textContent = profile.height + ' cm';
        welcomeMessage.textContent = `Welcome back, ${profile.name}! Here's your health overview.`;
    } else {
        displayName.textContent = '-';
        displayAge.textContent = '-';
        displayHeight.textContent = '-';
        welcomeMessage.textContent = 'Welcome! Please complete your profile to see personalized information.';
    }
}

// Open Profile Modal
profileBtn.addEventListener('click', () => {
    profileModal.classList.add('active');
    // Load current values
    const savedProfile = localStorage.getItem('profile');
    if (savedProfile) {
        const profile = JSON.parse(savedProfile);
        document.getElementById('name').value = profile.name || '';
        document.getElementById('age').value = profile.age || '';
        document.getElementById('height').value = profile.height || '';
    }
});

// Close Profile Modal
closeProfileModal.addEventListener('click', () => {
    profileModal.classList.remove('active');
});

cancelProfile.addEventListener('click', () => {
    profileModal.classList.remove('active');
});

// Close modal when clicking outside
profileModal.addEventListener('click', (e) => {
    if (e.target === profileModal) {
        profileModal.classList.remove('active');
    }
});

// Open Settings Modal
settingsBtn.addEventListener('click', () => {
    settingsModal.classList.add('active');
});

// Close Settings Modal
closeSettingsModal.addEventListener('click', () => {
    settingsModal.classList.remove('active');
});

// Close modal when clicking outside
settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
        settingsModal.classList.remove('active');
    }
});

// Handle Profile Form Submission
profileForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('name').value.trim();
    const age = document.getElementById('age').value;
    const height = document.getElementById('height').value;

    if (name && age && height) {
        saveProfile(name, age, height);
        profileModal.classList.remove('active');
        
        // Show success message (optional)
        alert('Profile saved successfully!');
    }
});

// Handle Theme Toggle
themeToggle.addEventListener('change', (e) => {
    const theme = e.target.checked ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
});

// Handle Font Size Change
fontSizeSlider.addEventListener('input', (e) => {
    const fontSize = e.target.value;
    document.body.style.fontSize = fontSize + 'px';
    fontSizeValue.textContent = fontSize;
    localStorage.setItem('fontSize', fontSize);
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadSavedData();
});

