const questionElement = document.getElementById("question");
const answerButtons = document.getElementById("answer-buttons");
const nextButton = document.getElementById("next-btn");
const questionTracker = document.getElementById("question-tracker");
const progressBar = document.getElementById("progress-bar");

let allQuestions = [];
let unseenQuestions = []; // Ҳали ишлатилмаган саволлар базаси
let currentTestQuestions = [];
let currentQuestionIndex = 0;
let score = 0;

const QUESTIONS_PER_TEST = 50; 

// Сервердан саволларни юклаш ва кэшни тозалаш
async function fetchQuestions() {
    try {
        const response = await fetch('questions.json?v=' + new Date().getTime());
        allQuestions = await response.json();
        
        if (allQuestions.length === 0) {
            questionElement.innerHTML = "Базада саволлар топилмади.";
            questionTracker.innerHTML = "Хатолик";
            return;
        }
        
        // Дастур биринчи марта ишга тушганда барча саволларни "кўрилмаганлар" рўйхатига қўшамиз
        unseenQuestions = [...allQuestions];
        startQuiz();
    } catch (error) {
        questionElement.innerHTML = "Саволларни юклашда хатолик. questions.json файлидаги вергул ёки қавсларни текширинг.";
        questionTracker.innerHTML = "Синтактик Хато";
    }
}

// Массивни тасодифий аралаштириш функцияси
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function startQuiz() {
    // Агар кўрилмаган саволлар қолмаган бўлса (ёки 50 тадан кам қолса), базани тўлиқ янгилаймиз
    if (unseenQuestions.length === 0) {
        alert("Табриклаймиз! Сиз умумий базадаги барча саволларни ишлаб чиқдингиз. Тестлар базаси қайтадан янгиланди.");
        unseenQuestions = [...allQuestions];
    }

    // Қолган кўрилмаган саволларни аралаштирамиз
    shuffleArray(unseenQuestions);

    // Умумий кўрилмаганлар рўйхатидан 50 тасини КЕСИБ оламиз (улар рўйхатдан ўчиб туради)
    let questionsToPull = Math.min(QUESTIONS_PER_TEST, unseenQuestions.length);
    currentTestQuestions = unseenQuestions.splice(0, questionsToPull);

    currentQuestionIndex = 0;
    score = 0;
    nextButton.innerHTML = "Кейинги савол";
    showQuestion();
}

function showQuestion() {
    resetState();
    let currentQuestion = currentTestQuestions[currentQuestionIndex];
    let questionNo = currentQuestionIndex + 1;
    let totalQuestions = currentTestQuestions.length;
    
    // Прогресс бар ва савол рақамини янгилаш
    questionTracker.innerHTML = `Савол: ${questionNo} / ${totalQuestions} &nbsp;|&nbsp; Умумий базада қолди: ${unseenQuestions.length} та`;
    let progressPercentage = ((questionNo - 1) / totalQuestions) * 100;
    progressBar.style.width = progressPercentage + "%";

    questionElement.innerHTML = currentQuestion.question;

    // Жавоб вариантларини аралаштириш
    let options = [...currentQuestion.options];
    shuffleArray(options);

    options.forEach(option => {
        const button = document.createElement("button");
        button.innerHTML = option;
        button.classList.add("btn");
        answerButtons.appendChild(button);
        if(option === currentQuestion.answer){
            button.dataset.correct = true;
        }
        button.addEventListener("click", selectAnswer);
    });
}

function resetState() {
    nextButton.style.display = "none";
    while(answerButtons.firstChild){
        answerButtons.removeChild(answerButtons.firstChild);
    }
}

function selectAnswer(e) {
    const selectedBtn = e.target;
    const isCorrect = selectedBtn.dataset.correct === "true";
    
    if(isCorrect) {
        selectedBtn.classList.add("correct");
        score++;
    } else {
        selectedBtn.classList.add("wrong");
    }

    // Тўғри жавобни кўрсатиш ва тугмаларни блоклаш
    Array.from(answerButtons.children).forEach(button => {
        if(button.dataset.correct === "true"){
            button.classList.add("correct");
        }
        button.disabled = true;
    });
    
    progressBar.style.width = ((currentQuestionIndex + 1) / currentTestQuestions.length) * 100 + "%";
    nextButton.style.display = "block";
}

function showScore() {
    resetState();
    progressBar.style.width = "100%";
    questionTracker.innerHTML = `Тест якунланди!`;
    questionElement.innerHTML = `Сиз ${currentTestQuestions.length} та саволдан ${score} тасига тўғри жавоб бердингиз!<br><br>Яна бошқа янги саволлар ишлаш учун пастдаги тугмани босинг.`;
    nextButton.innerHTML = "Янги тест бошлаш";
    nextButton.style.display = "block";
}

function handleNextButton() {
    currentQuestionIndex++;
    if(currentQuestionIndex < currentTestQuestions.length){
        showQuestion();
    } else {
        showScore();
    }
}

nextButton.addEventListener("click", () => {
    if(currentQuestionIndex < currentTestQuestions.length){
        handleNextButton();
    } else {
        startQuiz();
    }
});

// Дастурни ишга тушириш
fetchQuestions();