// 게임 상태 관리
const gameState = {
    coins: 1000,
    items: [],
    currentMachine: null
};

// 아이템 데이터베이스
const itemDatabase = {
    capsule: [
        { id: 1, name: '미니 로봇', icon: '🤖', rarity: 'common', probability: 40 },
        { id: 2, name: '귀여운 고양이', icon: '🐱', rarity: 'common', probability: 40 },
        { id: 3, name: '우주 비행사', icon: '👨‍🚀', rarity: 'rare', probability: 15 },
        { id: 4, name: '유니콘', icon: '🦄', rarity: 'epic', probability: 4 },
        { id: 5, name: '드래곤', icon: '🐉', rarity: 'legendary', probability: 1 },
        { id: 6, name: '판다', icon: '🐼', rarity: 'common', probability: 40 },
        { id: 7, name: '펭귄', icon: '🐧', rarity: 'common', probability: 40 },
        { id: 8, name: '사자', icon: '🦁', rarity: 'rare', probability: 15 },
        { id: 9, name: '피닉스', icon: '🔥', rarity: 'epic', probability: 4 },
        { id: 10, name: '왕관', icon: '👑', rarity: 'legendary', probability: 1 }
    ],
    crane: [
        { id: 11, name: '테디베어', icon: '🧸', rarity: 'common', probability: 50 },
        { id: 12, name: '강아지 인형', icon: '🐶', rarity: 'common', probability: 50 },
        { id: 13, name: '토끼 인형', icon: '🐰', rarity: 'rare', probability: 30 },
        { id: 14, name: '판다 인형', icon: '🐼', rarity: 'rare', probability: 30 },
        { id: 15, name: '레인보우 베어', icon: '🌈', rarity: 'epic', probability: 10 },
        { id: 16, name: '골든 베어', icon: '✨', rarity: 'legendary', probability: 5 }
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
    const savedData = localStorage.getItem('choiceMachineParadise');
    if (savedData) {
        const data = JSON.parse(savedData);
        gameState.coins = data.coins || 1000;
        gameState.items = data.items || [];
    }
    updateUI();
}

// 로컬 스토리지에 데이터 저장
function saveGameData() {
    localStorage.setItem('choiceMachineParadise', JSON.stringify({
        coins: gameState.coins,
        items: gameState.items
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

    totalItems.textContent = gameState.items.length;
    
    const rareCount = gameState.items.filter(item => 
        ['rare', 'epic', 'legendary'].includes(item.rarity)
    ).length;
    rareItems.textContent = rareCount;

    if (gameState.items.length === 0) {
        collectionGrid.innerHTML = `
            <div class="empty-collection">
                <p>🎰 아직 아이템이 없습니다</p>
                <p>뽑기 기계에서 아이템을 획득해보세요!</p>
            </div>
        `;
    } else {
        collectionGrid.innerHTML = gameState.items.map(item => `
            <div class="collection-item">
                <div class="item-icon-large">${item.icon}</div>
                <div class="item-name">${item.name}</div>
                <div class="item-rarity rarity-${item.rarity}">
                    ${getRarityText(item.rarity)}
                </div>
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
            const targetTab = tab.dataset.tab;
            
            // 모든 탭 비활성화
            tabs.forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            
            // 선택한 탭 활성화
            tab.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
        });
    });
}

// 기계 플레이 버튼
function setupMachineButtons() {
    const playButtons = document.querySelectorAll('.play-btn');
    playButtons.forEach(btn => {
        btn.addEventListener('click', () => {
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
    }
}

// 캡슐 토이 머신 열기
function openCapsuleMachine() {
    const modal = document.getElementById('capsuleModal');
    modal.classList.add('active');
    
    // 캡슐 생성
    createCapsules();
    
    // 손잡이 이벤트
    const handle = document.getElementById('capsuleHandle');
    handle.onclick = playCapsuleGame;
}

// 캡슐 생성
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

// 캡슐 게임 플레이
function playCapsuleGame() {
    const cost = 50;
    
    if (gameState.coins < cost) {
        showResult('실패', '코인이 부족합니다! 😢', null);
        return;
    }
    
    // 코인 차감
    gameState.coins -= cost;
    updateUI();
    
    // 손잡이 회전 애니메이션
    const handle = document.getElementById('capsuleHandle');
    handle.style.pointerEvents = 'none';
    handle.style.transform = 'rotate(720deg)';
    handle.style.transition = 'transform 1s ease';
    
    // 캡슐 회전
    const capsules = document.querySelectorAll('.capsule-item');
    capsules.forEach(capsule => {
        capsule.style.animation = 'none';
        setTimeout(() => {
            capsule.style.animation = 'float 0.5s infinite ease-in-out';
        }, 10);
    });
    
    // 결과 계산
    setTimeout(() => {
        const wonItem = selectRandomItem('capsule');
        gameState.items.push(wonItem);
        saveGameData();
        
        // 캡슐 배출 애니메이션
        const dispensedCapsule = document.getElementById('dispensedCapsule');
        dispensedCapsule.style.display = 'flex';
        dispensedCapsule.style.background = rarityColors[wonItem.rarity];
        dispensedCapsule.textContent = wonItem.icon;
        
        setTimeout(() => {
            closeCapsuleMachine();
            showResult('성공', `${wonItem.name}을(를) 획득했습니다! ${wonItem.icon}`, wonItem);
            
            // 초기화
            handle.style.transform = 'rotate(0deg)';
            handle.style.transition = 'none';
            handle.style.pointerEvents = 'auto';
            dispensedCapsule.style.display = 'none';
        }, 1500);
    }, 1000);
}

// 확률 기반 아이템 선택
function selectRandomItem(machineType) {
    const items = itemDatabase[machineType];
    const totalProbability = items.reduce((sum, item) => sum + item.probability, 0);
    let random = Math.random() * totalProbability;
    
    for (const item of items) {
        random -= item.probability;
        if (random <= 0) {
            return { ...item };
        }
    }
    
    return { ...items[0] };
}

// 캡슐 머신 닫기
function closeCapsuleMachine() {
    document.getElementById('capsuleModal').classList.remove('active');
}

// 크레인 게임 열기
function openCraneGame() {
    const modal = document.getElementById('craneModal');
    modal.classList.add('active');
    
    // 상품 생성
    createPrizes();
    
    // 크레인 위치 초기화
    cranePosition = 50;
    updateCranePosition();
    
    // 컨트롤 버튼 이벤트
    document.getElementById('moveLeft').onclick = () => moveCrane(-10);
    document.getElementById('moveRight').onclick = () => moveCrane(10);
    document.getElementById('grabButton').onclick = grabPrize;
}

// 크레인 위치
let cranePosition = 50;

// 상품 생성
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

// 크레인 이동
function moveCrane(delta) {
    cranePosition = Math.max(10, Math.min(90, cranePosition + delta));
    updateCranePosition();
}

// 크레인 위치 업데이트
function updateCranePosition() {
    const crane = document.getElementById('craneArm');
    crane.style.left = `${cranePosition}%`;
}

// 상품 잡기
function grabPrize() {
    const cost = 100;
    
    if (gameState.coins < cost) {
        showResult('실패', '코인이 부족합니다! 😢', null);
        return;
    }
    
    // 코인 차감
    gameState.coins -= cost;
    updateUI();
    
    // 버튼 비활성화
    document.querySelectorAll('.control-btn').forEach(btn => {
        btn.disabled = true;
        btn.style.opacity = '0.5';
    });
    
    // 크레인 하강
    const crane = document.getElementById('craneArm');
    const armCable = crane.querySelector('.arm-cable');
    const armClaw = crane.querySelector('.arm-claw');
    
    armCable.style.height = '200px';
    
    setTimeout(() => {
        armClaw.classList.add('grabbing');
        
        // 성공 여부 판단 (위치 기반 + 확률)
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
        
        // 거리 기반 성공률 계산 (가까울수록 높음)
        const successRate = Math.max(0, 1 - minDistance / 30);
        const isSuccess = Math.random() < successRate;
        
        setTimeout(() => {
            if (isSuccess && grabbedPrize) {
                // 성공
                const itemId = parseInt(grabbedPrize.dataset.itemId);
                const wonItem = itemDatabase.crane.find(item => item.id === itemId);
                
                gameState.items.push({ ...wonItem });
                saveGameData();
                
                grabbedPrize.classList.add('grabbed');
                
                setTimeout(() => {
                    closeCraneGame();
                    showResult('성공', `${wonItem.name}을(를) 획득했습니다! ${wonItem.icon}`, wonItem);
                }, 1000);
            } else {
                // 실패
                setTimeout(() => {
                    closeCraneGame();
                    showResult('실패', '아쉽게도 놓쳤습니다! 😢 다시 도전해보세요!', null);
                }, 500);
            }
            
            // 크레인 상승
            armCable.style.height = '80px';
            armClaw.classList.remove('grabbing');
        }, 800);
    }, 500);
}

// 크레인 게임 닫기
function closeCraneGame() {
    document.getElementById('craneModal').classList.remove('active');
    
    // 버튼 활성화
    document.querySelectorAll('.control-btn').forEach(btn => {
        btn.disabled = false;
        btn.style.opacity = '1';
    });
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
        `;
    } else {
        resultItem.innerHTML = '<div style="font-size: 6rem;">😢</div>';
    }
    
    modal.classList.add('active');
    updateUI();
}

// 모달 닫기 버튼들
function setupCloseButtons() {
    document.querySelectorAll('.close-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.game-modal, .result-modal').classList.remove('active');
        });
    });
    
    document.getElementById('resultOkBtn').addEventListener('click', () => {
        document.getElementById('resultModal').classList.remove('active');
    });
}

// 모달 외부 클릭 시 닫기
function setupModalOutsideClick() {
    const modals = document.querySelectorAll('.game-modal, .result-modal');
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

// 키보드 컨트롤 (크레인 게임)
function setupKeyboardControls() {
    document.addEventListener('keydown', (e) => {
        const craneModal = document.getElementById('craneModal');
        if (!craneModal.classList.contains('active')) return;
        
        if (e.key === 'ArrowLeft') {
            moveCrane(-10);
        } else if (e.key === 'ArrowRight') {
            moveCrane(10);
        } else if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            grabPrize();
        }
    });
}

// 초기화
function init() {
    loadGameData();
    setupTabs();
    setupMachineButtons();
    setupCloseButtons();
    setupModalOutsideClick();
    setupKeyboardControls();
    
    console.log('🎰 뽑기 천국에 오신 것을 환영합니다!');
    console.log(`💰 현재 코인: ${gameState.coins}`);
    console.log(`🎁 보유 아이템: ${gameState.items.length}개`);
}

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', init);
