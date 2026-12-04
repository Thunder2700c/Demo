document.addEventListener('DOMContentLoaded', function() {
    var container = document.querySelector('.radial-container');
    var orb = document.getElementById('radial-trigger');
    var iconOpen = document.querySelector('.icon-open');
    var iconClose = document.querySelector('.icon-close');
    var items = document.querySelectorAll('.radial-item');
    var backdrop = document.querySelector('.radial-backdrop');
    var menu = document.querySelector('.radial-menu');

    if (!container || !orb || typeof gsap === 'undefined') {
        console.error('Radial menu: missing elements or GSAP');
        return;
    }

    var isOpen = false;

    function toggleMenu() {
        if (isOpen) closeMenu();
        else openMenu();
    }

    function openMenu() {
        isOpen = true;
        menu.classList.add('active');
        if (backdrop) backdrop.classList.add('show');

        // Icon swap
        gsap.to(iconOpen, { rotation: 180, opacity: 0, scale: 0.5, duration: 0.3, ease: 'back.in(2)' });
        gsap.to(iconClose, { rotation: 0, opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)', delay: 0.1 });

        // Calculate perfect circle positions
        var R = window.innerWidth < 768 ? 100 : 130;
        var n = items.length;
        var angleStep = 360 / n;

        items.forEach(function(item, i) {
            // Start at -90 degrees (top) and go clockwise
            var angleDeg = -90 + (angleStep * i);
            var angleRad = angleDeg * (Math.PI / 180);
            var x = Math.cos(angleRad) * R;
            var y = Math.sin(angleRad) * R;

            // Animate from center (0,0) to calculated position
            gsap.fromTo(item,
                {
                    x: 0,
                    y: 0,
                    scale: 0.2,
                    opacity: 0
                },
                {
                    x: x,
                    y: y,
                    scale: 1,
                    opacity: 1,
                    duration: 0.7,
                    delay: i * 0.04,
                    ease: 'elastic.out(1, 0.5)',
                    force3D: true
                }
            );
        });
    }

    function closeMenu() {
        if (!isOpen) return;
        isOpen = false;
        menu.classList.remove('active');
        if (backdrop) backdrop.classList.remove('show');

        gsap.to(iconClose, { rotation: -180, opacity: 0, scale: 0.5, duration: 0.3, ease: 'back.in(2)' });
        gsap.to(iconOpen, { rotation: 0, opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)', delay: 0.08 });

        items.forEach(function(item, i) {
            gsap.to(item, {
                x: 0,
                y: 0,
                scale: 0.2,
                opacity: 0,
                duration: 0.4,
                delay: (items.length - i) * 0.02,
                ease: 'back.in(2)',
                force3D: true
            });
        });
    }

    orb.addEventListener('click', toggleMenu);
    if (backdrop) backdrop.addEventListener('click', closeMenu);

    items.forEach(function(item) {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            var href = item.getAttribute('data-href');
            gsap.to(item, {
                scale: 1.5,
                opacity: 0,
                duration: 0.3,
                ease: 'power2.in',
                onComplete: function() {
                    window.location.href = href;
                }
            });
        });
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && isOpen) closeMenu();
    });

    // Idle float animation
    gsap.to(container, { y: -6, duration: 2, ease: 'sine.inOut', repeat: -1, yoyo: true });
});
