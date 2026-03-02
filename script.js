// ============================================
// 🚩 RED FLAG DETECTOR - Script (Multi-Screenshot)
// ============================================

// DOM Elements
const uploadBox = document.getElementById('uploadBox');
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const previewContainer = document.getElementById('previewContainer');
const previewGallery = document.getElementById('previewGallery');
const removeAllBtn = document.getElementById('removeAllBtn');
const addMoreBtn = document.getElementById('addMoreBtn');
const imgCount = document.getElementById('imgCount');
const analyzeBtn = document.getElementById('analyzeBtn');
const uploadSection = document.getElementById('uploadSection');
const loadingSection = document.getElementById('loadingSection');
const resultsSection = document.getElementById('resultsSection');
const retryBtn = document.getElementById('retryBtn');
const toggleTextBtn = document.getElementById('toggleTextBtn');
const extractedText = document.getElementById('extractedText');

// Store all selected images as data URLs
let selectedImages = [];

// ============================================
// FLOATING FLAGS BACKGROUND
// ============================================
function createFloatingFlags() {
    const container = document.getElementById('floatingFlags');
    const emojis = ['🚩', '💔', '🔴', '⚠️', '💀', '🤡', '😭', '✂️'];
    
    for (let i = 0; i < 20; i++) {
        const flag = document.createElement('div');
        flag.className = 'floating-flag';
        flag.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        flag.style.left = Math.random() * 100 + '%';
        flag.style.animationDuration = (15 + Math.random() * 20) + 's';
        flag.style.animationDelay = Math.random() * 15 + 's';
        flag.style.fontSize = (16 + Math.random() * 20) + 'px';
        container.appendChild(flag);
    }
}
createFloatingFlags();

// ============================================
// FILE UPLOAD HANDLERS
// ============================================
uploadBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
});

uploadBox.addEventListener('click', () => {
    fileInput.click();
});

addMoreBtn.addEventListener('click', () => {
    fileInput.click();
});

uploadBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadBox.classList.add('drag-over');
});

uploadBox.addEventListener('dragleave', () => {
    uploadBox.classList.remove('drag-over');
});

uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    if (files.length > 0) {
        handleFiles(files);
    }
});

fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
        handleFiles(files);
    }
    // Reset so same file can be selected again
    fileInput.value = '';
});

function handleFiles(files) {
    files.forEach(file => {
        if (file.size > 10 * 1024 * 1024) {
            alert(`Bhai "${file.name}" 10MB se bada hai! Itna bada chat kaun karta hai? 😂`);
            return;
        }
        if (selectedImages.length >= 20) {
            alert('Bhai 20 screenshots kaafi hai! Itna analyze karega toh server ro dega 😂');
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            selectedImages.push({
                dataUrl: e.target.result,
                name: file.name
            });
            renderGallery();
        };
        reader.readAsDataURL(file);
    });
}

function renderGallery() {
    previewGallery.innerHTML = '';
    
    if (selectedImages.length === 0) {
        previewContainer.style.display = 'none';
        uploadBox.style.display = 'block';
        return;
    }
    
    previewContainer.style.display = 'block';
    uploadBox.style.display = 'none';
    imgCount.textContent = `${selectedImages.length} screenshot${selectedImages.length > 1 ? 's' : ''}`;
    
    selectedImages.forEach((img, index) => {
        const item = document.createElement('div');
        item.className = 'preview-item';
        item.innerHTML = `
            <img src="${img.dataUrl}" alt="Screenshot ${index + 1}" onclick="openLightbox(${index})">
            <button class="remove-single" onclick="removeSingle(${index})" title="Hata de">✕</button>
            <span class="img-number">#${index + 1}</span>
        `;
        previewGallery.appendChild(item);
    });
}

function removeSingle(index) {
    selectedImages.splice(index, 1);
    renderGallery();
}

function openLightbox(index) {
    const overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    overlay.innerHTML = `<img src="${selectedImages[index].dataUrl}" alt="Full Preview">`;
    overlay.addEventListener('click', () => overlay.remove());
    document.body.appendChild(overlay);
}

// Make functions available globally
window.removeSingle = removeSingle;
window.openLightbox = openLightbox;

removeAllBtn.addEventListener('click', () => {
    selectedImages = [];
    renderGallery();
});

// ============================================
// LOADING MESSAGES
// ============================================
const loadingMessages = [
    { text: "Chat padh raha hu... ruk ja bhai 👀", sub: "Tera future pata chal jayega..." },
    { text: "Red flags count ho rahe hai... 🚩", sub: "Bohot mil rahe hai bhai... rip" },
    { text: "AI se pooch raha hu... sach batau? 🤖", sub: "ChatGPT bhi ro pada tera chat dekh ke" },
    { text: "Signals decode ho rahe hai... 📡", sub: "Mixed signals ki dukaan lag gayi" },
    { text: "Bhai ki kismat check ho rahi hai... 🔮", sub: "Stars bhi has rahe hai" },
    { text: "Katne ka chance calculate ho raha hai... ✂️", sub: "Calculator bhi dar gaya" },
    { text: "Expert analysis chal rahi hai... 🧠", sub: "Expert bhi bola RIP bhai" },
    { text: "Screenshot zoom kar ke dekh raha hu... 🔍", sub: "Haan bhai... 'hm' aur 'k' dikh raha hai" },
    { text: "Multiple screenshots scan ho rahe hai... 📸", sub: "Jitne zyada screenshots utna zyada dard" },
    { text: "Har screenshot mein naye red flags... 🚩🚩", sub: "Bhai collection bana rakha hai tune toh" }
];

// ============================================
// ANALYZE BUTTON - MULTI IMAGE OCR
// ============================================
analyzeBtn.addEventListener('click', async () => {
    if (selectedImages.length === 0) return;
    
    // Show loading
    uploadSection.style.display = 'none';
    loadingSection.style.display = 'block';
    resultsSection.style.display = 'none';
    
    const loadingFill = document.getElementById('loadingFill');
    const loadingText = document.getElementById('loadingText');
    const loadingSubtitle = document.getElementById('loadingSubtitle');
    
    let msgIndex = 0;
    const msgInterval = setInterval(() => {
        msgIndex = (msgIndex + 1) % loadingMessages.length;
        loadingText.textContent = loadingMessages[msgIndex].text;
        loadingSubtitle.textContent = loadingMessages[msgIndex].sub;
    }, 2500);
    
    const totalImages = selectedImages.length;
    let allText = [];
    let successCount = 0;
    
    try {
        for (let i = 0; i < totalImages; i++) {
            const imgData = selectedImages[i];
            
            // Update progress
            const baseProgress = (i / totalImages) * 100;
            loadingFill.style.width = Math.min(baseProgress, 90) + '%';
            loadingText.textContent = `Screenshot ${i + 1}/${totalImages} scan ho raha hai... 🔍`;
            loadingSubtitle.textContent = `${totalImages - i - 1} aur baaki hai...`;
            
            try {
                const result = await Tesseract.recognize(
                    imgData.dataUrl,
                    'eng+hin',
                    {
                        logger: (m) => {
                            if (m.status === 'recognizing text') {
                                const imgProgress = m.progress * (100 / totalImages);
                                const totalProgress = baseProgress + imgProgress;
                                loadingFill.style.width = Math.min(totalProgress, 92) + '%';
                            }
                        }
                    }
                );
                
                const text = result.data.text.trim();
                if (text.length > 0) {
                    allText.push(`--- Screenshot #${i + 1} ---\n${text}`);
                    successCount++;
                }
            } catch (err) {
                console.warn(`OCR failed for image ${i + 1}:`, err);
                allText.push(`--- Screenshot #${i + 1} ---\n[Text extract nahi ho paya]`);
            }
        }
        
        clearInterval(msgInterval);
        
        loadingFill.style.width = '100%';
        loadingText.textContent = `${totalImages} screenshot${totalImages > 1 ? 's' : ''} scan complete! 🎯`;
        loadingSubtitle.textContent = "Results aa rahe hai...";
        
        const combinedText = allText.join('\n\n');
        
        await new Promise(r => setTimeout(r, 1200));
        
        // Analyze combined text
        if (successCount === 0 || combinedText.replace(/---.*---/g, '').trim().length < 5) {
            const fallbackAnalysis = generateFallbackAnalysis();
            showResults(fallbackAnalysis, combinedText || "[Kisi bhi screenshot se text nahi nikla]");
        } else {
            const analysis = analyzeChat(combinedText);
            showResults(analysis, combinedText);
        }
        
    } catch (error) {
        clearInterval(msgInterval);
        console.error('OCR Error:', error);
        
        loadingFill.style.width = '100%';
        loadingText.textContent = "Bhai screenshots clear nahi hai 😅";
        loadingSubtitle.textContent = "Par koi na, random analysis de deta hu...";
        
        await new Promise(r => setTimeout(r, 1500));
        
        const fallbackAnalysis = generateFallbackAnalysis();
        showResults(fallbackAnalysis, "[Screenshots se text nahi nikal paya - Random analysis]");
    }
});

// ============================================
// RED FLAG PATTERNS DATABASE
// ============================================
const redFlagPatterns = [
    // Short / dry replies
    {
        patterns: [/\b(hm+)\b/i, /\b(hmm+)\b/i, /\bhaan\b/i],
        flag: "🚩 'Hm' / 'Hmm' replies - Classic disinterest ka sign",
        weight: 8,
        katneWeight: 7
    },
    {
        patterns: [/\bok\b/i, /\bokay\b/i, /\b(k)\b/i, /\bokk\b/i],
        flag: "🚩 'Ok' / 'K' replies - Bhai interest zero hai",
        weight: 9,
        katneWeight: 8
    },
    {
        patterns: [/\baccha\b/i, /\bachha\b/i, /\bacha\b/i],
        flag: "🚩 'Accha' - Conversation khatam karne ka tareeka",
        weight: 6,
        katneWeight: 5
    },
    // Friendzone signals
    {
        patterns: [/\bbhai\b/i, /\bbro\b/i, /\bbrother\b/i, /\bbhaiya\b/i, /\byaar\b/i, /\bdude\b/i, /\bbdy\b/i],
        flag: "🚩🚩🚩 'BHAI / BRO' bol diya - SEEDHA FRIENDZONE! Game Over!",
        weight: 25,
        katneWeight: 30
    },
    {
        patterns: [/\bfriend\b/i, /\bfriends?\s*(hai|h|he)\b/i, /\bsirf\s*friend/i, /\bjust\s*friend/i, /\bbest\s*friend\b/i],
        flag: "🚩🚩 'Friend' word use hua - Friendzone confirmed bhai",
        weight: 20,
        katneWeight: 25
    },
    // Busy / Avoidance
    {
        patterns: [/\bbusy\b/i, /\bbuzy\b/i],
        flag: "🚩 'Busy' - Tere liye time nahi hai bhai",
        weight: 10,
        katneWeight: 9
    },
    {
        patterns: [/\bbaad\s*m(e|ei)n?\b/i, /\blater\b/i, /\bbaadme\b/i, /\bphir\s*baat\b/i],
        flag: "🚩 'Baad mein / Later' - Wo baad kabhi nahi aayega",
        weight: 8,
        katneWeight: 7
    },
    // Late replies / seen
    {
        patterns: [/\bseen\b/i, /\bblue\s*tick/i],
        flag: "🚩 Seen zone - Sabse bada red flag",
        weight: 15,
        katneWeight: 12
    },
    // Emojis / tone 
    {
        patterns: [/\b(lol|lmao|rofl)\b/i],
        flag: "🚩 'LOL' se reply - Tera msg joke hai uske liye",
        weight: 5,
        katneWeight: 4
    },
    {
        patterns: [/🙂/g, /🙃/g],
        flag: "🚩 '🙂' emoji - Passive aggressive vibes",
        weight: 7,
        katneWeight: 6
    },
    {
        patterns: [/👍/g],
        flag: "🚩 '👍' se reply - Interest level: Underground",
        weight: 8,
        katneWeight: 7
    },
    // Relationship killer phrases
    {
        patterns: [/\bkoi\s*(nahi|nhi|ni)\b/i, /\bkuch\s*nahi\b/i, /\bnothing\b/i],
        flag: "🚩 'Kuch nahi / Nothing' - Communication zero",
        weight: 6,
        katneWeight: 5
    },
    {
        patterns: [/\bjo\s*marzi\b/i, /\btum\s*jano\b/i, /\btumhari\s*marzi\b/i, /\bjaise\s*chaaho\b/i, /\bwhatever\b/i, /\bas\s*you\s*wish\b/i],
        flag: "🚩 'Tumhari marzi / Whatever' - She doesn't care enough to argue",
        weight: 9,
        katneWeight: 8
    },
    {
        patterns: [/\bsoja\b/i, /\bso\s*ja\b/i, /\bsoja\s*na\b/i, /\bgood\s*night\b/i, /\bgn\b/i],
        flag: "🚩 'So ja' / Quick GN - Jaldi conversation khatam karna chahti hai",
        weight: 7,
        katneWeight: 6
    },
    {
        patterns: [/\bkoi\s*(aur|or)\b/i, /\bex\b/i, /\bpehle\s*wala\b/i, /someone\s*else/i],
        flag: "🚩🚩🚩 Kisi aur ka mention - BHAI BHAAAG JA!",
        weight: 22,
        katneWeight: 25
    },
    {
        patterns: [/\bspace\b/i, /\btime\s*(chahiye|chiye|chaiye)\b/i, /\bneed\s*space\b/i, /\bneed\s*time\b/i],
        flag: "🚩🚩 'Space chahiye' - Breakup ka trailer hai ye",
        weight: 18,
        katneWeight: 20
    },
    {
        patterns: [/\bthik\s*h(ai)?\b/i, /\btheek\b/i, /\bfine\b/i],
        flag: "🚩 'Thik hai / Fine' - Sab thik nahi hai bhai",
        weight: 7,
        katneWeight: 6
    },
    // Not initiating
    {
        patterns: [/\bbye\b/i, /\btata\b/i, /\bchal\s*bye\b/i],
        flag: "🚩 Quick 'bye' - Can't wait to end the conversation",
        weight: 6,
        katneWeight: 5
    },
    // Other red flags
    {
        patterns: [/\bsorry\b/i, /\bmaaf\b/i],
        flag: "⚠️ 'Sorry' detected - Ya toh guilty hai ya breakup prep",
        weight: 5,
        katneWeight: 6
    },
    {
        patterns: [/\bblock\b/i],
        flag: "🚩🚩🚩 'Block' ka mention - NUCLEAR RED FLAG!",
        weight: 20,
        katneWeight: 22
    },
    {
        patterns: [/\bignore\b/i],
        flag: "🚩🚩 'Ignore' - She's already doing it probably",
        weight: 12,
        katneWeight: 10
    },
    {
        patterns: [/\bcrush\b/i],
        flag: "🚩 'Crush' word detected - Ek taraf wala scene lag raha hai",
        weight: 8,
        katneWeight: 10
    },
    {
        patterns: [/\bno\b/i, /\bnahi\b/i, /\bnhi\b/i, /\bna\b/i, /\bnope\b/i],
        flag: "⚠️ Kai baar 'No/Nahi' bola - Rejection vibes strong hai",
        weight: 4,
        katneWeight: 5
    },
    {
        patterns: [/\bhaha\b/i, /\bhehe\b/i, /\bxd\b/i],
        flag: "⚠️ Polite laughs - Sympathy laugh ho sakta hai",
        weight: 3,
        katneWeight: 2
    },
    {
        patterns: [/\b(aww+)\b/i, /\bsweet\b/i, /\bcute\b/i, /\bnice\b/i],
        flag: "⚠️ 'Aww/Sweet/Cute' - Ya toh interest hai ya patronize kar rahi hai",
        weight: -3,
        katneWeight: -2
    },
    {
        patterns: [/❤️/g, /😘/g, /💕/g, /🥰/g, /😍/g, /💗/g, /💓/g, /💖/g],
        flag: "💚 Heart emojis detected - Kuch toh gadbad hai... ACCHI gadbad!",
        weight: -10,
        katneWeight: -8
    },
    {
        patterns: [/\bmiss\s*(you|u|kart?i?a?)\b/i, /\byaad\b/i],
        flag: "💚 'Miss you / Yaad' - Green flag bhai! Kuch toh feel hai",
        weight: -12,
        katneWeight: -10
    },
    {
        patterns: [/\blove\s*(you|u)\b/i, /\bpyaar\b/i, /\bi\s*love\b/i],
        flag: "💚💚 'Love' detected - Maamla set hai bhai!",
        weight: -20,
        katneWeight: -15
    },
    // === BIGGEST RED FLAGS - TOXIC / INSULT / GOLD DIGGER ===
    {
        patterns: [/\bfuck\s*off\b/i, /\bfuck\s*you\b/i, /\bf\s*off\b/i, /\bfuck\b/i],
        flag: "🚩🚩🚩 'FUCK OFF' - Bhai ye toh NUCLEAR BOMB hai! Bhaaag jaaa!",
        weight: 30,
        katneWeight: 35
    },
    {
        patterns: [/\bgo\s*to\s*hell\b/i, /\bjaa\s*(ja)?\s*jahannam\b/i, /\bgo\s*die\b/i, /\bmar\s*ja\b/i],
        flag: "🚩🚩🚩 'GO TO HELL' - Bhai isse bada red flag sirf laal samundar hai!",
        weight: 30,
        katneWeight: 35
    },
    {
        patterns: [/\bmoney\b/i, /\bpaise\b/i, /\bpaisa\b/i, /\bpesa\b/i, /\brupees?\b/i, /\b₹\b/i, /\bsalary\b/i, /\bkitna\s*kamate?\b/i, /\bpackage\b/i, /\bincome\b/i],
        flag: "🚩🚩🚩 'MONEY / PAISE' - Gold digger alert! Tere dil mein nahi, tere wallet mein interest hai! 💰",
        weight: 28,
        katneWeight: 30
    },
    {
        patterns: [/\bdon'?t\s*dream\b/i, /\bsapne\s*(mat|na)\s*dekh\b/i, /\bsapna\s*(mat|na)\s*dekh\b/i, /\baukat\b/i, /\bhaisiyat\b/i, /\bin\s*your\s*dreams\b/i],
        flag: "🚩🚩🚩 'DONT DREAM / AUKAT' - Bhai izzat ki batti buja di isne teri! Self-respect rakh aur nikal!",
        weight: 32,
        katneWeight: 35
    },
    {
        patterns: [/\blook\b/i, /\blooks?\b/i, /\bshakal\b/i, /\bshakl\b/i, /\bugly\b/i, /\bbadsu+rat\b/i],
        flag: "🚩🚩🚩 'LOOKS / SHAKAL' pe comment - Body shaming kar rahi hai! TOXIC ALERT!",
        weight: 28,
        katneWeight: 30
    },
    {
        patterns: [/\blevel\b/i, /\bout\s*of\s*(my|your)\s*league\b/i, /\baukat\s*nahi\b/i, /\bstandard\b/i, /\bclass\b/i],
        flag: "🚩🚩🚩 'LEVEL / LEAGUE' - Superiority complex! Bhai tu king hai, ye queen nahi hai!",
        weight: 28,
        katneWeight: 30
    },
    {
        patterns: [/\bloser\b/i, /\bpathetic\b/i, /\bdesperate\b/i, /\bcreep\b/i, /\beww?\b/i, /\byuck\b/i, /\bchip?kna\b/i],
        flag: "🚩🚩🚩 'LOSER / CREEP' - Direct insult! Isse baat karna band kar ABHI!",
        weight: 30,
        katneWeight: 32
    },
    {
        patterns: [/\bgift\b/i, /\btreat\b/i, /\bpay\b/i, /\bkhila\b/i, /\bshopping\b/i, /\bbill\b/i],
        flag: "🚩🚩 'GIFT / TREAT / PAY' - Wallet se pyaar hai tujhse nahi! 🛍️",
        weight: 18,
        katneWeight: 20
    },
    {
        patterns: [/\bget\s*lost\b/i, /\bdoor\s*(ho\s*ja|reh|rhe)\b/i, /\bnikal\b/i, /\bbhag\b/i, /\bchala?\s*ja\b/i],
        flag: "🚩🚩🚩 'GET LOST / NIKAL' - Seedha bola hai nikal! Ab kya wait kar raha hai?",
        weight: 28,
        katneWeight: 32
    },
    {
        patterns: [/\bcar\b/i, /\bgaadi\b/i, /\bflat\b/i, /\bhouse\b/i, /\bghar\b/i, /\biphone\b/i],
        flag: "🚩🚩 Material things ka mention - Bhai ye GOLD DIGGER vibes hai pakka!",
        weight: 15,
        katneWeight: 18
    }
];

// ============================================
// CHAT ANALYSIS ENGINE
// ============================================
function analyzeChat(text) {
    // Remove the "--- Screenshot #X ---" headers for analysis
    const cleanText = text.replace(/---\s*Screenshot\s*#\d+\s*---/gi, '');
    const lowerText = cleanText.toLowerCase();
    const lines = cleanText.split('\n').filter(l => l.trim().length > 0);
    
    let totalRedFlagWeight = 0;
    let totalKatneWeight = 0;
    let foundFlags = [];
    
    // Check each pattern
    redFlagPatterns.forEach((pattern) => {
        let totalMatches = 0;
        pattern.patterns.forEach(regex => {
            const matches = lowerText.match(regex);
            if (matches) {
                totalMatches += matches.length;
            }
        });
        
        if (totalMatches > 0) {
            const impactMultiplier = Math.min(totalMatches, 5);
            totalRedFlagWeight += pattern.weight * (1 + (impactMultiplier - 1) * 0.3);
            totalKatneWeight += pattern.katneWeight * (1 + (impactMultiplier - 1) * 0.3);
            
            foundFlags.push({
                text: pattern.flag,
                count: totalMatches,
                weight: pattern.weight
            });
        }
    });
    
    // Analyze reply lengths
    const shortReplies = lines.filter(l => l.trim().length <= 3 && l.trim().length > 0).length;
    const totalLines = lines.length;
    
    if (totalLines > 0) {
        const shortReplyRatio = shortReplies / totalLines;
        if (shortReplyRatio > 0.4) {
            totalRedFlagWeight += 15;
            totalKatneWeight += 12;
            foundFlags.push({
                text: "🚩 Bohot short replies hai - Interest level bahut low",
                count: shortReplies,
                weight: 15
            });
        } else if (shortReplyRatio > 0.25) {
            totalRedFlagWeight += 8;
            totalKatneWeight += 6;
            foundFlags.push({
                text: "⚠️ Kaafi short replies dikh rahe hai",
                count: shortReplies,
                weight: 8
            });
        }
    }
    
    // One-sided conversation
    const questionMarks = (cleanText.match(/\?/g) || []).length;
    if (questionMarks > 5 && totalLines < questionMarks * 3) {
        totalRedFlagWeight += 10;
        totalKatneWeight += 8;
        foundFlags.push({
            text: "🚩 Bahut saare questions par kam replies - One-sided convo",
            count: questionMarks,
            weight: 10
        });
    }
    
    // Multi-screenshot bonus: if user uploaded many screenshots, that itself is a sign
    const screenshotCount = (text.match(/---\s*Screenshot\s*#\d+\s*---/gi) || []).length;
    if (screenshotCount >= 5) {
        totalRedFlagWeight += 8;
        totalKatneWeight += 10;
        foundFlags.push({
            text: "🚩 " + screenshotCount + " screenshots daale tune! Itna overthink = already a red flag",
            count: screenshotCount,
            weight: 8
        });
    } else if (screenshotCount >= 3) {
        totalRedFlagWeight += 4;
        totalKatneWeight += 5;
        foundFlags.push({
            text: "⚠️ " + screenshotCount + " screenshots daale - Bhai doubt zyada hai ya chat?",
            count: screenshotCount,
            weight: 4
        });
    }
    
    // Sort flags
    foundFlags.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));
    
    // Calculate percentages
    let redFlagPercent = sigmoid(totalRedFlagWeight, 50);
    let katnePercent = sigmoid(totalKatneWeight, 45);
    
    // If very little text
    if (cleanText.trim().length < 20) {
        redFlagPercent = 30 + Math.random() * 45;
        katnePercent = 25 + Math.random() * 50;
        foundFlags = [{
            text: "🔍 Screenshots se text kam nikla - Par jo nikla wo kaafi hai 😂",
            count: 1,
            weight: 10
        }];
    }
    
    redFlagPercent = Math.max(5, Math.min(99, Math.round(redFlagPercent)));
    katnePercent = Math.max(5, Math.min(99, Math.round(katnePercent)));
    
    return {
        redFlagPercent,
        katnePercent,
        flags: foundFlags,
        textLength: cleanText.trim().length,
        lineCount: totalLines,
        screenshotCount
    };
}

function sigmoid(value, midpoint) {
    return 100 / (1 + Math.exp(-(value - midpoint) / 20));
}

function generateFallbackAnalysis() {
    const redFlag = 30 + Math.floor(Math.random() * 55);
    const katne = 25 + Math.floor(Math.random() * 60);
    
    return {
        redFlagPercent: redFlag,
        katnePercent: katne,
        flags: [
            { text: "🔍 Screenshots se text nahi nikla, par vibes check kar liya", count: 1, weight: 10 },
            { text: "🚩 Jo screenshots bhej raha hai matlab doubt toh hai hi", count: 1, weight: 8 },
            { text: "⚠️ Agar check karne ki zarurat padi, toh already red flag hai", count: 1, weight: 7 }
        ],
        textLength: 0,
        lineCount: 0,
        screenshotCount: selectedImages.length
    };
}

// ============================================
// SHOW RESULTS
// ============================================
function showResults(analysis, rawText) {
    loadingSection.style.display = 'none';
    resultsSection.style.display = 'block';
    
    const { redFlagPercent, katnePercent, flags, screenshotCount } = analysis;
    
    // Update title with screenshot count
    const resultsTitle = document.getElementById('resultsTitle');
    if (screenshotCount > 1) {
        resultsTitle.textContent = `📊 ${screenshotCount} Screenshots Ke Results Aa Gaye!`;
    } else {
        resultsTitle.textContent = '📊 Results Aa Gaye Bhai';
    }
    
    // Animate red flag meter
    const meterFill = document.getElementById('meterFill');
    const redFlagPercentEl = document.getElementById('redFlagPercent');
    const redFlagVerdict = document.getElementById('redFlagVerdict');
    
    const circumference = 2 * Math.PI * 85;
    const offset = circumference - (redFlagPercent / 100) * circumference;
    
    setTimeout(() => {
        meterFill.style.strokeDashoffset = offset;
        if (redFlagPercent < 25) {
            meterFill.style.stroke = '#2ed573';
        } else if (redFlagPercent < 50) {
            meterFill.style.stroke = '#ffa502';
        } else if (redFlagPercent < 75) {
            meterFill.style.stroke = '#ff6348';
        } else {
            meterFill.style.stroke = '#ff1a1a';
        }
    }, 300);
    
    animateCounter(redFlagPercentEl, redFlagPercent, 2000);
    
    // Red flag verdict
    if (redFlagPercent < 20) {
        redFlagVerdict.textContent = "✅ Safe zone hai bhai! Ladki decent lag rahi hai";
        redFlagVerdict.className = "meter-verdict bg-green";
    } else if (redFlagPercent < 40) {
        redFlagVerdict.textContent = "⚠️ Thode flags hai, par abhi hope hai";
        redFlagVerdict.className = "meter-verdict bg-yellow";
    } else if (redFlagPercent < 60) {
        redFlagVerdict.textContent = "🚩 Red flags kaafi hai bhai... sambhal ja";
        redFlagVerdict.className = "meter-verdict bg-orange";
    } else if (redFlagPercent < 80) {
        redFlagVerdict.textContent = "🚩🚩 DANGER ZONE! Bahut red flags hai!";
        redFlagVerdict.className = "meter-verdict bg-red";
    } else {
        redFlagVerdict.textContent = "🚩🚩🚩 RUSSIAN PARADE SE ZYADA RED FLAGS!";
        redFlagVerdict.className = "meter-verdict bg-darkred";
    }
    
    // Katne meter
    const katneFill = document.getElementById('katneFill');
    const katnePercentEl = document.getElementById('katnePercent');
    const katneVerdict = document.getElementById('katneVerdict');
    
    setTimeout(() => {
        katneFill.style.width = katnePercent + '%';
    }, 500);
    
    animateCounter(katnePercentEl, katnePercent, 2000, '%');
    
    if (katnePercent < 20) {
        katneVerdict.textContent = "💚 Abhi safe hai tu. Par aankhen khuli rakh!";
    } else if (katnePercent < 40) {
        katneVerdict.textContent = "⚠️ Thoda risk hai... backup plan ready rakh";
    } else if (katnePercent < 60) {
        katneVerdict.textContent = "✂️ 50-50 hai bhai... coin toss jaisa scene hai";
    } else if (katnePercent < 80) {
        katneVerdict.textContent = "✂️✂️ Bhai scissors ready hai uske paas... RUN!";
    } else {
        katneVerdict.textContent = "✂️✂️✂️ KAT CHUKA HAI BHAI! Bas official announcement baaki hai!";
    }
    
    // Show flags
    const flagsList = document.getElementById('flagsList');
    flagsList.innerHTML = '';
    
    if (flags.length === 0) {
        const li = document.createElement('li');
        li.innerHTML = '<span class="flag-emoji">🤔</span> Koi specific flag nahi mila... par check karne aaya matlab doubt toh hai';
        flagsList.appendChild(li);
    } else {
        flags.forEach(flag => {
            const li = document.createElement('li');
            const countText = flag.count > 1 ? ` (${flag.count} baar!)` : '';
            li.innerHTML = `<span class="flag-emoji">${flag.weight > 0 ? '🚩' : '💚'}</span> ${flag.text}${countText}`;
            flagsList.appendChild(li);
        });
    }
    
    // Final verdict
    const verdictEmoji = document.getElementById('verdictEmoji');
    const verdictText = document.getElementById('verdictText');
    const verdictAdvice = document.getElementById('verdictAdvice');
    
    const avgScore = (redFlagPercent + katnePercent) / 2;
    
    if (avgScore < 20) {
        verdictEmoji.textContent = "😎";
        verdictText.innerHTML = "Bhai tu toh SAFE hai!<br>Ladki interested lag rahi hai!";
        verdictText.className = "verdict-text text-green";
        verdictAdvice.textContent = "Par overconfident mat ho jaiyo... situation kaafi time mein change ho sakti hai. Stay alert soldier! 🫡";
    } else if (avgScore < 35) {
        verdictEmoji.textContent = "🤔";
        verdictText.innerHTML = "Hmm... Thoda Risky Hai<br>Par Abhi Game Mein Hai Tu";
        verdictText.className = "verdict-text text-yellow";
        verdictAdvice.textContent = "Efforts daalna band mat kar, par desperation mat dikha. Play it cool bhai. Gym ja, career pe focus kar. 💪";
    } else if (avgScore < 55) {
        verdictEmoji.textContent = "😰";
        verdictText.innerHTML = "Bhai Scene Tight Hai...<br>50-50 Lag Raha Hai";
        verdictText.className = "verdict-text text-orange";
        verdictAdvice.textContent = "Ek kaam kar - 2 din reply mat kar. Agar wo message karegi toh chance hai. Agar nahi... toh GYM JA BHAI. 🏋️";
    } else if (avgScore < 75) {
        verdictEmoji.textContent = "💀";
        verdictText.innerHTML = "BHAI BHAAG JA!<br>Katne Wala Hai Tera! ✂️";
        verdictText.className = "verdict-text text-red";
        verdictAdvice.textContent = "Self-respect rakh bhai. Uski chat se zyada apne career pe dhyan de. Sigma male ban ja. Delete her number... nahi hoga toh kam se kam mute kar! 🏃‍♂️";
    } else {
        verdictEmoji.textContent = "☠️";
        verdictText.innerHTML = "KAT GAYA BHAI! 💀<br>RIP IN PEACE! F IN CHAT!";
        verdictText.className = "verdict-text text-darkred";
        verdictAdvice.textContent = "Bhai tere chat mein itne red flags hai ki China ki flag factory bhi sharma jaaye. Ab bus ek hi raasta hai - GYM, CAREER, aur SELF LOVE. Tu deserve karta hai better! 👑";
        launchSadConfetti();
    }
    
    // Show extracted text
    extractedText.textContent = rawText || "[No text extracted]";
    
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ============================================
// ANIMATIONS
// ============================================
function animateCounter(element, target, duration, suffix = '') {
    let start = 0;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(easeProgress * target);
        element.textContent = current + suffix;
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

function launchSadConfetti() {
    const emojis = ['🚩', '💔', '✂️', '💀', '😭', '🤡', 'F'];
    
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const piece = document.createElement('div');
            piece.className = 'confetti-piece';
            piece.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            piece.style.left = Math.random() * 100 + 'vw';
            piece.style.fontSize = (14 + Math.random() * 18) + 'px';
            piece.style.animationDuration = (2 + Math.random() * 3) + 's';
            piece.style.animationDelay = '0s';
            document.body.appendChild(piece);
            setTimeout(() => piece.remove(), 5000);
        }, i * 60);
    }
}

// ============================================
// TOGGLE EXTRACTED TEXT
// ============================================
toggleTextBtn.addEventListener('click', () => {
    if (extractedText.style.display === 'none') {
        extractedText.style.display = 'block';
        toggleTextBtn.textContent = '📝 Extracted Chat Chupa De';
    } else {
        extractedText.style.display = 'none';
        toggleTextBtn.textContent = '📝 Extracted Chat Dekh (Debug Mode)';
    }
});

// ============================================
// RETRY
// ============================================
retryBtn.addEventListener('click', () => {
    resultsSection.style.display = 'none';
    uploadSection.style.display = 'block';
    selectedImages = [];
    fileInput.value = '';
    previewContainer.style.display = 'none';
    previewGallery.innerHTML = '';
    uploadBox.style.display = 'block';
    
    // Reset meters
    document.getElementById('meterFill').style.strokeDashoffset = 534;
    document.getElementById('katneFill').style.width = '0%';
    document.getElementById('loadingFill').style.width = '0%';
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
});
