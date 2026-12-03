const input = document.querySelector(".inputbox");
const chatArea = document.querySelector(".mainchatarea");
const inputArea = document.querySelector(".typehere");

if (!input || !chatArea || !inputArea) {
    throw new Error("WebAI: Required HTML elements were not found.");
}
const STORAGE_KEY = "webai_conversations_v1";
let conversations = [];
try {
    conversations = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(conversations)) {
        conversations = [];
    }
} catch {
    conversations = [];
}
Object.assign(inputArea.style, {
    display: "flex",
    gap: "10px",
    padding: "12px",
    background: "#171717",
    alignItems: "center"
});
const sendButton = document.createElement("button");
sendButton.textContent = "↑";
Object.assign(sendButton.style, {
    width: "48px",
    height: "48px",
    border: "none",
    background: "#377e0b",
    color: "#000000",
    fontSize: "24px",
    fontWeight: "bold",
    cursor: "pointer"
});
const clearButton = document.createElement("button");
clearButton.textContent = "Clear chat";
Object.assign(clearButton.style, {
    padding: "9px 13px",
    border: "1px solid #636310",
    background: "#0a111c",
    color: "#ffffff",
    cursor: "pointer"
});
inputArea.appendChild(clearButton);
inputArea.appendChild(sendButton);
const welcome = document.createElement("div");
Object.assign(welcome.style, {
    textAlign: "center",
    margin: "auto",
    padding: "25px",
    color: "#d42929"
});
const welcomeTitle = document.createElement("h2");
welcomeTitle.textContent = "How can I help you today?";
const welcomeDescription = document.createElement("p");
welcomeDescription.textContent = "Ask me about mathematics, physics or chemistry. Like: 'What is Newton's first law?' or 'Calculate 5 + 3 * (2^2)'. It will try to answer your questions.";
Object.assign(welcomeDescription.style, {
    color: "#87ae0f",
    marginTop: "12px"
});
welcome.append(welcomeTitle, welcomeDescription);
chatArea.appendChild(welcome);
const messagesContainer = document.createElement("div");
Object.assign(messagesContainer.style, {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    width: "100%"
});
chatArea.appendChild(messagesContainer);
function saveConversations() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch {
        console.warn("WebAI could not save conversation history.");
    }
}
function createMessage(sender, text) {
    welcome.style.display = "none";
    const wrapper = document.createElement("div");
    Object.assign(wrapper.style, {
        display: "flex",
        flexDirection: "column",
        alignItems: sender === "user" ? "flex-end" : "flex-start",
        width: "100%"
    });
    const name = document.createElement("span");
    name.textContent = sender === "user" ? "You" : "WebAI";
    Object.assign(name.style, {
        color: "#a90f80",
        fontSize: "12px",
        marginBottom: "5px"
    });
    const message = document.createElement("div");
    message.textContent = text;
    Object.assign(message.style, {
        maxWidth: "85%",
        padding: "13px 16px",
        background: sender === "user" ? "#5910ba" : "#810438",
        color: "#c8afaf",
        fontSize: "20px",
        lineHeight: "1.7",
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere"
    });
    wrapper.append(name, message);
    messagesContainer.appendChild(wrapper);
    chatArea.scrollTop = chatArea.scrollHeight;
}
function tokenizeMath(expression) {
    const tokens = expression.match(/\d*\.?\d+(?:e[+-]?\d+)?|[()+\-*/^]/gi);
    if (!tokens || tokens.join("") !== expression.replace(/\s/g, "")) {
        return null;
    }
    return tokens;
}
function solveMath(expression) {
    const tokens = tokenizeMath(expression);
    if (!tokens) return null;
    let position = 0;
    function primary() {
        const token = tokens[position++];
        if (token === "+") return primary();
        if (token === "-") return -primary();
        if (token === "(") {
            const value = addition();
            if (tokens[position++] !== ")") {
                throw new Error("Invalid brackets");
            }
            return value;
        }
        const number = Number(token);
        if (!Number.isFinite(number)) {
            throw new Error("Invalid number");
        }
        return number;
    }
    function power() {
        const base = primary();
        if (tokens[position] === "^") {
            position++;
            return Math.pow(base, unary());
        }
        return base;
    }
    function unary() {
        if (tokens[position] === "+") {
            position++;
            return unary();
        }
        if (tokens[position] === "-") {
            position++;
            return -unary();
        }
        return power();
    }
    function multiplication() {
        let value = unary();
        while (tokens[position] === "*" || tokens[position] === "/") {
            const operator = tokens[position++];
            const next = unary();
            if (operator === "/" && next === 0) {
                throw new Error("Cannot divide by zero");
            }
            value = operator === "*" ? value * next : value / next;
        }
        return value;
    }
    function addition() {
        let value = multiplication();
        while (tokens[position] === "+" || tokens[position] === "-") {
            const operator = tokens[position++];
            const next = multiplication();
            value = operator === "+" ? value + next : value - next;
        }
        return value;
    }
    try {
        const result = addition();
        if (position !== tokens.length || !Number.isFinite(result)) {
            return null;
        }
        return Number(result.toPrecision(12));
    } catch {
        return null;
    }
}
const knowledge = [
    {
        keywords: ["newton's first law", "newtons first law", "law of inertia"],
        answer: "Newton's First Law of Motion\n\nAn object remains at rest or continues moving with uniform velocity in a straight line unless acted upon by an external unbalanced force.\n\nThis is also called the Law of Inertia."
    },
    {
        keywords: ["newton's second law", "newtons second law"],
        answer: "Newton's Second Law of Motion\n\nF = ma\n\nWhere:\nF = Force (Newton)\nm = Mass (kg)\na = Acceleration (m/s²)\n\nThe rate of change of momentum is proportional to the applied force."
    },
    {
        keywords: ["newton's third law", "newtons third law"],
        answer: "Newton's Third Law of Motion\n\nFor every action, there is an equal and opposite reaction.\n\nAction and reaction forces act on different objects."
    },
    {
        keywords: ["kinetic energy"],
        answer: "Kinetic Energy\n\nKE = ½mv²\n\nWhere:\nm = Mass\nv = Velocity\n\nDerivation:\n\nWork done = Force × Displacement\nW = Fs\n\nUsing v² - u² = 2as:\ns = (v² - u²)/2a\n\nFor an object starting from rest, u = 0.\n\nW = ma × v²/2a\n\nKE = ½mv²"
    },
    {
        keywords: ["potential energy"],
        answer: "Gravitational Potential Energy\n\nPE = mgh\n\nWhere:\nm = Mass (kg)\ng = Acceleration due to gravity (m/s²)\nh = Height (m)\n\nIt is the energy possessed by an object due to its position."
    },
    {
        keywords: ["ohm's law", "ohms law"],
        answer: "Ohm's Law\n\nV = IR\n\nWhere:\nV = Voltage\nI = Current\nR = Resistance\n\nAt constant temperature and other physical conditions, current through a conductor is directly proportional to the potential difference across it."
    },
    {
        keywords: ["law of gravitation", "universal gravitation"],
        answer: "Newton's Universal Law of Gravitation\n\nF = G(m₁m₂)/r²\n\nWhere:\nG = Universal gravitational constant\nm₁ and m₂ = Masses of two objects\nr = Distance between their centres\n\nEvery object attracts every other object with a gravitational force."
    },
    {
        keywords: ["acceleration due to gravity", "value of gravity"],
        answer: "Acceleration due to gravity near Earth's surface:\n\ng ≈ 9.8 m/s²\n\nIt is the acceleration experienced by an object due to Earth's gravitational attraction, neglecting air resistance."
    },
    {
        keywords: ["speed formula", "formula of speed"],
        answer: "Speed = Distance / Time\n\nSI unit: metre per second (m/s)"
    },
    {
        keywords: ["velocity formula", "formula of velocity"],
        answer: "Average Velocity = Displacement / Time\n\nSI unit: metre per second (m/s)"
    },
    {
        keywords: ["ionic bond", "ionic bonding"],
        answer: "Ionic Bond\n\nAn ionic bond forms due to electrostatic attraction between oppositely charged ions.\n\nExample: Sodium chloride (NaCl).\n\nSodium transfers an electron to chlorine, forming Na⁺ and Cl⁻ ions."
    },
    {
        keywords: ["covalent bond", "covalent bonding"],
        answer: "Covalent Bond\n\nA covalent bond forms when atoms share electron pairs.\n\nExamples:\nH₂O - Water\nO₂ - Oxygen\nCH₄ - Methane"
    },
    {
        keywords: ["chemical bond", "types of bond"],
        answer: "Chemical Bond\n\nA chemical bond is an attractive force that holds atoms or ions together.\n\nMain types:\n1. Ionic bond\n2. Covalent bond\n3. Metallic bond"
    },
    {
        keywords: ["atomic number"],
        answer: "Atomic Number\n\nThe atomic number is the number of protons present in the nucleus of an atom.\n\nFor a neutral atom:\nNumber of protons = Number of electrons."
    },
    {
        keywords: ["mole concept", "avogadro number", "avogadro constant"],
        answer: "Avogadro Constant\n\nNₐ = 6.022 × 10²³ mol⁻¹\n\nOne mole of a substance contains approximately 6.022 × 10²³ elementary entities."
    },
    {
        keywords: ["water formula", "formula of water"],
        answer: "The chemical formula of water is H₂O.\n\nEach water molecule contains two hydrogen atoms and one oxygen atom."
    },
    {
        keywords: ["photosynthesis"],
        answer: "Photosynthesis\n\nPlants use sunlight, carbon dioxide and water to produce glucose and oxygen.\n\n6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂\n\nThis process occurs in the presence of light and chlorophyll."
    }
];
function getKnowledgeAnswer(question) {
    const q = question.toLowerCase();
    for (const item of knowledge) {
        if (item.keywords.some(keyword => q.includes(keyword))) {
            return item.answer;
        }
    }
    return null;
}
function getResponse(question) {
    const q = question.toLowerCase().trim();
    if (/^(hi|hello|hey|hii|helo)[!. ]*$/.test(q)) {
        return "Hello! I am WebAI. How can I help you today?";
    }
    if (q.includes("who are you") || q.includes("your name")) {
        return "I am WebAI, a browser-based AI project. I am currently being developed with my own knowledge and response system.";
    }
    if (q.includes("what can you do") || q === "help") {
        return "I can currently help with:\n\n1. Basic mathematical calculations\n2. Physics concepts and formulas\n3. Chemistry concepts and bonding\n4. Basic scientific questions\n\nMy knowledge is still limited and is being expanded.";
    }
    if (q.includes("thank")) {
        return "You're welcome! Feel free to ask another question.";
    }
    if (q.includes("How are you?") || q.includes("how are you")) {
        return "I am just a program, but I am functioning well! How can I assist you today?";
    }
    if (q.includes("Good morning!") || q.includes("good morning")) {
        return "Good morning! I hope you have a great day ahead. How can I assist you today?";
    }
    if (q.includes("Good evening!") || q.includes("good evening")) {
        return "Good evening! I hope you have a great day ahead. How can I assist you today?";
    }
    if (q.includes("What you can do?") || q.includes("what you can do")) {
        return "I can help you with basic mathematical calculations, physics concepts, chemistry concepts, and other scientific questions.";
    }
    if (q.includes("What you can do?") || q.includes("what you can do")) {
        return "I can help you with basic mathematical calculations, physics concepts, chemistry concepts, and other scientific questions.";
    }
    if (q.includes("WebAI") || q.includes("WebAI!") || q.includes("webai") || q.includes("webai!")) {
        return "Yes!!";
    }
    if (q.includes("i hope you are fine") || q.includes("i hope you are doing well") || q.includes("i hope you are doing good")) {
        return "Thank you for your kind words! I am just a program, but I am functioning well. How can I assist you today?";
    }
    if (q.includes("What are you doing?") || q.includes("What are you doing") || q.includes("What are you doing right now?") || q.includes("What are you doing rn")) {
        return "Nothing, just trying to help you with your questions. How can I assist you today?";
    }
    if (q.includes("kinetic energy") && q.includes("derive")) {
        return knowledge.find(item => item.keywords.includes("kinetic energy")).answer;
    }
    const answer = getKnowledgeAnswer(q);
    if (answer) {
        return answer;
    }
    const expression = q
        .replace(/^(what is|calculate|solve|find|evaluate)\s+/i, "")
        .replace(/[?=]/g, "")
        .trim();
    if (/^[\d\s.+\-*/^()]+$/.test(expression) && /\d/.test(expression)) {
        const result = solveMath(expression);
        if (result !== null) {
            return "Mathematical Calculation\n\n" + expression + " = " + result;
        }
        return "I couldn't solve this mathematical expression. Please check your calculation.";
    }
    return "I don't have enough information to answer this question yet.\n\nMy knowledge database is still being developed. I will be able to answer more questions as new knowledge and reasoning features are added.";
}
function sendMessage() {
    const question = input.value.trim();
    if (!question) return;
    input.value = "";
    input.focus();
    createMessage("user", question);
    const answer = getResponse(question);
    createMessage("ai", answer);
    conversations.push({
        question,
        answer,
        timestamp: Date.now()
    });
    if (conversations.length > 100) {
        conversations = conversations.slice(-100);
    }
    saveConversations();
}
function clearChat() {
    const confirmed = window.confirm("Are you sure you want to clear your conversation history?");
    if (!confirmed) return;
    conversations = [];
    messagesContainer.innerHTML = "";
    welcome.style.display = "block";
    localStorage.removeItem(STORAGE_KEY);
}
sendButton.addEventListener("click", sendMessage);
input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        sendMessage();
    }
});
clearButton.addEventListener("click", clearChat);
conversations.forEach(item => {
    if (typeof item.question === "string" && typeof item.answer === "string") {
        createMessage("user", item.question);
        createMessage("ai", item.answer);
    }
});
input.focus();
