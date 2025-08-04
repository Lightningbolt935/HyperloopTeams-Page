(() => {
  const intro = document.querySelector('.intro-screen');
  const team = document.querySelector('.team-section');
  const unlockSound = document.getElementById('unlockSound');
  const mainTitle = document.querySelector('.main-title');
  const scrollIndicator = document.querySelector('.scroll-indicator');

  let startY = null;
  let currentY = 0;
  const maxTranslate = -window.innerHeight;

  const resistanceFactor = 0.3;
  let isDragging = false;
  let isUnlocked = false;

  const clamp = (num, min, max) => Math.min(Math.max(num, min), max);

  // Add dynamic animation effects
  function addDragFeedback() {
    const progress = Math.abs(currentY) / Math.abs(maxTranslate);
    
    // Scale and rotate main title based on drag progress
    const scale = 1 - progress * 0.1;
    const rotation = progress * 5;
    mainTitle.style.transform = `scale(${scale}) rotate(${rotation}deg)`;
    
    // Adjust scroll indicator opacity and position
    const indicatorOpacity = 0.6 - progress * 0.4;
    const indicatorY = progress * 20;
    scrollIndicator.style.opacity = indicatorOpacity;
    scrollIndicator.style.transform = `translateY(${indicatorY}px)`;
    
    // Add blur effect to intro background
    const blur = progress * 15;
    intro.style.filter = `blur(${blur}px)`;
  }

  function resetDragFeedback() {
    mainTitle.style.transform = '';
    scrollIndicator.style.opacity = '';
    scrollIndicator.style.transform = '';
    intro.style.filter = '';
  }

  function updateUI() {
    intro.style.transform = `translateY(${currentY}px)`;
    intro.style.opacity = Math.max(0, 1 + currentY / window.innerHeight);

    // Add dynamic drag feedback
    if (isDragging) {
      addDragFeedback();
    }

    if (currentY <= maxTranslate + 5) {
      team.style.opacity = 1;
      team.style.pointerEvents = "auto";
      intro.style.pointerEvents = "none";
      
      // Trigger staggered card animations
      animateTeamCards();
    } else {
      team.style.opacity = 0;
      team.style.pointerEvents = "none";
      intro.style.pointerEvents = "auto";
    }
  }

  function animateTeamCards() {
    const cards = document.querySelectorAll('.member-card');
    cards.forEach((card, index) => {
      card.style.setProperty('--card-index', index);
      card.style.animationDelay = `${index * 0.1}s`;
      card.classList.add('fade-enter-active');
    });
  }

  function unlockSequence() {
    currentY = maxTranslate;
    intro.style.transition = 'transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.6s ease, filter 0.5s ease';
    updateUI();
    
    // Add haptic-like feedback through visual effects
    document.body.style.filter = 'brightness(1.2)';
    setTimeout(() => {
      document.body.style.filter = '';
    }, 150);
    
    unlockSound.play().catch(() => {});
    isUnlocked = true;
    
    // Reset drag feedback
    resetDragFeedback();
    
    // Clear transition after animation completes
    setTimeout(() => {
      intro.style.transition = '';
    }, 800);
  }

  function lockSequence() {
    isUnlocked = false;
    intro.style.transition = 'transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.6s ease, filter 0.5s ease';
    currentY = 0;
    updateUI();
    
    // Reset any visual effects
    resetDragFeedback();
    
    // Add lock feedback
    mainTitle.style.animation = 'none';
    setTimeout(() => {
      mainTitle.style.animation = '';
    }, 50);
    
    // Clear transition after animation completes
    setTimeout(() => {
      intro.style.transition = '';
    }, 800);
  }

  function onDragStart(e) {
    if (isUnlocked) return;
    isDragging = true;
    intro.classList.add('dragging');
    startY = e.touches ? e.touches[0].clientY : e.clientY;
    
    // Add subtle scale effect on drag start
    intro.style.transform += ' scale(0.98)';
  }

  function onDragMove(e) {
    if (!isDragging || isUnlocked) return;
    e.preventDefault();
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    const delta = y - startY;
    startY = y;

    let nextY = currentY + delta * resistanceFactor;
    if (nextY > 0) nextY *= 0.3;
    if (nextY < maxTranslate) nextY = maxTranslate + (nextY - maxTranslate) * 0.3;

    currentY = clamp(nextY, maxTranslate - 100, 100);
    updateUI();
  }

  function onDragEnd() {
    if (isUnlocked) return;
    isDragging = false;
    intro.classList.remove('dragging');
    
    // Remove scale effect
    intro.style.transform = intro.style.transform.replace(' scale(0.98)', '');

    if (currentY < maxTranslate / 2) {
      unlockSequence();
    } else {
      currentY = 0;
      intro.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease, filter 0.4s ease';
      updateUI();
      resetDragFeedback();
      setTimeout(() => {
        intro.style.transition = '';
      }, 600);
    }
  }

  // Touch & Mouse Events for intro screen
  intro.addEventListener('touchstart', onDragStart, { passive: false });
  intro.addEventListener('touchmove', onDragMove, { passive: false });
  intro.addEventListener('touchend', onDragEnd);

  intro.addEventListener('mousedown', (e) => {
    e.preventDefault();
    onDragStart(e);
  });
  
  document.addEventListener('mousemove', (e) => {
    if (!isUnlocked) onDragMove(e);
  });
  document.addEventListener('mouseup', (e) => {
    if (!isUnlocked) onDragEnd(e);
  });

  // Enhanced wheel scroll with smooth acceleration
  let wheelTimeout;
  let wheelVelocity = 0;
  
  window.addEventListener('wheel', (e) => {
    if (isUnlocked) return;
    e.preventDefault();
    
    const delta = e.deltaY;
    wheelVelocity += delta * 0.5;
    wheelVelocity = clamp(wheelVelocity, -50, 50);
    
    let nextY = currentY - wheelVelocity;
    currentY = clamp(nextY, maxTranslate - 100, 100);
    updateUI();

    clearTimeout(wheelTimeout);
    wheelTimeout = setTimeout(() => {
      wheelVelocity *= 0.8; // Deceleration
      
      if (Math.abs(wheelVelocity) < 1) {
        wheelVelocity = 0;
        if (currentY < maxTranslate / 2) {
          unlockSequence();
        } else {
          currentY = 0;
          intro.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease, filter 0.4s ease';
          updateUI();
          resetDragFeedback();
          setTimeout(() => {
            intro.style.transition = '';
          }, 600);
        }
      }
    }, 50);
  }, { passive: false });

  // Team section scroll handling with smooth transitions
  let isScrollingToTop = false;
  
  team.addEventListener('scroll', () => {
    if (!isUnlocked) return;
    
    const scrollTop = team.scrollTop;
    
    if (scrollTop <= 0) {
      isScrollingToTop = true;
    } else {
      isScrollingToTop = false;
    }
  });

  // Enhanced touch handling for team section
  let teamTouchStartY = null;
  let teamTouchStartTime = null;
  
  team.addEventListener('touchstart', (e) => {
    if (!isUnlocked) return;
    teamTouchStartY = e.touches[0].clientY;
    teamTouchStartTime = Date.now();
  }, { passive: true });

  team.addEventListener('touchmove', (e) => {
    if (!isUnlocked || !isScrollingToTop || team.scrollTop > 5) return;
    
    const currentTouchY = e.touches[0].clientY;
    const deltaY = currentTouchY - teamTouchStartY;
    const deltaTime = Date.now() - teamTouchStartTime;
    
    // Visual feedback for pull-down gesture
    if (deltaY > 30) {
      team.style.transform = `translateY(${Math.min(deltaY * 0.2, 20)}px)`;
      team.style.filter = `brightness(${1 + deltaY * 0.002})`;
    }
    
    if (deltaY > 100 && deltaTime < 800) {
      e.preventDefault();
      team.style.transform = '';
      team.style.filter = '';
      lockSequence();
    }
  }, { passive: false });

  team.addEventListener('touchend', () => {
    team.style.transition = 'transform 0.3s ease, filter 0.3s ease';
    team.style.transform = '';
    team.style.filter = '';
    setTimeout(() => {
      team.style.transition = '';
    }, 300);
  });

  // Mouse wheel on team section with visual feedback
  team.addEventListener('wheel', (e) => {
    if (!isUnlocked || team.scrollTop > 5) return;
    
    if (e.deltaY < -10) {
      e.preventDefault();
      
      // Add brief visual feedback
      team.style.transform = 'scale(1.02)';
      team.style.filter = 'brightness(1.1)';
      
      setTimeout(() => {
        team.style.transform = '';
        team.style.filter = '';
        lockSequence();
      }, 100);
    }
  }, { passive: false });

  // Add parallax effect to background
  function addParallaxEffect() {
    const scrollProgress = Math.abs(currentY) / Math.abs(maxTranslate);
    const parallaxY = scrollProgress * 50;
    
    intro.style.backgroundPosition = `center ${parallaxY}px`;
  }

  // Intersection Observer for card animations
  const cardObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'cardSlideUp 0.6s ease-out both';
      }
    });
  }, { threshold: 0.1 });

  // Observe all member cards
  document.querySelectorAll('.member-card').forEach(card => {
    cardObserver.observe(card);
  });

  // Initialize
  updateUI();
  
  // Add subtle intro animation on page load
  setTimeout(() => {
    mainTitle.style.animation = 'titlePulse 2s ease-in-out infinite';
  }, 500);
})();