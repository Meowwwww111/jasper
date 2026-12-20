// Curated from the public pages only. The first question is also suitable as a
// suggested prompt. Keep each quote verbatim and run tests/verify-sources.mjs.
export const knowledge = [
  {
    id: 'about',
    title: 'About Jasper',
    href: '#about',
    keywords: 'jasper ng bio biography profile introduction background journey career transition robotics mechanical engineering',
    questions: ['Who is Jasper Ng?', 'Tell me about Jasper.', 'What is his background?', 'How did he move from engineering to AI?'],
    answer: 'Jasper Ng studied mechanical engineering at NTU and worked with mobile robots at QuikBot. He built software for more than 300 users alongside his degree and now works on machine learning at AI Singapore.',
    quote: 'Alongside my degree, I built software for more than 300 users. Today, my work at AI Singapore spans data preparation, model evaluation and deployment.'
  },
  {
    id: 'projects',
    title: 'All projects',
    href: 'projects/index.html',
    keywords: 'projects portfolio highlights examples selection showcase featured case studies applications software',
    questions: ['Which projects should I explore?', 'What has Jasper built?', 'Show me his AI projects.', 'How many projects are there?'],
    answer: 'Jasper’s portfolio covers 12 projects. Start with Wayfarer for document processing, the LLM Study Agent for answers with citations, or the humanoid robot project for sensor data collection.',
    quote: 'I build tools for reading documents, learning from data and working with physical systems. Here’s how twelve of my projects work.'
  },
  {
    id: 'skills',
    title: 'Technical skills',
    href: '#about',
    keywords: 'technical skills strengths expertise programming languages coding tools technologies tech stack frameworks libraries software development python c++ javascript git docker testing scikit-learn',
    questions: ['What are Jasper’s technical skills?', 'Which programming languages does he use?', 'What is his tech stack?', 'What is he good at?'],
    answer: 'Jasper codes in Python, C++, JavaScript and TypeScript. He uses scikit-learn, PyTorch, TensorFlow and OpenCV for machine learning and vision, Azure OpenAI and FAISS for language applications, and ROS for robotics.',
    quote: 'Python · C++ · JavaScript · Git · Docker · Testing'
  },
  {
    id: 'work',
    title: 'AI Singapore',
    href: '#experience',
    keywords: 'current job position employer workplace employment work experience associate ai engineer aiap apprenticeship programme aisg ai singapore machine learning nlp natural language processing deployment training',
    questions: ['What does he do at AI Singapore?', 'Where does Jasper work?', 'What is his current role?', 'What is his AI engineering experience?'],
    answer: 'Jasper has worked as an Associate AI Engineer in AI Singapore’s AI Apprenticeship Programme since September 2026. He builds data pipelines, trains vision and language models, evaluates their outputs and helps prepare them for deployment.',
    quote: 'I build data pipelines and train models for computer vision and natural language processing.'
  },
  {
    id: 'rag',
    title: 'Wayfarer travel claims',
    href: 'projects/wayfarer.html',
    keywords: 'wayfarer rag retrieval augmented generation travel expense claim automation allowance policy document processing pdf citations azure openai python react sqlite source verification team contribution ownership',
    questions: ['Where has Jasper used RAG?', 'What did Jasper build for Wayfarer?', 'How does he check answers against documents?', 'How did the travel claims workflow work?'],
    answer: 'Jasper built Wayfarer’s retrieval-augmented generation (RAG) workflow. It finds relevant claim and policy passages in PDFs, checks the quotes returned by Azure OpenAI and uses Python to calculate allowances. His teammates built the agent and the rules-only baseline.',
    quote: 'I built the retrieval-augmented generation (RAG) workflow. My teammates built a tool-using agent and a rules-only baseline so we could compare three approaches to the same task.'
  },
  {
    id: 'results',
    title: 'Wayfarer test results',
    href: 'projects/wayfarer.html',
    keywords: 'wayfarer results performance evaluation test accuracy comparison rules baseline fictional development set unseen limitations benchmark correct amounts',
    questions: ['How did Wayfarer perform?', 'How did RAG compare with rules?', 'Did the team test on unseen claims?', 'What were the results for the travel claims?'],
    answer: 'Across three versions, Jasper’s RAG workflow matched 26, 28 and then all 30 expected amounts before human correction. The rules-only baseline also matched all 30. The team reused those fictional claims during development, so performance on unseen claims is unknown.',
    quote: 'Across three versions, the workflow matched 26, 28 and finally all 30 expected amounts before human correction. The rules-only baseline also got all 30 right.'
  },
  {
    id: 'tokens',
    title: 'Wayfarer token use',
    href: 'projects/wayfarer.html',
    keywords: 'wayfarer tokens optimisation optimization efficiency citations missing values savings reduction references',
    questions: ['How did the team reduce token use?', 'What happened to citation accuracy?', 'How many tokens did Wayfarer use?'],
    answer: 'In a separate six-case experiment, the team shortened citation references and changed how the workflow handled missing values. Token use fell from 7,695 to 4,019, and the revised run cited all 32 expected facts correctly.',
    quote: 'In a separate six-case experiment, shorter citation references and changes to how we handled missing values reduced token use from 7,695 to 4,019.'
  },
  {
    id: 'faq',
    title: 'FAQ chatbot',
    href: 'projects/semantic-faq-chatbot.html',
    keywords: 'faq chatbot chat widget semantic search paraphrases embeddings vector similarity sentence transformers faiss flask python different wording matching',
    questions: ['Has Jasper built a chatbot?', 'How does his FAQ bot handle paraphrases?', 'Where has he used vector search?', 'How does he use FAISS?'],
    answer: 'Jasper built an FAQ chatbot that matches questions by meaning. A Flask API uses Sentence Transformers to encode the question and FAISS to find a similar question. The widget displays its saved answer.',
    quote: 'I used a sentence transformer to turn each FAQ question into a vector, a numerical representation of its meaning. FAISS indexes those vectors so the application can search them efficiently.'
  },
  {
    id: 'tutor',
    title: 'LLM Study Agent',
    href: 'projects/llm-study-agent.html',
    keywords: 'llm large language models study agent ai tutor nlp course citations readings teaching quiz recall practice azure openai agents sdk fastapi react mermaid kokoro speech',
    questions: ['How does his AI tutor work?', 'Has he built an LLM agent?', 'How can students check the sources?', 'What tools power the LLM Study Agent?'],
    answer: 'Jasper built the LLM Study Agent with React, FastAPI, Azure OpenAI and the OpenAI Agents SDK. It searches course readings and opens the cited excerpt beside each explanation. It also quizzes students and asks follow-up questions about gaps in their reasoning.',
    quote: 'I built a tutor that searches the assigned readings and opens the cited excerpt alongside the explanation.'
  },
  {
    id: 'robots',
    title: 'Humanoid robot motion',
    href: 'projects/humanoid-robot-imu.html',
    keywords: 'robotics humanoid robot motion sensors imu gyroscope inertial measurement unit mechatronics graphical interface gui data collection ntu final year project fyp',
    questions: ['What was his robotics project?', 'What did he build for his final-year project?', 'How did he collect motion data?', 'What grade did he get for his FYP?'],
    answer: 'For his NTU final-year project, Jasper built a graphical interface to collect motion readings from a humanoid robot’s inertial measurement unit (IMU). He earned an A for the project.',
    quote: 'I built a graphical interface for collecting motion data from a humanoid robot’s inertial measurement unit.'
  },
  {
    id: 'quikbot',
    title: 'QuikBot Technologies',
    href: '#experience',
    keywords: 'quikbot quickbot atx engineer internship robotics mobile robots deployed ros iot calibration troubleshooting faults part time',
    questions: ['What did he do at QuikBot?', 'Has he deployed robots in public spaces?', 'Where did he use ROS?', 'What hands-on robotics experience does he have?'],
    answer: 'During his 2024 QuikBot internship, Jasper deployed 10+ mobile robots and IoT systems daily in public spaces and used ROS and IoT tools to calibrate and troubleshoot 5+ robotic systems. He returned in 2025 as a part-time ATX Engineer.',
    quote: 'Deployed 10+ mobile robots and IoT systems daily in public spaces. Used ROS and IoT tools to calibrate and troubleshoot 5+ robotic systems.'
  },
  {
    id: 'vision',
    title: 'Vision and automation',
    href: 'projects/vision-and-automation.html',
    keywords: 'computer vision real time image processing live video frames opencv pytorch tensorflow automation freelance impact reach users telegram discord bots',
    questions: ['Has he worked on computer vision?', 'How many people used his software?', 'How has he automated tasks?', 'Has he worked with live images?'],
    answer: 'Jasper used OpenCV for real-time image processing and worked with PyTorch and TensorFlow. He also built Telegram and Discord bots for recurring tasks. His freelance vision and automation software served 300+ users in total.',
    quote: 'Across my freelance computer vision and automation projects, the software served 300+ users in total.'
  },
  {
    id: 'education',
    title: 'Education at NTU',
    href: '#education',
    keywords: 'education academic qualifications university ntu nanyang technological degree bachelor mechanical engineering honours distinction intelligent manufacturing graduation cgpa gpa',
    questions: ['What did Jasper study?', 'Where did he graduate?', 'What is his educational background?', 'What was his NTU GPA?'],
    answer: 'Jasper graduated from Nanyang Technological University in June 2026 with a Bachelor of Engineering in Mechanical Engineering, Honours (Distinction). He specialised in Intelligent Manufacturing and earned a CGPA of 4.01 out of 5.00.',
    quote: 'Bachelor of Engineering (Mechanical Engineering), Honours (Distinction)'
  },
  {
    id: 'maths',
    title: 'O-Level maths scores',
    href: 'projects/maths-score-prediction.html',
    keywords: 'machine learning math maths o level exam student scores prediction regression evaluation random forest scikit-learn held out test cross validation metrics mae r2 recall precision',
    questions: ['How does he evaluate models?', 'How accurate was the maths score predictor?', 'Can he show results on unseen data?', 'How well did the model identify students needing support?'],
    answer: 'Jasper selected a random forest on validation data and evaluated it on 2,291 held-out exam records. Its mean absolute error was 3.58 marks out of 100, with an R² of 0.861. It flagged 77.8% of students who scored below 50.',
    quote: 'The mean absolute error was 3.58 marks out of 100, with an R² of 0.861.'
  },
  {
    id: 'housing',
    title: 'HDB resale prices',
    href: 'projects/hdb-resale-prices.html',
    keywords: 'hdb resale flats prices property housing singapore ridge lasso linear regression gridsearchcv lease feature engineering preprocessing regularisation',
    questions: ['How did he model HDB prices?', 'Where has he used Ridge and Lasso?', 'How did he prepare housing data?'],
    answer: 'Jasper standardised flat types, converted lease durations to months and represented storey ranges by their midpoints. He compared linear regression with Ridge and Lasso, tuning the penalty with five-fold grid search and reserving a test split for final evaluation.',
    quote: 'I used linear regression as a reference and compared it with Ridge and Lasso.'
  },
  {
    id: 'bot',
    title: 'Telegram topic moderator',
    href: 'projects/telegram-topic-moderator.html',
    keywords: 'telegram bot topic moderator moderation group messages resources deployment webhook flask docker google cloud tasks run python',
    questions: ['How does his Telegram bot work?', 'What has he deployed with Docker?', 'Where has he used Cloud Run?', 'How did he automate group moderation?'],
    answer: 'Jasper built a Flask webhook that keeps links and supported media in a Telegram resource topic and redirects plain-text discussion to general chat. Cloud Tasks removes the reminder after about eight seconds. He packaged the service with Docker for Cloud Run.',
    quote: 'I packaged the service with Docker for Cloud Run.'
  },
  {
    id: 'contact',
    title: 'Contact Jasper',
    href: '#contact',
    keywords: 'contact reach email linkedin github phone get in touch connect hire hiring interview opportunities interests collaboration',
    questions: ['How can I contact Jasper?', 'Where can I find his LinkedIn or GitHub?', 'What kinds of projects interest him?', 'How do I reach him about a role?'],
    answer: 'Jasper welcomes enquiries about AI engineering, computer vision, robotics and automation projects. His contact section has links for email, LinkedIn and GitHub.',
    quote: 'I’m interested in AI engineering, computer vision, robotics and automation projects.'
  },
  {
    id: 'hobbies',
    title: 'Off the clock',
    href: '#cca',
    keywords: 'hobbies sports activities recreation music dj mandopop techno hardstyle windsurfing volleyball badminton leisure free time',
    questions: ['What does he do outside work?', 'What are his hobbies?', 'Which sports does he enjoy?', 'What music does he play as a DJ?'],
    answer: 'Jasper lists windsurfing, volleyball and badminton among his activities. He also DJs Mandopop, techno and hardstyle.',
    quote: 'Mandopop · Techno · Hardstyle'
  },
  {
    id: 'languages',
    title: 'Spoken languages',
    href: '#about',
    keywords: 'spoken languages english chinese fluency proficiency communication bilingual',
    questions: ['Which languages does he speak?', 'How fluent is he in Chinese?', 'What is his English proficiency?'],
    answer: 'Jasper describes his English as professional and his Chinese as intermediate to advanced.',
    quote: 'I speak English at a professional level and Chinese at an intermediate to advanced level.'
  },
  {
    id: 'portfolio',
    title: '3D portfolio preview',
    href: 'projects/3d-portfolio.html',
    keywords: 'jn-01 jn01 robot rotate website portfolio 3d interactive animation webgl three.js react three fiber gsap star field accessibility reduced motion weather',
    questions: ['How does the 3D portfolio work?', 'What can I do on this website?', 'How did he support reduced motion?'],
    answer: 'JN-01 is the 3D robot you can rotate on Jasper’s homepage, where the Singapore clock opens a weather viewer. In a separate React prototype, he used Three.js for a star field and a simpler CSS background for small screens or reduced motion.',
    quote: 'The star field belongs to my earlier React prototype. On the current homepage you can rotate a 3D robot and open the weather viewer from the Singapore clock.'
  },
  {
    id: 'assistant',
    title: 'How JN-01 works',
    href: 'projects/3d-portfolio.html',
    keywords: 'jn01 chatbot robot assistant local generation browser ai hybrid search minilm privacy model',
    questions: ['How does JN-01 answer questions?', 'Who is JN-01?', 'What can you do?', 'How does this chatbot work?'],
    answer: 'I’m JN-01, Jasper’s portfolio guide. I search his public work in your browser and show the supporting passages. In AI options you can add meaning-based search with MiniLM and, on compatible devices, generate answers with a local language model.',
    quote: 'JN-01 searches public portfolio passages in your browser. Keyword search works immediately. Under AI options, you can add MiniLM to match questions by meaning.'
  },
  {
    id: 'survival',
    title: 'Survival classification',
    href: 'projects/survival-classification.html',
    keywords: 'survival classification coronary disease patient records leakage duplicates data split grouped cross validation conflicting labels average precision',
    questions: ['How did he prevent data leakage?', 'What was the survival classification project?', 'How did he handle repeated patient records?'],
    answer: 'Jasper kept records with repeated patient identifiers or identical predictors together so they could not leak across evaluation splits. He compared classifiers with five grouped folds. The dataset had no defined follow-up period, so the results cannot support clinical use.',
    quote: 'I grouped rows linked by a repeated identifier or an exact copy of the cleaned predictors.'
  },
  {
    id: 'deals',
    title: 'SG Everyday Deals',
    href: 'projects/sg-everyday-deals.html',
    keywords: 'sg everyday deals promotions discounts offers searchable directory telegram singapore filter expiry javascript json',
    questions: ['What is SG Everyday Deals?', 'How do visitors find nearby offers?', 'What powered his deals directory?'],
    answer: 'Jasper built a Telegram channel and a searchable directory of Singapore offers. JavaScript filters the listings by area or category, checks expiry dates and links to the original terms.',
    quote: 'JavaScript uses those records to search and filter the directory, check expiry dates and show a link to the original offer.'
  },
  {
    id: 'starfall',
    title: 'Starfall RNG',
    href: 'projects/starfall-rng.html',
    keywords: 'roblox game development starfall rng animerng luau rojo multiplayer combat companions worlds',
    questions: ['Has he built a game?', 'What is Starfall RNG?', 'How did he use Luau in Roblox?'],
    answer: 'Jasper used Luau to build Starfall RNG, a playable Roblox prototype with two worlds and ten summonable companions. The server tracks enemy movement, attacks, health and respawns so players in a fight share the same outcome.',
    quote: 'Two worlds, ten companions and a combat system built in Luau.'
  },
  {
    id: 'freelance',
    title: 'Freelance software development',
    href: '#experience',
    keywords: 'freelancing freelance clients software developer work mysql databases gpt integration processing workflows',
    questions: ['What did Jasper do for freelance clients?', 'Has he integrated GPT into client workflows?', 'When did he freelance?'],
    answer: 'From January 2024 to November 2026, Jasper built computer vision tools, managed MySQL databases and integrated GPT into data processing workflows for freelance clients.',
    quote: 'Built computer vision tools, managed MySQL databases and integrated GPT into data processing workflows for clients.'
  },
  {
    id: 'gericke',
    title: 'Gericke',
    href: '#experience',
    keywords: 'gericke project engineer machinery throughput mixing installation commissioning mechanical supplier quotes',
    questions: ['What did he do at Gericke?', 'What machinery experience does he have?', 'Has he worked as a project engineer?'],
    answer: 'As a Project Engineer at Gericke in July and August 2026, Jasper sized machinery for throughput and mixing requirements, compared supplier quotes and coordinated installation and commissioning.',
    quote: 'Sized process machinery to meet throughput and mixing requirements, compared supplier quotes and coordinated installation and commissioning.'
  },
  {
    id: 'rotork',
    title: 'Rotork Controls Singapore',
    href: '#experience',
    keywords: 'rotork controls workshop engineer intern industrial actuators testing calibration excel inventory ax',
    questions: ['What did he do at Rotork?', 'Has he worked with actuators?'],
    answer: 'During his Rotork Controls internship, Jasper installed and tested 50+ actuators. He also calibrated and tested 10+ units weekly, prepared schedules in Excel and tracked inventory in AX.',
    quote: 'Installed and tested 50+ actuators. Calibrated and tested 10+ units weekly, prepared Excel schedules and tracked inventory in AX.'
  },
  {
    id: 'service',
    title: 'Singapore Armed Forces',
    href: '#experience',
    keywords: 'national service ns saf armed forces military transport operator lance corporal ambulance driver national day parade',
    questions: ['What was his National Service role?', 'What did he do in the Singapore Armed Forces?'],
    answer: 'Jasper served as a Transport Operator and Lance Corporal in the Singapore Armed Forces from July 2021 to July 2023. He drove heavy vehicles and served as an ambulance driver for the National Day Parade and Mandai Hill Camp.',
    quote: 'Drove heavy vehicles and served as an ambulance driver for the National Day Parade and Mandai Hill Camp during National Service.'
  },
  {
    id: 'polytechnic',
    title: 'Ngee Ann Polytechnic',
    href: '#education',
    keywords: 'ngee ann polytechnic diploma aerospace technology business management minor advanced engineering mathematics gpa',
    questions: ['What did he study at Ngee Ann?', 'Which diploma does he hold?', 'What was his polytechnic GPA?'],
    answer: 'Jasper earned a Diploma in Aerospace Technology with a minor in Business Management at Ngee Ann Polytechnic, with a GPA of 3.63 out of 4.00. He also holds a Diploma Plus Certificate in Advanced Engineering Mathematics.',
    quote: 'Diploma in Aerospace Technology · Minor in Business Management'
  },
  {
    id: 'leadership',
    title: 'Leadership and volunteering',
    href: '#cca',
    keywords: 'leadership teamwork volunteering community clubs cca student camps organising leo club share a gift',
    questions: ['What leadership experience does he have?', 'Has he volunteered?', 'What did he organise at polytechnic?'],
    answer: 'At Ngee Ann Polytechnic, Jasper led student groups at two camps, organised a badminton camp and coordinated games for Leo InWave Camp. He volunteered with Leo Club and helped with the Boys’ Brigade Share-A-Gift collection and delivery.',
    quote: 'At Ngee Ann Polytechnic, I led student groups at two camps, organised a badminton camp and coordinated games for Leo InWave Camp.'
  },
  {
    id: 'channels',
    title: 'Telegram channels',
    href: '#side-hustle',
    keywords: 'side hustles ventures telegram channels j3 studio squishy store toys collectibles shop',
    questions: ['What are his side hustles?', 'Which Telegram channels does he run?', 'What is J3 Studio Squishy Store?'],
    answer: 'Jasper shares local promotions through SG Everyday Deals and built a directory for browsing them. His other Telegram channel, J3 Studio Squishy Store, features squishy toys and collectibles.',
    quote: 'I share local promotions on Telegram and built a directory that lets people search by area and category.'
  },
  {
    id: 'web',
    title: 'Web application skills',
    href: '#about',
    keywords: 'web application development frontend backend front end back end full stack react typescript flask fastapi frameworks',
    questions: ['What web frameworks does he use?', 'Does Jasper do frontend and backend development?', 'What is his web stack?'],
    answer: 'Jasper lists React and TypeScript for web interfaces and Flask and FastAPI for building web services.',
    quote: 'React · TypeScript · Flask · FastAPI'
  },
  {
    id: 'data',
    title: 'Data and analytics',
    href: '#about',
    keywords: 'data analytics analysis visualization visualisation reporting sql mysql databases tableau excel',
    questions: ['What data tools does Jasper use?', 'Does he know SQL?', 'What are his analytics skills?'],
    answer: 'Jasper lists SQL and MySQL for working with databases, along with Tableau and Excel for data analysis.',
    quote: 'SQL · MySQL · Tableau · Excel'
  }
];
