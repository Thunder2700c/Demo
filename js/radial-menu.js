/**
 * LIQUID GLASS RADIAL MENU
 * File: js/radial-menu.js
 * Interaction: Hold to open, drag to select, release to navigate.
 */

document.addEventListener('DOMContentLoaded', () => {
    const trigger = document.getElementById('radial-trigger');
    const menu = document.getElementById('radial-menu');
    const progressRing = document.querySelector('.radial-progress-ring circle');
    const items = document.querySelectorAll('.radial-item');
    
    if (!trigger || !menu) return;

    let isHolding = false;
    let holdTimer = null;
    let progress = 0;
    let progressInterval = null;
    let activeItem = null;
    const holdDuration = 400; // ms to hold before opening (PUBG style)
    const radius = 110; // Distance of items from center

    // --- 1. HOLD LOGIC (PUBG Style) ---
    function startHold(e) {
        e.preventDefault(); // Prevent context menu on mobile
        isHolding = true;
        progress = 0;
        
        // Animate the ring filling up
        progressInterval = setInterval(() => {
            progress += 10;
            const offset = 238 - (238 * (progress / 100));
            if (progressRing) progressRing.style.strokeDashoffset = offset;

            if (progress >= 100) {
                clearInterval(progressInterval);
                openMenu();
            }
        }, holdDuration / 10);
    }

    function endHold(e) {
        isHolding = false;
        clearInterval(progressInterval);
        
        if (progress < 100) {
            // Released too early, reset ring
            if (progressRing) progressRing.style.strokeDashoffset = 238;
            progress = 0;
        } else {
            // Menu is open, check if we are over an item
            if (activeItem) {
                window.location.href = activeItem.href;
            }
            closeMenu();
        }
    }

    // --- 2. OPEN/CLOSE LOGIC ---
    function openMenu() {
        menu.classList.add('active');
        trigger.style.transform = 'scale(0.9)';
        
        // Explode items outward in a circle
        items.forEach((item, index) => {
            const angle = (360 / items.length) * index - 90; // -90 to start at top
            const rad = (angle * Math.PI) / 180;
            const x = Math.cos(rad) * radius;
            const y = Math.sin(rad) * radius;
            
            item.style.transform = `translate(${x}px, ${y}px) scale(1)`;
            item.style.opacity = '1';
            item.dataset.x = x;
            item.dataset.y = y;
        });
    }

    function closeMenu() {
        menu.classList.remove('active');
        trigger.style.transform = 'scale(1)';
        if (progressRing) progressRing.style.strokeDashoffset = 238;
        
        items.forEach(item => {
            item.style.transform = 'translate(0, 0) scale(0.5)';
            item.style.opacity = '0';
            item.classList.remove('highlighted');
        });
        activeItem = null;
    }

    // --- 3. DRAG & SELECT LOGIC (GTA 5 Style) ---
    function handleMove(clientX, clientY) {
        if (!menu.classList.contains('active')) return;

        const triggerRect = trigger.getBoundingClientRect();
        const centerX = triggerRect.left + triggerRect.width / 2;
        const centerY = triggerRect.top + triggerRect.height / 2;

        const dx = clientX - centerX;
        const dy = clientY - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // If finger/mouse is far away, deselect
        if (distance > radius + 40) {
            if (activeItem) activeItem.classList.remove('highlighted');
            activeItem = null;
            return;
        }

        // Calculate angle and find closest item
        let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
        if (angle < 0) angle += 360;

        const itemAngle = 360 / items.length;
        const closestIndex = Math.round(angle / itemAngle) % items.length;
        const newItem = items[closestIndex];

        if (activeItem !== newItem) {
            if (activeItem) activeItem.classList.remove('highlighted');
            newItem.classList.add('highlighted');
            activeItem = newItem;
        }
    }

    // --- 4. EVENT LISTENERS (Mouse & Touch) ---
    trigger.addEventListener('mousedown', startHold);
    trigger.addEventListener('touchstart', startHold, { passive: false });

    window.addEventListener('mouseup', endHold);
    window.addEventListener('touchend', endHold);

    window.addEventListener('mousemove', (e) => handleMove(e.clientX, e.clientY));
    window.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) {
            handleMove(e.touches[0].clientX, e.touches[0].clientY);
        }
    }, { passive: false });
});
