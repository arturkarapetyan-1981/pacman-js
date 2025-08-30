document.addEventListener('DOMContentLoaded', function() {
    // Game state variables
    let score = 0;
    let lives = 3;
    let gameOver = false;
    let gameWon = false;
    let gameStarted = false;
    let gamePaused = false;
    let powerPelletActive = false;
    let difficulty = 'easy';
    let pacmanInterval, ghostInterval, collisionInterval, winCheckInterval;
    
    // Game elements
    const startPage = document.getElementById('start-page');
    const gamePage = document.getElementById('game-page');
    const gameBoard = document.getElementById('game-board');
    const scoreDisplay = document.getElementById('score');
    const finalScoreDisplay = document.getElementById('final-score');
    const rulesModal = document.getElementById('rules-modal');
    const pauseModal = document.getElementById('pause-modal');
    const gameoverModal = document.getElementById('gameover-modal');
    const livesContainer = document.getElementById('lives-container');
    const gameOutcome = document.getElementById('gameoutcome');
    
    // Game constants
    const BOARD_SIZE = 19;
    const PACMAN_SPEED = {
        easy: 200,
        medium: 150,
        hard: 100
    };
    const GHOST_SPEED = {
        easy: 250,
        medium: 200,
        hard: 150
    };
    
    // Game maps for different difficulties (0 = empty, 1 = wall, 2 = dot, 3 = power pellet)
    const gameMaps = {
        easy: [
            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
            [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1],
            [1, 2, 1, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 1, 2, 1],
            [1, 3, 1, 0, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 0, 1, 3, 1],
            [1, 2, 1, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 1, 2, 1],
            [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
            [1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1],
            [1, 2, 2, 2, 2, 2, 1, 2, 2, 1, 2, 2, 1, 2, 2, 2, 2, 2, 1],
            [1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1],
            [0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0],
            [1, 1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1],
            [0, 0, 0, 0, 0, 2, 0, 0, 1, 0, 1, 0, 0, 2, 0, 0, 0, 0, 0],
            [1, 1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1],
            [0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0],
            [1, 1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1],
            [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1],
            [1, 2, 1, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 1, 2, 1],
            [1, 3, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 3, 1],
            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        ],
        medium: [
            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
            [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1],
            [1, 2, 1, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 1, 2, 1],
            [1, 3, 1, 0, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 0, 1, 3, 1],
            [1, 2, 1, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 1, 2, 1],
            [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
            [1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1],
            [1, 2, 2, 2, 2, 2, 1, 2, 2, 1, 2, 2, 1, 2, 2, 2, 2, 2, 1],
            [1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1],
            [0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0],
            [1, 1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1],
            [0, 0, 0, 0, 0, 2, 0, 0, 1, 0, 1, 0, 0, 2, 0, 0, 0, 0, 0],
            [1, 1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1],
            [0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0],
            [1, 1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1],
            [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1],
            [1, 2, 1, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 1, 2, 1],
            [1, 3, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 3, 1],
            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        ],
        hard: [
            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
            [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1],
            [1, 2, 1, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 1, 2, 1],
            [1, 3, 1, 0, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 0, 1, 3, 1],
            [1, 2, 1, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 1, 2, 1],
            [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
            [1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1],
            [1, 2, 2, 2, 2, 2, 1, 2, 2, 1, 2, 2, 1, 2, 2, 2, 2, 2, 1],
            [1, 1, 1, 1, 1, 2, 1, 1, 0, 1, 0, 1, 1, 2, 1, 1, 1, 1, 1],
            [0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0],
            [1, 1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1],
            [0, 0, 0, 0, 0, 2, 0, 0, 1, 0, 1, 0, 0, 2, 0, 0, 0, 0, 0],
            [1, 1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1],
            [0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0, 0, 1, 2, 1, 0, 0, 0, 0],
            [1, 1, 1, 1, 1, 2, 1, 0, 1, 1, 1, 0, 1, 2, 1, 1, 1, 1, 1],
            [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 1],
            [1, 2, 1, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 1, 2, 1],
            [1, 3, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 3, 1],
            [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        ]
    };
    
    let map = [];
    let pacmanPosition = { x: 9, y: 15 };
    let pacmanDirection = 'LEFT';
    let nextDirection = 'LEFT';
    let ghosts = [];
    
    // Initialize game
    function initGame() {
        // Clear any existing intervals
        clearIntervals();
        
        // Get selected difficulty
        const difficultyEl = document.querySelector('input[name="difficulty"]:checked');
        difficulty = difficultyEl ? difficultyEl.value : 'easy';
        
        // Initialize map based on difficulty
        const initialMap = gameMaps[difficulty];
        map = initialMap.map(row => 
            row.map(cell => {
                if (cell === 0) return 'empty';
                if (cell === 1) return 'wall';
                if (cell === 2) return 'dot';
                if (cell === 3) return 'powerPellet';
                return 'empty';
            })
        );
        
        // Reset game state
        score = 0;
        lives = 3;
        gameOver = false;
        gameWon = false;
        gameStarted = true;
        gamePaused = false;
        powerPelletActive = false;
        pacmanPosition = { x: 9, y: 15 };
        pacmanDirection = 'LEFT';
        nextDirection = 'LEFT';
        
        // Initialize ghosts - position them differently based on difficulty
        if (difficulty === 'easy') {
            ghosts = [
                { id: 1, position: { x: 8, y: 9 }, direction: 'UP', isScared: false },
                { id: 2, position: { x: 9, y: 9 }, direction: 'UP', isScared: false },
                { id: 3, position: { x: 10, y: 9 }, direction: 'UP', isScared: false },
            ];
        } else if (difficulty === 'medium') {
            ghosts = [
                { id: 1, position: { x: 8, y: 9 }, direction: 'UP', isScared: false },
                { id: 2, position: { x: 9, y: 9 }, direction: 'UP', isScared: false },
                { id: 3, position: { x: 10, y: 9 }, direction: 'UP', isScared: false },
                { id: 4, position: { x: 7, y: 9 }, direction: 'UP', isScared: false },
            ];
        } else { // hard
            ghosts = [
                { id: 1, position: { x: 8, y: 9 }, direction: 'UP', isScared: false },
                { id: 2, position: { x: 9, y: 9 }, direction: 'UP', isScared: false },
                { id: 3, position: { x: 10, y: 9 }, direction: 'UP', isScared: false },
                { id: 4, position: { x: 7, y: 9 }, direction: 'UP', isScared: false },
                { id: 5, position: { x: 11, y: 9 }, direction: 'UP', isScared: false },
            ];
        }
        
        // Update UI
        scoreDisplay.textContent = score;
        updateLivesDisplay();
        renderGameBoard();
        
        // Show game page, hide start page
        startPage.classList.add('hidden');
        gamePage.classList.remove('hidden');
        
        // Start game loop
        startGameLoop();
    }
    
    // Clear all intervals
    function clearIntervals() {
        if (pacmanInterval) clearInterval(pacmanInterval);
        if (ghostInterval) clearInterval(ghostInterval);
        if (collisionInterval) clearInterval(collisionInterval);
        if (winCheckInterval) clearInterval(winCheckInterval);
    }
    
    // Render game board
    function renderGameBoard() {
        gameBoard.innerHTML = '';
        gameBoard.className = 'bg-black border-4 border-blue-800 rounded-lg overflow-hidden mx-auto';
        
        for (let y = 0; y < BOARD_SIZE; y++) {
            const row = document.createElement('div');
            row.className = 'flex';
            
            for (let x = 0; x < BOARD_SIZE; x++) {
                const cell = document.createElement('div');
                cell.className = 'cell relative';
                cell.dataset.x = x;
                cell.dataset.y = y;
                
                // Check if Pac-Man is at this position
                if (pacmanPosition.x === x && pacmanPosition.y === y) {
                    const pacmanEl = document.createElement('div');
                    pacmanEl.className = 'w-full h-full bg-yellow-400 rounded-full flex justify-center items-center relative';
                    
                    // Create mouth effect based on direction
                    const mouth = document.createElement('div');
                    mouth.className = 'absolute w-1/2 h-1/2 bg-black';
                    
                    if (pacmanDirection === 'RIGHT') {
                        mouth.className += ' rounded-r-full -left-1/4';
                    } else if (pacmanDirection === 'LEFT') {
                        mouth.className += ' rounded-l-full -right-1/4';
                    } else if (pacmanDirection === 'UP') {
                        mouth.className += ' rounded-t-full -bottom-1/4 left-1/4';
                    } else if (pacmanDirection === 'DOWN') {
                        mouth.className += ' rounded-b-full -top-1/4 left-1/4';
                    }
                    
                    pacmanEl.appendChild(mouth);
                    cell.appendChild(pacmanEl);
                } 
                // Check if a ghost is at this position
                else if (ghosts.some(ghost => ghost.position.x === x && ghost.position.y === y)) {
                    const ghost = ghosts.find(g => g.position.x === x && g.position.y === y);
                    const ghostEl = document.createElement('div');
                    ghostEl.className = `w-full h-full rounded-full ghost ${ghost.isScared ? 'bg-blue-500 scared' : 'bg-red-500'}`;
                    cell.appendChild(ghostEl);
                }
                // Render cell content
                else {
                    switch (map[y][x]) {
                        case 'wall':
                            cell.className += ' bg-blue-800';
                            break;
                        case 'dot':
                            cell.className += ' bg-black flex justify-center items-center';
                            const dot = document.createElement('div');
                            dot.className = 'dot w-1/2 h-1/2 rounded-full bg-yellow-300';
                            cell.appendChild(dot);
                            break;
                        case 'powerPellet':
                            cell.className += ' bg-black flex justify-center items-center';
                            const pellet = document.createElement('div');
                            pellet.className = 'power-pellet w-3/4 h-3/4 rounded-full bg-yellow-400';
                            cell.appendChild(pellet);
                            break;
                        default:
                            cell.className += ' bg-black';
                            break;
                    }
                }
                
                row.appendChild(cell);
            }
            
            gameBoard.appendChild(row);
        }
    }
    
    // Update lives display
    function updateLivesDisplay() {
        livesContainer.innerHTML = '';
        
        for (let i = 0; i < lives; i++) {
            const life = document.createElement('div');
            life.className = 'w-6 h-6 bg-yellow-400 rounded-full';
            livesContainer.appendChild(life);
        }
    }
    
    // Check if a position is valid (not a wall)
    function isValidPosition(position) {
        if (
            position.x < 0 || 
            position.x >= BOARD_SIZE || 
            position.y < 0 || 
            position.y >= BOARD_SIZE
        ) {
            return false;
        }
        
        return map[position.y][position.x] !== 'wall';
    }
    
    // Get opposite direction
    function getOppositeDirection(direction) {
        switch (direction) {
            case 'UP': return 'DOWN';
            case 'DOWN': return 'UP';
            case 'LEFT': return 'RIGHT';
            case 'RIGHT': return 'LEFT';
        }
    }
    
    // Create collection effect
    function createCollectEffect(x, y, isPowerPellet = false) {
        const cell = document.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
        if (!cell) return;
        
        const effect = document.createElement('div');
        effect.className = `absolute inset-0 rounded-full ${isPowerPellet ? 'bg-yellow-400' : 'bg-yellow-300'} collecting`;
        effect.style.zIndex = '10';
        cell.appendChild(effect);
        
        // Remove effect after animation completes
        setTimeout(() => {
            if (cell.contains(effect)) {
                cell.removeChild(effect);
            }
        }, 300);
    }
    
    // Move Pac-Man
    function movePacman() {
        if (gamePaused || gameOver || gameWon) return;
        
        const newPosition = { ...pacmanPosition };
        
        switch (nextDirection) {
            case 'UP': newPosition.y--; break;
            case 'DOWN': newPosition.y++; break;
            case 'LEFT': newPosition.x--; break;
            case 'RIGHT': newPosition.x++; break;
        }
        
        // Check if the new position is valid
        if (isValidPosition(newPosition)) {
            pacmanDirection = nextDirection;
            pacmanPosition = newPosition;
            
            // Check if Pac-Man ate a dot or power pellet
            const cellType = map[pacmanPosition.y][pacmanPosition.x];
            if (cellType === 'dot' || cellType === 'powerPellet') {
                // Create collection effect
                createCollectEffect(pacmanPosition.x, pacmanPosition.y, cellType === 'powerPellet');
                
                // Update the map
                map[pacmanPosition.y][pacmanPosition.x] = 'empty';
                
                // Update score
                score += cellType === 'powerPellet' ? 50 : 10;
                scoreDisplay.textContent = score;
                
                // Activate power pellet
                if (cellType === 'powerPellet') {
                    powerPelletActive = true;
                    // Make ghosts scared
                    ghosts.forEach(ghost => ghost.isScared = true);
                    
                    // Reset power pellet after 10 seconds
                    setTimeout(() => {
                        powerPelletActive = false;
                        ghosts.forEach(ghost => ghost.isScared = false);
                    }, 10000);
                }
            }
        }
        
        renderGameBoard();
    }
    
    // Move ghosts
    function moveGhosts() {
        if (gamePaused || gameOver || gameWon) return;
        
        ghosts.forEach(ghost => {
            const possibleDirections = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
            const validDirections = possibleDirections.filter(dir => {
                const testPosition = { ...ghost.position };
                
                switch (dir) {
                    case 'UP': testPosition.y--; break;
                    case 'DOWN': testPosition.y++; break;
                    case 'LEFT': testPosition.x--; break;
                    case 'RIGHT': testPosition.x++; break;
                }
                
                return isValidPosition(testPosition) && dir !== getOppositeDirection(ghost.direction);
            });
            
            // Choose a random valid direction
            const newDirection = validDirections.length > 0 
                ? validDirections[Math.floor(Math.random() * validDirections.length)]
                : getOppositeDirection(ghost.direction);
            
            const newPosition = { ...ghost.position };
            
            switch (newDirection) {
                case 'UP': newPosition.y--; break;
                case 'DOWN': newPosition.y++; break;
                case 'LEFT': newPosition.x--; break;
                case 'RIGHT': newPosition.x++; break;
            }
            
            ghost.position = newPosition;
            ghost.direction = newDirection;
        });
        
        renderGameBoard();
    }
    
    // Check for collisions with ghosts
    function checkCollisions() {
        if (gamePaused || gameOver || gameWon) return;
        
        ghosts.forEach(ghost => {
            if (
                ghost.position.x === pacmanPosition.x && 
                ghost.position.y === pacmanPosition.y
            ) {
                if (powerPelletActive && ghost.isScared) {
                    // Pac-Man eats the ghost
                    score += 200;
                    scoreDisplay.textContent = score;
                    // Reset the ghost
                    ghost.position = { x: 9, y: 9 };
                    ghost.isScared = false;
                } else {
                    // Ghost catches Pac-Man
                    if (lives > 1) {
                        lives--;
                        updateLivesDisplay();
                        pacmanPosition = { x: 9, y: 15 };
                        pacmanDirection = 'LEFT';
                        nextDirection = 'LEFT';
                    } else {
                        gameOver = true;
                        finalScoreDisplay.textContent = score;
                        gameOutcome.textContent = 'GAME OVER';
                        gameOutcome.classList.remove('text-green-500');
                        gameOutcome.classList.add('text-red-500');
                        gameoverModal.classList.remove('hidden');
                        clearIntervals();
                    }
                }
            }
        });
    }
    
    // Check if all dots are collected
    function checkWinCondition() {
        if (gamePaused || gameOver || gameWon) return;
        
        const dotsRemaining = map.some(row => 
            row.some(cell => cell === 'dot' || cell === 'powerPellet')
        );
        
        if (!dotsRemaining) {
            gameWon = true;
            finalScoreDisplay.textContent = score;
            gameOutcome.textContent = 'YOU WIN!';
            gameOutcome.classList.remove('text-red-500');
            gameOutcome.classList.add('text-green-500');
            gameoverModal.classList.remove('hidden');
            clearIntervals();
        }
    }
    
    // Start game loop
    function startGameLoop() {
        // Set up intervals for game movement
        pacmanInterval = setInterval(movePacman, PACMAN_SPEED[difficulty]);
        ghostInterval = setInterval(moveGhosts, GHOST_SPEED[difficulty]);
        collisionInterval = setInterval(checkCollisions, 100);
        winCheckInterval = setInterval(checkWinCondition, 500);
    }
    
    // Event listeners
    document.getElementById('start-btn').addEventListener('click', initGame);
    
    document.getElementById('rules-btn').addEventListener('click', function() {
        rulesModal.classList.remove('hidden');
    });
    
    document.getElementById('close-rules').addEventListener('click', function() {
        rulesModal.classList.add('hidden');
    });
    
    document.getElementById('pause-btn').addEventListener('click', function() {
        gamePaused = true;
        pauseModal.classList.remove('hidden');
    });
    
    document.getElementById('resume-btn').addEventListener('click', function() {
        gamePaused = false;
        pauseModal.classList.add('hidden');
    });
    
    document.getElementById('menu-btn').addEventListener('click', function() {
        clearIntervals();
        gamePage.classList.add('hidden');
        startPage.classList.remove('hidden');
        gameStarted = false;
    });
    
    document.getElementById('menu-btn-2').addEventListener('click', function() {
        clearIntervals();
        pauseModal.classList.add('hidden');
        gamePage.classList.add('hidden');
        startPage.classList.remove('hidden');
        gameStarted = false;
    });
    
    document.getElementById('restart-btn').addEventListener('click', function() {
        gameoverModal.classList.add('hidden');
        initGame();
    });
    
    document.getElementById('menu-btn-3').addEventListener('click', function() {
        clearIntervals();
        gameoverModal.classList.add('hidden');
        gamePage.classList.add('hidden');
        startPage.classList.remove('hidden');
        gameStarted = false;
    });
    
    // Keyboard controls
    document.addEventListener('keydown', function(e) {
        if (!gameStarted || gamePaused) return;
        
        switch (e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                nextDirection = 'UP';
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                nextDirection = 'DOWN';
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                nextDirection = 'LEFT';
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                nextDirection = 'RIGHT';
                break;
            case ' ':
            case 'Escape':
                gamePaused = !gamePaused;
                if (gamePaused) {
                    pauseModal.classList.remove('hidden');
                } else {
                    pauseModal.classList.add('hidden');
                }
                break;
        }
    });
    
    // Mobile controls
    document.getElementById('up-btn').addEventListener('click', function() {
        if (gameStarted && !gamePaused) nextDirection = 'UP';
    });
    
    document.getElementById('down-btn').addEventListener('click', function() {
        if (gameStarted && !gamePaused) nextDirection = 'DOWN';
    });
    
    document.getElementById('left-btn').addEventListener('click', function() {
        if (gameStarted && !gamePaused) nextDirection = 'LEFT';
    });
    
    document.getElementById('right-btn').addEventListener('click', function() {
        if (gameStarted && !gamePaused) nextDirection = 'RIGHT';
    });
    
    // Swipe controls for mobile
    let touchStartX = 0;
    let touchStartY = 0;
    
    document.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    });
    
    document.addEventListener('touchend', function(e) {
        if (!gameStarted || gamePaused) return;
        
        const touchEndX = e.changedTouches[0].screenX;
        const touchEndY = e.changedTouches[0].screenY;
        
        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;
        
        // Minimum swipe distance
        if (Math.max(Math.abs(diffX), Math.abs(diffY)) < 30) return;
        
        if (Math.abs(diffX) > Math.abs(diffY)) {
            // Horizontal swipe
            if (diffX > 0) {
                nextDirection = 'RIGHT';
            } else {
                nextDirection = 'LEFT';
            }
        } else {
            // Vertical swipe
            if (diffY > 0) {
                nextDirection = 'DOWN';
            } else {
                nextDirection = 'UP';
            }
        }
    });
    
    // Initial render
    renderGameBoard();
});
