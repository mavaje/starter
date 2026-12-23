
const CHOICES = [
    'The youngest player',
    'The oldest player',
    'The tallest player',
    'The shortest player',
    'The player with the longest hair',
    'The player with the shortest hair',
    'The player who spun the wheel',
    'The player who was most recently in a car',
    'The player who was most recently in a plane',
    'The player who was most recently in a boat',
    'The player who was most recently in a tent',
    'The player who was most recently in a castle',
    'The player who was most recently on a farm',
    'The player who most recently ate ice cream',
    'The player who most recently ate pizza',
    'The player who most recently got sick',
    'The player who most recently broke a bone',
    'The player who most recently touched grass',
    'The player with the most siblings',
    'The player with the most pets',
    'The player who can go the longest without blinking',
    'The player who can hold their breath the longest',
];

let AVAILABLE_CHOICES = [...CHOICES];

const COLORS = [
    '#ff3f00',
    '#ff9f00',
    '#5fbf00',
    '#007fff',
    '#7f00bf',
    '#df00bf',
];

const SVG = document.getElementsByTagName('svg')[0];
const WHEEL = document.getElementById('wheel');
const SEGMENTS = document.getElementById('segments');
const PINS = document.getElementById('pins');
const TICKER = document.getElementById('ticker');
const CHOICE_WHEEL = document.getElementById('choice-wheel');

for (let i = 0; i < 24; i++) {
    const segment = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    segment.classList.add('segment');
    segment.setAttribute('transform-origin', '0 300');
    segment.setAttribute('transform', `rotate(${(i-12) * 15})`);
    SEGMENTS.append(segment);

    const background = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    background.classList.add('background');
    background.setAttribute('points', `0,-85 0,300 ${385 * Math.tan(Math.PI / 12)},-85`);
    background.setAttribute('fill', COLORS[i % COLORS.length]);
    background.setAttribute('stroke', 'white');
    background.setAttribute('stroke-width', '1');
    segment.append(background);

    const pin = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    pin.classList.add('pin');
    pin.setAttribute('cx', '0');
    pin.setAttribute('cy', '-78');
    pin.setAttribute('r', '3');
    pin.setAttribute('fill', 'black');
    pin.setAttribute('stroke', '#0000007f');
    pin.setAttribute('stroke-width', '2');
    pin.setAttribute('transform-origin', '0 300');
    pin.setAttribute('transform', `rotate(${(i-12) * 15})`);
    PINS.append(pin);
}

let angle = 360 * Math.random();
let velocity = 0;

let clicked = false;
let dragged = false;
let angle_origin = 0;
let angle_target = 0;

let has_spun = false;
let landed_choice = null;

function mod(n, m) {
    return (n % m + m) % m;
}

function shuffle() {
    for (let i = AVAILABLE_CHOICES.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [AVAILABLE_CHOICES[i], AVAILABLE_CHOICES[j]] = [AVAILABLE_CHOICES[j], AVAILABLE_CHOICES[i]];
    }
}

shuffle();

function resize() {
    const {width, height} = SVG.getBoundingClientRect();
    SVG.setAttribute('preserveAspectRatio', `xMidYMax ${width < height ? 'slice' : 'meet'}`);
    CHOICE_WHEEL.style.width = `${3.85 * height}px`;
    CHOICE_WHEEL.style.height = `${3.85 * height}px`;
    CHOICE_WHEEL.style.left = `${(width - 3.85 * height) / 2}px`;
    CHOICE_WHEEL.style.bottom = `${-2.925 * height}px`;
    update();
}

resize();
window.addEventListener('resize', resize);

let p = null;
let tick_dir = 0;
function cycle() {
    window.requestAnimationFrame(t => {
        p ??= t;
        const time = (t - p) / 1000;
        p = t;
        if (clicked) {
            if (dragged) {
                let delta = 10 * (angle_target - angle);
                const d = Math.pow(0.01, time);
                velocity *= d;
                velocity += delta * (1 - d);
            } else {
                velocity *= Math.pow(0.25, time);
            }
        } else {
            if (Math.abs(velocity) > 100) {
                has_spun = true;
                if (landed_choice !== null) {
                    AVAILABLE_CHOICES.splice(landed_choice, 1);
                    if (AVAILABLE_CHOICES.length <= 3) AVAILABLE_CHOICES = [...CHOICES];
                    shuffle();
                    landed_choice = null;
                }
            }
            velocity *= Math.pow(0.45, time);
        }

        const last_angle = angle;
        angle += velocity * time;

        update();

        TICKER.removeAttribute('transform');
        const tick_angle = mod(angle, 360);
        const tick_velocity = time * 50;
        if ({1: true, 0: velocity > 0}[tick_dir]) {
            const tick_knock = (tick_angle + 13) % 15 - 12.2;
            if (tick_knock > 0) {
                TICKER.setAttribute('transform', `rotate(${-19 * tick_knock})`);
                velocity -= tick_velocity;
                if (tick_dir === 0) dink(t);
                tick_dir = 1;
            } else if (tick_knock < -2.8) {
                tick_dir = 0;
            }
        } else if ({[-1]: true, 0: velocity < 0}[tick_dir]) {
            const tick_knock = 2.8 - (tick_angle + 2) % 15;
            if (tick_knock > 0) {
                TICKER.setAttribute('transform', `rotate(${19 * tick_knock})`);
                velocity += tick_velocity;
                if (tick_dir === 0) dink(t);
                tick_dir = -1;
            } else if (tick_knock < -2.8) {
                tick_dir = 0;
            }
        } else {
            tick_dir = 0;
        }

        if (tick_dir === 0) {
            if (has_spun && Math.abs(velocity) < 5) {
                landed_choice = mod(Math.floor(12 - angle / 15), AVAILABLE_CHOICES.length);
                has_spun = false;
            }

            if (Math.floor(angle / 15) !== Math.floor(last_angle / 15)) {
                dink(t);
            }
        }

        cycle();
    });
}

cycle();

function update() {
    WHEEL.setAttribute('transform', `rotate(${angle % 360})`);

    CHOICE_WHEEL.innerText = '';

    for (let i = 0; i < 24; i++) {
        const segment_angle = i * 15 - 172.5 + angle;

        const lap = Math.floor((segment_angle + 180) / 360);
        const c = mod((i - 24 * lap), AVAILABLE_CHOICES.length);

        const choice = document.createElement('div');
        choice.classList.add('choice');
        choice.style.transform = `rotate(${segment_angle % 360}deg)`;
        CHOICE_WHEEL.append(choice);

        const choice_text = document.createElement('h2');
        choice_text.classList.add('choice-text');
        choice_text.innerText = AVAILABLE_CHOICES[c];
        choice.append(choice_text);
    }
}

let last_dink = 0;
function dink(t) {
    if (t - last_dink < 30) return;
    let duration = Math.round(10 + 150 / velocity);
    duration = Math.min(Math.max(duration, 15), 30);
    navigator.vibrate?.(duration);
    last_dink = t;
}

function angle_offset(event) {
    const {top} = SVG.getBoundingClientRect();
    return Math.atan2(event.y - top - 2 * SVG.clientHeight, event.x - 0.5 * SVG.clientWidth) * 180 / Math.PI;
}

WHEEL.addEventListener('pointerdown', () => {
    clicked = true;
    dragged = false;
    has_spun = false;
    WHEEL.classList.add('dragging');
});

document.addEventListener('pointermove', event => {
    if (clicked) {
        if (!dragged) {
            angle_origin = angle_offset(event) - angle;
            angle_target = angle;
            dragged = true;
        }
        angle_target = angle_offset(event) - angle_origin;
    }
});

WHEEL.addEventListener('pointerup', () => {
    if (!dragged) {
        velocity += 200 * (1 + Math.random());
    }
});

function let_go() {
    clicked = false;
    WHEEL.classList.remove('dragging');
}

document.addEventListener('pointerup', let_go);
document.addEventListener('pointercancel', let_go);

document.addEventListener('touchstart', event => event.preventDefault(), {passive: false});
