// 게임 상태 관리 (Phase 2)
const gameState = {
    coins: 1000,
    items: [],
    currentMachine: null,
    marketListings: [], // 마켓 등록 아이템
    nextItemId: 1000 // 아이템 고유 ID
};

// 아이템 데이터베이스 (확장)
const itemDatabase = {
    capsule: [
        { id: 1, name: '미니 로봇', icon: '🤖', rarity: 'common', probability: 40, baseValue: 30 },
        { id: 2, name: '귀여운 고양이', icon: '🐱', rarity: 'common', probability: 40, baseValue: 30 },
        { id: 3, name: '우주 비행사', icon: '👨‍🚀', rarity: 'rare', probability: 15, baseValue: 80 },
        { id: 4, name: '유니콘', icon: '🦄', rarity: 'epic', probability: 4, baseValue: 200 },
        { id: 5, name: '드래곤', icon: '🐉', rarity: 'legendary', probability: 1, baseValue: 500 },
        { id: 6, name: '판다', icon: '🐼', rarity: 'common', probability: 40, baseValue: 30 },
        { id: 7, name: '펭귄', icon: '🐧', rarity: 'common', probability: 40, baseValue: 30 },
        { id: 8, name: '사자', icon: '🦁', rarity: 'rare', probability: 15, baseValue: 80 },
        { id: 9, name: '피닉스', icon: '🔥', rarity: 'epic', probability: 4, baseValue: 200 },
        { id: 10, name: '왕관', icon: '👑', rarity: 'legendary', probability: 1, baseValue: 500 }
    ],
    crane: [
        { id: 11, name: '테디베어', icon: '🧸', rarity: 'common', probability: 50, baseValue: 50 },
        { id: 12, name: '강아지 인형', icon: '🐶', rarity: 'common', probability: 50, baseValue: 50 },
        { id: 13, name: '토끼 인형', icon: '🐰', rarity: 'rare', probability: 30, baseValue: 100 },
        { id: 14, name: '판다 인형', icon: '🐼', rarity: 'rare', probability: 30, baseValue: 100 },
        { id: 15, name: '레인보우 베어', icon: '🌈', rarity: 'epic', probability: 10, baseValue: 250 },
        { id: 16, name: '골든 베어', icon: '✨', rarity: 'legendary', probability: 5, baseValue: 600 }
    ],
    roulette: [
        { id: 17, name: '럭키 스타', icon: '⭐', rarity: 'common', probability: 30, baseValue: 40 },
        { id: 18, name: '다이아몬드', icon: '💎', rarity: 'rare', probability: 20, baseValue: 120 },
        { id: 19, name: '골드바', icon: '🥇', rarity: 'epic', probability: 8, baseValue: 300 },
        { id: 20, name: '트로피', icon: '🏆', rarity: 'legendary', probability: 2, baseValue: 800 },
        { id: 21, name: '체리', icon: '🍒', rarity: 'common', probability: 30, baseValue: 40 },
        { id: 22, name: '레몬', icon: '🍋', rarity: 'common', probability: 30, baseValue: 40 }
    ],
    timing: [
        { id: 23, name: '실버 메달', icon: '🥈', rarity: 'rare', baseValue: 150 },
        { id: 24, name: '골드 메달', icon: '🥇', rarity: 'epic', baseValue: 350 },
        { id: 25, name: '플래티넘 메달', icon: '💿', rarity: 'legendary', baseValue: 1000 }
    ]
};

// 희귀도별 색상
const rarityColors = {
    common: 'linear-gradient(135deg, #95a5a6, #7f8c8d)',
    rare: 'linear-gradient(135deg, #3498db, #2980b9)',
    epic: 'linear-gradient(135deg, #9b59b6, #8e44ad)',
    legendary: 'linear-gradient(135deg, #f39c12, #e67e22)'
};

// 로컬 스토리지에서 데이터 로드
function loadGameData() {
    const savedData = localStorage.getItem('choiceMachineParadisePhase2');
    if (savedData) {
        const data = JSON.parse(savedData);
        gameState.coins = data.coins || 1000;
        gameState.items = data.items || [];
        gameState.marketListings = data.marketListings || [];
        gameState.nextItemId = data.nextItemId || 1000;
    }
    updateUI();
    updateMarketplace();
}

// 로컬 스토리지에 데이터 저장
function saveGameData() {
    localStorage.setItem('choiceMachineParadisePhase2', JSON.stringify({
        coins: gameState.coins,
        items: gameState.items,
        marketListings: gameState.marketListings,
        nextItemId: gameState.nextItemId
    }));
}

// UI 업데이트
function updateUI() {
    document.getElementById('coinAmount').textContent = gameState.coins;
    document.getElementById('itemCount').textContent = gameState.items.length;
    updateCollection();
}

// 컬렉션 업데이트
function updateCollection() {
    const collectionGrid = document.getElementById('collectionGrid');
    const totalItems = document.getElementById('totalItems');
    const rareItems = document.getElementById('rareItems');
    const totalValue = document.getElementById('totalValue');

    totalItems.textContent = gameState.items.length;
    
    const rareCount = gameState.items.filter(item => 
        ['rare', 'epic', 'legendary'].includes(item.rarity)
    ).length;
    rareItems.textContent = rareCount;

    const totalVal = gameState.items.reduce((sum, item) => sum + (item.baseValue || 0), 0);
    totalValue.textContent = totalVal;

    if (gameState.items.length === 0) {
        collectionGrid.innerHTML = `
            <div class="empty-collection">
                <p>🎰 아직 아이템이 없습니다</p>
                <p>뽑기 기계에서 아이템을 획득해보세요!</p>
            </div>
        `;
    } else {
        collectionGrid.innerHTML = gameState.items.map((item, index) => `
            <div class="collection-item" data-item-index="${index}">
                <div class="item-icon-large">${item.icon}</div>
                <div class="item-name">${item.name}</div>
                <div class="item-rarity rarity-${item.rarity}">
                    ${getRarityText(item.rarity)}
                </div>
                <div class="item-value">💰 ${item.baseValue}</div>
            </div>
        `).join('');
    }
}

// 희귀도 텍스트 변환
function getRarityText(rarity) {
    const rarityMap = {
        common: '일반',
        rare: '레어',
        epic: '에픽',
        legendary: '전설'
    };
    return rarityMap[rarity] || rarity;
}

// 탭 전환
function setupTabs() {
    const tabs = document.querySelectorAll('.nav-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            AudioSystem.click();
            const targetTab = tab.dataset.tab;
            
            tabs.forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            
            tab.classList.add('active');
            document.getElementById(targetTab).classList.add('active');

            if (targetTab === 'marketplace') {
                updateMarketplace();
            }
        });
    });
}

// 기계 플레이 버튼
function setupMachineButtons() {
    const playButtons = document.querySelectorAll('.play-btn');
    playButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            AudioSystem.click();
            const machine = btn.dataset.machine;
            openMachine(machine);
        });
    });
}

// 기계 열기
function openMachine(machineType) {
    gameState.currentMachine = machineType;
    
    if (machineType === 'capsule') {
        openCapsuleMachine();
    } else if (machineType === 'crane') {
        openCraneGame();
    } else if (machineType === 'roulette') {
        openRouletteGame();
    } else if (machineType === 'timing') {
        openTimingGame();
    }
}

// ===== 캡슐 토이 머신 (기존) =====
function openCapsuleMachine() {
    const modal = document.getElementById('capsuleModal');
    modal.classList.add('active');
    createCapsules();
    const handle = document.getElementById('capsuleHandle');
    handle.onclick = playCapsuleGame;
}

function createCapsules() {
    const globe = document.getElementById('capsuleGlobe');
    globe.innerHTML = '';
    
    const items = itemDatabase.capsule;
    const numCapsules = 12;
    
    for (let i = 0; i < numCapsules; i++) {
        const randomItem = items[Math.floor(Math.random() * items.length)];
        const capsule = document.createElement('div');
        capsule.className = 'capsule-item';
        capsule.style.background = rarityColors[randomItem.rarity];
        capsule.style.left = `${Math.random() * 80 + 10}%`;
        capsule.style.top = `${Math.random() * 80 + 10}%`;
        capsule.textContent = randomItem.icon;
        capsule.style.animation = `float ${2 + Math.random() * 2}s infinite ease-in-out`;
        capsule.style.animationDelay = `${Math.random() * 2}s`;
        globe.appendChild(capsule);
    }
}

function playCapsuleGame() {
    const cost = 50;
    
    if (gameState.coins < cost) {
        AudioSystem.lose();
        showResult('실패', '코인이 부족합니다! 😢', null);
        return;
    }
    
    gameState.coins -= cost;
    AudioSystem.coin();
    updateUI();
    
    const handle = document.getElementById('capsuleHandle');
    handle.style.pointerEvents = 'none';
    handle.style.transform = 'rotate(720deg)';
    handle.style.transition = 'transform 1s ease';
    
    const capsules = document.querySelectorAll('.capsule-item');
    capsules.forEach(capsule => {
        capsule.style.animation = 'none';
        setTimeout(() => {
            capsule.style.animation = 'float 0.5s infinite ease-in-out';
        }, 10);
    });
    
    AudioSystem.spin();
    
    setTimeout(() => {
        const wonItem = selectRandomItem('capsule');
        wonItem.uniqueId = gameState.nextItemId++;
        gameState.items.push(wonItem);
        saveGameData();
        
        const dispensedCapsule = document.getElementById('dispensedCapsule');
        dispensedCapsule.style.display = 'flex';
        dispensedCapsule.style.background = rarityColors[wonItem.rarity];
        dispensedCapsule.textContent = wonItem.icon;
        
        setTimeout(() => {
            closeCapsuleMachine();
            AudioSystem.win();
            showResult('성공', `${wonItem.name}을(를) 획득했습니다! ${wonItem.icon}`, wonItem);
            
            handle.style.transform = 'rotate(0deg)';
            handle.style.transition = 'none';
            handle.style.pointerEvents = 'auto';
            dispensedCapsule.style.display = 'none';
        }, 1500);
    }, 1000);
}

function closeCapsuleMachine() {
    document.getElementById('capsuleModal').classList.remove('active');
}

// ===== 크레인 게임 (기존) =====
let cranePosition = 50;

function openCraneGame() {
    const modal = document.getElementById('craneModal');
    modal.classList.add('active');
    createPrizes();
    cranePosition = 50;
    updateCranePosition();
    
    document.getElementById('moveLeft').onclick = () => {
        AudioSystem.click();
        moveCrane(-10);
    };
    document.getElementById('moveRight').onclick = () => {
        AudioSystem.click();
        moveCrane(10);
    };
    document.getElementById('grabButton').onclick = grabPrize;
}

function createPrizes() {
    const prizeArea = document.getElementById('prizeArea');
    prizeArea.innerHTML = '';
    
    const items = itemDatabase.crane;
    const positions = [20, 40, 60, 80];
    
    positions.forEach(pos => {
        const randomItem = items[Math.floor(Math.random() * items.length)];
        const prize = document.createElement('div');
        prize.className = 'prize-item';
        prize.textContent = randomItem.icon;
        prize.style.left = `${pos}%`;
        prize.dataset.itemId = randomItem.id;
        prize.dataset.position = pos;
        prizeArea.appendChild(prize);
    });
}

function moveCrane(delta) {
    cranePosition = Math.max(10, Math.min(90, cranePosition + delta));
    updateCranePosition();
}

function updateCranePosition() {
    const crane = document.getElementById('craneArm');
    crane.style.left = `${cranePosition}%`;
}

function grabPrize() {
    const cost = 100;
    
    if (gameState.coins < cost) {
        AudioSystem.lose();
        showResult('실패', '코인이 부족합니다! 😢', null);
        return;
    }
    
    gameState.coins -= cost;
    AudioSystem.coin();
    updateUI();
    
    document.querySelectorAll('.control-btn').forEach(btn => {
        btn.disabled = true;
        btn.style.opacity = '0.5';
    });
    
    const crane = document.getElementById('craneArm');
    const armCable = crane.querySelector('.arm-cable');
    const armClaw = crane.querySelector('.arm-claw');
    
    armCable.style.height = '200px';
    
    setTimeout(() => {
        armClaw.classList.add('grabbing');
        
        const prizes = document.querySelectorAll('.prize-item');
        let grabbedPrize = null;
        let minDistance = Infinity;
        
        prizes.forEach(prize => {
            const prizePos = parseFloat(prize.dataset.position);
            const distance = Math.abs(cranePosition - prizePos);
            
            if (distance < minDistance) {
                minDistance = distance;
                grabbedPrize = prize;
            }
        });
        
        const successRate = Math.max(0, 1 - minDistance / 30);
        const isSuccess = Math.random() < successRate;
        
        setTimeout(() => {
            if (isSuccess && grabbedPrize) {
                const itemId = parseInt(grabbedPrize.dataset.itemId);
                const wonItem = { ...itemDatabase.crane.find(item => item.id === itemId) };
                wonItem.uniqueId = gameState.nextItemId++;
                
                gameState.items.push(wonItem);
                saveGameData();
                
                grabbedPrize.classList.add('grabbed');
                
                setTimeout(() => {
                    closeCraneGame();
                    AudioSystem.win();
                    showResult('성공', `${wonItem.name}을(를) 획득했습니다! ${wonItem.icon}`, wonItem);
                }, 1000);
            } else {
                setTimeout(() => {
                    closeCraneGame();
                    AudioSystem.lose();
                    showResult('실패', '아쉽게도 놓쳤습니다! 😢 다시 도전해보세요!', null);
                }, 500);
            }
            
            armCable.style.height = '80px';
            armClaw.classList.remove('grabbing');
        }, 800);
    }, 500);
}

function closeCraneGame() {
    document.getElementById('craneModal').classList.remove('active');
    document.querySelectorAll('.control-btn').forEach(btn => {
        btn.disabled = false;
        btn.style.opacity = '1';
    });
}

// ===== 룰렛 게임 (NEW) =====
function openRouletteGame() {
    const modal = document.getElementById('rouletteModal');
    modal.classList.add('active');
    createRouletteWheel();
    
    const spinBtn = document.getElementById('spinButton');
    spinBtn.onclick = spinRoulette;
    spinBtn.disabled = false;
}

function createRouletteWheel() {
    const wheel = document.getElementById('rouletteWheel');
    wheel.innerHTML = '';
    
    const items = itemDatabase.roulette;
    const segmentAngle = 360 / items.length;
    
    items.forEach((item, index) => {
        const segment = document.createElement('div');
        segment.className = 'roulette-segment';
        segment.style.transform = `rotate(${segmentAngle * index}deg)`;
        segment.style.background = rarityColors[item.rarity];
        segment.innerHTML = `<span class="segment-icon">${item.icon}</span>`;
        segment.dataset.itemId = item.id;
        wheel.appendChild(segment);
    });
}

function spinRoulette() {
    const cost = 75;
    
    if (gameState.coins < cost) {
        AudioSystem.lose();
        showResult('실패', '코인이 부족합니다! 😢', null);
        return;
    }
    
    gameState.coins -= cost;
    AudioSystem.coin();
    updateUI();
    
    const spinBtn = document.getElementById('spinButton');
    spinBtn.disabled = true;
    
    const wheel = document.getElementById('rouletteWheel');
    const wonItem = selectRandomItem('roulette');
    
    const spins = 5 + Math.random() * 3;
    const degrees = spins * 360 + Math.random() * 360;
    
    wheel.style.transform = `rotate(${degrees}deg)`;
    wheel.style.transition = 'transform 3s cubic-bezier(0.25, 0.1, 0.25, 1)';
    
    AudioSystem.spin();
    
    setTimeout(() => {
        wonItem.uniqueId = gameState.nextItemId++;
        gameState.items.push(wonItem);
        saveGameData();
        
        closeRouletteGame();
        AudioSystem.win();
        showResult('성공', `${wonItem.name}을(를) 획득했습니다! ${wonItem.icon}`, wonItem);
        
        wheel.style.transform = 'rotate(0deg)';
        wheel.style.transition = 'none';
        spinBtn.disabled = false;
    }, 3000);
}

function closeRouletteGame() {
    document.getElementById('rouletteModal').classList.remove('active');
}

// ===== 타이밍 게임 (NEW) =====
let timingAttempts = 3;
let timingScore = 0;
let timingActive = false;
let timingPosition = 0;
let timingDirection = 1;
let timingInterval = null;

function openTimingGame() {
    const modal = document.getElementById('timingModal');
    modal.classList.add('active');
    
    timingAttempts = 3;
    timingScore = 0;
    timingActive = false;
    
    document.getElementById('timingScore').textContent = timingScore;
    document.getElementById('attemptsLeft').textContent = timingAttempts;
    document.getElementById('timingFeedback').textContent = '';
    
    const startBtn = document.getElementById('timingStartButton');
    const hitBtn = document.getElementById('timingHitButton');
    
    startBtn.style.display = 'block';
    hitBtn.style.display = 'none';
    
    startBtn.onclick = startTimingGame;
    hitBtn.onclick = hitTiming;
}

function startTimingGame() {
    const cost = 120;
    
    if (gameState.coins < cost) {
        AudioSystem.lose();
        showResult('실패', '코인이 부족합니다! 😢', null);
        return;
    }
    
    gameState.coins -= cost;
    AudioSystem.coin();
    updateUI();
    
    document.getElementById('timingStartButton').style.display = 'none';
    document.getElementById('timingHitButton').style.display = 'block';
    
    timingActive = true;
    timingPosition = 0;
    timingDirection = 1;
    
    const indicator = document.getElementById('timingIndicator');
    
    timingInterval = setInterval(() => {
        if (!timingActive) return;
        
        timingPosition += timingDirection * 2;
        
        if (timingPosition >= 100) {
            timingPosition = 100;
            timingDirection = -1;
        } else if (timingPosition <= 0) {
            timingPosition = 0;
            timingDirection = 1;
        }
        
        indicator.style.left = `${timingPosition}%`;
    }, 16);
}

function hitTiming() {
    if (!timingActive) return;
    
    AudioSystem.click();
    
    const targetCenter = 50;
    const distance = Math.abs(timingPosition - targetCenter);
    
    let points = 0;
    let feedback = '';
    
    if (distance < 5) {
        points = 100;
        feedback = '🎯 PERFECT!';
        AudioSystem.perfect();
    } else if (distance < 10) {
        points = 75;
        feedback = '⭐ GREAT!';
        AudioSystem.win();
    } else if (distance < 20) {
        points = 50;
        feedback = '👍 GOOD';
        AudioSystem.click();
    } else {
        points = 10;
        feedback = '😅 MISS';
        AudioSystem.lose();
    }
    
    timingScore += points;
    timingAttempts--;
    
    document.getElementById('timingScore').textContent = timingScore;
    document.getElementById('attemptsLeft').textContent = timingAttempts;
    document.getElementById('timingFeedback').textContent = feedback;
    
    if (timingAttempts === 0) {
        endTimingGame();
    } else {
        setTimeout(() => {
            document.getElementById('timingFeedback').textContent = '';
        }, 1000);
    }
}

function endTimingGame() {
    timingActive = false;
    clearInterval(timingInterval);
    
    document.getElementById('timingHitButton').style.display = 'none';
    
    let wonItem;
    if (timingScore >= 250) {
        wonItem = { ...itemDatabase.timing[2] }; // 플래티넘
    } else if (timingScore >= 150) {
        wonItem = { ...itemDatabase.timing[1] }; // 골드
    } else {
        wonItem = { ...itemDatabase.timing[0] }; // 실버
    }
    
    wonItem.uniqueId = gameState.nextItemId++;
    gameState.items.push(wonItem);
    saveGameData();
    
    setTimeout(() => {
        closeTimingGame();
        AudioSystem.win();
        showResult('완료', `${wonItem.name}을(를) 획득했습니다! (점수: ${timingScore})`, wonItem);
    }, 1500);
}

function closeTimingGame() {
    document.getElementById('timingModal').classList.remove('active');
    if (timingInterval) {
        clearInterval(timingInterval);
        timingInterval = null;
    }
}

// ===== 마켓플레이스 (NEW) =====
function setupMarketplace() {
    const tabs = document.querySelectorAll('.marketplace-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            AudioSystem.click();
            const targetTab = tab.dataset.marketTab;
            
            tabs.forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.market-tab-content').forEach(content => {
                content.classList.remove('active');
            });
            
            tab.classList.add('active');
            document.getElementById(`market${targetTab.charAt(0).toUpperCase() + targetTab.slice(1).replace('-', '')}`).classList.add('active');
            
            if (targetTab === 'sell') {
                updateSellableItems();
            } else if (targetTab === 'my-listings') {
                updateMyListings();
            }
        });
    });
}

function updateMarketplace() {
    updateMarketBuy();
    updateMyListings();
}

function updateMarketBuy() {
    const grid = document.getElementById('marketItemsGrid');
    
    const availableListings = gameState.marketListings.filter(listing => !listing.isMine);
    
    if (availableListings.length === 0) {
        grid.innerHTML = `
            <div class="empty-market">
                <p>🏪 마켓에 등록된 아이템이 없습니다</p>
                <p>판매 탭에서 아이템을 등록해보세요!</p>
            </div>
        `;
    } else {
        grid.innerHTML = availableListings.map(listing => `
            <div class="market-item">
                <div class="market-item-icon">${listing.item.icon}</div>
                <div class="market-item-name">${listing.item.name}</div>
                <div class="item-rarity rarity-${listing.item.rarity}">
                    ${getRarityText(listing.item.rarity)}
                </div>
                <div class="market-item-price">💰 ${listing.price}</div>
                <button class="market-buy-btn" onclick="buyMarketItem('${listing.id}')">구매</button>
            </div>
        `).join('');
    }
}

function updateSellableItems() {
    const grid = document.getElementById('sellableItems');
    
    if (gameState.items.length === 0) {
        grid.innerHTML = `
            <div class="empty-market">
                <p>판매할 아이템이 없습니다</p>
            </div>
        `;
    } else {
        grid.innerHTML = gameState.items.map((item, index) => `
            <div class="sellable-item" onclick="openSellModal(${index})">
                <div class="item-icon-large">${item.icon}</div>
                <div class="item-name">${item.name}</div>
                <div class="item-rarity rarity-${item.rarity}">
                    ${getRarityText(item.rarity)}
                </div>
                <div class="item-value">기준가: ${item.baseValue}</div>
            </div>
        `).join('');
    }
}

function updateMyListings() {
    const grid = document.getElementById('myListingsGrid');
    
    const myListings = gameState.marketListings.filter(listing => listing.isMine);
    
    if (myListings.length === 0) {
        grid.innerHTML = `
            <div class="empty-market">
                <p>📋 등록한 거래가 없습니다</p>
            </div>
        `;
    } else {
        grid.innerHTML = myListings.map(listing => `
            <div class="market-item">
                <div class="market-item-icon">${listing.item.icon}</div>
                <div class="market-item-name">${listing.item.name}</div>
                <div class="item-rarity rarity-${listing.item.rarity}">
                    ${getRarityText(listing.item.rarity)}
                </div>
                <div class="market-item-price">💰 ${listing.price}</div>
                <button class="market-cancel-btn" onclick="cancelListing('${listing.id}')">취소</button>
            </div>
        `).join('');
    }
}

let currentSellItemIndex = null;

function openSellModal(index) {
    AudioSystem.click();
    currentSellItemIndex = index;
    const item = gameState.items[index];
    
    document.getElementById('sellItemIcon').textContent = item.icon;
    document.getElementById('sellItemName').textContent = item.name;
    document.getElementById('sellItemRarity').innerHTML = `
        <span class="item-rarity rarity-${item.rarity}">
            ${getRarityText(item.rarity)}
        </span>
    `;
    
    document.getElementById('sellPrice').value = item.baseValue;
    
    document.getElementById('sellModal').classList.add('active');
    
    // 가격 제안 버튼
    document.querySelectorAll('.price-suggestion').forEach(btn => {
        btn.onclick = () => {
            AudioSystem.click();
            document.getElementById('sellPrice').value = btn.dataset.price;
        };
    });
    
    document.getElementById('confirmSellButton').onclick = confirmSell;
}

function confirmSell() {
    if (currentSellItemIndex === null) return;
    
    const price = parseInt(document.getElementById('sellPrice').value);
    if (price < 1) {
        alert('올바른 가격을 입력하세요!');
        return;
    }
    
    const item = gameState.items[currentSellItemIndex];
    
    const listing = {
        id: `listing_${Date.now()}_${Math.random()}`,
        item: { ...item },
        price: price,
        isMine: true
    };
    
    gameState.marketListings.push(listing);
    gameState.items.splice(currentSellItemIndex, 1);
    
    saveGameData();
    updateUI();
    
    AudioSystem.coin();
    document.getElementById('sellModal').classList.remove('active');
    
    alert(`${item.name}을(를) ${price} 코인에 등록했습니다!`);
    updateMarketplace();
}

function buyMarketItem(listingId) {
    AudioSystem.click();
    
    const listing = gameState.marketListings.find(l => l.id === listingId);
    if (!listing) return;
    
    if (gameState.coins < listing.price) {
        AudioSystem.lose();
        alert('코인이 부족합니다!');
        return;
    }
    
    gameState.coins -= listing.price;
    listing.item.uniqueId = gameState.nextItemId++;
    gameState.items.push(listing.item);
    
    gameState.marketListings = gameState.marketListings.filter(l => l.id !== listingId);
    
    saveGameData();
    updateUI();
    updateMarketplace();
    
    AudioSystem.win();
    alert(`${listing.item.name}을(를) 구매했습니다!`);
}

function cancelListing(listingId) {
    AudioSystem.click();
    
    const listing = gameState.marketListings.find(l => l.id === listingId);
    if (!listing || !listing.isMine) return;
    
    listing.item.uniqueId = gameState.nextItemId++;
    gameState.items.push(listing.item);
    gameState.marketListings = gameState.marketListings.filter(l => l.id !== listingId);
    
    saveGameData();
    updateUI();
    updateMarketplace();
    
    alert(`${listing.item.name} 판매를 취소했습니다!`);
}

// 확률 기반 아이템 선택
function selectRandomItem(machineType) {
    const items = itemDatabase[machineType];
    const totalProbability = items.reduce((sum, item) => sum + (item.probability || 0), 0);
    let random = Math.random() * totalProbability;
    
    for (const item of items) {
        random -= (item.probability || 0);
        if (random <= 0) {
            return { ...item };
        }
    }
    
    return { ...items[0] };
}

// 결과 표시
function showResult(type, message, item) {
    const modal = document.getElementById('resultModal');
    const resultMessage = document.getElementById('resultMessage');
    const resultItem = document.getElementById('resultItem');
    
    resultMessage.textContent = message;
    
    if (item) {
        resultItem.innerHTML = `
            <div style="font-size: 6rem; margin: 2rem 0;">${item.icon}</div>
            <div style="font-size: 1.5rem; font-weight: bold; margin-bottom: 0.5rem;">${item.name}</div>
            <div class="item-rarity rarity-${item.rarity}" style="font-size: 1.2rem; padding: 0.5rem 1rem;">
                ${getRarityText(item.rarity)}
            </div>
            <div style="margin-top: 1rem; font-size: 1.2rem; color: #f39c12;">
                💰 가치: ${item.baseValue} 코인
            </div>
        `;
    } else {
        resultItem.innerHTML = '<div style="font-size: 6rem;">😢</div>';
    }
    
    modal.classList.add('active');
    updateUI();
}

// 모달 닫기
function setupCloseButtons() {
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            AudioSystem.click();
            e.target.closest('.game-modal, .result-modal').classList.remove('active');
        });
    });
    
    document.getElementById('resultOkBtn').addEventListener('click', () => {
        AudioSystem.click();
        document.getElementById('resultModal').classList.remove('active');
    });
}

function setupModalOutsideClick() {
    const modals = document.querySelectorAll('.game-modal, .result-modal');
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                AudioSystem.click();
                modal.classList.remove('active');
            }
        });
    });
}

// 키보드 컨트롤
function setupKeyboardControls() {
    document.addEventListener('keydown', (e) => {
        const craneModal = document.getElementById('craneModal');
        if (craneModal && craneModal.classList.contains('active')) {
            if (e.key === 'ArrowLeft') {
                moveCrane(-10);
            } else if (e.key === 'ArrowRight') {
                moveCrane(10);
            } else if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                grabPrize();
            }
        }
        
        const timingModal = document.getElementById('timingModal');
        if (timingModal && timingModal.classList.contains('active') && timingActive) {
            if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                hitTiming();
            }
        }
    });
}

// NPC 마켓 아이템 생성 (시뮬레이션)
function generateNPCListings() {
    if (gameState.marketListings.length < 3) {
        const allItems = [...itemDatabase.capsule, ...itemDatabase.crane, ...itemDatabase.roulette];
        const randomItem = allItems[Math.floor(Math.random() * allItems.length)];
        const randomPrice = Math.floor(randomItem.baseValue * (0.8 + Math.random() * 0.4));
        
        const listing = {
            id: `npc_${Date.now()}_${Math.random()}`,
            item: { ...randomItem },
            price: randomPrice,
            isMine: false
        };
        
        gameState.marketListings.push(listing);
        saveGameData();
    }
}

// 초기화
function init() {
    loadGameData();
    setupTabs();
    setupMachineButtons();
    setupCloseButtons();
    setupModalOutsideClick();
    setupKeyboardControls();
    setupMarketplace();
    
    // NPC 리스팅 주기적 생성
    setInterval(generateNPCListings, 30000); // 30초마다
    generateNPCListings(); // 시작 시 한번
    
    console.log('🎰 뽑기 천국 Phase 2에 오신 것을 환영합니다!');
    console.log(`💰 현재 코인: ${gameState.coins}`);
    console.log(`🎁 보유 아이템: ${gameState.items.length}개`);
}

document.addEventListener('DOMContentLoaded', init);
