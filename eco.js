// ===== ECO SCHOOL JS =====

// ---- CURSOR ----
var cur = document.getElementById('cursorEco');
document.addEventListener('mousemove', function(e) {
    cur.style.left = e.clientX + 'px';
    cur.style.top  = e.clientY + 'px';
});
document.querySelectorAll('a,button,.eco-card,.eco-prog-card').forEach(function(el) {
    el.addEventListener('mouseenter', function() { cur.style.width='48px'; cur.style.height='48px'; });
    el.addEventListener('mouseleave', function() { cur.style.width='14px'; cur.style.height='14px'; });
});

// ---- PARTICLES ----
var pc = document.getElementById('ecoParticles');
var px = pc.getContext('2d');
pc.width = window.innerWidth; pc.height = window.innerHeight;
window.addEventListener('resize', function() { pc.width=window.innerWidth; pc.height=window.innerHeight; });
var epts = [];
for (var i=0; i<55; i++) {
    epts.push({ x:Math.random()*pc.width, y:Math.random()*pc.height,
        vx:(Math.random()-0.5)*0.4, vy:(Math.random()-0.5)*0.4,
        r:Math.random()*1.8+0.5, green:Math.random()>0.4 });
}
function animEco() {
    px.clearRect(0,0,pc.width,pc.height);
    epts.forEach(function(p) {
        p.x+=p.vx; p.y+=p.vy;
        if(p.x<0)p.x=pc.width; if(p.x>pc.width)p.x=0;
        if(p.y<0)p.y=pc.height; if(p.y>pc.height)p.y=0;
        px.beginPath(); px.arc(p.x,p.y,p.r,0,Math.PI*2);
        px.fillStyle = p.green ? 'rgba(74,222,128,0.35)' : 'rgba(34,197,94,0.25)';
        px.fill();
    });
    for(var a=0;a<epts.length;a++) for(var b=a+1;b<epts.length;b++) {
        var dx=epts[a].x-epts[b].x, dy=epts[a].y-epts[b].y;
        var d=Math.sqrt(dx*dx+dy*dy);
        if(d<110) { px.beginPath(); px.moveTo(epts[a].x,epts[a].y); px.lineTo(epts[b].x,epts[b].y);
            px.strokeStyle='rgba(74,222,128,'+(1-d/110)*0.12+')'; px.lineWidth=0.6; px.stroke(); }
    }
    requestAnimationFrame(animEco);
}
animEco();

// ---- NAVBAR ----
var ecoNav = document.getElementById('ecoNav');
window.addEventListener('scroll', function() {
    ecoNav.classList.toggle('scrolled', window.scrollY > 50);
    var tb = document.getElementById('ecoTopBtn');
    tb.classList.toggle('show', window.scrollY > 400);
});
document.getElementById('ecoTopBtn').addEventListener('click', function() { window.scrollTo({top:0,behavior:'smooth'}); });

// ---- AOS ----
function checkAos() {
    var aosEls = document.querySelectorAll('[data-aos]:not(.aos-animate)');
    aosEls.forEach(function(el) {
        if (el.getBoundingClientRect().top < window.innerHeight - 80) {
            var d = parseInt(el.getAttribute('data-aos-delay') || 0);
            setTimeout(function() { el.classList.add('aos-animate'); }, d);
        }
    });
}
window.addEventListener('scroll', checkAos);
setTimeout(checkAos, 200);

// ===========================
// ---- AUTH (localStorage) ----
// ===========================

function getUsers() { try { return JSON.parse(localStorage.getItem('sUsers') || '[]'); } catch(e) { return []; } }
function saveUsers(u) { try { localStorage.setItem('sUsers', JSON.stringify(u)); } catch(e) {} }
function getCurrentUser() { try { return JSON.parse(localStorage.getItem('sCur') || 'null'); } catch(e) { return null; } }
function setCurrentUser(u) { try { localStorage.setItem('sCur', JSON.stringify(u)); } catch(e) {} }
function logoutUser() { try { localStorage.removeItem('sCur'); } catch(e) {} }

function openEcoModal(id) {
    document.getElementById(id).classList.add('active');
    document.body.style.overflow = 'hidden';
}
function closeEcoModal(id) {
    document.getElementById(id).classList.remove('active');
    document.body.style.overflow = '';
}
function switchEcoModal(from, to) {
    closeEcoModal('eco' + from.charAt(0).toUpperCase() + from.slice(1) + 'Modal');
    setTimeout(function() { openEcoModal('eco' + to.charAt(0).toUpperCase() + to.slice(1) + 'Modal'); }, 300);
}
function toggleEcoPass(id) {
    var inp = document.getElementById(id);
    inp.type = inp.type === 'password' ? 'text' : 'password';
}

// Navbar tugmalar
document.getElementById('ecoOpenLogin').addEventListener('click', function(e) { e.preventDefault(); openEcoModal('ecoLoginModal'); });
document.getElementById('ecoOpenRegister').addEventListener('click', function(e) { e.preventDefault(); openEcoModal('ecoRegisterModal'); });
document.getElementById('ecoCloseLogin').addEventListener('click', function() { closeEcoModal('ecoLoginModal'); });
document.getElementById('ecoCloseRegister').addEventListener('click', function() { closeEcoModal('ecoRegisterModal'); });
document.querySelectorAll('.eco-modal-overlay').forEach(function(el) {
    el.addEventListener('click', function(e) { if(e.target === el) closeEcoModal(el.id); });
});
document.getElementById('ecoLogout').addEventListener('click', function() {
    logoutUser(); updateAuthUI(); updateQuizUI();
});

// LOGIN
document.getElementById('ecoLoginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    var email = document.getElementById('loginEmail').value.trim();
    var pass  = document.getElementById('loginPass').value;
    var err   = document.getElementById('loginError');
    err.textContent = '';
    var users = getUsers();
    var user  = users.find(function(u) { return (u.email === email || u.username === email) && u.password === pass; });
    if (!user) { err.textContent = '❌ Email yoki parol noto\'g\'ri!'; return; }
    setCurrentUser(user);
    closeEcoModal('ecoLoginModal');
    updateAuthUI();
    updateQuizUI();
    this.reset();
});

// REGISTER
document.getElementById('ecoRegisterForm').addEventListener('submit', function(e) {
    e.preventDefault();
    var name    = document.getElementById('regName').value.trim();
    var surname = document.getElementById('regSurname').value.trim();
    var email   = document.getElementById('regEmail').value.trim();
    var pass    = document.getElementById('regPass').value;
    var cls     = document.getElementById('regClass').value;
    var err     = document.getElementById('registerError');
    err.textContent = '';

    if (!name || !surname || !email || !pass || !cls) { err.textContent = '⚠️ Barcha maydonlarni to\'ldiring!'; return; }
    if (pass.length < 6) { err.textContent = '⚠️ Parol kamida 6 ta belgi bo\'lsin!'; return; }

    var users = getUsers();
    if (users.find(function(u) { return u.email === email; })) {
        err.textContent = '❌ Bu email allaqachon ro\'yxatdan o\'tgan!'; return;
    }

    var newUser = { id: Date.now(), name: name, surname: surname, email: email, password: pass, grade: parseInt(cls), scores: [] };
    users.push(newUser);
    saveUsers(users);
    setCurrentUser(newUser);
    closeEcoModal('ecoRegisterModal');
    updateAuthUI();
    updateQuizUI();
    this.reset();
});

function updateAuthUI() {
    var user = getCurrentUser();
    var navAuth   = document.querySelector('.eco-nav-auth');
    var userInfo  = document.getElementById('ecoUserInfo');
    if (!navAuth || !userInfo) return;
    if (user) {
        var displayName = ((user.name || '') + ' ' + (user.surname || '')).trim() || user.username || 'Foydalanuvchi';
        navAuth.style.display  = 'none';
        userInfo.style.display = 'flex';
        document.getElementById('ecoUserName').textContent = displayName;
        document.getElementById('ecoUserAvatar').textContent = displayName.charAt(0).toUpperCase();
    } else {
        navAuth.style.display  = 'flex';
        userInfo.style.display = 'none';
    }
}

function updateQuizUI() {
    var wall  = document.getElementById('quizAuthWall');
    var panel = document.getElementById('quizPanel');
    if (!wall || !panel) return;
    var user = getCurrentUser();
    wall.style.display  = user ? 'none' : 'block';
    panel.style.display = user ? 'block' : 'none';
    if (user) {
        // Foydalanuvchi sinfini avtomatik tanlash
        var gradeVal = String(user.grade);
        var gradeBtn = document.querySelector('.qopt[data-val="' + gradeVal + '"]');
        if (gradeBtn && gradeBtn.closest('.quiz-class-opts')) {
            selectOpt(gradeBtn, 'class', gradeVal);
        }
    }
}

// Sahifa yuklanganda va fokus qaytganda holat
updateAuthUI();
updateQuizUI();
window.addEventListener('storage', function(e) {
    if (e.key === 'sCur' || e.key === 'sUsers') { updateAuthUI(); updateQuizUI(); }
});
window.addEventListener('focus', function() { updateAuthUI(); updateQuizUI(); });

// ===========================
// ---- QUIZ LOGIKASI ----
// ===========================

var quizState = { subject: null, grade: null };
var quizSession = { questions: [], current: 0, correct: 0, wrong: 0, timer: null, timeLeft: 20, totalTime: 0, startTime: 0 };

function selectOpt(btn, type, val) {
    var container = btn.closest('.quiz-options');
    container.querySelectorAll('.qopt').forEach(function(b) { b.classList.remove('active'); });
    btn.classList.add('active');
    quizState[type] = val;
    checkStartReady();
}

function checkStartReady() {
    var btn = document.getElementById('startQuizBtn');
    if (btn) btn.disabled = !(quizState.subject && quizState.grade);
}

// ---- SAVOLLAR BAZASI ----
function getQuestions(subject, grade) {
    grade = parseInt(grade);
    if (subject === 'math') return getMathQuestions(grade);
    if (subject === 'english') return getEnglishQuestions(grade);
    return [];
}

function getMathQuestions(grade) {
    var q = [];
    if (grade === 1) {
        q = [
            { q:'2 + 3 = ?', a:['5','4','6','7'], c:0 },
            { q:'7 - 4 = ?', a:['2','3','4','5'], c:1 },
            { q:'1 + 1 = ?', a:['1','2','3','4'], c:1 },
            { q:'5 + 2 = ?', a:['6','7','8','9'], c:1 },
            { q:'9 - 3 = ?', a:['5','6','7','8'], c:1 },
            { q:'4 + 4 = ?', a:['7','8','9','6'], c:1 },
            { q:'10 - 5 = ?', a:['4','5','6','7'], c:1 },
            { q:'3 + 6 = ?', a:['8','9','10','7'], c:1 },
            { q:'8 - 2 = ?', a:['5','6','7','4'], c:1 },
            { q:'2 + 7 = ?', a:['8','9','10','7'], c:1 }
        ];
    } else if (grade === 2) {
        q = [
            { q:'12 + 15 = ?', a:['25','27','26','28'], c:1 },
            { q:'20 - 8 = ?',  a:['11','12','13','14'], c:1 },
            { q:'3 × 4 = ?',   a:['10','11','12','13'], c:2 },
            { q:'18 ÷ 2 = ?',  a:['7','8','9','10'],    c:2 },
            { q:'25 + 13 = ?', a:['37','38','39','40'], c:1 },
            { q:'40 - 15 = ?', a:['23','24','25','26'], c:2 },
            { q:'5 × 3 = ?',   a:['13','14','15','16'], c:2 },
            { q:'24 ÷ 4 = ?',  a:['4','5','6','7'],     c:2 },
            { q:'33 + 22 = ?', a:['54','55','56','57'], c:1 },
            { q:'50 - 25 = ?', a:['23','24','25','26'], c:2 }
        ];
    } else if (grade === 3) {
        q = [
            { q:'23 × 4 = ?',    a:['90','92','94','96'], c:1 },
            { q:'156 + 234 = ?', a:['380','390','400','410'], c:1 },
            { q:'72 ÷ 8 = ?',    a:['7','8','9','10'], c:2 },
            { q:'100 - 37 = ?',  a:['61','62','63','64'], c:2 },
            { q:'45 × 3 = ?',    a:['130','135','140','145'], c:1 },
            { q:'200 + 350 = ?', a:['500','550','600','650'], c:1 },
            { q:'81 ÷ 9 = ?',    a:['7','8','9','10'], c:2 },
            { q:'500 - 150 = ?', a:['330','340','350','360'], c:2 },
            { q:'14 × 5 = ?',    a:['65','70','75','80'], c:1 },
            { q:'120 ÷ 6 = ?',   a:['18','19','20','21'], c:2 }
        ];
    } else if (grade === 4) {
        q = [
            { q:'125 × 4 = ?',   a:['450','480','500','520'], c:2 },
            { q:'1000 - 456 = ?',a:['534','544','554','564'], c:1 },
            { q:'144 ÷ 12 = ?',  a:['10','11','12','13'], c:2 },
            { q:'36 × 25 = ?',   a:['800','850','900','950'], c:2 },
            { q:'2500 ÷ 50 = ?', a:['40','50','60','70'], c:1 },
            { q:'347 + 658 = ?', a:['995','1005','1015','1025'], c:1 },
            { q:'16²  = ?',      a:['246','256','266','276'], c:1 },
            { q:'√81 = ?',       a:['7','8','9','10'], c:2 },
            { q:'450 ÷ 15 = ?',  a:['25','30','35','40'], c:1 },
            { q:'75 × 12 = ?',   a:['880','890','900','910'], c:2 }
        ];
    } else if (grade === 5) {
        q = [
            { q:'2³ = ?',             a:['6','7','8','9'], c:2 },
            { q:'LCM(4, 6) = ?',      a:['8','10','12','14'], c:2 },
            { q:'GCD(12, 18) = ?',    a:['4','6','8','10'], c:1 },
            { q:'1/2 + 1/4 = ?',      a:['1/6','2/6','3/4','1/3'], c:2 },
            { q:'3/4 - 1/4 = ?',      a:['1/4','2/4','3/4','1/2'], c:3 },
            { q:'0.5 + 0.3 = ?',      a:['0.7','0.8','0.9','1.0'], c:1 },
            { q:'20% of 80 = ?',      a:['12','14','16','18'], c:2 },
            { q:'Perimeter of square side 7 = ?', a:['21','28','35','42'], c:1 },
            { q:'Area of rectangle 6×8 = ?', a:['42','46','48','52'], c:2 },
            { q:'5² + 3² = ?',        a:['30','32','34','36'], c:2 }
        ];
    } else if (grade === 6) {
        q = [
            { q:'(-3) × (-4) = ?',      a:['10','11','12','13'], c:2 },
            { q:'(-10) + 4 = ?',        a:['-8','-6','-4','-2'], c:1 },
            { q:'|−7| = ?',             a:['5','6','7','8'], c:2 },
            { q:'2/3 × 3/4 = ?',        a:['1/4','1/2','6/12','2/4'], c:1 },
            { q:'25% of 200 = ?',       a:['40','45','50','55'], c:2 },
            { q:'Solve: x + 5 = 12',    a:['6','7','8','9'], c:1 },
            { q:'3x = 15, x = ?',       a:['3','4','5','6'], c:2 },
            { q:'Area of triangle base=10, h=6', a:['25','28','30','32'], c:2 },
            { q:'√144 = ?',             a:['10','11','12','13'], c:2 },
            { q:'5³ = ?',               a:['100','110','120','125'], c:3 }
        ];
    } else if (grade === 7) {
        q = [
            { q:'If 2x - 3 = 7, x = ?',     a:['4','5','6','7'], c:1 },
            { q:'Slope of y = 3x + 2 ?',    a:['1','2','3','4'], c:2 },
            { q:'(x+2)(x+3) = ?',           a:['x²+5x+5','x²+5x+6','x²+6x+6','x²+4x+6'], c:1 },
            { q:'7² + 24² = ?² (Pythagoras)',a:['25','26','27','28'], c:0 },
            { q:'Area of circle r=7 (π≈3.14)',a:['148','152','153.86','155'], c:2 },
            { q:'3/5 ÷ 6/10 = ?',           a:['1/2','1','3/2','2'], c:1 },
            { q:'Solve: 2(x-1) = 8',        a:['4','5','6','7'], c:1 },
            { q:'15% of 300 = ?',           a:['40','42','44','45'], c:3 },
            { q:'Sum of angles in triangle',a:['90°','120°','150°','180°'], c:3 },
            { q:'(-2)⁴ = ?',               a:['8','12','16','20'], c:2 }
        ];
    } else if (grade === 8) {
        q = [
            { q:'x² - 9 = 0, x = ?',          a:['±2','±3','±4','±5'], c:1 },
            { q:'Discriminant: x²-4x+4=0',    a:['0','2','4','8'], c:0 },
            { q:'sin 30° = ?',                a:['0.25','0.5','0.75','1'], c:1 },
            { q:'cos 60° = ?',                a:['0.25','0.5','0.75','1'], c:1 },
            { q:'tan 45° = ?',                a:['0','0.5','1','2'], c:2 },
            { q:'Volume of cube side=4',      a:['48','56','64','72'], c:2 },
            { q:'(2x)² = ?',                  a:['2x²','4x²','6x²','8x²'], c:1 },
            { q:'log₁₀(100) = ?',             a:['1','2','3','4'], c:1 },
            { q:'Arithmetic progression: 2,5,8... 10th term?', a:['27','29','31','33'], c:1 },
            { q:'2x + 3y = 12, x=3, y = ?',  a:['1','2','3','4'], c:1 }
        ];
    } else if (grade === 9) {
        q = [
            { q:'sin²x + cos²x = ?',              a:['0','0.5','1','2'], c:2 },
            { q:'lim (x→0) sin(x)/x = ?',          a:['0','0.5','1','∞'], c:2 },
            { q:'Derivative of x³ = ?',            a:['x²','2x²','3x²','4x²'], c:2 },
            { q:'∫x dx = ?',                       a:['x + C','x²/2 + C','2x + C','x²+ C'], c:1 },
            { q:'e⁰ = ?',                          a:['0','0.5','1','e'], c:2 },
            { q:'Geometric series ratio r = 2, sum 3 terms a₁=1 = ?', a:['5','6','7','8'], c:2 },
            { q:'Roots of x²+x-6=0 are ?',        a:['-2,3','2,-3','-3,2','3,2'], c:0 },
            { q:'Combinatorics: C(5,2) = ?',       a:['8','9','10','11'], c:2 },
            { q:'Vector magnitude (3,4) = ?',      a:['4','5','6','7'], c:1 },
            { q:'Matrix det [[2,1],[3,4]] = ?',    a:['4','5','6','7'], c:1 }
        ];
    } else if (grade === 10) {
        q = [
            { q:'d/dx(ln x) = ?',                a:['ln x','1/x','x','1/x²'], c:1 },
            { q:'d/dx(eˣ) = ?',                  a:['eˣ','xeˣ','e','eˣ/x'], c:0 },
            { q:'∫eˣ dx = ?',                    a:['eˣ + C','xeˣ + C','eˣ/x + C','eˣ·x + C'], c:0 },
            { q:'∫cos(x) dx = ?',                a:['sin(x)+C','−sin(x)+C','cos(x)+C','−cos(x)+C'], c:0 },
            { q:'Binomial coefficient C(6,3) = ?',a:['15','18','20','22'], c:2 },
            { q:'P(A∪B) = P(A)+P(B)−P(A∩B). P(A)=0.4,P(B)=0.5,P(A∩B)=0.2. P(A∪B)=?', a:['0.5','0.6','0.7','0.8'], c:2 },
            { q:'Complex number: i² = ?',         a:['-2','-1','0','1'], c:1 },
            { q:'Polar: r=2, θ=π/2 → Cartesian?',a:['(0,2)','(2,0)','(1,1)','(2,2)'], c:0 },
            { q:'Series: 1+2+3+...+100 = ?',      a:['4950','5000','5050','5100'], c:2 },
            { q:'Newton binomial: (a+b)² = ?',    a:['a²+b²','a²+ab+b²','a²+2ab+b²','2a²+2b²'], c:2 }
        ];
    } else { // grade 11
        q = [
            { q:'∫₀¹ x² dx = ?',                    a:['1/4','1/3','1/2','1'], c:1 },
            { q:'d²y/dx² of y=x⁴ = ?',              a:['4x³','12x²','6x','8x'], c:1 },
            { q:'lim(x→∞) 1/x = ?',                 a:['1','0.5','0','∞'], c:2 },
            { q:'Taylor series: eˣ ≈ 1+x+x²/2!+... (first 3 terms at x=0)', a:['eˣ','1+x','1+x+x²/2','x+x²'], c:2 },
            { q:'Fourier: period 2π, sin(nx) is ?',  a:['Even','Odd','Neither','Both'], c:1 },
            { q:'Determinant 3×3: [[1,0,0],[0,2,0],[0,0,3]] = ?', a:['4','5','6','7'], c:2 },
            { q:'Eigenvalue of [[2,0],[0,3]] ?',     a:['1,2','2,3','3,4','4,5'], c:1 },
            { q:'P(X=k) for Binomial n=10,p=0.5,k=5 ≈?', a:['0.22','0.24','0.25','0.26'], c:1 },
            { q:'Normal distribution: 68% within how many σ?', a:['0.5','1','1.5','2'], c:1 },
            { q:'Gradient of f(x,y)=x²+y² at (1,1) = ?', a:['(1,1)','(2,2)','(0,0)','(4,4)'], c:1 }
        ];
    }
    // Shuffle
    for (var i=q.length-1;i>0;i--) { var j=Math.floor(Math.random()*(i+1)); var t=q[i];q[i]=q[j];q[j]=t; }
    return q.slice(0, 10);
}

function getEnglishQuestions(grade) {
    var q = [];
    if (grade === 1) {
        q = [
            { q:'What comes after A, B, C, ...?', a:['D','E','F','G'], c:0 },
            { q:'What color is the sky?', a:['Red','Green','Blue','Yellow'], c:2 },
            { q:'How many letters in "CAT"?', a:['2','3','4','5'], c:1 },
            { q:'Which is a fruit?', a:['Table','Apple','Chair','Door'], c:1 },
            { q:'What is 1+1 in English?', a:['One','Two','Three','Four'], c:1 },
            { q:'"Hello" means...', a:['Goodbye','Sorry','Hello/Hi','Please'], c:2 },
            { q:'Which is an animal?', a:['Book','Pen','Cat','Car'], c:2 },
            { q:'"Red" is a...', a:['Number','Color','Animal','Food'], c:1 },
            { q:'Complete: "I ___ a student"', a:['am','is','are','be'], c:0 },
            { q:'What is the opposite of "big"?', a:['Large','Huge','Small','Tall'], c:2 }
        ];
    } else if (grade === 2) {
        q = [
            { q:'Plural of "child" is?',         a:['childs','childes','children','childies'], c:2 },
            { q:'"She ___ to school every day."', a:['go','goes','going','gone'], c:1 },
            { q:'Opposite of "happy" is?',        a:['sad','angry','tired','bored'], c:0 },
            { q:'"This is ___ apple."',           a:['a','an','the','some'], c:1 },
            { q:'Which is a verb?',               a:['beautiful','run','quickly','tall'], c:1 },
            { q:'Days in a week?',                a:['5','6','7','8'], c:2 },
            { q:'Months in a year?',              a:['10','11','12','13'], c:2 },
            { q:'"I like ___ football."',         a:['play','plays','playing','played'], c:2 },
            { q:'What color is grass?',           a:['Blue','Red','Green','Yellow'], c:2 },
            { q:'Plural of "box" is?',            a:['boxs','boxes','boxies','boxen'], c:1 }
        ];
    } else if (grade === 3) {
        q = [
            { q:'"They ___ playing now."',        a:['is','am','are','be'], c:2 },
            { q:'Past tense of "go"?',            a:['goed','gone','went','going'], c:2 },
            { q:'Opposite of "old" is?',          a:['ancient','new','young','aged'], c:2 },
            { q:'"She has ___ hair."',            a:['a','an','—','the'], c:2 },
            { q:'Which is an adjective?',         a:['quickly','run','beautiful','think'], c:2 },
            { q:'"I ___ TV yesterday."',          a:['watch','watches','watched','watching'], c:2 },
            { q:'Comparative of "good"?',         a:['gooder','more good','better','best'], c:2 },
            { q:'Superlative of "bad"?',          a:['worse','baddest','most bad','worst'], c:3 },
            { q:'"There ___ two cats."',          a:['is','am','are','be'], c:2 },
            { q:'Past tense of "eat"?',           a:['eated','ated','eaten','ate'], c:3 }
        ];
    } else if (grade === 4) {
        q = [
            { q:'Present Perfect: "___ you ever been to London?"', a:['Did','Have','Are','Do'], c:1 },
            { q:'Passive: "The book ___ by students."',           a:['read','reads','is read','reading'], c:2 },
            { q:'"I wish I ___ taller."',                          a:['am','is','was','were'], c:3 },
            { q:'Correct sentence?',                              a:['She go school','She goes to school','She going school','She goed to school'], c:1 },
            { q:'Synonym of "big"?',                              a:['small','tiny','large','little'], c:2 },
            { q:'"By the time I arrived, he ___ left."',          a:['has','have','had','was'], c:2 },
            { q:'Reported speech: He said "I am tired." → He said...', a:['I am tired','he is tired','he was tired','I was tired'], c:2 },
            { q:'"Neither of them ___ right."',                   a:['are','were','is','be'], c:2 },
            { q:'Conditional: "If I had money, I ___ travel."',   a:['will','would','can','shall'], c:1 },
            { q:'Plural of "criterion"?',                         a:['criterions','criteria','criterias','criteriones'], c:1 }
        ];
    } else if (grade === 5) {
        q = [
            { q:'"Despite ___ tired, she kept working."',         a:['being','be','to be','been'], c:0 },
            { q:'Modal: "You ___ see a doctor." (necessity)',     a:['can','may','should','might'], c:2 },
            { q:'Gerund after "enjoy": "I enjoy ___ books."',    a:['read','reads','to read','reading'], c:3 },
            { q:'Article: "___ Eiffel Tower is in Paris."',       a:['A','An','The','—'], c:2 },
            { q:'Inversion: "Rarely ___ she smile."',             a:['do','does','did','has'], c:1 },
            { q:'Antonym of "benevolent"?',                       a:['kind','generous','malevolent','gentle'], c:2 },
            { q:'"It is time we ___ home."',                      a:['go','went','gone','going'], c:1 },
            { q:'Cleft sentence: "___ was John who broke the window."', a:['It','That','What','There'], c:0 },
            { q:'Phrasal verb: "put off" means?',                 a:['arrange','postpone','cancel','accept'], c:1 },
            { q:'Passive Perfect: "The project ___ completed."',  a:['has been','have been','was','is'], c:0 }
        ];
    } else if (grade >= 6 && grade <= 8) {
        q = [
            { q:'Subjunctive: "I suggest he ___ here."',           a:['stays','stayed','stay','to stay'], c:2 },
            { q:'Conj. reduction: "Being lazy, he ___ everything."',a:['fail','fails','failed','has failed'], c:2 },
            { q:'"Had I known, I ___ have told you."',             a:['will','would','can','shall'], c:1 },
            { q:'Mixed conditional: "If he ___ harder, he would be rich."', a:['worked','works','had worked','work'], c:0 },
            { q:'"No sooner ___ he left than it rained."',         a:['did','had','has','was'], c:1 },
            { q:'Emphatic: "It ___ money that drives him."',       a:['was','is','are','were'], c:1 },
            { q:'Dangling modifier correction?',                   a:['Walking to school, rain started.','Walking to school, I got wet.','I walked school it rained.','Raining, I walked.'], c:1 },
            { q:'Collocation: "make" or "do"? ___ a decision.',    a:['do','make','have','take'], c:1 },
            { q:'Register: "Commence" is ___ register.',          a:['informal','neutral','formal','slang'], c:2 },
            { q:'"The harder you study, ___ results you get."',   a:['better','the better','good','the good'], c:1 }
        ];
    } else if (grade >= 9 && grade <= 11) {
        q = [
            { q:'Discourse marker for concession?',                a:['Furthermore','However','Therefore','Similarly'], c:1 },
            { q:'"The data ___ inconclusive." (formal)',           a:['is','are','were','has been'], c:1 },
            { q:'Nominalization of "decide" is?',                  a:['decision','decisive','deciding','decided'], c:0 },
            { q:'Hedging language: "___ the results suggest..."',  a:['Clearly','It appears that','Definitely','Obviously'], c:1 },
            { q:'Academic word: synonym of "utilize"?',            a:['use','find','make','take'], c:0 },
            { q:'"The phenomenon ___ to have originated..."',      a:['appears','appearing','is appearing','appear'], c:0 },
            { q:'Cohesive device: "___ this study, we analyzed..."', a:['In view of','Throughout','In light of','Considering'], c:1 },
            { q:'Passive infinitive: "The report is said ___ published."', a:['to be','to have been','being','to being'], c:1 },
            { q:'Register: "Kids" vs "Children" — which is formal?', a:['Kids','Children','Both','Neither'], c:1 },
            { q:'Concord: "A number of studies ___ conducted."',   a:['was','is','has been','have been'], c:3 }
        ];
    }
    for (var i=q.length-1;i>0;i--) { var j=Math.floor(Math.random()*(i+1)); var t=q[i];q[i]=q[j];q[j]=t; }
    return q.slice(0, 10);
}

// ---- QUIZ GAME ----
function startQuiz() {
    var questions = getQuestions(quizState.subject, quizState.grade);
    if (questions.length === 0) { alert('Savollar topilmadi!'); return; }

    quizSession = { questions: questions, current: 0, correct: 0, wrong: 0, timer: null, timeLeft: 20, totalTime: 0, startTime: Date.now() };

    document.getElementById('quizSetup').style.display = 'none';
    document.getElementById('quizGame').style.display  = 'block';
    document.getElementById('quizResult').style.display = 'none';

    var subLabel = { math: '🔢 Matematika', english: '🗣️ Ingliz tili' };
    document.getElementById('qSubjectLabel').textContent = subLabel[quizState.subject];
    document.getElementById('qClassLabel').textContent   = '🎓 ' + quizState.grade + '-sinf';

    showQuestion();
}

function showQuestion() {
    var q = quizSession.questions[quizSession.current];
    var total = quizSession.questions.length;
    var cur   = quizSession.current;

    document.getElementById('quizQNum').textContent = 'Savol ' + (cur+1);
    document.getElementById('quizQuestion').textContent = q.q;
    document.getElementById('qProgress').textContent = (cur+1) + '/' + total;
    document.getElementById('quizProgressFill').style.width = ((cur+1)/total*100) + '%';

    var answersDiv = document.getElementById('quizAnswers');
    answersDiv.innerHTML = '';
    q.a.forEach(function(ans, i) {
        var btn = document.createElement('button');
        btn.className = 'quiz-answer-btn';
        btn.textContent = ans;
        btn.onclick = function() { answerQuestion(i, q.c, btn, answersDiv); };
        answersDiv.appendChild(btn);
    });

    startTimer();
}

function startTimer() {
    clearInterval(quizSession.timer);
    var grade = parseInt(quizState.grade);
    quizSession.timeLeft = grade <= 3 ? 30 : grade <= 6 ? 25 : 20;
    updateTimerDisplay();

    quizSession.timer = setInterval(function() {
        quizSession.timeLeft--;
        updateTimerDisplay();
        if (quizSession.timeLeft <= 0) {
            clearInterval(quizSession.timer);
            timeUp();
        }
    }, 1000);
}

function updateTimerDisplay() {
    var t = document.getElementById('quizTimer');
    t.textContent = quizSession.timeLeft;
    t.className = 'quiz-timer';
    if (quizSession.timeLeft <= 5)  t.classList.add('danger');
    else if (quizSession.timeLeft <= 10) t.classList.add('warning');
}

function timeUp() {
    quizSession.wrong++;
    // Mark correct answer
    var btns = document.querySelectorAll('.quiz-answer-btn');
    var correct = quizSession.questions[quizSession.current].c;
    btns.forEach(function(b) { b.disabled = true; });
    if (btns[correct]) btns[correct].classList.add('correct');
    setTimeout(nextQuestion, 1200);
}

function answerQuestion(selected, correct, btn, container) {
    clearInterval(quizSession.timer);
    var btns = container.querySelectorAll('.quiz-answer-btn');
    btns.forEach(function(b) { b.disabled = true; });

    if (selected === correct) {
        btn.classList.add('correct');
        quizSession.correct++;
    } else {
        btn.classList.add('wrong');
        if (btns[correct]) btns[correct].classList.add('correct');
        quizSession.wrong++;
    }
    setTimeout(nextQuestion, 1100);
}

function nextQuestion() {
    quizSession.current++;
    if (quizSession.current >= quizSession.questions.length) {
        showResult();
    } else {
        showQuestion();
    }
}

function showResult() {
    clearInterval(quizSession.timer);
    var elapsed = Math.round((Date.now() - quizSession.startTime) / 1000);
    quizSession.totalTime = elapsed;

    document.getElementById('quizGame').style.display   = 'none';
    document.getElementById('quizResult').style.display = 'block';

    var score   = quizSession.correct;
    var total   = quizSession.questions.length;
    var percent = Math.round(score / total * 100);

    var icons = ['😔','😐','🙂','😊','🏆'];
    var msgs  = ['Yana harakat qiling!','Yaxshi urinish!','Yaxshi!','Ajoyib!','Mukammal!'];
    var idx   = score <= 3 ? 0 : score <= 5 ? 1 : score <= 7 ? 2 : score <= 9 ? 3 : 4;

    document.getElementById('quizResultIcon').textContent  = icons[idx];
    document.getElementById('quizResultTitle').textContent = msgs[idx];
    document.getElementById('quizScoreNum').textContent    = score;
    document.getElementById('quizResultMsg').textContent   = score + '/10 — ' + percent + '% to\'g\'ri!';
    document.getElementById('qrsCorrect').textContent      = quizSession.correct;
    document.getElementById('qrsWrong').textContent        = quizSession.wrong;
    document.getElementById('qrsTime').textContent         = elapsed + 's';

    // Animate score circle
    var circumference = 314;
    var offset = circumference - (percent / 100 * circumference);
    setTimeout(function() {
        var circle = document.getElementById('scoreCircle');
        if (circle) circle.style.strokeDashoffset = offset;
    }, 300);

    // Save score
    var user = getCurrentUser();
    if (user) {
        var users = getUsers();
        var idx2  = users.findIndex(function(u) { return u.id === user.id; });
        if (idx2 >= 0) {
            users[idx2].scores = users[idx2].scores || [];
            users[idx2].scores.push({ subject: quizState.subject, grade: quizState.grade, score: score, time: elapsed, date: new Date().toLocaleDateString() });
            saveUsers(users);
            setCurrentUser(users[idx2]);
        }
    }
}

function restartQuiz() {
    document.getElementById('quizResult').style.display = 'none';
    startQuiz();
}

function newQuiz() {
    document.getElementById('quizResult').style.display = 'none';
    document.getElementById('quizSetup').style.display  = 'block';
    quizState = { subject: null, grade: null };
    document.querySelectorAll('.qopt').forEach(function(b) { b.classList.remove('active'); });
    document.getElementById('startQuizBtn').disabled = true;
}
