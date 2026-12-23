/* projects-data.js — the single source of truth for the Work section.
   Plain script (no module): defines window.PROJECTS.
   Order = default display order (list rows, drawer prev/next). Visitors can drag cards and rows
   into their own order, which is kept in their browser; this file is what everyone starts with.
   featured: true  -> large card in the Selected work grid (4 show as a 2 x 2 grid, 3 as one row).
   heroPill: true  -> pill in the hero stack; pill order follows this array.
   Categories used: Audio · Tools · Client work · Product · Experiments
   build: 'hand-built' (optional). image may be null. */
window.PROJECTS = [
  {
    // Slug kept from when this was called City Square, so old #work/city-square links still open.
    slug: 'city-square',
    title: 'Medieval Metaverse',
    kicker: 'A medieval meta world we’re building in Three.js: an old-town square where every building is a door into another project.',
    category: 'Experiments',
    year: '2026',
    featured: true,
    heroPill: true,
    role: 'Design, 3D, development',
    tags: ['Three.js', 'Procedural', 'Shaders'],
    tech: ['Three.js', 'Canvas textures', 'glTF', 'Custom post-processing', 'Vite', 'Vercel'],
    image: 'photos/web/city-square-1600.webp',
    imageSmall: 'photos/web/city-square-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'Two medieval buildings on a rainy night: the timber-framed Made North shop with a woodcarver sitting outside, and a stone tower with stained-glass windows and a neon Dancing Thunes sign.',
    links: { live: '/metaverse/', repo: 'https://github.com/jakecush1/city-square' },
    gallery: [
      {
        image: 'photos/web/city-square-night-1600.webp',
        imageSmall: 'photos/web/city-square-night-800.webp',
        alt: 'The whole square at night in the rain: The Garrison Tavern, Made North, the Dancing Thunes club and a neon-signed apartment block, with a card for each door along the bottom.',
        caption: 'The whole square: four buildings, four doors.'
      },
      {
        image: 'photos/web/city-square-day-1600.webp',
        imageSmall: 'photos/web/city-square-day-800.webp',
        alt: 'The same square in daylight, under a blue sky with clouds.',
        caption: 'The weather switch turns night rain into day sun.'
      }
    ],
    body: [
      'We’re building a medieval meta world in Three.js. It starts in an old-town square where every building is a door: the tavern opens Interactive Tavern, the nightclub opens 3D Dancing Thunes, the apartment opens Bedroom Studio and the makers’ shop opens the Made North store. Each one loads inside the page with a way back to the street.',
      'A switch turns the square from night rain to day sun. The two old-town buildings are assembled from Quaternius’s free Medieval Village kit and the rest is painted to canvas at startup. A custom post pass inks the edges and adds paper grain for the illustrated look.'
    ]
  },

  {
    slug: 'reprise',
    title: 'RepRise',
    kicker: 'A workout app for iPhone that now runs in the browser too: build a plan by hand, from a template or with an AI coach, then log every set and keep the streak alive.',
    category: 'Product',
    year: '2026',
    featured: true,
    heroPill: true,
    role: 'Design, mobile and API development',
    tags: ['React Native', 'Full-stack', 'AI'],
    tech: ['React Native', 'Expo', 'TypeScript', 'Node.js', 'Express', 'Prisma', 'PostgreSQL', 'LLM APIs', 'Render', 'Neon'],
    image: 'photos/web/reprise-1600.webp',
    imageSmall: 'photos/web/reprise-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'Three RepRise phone screens with sample training data: the Today screen with the next workout and weekly ring, a bench press page with a muscle diagram and an estimated one-rep-max chart, and a logged leg day.',
    links: {
      live: 'https://ai-workout-web.onrender.com/',
      repo: 'https://github.com/jakecush1/workout-react-native',
      actions: [
        { label: 'Open the web app', href: 'https://ai-workout-web.onrender.com/', primary: true },
        { label: 'Source on GitHub', href: 'https://github.com/jakecush1/workout-react-native' }
      ]
    },
    body: [
      'A workout planner and tracker for iPhone, with the same app live in the browser. Answer a few questions and the AI coach designs a plan, copy one of 14 ready-made plans, or build your own from 101 exercises. Logging takes weight and reps, timed holds or cardio time and distance, pre-fills last session’s numbers and runs a rest timer. A calendar books workouts on dates and shows which days were done or missed, with charts, personal records and streaks on top.',
      'The AI coach builds plans and answers training questions in a chat that knows your profile, your plan and your recent workouts. It is free to use: the server tries Claude, Groq, Gemini and OpenRouter in turn, so when one is busy or out of quota the next one answers, and anyone can link their own key instead. Every AI plan is checked against the exercise library, so the coach can’t invent exercises, and a rule-based generator takes over if no model is available. Built with Expo and TypeScript on a Node, Express, Prisma and PostgreSQL API, hosted on Render with a Neon database. The App Store release is still to come.'
    ]
  },

  {
    slug: 'python-bug-drills',
    title: 'Python Bug Drills',
    kicker: 'Practice for debugging interviews: 107 Python files with 295 planted bugs. Find the line, say what happens at runtime, then prove your fix against hidden tests, all in the browser.',
    category: 'Tools',
    year: '2026',
    featured: true,
    heroPill: true,
    role: 'Design and development',
    tags: ['Python', 'Pyodide', 'Interview prep'],
    tech: ['JavaScript', 'Python', 'Pyodide', 'CodeMirror', 'WebAssembly', 'Vercel'],
    image: 'photos/web/python-bug-drills-1600.webp',
    imageSmall: 'photos/web/python-bug-drills-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'Python bug drills: a 20-line Python function in a code editor on the left with an output and helpers panel below it, and on the right an answer form asking for the line, what happens at runtime and the fix.',
    links: { live: '/python-bug-drills/', repo: 'https://github.com/jakecush1/python-debugging-practice-app' },
    body: [
      'Practice for the debugging round of a Python interview. Each drill is a Python file with planted bugs: you name the line, say what happens when it runs and give the fix, then edit the code and prove it against a hidden test. There are 107 drills and 295 bugs across 16 topics, from pagination and retries to dates and money, in three sizes up to 400-line files with eight bugs, plus mock-interview files that mix bug kinds the way a real round does.',
      'Python runs in the page through Pyodide, so Run, a console line and the hidden tests all work with no account, no server and no AI. The score bar tracks which kinds of bug you miss most, and the Mixed setting leans towards those. A verify script checks every drill before it ships: the tests must fail on the code as written, pass once every bug is fixed, and catch each bug on its own.'
    ]
  },

  {
    slug: 'parola',
    title: 'Parola',
    kicker: 'A free Mac app that writes down what you say, or a whole call, as it’s spoken, then summarises it with AI. Everything runs on your own Mac. There’s a web version too.',
    category: 'Tools',
    year: '2026',
    featured: true,
    heroPill: true,
    role: 'Design and development',
    tags: ['macOS app', 'Speech-to-text', 'On-device AI'],
    tech: ['Electron', 'Whisper', 'Transformers.js', 'WebGPU', 'Ollama', 'Llama 3.2', 'Core Audio taps', 'Silero VAD', 'AudioWorklet', 'GitHub Actions', 'Vercel'],
    image: 'photos/web/parola-mac-1600.webp',
    imageSmall: 'photos/web/parola-mac-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'The Parola Mac app window: a meeting transcript on the left and an AI summary on the right, with an overview and key points written by Llama 3.2 on the Mac.',
    links: {
      live: '/parola/',
      repo: 'https://github.com/jakecush1/parola-mac-app',
      actions: [
        { label: 'Download for Mac', href: 'https://github.com/jakecush1/parola-mac-app#download', primary: true },
        { label: 'Live web version', href: '/parola/' },
        { label: 'Source on GitHub', href: 'https://github.com/jakecush1/parola-mac-app' }
      ]
    },
    gallery: [
      {
        image: 'photos/web/parola-mac-transcript-1600.webp',
        imageSmall: 'photos/web/parola-mac-transcript-800.webp',
        alt: 'The Parola Mac app with two paragraphs of transcribed speech above the microphone button, language and accuracy menus, and Copy, Save and Summary buttons.',
        caption: 'The Mac app mid-transcript. Whisper Small runs on the Mac’s graphics chip.'
      },
      {
        image: 'photos/web/parola-1600.webp',
        imageSmall: 'photos/web/parola-800.webp',
        alt: 'Parola’s web version: the headline “Speech to text, as you speak” above a round microphone button, with language and accuracy menus.',
        caption: 'The web version, which runs the same speech models in the browser.'
      }
    ],
    body: [
      'Parola is a Mac app that turns speech into text as you talk, with punctuation and paragraphs, in English, Spanish, French and Italian. It can listen to your microphone, to the sound your Mac is playing, or to both at once for a call, so what you say and what the others say in Zoom, Teams or Meet both land in one transcript, without anything joining the call. Press Summary and a language model writes an overview, key points and action items beside it.',
      'None of it leaves the Mac. Whisper runs on the graphics chip through Transformers.js, and the summary comes from Ollama, which ships inside the app, so once the models have downloaded it all works offline. Call audio comes from a macOS Core Audio tap, so there is no virtual sound device or helper to install. It is free and open source: install it with one Terminal line or a disk image for Apple Silicon or Intel, and GitHub Actions builds and publishes each new version.',
      'It started as a web app, which is still live with the same speech recognition in the browser and no sign-up. The Mac app carries that same page and adds what a browser can’t do: transcribing calls, AI summaries and working offline.'
    ]
  },

  {
    slug: 'vantage-saunas',
    title: 'Vantage Saunas',
    kicker: 'A full launch package for a rooftop sauna company: brand site, interactive 3D design plans, pitch deck, business plan and financial model.',
    category: 'Product',
    year: '2026',
    featured: false,
    heroPill: true,
    role: 'Brand, web, 3D and business planning',
    tags: ['Startup', 'Three.js', 'Web'],
    tech: ['HTML', 'CSS', 'JavaScript', 'Three.js', 'Python', 'Markdown', 'Excel', 'Vercel'],
    image: 'photos/web/vantage-saunas-1600.webp',
    imageSmall: 'photos/web/vantage-saunas-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'Vantage marketing site in navy and burnt orange: the headline “The amenity above everything” beside an illustration of a lit sauna suite on a city rooftop at night.',
    links: { live: 'https://vantagesaunas.vercel.app/04-design-plans/', repo: 'https://github.com/jakecush1/vantagesaunas' },
    body: [
      'A launch package for a rooftop sauna company: marketing site, 17-slide pitch deck, business plan, financial model and market research.',
      'The highlight is the interactive design plans: a Three.js model of each suite on a rooftop, viewable as exterior, interior, plan, section or exploded. A Python build keeps the site, deck and drawings quoting the same numbers.'
    ]
  },

  {
    slug: 'mathine',
    title: 'Mathiné',
    kicker: 'A UVic student workspace that pulls Brightspace deadlines into one dashboard, to-do list and calendar.',
    category: 'Product',
    year: '2025',
    featured: false,
    heroPill: true,
    role: 'Full-stack development',
    tags: ['Vue.js', 'Nginx', 'Product'],
    tech: ['Vue.js', 'JavaScript', 'Nginx', 'Linux', 'Brightspace'],
    build: 'hand-built',
    image: 'photos/web/mathine-1600.webp',
    imageSmall: 'photos/web/mathine-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'Mathiné landing page on mathine.uvic.ca with UVic branding and a navigation bar for Kanban, Calendar, Brain Dump and Brightspace courses.',
    links: { live: 'https://mathine.uvic.ca' },
    body: [
      'A workspace for UVic students that brings Brightspace deadlines, to-dos, a calendar and notes into one place.',
      'An INSPIRE UVic project. I worked on it in Vue.js, fixing bugs and refining the UX from student feedback.'
    ]
  },

  {
    slug: 'dancing-thunes',
    title: '3D Dancing Thunes',
    kicker: 'A 3D dance party in the browser for the band The Thunes: put up to eight dancers on a stage, pick a song and a setting, and share the scene as a link.',
    category: 'Experiments',
    year: '2026',
    featured: false,
    heroPill: true,
    role: 'Design, 3D, development',
    tags: ['Three.js', 'Animation', 'Audio'],
    tech: ['Three.js', 'TypeScript', 'Web Audio API', 'Vite', 'Vitest', 'Vercel'],
    image: 'photos/web/dancing-thunes-1600.webp',
    imageSmall: 'photos/web/dancing-thunes-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'Four dancers, a yellow robot, two men and a purple alien, on a city street at sunset in front of parked cars and traffic lights, with a dock of dancer slots along the bottom.',
    links: { live: '/dancing-thunes/', repo: 'https://github.com/jakecush1/thunes' },
    gallery: [
      {
        image: 'photos/web/dancing-thunes-boat-1600.webp',
        imageSmall: 'photos/web/dancing-thunes-boat-800.webp',
        alt: 'The four dancers on the deck of a red sailboat at sea, with The Thunes logo painted on the sail.',
        caption: 'The ocean setting: the dancers on the deck of a sailboat with the band’s logo on the sail.'
      },
      {
        image: 'photos/web/dancing-thunes-forest-1600.webp',
        imageSmall: 'photos/web/dancing-thunes-forest-800.webp',
        alt: 'The four dancers in a forest clearing, with the scene panel open showing place and sky choices and camera sliders.',
        caption: 'The forest setting with the scene panel open: four places, four skies and an orbiting camera.'
      }
    ],
    body: [
      'A browser dance stage made for the band The Thunes. Put up to eight dancers on stage, give each one a character and a dance, and they lock to the beat of the song. Settings include a forest, a city street at sunset, a desert and a sailboat, and a share link carries the whole scene in its URL.',
      'Built with Three.js and TypeScript, with no UI framework. The crew is led by Jack and Luc, the music is the band’s own recordings, and any dance plays on any character. It is also the nightclub in Medieval Metaverse.'
    ]
  },

  {
    slug: 'bedroom-studio',
    title: 'Bedroom Studio',
    kicker: 'A rainy-night 3D bedroom studio where every machine on the desk is a working instrument, including the JC-808.',
    category: 'Audio',
    year: '2026',
    featured: false,
    heroPill: true,
    role: 'Design, 3D, audio engineering',
    tags: ['Three.js', 'Web Audio', 'DSP'],
    tech: ['Three.js', 'Web Audio API', 'AudioWorklet', 'Basic Pitch', 'Vite', 'Vercel'],
    image: 'photos/web/bedroom-studio-1600.webp',
    imageSmall: 'photos/web/bedroom-studio-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'Room 808: a dim 3D bedroom at night with a desk lamp, monitor, drum machine, keyboard and rain outside the window.',
    links: { live: '/bedroom-studio/', repo: 'https://github.com/jakecush1/bedroom-studio' },
    body: [
      'A lofi 3D bedroom where every machine on the desk is a working audio tool. Click one and the camera walks up and opens it.',
      'The centrepiece is the JC-808, a drum machine and synth built from scratch on the Web Audio API, with twelve modelled voices, a 16-step sequencer, share links and WAV export. Around it are a tuner, autotune, auto-mastering and chiptune tools, all running in the browser.'
    ]
  },

  {
    slug: 'sideproj',
    title: 'Interactive Tavern',
    kicker: 'A band page for Side Project built as an interactive 3D medieval tavern: click the glowing objects to play their songs.',
    category: 'Experiments',
    year: '2026',
    featured: false,
    heroPill: true,
    role: 'Design, 3D, development',
    tags: ['React Three Fiber', '3D', 'Audio'],
    tech: ['React', 'TypeScript', 'React Three Fiber', 'Zustand', 'Howler.js', 'Tailwind CSS', 'Vite'],
    image: 'photos/web/sideproj-1600.webp',
    imageSmall: 'photos/web/sideproj-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'A 3D medieval tavern: four musicians seated around a round table on a red rug, a barmaid, drinkers at the bar, a fireplace and banners, with a song list panel in the corner.',
    links: { live: 'https://sideproj.ca', repo: 'https://github.com/jakecush1/3js-interactive-tavern' },
    gallery: [
      {
        image: 'photos/web/sideproj-band-1600.webp',
        imageSmall: 'photos/web/sideproj-band-800.webp',
        alt: 'Close-up of the four band members with their instruments around a candlelit round table.',
        caption: 'The band at their table: each musician has a band member’s face on a 3D body built in code.'
      }
    ],
    body: [
      'A band page for Side Project built as a 3D medieval tavern. Click a glowing object to hear one of the band’s songs, with a small player in the corner for the setlist.',
      'Built with React Three Fiber, Zustand and Howler.js. The characters are built in code and walk, dance and stagger around the room, and the wood, stone and cloth textures are painted at runtime. It is also the tavern in Medieval Metaverse.'
    ]
  },

  {
    slug: 'ai-photobooth',
    title: 'AI Photobooth',
    kicker: 'A Raspberry Pi photobooth with an iPad kiosk, card payments, on-the-spot prints and AI restyles delivered to your phone.',
    category: 'Product',
    year: '2026',
    featured: false,
    heroPill: true,
    role: 'Co-creator with Isaak: Pi printing, deployment, enclosure',
    tags: ['Raspberry Pi', 'Next.js', 'Convex', 'Python'],
    tech: ['Raspberry Pi', 'Node.js', 'Python', 'Pillow', 'CUPS', 'systemd', 'Next.js', 'React', 'Convex', 'Square POS API', 'CadQuery', '3D printing'],
    image: 'photos/web/ai-photobooth-kiosk-1600.webp',
    imageSmall: 'photos/web/ai-photobooth-kiosk-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'The photobooth kiosk screen: a row of frame choices above a large Take Photos button reading $5.00, tap to pay, four shots, 3-2-1 each time.',
    links: { live: 'https://photobooth-eight-self.vercel.app/', repo: 'https://github.com/isaak1294/photobooth' },
    gallery: [
      {
        image: 'photos/web/ai-photobooth-enclosure-1600.webp',
        imageSmall: 'photos/web/ai-photobooth-enclosure-800.webp',
        alt: 'Line drawings of a 3D-printed enclosure: a vented printer frame on its own, and assembled with an electronics tray on top.',
        caption: 'The 3D-printed enclosure I modelled in CadQuery: a frame around the printer and an electronics tray for the Pi and camera.'
      },
      {
        image: 'photos/web/ai-photobooth-concepts-1600.webp',
        imageSmall: 'photos/web/ai-photobooth-concepts-800.webp',
        alt: 'Two AI-generated concept renders: a walnut booth with a red velvet curtain, and an arcade-cabinet photobooth printing a photo strip.',
        caption: 'Early AI-generated concept renders for the booth’s look. Not the built hardware.'
      }
    ],
    body: [
      'A photobooth built with Isaak. Guests pick a frame on an iPad, tap to pay, and a Raspberry Pi takes four shots, prints the strips and sends the photos to their phone for AI restyles. Convex keeps the kiosk, booth and phone in sync live.',
      'I built the printing side: a crash-safe Python print agent that lays out the strips and sends them to the printer, plus the services and deploy script that keep the booth running unattended. I also modelled the 3D-printed enclosure. Isaak led the web app, backend and payments.'
    ]
  },

  {
    slug: 'obamafy',
    title: 'Obamafy',
    kicker: 'Turn a photo into a flat-ink screenprint poster or a laser-ready engraving, entirely in the browser.',
    category: 'Tools',
    year: '2026',
    featured: false,
    heroPill: true,
    role: 'Design, image processing',
    tags: ['Canvas', 'Image processing', 'Fabrication'],
    tech: ['Vanilla JavaScript', 'Canvas', 'LightBurn export', 'Vercel'],
    image: 'photos/web/obamafy-1600.webp',
    imageSmall: 'photos/web/obamafy-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'Poster maker interface with ink controls on the left and a four-colour Hope-style poster of a cat on the right.',
    links: { live: '/obamafy/', repo: 'https://github.com/jakecush1/obamafy' },
    body: [
      'Turns a photo into a two-to-four-ink screenprint poster in the style of the 2008 Hope poster, with adjustable tone splits, palettes and hatched edges.',
      'A laser mode turns the same image into an engraving and exports a PNG plus a ready-to-run LightBurn file. Everything runs in the browser.'
    ]
  },

  {
    slug: 'usv-autopilot-ml',
    title: 'USV Autopilot ML',
    kicker: 'Predicting from live telemetry when a remote pilot needs to step in on a station-keeping uncrewed boat, so a 24/7 watch can become an on-call alert.',
    category: 'Experiments',
    year: '2026',
    featured: false,
    heroPill: false,
    role: 'Data analysis and modelling, with Rowan Hall (SENG 474)',
    tags: ['Machine learning', 'Python', 'Marine robotics'],
    tech: ['Python', 'pandas', 'scikit-learn', 'Matplotlib', 'LaTeX'],
    image: 'photos/web/usv-autopilot-ml-1600.webp',
    imageSmall: 'photos/web/usv-autopilot-ml-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'Drift model v2 results: predicted against actual east and north drift over the next 60 minutes, and a histogram of position error with a median of 256 m and a 90th percentile of 549 m.',
    links: { repo: 'https://github.com/jakecush1/autonomous-pilot-ML' },
    body: [
      'A UVic SENG 474 project with Rowan Hall. Open Ocean Robotics’ DataXplorer boat has to stay near a retired buoy’s position, and a remote pilot watches it around the clock even though a correction is only needed every few hours. The goal is to predict from telemetry when a pilot is needed, so the watch can become an on-call alert.',
      'So far, a drift model that combines the last hour’s drift with the wind predicts the next hour’s position with R² = 0.83 and a 256 m median error. Those are training-set numbers; held-out testing is next.'
    ]
  },

  {
    slug: 'arbourpros',
    title: 'ArbourPros Trees',
    kicker: 'A clean, fast site for a two-person team of ISA Certified Arborists working in Saskatchewan and BC.',
    category: 'Client work',
    year: '2026',
    featured: false,
    heroPill: false,
    role: 'Design and development',
    tags: ['Small business', 'Static site'],
    tech: ['HTML', 'CSS', 'JavaScript', 'Vercel'],
    image: 'photos/web/arbourpros-1600.webp',
    imageSmall: 'photos/web/arbourpros-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'ArbourPros Trees homepage: an arborist climbing a tall poplar under the headline, with Book an estimate and Call buttons.',
    links: { live: 'https://arbourpros.vercel.app' },
    body: [
      'A site for ArbourPros Trees, a two-person team of ISA Certified Arborists. It needed to look professional, load fast on a phone and get people to call.',
      'Six pages of plain HTML, CSS and JavaScript on Vercel, with a job-photo gallery, tap-to-call on every page and an estimate form that needs no backend.'
    ]
  },

  {
    slug: 'basin-climate-source',
    title: 'Basin Climate Source',
    kicker: 'Climate projections for the Columbia Basin-Boundary region: 40 indicators, three scenarios, mapped to the 2080s.',
    category: 'Client work',
    year: '2023–24',
    featured: false,
    heroPill: false,
    role: 'Full-stack developer intern',
    tags: ['Data platform', 'Maps', 'Full-stack'],
    tech: ['JavaScript', 'Web mapping', 'GIS data', 'Selkirk Innovates'],
    build: 'hand-built',
    image: 'photos/web/basin-climate-source-1600.webp',
    imageSmall: 'photos/web/basin-climate-source-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'Columbia Basin Climate Source homepage with a green header, a map of British Columbia and tiles linking to climate projections and impacts.',
    links: { live: 'https://basinclimatesource.ca/climate-projections' },
    body: [
      'A climate projections platform for the Columbia Basin-Boundary region, built by Selkirk Innovates for the Columbia Basin Trust. Users map 40 indicators across three emissions scenarios out to the 2080s and download the data.',
      'I built features as a full-stack developer intern from May 2023 to May 2024, keeping it usable for planners and residents who are not data specialists.'
    ]
  },

  {
    slug: 'autonomous-sinixt',
    title: 'Autonomous Sinixt',
    kicker: 'The Autonomous Sinixt website, hosted and maintained on my own Linux server.',
    category: 'Client work',
    year: '2023–25',
    featured: false,
    heroPill: false,
    role: 'Web development, hosting, maintenance',
    tags: ['WordPress', 'Self-hosting', 'Maintenance'],
    tech: ['WordPress', 'Linux', 'Apache', 'Self-hosted'],
    build: 'hand-built',
    image: 'photos/web/autonomous-sinixt-1600.webp',
    imageSmall: 'photos/web/autonomous-sinixt-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'sinixt.org homepage: a mountain and forest photograph under the heading Our Land, with the site navigation above.',
    links: { live: 'https://sinixt.org/' },
    body: [
      'The public website of the Autonomous Sinixt and their governance body, the Smum iem: their land, history, projects and ways to support the work.',
      'I maintain the site and have hosted it on my own Linux server since 2023.'
    ]
  },

  {
    slug: 'usv-tools',
    title: 'USV Tools',
    kicker: 'Three browser tools for uncrewed surface vessels: battery forecasting, trip distance and vessel separation.',
    category: 'Tools',
    year: '2026',
    featured: false,
    heroPill: false,
    role: 'Engineering, data analysis',
    tags: ['Data tools', 'Python', 'Charts'],
    tech: ['Vanilla JavaScript', 'Chart.js', 'Bootstrap', 'Python', 'pandas', 'NumPy'],
    image: 'photos/web/usv-tools-1600.webp',
    imageSmall: 'photos/web/usv-tools-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'USV Tools mark: an illustrated solar-panelled autonomous vessel on a dark navy background.',
    links: { live: 'usv/' },
    body: [
      'Three browser tools from my Open Ocean Robotics internship. Battery Forecast reads a NOAA marine forecast and predicts when a boat should head home, using a model fitted to months of deployment logs. Route Analyzer measures trip distance from GPS and AIS logs, and Distance Between tracks the gap between two vessels during field tests.',
      'Everything runs in the browser, so operational vessel data never leaves the machine.'
    ]
  },

  {
    slug: 'state-of-the-basin',
    title: 'State of the Basin',
    kicker: 'A regional well-being indicators platform for the Columbia Basin, from census data to community profiles.',
    category: 'Client work',
    year: '2023–24',
    featured: false,
    heroPill: false,
    role: 'Full-stack developer intern',
    tags: ['Data platform', 'Full-stack'],
    tech: ['JavaScript', 'Data tables', 'Selkirk Innovates'],
    build: 'hand-built',
    image: 'photos/web/state-of-the-basin-1600.webp',
    imageSmall: 'photos/web/state-of-the-basin-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'State of the Basin website showing a Population page with census tables beside a sidebar of well-being indicators.',
    links: { live: 'https://stateofthebasin.ca/' },
    body: [
      'A platform tracking social, economic, environmental and cultural well-being across the Columbia Basin, with dozens of indicators and per-community profiles.',
      'I built features during my Selkirk Innovates internship, mostly making dense data tables readable and consistent across a large number of indicator pages.'
    ]
  },

  {
    slug: 'strudel',
    title: 'Strudel Live Studio',
    kicker: 'A focused studio shell around Strudel, the browser pattern language for live-coded music.',
    category: 'Audio',
    year: '2025',
    featured: false,
    heroPill: false,
    role: 'Engineering',
    tags: ['Live coding', 'Audio', 'UI'],
    tech: ['Strudel', 'Tailwind CSS', 'JavaScript'],
    image: 'photos/web/strudel-1600.webp',
    imageSmall: 'photos/web/strudel-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'Strudel Live Studio icon: a purple rounded square with concentric rings and neon shapes, on a near-black background.',
    links: { live: '/strudel' },
    body: [
      'A clean full-screen shell around Strudel, the browser language for live-coding music. Open the tab and start making sound.'
    ]
  },

  {
    slug: 'sudoku',
    title: 'Sudoku',
    kicker: 'A playable Sudoku with a generator and solver written from scratch; every puzzle has exactly one solution.',
    category: 'Experiments',
    year: '2025',
    featured: false,
    heroPill: false,
    role: 'Engineering',
    tags: ['Algorithms', 'Vanilla JS'],
    tech: ['Vanilla JavaScript', 'Backtracking', 'Constraint propagation'],
    image: 'photos/web/sudoku-1600.webp',
    imageSmall: 'photos/web/sudoku-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'A nine-by-nine Sudoku board with a partially filled puzzle on a light background.',
    links: { live: '/sudoku' },
    body: [
      'A Sudoku game with a generator and solver written from scratch. Clues are removed one at a time and the board is re-solved after each, so every puzzle has exactly one solution. One HTML file, no dependencies.'
    ]
  },

  {
    slug: 'qr',
    title: 'QR Code Generator',
    kicker: 'Paste a URL or any text and get a print-ready QR code back instantly, generated entirely in the page.',
    category: 'Tools',
    year: '2025',
    featured: false,
    heroPill: false,
    role: 'Engineering',
    tags: ['Utility', 'Canvas'],
    tech: ['Vanilla JavaScript', 'qrcode.js', 'Tailwind CSS', 'Canvas'],
    image: 'photos/web/qr-1600.webp',
    imageSmall: 'photos/web/qr-800.webp',
    imageW: 1600,
    imageH: 1000,
    imageAlt: 'A black QR code above the words QR Code Generator on a white background.',
    links: { live: '/qr' },
    body: [
      'Paste a URL or text and download a QR code as a PNG. It uses the highest error correction, so codes scan even when printed small, and nothing leaves the page.'
    ]
  }
];
