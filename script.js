// --- BASE DE DATOS DE PALABRAS (20 niveles por categoría) ---
const rawData = {
    ANIMALES: [
        ["PEZ", "OSA"], ["GATO", "LORO"], ["PUMA", "RANA"], ["CEBRA", "TIGRE"], ["DELFIN", "ZORRO"], 
        ["CONEJO", "AGUILA"], ["CABALLO", "BALLENA"], ["TORTUGA", "HALCON"], ["ELEFANTE", "CANGURO"], ["GIRAFAS", "BUITRE"],
        ["AVESTRUZ", "GUEPARDO"], ["PELICANO", "COCODRILO"], ["FLAMENCO", "ESCORPION"], ["LANGOSTA", "PANTERA"], ["ORNITORRINCO", "ESCARABAJO"], 
        ["LUCIERNAGA", "TARANTULA"], ["HIPOPOTAMO", "CHIMPANCE"], ["RINOCERONTE", "AVISPON"], ["MURCIELAGO", "MEDUSA"], ["PALEONTOLOGO", "DINOSAURIO"]
    ],
    COMIDA: [
        ["PAN", "UVA"], ["TACO", "SOPA"], ["ARROZ", "PIZZA"], ["HELADO", "QUESO"], ["PASTA", "POLLO"], 
        ["LASAÑA", "CEVICHE"], ["BURGER", "ENSALADA"], ["MARISCOS", "LENTEJA"], ["GUACAMOLE", "GAZPACHO"], ["PURÉ", "CANELONES"],
        ["PIMIENTA", "SALCHICHA"], ["RATATOUILLE", "HAMBURGUESA"], ["ESPAGUETIS", "ALCACHOFA"], ["PROFITEROLES", "BERENJENAS"], ["ESTOFADO", "CALABAZA"],
        ["ESPARRAGOS", "CHURRASCO"], ["TIRAMISÚ", "TORTILLA"], ["ARANDANOS", "CHAMPIÑON"], ["MOZARELLA", "FETTUCCINE"], ["GASTRONOMIA", "REPOSTERIA"]
    ],
    OBJETOS: [
        ["WEB", "KEY"], ["MESA", "SOFA"], ["SILLA", "LAPIZ"], ["RADIO", "TAPA"], ["RELOJ", "CABLE"], 
        ["ESPEJO", "CUADRO"], ["MALETA", "BOLSA"], ["LAMPARA", "TELEFONO"], ["CEPILLO", "GUITARRA"], ["MARTILLO", "TALADRO"],
        ["MOCHILA", "BATERIA"], ["TECLADO", "TELEVISOR"], ["PROYECTOR", "LINTERNA"], ["ASPIRADORA", "CALCULADORA"], ["VENTILADOR", "MICROSCOPIO"],
        ["AUDIFONOS", "DICCIONARIO"], ["PARLANTE", "TELEFONIA"], ["CALENDARIO", "PASAPORTE"], ["REFRIGERADORA", "ESCRITORIO"], ["CIBERSEGURIDAD", "ALGORITMO"]
    ],
    PAISES: [
        ["USA", "SUI"], ["PERU", "CUBA"], ["CHILE", "IRAN"], ["MEXICO", "INDIA"], ["ESPAÑA", "EGIPTO"], 
        ["FRANCIA", "ITALIA"], ["ALEMANIA", "BELGICA"], ["COLOMBIA", "VIETNAM"], ["PORTUGAL", "POLONIA"], ["TAILANDIA", "ARGENTINA"],
        ["AUSTRALIA", "PARAGUAY"], ["INDONESIA", "NORUEGA"], ["MARRUECOS", "DINAMARCA"], ["KAZAJISTAN", "SUDÁFRICA"], ["MADAGASCAR", "AZERBAIYAN"],
        ["LUXEMBURGO", "SINGAPUR"], ["FINLANDIA", "HONDURAS"], ["FILIPINAS", "PAQUISTAN"], ["NICARAGUA", "ESLOVENIA"], ["AFGANISTAN", "UZBEKISTAN"]
    ]
};



// --- VARIABLES DE ESTADO ---
let currentLevel = 1;
let selectedCategory = "";
let selectedWord = "";
let guessedLetters = [];
let mistakes = 0;
const MAX_ATTEMPTS = 6;

// --- ELEMENTOS DEL DOM ---
const canvas = document.getElementById("hangmanCanvas");
const ctx = canvas.getContext("2d");
const setupScreen = document.getElementById("setupScreen");
const gameScreen = document.getElementById("gameScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const wordDisplay = document.getElementById("wordDisplay");
const keyboard = document.getElementById("keyboard");
const nextBtn = document.getElementById("nextBtn");

// --- LÓGICA DE INICIO ---

/**
 * Inicia el modo de juego según la categoría seleccionada
 */
function startLevelMode(cat) {
    selectedCategory = cat;
    currentLevel = 1;
    setupScreen.style.display = "none";
    gameOverScreen.style.display = "none";
    gameScreen.style.display = "block";
    loadLevel();
}

/**
 * Carga la palabra y limpia el tablero para el nivel actual
 */
function loadLevel() {
    mistakes = 0;
    guessedLetters = [];
    
    // Seleccionar palabra aleatoria del bloque de dificultad correspondiente
    let diffIdx = currentLevel - 1; 
    let wordPool = rawData[selectedCategory][diffIdx];
    selectedWord = wordPool[Math.floor(Math.random() * wordPool.length)].toUpperCase();
    
    // Actualizar UI
    document.getElementById("lvlNum").innerText = currentLevel;
    document.getElementById("catName").innerText = selectedCategory;
    nextBtn.style.display = "none";
    
    drawHangman();
    createKeyboard();
    renderWord();
}

// --- LÓGICA DEL JUEGO ---

function createKeyboard() {
    keyboard.innerHTML = "";
    "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".split("").forEach(letter => {
        const btn = document.createElement("button");
        btn.innerText = letter;
        btn.className = "key";
        btn.onclick = () => handleGuess(letter, btn);
        keyboard.appendChild(btn);
    });
}

function handleGuess(letter, btn) {
    btn.disabled = true;
    if (selectedWord.includes(letter)) {
        guessedLetters.push(letter);
        renderWord();
    } else {
        mistakes++;
        drawHangman();
        if (mistakes === MAX_ATTEMPTS) triggerGameOver();
    }
}

function renderWord() {
    const display = selectedWord.split("").map(l => guessedLetters.includes(l) ? l : "_").join(" ");
    wordDisplay.innerText = display;
    
    // Condición de victoria del nivel
    if (!display.includes("_")) {
        document.querySelectorAll(".key").forEach(k => k.disabled = true);
        if (currentLevel === 20) {
            alert("¡INCREÍBLE! Has completado los 20 niveles de ARCADO 🏆");
            location.reload();
        } else {
            nextBtn.style.display = "block";
        }
    }
}

function nextLevel() {
    currentLevel++;
    loadLevel();
}

function triggerGameOver() {
    gameScreen.style.display = "none";
    gameOverScreen.style.display = "block";
    
    document.getElementById("revealWord").innerText = selectedWord;
    // Puntaje es el número de niveles completados totalmente
    document.getElementById("finalLevel").innerText = currentLevel - 1;
}

// --- DIBUJO ---

function drawHangman() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#5D4037"; // Color madera
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    
    // Base y Poste (Siempre visibles)
    ctx.beginPath();
    ctx.moveTo(20, 180); ctx.lineTo(180, 180); // Suelo
    ctx.moveTo(50, 180); ctx.lineTo(50, 20);   // Poste vertical
    ctx.lineTo(130, 20); ctx.lineTo(130, 40);  // Percha
    ctx.stroke();

    // Personaje (6 partes)
    ctx.lineWidth = 3;
    ctx.strokeStyle = (mistakes >= 5) ? "#E67E22" : "#2C3E50"; // Naranja si está a punto de morir

    if (mistakes > 0) { // Cabeza
        ctx.beginPath(); ctx.arc(130, 55, 15, 0, Math.PI * 2); ctx.stroke();
    }
    if (mistakes > 1) { // Tronco
        ctx.beginPath(); ctx.moveTo(130, 70); ctx.lineTo(130, 125); ctx.stroke();
    }
    if (mistakes > 2) { // Brazo I
        ctx.beginPath(); ctx.moveTo(130, 80); ctx.lineTo(105, 105); ctx.stroke();
    }
    if (mistakes > 3) { // Brazo D
        ctx.beginPath(); ctx.moveTo(130, 80); ctx.lineTo(155, 105); ctx.stroke();
    }
    if (mistakes > 4) { // Pierna I
        ctx.beginPath(); ctx.moveTo(130, 125); ctx.lineTo(110, 160); ctx.stroke();
    }
    if (mistakes > 5) { // Pierna D
        ctx.beginPath(); ctx.moveTo(130, 125); ctx.lineTo(150, 160); ctx.stroke();
    }

}
