// ===== SMOKE TRAIL CANVAS =====
var smokeCanvas = document.getElementById('smokeCanvas');
var sCtx = smokeCanvas.getContext('2d');
smokeCanvas.width = window.innerWidth;
smokeCanvas.height = window.innerHeight;

window.addEventListener('resize', function() {
    smokeCanvas.width = window.innerWidth;
    smokeCanvas.height = window.innerHeight;
});

var mouseX = -999, mouseY = -999;
var prevX = -999, prevY = -999;
var smokeParticles = [];
var isMoving = false;
var moveTimer;

// Smoke particle class
function SmokeParticle(x, y, vx, vy, isGold) {
    this.x = x;
    this.y = y;
    this.vx = vx + (Math.random() - 0.5) * 1.5;
    this.vy = vy + (Math.random() - 0.5) * 1.5 - 0.6; // float up
    this.radius = Math.random() * 18 + 8;
    this.maxRadius = Math.random() * 40 + 20;
    this.alpha = Math.random() * 0.55 + 0.3;
    this.decay = Math.random() * 0.012 + 0.008;
    this.growth = Math.random() * 0.5 + 0.3;
    this.isGold = isGold;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotSpeed = (Math.random() - 0.5) * 0.04;
    this.blur = Math.random() * 6 + 2;
}

SmokeParticle.prototype.update = function() {
    this.x += this.vx;
    this.y += this.vy;
    this.vx *= 0.97;
    this.vy *= 0.97;
    this.alpha -= this.decay;
    this.radius += this.growth;
    this.rotation += this.rotSpeed;
    if (this.radius > this.maxRadius) this.growth = 0;
};

SmokeParticle.prototype.draw = function(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rotation);

    var grad;
    if (this.isGold) {
        grad = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius);
        grad.addColorStop(0,   'rgba(255, 230, 80,  ' + (this.alpha * 0.9) + ')');
        grad.addColorStop(0.3, 'rgba(255, 200, 0,   ' + (this.alpha * 0.7) + ')');
        grad.addColorStop(0.6, 'rgba(200, 140, 0,   ' + (this.alpha * 0.4) + ')');
        grad.addColorStop(1,   'rgba(255, 215, 0,   0)');
    } else {
        grad = ctx.createRadialGradient(0, 0, 0, 0, 0, this.radius);
        grad.addColorStop(0,   'rgba(100, 200, 255, ' + (this.alpha * 0.9) + ')');
        grad.addColorStop(0.3, 'rgba(0,  120, 220,  ' + (this.alpha * 0.7) + ')');
        grad.addColorStop(0.6, 'rgba(0,   60, 160,  ' + (this.alpha * 0.4) + ')');
        grad.addColorStop(1,   'rgba(0,   80, 200,  0)');
    }

    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    ctx.ellipse(0, 0, this.radius, this.radius * 0.75, 0, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.restore();
};

// Spark particles for extra nitro effect
var sparks = [];

function Spark(x, y, isGold) {
    this.x = x;
    this.y = y;
    var angle = Math.random() * Math.PI * 2;
    var speed = Math.random() * 4 + 1;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed - 2;
    this.alpha = 1;
    this.size = Math.random() * 3 + 1;
    this.decay = Math.random() * 0.05 + 0.03;
    this.isGold = isGold;
}

Spark.prototype.update = function() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.08; // gravity
    this.vx *= 0.98;
    this.alpha -= this.decay;
};

Spark.prototype.draw = function(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    if (this.isGold) {
        ctx.fillStyle = 'rgba(255, 230, 50, ' + this.alpha + ')';
        ctx.shadowColor = 'rgba(255, 215, 0, 0.8)';
    } else {
        ctx.fillStyle = 'rgba(100, 200, 255, ' + this.alpha + ')';
        ctx.shadowColor = 'rgba(0, 150, 255, 0.8)';
    }
    ctx.shadowBlur = 6;
    ctx.fill();
    ctx.restore();
};

var frameCount = 0;

function animateSmoke() {
    sCtx.clearRect(0, 0, smokeCanvas.width, smokeCanvas.height);
    frameCount++;

    // spawn smoke while moving
    if (isMoving && mouseX > 0) {
        var dx = mouseX - prevX;
        var dy = mouseY - prevY;
        var speed = Math.sqrt(dx * dx + dy * dy);

        var count = Math.min(Math.floor(speed * 0.4) + 1, 5);
        for (var i = 0; i < count; i++) {
            var isGold = frameCount % 3 !== 0; // 2/3 gold, 1/3 blue
            smokeParticles.push(new SmokeParticle(
                mouseX + (Math.random() - 0.5) * 10,
                mouseY + (Math.random() - 0.5) * 10,
                -dx * 0.08,
                -dy * 0.08,
                isGold
            ));
        }

        // occasional sparks
        if (speed > 5 && Math.random() > 0.5) {
            sparks.push(new Spark(mouseX, mouseY, Math.random() > 0.5));
            if (Math.random() > 0.7) {
                sparks.push(new Spark(mouseX, mouseY, Math.random() > 0.5));
            }
        }
        prevX = mouseX;
        prevY = mouseY;
    }

    // draw & update smoke
    for (var i = smokeParticles.length - 1; i >= 0; i--) {
        smokeParticles[i].update();
        if (smokeParticles[i].alpha <= 0) {
            smokeParticles.splice(i, 1);
        } else {
            smokeParticles[i].draw(sCtx);
        }
    }

    // draw & update sparks
    for (var j = sparks.length - 1; j >= 0; j--) {
        sparks[j].update();
        if (sparks[j].alpha <= 0) {
            sparks.splice(j, 1);
        } else {
            sparks[j].draw(sCtx);
        }
    }

    requestAnimationFrame(animateSmoke);
}
animateSmoke();

// ===== CURSOR GLOW =====
var cursorGlow = document.getElementById('cursorGlow');

document.addEventListener('mousemove', function(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
    isMoving = true;
    clearTimeout(moveTimer);
    moveTimer = setTimeout(function() { isMoving = false; }, 80);

    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top = e.clientY + 'px';

    if (prevX === -999) { prevX = e.clientX; prevY = e.clientY; }
});

document.addEventListener('mousedown', function() {
    cursorGlow.style.width = '50px';
    cursorGlow.style.height = '50px';
    // burst of sparks on click
    for (var k = 0; k < 12; k++) {
        sparks.push(new Spark(mouseX, mouseY, k % 2 === 0));
    }
    for (var m = 0; m < 4; m++) {
        smokeParticles.push(new SmokeParticle(mouseX, mouseY, 0, 0, m % 2 === 0));
    }
});

document.addEventListener('mouseup', function() {
    cursorGlow.style.width = '32px';
    cursorGlow.style.height = '32px';
});

document.querySelectorAll('a, button, .about-card, .program-card, .faculty-card').forEach(function(el) {
    el.addEventListener('mouseenter', function() {
        cursorGlow.style.width = '56px';
        cursorGlow.style.height = '56px';
        cursorGlow.style.borderColor = 'rgba(255,215,0,1)';
    });
    el.addEventListener('mouseleave', function() {
        cursorGlow.style.width = '32px';
        cursorGlow.style.height = '32px';
        cursorGlow.style.borderColor = 'rgba(255,215,0,0.6)';
    });
});

// ===== PARTICLE CANVAS =====
var canvas = document.getElementById('particles');
var ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', function() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

var pts = [];
for (var i = 0; i < 60; i++) {
    pts.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: Math.random() * 1.8 + 0.4,
        gold: Math.random() > 0.5
    });
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pts.forEach(function(p) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold ? 'rgba(255,215,0,0.35)' : 'rgba(0,112,200,0.35)';
        ctx.fill();
    });

    // draw lines between close particles
    for (var i = 0; i < pts.length; i++) {
        for (var j = i + 1; j < pts.length; j++) {
            var dx = pts[i].x - pts[j].x;
            var dy = pts[i].y - pts[j].y;
            var dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 120) {
                ctx.beginPath();
                ctx.moveTo(pts[i].x, pts[i].y);
                ctx.lineTo(pts[j].x, pts[j].y);
                var alpha = (1 - dist / 120) * 0.15;
                ctx.strokeStyle = 'rgba(255,215,0,' + alpha + ')';
                ctx.lineWidth = 0.6;
                ctx.stroke();
            }
        }
    }
    requestAnimationFrame(animateParticles);
}
animateParticles();

// ===== NAVBAR SCROLL =====
var navbar = document.getElementById('navbar');
window.addEventListener('scroll', function() {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// ===== BACK TO TOP =====
var backBtn = document.getElementById('backToTop');
window.addEventListener('scroll', function() {
    if (window.scrollY > 400) {
        backBtn.classList.add('visible');
    } else {
        backBtn.classList.remove('visible');
    }
});
backBtn.addEventListener('click', function() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== AOS (Scroll animations) =====
function checkAOS() {
    var aosElements = document.querySelectorAll('[data-aos]:not(.aos-animate)');
    aosElements.forEach(function(el) {
        var rect = el.getBoundingClientRect();
        var delay = parseInt(el.getAttribute('data-aos-delay') || 0);
        if (rect.top < window.innerHeight - 60) {
            setTimeout(function() {
                el.classList.add('aos-animate');
            }, delay);
        }
    });
}

window.addEventListener('scroll', checkAOS);
window.addEventListener('load', checkAOS);
checkAOS();

// ===== COUNTER ANIMATION =====
var counters = document.querySelectorAll('.counter');
var counted = false;

function runCounters() {
    if (counted) return;
    var heroSection = document.querySelector('.hero-stats-bar');
    if (!heroSection) return;
    var rect = heroSection.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
        counted = true;
        counters.forEach(function(el) {
            var statItem = el.closest('.stat-item') || el.closest('.stat');
            if (!statItem) return;
            var target = parseInt(statItem.getAttribute('data-count'));
            if (!target) return;
            var duration = 1800;
            var step = target / (duration / 16);
            var current = 0;
            var timer = setInterval(function() {
                current += step;
                if (current >= target) {
                    current = target;
                    clearInterval(timer);
                }
                el.textContent = Math.floor(current).toLocaleString();
            }, 16);
        });
    }
}

window.addEventListener('scroll', runCounters);
window.addEventListener('load', function() {
    // Kichik delay bilan ishga tushir — sahifa to'liq yuklansin
    setTimeout(runCounters, 500);
});
// Darhol ham tekshir
setTimeout(runCounters, 800);

// ===== TYPED TEXT =====
var words = ['Quring', 'O\'rganing', 'Kashf Eting', 'Rivojlaning'];
var wordIndex = 0;
var charIndex = 0;
var isDeleting = false;
var typedEl = document.querySelector('.typed-text');

function typeEffect() {
    if (!typedEl) return;
    var current = words[wordIndex];
    if (isDeleting) {
        typedEl.textContent = current.substring(0, charIndex - 1);
        charIndex--;
    } else {
        typedEl.textContent = current.substring(0, charIndex + 1);
        charIndex++;
    }

    var speed = isDeleting ? 80 : 120;

    if (!isDeleting && charIndex === current.length) {
        speed = 2000;
        isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        speed = 400;
    }
    setTimeout(typeEffect, speed);
}
typeEffect();
