/* Everything you would change to update the site lives in this file. */

const GH = 'https://github.com/Sandy-exe/';

/* One entry per stop on the belt, in order. `ground` is the colour of the room.
   `say` is what the robot says there, `learn` is what it is taught. */
export const STOPS = [
  { key: 'start', ground: '#2448c9', say: "I'm only a drawing. For now." },
  { key: 'zerobugs', ground: '#ffc928', say: 'Ooh, storage.', learn: 'running a shop' },
  { key: 'dreadnought', ground: '#8fdcf0', say: 'I know how to dodge!', learn: 'finding a way around' },
  { key: 'armsoftech', ground: '#ffb3c4', say: 'I have numbers!', learn: 'reading data' },
  { key: 'nus', ground: '#b9e88a', say: 'Wait. I can see you.', learn: 'recognising things' },
  { key: 'zoho', ground: '#1d2152', say: 'All systems connected.', learn: 'keeping systems in sync' },
  { key: 'kakikata', ground: '#8fe0cb', say: "Please don't correct my handwriting." },
  { key: 'gym', ground: '#c9b8ff', say: 'One more rep.' },
  { key: 'guard', ground: '#b9e88a', say: 'That timer is lying.' },
  { key: 'shelf', ground: '#ffc928', say: 'We never throw anything away.' },
  { key: 'bench', ground: '#ffa9bd', say: "That's my big sibling." },
  { key: 'break', ground: '#ff8d63', say: 'Five more minutes.' },
  { key: 'notes', ground: '#c9e4ff', say: 'Hot off the press.' },
  { key: 'end', ground: '#2448c9', say: 'All done. Hi!' }];

/* Projects, certificates and articles. Pressing one makes the arm bring it over. */
export const ITEMS = [
  { id: 'kakikata', stop: 6, kind: 'star', name: 'Kakikata', line: 'Learning Japanese, one brush stroke and one small quest at a time.',
    parts: [['Why', 'Flashcards alone get boring. A game with places to unlock gives a reason to come back tomorrow.'],
      ['What it does', 'You practise writing, words and reading, play four short daily games, and open up a map as you learn.'],
      ['How it works', 'The server decides every reward, and an item pays only once a day, so progress means you remembered something.']] },
  { id: 'gym-pose', stop: 7, kind: 'star', name: 'Gym Pose Estimation', line: 'It watches a bicep curl and speaks up when the form slips.', link: ['See the code', GH + 'GYM_Pose_Estimation'],
    parts: [['Why', 'Bad form causes injuries, and most people train without anyone watching.'],
      ['What it does', 'It follows your posture through a camera and gives spoken feedback while you lift. It covers bicep curls today.'],
      ['How it works', "MediaPipe finds the body's joints. The app measures the angle at the elbow and compares it with a safe range."]] },
  { id: 'guards-eye', stop: 8, kind: 'star', name: "Guard's Eye", line: 'A second pair of eyes for online shopping.', link: ['See the code', GH + 'DPBH_Hackathon_Main'],
    parts: [['Why', "Fake reviews and countdown timers push people into buying. It reached the final of the Dark Patterns Buster Hackathon, run by India's Department of Consumer Affairs."],
      ['What it does', 'It checks reviews, flags false urgency and hidden catches, and shows how a price has really moved.'],
      ['How it works', 'It collects product pages, then uses machine learning and image recognition to look for known tricks.']] },

  { id: 'speakrite', stop: 9, kind: 'crate', icon: 'mic', name: 'SpeakRite', line: 'Say a sentence in English. It writes it down, fixes the grammar and says it back to you. Built on the Whisper speech model.', link: ['See the code', GH + 'NUS_Project_SpeakRite'] },
  { id: 'talk2see', stop: 9, kind: 'crate', icon: 'eye', name: 'Talk2See', line: 'A real-time helper that describes the surroundings to people with visual impairments.', link: ['See the code', GH + 'Talk2See'] },
  { id: 'e-navit', stop: 9, kind: 'crate', icon: 'ticket', name: 'E-NaVIT', line: 'An event app for VIT Chennai, with separate views for students, organisers and faculty.', link: ['See the code', GH + 'E-NaVIT-Event-Navigation-VIT'] },
  { id: 'zb-mart', stop: 9, kind: 'crate', icon: 'bag', name: 'ZB Mart', line: "The Zero Bugs Club's online shop, with product management and user accounts in Django.", link: ['See the code', GH + 'ZB-Mart'] },
  { id: 'dashboard', stop: 9, kind: 'crate', icon: 'chart', name: 'Analytics Dashboard', line: 'A Django dashboard that gave Armsoftech clients a clear view of their own data.', link: ['See the code', GH + 'Dashboard_Website_Internship'] },
  { id: 'sheet-sync', stop: 9, kind: 'crate', icon: 'sync', name: 'Google Sheet Sync', line: 'Keeps a MySQL database and a Google Sheet matching each other, in real time.', link: ['See the code', GH + 'Google-Sheet-Mysql-Sync'] },
  { id: 'moneytor', stop: 9, kind: 'crate', icon: 'coin', name: 'MoneyTor', line: 'An Android app for tracking spending and income. It works offline first.', link: ['See the code', GH + 'MoneyTor-Expense-Tracker'] },
  { id: 'battery-log', stop: 9, kind: 'crate', icon: 'battery', name: 'The Battery Log', line: 'My first freelance project: battery stock-keeping on Android and Windows.', link: ['See it on Fiverr', 'https://www.fiverr.com/users/sandy_devt/portfolio/NjdkYWM3OWE5N2NmNzkwMDAxYzFiMDRl'] },
  { id: 'bucket-list', stop: 9, kind: 'crate', icon: 'check', name: 'Bucket List', line: 'A to-do app made with Flutter and Firebase.', link: ['See the code', GH + 'Bucket-List'] },
  { id: 'unit-converter', stop: 9, kind: 'crate', icon: 'ruler', name: 'Unit Converter', line: 'An Android app that converts between units. Small, and it does its one job.', link: ['See the code', GH + 'Unit-Converter'] },
  { id: 'cert-google', stop: 9, kind: 'cert', icon: 'chart', name: 'Google Data Analytics', line: 'A Coursera specialisation: ask, prepare, process, analyse, share and act.', link: ['See the certificate', 'https://www.coursera.org/account/accomplishments/specialization/certificate/C648NLEEJGAJ'] },
  { id: 'cert-tensorflow', stop: 9, kind: 'cert', icon: 'net', name: 'TensorFlow Developer', line: 'Covers image models, language models and time series.', link: ['See the certificate', 'https://www.linkedin.com/posts/activity-7166107298526937088-ewtr'] },
  { id: 'cert-aws', stop: 9, kind: 'cert', icon: 'cloud', name: 'AWS Model Deployment', line: 'Putting machine learning models to work with SageMaker, S3, Glue, Lambda and Step Functions.', link: ['See the certificate', 'https://drive.google.com/file/d/14gJ7V9LHmnDaHgiSSPE5jJeGjJkSXvap/view?usp=sharing'] },

  { id: 'stubborn', stop: 12, kind: 'sheet', icon: 'fist', name: 'Strong? Smart? Fast? Nah, just too stubborn to quit', line: 'How one line of dialogue in a story can truly inspire you.', link: ['Read it on Medium', 'https://medium.com/@callmesandy/strong-smart-fast-nah-just-too-stubborn-to-quit-d5a628b78edc'] },
  { id: 'aot-ending', stop: 12, kind: 'sheet', icon: 'wing', name: 'Why the Attack on Titan ending works', line: 'For anyone still scratching their head about it. And why you should love it.', link: ['Read it on Medium', 'https://medium.com/@callmesandy/why-the-attack-on-titan-ending-works-and-why-you-should-love-it-f832771d989f'] },
  { id: 'open-source', stop: 12, kind: 'sheet', icon: 'heart', name: 'Love, technology and open source', line: 'How much I love open source, and how it changed technology.', link: ['Read it on Medium', 'https://medium.com/@callmesandy/love-technology-and-open-source-2b4110acf41b'] },
  { id: 'pen-paper', stop: 12, kind: 'sheet', icon: 'pen', name: 'Why pen and paper are the two greatest inventions', line: 'A case for the oldest tools on the desk.', link: ['Read it on Medium', 'https://medium.com/@callmesandy/why-pen-and-paper-are-the-two-greatest-inventions-in-the-world-b198afdd2631'] },
  { id: 'chainsaw-man', stop: 12, kind: 'sheet', icon: 'saw', name: 'Chainsaw Man, a club review', line: 'Chaotic and gory on the surface. Underneath, it is about wanting to be close to someone.', link: ['Read it on Instagram', 'https://www.instagram.com/p/DD4wPaOTsxM/'] },
  { id: 'frieren', stop: 12, kind: 'sheet', icon: 'flower', name: 'Frieren, a club review', line: 'A cosy, detailed world, and a story about remembering people.', link: ['Read it on Instagram', 'https://www.instagram.com/p/C8HlPnZPo01/'] },
  { id: 'kaiju', stop: 12, kind: 'sheet', icon: 'claw', name: 'Kaiju No. 8, a club reel', line: 'Who has the best monster transformation? A short video.', link: ['Watch it on Instagram', 'https://www.instagram.com/reel/C_AiaXaPv9X/'] }];

export const TOOLS = [
  ['Apps', 'Android, Flutter, Kotlin, Jetpack Compose, Java'],
  ['Machine learning', 'Python, TensorFlow, PyTorch'],
  ['Web and data', 'Django, HTML, CSS, JavaScript, Firebase, MongoDB, MySQL, Power BI, Excel'],
  ['Running it', 'AWS, Docker, Git, Linux'],
  ['Close to the metal', 'C, C++, Arduino']];

export const STAGES = [
  ['Idea', 'Idea: a pencil sketch on a sticky note.'],
  ['Design', 'Design: a clean line drawing with a plan.'],
  ['Build', 'Build: half solid, half still on paper.'],
  ['Test', 'Test: all there, not painted yet.'],
  ['Shipped', 'Shipped: solid, painted and running.']];

/* Break room: each choice changes how the robot behaves. */
export const MOODS = [
  { id: 'anime', name: 'Anime', say: 'This is my final form!', text: 'Attack on Titan, Frieren, Chainsaw Man, Kaiju No. 8. I write reviews of them too.' },
  { id: 'marvel', name: 'Marvel', say: 'I built this in a cave. Sort of.', text: 'The suit-up scenes are the reason a robot gets dressed on this page.' },
  { id: 'tamil', name: 'Tamil classics', say: 'Style is a feature.', text: 'Nobody puts on a pair of sunglasses like a Tamil cinema hero.' },
  { id: 'english', name: 'English classics', say: 'Here is looking at you.', text: 'Black and white, big shadows, better dialogue.' },
  { id: 'rewind', name: 'Time travel', say: 'Again. From the top.', text: 'Arcane got to me. Scroll back up anywhere on this page and see.' }];
