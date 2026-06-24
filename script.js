// ==========================================================================
// ====== TAB NAVIGATION & APPLICATION STATE ======
// ==========================================================================

// Global object tracking currently selected app state configuration
const state = {
    activeTab: 'cipher-lab',
    activeCipher: 'caesar'
};

// Database matching ciphers to descriptions, category classifications, and security tiers
const cipherMetaData = {
    caesar: { title: "Caesar Cipher", type: "Substitution", strength: "weak", desc: "Shift each letter by the key number (0–25), wrapping around A–Z." },
    mono: { title: "Monoalphabetic Cipher", type: "Substitution", strength: "weak", desc: "Maps each letter of the alphabet to a unique randomized 26-letter custom key alphabet." },
    playfair: { title: "Playfair Cipher", type: "Substitution", strength: "moderate", desc: "Encrypts letter pairs (digraphs) using a dynamic, keyword-generated 5×5 grid matrix." },
    hill: { title: "Hill Cipher", type: "Substitution", strength: "moderate", desc: "Encrypts blocks of characters simultaneously using matrix multiplication linear algebra modulo 26." },
    vigenere: { title: "Vigenère Cipher", type: "Substitution", strength: "moderate", desc: "A polyalphabetic cipher utilizing a repeating keyword to dynamically shift sequence positions." },
    otp: { title: "One-Time Pad", type: "Substitution", strength: "strong", desc: "An unbreakable algorithm leveraging a truly random, non-repeating key exactly matching plaintext length." },
    railfence: { title: "Rail Fence Cipher", type: "Transposition", strength: "weak", desc: "Alters positioning by writing messages diagonally across rails, reading row by row." },
    rowcol: { title: "Row Column Transposition", type: "Transposition", strength: "weak", desc: "Fills text uniformly into columns, then extracts data systematically ordered by a keyword." }
};

// Handle application main navigation tabs switching
function initTabRouting() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            tabButtons.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            const activeContent = document.getElementById(targetTab);
            activeContent.classList.add('active');
            
            state.activeTab = targetTab;
            
            if (targetTab === 'freq-analysis') {
                runDefaultAnalysisView();
            }
        });
    });
}

// Handle switching individual ciphers via the left sidebar layout
function initSidebarNavigation() {
    const menuItems = document.querySelectorAll('.menu-item');
    
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            menuItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            
            const selectedCipher = item.getAttribute('data-cipher');
            state.activeCipher = selectedCipher;
            
            updateWorkspaceUI(selectedCipher);
        });
    });
}

// Dynamically updates elements in workspace when switching ciphers
function updateWorkspaceUI(cipherKey) {
    const data = cipherMetaData[cipherKey];
    
    document.getElementById('cipher-title').innerText = data.title;
    document.getElementById('cipher-desc').innerText = data.desc;
    
    const typeBadge = document.getElementById('badge-type');
    const strengthBadge = document.getElementById('badge-strength');
    
    typeBadge.innerText = data.type;
    strengthBadge.innerText = data.strength === 'otp' ? 'Unbreakable' : data.strength;
    
    strengthBadge.className = 'badge';
    if (data.strength === 'weak') strengthBadge.classList.add('strength-weak');
    else if (data.strength === 'moderate') strengthBadge.classList.add('strength-moderate');
    else strengthBadge.classList.add('strength-strong');
    
    renderDynamicKeyInput(cipherKey);
    
    document.getElementById('visualizer-container').classList.add('hidden');
    document.getElementById('ciphertext-output').value = '';
    updateStatsCounter();
}

// Dynamically inject structural inputs matching operational needs of specific ciphers
function renderDynamicKeyInput(cipherKey) {
    const wrapper = document.getElementById('key-input-wrapper');
    const label = document.getElementById('key-label');
    
    switch(cipherKey) {
        case 'caesar':
            label.innerText = "Shift Value (0-25)";
            wrapper.innerHTML = `<input type="number" id="cipher-key" min="0" max="25" value="3">`;
            break;
        case 'mono':
            label.innerText = "Custom Mapping Alphabet (26 unique letters)";
            wrapper.innerHTML = `<input type="text" id="cipher-key" value="QWERTYUIOPASDFGHJKLZXCVBNM" style="font-family:monospace; letter-spacing:1px;">`;
            break;
        case 'playfair':
            label.innerText = "Keyword Reference String";
            wrapper.innerHTML = `<input type="text" id="cipher-key" value="MONARCHY" placeholder="e.g. MONARCHY">`;
            break;
        case 'hill':
            label.innerText = "2×2 Matrix Coordinates (a, b, c, d)";
            wrapper.innerHTML = `
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem; max-width:180px;">
                    <input type="number" id="hill-a" value="3" title="Row 1, Col 1">
                    <input type="number" id="hill-b" value="3" title="Row 1, Col 2">
                    <input type="number" id="hill-c" value="2" title="Row 2, Col 1">
                    <input type="number" id="hill-d" value="5" title="Row 2, Col 2">
                </div>`;
            break;
        case 'vigenere':
            label.innerText = "Keyword String Pattern";
            wrapper.innerHTML = `<input type="text" id="cipher-key" value="LEMON" placeholder="e.g. LEMON">`;
            break;
        case 'otp':
            label.innerText = "One-Time Pad Target Secret Key";
            wrapper.innerHTML = `
                <div style="display:flex; gap:0.5rem; width:100%;">
                    <input type="text" id="cipher-key" placeholder="Leave empty to auto-generate matching key lengths" style="font-family:monospace;">
                    <button id="btn-gen-otp" class="btn-secondary" style="white-space:nowrap; padding:0 1rem; font-size:0.85rem;">Generate Key</button>
                </div>
                <small style="color:var(--warning-orange); display:block; margin-top:0.25rem;">⚠️ True security requires keys are completely random and never reused.</small>`;
            setTimeout(() => {
                const btnGen = document.getElementById('btn-gen-otp');
                if (btnGen) btnGen.addEventListener('click', handleOTPGeneration);
            }, 50);
            break;
        case 'railfence':
            label.innerText = "Target Rail Counter Depth (2-5)";
            wrapper.innerHTML = `<input type="number" id="cipher-key" min="2" max="5" value="3">`;
            break;
        case 'rowcol':
            label.innerText = "Transposition Header Key Word";
            wrapper.innerHTML = `<input type="text" id="cipher-key" value="STRIPE" placeholder="e.g. SECRET">`;
            break;
    }
}

// ==========================================================================
// ====== UTILITY HANDLERS & NOTIFICATIONS ======
// ==========================================================================

let errorTimeout;
function showSystemError(message) {
    const errBox = document.getElementById('error-box');
    errBox.innerText = message;
    errBox.classList.remove('hidden');
    
    clearTimeout(errorTimeout);
    errorTimeout = setTimeout(() => {
        errBox.classList.add('hidden');
    }, 4000);
}

function flashSuccessFeedback() {
    const outputField = document.getElementById('ciphertext-output');
    outputField.classList.add('success-flash');
    setTimeout(() => {
        outputField.classList.remove('success-flash');
    }, 1000);
}

function updateStatsCounter() {
    const plainVal = document.getElementById('plaintext-input').value;
    const cipherVal = document.getElementById('ciphertext-output').value;
    
    document.getElementById('stat-input-len').innerText = plainVal.length;
    document.getElementById('stat-output-len').innerText = cipherVal.length;
    
    let activeKeyStr = "None";
    if (state.activeCipher === 'hill') {
        const a = document.getElementById('hill-a')?.value || '0';
        const b = document.getElementById('hill-b')?.value || '0';
        const c = document.getElementById('hill-c')?.value || '0';
        const d = document.getElementById('hill-d')?.value || '0';
        activeKeyStr = `[${a}, ${b} | ${c}, ${d}]`;
    } else {
        const keyEl = document.getElementById('cipher-key');
        if (keyEl && keyEl.value) activeKeyStr = keyEl.value.toUpperCase();
    }
    document.getElementById('stat-key-used').innerText = activeKeyStr;
}

function handleFieldSwap() {
    const input = document.getElementById('plaintext-input');
    const output = document.getElementById('ciphertext-output');
    if (!output.value) return;
    input.value = output.value;
    output.value = '';
    updateStatsCounter();
}

function handleClipboardCopy() {
    const outBox = document.getElementById('ciphertext-output');
    if (!outBox.value) return;
    
    navigator.clipboard.writeText(outBox.value).then(() => {
        const copyBtn = document.getElementById('btn-copy');
        const origText = copyBtn.innerText;
        copyBtn.innerText = "Copied ✓";
        setTimeout(() => { copyBtn.innerText = origText; }, 2000);
    });
}

function handleOTPGeneration() {
    const textLen = document.getElementById('plaintext-input').value.replace(/[^A-Za-z]/g, "").length;
    if (textLen === 0) {
        showSystemError("Please enter alphabetic text first to calculate key requirements.");
        return;
    }
    let result = '';
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let i = 0; i < textLen; i++) {
        result += chars.charAt(Math.floor(Math.random() * 26));
    }
    const keyField = document.getElementById('cipher-key');
    if (keyField) {
        keyField.value = result;
        updateStatsCounter();
    }
}

function sanitizeToAlpha(str) {
    return str.toUpperCase().replace(/[^A-Z]/g, '');
}

// ==========================================================================
// ====== CIPHER 1: CAESAR ======
// ==========================================================================

function encryptCaesar(plaintext, key) {
    let shift = parseInt(key) || 0;
    return plaintext.split('').map(char => {
        let code = char.charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + shift) % 26) + 65);
        if (code >= 97 && code <= 122) return String.fromCharCode(((code - 97 + shift) % 26) + 97);
        return char;
    }).join('');
}

function decryptCaesar(ciphertext, key) {
    let shift = parseInt(key) || 0;
    return encryptCaesar(ciphertext, 26 - (shift % 26));
}

function validateKeyCaesar(key) {
    let val = parseInt(key);
    if (isNaN(val) || val < 0 || val > 25) {
        return { valid: false, message: "Caesar shift value must be a number between 0 and 25." };
    }
    return { valid: true, message: "" };
}

// ==========================================================================
// ====== CIPHER 2: MONOALPHABETIC ======
// ==========================================================================

function encryptMono(plaintext, key) {
    key = key.toUpperCase();
    const standard = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    return plaintext.split('').map(char => {
        let idx = standard.indexOf(char.toUpperCase());
        if (idx !== -1) {
            let nextChar = key[idx];
            return char === char.toUpperCase() ? nextChar : nextChar.toLowerCase();
        }
        return char;
    }).join('');
}

function decryptMono(ciphertext, key) {
    key = key.toUpperCase();
    const standard = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    return ciphertext.split('').map(char => {
        let idx = key.indexOf(char.toUpperCase());
        if (idx !== -1) {
            let nextChar = standard[idx];
            return char === char.toUpperCase() ? nextChar : nextChar.toLowerCase();
        }
        return char;
    }).join('');
}

function validateKeyMono(key) {
    let cleanKey = key.toUpperCase().replace(/[^A-Z]/g, '');
    if (cleanKey.length !== 26) {
        return { valid: false, message: "Key mapping layout must feature exactly 26 alphabet characters." };
    }
    if ((new Set(cleanKey)).size !== 26) {
        return { valid: false, message: "Key mapping values cannot feature duplicated letters." };
    }
    return { valid: true, message: "" };
}

// ==========================================================================
// ====== CIPHER 3: PLAYFAIR ======
// ==========================================================================

function generatePlayfairMatrix(key) {
    let cleanKey = sanitizeToAlpha(key).replace(/J/g, 'I');
    let alphabet = "ABCDEFGHIKLMNOPQRSTUVWXYZ";
    let combined = cleanKey + alphabet;
    let uniqueChars = [...new Set(combined)];
    let matrix = [];
    for(let i = 0; i < 25; i += 5) {
        matrix.push(uniqueChars.slice(i, i + 5));
    }
    return matrix;
}

function displayPlayfairVisualizer(matrix) {
    const container = document.getElementById('visualizer-container');
    const output = document.getElementById('visualizer-output');
    container.classList.remove('hidden');
    let html = `<table class="crypto-table">`;
    for(let r = 0; r < 5; r++) {
        html += `<tr>`;
        for(let c = 0; c < 5; c++) html += `<td>${matrix[r][c]}</td>`;
        html += `</tr>`;
    }
    html += `</table>`;
    output.innerHTML = html;
}

function encryptPlayfair(plaintext, key) {
    let matrix = generatePlayfairMatrix(key);
    displayPlayfairVisualizer(matrix);
    let input = sanitizeToAlpha(plaintext).replace(/J/g, 'I');
    let prepared = "";
    for (let i = 0; i < input.length; i++) {
        prepared += input[i];
        if (i < input.length - 1) {
            if (input[i] === input[i+1]) prepared += 'X';
            else { prepared += input[i+1]; i++; }
        }
    }
    if (prepared.length % 2 !== 0) prepared += 'X';
    return processPlayfairCore(prepared, matrix, 1);
}

function decryptPlayfair(ciphertext, key) {
    let matrix = generatePlayfairMatrix(key);
    displayPlayfairVisualizer(matrix);
    let input = sanitizeToAlpha(ciphertext).replace(/J/g, 'I');
    return processPlayfairCore(input, matrix, -1);
}

function processPlayfairCore(text, matrix, direction) {
    let result = "";
    function findPos(char) {
        for(let r=0; r<5; r++) {
            for(let c=0; c<5; c++) if(matrix[r][c] === char) return {r, c};
        }
        return {r:0, c:0};
    }
    for(let i=0; i<text.length; i+=2) {
        let p1 = findPos(text[i]), p2 = findPos(text[i+1]);
        if (p1.r === p2.r) {
            result += matrix[p1.r][(p1.c + direction + 5) % 5];
            result += matrix[p2.r][(p2.c + direction + 5) % 5];
        } else if (p1.c === p2.c) {
            result += matrix[(p1.r + direction + 5) % 5][p1.c];
            result += matrix[(p2.r + direction + 5) % 5][p2.c];
        } else {
            result += matrix[p1.r][p2.c];
            result += matrix[p2.r][p1.c];
        }
    }
    return result;
}

function validateKeyPlayfair(key) {
    if (!key || key.trim() === "") return { valid: false, message: "Playfair keyword cannot be empty." };
    return { valid: true, message: "" };
}

// ==========================================================================
// ====== CIPHER 4: HILL ======
// ==========================================================================

function modInverse(a, m) {
    a = ((a % m) + m) % m;
    for (let x = 1; x < m; x++) {
        if ((a * x) % m === 1) return x;
    }
    return -1;
}

function displayHillVisualizer(a, b, c, d) {
    const container = document.getElementById('visualizer-container');
    const output = document.getElementById('visualizer-output');
    container.classList.remove('hidden');
    output.innerHTML = `
        <table class="crypto-table">
            <tr><td>${a}</td><td>${b}</td></tr>
            <tr><td>${c}</td><td>${d}</td></tr>
        </table>`;
}

function encryptHill(plaintext, keyObj) {
    let {a, b, c, d} = keyObj;
    displayHillVisualizer(a, b, c, d);
    let input = sanitizeToAlpha(plaintext);
    if(input.length % 2 !== 0) input += 'X';
    let out = "";
    for(let i=0; i<input.length; i+=2) {
        let x1 = input.charCodeAt(i) - 65, x2 = input.charCodeAt(i+1) - 65;
        out += String.fromCharCode(((a * x1 + b * x2) % 26) + 65);
        out += String.fromCharCode(((c * x1 + d * x2) % 26) + 65);
    }
    return out;
}

function decryptHill(ciphertext, keyObj) {
    let {a, b, c, d} = keyObj;
    let det = (((a * d - b * c) % 26) + 26) % 26;
    let invDet = modInverse(det, 26);
    let invA = (d * invDet) % 26;
    let invB = ((-b + 26) * invDet) % 26;
    let invC = ((-c + 26) * invDet) % 26;
    let invD = (a * invDet) % 26;
    displayHillVisualizer(invA, invB, invC, invD);
    let input = sanitizeToAlpha(ciphertext);
    let out = "";
    for(let i=0; i<input.length; i+=2) {
        let x1 = input.charCodeAt(i) - 65, x2 = input.charCodeAt(i+1) - 65;
        out += String.fromCharCode((((invA * x1 + invB * x2) % 26) + 26) % 26 + 65);
        out += String.fromCharCode((((invC * x1 + invD * x2) % 26) + 26) % 26 + 65);
    }
    return out;
}

function validateKeyHill() {
    let a = parseInt(document.getElementById('hill-a')?.value);
    let b = parseInt(document.getElementById('hill-b')?.value);
    let c = parseInt(document.getElementById('hill-c')?.value);
    let d = parseInt(document.getElementById('hill-d')?.value);
    if(isNaN(a) || isNaN(b) || isNaN(c) || isNaN(d)) return { valid: false, message: "Hill matrix requires 4 structural coordinates." };
    let det = (((a * d - b * c) % 26) + 26) % 26;
    if(modInverse(det, 26) === -1) return { valid: false, message: `Matrix Inverting Failed! Determinant (${det}) shares a factor with 26. Coprime verification failed.` };
    return { valid: true, message: "", keys: {a, b, c, d} };
}

// ==========================================================================
// ====== CIPHER 5: VIGENÈRE ======
// ==========================================================================

function encryptVigenere(plaintext, key) {
    key = sanitizeToAlpha(key);
    if (!key) return plaintext;
    let keyIdx = 0;
    return plaintext.split('').map(char => {
        let code = char.charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 + (key.charCodeAt(keyIdx++ % key.length) - 65)) % 26) + 65);
        if (code >= 97 && code <= 122) return String.fromCharCode(((code - 97 + (key.charCodeAt(keyIdx++ % key.length) - 65)) % 26) + 97);
        return char;
    }).join('');
}

function decryptVigenere(ciphertext, key) {
    key = sanitizeToAlpha(key);
    if (!key) return ciphertext;
    let keyIdx = 0;
    return ciphertext.split('').map(char => {
        let code = char.charCodeAt(0);
        if (code >= 65 && code <= 90) return String.fromCharCode(((code - 65 - (key.charCodeAt(keyIdx++ % key.length) - 65) + 26) % 26) + 65);
        if (code >= 97 && code <= 122) return String.fromCharCode(((code - 97 - (key.charCodeAt(keyIdx++ % key.length) - 65) + 26) % 26) + 97);
        return char;
    }).join('');
}

function validateKeyVigenere(key) {
    if (!sanitizeToAlpha(key)) return { valid: false, message: "Vigenère processing configuration requires an alphabet word string key." };
    return { valid: true, message: "" };
}

// ==========================================================================
// ====== CIPHER 6: ONE-TIME PAD ======
// ==========================================================================

function encryptOTP(plaintext, key) {
    let cleanText = sanitizeToAlpha(plaintext);
    let cleanKey = sanitizeToAlpha(key);
    let out = "";
    for(let i=0; i<cleanText.length; i++) {
        let p = cleanText.charCodeAt(i) - 65;
        let k = cleanKey.charCodeAt(i) - 65;
        out += String.fromCharCode(((p + k) % 26) + 65);
    }
    return out;
}

function decryptOTP(ciphertext, key) {
    let cleanCipher = sanitizeToAlpha(ciphertext);
    let cleanKey = sanitizeToAlpha(key);
    let out = "";
    for(let i=0; i<cleanCipher.length; i++) {
        let c = cleanCipher.charCodeAt(i) - 65;
        let k = cleanKey.charCodeAt(i) - 65;
        out += String.fromCharCode(((c - k + 26) % 26) + 65);
    }
    return out;
}

function validateKeyOTP(key, plaintext) {
    let cleanText = sanitizeToAlpha(plaintext);
    let cleanKey = sanitizeToAlpha(key);
    if (cleanKey.length !== cleanText.length) return { valid: false, message: `Key characters length (${cleanKey.length}) must explicitly match raw plaintext alphabet lengths (${cleanText.length}).` };
    return { valid: true, message: "" };
}

// ==========================================================================
// ====== CIPHER 7: RAIL FENCE ======
// ==========================================================================

function encryptRailFence(plaintext, key) {
    let rails = parseInt(key);
    let clean = sanitizeToAlpha(plaintext);
    let fence = Array.from({ length: rails }, () => []);
    let rail = 0, dir = 1;
    
    for (let i = 0; i < clean.length; i++) {
        fence[rail].push({ char: clean[i], index: i });
        rail += dir;
        if (rail === 0 || rail === rails - 1) dir = -dir;
    }
    renderRailFenceVisualizer(clean, fence, rails);
    return fence.flatMap(r => r.map(item => item.char)).join('');
}

function decryptRailFence(ciphertext, key) {
    let rails = parseInt(key);
    let clean = sanitizeToAlpha(ciphertext);
    let fence = Array.from({ length: rails }, () => []);
    let rail = 0, dir = 1;
    
    for (let i = 0; i < clean.length; i++) {
        fence[rail].push({ index: i });
        rail += dir;
        if (rail === 0 || rail === rails - 1) dir = -dir;
    }
    
    let idx = 0;
    for (let r = 0; r < rails; r++) {
        for (let c = 0; c < fence[r].length; c++) fence[r][c].char = clean[idx++];
    }
    
    renderRailFenceVisualizer(clean, fence, rails);
    
    let flatFence = fence.flat();
    flatFence.sort((a, b) => a.index - b.index);
    return flatFence.map(item => item.char).join('');
}

function renderRailFenceVisualizer(text, fence, totalRails) {
    const container = document.getElementById('visualizer-container');
    const output = document.getElementById('visualizer-output');
    container.classList.remove('hidden');
    
    let grid = Array.from({ length: totalRails }, () => Array(text.length).fill('.'));
    for (let r = 0; r < totalRails; r++) {
        for (let c = 0; c < fence[r].length; c++) {
            let item = fence[r][c];
            if(item.char) grid[r][item.index] = item.char;
        }
    }
    
    let html = `<div style="text-align:left; background:#070714; padding:1rem; border-radius:4px; overflow-x:auto;">`;
    for(let r=0; r<totalRails; r++) {
        let rowStr = "";
        for(let c=0; c<text.length; c++) {
            if(grid[r][c] === '.') rowStr += `<span class="rail-dot">.</span> `;
            else rowStr += `<span class="rail-char">${grid[r][c]}</span> `;
        }
        html += `<div class="rail-row">${rowStr}</div>`;
    }
    html += `</div>`;
    output.innerHTML = html;
}

function validateKeyRailFence(key) {
    let val = parseInt(key);
    if(isNaN(val) || val < 2 || val > 5) return { valid: false, message: "Rail fence configuration restricts row constraints between 2 and 5." };
    return { valid: true, message: "" };
}

// ==========================================================================
// ====== CIPHER 8: ROW COLUMN ======
// ==========================================================================

function getPermutationOrder(key) {
    let keyArr = key.split('').map((char, index) => ({ char, index }));
    keyArr.sort((a, b) => a.char.localeCompare(b.char) || a.index - b.index);
    return keyArr.map((item, order) => ({ ...item, order: order + 1 }));
}

function encryptRowCol(plaintext, key) {
    let cleanKey = sanitizeToAlpha(key);
    let cleanText = sanitizeToAlpha(plaintext);
    let colCount = cleanKey.length;
    let rowCount = Math.ceil(cleanText.length / colCount);
    
    while(cleanText.length < colCount * rowCount) cleanText += 'X';
    
    let grid = [];
    for(let r=0; r<rowCount; r++) {
        grid.push(cleanText.substring(r * colCount, (r + 1) * colCount).split(''));
    }
    
    let perm = getPermutationOrder(cleanKey);
    renderRowColVisualizer(cleanKey, perm, grid);
    
    let out = "";
    let sortedPerm = [...perm].sort((a, b) => a.order - b.order);
    sortedPerm.forEach(p => {
        for(let r=0; r<rowCount; r++) out += grid[r][p.index];
    });
    return out;
}

function decryptRowCol(ciphertext, key) {
    let cleanKey = sanitizeToAlpha(key);
    let cleanCipher = sanitizeToAlpha(ciphertext);
    let colCount = cleanKey.length;
    let rowCount = Math.ceil(cleanCipher.length / colCount);
    
    let grid = Array.from({ length: rowCount }, () => Array(colCount).fill(''));
    let perm = getPermutationOrder(cleanKey);
    let sortedPerm = [...perm].sort((a, b) => a.order - b.order);
    
    let idx = 0;
    sortedPerm.forEach(p => {
        for(let r=0; r<rowCount; r++) {
            if(idx < cleanCipher.length) grid[r][p.index] = cleanCipher[idx++];
        }
    });
    
    renderRowColVisualizer(cleanKey, perm, grid);
    return grid.map(row => row.join('')).join('');
}

function renderRowColVisualizer(key, perm, grid) {
    const container = document.getElementById('visualizer-container');
    const output = document.getElementById('visualizer-output');
    container.classList.remove('hidden');
    
    let originalOrderPerm = [...perm].sort((a, b) => a.index - b.index);
    
    let html = `<table class="crypto-table"><thead><tr>`;
    originalOrderPerm.forEach(p => {
        html += `<th>${p.char}<br><small style="color:#dfc6ff;">#${p.order}</small></th>`;
    });
    html += `</tr></thead><tbody>`;
    for(let r=0; r<grid.length; r++) {
        html += `<tr>`;
        for(let c=0; c<grid[r].length; c++) html += `<td>${grid[r][c]}</td>`;
        html += `</tr>`;
    }
    html += `</tbody></table>`;
    output.innerHTML = html;
}

function validateKeyRowCol(key) {
    if(!sanitizeToAlpha(key)) return { valid: false, message: "Row Column processing requires an alphabetic tracking word." };
    return { valid: true, message: "" };
}

// ==========================================================================
// ====== FREQUENCY ANALYSIS ======
// ==========================================================================

const ENGLISH_FREQ = [
    8.12, 1.49, 2.71, 4.32, 12.02, 2.30, 2.03, 5.99, 7.31, 0.10, 0.69, 3.98, 2.61,
    6.95, 7.68, 1.82, 0.11, 6.02, 6.28, 9.10, 2.88, 1.11, 2.09, 0.17, 2.11, 0.07
];

let analysisChartInstance = null;

function initOrUpdateChart(labels, cipherFreqs) {
    const ctx = document.getElementById('frequencyChart').getContext('2d');
    
    if (analysisChartInstance) {
        analysisChartInstance.destroy();
    }
    
    analysisChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                { label: 'Cipher Letter Frequency %', data: cipherFreqs, backgroundColor: '#00ff88', borderColor: '#00ff88', borderWidth: 1 },
                { label: 'Standard English Frequency %', data: ENGLISH_FREQ, backgroundColor: 'rgba(124, 58, 237, 0.4)', borderColor: '#7c3aed', borderWidth: 1 }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8' } },
                x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
            },
            plugins: { legend: { labels: { color: '#e2e8f0' } } }
        }
    });
}

function runDefaultAnalysisView() {
    const labels = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');
    const mockFreqs = Array(26).fill(0);
    initOrUpdateChart(labels, mockFreqs);
}

function executeCryptanalysis() {
    const input = document.getElementById('analysis-input').value;
    const method = document.getElementById('analysis-cipher-type').value;
    
    if(!input || input.trim() === "") {
        showSystemError("Cryptanalysis aborted. Please enter a valid ciphertext payload sample.");
        return;
    }
    
    let clean = sanitizeToAlpha(input);
    let counts = Array(26).fill(0);
    for(let i=0; i<clean.length; i++) {
        counts[clean.charCodeAt(i) - 65]++;
    }
    
    let freqs = counts.map(c => clean.length > 0 ? parseFloat(((c / clean.length) * 100).toFixed(2)) : 0);
    const labels = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');
    initOrUpdateChart(labels, freqs);
    
    if(method === 'caesar') crackCaesarSuite(clean, freqs);
    else crackMonoSuite(clean, counts);
}

function crackCaesarSuite(cleanText, freqs) {
    let bestShift = 0;
    let minChiSq = Infinity;
    
    for(let shift=0; shift<26; shift++) {
        let chiSq = 0;
        for(let i=0; i<26; i++) {
            let cIdx = (i + shift) % 26;
            let observed = freqs[cIdx];
            let expected = ENGLISH_FREQ[i];
            chiSq += Math.pow(observed - expected, 2) / (expected || 1);
        }
        if(chiSq < minChiSq) { minChiSq = chiSq; bestShift = shift; }
    }
    
    document.getElementById('cracked-key').innerText = `Shift Vector Coordinate [Key = ${bestShift}]`;
    document.getElementById('cracked-output').value = decryptCaesar(cleanText, bestShift);
}

function crackMonoSuite(cleanText, counts) {
    let indexedCounts = counts.map((count, index) => ({ char: String.fromCharCode(index + 65), count }));
    indexedCounts.sort((a, b) => b.count - a.count);
    
    const engOrder = "ETAOINSHRDLCUMWFGYPBVKJXQZ";
    let mapping = {};
    
    indexedCounts.forEach((item, i) => {
        if(i < engOrder.length) mapping[item.char] = engOrder[i];
    });
    
    let alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let guessedAlphabet = "";
    for(let i=0; i<26; i++) {
        let ch = alpha[i];
        let reverseMapped = Object.keys(mapping).find(key => mapping[key] === ch);
        guessedAlphabet += reverseMapped || "?";
    }
    
    document.getElementById('cracked-key').innerText = guessedAlphabet;
    
    let deciphered = cleanText.split('').map(char => {
        let idx = guessedAlphabet.indexOf(char);
        return idx !== -1 ? alpha[idx] : char;
    }).join('');
    
    document.getElementById('cracked-output').value = deciphered;
}

// ==========================================================================
// ====== MASTER EVENT PROCESSING ROUTER ENGINE ======
// ==========================================================================

function executeCipherOperation(mode) {
    const inputField = document.getElementById('plaintext-input');
    const outputField = document.getElementById('ciphertext-output');
    const txt = inputField.value;
    
    if (!txt || txt.trim() === "") {
        showSystemError("Action aborted. Operational target payload configuration cannot execute over empty data sets.");
        return;
    }

    let keyVal = "";
    const primaryKeyEl = document.getElementById('cipher-key');
    if (primaryKeyEl) keyVal = primaryKeyEl.value;

    let validation = { valid: true, message: "" };
    let result = "";

    if (state.activeCipher === 'caesar') {
        validation = validateKeyCaesar(keyVal);
        if (validation.valid) result = (mode === 'encrypt') ? encryptCaesar(txt, keyVal) : decryptCaesar(txt, keyVal);
    } else if (state.activeCipher === 'mono') {
        validation = validateKeyMono(keyVal);
        if (validation.valid) result = (mode === 'encrypt') ? encryptMono(txt, keyVal) : decryptMono(txt, keyVal);
    } else if (state.activeCipher === 'vigenere') {
        validation = validateKeyVigenere(keyVal);
        if (validation.valid) result = (mode === 'encrypt') ? encryptVigenere(txt, keyVal) : decryptVigenere(txt, keyVal);
    } else if (state.activeCipher === 'playfair') {
        validation = validateKeyPlayfair(keyVal);
        if (validation.valid) result = (mode === 'encrypt') ? encryptPlayfair(txt, keyVal) : decryptPlayfair(txt, keyVal);
    } else if (state.activeCipher === 'hill') {
        validation = validateKeyHill();
        if (validation.valid) result = (mode === 'encrypt') ? encryptHill(txt, validation.keys) : decryptHill(txt, validation.keys);
    } else if (state.activeCipher === 'otp') {
        validation = validateKeyOTP(keyVal, txt);
        if (validation.valid) result = (mode === 'encrypt') ? encryptOTP(txt, keyVal) : decryptOTP(txt, keyVal);
    } else if (state.activeCipher === 'railfence') {
        validation = validateKeyRailFence(keyVal);
        if (validation.valid) result = (mode === 'encrypt') ? encryptRailFence(txt, keyVal) : decryptRailFence(txt, keyVal);
    } else if (state.activeCipher === 'rowcol') {
        validation = validateKeyRowCol(keyVal);
        if (validation.valid) result = (mode === 'encrypt') ? encryptRowCol(txt, keyVal) : decryptRowCol(txt, keyVal);
    }

    if (!validation.valid) {
        showSystemError(validation.message);
    } else {
        outputField.value = result;
        flashSuccessFeedback();
        updateStatsCounter();
    }
}

// Global initialization wireup handlers
document.addEventListener("DOMContentLoaded", () => {
    initTabRouting();
    initSidebarNavigation();
    
    document.getElementById('plaintext-input').addEventListener('input', updateStatsCounter);
    document.getElementById('btn-swap').addEventListener('click', handleFieldSwap);
    document.getElementById('btn-copy').addEventListener('click', handleClipboardCopy);
    document.getElementById('btn-encrypt').addEventListener('click', () => executeCipherOperation('encrypt'));
    document.getElementById('btn-decrypt').addEventListener('click', () => executeCipherOperation('decrypt'));
    document.getElementById('btn-analyze').addEventListener('click', executeCryptanalysis);
    
    updateWorkspaceUI('caesar');
});
