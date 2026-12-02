require('dotenv').config();
const mongoose = require('mongoose');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');

const QUIZ_SPECS = [
  // ─── 1. WEB DEVELOPMENT COURSE ───────────────────────────────────────────────
  {
    courseTitle: 'Web Development Course',
    moduleTitle: 'Course Overview and Syallabus',
    title: 'Web Foundations & Architecture Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'In a modern full-stack web application, which layer runs inside the user’s browser?',
        options: ['Database (MongoDB)', 'Frontend (HTML, CSS, React)', 'Backend REST Server (Express)', 'Cloud File Storage'],
        correctOptionIndex: 1,
        explanation: 'The frontend renders UI and manages user interactions directly in the browser.',
      },
      {
        questionText: 'What protocol carries API requests and JSON responses between client and server on the web?',
        options: ['FTP', 'HTTP / HTTPS', 'SMTP', 'SSH'],
        correctOptionIndex: 1,
        explanation: 'Web browsers and REST APIs communicate over HTTP/HTTPS.',
      },
      {
        questionText: 'Which combination represents the MERN full-stack architecture?',
        options: [
          'MySQL, Erlang, Ruby, Nginx',
          'MongoDB, Express.js, React.js, Node.js',
          'MariaDB, Elixir, Rust, Next.js',
          'MongoDB, Electron, Redux, Nest',
        ],
        correctOptionIndex: 1,
        explanation: 'MERN stands for MongoDB, Express.js, React.js, and Node.js.',
      },
      {
        questionText: 'What is the primary role of a REST API in a decoupled web application?',
        options: [
          'Style HTML elements with gradients',
          'Expose structured endpoints for the frontend to read and modify backend data securely',
          'Replace browser JavaScript engines',
          'Compile CSS stylesheets',
        ],
        correctOptionIndex: 1,
        explanation: 'REST APIs connect the frontend client to backend business logic and database persistence.',
      },
    ],
  },
  {
    courseTitle: 'Web Development Course',
    moduleTitle: 'Frontend',
    title: 'Frontend Development (HTML, CSS, JS & React) Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'Which HTML5 semantic element should wrap the primary navigation links of a site?',
        options: ['<div id="top">', '<nav>', '<section>', '<aside>'],
        correctOptionIndex: 1,
        explanation: '<nav> communicates primary navigation landmarks clearly to browsers and screen readers.',
      },
      {
        questionText: 'Which CSS property ensures padding and border are included inside an element’s specified width?',
        options: ['box-sizing: border-box', 'display: flex', 'position: sticky', 'overflow: auto'],
        correctOptionIndex: 0,
        explanation: 'box-sizing: border-box prevents padding and borders from inflating the declared element width.',
      },
      {
        questionText: 'In Flexbox, which property aligns child items along the horizontal main axis (when flex-direction is row)?',
        options: ['align-items', 'justify-content', 'flex-wrap', 'order'],
        correctOptionIndex: 1,
        explanation: 'justify-content controls alignment along the main axis; align-items controls the cross axis.',
      },
      {
        questionText: 'Which React hook is specifically designed to fetch API data when a component mounts?',
        options: ['useState', 'useEffect', 'useContext', 'useMemo'],
        correctOptionIndex: 1,
        explanation: 'useEffect with an empty dependency array [] runs once after the initial mount.',
      },
      {
        questionText: 'Why must items rendered with Array.map() in React have a unique "key" prop?',
        options: [
          'To apply CSS colors automatically',
          'To help React efficiently track which list items changed, added, or removed',
          'To encrypt component props',
          'To persist state in MongoDB',
        ],
        correctOptionIndex: 1,
        explanation: 'Stable keys enable React’s reconciliation algorithm to update DOM nodes accurately without unnecessary re-renders.',
      },
    ],
  },
  {
    courseTitle: 'Web Development Course',
    moduleTitle: 'Backend',
    title: 'Backend Development (Node.js, Express & MongoDB) Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'What does Express middleware like protect() do before a protected controller executes?',
        options: [
          'Hashes CSS files',
          'Verifies the Bearer JWT token and attaches req.user',
          'Drops unused MongoDB indexes',
          'Compiles React JSX on the server',
        ],
        correctOptionIndex: 1,
        explanation: 'Auth middleware validates the JWT signature and sets req.user before passing control via next().',
      },
      {
        questionText: 'Why should user passwords always be hashed with bcrypt before saving to MongoDB?',
        options: [
          'To compress the database size by 90%',
          'So plain-text passwords are never exposed even if the database is leaked',
          'Because MongoDB cannot store strings otherwise',
          'To speed up CSS rendering',
        ],
        correctOptionIndex: 1,
        explanation: 'One-way salted bcrypt hashes protect user credentials against rainbow tables and data breaches.',
      },
      {
        questionText: 'Which HTTP status code is standard when a client sends invalid or missing required fields?',
        options: ['200 OK', '201 Created', '400 Bad Request', '500 Internal Server Error'],
        correctOptionIndex: 2,
        explanation: '400 Bad Request indicates client validation or malformed input errors.',
      },
      {
        questionText: 'In Mongoose, what does .populate("createdBy", "name email") accomplish?',
        options: [
          'Deletes the referenced User document',
          'Replaces the ObjectId reference with the matching User document’s name and email',
          'Creates a new random password',
          'Sorts documents alphabetically',
        ],
        correctOptionIndex: 1,
        explanation: 'Mongoose populate() resolves foreign ObjectId references into full fields from the target collection.',
      },
      {
        questionText: 'Why should secret keys like JWT_SECRET and CLOUDINARY_API_SECRET live in .env rather than source code?',
        options: [
          'So secrets are never committed to GitHub and can vary per environment',
          'Because JavaScript strings cannot hold underscores',
          'To make React build faster',
          'To disable CORS checks',
        ],
        correctOptionIndex: 0,
        explanation: 'Storing secrets in .env (excluded by .gitignore) prevents credential leaks in version control.',
      },
    ],
  },

  // ─── 2. AI & MACHINE LEARNING BOOTCAMP ───────────────────────────────────────
  {
    courseTitle: 'AI & Machine Learning Bootcamp',
    moduleTitle: 'Foundations of AI & Python for ML',
    title: 'AI, NumPy & Pandas Foundations Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'How does Machine Learning differ from traditional rule-based programming?',
        options: [
          'ML learns patterns and parameters from data rather than relying on manually coded if/else rules',
          'ML requires zero data and runs only on HTML',
          'Traditional programming always uses neural networks',
          'ML cannot make numerical predictions',
        ],
        correctOptionIndex: 0,
        explanation: 'Machine learning infers predictive rules directly from training examples.',
      },
      {
        questionText: 'Why is NumPy dramatically faster than plain Python lists for vector and matrix math?',
        options: [
          'It stores typed elements contiguously in memory and runs vectorized operations in compiled C',
          'It runs inside the browser DOM',
          'It skips floating-point precision',
          'It stores every number as JSON text',
        ],
        correctOptionIndex: 0,
        explanation: 'NumPy ndarrays use contiguous memory buffers and C-level SIMD loops instead of Python object pointers.',
      },
      {
        questionText: 'Which Pandas method quickly inspects column names, data types, and non-null counts?',
        options: ['df.info()', 'df.to_html()', 'df.plot()', 'df.sample(1)'],
        correctOptionIndex: 0,
        explanation: 'df.info() summarizes column schema, non-null counts, and memory footprint.',
      },
      {
        questionText: 'Why must you split data into training and test sets BEFORE fitting a StandardScaler?',
        options: [
          'To avoid leaking test-set mean and variance statistics into training',
          'Because Pandas cannot scale test sets',
          'To double the number of columns',
          'To convert labels into strings',
        ],
        correctOptionIndex: 0,
        explanation: 'Fitting preprocessing steps on the full dataset leaks unseen test distribution information.',
      },
    ],
  },
  {
    courseTitle: 'AI & Machine Learning Bootcamp',
    moduleTitle: 'Supervised & Unsupervised Algorithms',
    title: 'Regression, Classification & K-Means Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'What is the primary output of a Linear Regression model?',
        options: [
          'A continuous numerical prediction (e.g., house price)',
          'A cluster ID for unlabeled data',
          'A discrete class label only',
          'A tokenized prompt string',
        ],
        correctOptionIndex: 0,
        explanation: 'Linear Regression predicts continuous numerical targets by fitting a linear hyperplane.',
      },
      {
        questionText: 'Despite its name, what task is Logistic Regression used for?',
        options: ['Classification (predicting class probabilities)', 'Image compression', 'K-Means clustering', 'Database indexing'],
        correctOptionIndex: 0,
        explanation: 'Logistic Regression passes a linear combination through a sigmoid/softmax function for classification.',
      },
      {
        questionText: 'How does the K-Means clustering algorithm group unlabeled data?',
        options: [
          'It requires human-provided ground-truth labels for every point',
          'It iteratively assigns points to the nearest of K centroids and recomputes centroid means',
          'It trains deep transformers on text',
          'It sorts rows alphabetically',
        ],
        correctOptionIndex: 1,
        explanation: 'K-Means alternates between assignment (nearest centroid) and update (recomputing cluster centers).',
      },
      {
        questionText: 'In an imbalanced fraud dataset (99% legitimate, 1% fraud), why is Accuracy misleading?',
        options: [
          'Predicting "legitimate" for every transaction scores 99% accuracy while catching 0% of fraud',
          'Accuracy is always negative on imbalanced data',
          'Accuracy requires unsupervised labels',
          'Scikit-learn does not compute accuracy',
        ],
        correctOptionIndex: 0,
        explanation: 'High accuracy on skewed data masks complete failure on the minority class; use Precision, Recall, and F1.',
      },
    ],
  },
  {
    courseTitle: 'AI & Machine Learning Bootcamp',
    moduleTitle: 'Neural Networks, LLMs & RAG Architecture',
    title: 'Neural Networks, LLMs & RAG Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'Why do neural networks insert non-linear activations (like ReLU) between linear layers?',
        options: [
          'Without non-linearity, stacked linear layers collapse into a single linear transformation',
          'To erase all negative training labels',
          'To convert MP4 files to text',
          'To disable backpropagation',
        ],
        correctOptionIndex: 0,
        explanation: 'Non-linearities allow deep networks to learn complex, curved decision boundaries.',
      },
      {
        questionText: 'What mechanism enables Transformer models to weigh relationships across all tokens in parallel?',
        options: ['Self-Attention', 'K-Means Centroids', 'Bubble Sort', 'SQL Joins'],
        correctOptionIndex: 0,
        explanation: 'Self-attention computes pairwise relevance weights across every token in the context window simultaneously.',
      },
      {
        questionText: 'How does Retrieval-Augmented Generation (RAG) make an AI Tutor accurate on course material?',
        options: [
          'It retrieves relevant chunks from course PDFs/notes via vector similarity and injects them into the LLM prompt',
          'It retrains the entire billion-parameter LLM weights on every single question',
          'It ignores course documents completely',
          'It replaces embeddings with random strings',
        ],
        correctOptionIndex: 0,
        explanation: 'RAG grounds LLM generation in retrieved source passages without expensive weight retraining.',
      },
      {
        questionText: 'Why are text documents split into overlapping chunks before creating vector embeddings?',
        options: [
          'Overlap preserves context across chunk boundaries and keeps retrieval focused on relevant passages',
          'To increase LLM hallucinations',
          'Because MongoDB cannot store long strings',
          'To remove all punctuation',
        ],
        correctOptionIndex: 0,
        explanation: 'Focused overlapping chunks fit embedding limits and prevent ideas from being cut awkwardly at splits.',
      },
    ],
  },

  // ─── 3. DATA ANALYTICS & VISUALIZATION MASTERY ───────────────────────────────
  {
    courseTitle: 'Data Analytics & Visualization Mastery',
    moduleTitle: 'Data Wrangling with SQL & Pandas',
    title: 'SQL Joins, Window Functions & Pandas Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'In SQL execution order, why cannot a column alias defined in SELECT be referenced inside WHERE?',
        options: [
          'Because WHERE executes before SELECT evaluates aliases',
          'Because SQL does not support aliases',
          'Because WHERE runs after ORDER BY',
          'Because aliases only work in INSERT queries',
        ],
        correctOptionIndex: 0,
        explanation: 'SQL evaluates FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY.',
      },
      {
        questionText: 'Which SQL JOIN preserves every row from the left table even when no matching row exists on the right?',
        options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'SELF DELETE'],
        correctOptionIndex: 1,
        explanation: 'LEFT JOIN retains all left-table rows and puts NULL for unmatched right-table columns.',
      },
      {
        questionText: 'How do SQL window functions (OVER ...) differ from GROUP BY aggregations?',
        options: [
          'Window functions compute rankings or running totals without collapsing individual detail rows',
          'Window functions delete duplicate rows permanently',
          'Window functions only operate on boolean columns',
          'GROUP BY cannot use SUM()',
        ],
        correctOptionIndex: 0,
        explanation: 'Window functions keep every input row while computing partitioned/ordered aggregates.',
      },
      {
        questionText: 'Which imputation choice is usually safest for a heavily skewed numeric column like order value?',
        options: ['Median', 'Maximum value', 'Random negative number', 'Zero for every row without checking'],
        correctOptionIndex: 0,
        explanation: 'The median resists skew from extreme outliers far better than the arithmetic mean.',
      },
    ],
  },
  {
    courseTitle: 'Data Analytics & Visualization Mastery',
    moduleTitle: 'Exploratory Data Analysis & Dashboards',
    title: 'Statistics, A/B Testing & Dashboards Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'In skewed salary or latency data, which pair best summarizes center and spread?',
        options: ['Median and Interquartile Range (IQR)', 'Mean and Range', 'Mode and Sum', 'Minimum and Variance'],
        correctOptionIndex: 0,
        explanation: 'Median and IQR (Q3 - Q1) remain robust even when extreme tail outliers exist.',
      },
      {
        questionText: 'Why is stopping an A/B test the moment p < 0.05 appears after day 1 risky ("peeking")?',
        options: [
          'Repeated peeking inflates false-positive rates before reaching the planned sample size',
          'Because p-values decrease when sample sizes grow',
          'Because A/B tests never require randomization',
          'Because control groups always win on day 1',
        ],
        correctOptionIndex: 0,
        explanation: 'Determine required sample size upfront and wait until the experiment completes to avoid peeking bias.',
      },
      {
        questionText: 'Why should bar charts always start their quantitative axis at zero?',
        options: [
          'Truncated axes visually exaggerate small percentage differences into looking massive',
          'Because negative numbers cannot be plotted',
          'To hide gridlines',
          'Because Tableau forbids non-zero labels',
        ],
        correctOptionIndex: 0,
        explanation: 'Bar length encodes magnitude proportionally; cutting off the baseline distorts visual comparison.',
      },
      {
        questionText: 'Which chart type is best for comparing 10 product categories with long names?',
        options: ['Sorted Horizontal Bar Chart', '10-slice 3D Pie Chart', 'Dual-axis Radar Chart', 'Word Cloud'],
        correctOptionIndex: 0,
        explanation: 'Sorted horizontal bars keep category labels upright, readable, and effortless to rank.',
      },
    ],
  },
  {
    courseTitle: 'Data Analytics & Visualization Mastery',
    moduleTitle: 'Business Intelligence & Reporting Automation',
    title: 'Star Schemas, ETL & BI Quality Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'In a Star Schema, what is stored inside a Fact table?',
        options: [
          'Numeric event measurements and foreign keys (e.g., orders, enrollments, revenue)',
          'Static CSS stylesheets',
          'Descriptive lookup names only with no numbers',
          'Unstructured MP4 binaries',
        ],
        correctOptionIndex: 0,
        explanation: 'Fact tables record measurable business events linked to surrounding Dimension lookup tables.',
      },
      {
        questionText: 'Why should every BI data model include a dedicated Date Dimension table (dim_date)?',
        options: [
          'To enable continuous YTD, QoQ, and fiscal time-intelligence even on days with zero transactions',
          'To replace primary keys on customer tables',
          'To store user passwords',
          'Because SQL lacks date functions',
        ],
        correctOptionIndex: 0,
        explanation: 'A complete calendar table guarantees unbroken date coverage for time-series measures.',
      },
      {
        questionText: 'What does it mean for an automated ETL pipeline to be "idempotent"?',
        options: [
          'Re-running the pipeline for the same period produces the exact same result without duplicating rows',
          'It deletes the production database on every run',
          'It runs only once per decade',
          'It skips all error logging',
        ],
        correctOptionIndex: 0,
        explanation: 'Idempotent pipelines (using UPSERT/MERGE) make retries safe after transient failures.',
      },
      {
        questionText: 'Which four automated checks form a reliable BI data quality gate?',
        options: [
          'Not Null, Uniqueness, Referential Integrity, and Freshness/Volume checks',
          'Font size, Margin, Color hex, and Opacity',
          'CPU temp, Fan speed, Resolution, and Bitrate',
          'Likes, Shares, Comments, and Hashtags',
        ],
        correctOptionIndex: 0,
        explanation: 'Testing nulls, duplicates, orphaned keys, and row freshness catches pipeline defects before dashboards break.',
      },
    ],
  },

  // ─── 4. GRAPHIC DESIGN & BRAND IDENTITY ──────────────────────────────────────
  {
    courseTitle: 'Graphic Design & Brand Identity',
    moduleTitle: 'Design Principles, Typography & Color Theory',
    title: 'Hierarchy, Grids, Color & Typography Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'What does the "Squint Test" help a graphic designer verify quickly?',
        options: [
          'Whether there is a clear visual hierarchy and dominant focal point without competing clutter',
          'Whether the file is exported in CMYK or RGB',
          'How many layers are named in Figma',
          'Whether the SVG path has decimal coordinates',
        ],
        correctOptionIndex: 0,
        explanation: 'Blurring details reveals whether scale, contrast, and grouping establish an unmistakable focal order.',
      },
      {
        questionText: 'In the 60-30-10 color proportion rule, what role does the 10% color serve?',
        options: [
          'Bold brand accent reserved for primary CTAs, active indicators, and highlights',
          'Every line of long-form paragraph text',
          'Outer page margins',
          'Watermark opacity',
        ],
        correctOptionIndex: 0,
        explanation: 'Using the vivid accent sparingly (10%) preserves clarity and draws immediate eye focus.',
      },
      {
        questionText: 'What is the minimum WCAG AA contrast ratio required for normal-sized body text?',
        options: ['1.8:1', '3.0:1', '4.5:1', '12.0:1'],
        correctOptionIndex: 2,
        explanation: 'WCAG AA specifies at least 4.5:1 contrast for body copy to remain accessible and legible.',
      },
      {
        questionText: 'What is the ideal character count per line for comfortable long-form reading?',
        options: ['15-20 characters', '50-75 characters', '140-180 characters', '250+ characters'],
        correctOptionIndex: 1,
        explanation: 'Lines around 50-75 characters minimize eye fatigue when jumping from one line to the next.',
      },
    ],
  },
  {
    courseTitle: 'Graphic Design & Brand Identity',
    moduleTitle: 'UI Systems & Vector Design in Figma',
    title: 'Figma Auto Layout, Components & Tokens Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'Why should you use Frames instead of Groups for UI screens and cards in Figma?',
        options: [
          'Frames support Auto Layout, layout grids, clipping, and responsive resizing constraints',
          'Groups cannot contain text layers',
          'Frames automatically export MP4 animations',
          'Groups cost extra storage in Cloudinary',
        ],
        correctOptionIndex: 0,
        explanation: 'Frames act like real layout containers (similar to HTML/CSS boxes), whereas Groups are just selection wrappers.',
      },
      {
        questionText: 'Which Auto Layout resizing setting should a button usually use horizontally so it grows with its label text?',
        options: ['Hug Contents', 'Fixed Width 40px', 'Absolute Position', 'Clip Content Off'],
        correctOptionIndex: 0,
        explanation: 'Hug Contents keeps padding consistent around the button label regardless of text length.',
      },
      {
        questionText: 'What is the advantage of using Semantic Design Tokens (e.g., color/bg/surface) over raw hex values?',
        options: [
          'Themes like Dark/Light mode or brand refreshes can update across every screen from one central definition',
          'They prevent engineers from reading hex codes',
          'They turn raster images into vectors',
          'They double the DPI of PNGs',
        ],
        correctOptionIndex: 0,
        explanation: 'Semantic tokens decouple design intent from raw palette values.',
      },
      {
        questionText: 'Which export format is best for crisp UI icons and logos at any screen density?',
        options: ['SVG (Vector)', 'JPG (Lossy Raster)', 'BMP', 'GIF'],
        correctOptionIndex: 0,
        explanation: 'SVG scales mathematically without pixelation across 1x, 2x, and 4K screens.',
      },
    ],
  },
  {
    courseTitle: 'Graphic Design & Brand Identity',
    moduleTitle: 'Brand Identity Systems & Portfolio Case Studies',
    title: 'Logos, Brand Guidelines & Print Prep Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'Why do experienced brand designers refine a new logo in pure black and white first?',
        options: [
          'To ensure the core silhouette and legibility work even without gradients, shadows, or color tricks',
          'Because color monitors cannot preview SVG files',
          'Because print shops refuse colored logos',
          'To reduce font count to zero',
        ],
        correctOptionIndex: 0,
        explanation: 'A strong mark succeeds on form and contrast alone before color is layered on.',
      },
      {
        questionText: 'Which color space and resolution are standard when preparing brochures or packaging for physical printing?',
        options: ['RGB at 72 DPI', 'CMYK at 300 DPI with 3mm bleed', 'HSV at 96 DPI', 'Grayscale at 150 DPI'],
        correctOptionIndex: 1,
        explanation: 'Commercial offset/digital print requires CMYK color separation, 300 DPI detail, and bleed margins.',
      },
      {
        questionText: 'Why must artwork extend 3mm past the trim line ("bleed") on print files?',
        options: [
          'So minor mechanical paper-cutting shifts never leave white unprinted slivers along the edge',
          'To make the PDF file smaller',
          'To hide spelling mistakes',
          'To avoid needing CMYK conversion',
        ],
        correctOptionIndex: 0,
        explanation: 'Bleed guarantees ink extends cleanly all the way to the cut edge after trimming.',
      },
      {
        questionText: 'What structure turns a portfolio gallery into a persuasive UX/Brand case study?',
        options: [
          'Problem -> Research & Exploration -> Final System Solution -> Measurable Outcome',
          'Final screenshot only with no text',
          'List of every keyboard shortcut used',
          'Raw unorganized PSD filenames',
        ],
        correctOptionIndex: 0,
        explanation: 'Design leads hire thinkers who explain the "why" behind visual decisions and measurable outcomes.',
      },
    ],
  },

  // ─── 5. PROFESSIONAL VIDEO EDITING & MOTION GRAPHICS ─────────────────────────
  {
    courseTitle: 'Professional Video Editing & Motion Graphics',
    moduleTitle: 'Storytelling, Cuts & Timeline Workflow',
    title: 'Timeline Workflow, J-Cuts & L-Cuts Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'Why do editors build an audio-first Assembly / Radio Cut before adding B-roll or color grades?',
        options: [
          'To validate that the core narrative and spoken message flow clearly before spending time on polish',
          'Because NLEs cannot render color until audio is deleted',
          'To avoid organizing media bins',
          'To double the final MP4 file size',
        ],
        correctOptionIndex: 0,
        explanation: 'Locking story structure first prevents polishing scenes that later get cut.',
      },
      {
        questionText: 'In a J-Cut, what happens at the transition between Clip A and Clip B?',
        options: [
          'Clip B’s audio begins playing slightly BEFORE the video cuts visually from Clip A to Clip B',
          'The screen fades to black for 3 seconds',
          'All music tracks mute permanently',
          'Playback jumps to 400% speed',
        ],
        correctOptionIndex: 0,
        explanation: 'A J-Cut leads with incoming audio, pulling viewer curiosity smoothly into the next shot.',
      },
      {
        questionText: 'According to Walter Murch’s Rule of Six, which factor holds the highest priority when deciding a cut?',
        options: ['Emotion (51%)', '3D Continuity (4%)', 'Flashy Wipe Transitions', 'Clip File Size'],
        correctOptionIndex: 0,
        explanation: 'Audience emotion and story momentum far outweigh minor physical continuity details.',
      },
      {
        questionText: 'Why should you add a short 3-5 frame Constant Power crossfade at dialogue edit points?',
        options: [
          'To eliminate abrupt audio clicks or pops between cuts',
          'To raise dialogue volume to +6 dB',
          'To convert stereo to 24fps',
          'To blur the lower third text',
        ],
        correctOptionIndex: 0,
        explanation: 'Micro-crossfades smooth waveform discontinuities so dialogue edits sound seamless.',
      },
    ],
  },
  {
    courseTitle: 'Professional Video Editing & Motion Graphics',
    moduleTitle: 'Color Grading, Audio Mixing & Export Specs',
    title: 'Color Scopes, Audio Mixing & Export Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'Why should Primary Color Correction always happen BEFORE applying creative LUTs?',
        options: [
          'Correction normalizes exposure and white balance across cameras so creative looks apply evenly',
          'Creative LUTs remove audio tracks if applied first',
          'Scopes only work after exporting to MP4',
          'LUTs cannot run on 1080p footage',
        ],
        correctOptionIndex: 0,
        explanation: 'Unbalanced exposure or white balance shifts cause LUTs to exaggerate color casts.',
      },
      {
        questionText: 'Which video scope helps verify accurate human skin tones along the flesh-tone line?',
        options: ['Vectorscope', 'Audio Loudness Meter', 'Timeline Marker List', 'Bitrate Graph'],
        correctOptionIndex: 0,
        explanation: 'Human skin hues naturally align along the ~10:30 o’clock line on the Vectorscope regardless of skin tone.',
      },
      {
        questionText: 'What does a High-Pass Filter around 80-100 Hz do for recorded voiceover or interview dialogue?',
        options: [
          'Cuts low-end AC hum and desk rumble without thinning out vocal clarity',
          'Boosts sub-bass music drops',
          'Clips audio peaks above 0 dB',
          'Removes green screen spill',
        ],
        correctOptionIndex: 0,
        explanation: 'Human speech fundamentals sit above 85 Hz; filtering below cleans rumble cleanly.',
      },
      {
        questionText: 'Which standard web export settings deliver broad browser compatibility and clean quality?',
        options: [
          'MP4 (H.264), source frame rate, AAC 48 kHz 320 kbps audio, -14 LUFS loudness',
          'Uncompressed AVI at 8 fps with 8-bit audio',
          'PSD sequence with no audio track',
          'GIF at 128 colors',
        ],
        correctOptionIndex: 0,
        explanation: 'H.264 MP4 with AAC audio plays natively across browsers, mobile apps, and course players.',
      },
    ],
  },
  {
    courseTitle: 'Professional Video Editing & Motion Graphics',
    moduleTitle: 'Keyframe Motion Graphics & Visual Polish',
    title: 'Keyframe Easing, Masking & Chroma Key Quiz',
    passingScore: 70,
    questions: [
      {
        questionText: 'Why do motion designers replace linear keyframes with Bezier Ease-Out curves on incoming titles?',
        options: [
          'Ease-Out starts snappy and decelerates smoothly to rest, mimicking natural physical momentum',
          'Linear keyframes cannot animate position',
          'Ease-Out deletes unused audio clips',
          'Bezier curves disable 1080p export',
        ],
        correctOptionIndex: 0,
        explanation: 'Shaped speed curves eliminate robotic constant-speed starts and stops.',
      },
      {
        questionText: 'When tuning a green screen key, what should you inspect in the Alpha Matte view?',
        options: [
          'Pure solid black (#000000) background and clean solid white (#FFFFFF) subject silhouette',
          'Rainbow waveform saturation only',
          'Audio LUFS loudness',
          'H.264 bitrate graph',
        ],
        correctOptionIndex: 0,
        explanation: 'Checking the black-and-white Alpha Matte reveals faint background noise or semi-transparent holes immediately.',
      },
      {
        questionText: 'Why is 4-corner Planar Tracking preferred over single-point tracking for replacing a handheld phone screen?',
        options: [
          'Planar tracking captures perspective tilt, rotation, and scale across the whole flat surface',
          'Single-point tracking exports faster MP3s',
          'Planar tracking removes room echo',
          'Single-point tracking works only on white backgrounds',
        ],
        correctOptionIndex: 0,
        explanation: 'Corner-pin planar tracking keeps screen replacements locked accurately even when the phone tilts in 3D.',
      },
      {
        questionText: 'Which rule ensures on-screen educational titles stay readable for every viewer?',
        options: [
          'Keep titles inside safe margins, ensure high background contrast, and hold long enough to read aloud twice',
          'Use 8px light-gray text over bright footage for 0.5 seconds',
          'Cover the speaker’s eyes with titles',
          'Use 5 different script fonts per lower-third',
        ],
        correctOptionIndex: 0,
        explanation: 'Generous hold timing, safe margins, and strong contrast keep educational graphics effortless to read.',
      },
    ],
  },
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB:', mongoose.connection.host);

  let createdCount = 0;
  let skippedCount = 0;

  for (const spec of QUIZ_SPECS) {
    const course = await Course.findOne({ title: spec.courseTitle });
    if (!course) {
      console.warn(`⚠️ Course not found: "${spec.courseTitle}"`);
      continue;
    }

    const mod = course.modules.find(
      (m) => m.title.trim().toLowerCase() === spec.moduleTitle.trim().toLowerCase()
    );
    if (!mod) {
      console.warn(`⚠️ Module "${spec.moduleTitle}" not found in "${course.title}"`);
      continue;
    }

    const existing = await Quiz.findOne({ module: mod._id });
    if (existing) {
      skippedCount++;
      console.log(`~ Quiz already exists: "${existing.title}" (${course.title} -> ${mod.title})`);
      continue;
    }

    await Quiz.create({
      title: spec.title,
      course: course._id,
      module: mod._id,
      passingScore: spec.passingScore,
      questions: spec.questions,
    });
    createdCount++;
    console.log(`✓ Created quiz: "${spec.title}" (${spec.questions.length} Qs) -> ${course.title} / ${mod.title}`);
  }

  const totalQuizzes = await Quiz.countDocuments();
  console.log(`\nDone! Created: ${createdCount}, Skipped: ${skippedCount}, Total quizzes in DB: ${totalQuizzes}`);
  process.exit(0);
}

run().catch((err) => {
  console.error('Seed quizzes failed:', err);
  process.exit(1);
});
