// js/particles-init.js — Safe inline particles.js configuration (no external JSON dependency)
document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('particles-js');
    if (!container || typeof particlesJS !== 'function') return;
    particlesJS('particles-js', {
        particles: {
            number: { value: 70 },
            color: { value: '#00f7ff' },
            shape: { type: 'circle' },
            opacity: { value: 0.45, random: true },
            size: { value: 3, random: true },
            line_linked: { enable: true, distance: 150, color: '#00f7ff', opacity: 0.18, width: 1 },
            move: { enable: true, speed: 1.8 }
        },
        interactivity: {
            events: {
                onhover: { enable: true, mode: 'grab' },
                onclick: { enable: true, mode: 'push' }
            }
        }
    });
});
