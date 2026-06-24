// === AUDIO GLOBAL ===
let backgroundMusic;

function toggleMusic() {
    if (backgroundMusic) {
        if (backgroundMusic.paused) {
            backgroundMusic.play();
        } else {
            backgroundMusic.pause();
        }
    }
}

function loadHome() {
    document.getElementById("content").innerHTML = `
        <div class="home-container">
            <h1 class="title-8bit">🛸 UFO Battle!</h1>
            <p>Defend Earth by destroying as many UFOs as you can before time runs out.<br>
            Choose your preferences, aim precisely, and earn your spot in the top 10!</p>
            <button class="btn btn-play btn-lg" onclick="loadPlay()">Play Now</button>
            <div class="mt-4">
                <img src="https://media.tenor.com/BaZdtC7dC5sAAAAi/ufo-aliens.gif" class="img-fluid" width="200">
            </div>
        </div>
    `;

    // === REPRODUCIR MÚSICA DE FONDO ===
if (!backgroundMusic) {
    backgroundMusic = new Audio("audio/music.mp3");
    backgroundMusic.loop = true;       // Repite en bucle
    backgroundMusic.volume = 0.3;      // Volumen (0.0 a 1.0)
    backgroundMusic.play().catch(() => {
        console.log("Autoplay blocked — waiting for user interaction");
    });
}

}




function loadPlay() {

    let score = 0;

    const prefs = JSON.parse(localStorage.getItem("preferences")) || {
        numUfos: 5,
        gameTime: 60,
        doubleSpeed: false
    };

    document.getElementById("content").innerHTML = `
        <div class="text-center text-light">
            <h2 class="title-8bit mb-4">Play</h2>

            <div id="gameInfo" class="mb-3">
                <p><strong>UFOs:</strong> ${prefs.numUfos} | 
                <strong>Time:</strong> ${prefs.gameTime}s | 
                <strong>Double Speed:</strong> ${prefs.doubleSpeed ? "ON" : "OFF"}</p>
            </div>

            <div id="gameArea"></div>

            <div id="scoreBoard" class="mt-3">
                <p>Score: <span id="score">0</span></p>
                <p>Time left: <span id="timeLeft">${prefs.gameTime}</span>s</p>
            </div>
        </div>
    `;

    // === Generación dinámica de UFOs ===
const gameArea = document.getElementById("gameArea");
const numUfos = prefs.numUfos;
const ufoSpeed = prefs.doubleSpeed ? 4 : 2; // velocidad según preferencias

for (let i = 0; i < numUfos; i++) {
    const ufo = document.createElement("img");
    ufo.src = "img/8BIT UFO.png";

    ufo.classList.add("gameUfo");

    // Posición inicial aleatoria
    ufo.style.left = Math.random() * (gameArea.offsetWidth - 60) + "px";
    ufo.style.top = Math.random() * (gameArea.offsetHeight - 60) + "px";

    // Dirección inicial aleatoria
    let dirX = Math.random() > 0.5 ? 1 : -1;
    let dirY = Math.random() > 0.5 ? 1 : -1;

    // Posiciones iniciales numéricas
    let posX = parseFloat(ufo.style.left);
    let posY = parseFloat(ufo.style.top);

    // Movimiento continuo del UFO
    setInterval(() => {
        posX += dirX * ufoSpeed;
        posY += dirY * ufoSpeed;

        // Rebote en los bordes horizontales
        if (posX <= 0 || posX >= gameArea.offsetWidth - 60) dirX *= -1;

        // Rebote en los bordes verticales
        if (posY <= 0 || posY >= gameArea.offsetHeight - 60) dirY *= -1;

        // Actualizar posición
        ufo.style.left = posX + "px";
        ufo.style.top = posY + "px";
    }, 30);

    // Añadir al área de juego
    gameArea.appendChild(ufo);
}


// Crear la nave
const player = document.createElement("img");
player.id = "player";
player.src = "img/xwing_player.png";
gameArea.appendChild(player);


// Posición inicial de la nave (centrada abajo)
let playerX = gameArea.offsetWidth / 2 - 25;
let playerY = gameArea.offsetHeight - 60;
player.style.left = playerX + "px";
player.style.top = playerY + "px";

// Movimiento del jugador
document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" && playerX > 0) {
        playerX -= 20;
    } else if (e.key === "ArrowRight" && playerX < gameArea.offsetWidth - 50) {
        playerX += 20;
    } else if (e.code === "Space") {
        shootMissile();
    }
    player.style.left = playerX + "px";
});


    // === TEMPORIZADOR Y FIN DE PARTIDA ===
    let timeLeft = prefs.gameTime;
    const timeDisplay = document.getElementById("timeLeft");
    let timerInterval;
    
    function startTimer() {
        timerInterval = setInterval(() => {
            timeLeft--;
            timeDisplay.textContent = timeLeft;
    
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                endGame();
            }
        }, 1000);
    }
    
    startTimer();

// === FUNCIONALIDAD DE DISPARO ===
function shootMissile() {
    const missile = document.createElement("div");
    missile.classList.add("missile");
    missile.style.left = (playerX + 32) + "px";
    missile.style.top = (playerY - 10) + "px";
    gameArea.appendChild(missile);

    const missileInterval = setInterval(() => {
        let missileY = parseFloat(missile.style.top);
        missileY -= 8;
        missile.style.top = missileY + "px";

        // Comprobar colisión con UFOs
        const ufos = document.querySelectorAll(".gameUfo");
        ufos.forEach(ufo => {
            if (isCollision(missile, ufo)) {
                // Eliminar misil y UFO
                missile.remove();
                ufo.remove();
               
               
                if (document.querySelectorAll(".gameUfo").length === 0) {
                    generateUFOs(); // regenerar
                }
                
                clearInterval(missileInterval);

                // Actualizar puntuación
                score += 100;

                document.getElementById("score").textContent = score;
            }
        });

        // Eliminar misil si sale del área
        if (missileY < 0) {
            missile.remove();
            clearInterval(missileInterval);
        }
    }, 20);

    function isCollision(a, b) {
        const aRect = a.getBoundingClientRect();
        const bRect = b.getBoundingClientRect();
    
        return !(
            aRect.bottom < bRect.top ||
            aRect.top > bRect.bottom ||
            aRect.right < bRect.left ||
            aRect.left > bRect.right
        );
    }
    if (prefs.doubleSpeed) {
        const remaining = document.querySelectorAll(".gameUfo").length;
        if (remaining === Math.floor(numUfos / 2)) {
            document.querySelectorAll(".gameUfo").forEach(ufo => {
                // duplicar la velocidad
                ufo.dataset.speed = ufo.dataset.speed ? ufo.dataset.speed * 2 : ufoSpeed * 2;
            });
        }
    }
    
}

function endGame() {

    // Ajuste de puntuación final según el enunciado
let finalScore = score;

// 1. División según el tiempo elegido (en segundos)
if (prefs.gameTime === 120) finalScore /= 2;
if (prefs.gameTime === 180) finalScore /= 3;

// 2. Penalización por número de UFOs
finalScore -= (prefs.numUfos - 1) * 50;

// 3. Bonificación por doble velocidad
if (prefs.doubleSpeed) finalScore += 250;

if (finalScore < 0) finalScore = 0;

// Actualizar puntuación mostrada
score = Math.floor(finalScore);

    // Detener todos los intervalos activos
    clearInterval(timerInterval);
    const highestInterval = setInterval(() => {}, 0);
    for (let i = 0; i <= highestInterval; i++) clearInterval(i);

    // Mostrar mensaje de fin de partida y guardar record
    document.getElementById("content").innerHTML = `
        <div class="text-center text-light">
            <h2 class="title-8bit mb-4">Time finnished</h2>
            <p class="mb-3">Final Score: <strong>${score}</strong></p>
            <div id="saveRecord" class="mt-3">
                <input type="text" id="playerName" class="form-control text-center mb-3" placeholder="Enter your name">
                <button class="btn btn-play" id="saveBtn">Save Record</button>
                <button class="btn btn-play mt-2" onclick="loadHome()">Back to Home</button>
            </div>
            <div id="resultMsg" class="mt-3"></div>
        </div>
    `;

    document.getElementById("saveBtn").addEventListener("click", async () => {
        const name = document.getElementById("playerName").value.trim();
        if (!name) {
            document.getElementById("resultMsg").innerHTML = `<p style="color:red;">Please enter your name</p>`;
            return;
        }

        // Construir el objeto de datos
        const record = {
            player: name,
            points: score,
            date: new Date().toISOString()
        };

        try {
            const response = await fetch("http://wd.etsisi.upm.es:10000/records", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(record)
            });

            if (response.ok) {
                document.getElementById("resultMsg").innerHTML = `<p style="color:#00ffff;">Record saved successfully!</p>`;
            } else {
                document.getElementById("resultMsg").innerHTML = `<p style="color:red;">Error saving record.</p>`;
            }
        } catch (error) {
            document.getElementById("resultMsg").innerHTML = `<p style="color:red;">Connection error.</p>`;
        }
    
    });
}

function generateUFOs() {
    const numUfos = prefs.numUfos;
    const ufoSpeed = prefs.doubleSpeed ? 4 : 2;

    for (let i = 0; i < numUfos; i++) {
        const ufo = document.createElement("img");
        ufo.src = "img/8BIT UFO.png";
        ufo.classList.add("gameUfo");

        ufo.style.left = Math.random() * (gameArea.offsetWidth - 60) + "px";
        ufo.style.top = Math.random() * (gameArea.offsetHeight - 60) + "px";

        let dirX = Math.random() > 0.5 ? 1 : -1;
        let dirY = Math.random() > 0.5 ? 1 : -1;
        let posX = parseFloat(ufo.style.left);
        let posY = parseFloat(ufo.style.top);

        const moveInterval = setInterval(() => {
            posX += dirX * ufoSpeed;
            posY += dirY * ufoSpeed;

            if (posX <= 0 || posX >= gameArea.offsetWidth - 60) dirX *= -1;
            if (posY <= 0 || posY >= gameArea.offsetHeight - 60) dirY *= -1;

            ufo.style.left = posX + "px";
            ufo.style.top = posY + "px";
        }, 30);

        gameArea.appendChild(ufo);
    }
}


}





function loadPreferences() {
    document.getElementById("content").innerHTML = `
        <div class="text-center text-light">
            <h2 class="mb-4 title-8bit">Preferences</h2>
            <form id="preferencesForm" class="mx-auto" style="max-width:400px; text-align:left;">

                <div class="mb-3">
                    <label for="numUfos" class="form-label">Number of UFOs</label>
                    <select id="numUfos" class="form-select">
                        <option value="1">1</option>
                        <option value="5" selected>5</option>
                        <option value="9">9</option>
                    </select>
                </div>

                <div class="mb-3">
                    <label for="gameTime" class="form-label">Game Time (seconds)</label>
                    <select id="gameTime" class="form-select">
                        <option value="10" selected>10</option>
                        <option value="60" selected>60</option>
                        <option value="120">120</option>
                        <option value="180">180</option>
                    </select>
                </div>

                <div class="form-check mb-3">
                    <input type="checkbox" id="doubleSpeed" class="form-check-input">
                    <label class="form-check-label" for="doubleSpeed">Double Speed</label>
                </div>

                <button type="button" class="btn btn-play btn-lg w-100" onclick="savePreferences()">Save Preferences</button>
            </form>
        </div>
    `;

    const saved = JSON.parse(localStorage.getItem("preferences"));
    if (saved) {
        document.getElementById("numUfos").value = saved.numUfos;
        document.getElementById("gameTime").value = saved.gameTime;
        document.getElementById("doubleSpeed").checked = saved.doubleSpeed;
    }
}

function savePreferences() {
    const preferences = {
        numUfos: document.getElementById("numUfos").value,
        gameTime: document.getElementById("gameTime").value,
        doubleSpeed: document.getElementById("doubleSpeed").checked
    };

    localStorage.setItem("preferences", JSON.stringify(preferences));

    document.getElementById("content").innerHTML += `
        <div class="alert alert-success mt-4 text-center" role="alert">
            Preferences saved successfully!
        </div>
    `;
}


async function loadRecords() {
    document.getElementById("content").innerHTML = `
        <div class="text-center text-light">
            <h2 class="title-8bit mb-4">Top Records</h2>
            <p class="mb-3">Loading records...</p>
            <div id="recordsTable" class="mt-4"></div>
        </div>
    `;

    try {
        const response = await fetch("http://wd.etsisi.upm.es:10000/records");
        if (!response.ok) throw new Error("Server error");

        const records = await response.json();

        if (records.length === 0) {
            document.getElementById("recordsTable").innerHTML =
                `<p>No records found.</p>`;
            return;
        }

        // Ordenar por puntuación descendente y top10
        const top10 = records.sort((a, b) => b.points - a.points).slice(0, 10);

        

        // Crear tabla HTML
        let html = `
            <table class="table table-dark table-bordered table-striped mx-auto" style="max-width:600px;">
                <thead>
                    <tr>
                        <th>Position</th>
                        <th>Player</th>
                        <th>Points</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody>
        `;

        records.forEach((record, index) => {
            html += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${record.player}</td>
                    <td>${record.points}</td>
                    <td>${new Date(record.date).toLocaleDateString()}</td>
                </tr>
            `;
        });

        html += "</tbody></table>";

        document.getElementById("recordsTable").innerHTML = html;
    } catch (error) {
        document.getElementById("recordsTable").innerHTML =
            `<p style="color:red;">Error loading records (offline or server unavailable).</p>`;
    }
}


function loadRegister() {
    document.getElementById("content").innerHTML = `
        <div class="text-center text-light">
            <h2 class="title-8bit mb-4">Register new User</h2>

            <form id="registerForm" class="mx-auto" style="max-width:400px; text-align:left;">
                <div class="mb-3">
                    <label for="username" class="form-label">User</label>
                    <input type="text" id="username" class="form-control" placeholder="User identifier">
                </div>

                <div class="mb-3">
                    <label for="email" class="form-label">Email</label>
                    <input type="email" id="email" class="form-control" placeholder="Email">
                </div>

                <div class="mb-3">
                    <label for="password" class="form-label">Password</label>
                    <input type="password" id="password" class="form-control" placeholder="Password">
                </div>

                <div class="mb-3">
                    <label for="repeatPassword" class="form-label">Repeat password</label>
                    <input type="password" id="repeatPassword" class="form-control" placeholder="Repeat password">
                </div>

                <button type="submit" class="btn btn-play w-100">Send</button>
            </form>

            <div id="registerMsg" class="mt-4"></div>
        </div>
    `;

    // Validación manual del formulario
    const form = document.getElementById("registerForm");
    const msgDiv = document.getElementById("registerMsg");

    form.addEventListener("submit", (event) => {
        event.preventDefault(); // Evita recarga

        // Obtener valores
        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const repeatPassword = document.getElementById("repeatPassword").value;

        // Limpiar mensaje anterior
        msgDiv.innerHTML = "";

        // Validaciones
        if (!username || !email || !password || !repeatPassword) {
            msgDiv.innerHTML = `<p style="color:red;">All fields are required.</p>`;
            return;
        }

        if (password !== repeatPassword) {
            msgDiv.innerHTML = `<p style="color:red;">Passwords do not match.</p>`;
            return;
        }

        // Simulación de registro correcto
        msgDiv.innerHTML = `<p style="color:#00ffff;">User registered successfully (simulation).</p>`;
        form.reset();
    });
}



function loadLogin() {
    document.getElementById("content").innerHTML = `
        <div class="text-center text-light">
            <h2 class="title-8bit mb-4">User Login</h2>

            <form id="loginForm" class="mx-auto" style="max-width:400px; text-align:left;">
                <div class="mb-3">
                    <label for="username" class="form-label">User</label>
                    <input type="text" id="username" class="form-control" placeholder="User identifier">
                </div>

                <div class="mb-3">
                    <label for="password" class="form-label">Password</label>
                    <input type="password" id="password" class="form-control" placeholder="Password">
                </div>

                <button type="submit" class="btn btn-play w-100">Send</button>
            </form>

            <div id="loginMsg" class="mt-4"></div>
        </div>
    `;

    const form = document.getElementById("loginForm");
    const msgDiv = document.getElementById("loginMsg");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        msgDiv.innerHTML = "";

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value.trim();

        if (!username || !password) {
            msgDiv.innerHTML = `<p style="color:red;">All fields are required.</p>`;
            return;
        }

        try {
            const response = await fetch("http://wd.etsisi.upm.es:10000/users/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ login: username, password: password })
            });

            const data = await response.json();

            // token puede venir en header o en body
            const tokenHeader = response.headers.get("Authorization");
            const tokenBody = data.Authorization;

            if (response.ok && (tokenHeader || tokenBody)) {
                const token = tokenHeader || tokenBody;
                localStorage.setItem("authToken", token);
                msgDiv.innerHTML = `<p style="color:#00ffff;">Login successful! Token stored.</p>`;
            } else {
                msgDiv.innerHTML = `<p style="color:red;">Login error. Invalid credentials (try user1/user1 or user2/user2).</p>`;
            }

        } catch (error) {
            console.error(error);
            msgDiv.innerHTML = `<p style="color:red;">Connection error or server unavailable.</p>`;
        }
    });
}




// Mostrar Home por defecto al cargar
window.onload = loadHome; 