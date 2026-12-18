document.addEventListener('DOMContentLoaded', () => {
    const themeToggleButton = document.getElementById('theme-toggle');
    const icon = themeToggleButton.querySelector('i');
    const html = document.documentElement;

    // Check for saved theme in localStorage
    const savedTheme = localStorage.getItem('theme') || 'light';

    // Initialize theme
    if (savedTheme === 'dark') {
        html.classList.add('dark-theme');
        icon.classList.replace('fa-moon', 'fa-sun');
    }

    // Toggle theme on button click
    themeToggleButton.addEventListener('click', () => {
        html.classList.toggle('dark-theme');
        const isDark = html.classList.contains('dark-theme');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
        icon.classList.toggle('fa-moon');
        icon.classList.toggle('fa-sun');
    });
});