// Everything Majd edits lives here. The avatar says exactly the text on the page, and only when someone presses Listen.
// If you change a sentence he reads, its sound file in voice/ has to be recorded again.
// video: put an MP4 in videos/ and write its path, for example 'videos/cryptocrack.mp4', its size, and a picture named img/demo-cryptocrack.webp. It then appears at the top of that page.
export const SITE = '';
export const ABOUT = { say: ["I'm Majd Souissi. My background is applied mathematics and modeling, and my field is AI engineering.", "Alongside my engineering degree, I completed a research master's in data science."] };
// line: the short text in the list. parts: the full description on its own page, read aloud in order.
export const WORK = [
  { id: 'loan-scoring', video: 'videos/loan-scoring.mp4', size: [1432, 610], title: 'AI Engineer Intern', place: 'Bourse des Crédits', when: 'Feb to Jun 2026', name: 'Explainable loan scoring', line: 'I built an engine that scores clients, ranks loan offers, and explains each score in French.',
    parts: [['The goal', ["At Bourse des Crédits, I built an engine that scores clients and ranks loan offers for them.", "A score alone is not enough, so every result had to come with a clear explanation."]],
      ['How it works', ["Gradient boosting models score the client and rank the offers. Then SHAP measures what pushed each score up or down.", "A local language model turns those values into an explanation in French, and a second model judges each explanation before it's accepted.", "The whole process respects the European and Tunisian data protection rules.", "Everything runs as a microservice, with tracking, validation, and retraining triggered by rules."]],
      ['What came out', ["On data the models had never seen, R² reached 0.82 for client scores and 0.89 for offer ranking.", "The data was synthetic: 5,010 profiles and 25,980 offers."]]],
    steps: ['Score the client', 'Rank the loan offers', 'Measure the reasons with SHAP', 'Write the explanation in French', 'Judge it before accepting it'],
    tech: ['Gradient Boosting', 'SHAP', 'Qwen 2.5 with Ollama', 'LLM-as-a-judge', 'GDPR and INPDP compliance', 'FastAPI', 'Docker', 'MLflow'], nums: [['0.82', 'R² on client scores'], ['0.89', 'R² on offer ranking'], ['20%', 'of the data held out for testing']] },
  { id: 'video-search', title: 'AI Research Intern', place: 'Data Engineering & Semantics Research Unit', when: 'Aug to Sep 2025', name: 'Real-time video search', line: 'I built a real-time video search pipeline, and compared several vision language models.',
    parts: [['The goal', ["I built a pipeline that indexes video in real time, so you can search it by meaning."]],
      ['How it works', ["It detects motion and keeps only the key frames. Kafka streams them into a FAISS index, which answers searches with low delay.", "I also compared compressed vision language models on a single Tesla T4 graphics card."]],
      ['What came out', ["Qwen-VL was the most accurate, with 76.4 percent against 71.8 for LLaVA-NeXT.", "SmolVLM, the smallest one, had 1.8 times higher throughput."]]],
    steps: ['Detect motion', 'Extract key frames', 'Stream them with Kafka', 'Index them in FAISS', 'Search by meaning'],
    tech: ['Apache Kafka', 'FAISS', 'Keyframe extraction', 'Qwen-VL 2.5 7B', 'LLaVA-NeXT 7B', 'SmolVLM 2.2B', 'Quantization'], nums: [['76.4%', 'accuracy, Qwen-VL 2.5 7B'], ['43.2%', 'right on the first result (R@1)'], ['1.8×', 'higher throughput, SmolVLM 2.2B']] },
  { id: 'almbark-id', title: 'Deep Learning Research Intern', place: 'LaRINa Research Laboratory', when: 'Jun to Aug 2025', name: 'AlmBark ID', line: 'I built AlmBark ID, an app that identifies almond tree varieties from a photo of the bark, and audited its model with explainable AI.',
    parts: [['The goal', ["AlmBark ID identifies the variety of an almond tree from a photo of its bark.", "It runs on Android, with an answer in about two seconds, and on Windows."]],
      ['Explainable AI research', ["A model can be right for the wrong reason, like recognizing the background instead of the tree. This is called shortcut learning.", "So I audited what the network looks at on 567 images, with four explainable AI methods: Grad-CAM, saliency maps, Integrated Gradients, and LIME.", "The goal was to remove the shortcuts linked to the background, and to isolate the fine texture patterns that really distinguish the varieties."]],
      ['The paper', ["I co-authored a paper on this work, about wavelet based image augmentation, for the OCTA 2025 conference in Tunis."]]],
    read: ['Read the paper on ResearchGate', 'https://www.researchgate.net/publication/399465609_AlmBark-ID_Enhancing_almond_tree_variety_identification_via_wavelet_transform-based_image_augmentation'],
    shots: [['img/almbark-1.webp', 'Home screen of the Almond Bark Identifier app, with login, sign up, and try without account'], ['img/almbark-2.webp', 'Screen to select a bark image and identify it']],
    tech: ['PyTorch Lite', 'TensorFlow Lite', 'Flutter', 'Explainable AI (XAI)', 'Grad-CAM', 'Saliency Maps', 'Integrated Gradients', 'LIME', 'Wavelet transform'], nums: [['~2 s', 'to identify a tree on Android'], ['567', 'images audited'], ['4', 'explainable AI methods']] }
];
export const PROJECTS = [
  { id: 'api-testing-agent', name: 'Autonomous API testing agent', when: '2026', line: "An AI agent that writes API tests, runs them, and repairs its own mistakes.", code: 'https://github.com/MajdSouissi/autonomous-api-testing-agent', video: '', demo: 'tests', tech: ['LangGraph', 'Qwen 2.5 Coder 7B with Ollama', 'OpenAPI contracts', 'AST-guided repair', 'pytest', 'Playwright', 'Docker sandbox'], nums: [["82.4%", "of tests pass, up from 64.7%"], ["88.2%", "resolved, counting the server defects"], ["2", "server defects isolated"]],
    parts: [['The problem', ["When an AI model writes API tests, it can invent fields that don't exist, so the tests fail for the wrong reason.", "I wanted an agent that writes the tests, runs them, and repairs its own mistakes."]],
      ['How it works', ["The agent never sees the source code. It only reads the public description of the API.", "A parser turns that description into precise contracts, and a local language model writes the tests from them. Then the tests run inside a Docker sandbox.", "When a test fails, the agent decides who is wrong. If it's the test, it rewrites it, up to three times. If it's the server, it isolates the test and writes a bug report."]],
      ['What came out', ["I ran it on a demo API where I had planted real bugs.", "Over 34 tests, the pass rate went from 64.7 to 82.4 percent, with no code edited by hand.", "It also found two server defects: a price that was silently reset to zero, and a missing item that crashed the server. Four tests are still unresolved."]]],
    steps: ['Read the API description', 'Plan the tests', 'Write unit and browser tests', 'Run them in Docker', 'Decide who is wrong', 'Repair the test or report the bug'] },
  { id: 'invoice-extraction', name: 'Arabic and French invoice extraction', when: '2026', line: "A service that turns Arabic and French invoices into checked, structured data.", code: 'https://github.com/MajdSouissi/bilingual-doc-extractor', video: '', demo: 'invoice', tech: ['PaddleOCR', 'Qwen 2.5 3B', 'Qwen2.5-VL 3B', 'Pydantic validation', 'Human review', 'FastAPI', 'Streamlit', 'SQLite', 'Docker'], nums: [["80.0%", "accuracy on clean invoices"], ["57.5%", "accuracy on degraded photos"], ["~13 s", "per invoice, against 28 s for the vision model"]],
    parts: [['The problem', ["A Tunisian invoice can mix Arabic and French on the same page, and a phone photo makes it even harder to read."]],
      ['How it works', ["The service reads the invoice and returns structured data. Then simple rules check the arithmetic, the date, and the tax number.", "The rules follow Tunisian invoices, so they include discounts, the FODEC levy, and the stamp duty.", "If the confidence is low, or a check fails, a person reviews it before it's accepted.", "I compared two ways of reading. The first extracts the text, then a small language model organizes it. The second gives the image directly to a vision model."]],
      ['What came out', ["I tested both on 20 synthetic invoices, clean and degraded, for a total of 80 runs on a laptop graphics card.", "Extracting the text first was more accurate, 80 percent against 74.2 on clean invoices, and about twice as fast.", "Degraded photos are still hard: accuracy drops to 57.5 percent. But the checks caught every faulty invoice I had planted."]]],
    steps: ['Read the image', 'Structure the fields', 'Check math, date and tax number', 'Approve, or send to a person'] },
  { id: 'volatility-thesis', name: 'LSTM against GARCH on the S&P 500', when: '2026', line: "My master's thesis: can a neural network forecast market volatility better than statistics?", code: 'https://github.com/MajdSouissi/arima-garch-vs-lstm-sp500', paper: 9, demo: 'vol', tech: ['LSTM', 'GARCH and GJR-GARCH', 'Student-t errors', 'Diebold-Mariano tests', 'QLIKE loss', 'Chronological split', 'PyTorch'], nums: [["1.577", "QLIKE of the LSTM, lower is better"], ["1.594", "QLIKE of GJR-GARCH"], ["906", "unseen days in the test"]],
    parts: [['The question', ["Can a neural network forecast market volatility better than the classic statistical models? That was the question of my master's thesis."]],
      ['How I tested it', ["I used 6,537 daily returns of the S&P 500, from 2000 to 2026.", "I trained on the years up to 2018, validated up to 2022, and tested on 906 days that no model had ever seen, so nothing from the future leaks into the training.", "Then I checked every difference with a statistical test, to separate a real improvement from luck.", "I also tested how stable the models stay during the market shock of April 2025."]],
      ['What came out', ["On the QLIKE score, the neural network clearly beat the standard GARCH model.", "Against a stronger version, called GJR-GARCH, the difference was not significant, and on squared error GJR-GARCH was better.", "My conclusion is that neither family wins everywhere. It depends on what you measure."]]],
    steps: ['Clean 26 years of prices', 'Fit the GARCH models', 'Train three LSTM networks', 'Forecast 906 unseen days', 'Test every difference'] },
  { id: 'pneumoxai', name: 'PneumoXAI', when: '2025', team: 'Built with Salma Merchaoui', line: "A model that detects pneumonia on chest X-rays, and shows why.", code: '', video: 'videos/pneumoxai.mp4', size: [1510, 720], tech: ['CNN', 'Grad-CAM', 'LIME', 'SMOTE', 'Flask', 'LangChain'],
    parts: [['About this project', ["PneumoXAI looks for pneumonia on chest X-rays, and shows which part of the image led to its decision.", "I trained a convolutional network, balanced the classes with SMOTE, and explained its predictions with Grad-CAM and LIME.", "A web app adds a chatbot that helps to interpret the result."]]] },
  { id: 'cryptocrack', name: 'CryptoCrack AI', when: '2025', line: "A tool that encrypts, decrypts, and guesses which cipher was used.", code: 'https://github.com/MajdSouissi/CryptoCrack-AI', video: 'videos/cryptocrack.mp4', size: [860, 416], tech: ['Python', 'TensorFlow', 'Flask', 'JavaScript', 'Caesar, Vigenère, Playfair, RSA'],
    parts: [['About this project', ["CryptoCrack encrypts and decrypts messages with Caesar, Vigenère, Playfair and RSA.", "If you don't know the cipher, it analyzes the letters, guesses which one was used, and tries to break it.", "A small chatbot answers questions about cryptography."]]] }
];
export const SCHOOL = { say: ["I studied at ENSIT, the National Higher Engineering School of Tunis.", "I did a national engineering degree in applied mathematics and modeling, and alongside it a research master's in data science."],
  rows: [['2025 to 2026', 'M.Sc. by Research in Data Science', 'ENSIT, National Higher Engineering School of Tunis'], ['2023 to 2026', 'National Engineering Degree in Applied Mathematics and Modeling', 'ENSIT, National Higher Engineering School of Tunis']] };
// album: [file, width, height, what it shows]. An .mp4 also needs a picture for its thumbnail, as a fifth value.
export const CLUBS = [
  { name: 'NERDATA ENSIT', logo: 'img/logo-nerdata.svg', text: 'Marketing manager. Data science and AI workshops, training for more than 50 members.', album: [
    ['img/club-nerdata-1.webp', 1280, 960, 'The NERDATA team in front of the club banner'],
    ['img/club-nerdata-2.webp', 720, 534, 'The team behind the big NERDATA letters'],
    ['img/club-nerdata-3.webp', 720, 596, 'Working together around the laptops at a workshop'],
    ['img/club-nerdata-4.webp', 720, 596, 'Club card: Majd Souissi, marketing manager'],
    ['img/club-nerdata-5.webp', 720, 596, 'Handing over a certificate'],
    ['img/club-nerdata-6.webp', 720, 596, 'In front of the class'],
    ['img/club-nerdata-7.webp', 720, 472, 'Group photo at the annual forum'],
    ['img/club-nerdata-8.webp', 720, 952, 'In the club photo frame at the annual forum'],
    ['img/club-nerdata-9.webp', 720, 954, 'Posing in the club photo frame at the annual forum'],
    ['img/club-nerdata-10.webp', 720, 596, 'The team with club t-shirts and balloons'],
    ['img/club-nerdata-11.webp', 720, 596, 'The team in the school yard'],
    ['img/club-nerdata-12.webp', 720, 596, 'The club t-shirt: I am a data scientist'],
    ['img/club-nerdata-13.webp', 720, 598, 'Two members in the club photo frame'],
    ['img/club-nerdata-14.webp', 720, 596, 'Next to the poster for Data Science from Scratch'],
    ['img/club-nerdata-15.webp', 720, 600, 'At the laptop during DataFest'],
    ['img/club-nerdata-16.webp', 720, 714, 'In the DataFest photo frame']] },
  { name: 'Vanguard Chess ENSIT', logo: 'img/logo-vanguard.webp', text: 'Media manager, 2023 to 2024. Tournaments and the ENSIT Gambit 1.0 event.', album: [
    ['img/club-chess-1.webp', 206, 206, 'Chess boards, players and the event poster']] },
  { name: 'ENSIT Geeks hackathons', logo: 'img/logo-geeks.svg', text: 'Logistics manager, 2023 to 2024.', album: [
    ['img/club-geeks-1.webp', 720, 604, 'Working on laptops at Geeks Hack 4.0'],
    ['img/club-geeks-2.webp', 720, 604, 'Participants in the lecture hall at Geeks Hack 4.0'],
    ['img/club-geeks-3.webp', 720, 960, 'The Code Note, the notebook of Geeks Hack 4.0']] }
];
export const SKILLS = { say: ["My strongest side is language models and agents.", "Around that, I train machine learning models, and I build the backend that puts them in production."],
  rows: [['LLMs and agents', 'LangGraph, LangChain, multi-agent workflows, tool calling, structured outputs, MCP, multimodal RAG, FAISS, LLM evaluation, Ollama, vision language models'], ['Machine learning', 'PyTorch, TensorFlow, Scikit-learn, Transformers, CNNs, LSTM, diffusion models, GANs'], ['Explainable AI', 'SHAP, LIME, Grad-CAM, Saliency Maps, Integrated Gradients'], ['Backend and MLOps', 'Python, FastAPI, REST APIs, Docker, CI/CD, Git, MLflow, Kafka, PostgreSQL, MongoDB, SQLite, pytest, Playwright, JavaScript, C/C++, Flutter']] };
export const CERTS = { say: ["My certifications come from NVIDIA, Microsoft, Amazon Web Services, Hugging Face and DataCamp.", "I also co-authored a paper on AlmBark ID, for the OCTA 2025 conference in Tunis."],
  rows: [['NVIDIA', ['NVIDIA-Certified Associate: Generative AI Multimodal', 'Building RAG Agents with LLMs', 'Deploying RAG Pipelines for Production at Scale', 'Rapid Application Development with LLMs', 'Generative AI with Diffusion Models', 'Computer Vision for Industrial Inspection', 'Deep Learning Fundamentals']], ['Microsoft Azure', ['AI Fundamentals (AI-900)', 'Data Fundamentals (DP-900)']], ['Amazon Web Services', ['Machine Learning Foundations']], ['Hugging Face', ['AI Agents Fundamentals']], ['DataCamp', ['Data Scientist Associate']]],
  paper: ['AlmBark ID: Enhancing Almond Tree Variety Identification via Wavelet Transform-Based Image Augmentation', 'Co-author, OCTA 2025 Conference, Tunis'] };
export const CONTACT = { say: ["That's me. If you're building something with AI, write to me. I'd love to hear about it."] };
export const HELLO = ["Hi, I'm Majd Souissi, an AI engineer."];
export const SPOKEN = { hello: HELLO, about: ABOUT.say, experience: WORK.map(w => w.line), projects: PROJECTS.map(p => p.line), education: SCHOOL.say, skills: SKILLS.say, certifications: CERTS.say, contact: CONTACT.say, ...Object.fromEntries([...WORK, ...PROJECTS].map(p => [p.id, p.parts.flatMap(x => x[1])])) };
