
// ======================================
// JokeBox - Bilingual Joke Generator
// English: Live Public API
// Hindi: Curated Hindi Joke Collection
// ======================================

const languageSelect = document.getElementById("language");
const jokeButton = document.getElementById("jokeButton");
const jokeText = document.getElementById("jokeText");
const jokePunchline = document.getElementById("jokePunchline");
const statusText = document.getElementById("status");

// Free public Joke API
const API_URL = "https://v2.jokeapi.dev/joke/Any?type=twopart&safe-mode";

// Hindi joke collection
const hindiJokes = [
    {
        setup: "टीचर: बताओ, सबसे ज्यादा नशा किस चीज़ में होता है?",
        punchline: "स्टूडेंट: किताबों में, खोलते ही नींद आ जाती है!"
    },
    {
        setup: "पापा: रिजल्ट कैसा आया बेटा?",
        punchline: "बेटा: प्रिंसिपल का बेटा फेल हो गया, अब स्कूल बंद!"
    },
    {
        setup: "दोस्त: तुम पढ़ाई कब करते हो?",
        punchline: "मैं रात को करता हूँ, क्योंकि दिन में तो नींद आती है!"
    },
    {
        setup: "डॉक्टर: आपको आराम की जरूरत है।",
        punchline: "मरीज: जी, क्या इसके लिए छुट्टी का सर्टिफिकेट मिलेगा?"
    },
    {
        setup: "मम्मी: फोन छोड़कर पढ़ाई करो!",
        punchline: "बेटा: मम्मी, फोन में ही तो ऑनलाइन पढ़ाई कर रहा हूँ!"
    },
    {
        setup: "टीचर: बिजली कहाँ से आती है?",
        punchline: "स्टूडेंट: मामा के घर से! पापा कहते हैं बिजली गई तो मामा के यहाँ चली गई!"
    },
    {
        setup: "दोस्त: तुम्हारी याददाश्त कैसी है?",
        punchline: "मैं भूल गया!"
    },
    {
        setup: "पत्नी: सुनो, मैं कैसी लग रही हूँ?",
        punchline: "पति: बिल्कुल Wi-Fi जैसी! तुम्हारे बिना मेरा कनेक्शन नहीं चलता!"
    }
];

let lastHindiIndex = -1;
let lastEnglishJoke = "";

// Display joke on screen
function displayJoke(setup, punchline) {
    jokeText.textContent = setup;
    jokePunchline.textContent = punchline;
}

// Update loading status
function setLoading(isLoading) {
    jokeButton.disabled = isLoading;

    if (isLoading) {
        jokeButton.textContent = "⏳ Loading...";
    } else {
        jokeButton.textContent = "😂 Get Another Joke";
    }
}

// Fetch English joke from API
async function getEnglishJoke() {
    setLoading(true);
    statusText.textContent = "Fetching a fresh joke...";

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();

        if (data.error || !data.setup || !data.delivery) {
            throw new Error("Invalid API response");
        }

        const fullJoke = data.setup + data.delivery;

        if (fullJoke === lastEnglishJoke) {
            statusText.textContent = "Please try again for another joke!";
            return;
        }

        lastEnglishJoke = fullJoke;

        displayJoke(data.setup, data.delivery);
        statusText.textContent = "🌍 English joke loaded successfully!";

    } catch (error) {
        console.error("API Error:", error);

        displayJoke(
            "Oops! We couldn't fetch a joke right now.",
            "Please check your internet connection and try again."
        );

        statusText.textContent = "⚠️ Unable to connect to the joke API.";

    } finally {
        setLoading(false);
    }
}

// Get random Hindi joke
function getHindiJoke() {
    setLoading(true);
    statusText.textContent = "एक मजेदार जोक तैयार हो रहा है...";

    let randomIndex;

    do {
        randomIndex = Math.floor(Math.random() * hindiJokes.length);
    } while (
        hindiJokes.length > 1 &&
        randomIndex === lastHindiIndex
    );

    lastHindiIndex = randomIndex;

    const joke = hindiJokes[randomIndex];

    displayJoke(joke.setup, joke.punchline);

    statusText.textContent = "🇮🇳 नया हिंदी जोक तैयार है!";

    setLoading(false);
}

// Get joke according to selected language
function getJoke() {
    const selectedLanguage = languageSelect.value;

    if (selectedLanguage === "hi") {
        getHindiJoke();
    } else {
        getEnglishJoke();
    }
}

// Button click event
jokeButton.addEventListener("click", getJoke);

// Language change event
languageSelect.addEventListener("change", getJoke);

// Load first joke automatically
getJoke();
