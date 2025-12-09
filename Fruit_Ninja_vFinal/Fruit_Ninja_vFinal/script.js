// elementos del DOM
const gameContainer = document.getElementById('game-container');
const scoreContainer = document.getElementById('score-container');
const scoreElement = document.getElementById('score');
const finalScoreElement = document.getElementById('final-score');

// nuevos elementos del dom para la estructura del menu
const mainStartScreen = document.getElementById('main-start-screen'); // pantalla inicial con "jugar"
const optionsScreen = document.getElementById('options-screen');     // pantalla de modo/dificultad
const mainPlayButton = document.getElementById('main-play-button'); // boton "jugar"

const gameOverScreen = document.getElementById('game-over');
const startButton = document.getElementById('start-button'); // ahora es el boton "comenzar juego"
const restartButton = document.getElementById('restart-button');
const comboDisplay = document.getElementById('combo-display');
const comboCountElement = document.getElementById('combo-count');
const maxComboElement = document.getElementById('max-combo');
const difficultySelect = document.getElementById('difficulty');
const modeSelect = document.getElementById('mode');
const body = document.getElementById('body');

// nuevos elementos del dom para el reloj
const timerContainer = document.getElementById('timer-container');
const timerDisplay = document.getElementById('timer-display');


// configuracion de dificultad
const DIFFICULTY = {
  facil: {
    spawnMs: 800,          // cada cuanto aparece fruta
    durationMs: 35000,     // duracion del juego
    vxAbs: 180,            // abanico lateral
    vyMin: 800, vyMax: 1050, // impulso vertical inicial
    g: -1600               // gravedad
  },

  intermedio: {
    spawnMs: 600,
    durationMs: 30000,
    vxAbs: 220,
    vyMin: 900, vyMax: 1200,
    g: -1800
  },

  dificil: {
    spawnMs: 420,
    durationMs: 26000,
    vxAbs: 280,
    vyMin: 1000, vyMax: 1350,
    g: -2000
  }

};

let currentConfig = DIFFICULTY.intermedio; // por defecto
let currentMode = 'tiempo'; //por defecto
let bombCount = 0; // contador de bombas

// variables del juego
let score = 0;
let gameActive = false;
let fruitInterval;
let isDragging = false;
let currentCombo = 0;
let maxCombo = 0;
let comboTimeout;
let slicedFruits = [];
let lastSliceTime = 0;
let trailInterval;

// variables del reloj
let timeRemaining = 0;
let timerInterval;


// tipos de frutas y la bomba con sus propiedades
const fruitTypes = [
    { name: 'manzana', color: '#FF5252', points: 10, image: 'resources/manzana.png', sliceImage: 'resources/manzana_cortada.png' },
    { name: 'naranja', color: '#FF9800', points: 15, image: 'resources/naranja.png', sliceImage: 'resources/naranja_cortada.png' },
    { name: 'piña', color: '#FFEB3B', points: 20, image: 'resources/piña.png', sliceImage: 'resources/piña_cortada.png' },
    { name: 'fresa', color: '#b02727ff', points: 25, image: 'resources/fresa.png', sliceImage: 'resources/fresa_cortada.png' },
    { name: 'bomba', color: '#ffff53ff', points: -10, image: 'resources/clown.png', sliceImage: 'resources/clown_happy.png' },
];

// pantalla de inicio - se adapta al nuevo flujo
window.addEventListener('DOMContentLoaded', () => {
    // inicialmente, mostrar solo la pantalla principal y ocultar el game-container
    mainStartScreen.style.display = 'flex';
    optionsScreen.style.display = 'none';
    scoreContainer.style.display = 'none';
    timerContainer.style.display = 'none'; // ocultar el reloj
    gameOverScreen.style.display = 'none';
    gameContainer.style.background = 'transparent'; // hace el fondo del game-container transparente
    gameContainer.style.boxShadow = 'none'; // quita la sombra del game-container
});

// nueva funcion: muestra la pantalla de opciones
function showOptionsScreen() {
    mainStartScreen.style.display = 'none';
    optionsScreen.style.display = 'flex';
    gameContainer.style.background = 'rgba(255, 255, 255, 0.2)'; // restaurar fondo del game-container
    gameContainer.style.boxShadow = '0 0 20px rgba(0, 0, 0, 0.3)'; // restaurar sombra del game-container
}

// nueva funcion: actualiza el reloj cada segundo
function updateTimer() {
    timerDisplay.textContent = Math.ceil(timeRemaining / 1000); // muestra segundos
    timeRemaining -= 1000;
    
    if (timeRemaining < 0) {
        clearInterval(timerInterval);
    }
}


// inicializar el juego
function initGame() {
    score = 0;
    currentCombo = 0;
    maxCombo = 0;
    lastSliceTime = 0;
    bombCount = 0;
    scoreElement.textContent = score;
    comboCountElement.textContent = currentCombo;
    comboDisplay.style.display = 'none';
    gameActive = true;
    
    // limpiar cualquier temporizador anterior
    clearInterval(timerInterval);

    // establecer configuracion segun modo seleccionado
    if(modeSelect){
        currentMode = modeSelect.value;
    }
    
    // establecer configuracion segun dificultad elegida
    if (difficultySelect) {
    currentConfig = DIFFICULTY[difficultySelect.value] || DIFFICULTY.intermedio;
    }

    //cambiar fondo segun el modo
    if(currentMode == 'tiempo'){
        body.style.backgroundImage = "url('resources/wallpaper_1.png')";
    } else {
        if(currentMode == 'bombas'){
            body.style.backgroundImage = "url('resources/wallpaper_2.png')";
        } else {
            body.style.backgroundImage = "url('resources/wallpaper_3.jpeg')";
        }
    }

    // limpiar frutas existentes
    document.querySelectorAll('.fruit').forEach(fruit => fruit.remove());
    
    // ocultar pantallas
    mainStartScreen.style.display = 'none';
    optionsScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';

    // mostrar pantalla de juego
    scoreContainer.style.display = 'flex';
    gameContainer.style.background = 'rgba(255, 255, 255, 0.2)'; // restaurar fondo del game-container
    gameContainer.style.boxShadow = '0 0 20px rgba(0, 0, 0, 0.3)'; // restaurar sombra del game-container
    
    // configuracion e inicio del reloj (solo en modos 'tiempo' o 'clasico')
    if (currentMode == 'tiempo' || currentMode == 'clásico'){
        timerContainer.style.display = 'flex';
        timeRemaining = currentConfig.durationMs;
        updateTimer(); // mostrar el tiempo inicial
        timerInterval = setInterval(updateTimer, 1000); // actualizar cada segundo
        
        // terminar el juego si el modo lo requiere (al agotarse el tiempo)
        setTimeout(endGame, currentConfig.durationMs);
    } else {
        timerContainer.style.display = 'none';
    }


    // iniciar generacion de frutas
    fruitInterval = setInterval(createFruit, currentConfig.spawnMs);
    
}
// crear una nueva fruta
function createFruit() {
    
    if (!gameActive) return;

    let fruitType;

    // determinar si incluir bomba segun el modo
    if (currentMode == 'bombas' || currentMode == 'clásico'){
        const includeBomb = Math.random() < 0.2; // 20% de probabilidad de bomba
        if(includeBomb){
            fruitType = fruitTypes.find ( f => f.name =='bomba'); // seleccionar la bomba
        } else {
             fruitType = fruitTypes[Math.floor(Math.random() * (fruitTypes.length -1))]; // seleccionar fruta (sin contar la bomba)
        }
    } else {
            fruitType = fruitTypes[Math.floor(Math.random() * (fruitTypes.length -1))]; // solo frutas (sin contar la bomba)
    }

    const fruit = document.createElement('div');
    fruit.className = 'fruit';
    fruit.dataset.points = fruitType.points;
    fruit.dataset.id = Date.now() + Math.random();
    fruit.dataset.name = fruitType.name;
    fruit.dataset.image = fruitType.image;
    fruit.dataset.sliceImage = fruitType.sliceImage;

    // estilo de imagen de la fruta
    fruit.style.backgroundColor = 'transparent';
    fruit.style.backgroundImage = `url(${fruitType.image})`;
    fruit.style.backgroundSize = 'contain';
    fruit.style.backgroundRepeat = 'no-repeat';
    fruit.style.backgroundPosition = 'center';
    fruit.style.width = '80px';
    fruit.style.height = '80px';
    
    // posicion aleatoria en la parte inferior
    const xPos = Math.random() * (gameContainer.offsetWidth - 50);
    fruit.style.left = `${xPos}px`;
    fruit.style.bottom = '-50px';
    
    // añadir al contenedor del juego
    gameContainer.appendChild(fruit);
    
    // animacion con trayectoria gravitatoria
    animateFruitWithGravity(fruit);
}

// movimiento parabolico ajustado por dificultad
function animateFruitWithGravity(fruit) {
  if (!gameActive) return;

  const w = gameContainer.offsetWidth;
  let x = parseFloat(fruit.style.left) || (w * 0.5);
  let y = parseFloat(fruit.style.bottom) || -50;

  const spriteW = fruit.offsetWidth || 50;

  // parametros por dificultad
  const cfg = currentConfig || DIFFICULTY.intermedio;
  const vxAbs = cfg.vxAbs;
  const vyMin = cfg.vyMin, vyMax = cfg.vyMax;
  const g = cfg.g;

  // velocidades iniciales (vx aleatoria, vy dentro de rango)
  let vx = (-vxAbs + Math.random() * (2 * vxAbs));
  let vy = vyMin + Math.random() * (vyMax - vyMin);

  let prev = null;

  // funcion de animacion paso a paso
  function step(ts) {
    if (!gameActive) return;
    if (prev === null) prev = ts;
    const dt = Math.min((ts - prev) / 1000, 0.033); // delta time en segundos (max 33ms)
    prev = ts;

    // ecuaciones de movimiento
    x += vx * dt;
    y += vy * dt;
    vy += g * dt; // aplicar gravedad a la velocidad vertical

    fruit.style.left = x + 'px';
    fruit.style.bottom = y + 'px';

    // si la fruta sale de la pantalla, se elimina
    if (y < -120 || x < -spriteW - 100 || x > w + 100) {
      fruit.remove();
      return;
    }
    requestAnimationFrame(step); // siguiente frame
  }

  requestAnimationFrame(step);
}



// crear efecto de corte
function createSliceEffect(x, y) {
    const effect = document.createElement('div');
    effect.className = 'slice-effect';
    effect.style.left = `${x - 40}px`;
    effect.style.top = `${y}px`;
    gameContainer.appendChild(effect);
    
    // eliminar efecto despues de la animacion
    setTimeout(() => {
        effect.remove();
    }, 500);
}

// crear estela de arrastre
function createTrailEffect(x, y) {
    const trail = document.createElement('div');
    trail.className = 'trail-effect';
    trail.style.left = `${x}px`;
    trail.style.top = `${y}px`;
    gameContainer.appendChild(trail);
    
    // eliminar estela despues de un tiempo
    setTimeout(() => {
        if (trail.parentNode) {
            trail.remove();
        }
    }, 200);
}

// manejar inicio de arrastre 
gameContainer.addEventListener('mouseover', (e) => {
    if (!gameActive) return;
    isDragging = true;
    slicedFruits = []; // lista de frutas cortadas en el arrastre actual
    
    // iniciar creacion de estela
    trailInterval = setInterval(() => {
        if (isDragging) {
            const rect = gameContainer.getBoundingClientRect();
            const mouseX = e.clientX - rect.left;
            const mouseY = e.clientY - rect.top;
            createTrailEffect(mouseX, mouseY);
        }
    }, 50);
});

// manejar movimiento durante arrastre
gameContainer.addEventListener('mousemove', (e) => {
    if (!gameActive || !isDragging) return;
    
    const rect = gameContainer.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    
    // verificar colision con frutas
    document.querySelectorAll('.fruit').forEach(fruit => {
        const fruitRect = fruit.getBoundingClientRect();
        const fruitX = fruitRect.left - rect.left + fruitRect.width / 2;
        const fruitY = fruitRect.top - rect.top + fruitRect.height / 2;
        
        // calcular distancia entre el cursor y el centro de la fruta
        const distance = Math.sqrt(
            Math.pow(mouseX - fruitX, 2) + Math.pow(mouseY - fruitY, 2)
        );
        
        // si el cursor esta lo suficientemente cerca de la fruta y no ha sido cortada
        if (distance < 30 && !slicedFruits.includes(fruit.dataset.id)) {
            // añadir a la lista de frutas cortadas en este arrastre
            slicedFruits.push(fruit.dataset.id);
            
            // si es una bomba
            if (fruit.dataset.name == 'bomba'){
                bombCount++;
                score -= 10;
                scoreElement.textContent = score;

                // cambiar a imagen de bomba cortada (o explosion)
                fruit.style.backgroundImage = `url(${fruit.dataset.sliceImage})`;
                fruit.classList.add('sliced');
                fruit.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
                fruit.style.transform = 'scale(2) rotate(0deg)';
                fruit.style.opacity = '0.8';
                fruit.style.boxShadow = '0 0 25px red';

                setTimeout(() => fruit.remove(), 300);

                // checar conteo de bombas para terminar el juego
                if(bombCount >= 3 && currentMode == 'bombas'){ // solo en modo 'bombas'
                    endGame();
                }
         
                return;
            }

            // añadir puntos
            const points = parseInt(fruit.dataset.points);
            score += points;
            scoreElement.textContent = score;
            
            // crear efecto de corte
            createSliceEffect(mouseX, mouseY);
            
            // cambiar a imagen de fruta cortada
            fruit.style.backgroundImage = `url(${fruit.dataset.sliceImage})`;
            
            fruit.classList.add('sliced');

            // animacion de desaparecer
            fruit.style.transition = 'transform 0.3s ease, opacity 0.3s ease';
            fruit.style.transform = 'scale(1.2) rotate(20deg)';
            fruit.style.opacity = '0.5';

            // eliminar despues de la animacion
            setTimeout(() => {
                fruit.remove();
            }, 300);
            
            // manejar combo
            handleCombo();
        }
    });
});

// manejar fin de arrastre (mouseup o touchend)
gameContainer.addEventListener('mouseup', () => {
    if (!gameActive) return;
    isDragging = false;
    
    // detener creacion de estela
    clearInterval(trailInterval);
    
    // finalizar combo despues de un breve tiempo
    clearTimeout(comboTimeout);
    comboTimeout = setTimeout(() => {
        if (currentCombo > 1) {
            // aplicar bonus por combo
            const comboBonus = currentCombo * 5;
            score += comboBonus;
            scoreElement.textContent = score;
            
            // mostrar mensaje de combo
            showComboMessage(currentCombo, comboBonus);
        }
        
        // reiniciar combo
        currentCombo = 0;
        comboCountElement.textContent = currentCombo;
        comboDisplay.style.display = 'none';
    }, 300);
});

// manejar combo con tiempo limite de 0.4 segundos
function handleCombo() {
    const currentTime = Date.now();
    
    // verificar si ha pasado mas de 0.4 segundos desde el ultimo corte
    if (currentTime - lastSliceTime > 400) {
        // reiniciar combo si ha pasado demasiado tiempo
        currentCombo = 0;
    }
    
    currentCombo++;
    comboCountElement.textContent = currentCombo;
    lastSliceTime = currentTime;
    
    // actualizar maximo combo
    if (currentCombo > maxCombo) {
        maxCombo = currentCombo;
    }
    
    // mostrar display de combo
    comboDisplay.style.display = 'block';
    
    // reiniciar timeout del combo
    clearTimeout(comboTimeout);
    comboTimeout = setTimeout(() => {
        if (currentCombo > 1) {
            // aplicar bonus por combo
            const comboBonus = currentCombo * 5;
            score += comboBonus;
            scoreElement.textContent = score;
            
            // mostrar mensaje de combo
            showComboMessage(currentCombo, comboBonus);
        }
        
        // reiniciar combo
        currentCombo = 0;
        comboCountElement.textContent = currentCombo;
        comboDisplay.style.display = 'none';
    }, 400);
}

// mostrar mensaje de combo
function showComboMessage(combo, bonus) {
    const comboMessage = document.createElement('div');
    comboMessage.className = 'combo-message';
    comboMessage.textContent = `¡Combo ${combo}x! +${bonus} puntos`;
    comboMessage.style.left = `${gameContainer.offsetWidth / 2 - 100}px`;
    comboMessage.style.top = `${gameContainer.offsetHeight / 2}px`;
    gameContainer.appendChild(comboMessage);
    
    // animacion de aparicion y desaparicion
    setTimeout(() => {
        comboMessage.remove();
    }, 1500);
}

// finalizar el juego
function endGame() {
    gameActive = false;
    clearInterval(fruitInterval); // detener generacion de frutas
    clearInterval(trailInterval); // detener estela de arrastre
    clearInterval(timerInterval); // detener el temporizador

    // mostrar pantalla de fin de juego
    finalScoreElement.textContent = score;
    maxComboElement.textContent = maxCombo;
    gameOverScreen.style.display = 'flex';
    gameContainer.style.background = 'rgba(255, 255, 255, 0.2)'; // restaurar fondo del game-container
    gameContainer.style.boxShadow = '0 0 20px rgba(0, 0, 0, 0.3)'; // restaurar sombra del game-container
    timerContainer.style.display = 'none'; // ocultar el reloj
}

// volver al menu principal
function back_menu(){
    gameOverScreen.style.display = 'none';
    mainStartScreen.style.display = 'flex'; // volver a la pantalla principal de "jugar"
    optionsScreen.style.display = 'none';
    scoreContainer.style.display = 'none';
    timerContainer.style.display = 'none'; // ocultar el reloj
    document.querySelectorAll('.fruit').forEach(fruit => fruit.remove()); // eliminar frutas
    body.style.backgroundImage = "url('resources/home_background.png')"; // restaurar fondo inicial
    gameContainer.style.background = 'transparent'; // ocultar el fondo del game-container
    gameContainer.style.boxShadow = 'none'; // quitar la sombra del game-container
}

// event listeners para botones
mainPlayButton.addEventListener('click', showOptionsScreen); // nuevo listener para el boton jugar
startButton.addEventListener('click', initGame); // listener para el boton comenzar juego
restartButton.addEventListener('click', back_menu); // listener para volver al menu