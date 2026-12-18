// script.js
document.addEventListener('DOMContentLoaded', () => {
    // Simple fade-in animation for sections
    const sections = document.querySelectorAll('section');
    const options = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, options);

    sections.forEach(section => {
        section.classList.add('hidden');
        observer.observe(section);
    });
});

// Add this to styles.css if not already (for the animation)
document.styleSheets[0].insertRule(`
    .hidden {
        opacity: 0;
        transform: translateY(20px);
        transition: opacity 0.6s ease-out, transform 0.6s ease-out;
    }
`, document.styleSheets[0].cssRules.length);

document.styleSheets[0].insertRule(`
    .fade-in {
        opacity: 1;
        transform: translateY(0);
    }
`, document.styleSheets[0].cssRules.length);