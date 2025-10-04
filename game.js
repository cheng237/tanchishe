// 游戏配置
const config = {
    gridSize: 20, // 格子大小（像素）
    initialSpeed: 150, // 初始速度（毫秒/帧）
    speedIncrease: 2, // 每吃一个食物增加的速度（毫秒/帧）
    maxSpeed: 60 // 最大速度（毫秒/帧）
};

// 游戏状态
let gameState = {
    canvas: null,
    ctx: null,
    snake: [], // 蛇身体的坐标
    food: {x: 0, y: 0}, // 食物坐标
    direction: 'right', // 初始方向
    nextDirection: 'right', // 下一个方向
    gameLoop: null,
    score: 0,
    highScore: localStorage.getItem('snakeHighScore') || 0,
    gameActive: false,
    speed: config.initialSpeed,
    gridWidth: 0,
    gridHeight: 0
};

// DOM 元素
const elements = {
    canvas: document.getElementById('gameCanvas'),
    scoreDisplay: document.getElementById('score'),
    highScoreDisplay: document.getElementById('highScore'),
    finalScoreDisplay: document.getElementById('finalScore'),
    startButton: document.getElementById('startButton'),
    restartButton: document.getElementById('restartButton'),
    playAgainButton: document.getElementById('playAgainButton'),
    gameOverScreen: document.getElementById('gameOver'),
    upButton: document.getElementById('upButton'),
    downButton: document.getElementById('downButton'),
    leftButton: document.getElementById('leftButton'),
    rightButton: document.getElementById('rightButton')
};

// 初始化游戏
function initGame() {
    gameState.canvas = elements.canvas;
    gameState.ctx = gameState.canvas.getContext('2d');
    
    // 设置画布大小
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // 设置初始蛇身
    resetGame();
    
    // 显示初始高分
    elements.highScoreDisplay.textContent = gameState.highScore;
    
    // 添加事件监听器
    setupEventListeners();
    
    // 首次绘制游戏
    drawGame();
}

// 调整画布大小
function resizeCanvas() {
    const containerWidth = gameState.canvas.parentElement.clientWidth - 40; // 减去padding
    
    // 确保画布尺寸是网格大小的整数倍
    const width = Math.floor(containerWidth / config.gridSize) * config.gridSize;
    const height = width; // 保持正方形
    
    gameState.canvas.width = width;
    gameState.canvas.height = height;
    
    gameState.gridWidth = Math.floor(width / config.gridSize);
    gameState.gridHeight = Math.floor(height / config.gridSize);
    
    // 如果游戏正在进行，重绘
    if (gameState.gameActive) {
        drawGame();
    }
}

// 重置游戏状态
function resetGame() {
    // 初始蛇身（3个单位长）
    const centerX = Math.floor(gameState.gridWidth / 2);
    const centerY = Math.floor(gameState.gridHeight / 2);
    
    gameState.snake = [
        {x: centerX, y: centerY},
        {x: centerX - 1, y: centerY},
        {x: centerX - 2, y: centerY}
    ];
    
    gameState.direction = 'right';
    gameState.nextDirection = 'right';
    gameState.speed = config.initialSpeed;
    gameState.score = 0;
    
    elements.scoreDisplay.textContent = '0';
    
    // 生成第一个食物
    generateFood();
}

// 生成食物
function generateFood() {
    // 随机位置
    let newFood;
    let foodOnSnake;
    
    do {
        foodOnSnake = false;
        newFood = {
            x: Math.floor(Math.random() * gameState.gridWidth),
            y: Math.floor(Math.random() * gameState.gridHeight)
        };
        
        // 确保食物不在蛇身上
        for (let segment of gameState.snake) {
            if (segment.x === newFood.x && segment.y === newFood.y) {
                foodOnSnake = true;
                break;
            }
        }
    } while (foodOnSnake);
    
    gameState.food = newFood;
}

// 绘制游戏
function drawGame() {
    const { ctx, canvas, snake, food } = gameState;
    
    // 清除画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制食物
    ctx.fillStyle = 'red';
    ctx.fillRect(
        food.x * config.gridSize, 
        food.y * config.gridSize, 
        config.gridSize, 
        config.gridSize
    );
    
    // 绘制蛇
    ctx.fillStyle = 'green';
    snake.forEach((segment, index) => {
        // 蛇头用深色
        if (index === 0) {
            ctx.fillStyle = '#006400';
        } else {
            ctx.fillStyle = 'green';
        }
        
        ctx.fillRect(
            segment.x * config.gridSize, 
            segment.y * config.gridSize, 
            config.gridSize, 
            config.gridSize
        );
        
        // 画蛇身边框
        ctx.strokeStyle = '#003300';
        ctx.strokeRect(
            segment.x * config.gridSize, 
            segment.y * config.gridSize, 
            config.gridSize, 
            config.gridSize
        );
    });
    
    // 绘制网格（可选）
    if (gameState.gridWidth <= 20) { // 只在网格较小时绘制网格线
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 0.5;
        
        for (let x = 0; x <= canvas.width; x += config.gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        
        for (let y = 0; y <= canvas.height; y += config.gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
    }
}

// 移动蛇
function moveSnake() {
    // 更新方向
    gameState.direction = gameState.nextDirection;
    
    // 获取蛇头
    const head = {...gameState.snake[0]};
    
    // 根据方向移动蛇头
    switch(gameState.direction) {
        case 'up':
            head.y--;
            break;
        case 'down':
            head.y++;
            break;
        case 'left':
            head.x--;
            break;
        case 'right':
            head.x++;
            break;
    }
    
    // 检查是否吃到食物
    const ateFood = head.x === gameState.food.x && head.y === gameState.food.y;
    
    // 将新头部添加到蛇身
    gameState.snake.unshift(head);
    
    // 如果没吃到食物，移除尾部
    if (!ateFood) {
        gameState.snake.pop();
    } else {
        // 吃到食物的处理
        generateFood();
        gameState.score++;
        elements.scoreDisplay.textContent = gameState.score;
        
        // 增加速度
        if (gameState.speed > config.maxSpeed) {
            gameState.speed -= config.speedIncrease;
        }
        
        // 更新游戏循环速度
        clearInterval(gameState.gameLoop);
        gameState.gameLoop = setInterval(gameUpdate, gameState.speed);
    }
}

// 检查游戏是否结束
function checkGameOver() {
    const head = gameState.snake[0];
    
    // 检查是否撞墙
    if (
        head.x < 0 || 
        head.x >= gameState.gridWidth || 
        head.y < 0 || 
        head.y >= gameState.gridHeight
    ) {
        return true;
    }
    
    // 检查是否撞到自己（从第二个身体节点开始检查）
    for (let i = 1; i < gameState.snake.length; i++) {
        if (head.x === gameState.snake[i].x && head.y === gameState.snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// 游戏结束处理
function handleGameOver() {
    clearInterval(gameState.gameLoop);
    gameState.gameActive = false;
    
    // 更新高分
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('snakeHighScore', gameState.highScore);
        elements.highScoreDisplay.textContent = gameState.highScore;
    }
    
    // 显示游戏结束屏幕
    elements.finalScoreDisplay.textContent = gameState.score;
    elements.gameOverScreen.classList.add('show');
}

// 游戏更新函数（每一帧调用）
function gameUpdate() {
    moveSnake();
    
    if (checkGameOver()) {
        handleGameOver();
        return;
    }
    
    drawGame();
}

// 开始游戏
function startGame() {
    if (!gameState.gameActive) {
        resetGame();
        gameState.gameActive = true;
        gameState.gameLoop = setInterval(gameUpdate, gameState.speed);
        elements.gameOverScreen.classList.remove('show');
    }
}

// 设置事件监听器
function setupEventListeners() {
    // 键盘控制
    document.addEventListener('keydown', handleKeyPress);
    
    // 方向按钮控制
    elements.upButton.addEventListener('click', () => setDirection('up'));
    elements.downButton.addEventListener('click', () => setDirection('down'));
    elements.leftButton.addEventListener('click', () => setDirection('left'));
    elements.rightButton.addEventListener('click', () => setDirection('right'));
    
    // 游戏控制按钮
    elements.startButton.addEventListener('click', startGame);
    elements.restartButton.addEventListener('click', startGame);
    elements.playAgainButton.addEventListener('click', () => {
        elements.gameOverScreen.classList.remove('show');
        startGame();
    });
    
    // 触摸事件（滑动控制）
    let touchStartX = 0;
    let touchStartY = 0;
    
    document.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, false);
    
    document.addEventListener('touchmove', (e) => {
        if (!gameState.gameActive) return;
        
        // 防止页面滚动
        e.preventDefault();
    }, { passive: false });
    
    document.addEventListener('touchend', (e) => {
        if (!gameState.gameActive) return;
        
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        
        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;
        
        // 最小滑动距离，防止误触
        const minSwipeDistance = 20;
        
        // 确定是水平还是垂直滑动（取决于哪个差异更大）
        if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > minSwipeDistance) {
            // 水平滑动
            if (diffX > 0) {
                setDirection('right');
            } else {
                setDirection('left');
            }
        } else if (Math.abs(diffY) > Math.abs(diffX) && Math.abs(diffY) > minSwipeDistance) {
            // 垂直滑动
            if (diffY > 0) {
                setDirection('down');
            } else {
                setDirection('up');
            }
        }
    }, false);
}

// 处理键盘按下事件
function handleKeyPress(e) {
    switch(e.key) {
        case 'ArrowUp':
            setDirection('up');
            break;
        case 'ArrowDown':
            setDirection('down');
            break;
        case 'ArrowLeft':
            setDirection('left');
            break;
        case 'ArrowRight':
            setDirection('right');
            break;
        case ' ':
        case 'Enter':
            if (!gameState.gameActive) {
                startGame();
            }
            break;
    }
}

// 设置方向
function setDirection(newDirection) {
    // 防止180度转向（蛇不能直接掉头）
    if (
        (newDirection === 'up' && gameState.direction !== 'down') ||
        (newDirection === 'down' && gameState.direction !== 'up') ||
        (newDirection === 'left' && gameState.direction !== 'right') ||
        (newDirection === 'right' && gameState.direction !== 'left')
    ) {
        gameState.nextDirection = newDirection;
    }
}

// 游戏初始化
document.addEventListener('DOMContentLoaded', initGame);
