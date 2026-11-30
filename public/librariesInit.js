// Eased mouse-wheel scrolling. Skipped when the visitor prefers reduced motion.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    SmoothScroll({
        animationTime    : 600,
        stepSize         : 75,
        accelerationDelta : 20,  
        accelerationMax   : 2,   
        keyboardSupport   : true,  
        arrowScroll       : 50,
        pulseAlgorithm   : true,
        pulseScale       : 4,
        pulseNormalize   : 1,
        touchpadSupport   : true,
    });
}
