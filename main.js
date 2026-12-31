const CHOICES = [
    'The youngest',
    'The oldest',
    'The tallest',
    'The shortest',
    'The one with the longest hair',
    'The one with the shortest hair',
    'The one with the longest beard',
    'The one with the longest eyelashes',
    'The one with the bushiest eyebrows',
    'The one with the longest nails',
    'The one with the most freckles',
    'The one with the biggest hands',
    'The one with the biggest feet',
    'The one with the smelliest feet',
    'The one with the woolliest socks',
    'The one with the deepest voice',
    'The one with the highest voice',
    'The one with the most siblings',
    'The one with the most pets',
    'The one with the most hats',
    'The one with the most colorful clothes',
    'The one with the neatest handwriting',
    'The one with the smelliest farts',
    'The one with the longest name',
    'The one with the shortest name',
    'The one with the coolest middle name',
    'The one wearing the most jewelry',
    'The one wearing the most make up',
    'The one with the cleanest room',
    'The one with the most allergies',
    'The one with the biggest game collection',
    'The one closest to home',
    'The one furthest from home',
    'The one closest to their birthplace',
    'The one furthest from their birthplace',
    'The one who was last in a car',
    'The one who was last on a bus',
    'The one who was last on a plane',
    'The one who was last on a boat',
    'The one who was last on a train',
    'The one who was last in a tent',
    'The one who was last in a castle',
    'The one who was last in the ocean',
    'The one who was last on a farm',
    'The one who was last at the beach',
    'The one who was last at the park',
    'The one who was last in a library',
    'The one who was last in a museum',
    'The one who last went to the gym',
    'The one who last stayed in a hotel',
    'The one who last went swimming',
    'The one who last ate fast food',
    'The one who last drank water',
    'The one who last patted a dog',
    'The one who last started a fire',
    'The one who last put out a fire',
    'The one who last wore a hat',
    'The one who last wore gloves',
    'The one who last wore a scarf',
    'The one who last rode a horse',
    'The one who last saw a rainbow',
    'The one who last built a snowman',
    'The one who last threw a boomerang',
    'The one who last took a selfie',
    'The one who last got a haircut',
    'The one who last got an x-ray',
    'The one who last pulled an all-nighter',
    'The one who last spoke',
    'The most dehydrated',
    'The one who last ate chocolate',
    'The one who last ate ice cream',
    'The one who last ate pizza',
    'The one who last ate cake',
    'The one who last got sick',
    'The one who last broke a bone',
    'The one who last touched grass',
    'The one who last touched their phone',
    'The one who last climbed a tree',
    'The one who woke up earliest',
    'The one who woke up latest',
    'The one who went to bed the earliest',
    'The one who went to bed the latest',
    'The one who has eaten the most exotic food',
    'The one who can eat the spiciest food',
    'The one who lasts the longest without blinking',
    'The one who holds their breath the longest',
    'The one who names the largest number',
    'The one who knows the most digits of pi',
    'The one who chose the game',
    'The one who spun the wheel',
    'The one who argues the strongest', // count = this line num
    'Chuck Norris',
];

let AVAILABLE_CHOICES = [...CHOICES];

const COLORS = [
    '#ff3f00',
    '#ff9f00',
    '#5fbf00',
    '#009fff',
    '#5f1fff',
    '#bf00bf',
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
    pin.setAttribute('fill', 'white');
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

let p = null;
let tick_dir = 0;
function cycle() {
    window.requestAnimationFrame(t => {
        p ??= t;
        const dt = (t - p) / 1000;
        p = t;
        if (clicked) {
            const d = Math.pow(0.01, dt);
            velocity *= d;
            if (dragged) {
                const delta = (angle_target - angle) ** 3;
                velocity += delta * (1 - d);
            }
        } else {
            if (Math.abs(velocity) > 100) {
                has_spun = true;
                if (landed_choice !== null) {
                    AVAILABLE_CHOICES.splice(landed_choice, 1);
                    if (AVAILABLE_CHOICES.length < 3) {
                        AVAILABLE_CHOICES = [...CHOICES];
                    }
                    shuffle();
                    landed_choice = null;
                }
            }
            velocity *= Math.pow(0.45, dt);
        }

        const last_angle = angle;
        angle += velocity * dt;

        update();

        TICKER.removeAttribute('transform');
        const tick_angle = mod(angle, 360);
        const tick_velocity = dt * 50;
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
    const {width, height} = SVG.getBoundingClientRect();
    SVG.setAttribute('preserveAspectRatio', `xMidYMax ${width < height ? 'slice' : 'meet'}`);
    CHOICE_WHEEL.style.width = `${3.85 * height}px`;
    CHOICE_WHEEL.style.height = `${3.85 * height}px`;
    CHOICE_WHEEL.style.left = `${(width - 3.85 * height) / 2}px`;
    CHOICE_WHEEL.style.bottom = `${-2.925 * height}px`;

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
        choice_text.innerHTML = AVAILABLE_CHOICES[c];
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
        const a = angle_offset(event);
        if (!dragged) {
            angle_origin = a - angle;
            dragged = true;
        }
        angle_target = a - angle_origin;
    }
});

WHEEL.addEventListener('pointerup', event => {
    if (!dragged) {
        const dir = event.x < window.innerWidth / 2 ? -1 : 1
        velocity += dir * 20 * (10 + Math.random());
    }
});

function let_go() {
    clicked = false;
    last_drag_t = null;
    WHEEL.classList.remove('dragging');
}

document.addEventListener('pointerup', let_go);
document.addEventListener('pointercancel', let_go);

document.addEventListener('touchstart', event => event.preventDefault(), {passive: false});
