require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const Quiz = require('../models/Quiz');

function getCourseSeedSpecs() {
  return [
    {
      title: 'Web Development Course',
      description:
        'Master modern full-stack web development from scratch — HTML5 semantics, CSS3 Flexbox/Grid, responsive design, JavaScript ES6+, React.js, Node.js, Express, and MongoDB.',
      isPublished: true,
      modules: [
        {
          title: 'CSS3, Flexbox & Responsive Design',
          order: 1,
          lessons: [],
          quiz: {
            title: 'CSS & Responsive Design Quiz',
            passingScore: 70,
            questions: [
              {
                questionText: 'Which CSS property ensures padding and border are included inside an element’s declared width?',
                options: ['display: inline-block', 'box-sizing: border-box', 'overflow: hidden', 'position: relative'],
                correctOptionIndex: 1,
                explanation: 'box-sizing: border-box includes content, padding, and border within the specified width and height.',
              },
              {
                questionText: 'Which layout system is specifically designed for two-dimensional rows and columns simultaneously?',
                options: ['CSS Grid', 'Flexbox', 'Float', 'Inline Layout'],
                correctOptionIndex: 0,
                explanation: 'CSS Grid handles both rows and columns at the same time (2D), while Flexbox is 1D.',
              },
              {
                questionText: 'In Flexbox, which property aligns items along the main axis?',
                options: ['align-items', 'justify-content', 'flex-wrap', 'place-self'],
                correctOptionIndex: 1,
                explanation: 'justify-content controls alignment along the main axis (horizontal in flex-direction: row).',
              },
              {
                questionText: 'What does a mobile-first CSS approach typically use for larger screens?',
                options: ['max-width media queries', 'min-width media queries', 'fixed pixel widths', '!important overrides'],
                correctOptionIndex: 1,
                explanation: 'Mobile-first styles target small viewports by default and scale up using @media (min-width: ...).',
              },
            ],
          },
        },
        {
          title: 'JavaScript, React & Node.js Backend',
          order: 2,
          lessons: [],
          quiz: {
            title: 'JavaScript, React & Node.js Quiz',
            passingScore: 75,
            questions: [
              {
                questionText: 'Which React hook is used to run side effects such as fetching data on component mount?',
                options: ['useState', 'useEffect', 'useRef', 'useReducer'],
                correctOptionIndex: 1,
                explanation: 'useEffect runs side effects after render; passing [] executes it once on mount.',
              },
              {
                questionText: 'What is the purpose of Express middleware like protect()?',
                options: [
                  'Compile JSX templates',
                  'Verify JWT authentication before reaching the route controller',
                  'Compress images in browser localStorage',
                  'Replace MongoDB collections',
                ],
                correctOptionIndex: 1,
                explanation: 'Authentication middleware verifies the Bearer JWT and attaches req.user before controllers run.',
              },
              {
                questionText: 'Which method runs multiple independent Promises concurrently and resolves when all succeed?',
                options: ['Promise.race()', 'Promise.all()', 'setTimeout()', 'Array.forEach()'],
                correctOptionIndex: 1,
                explanation: 'Promise.all() executes independent promises in parallel and waits for all to resolve.',
              },
              {
                questionText: 'Which HTTP status code indicates a resource was successfully created?',
                options: ['200', '201', '401', '404'],
                correctOptionIndex: 1,
                explanation: 'HTTP 201 Created is standard for successful POST resource creation.',
              },
            ],
          },
        },
      ],
    },

    {
      title: 'AI & Machine Learning Bootcamp',
      description:
        'Build real-world Machine Learning models and Generative AI applications — covering Python, NumPy/Pandas, Scikit-learn, Neural Networks, Transformers, and RAG systems.',
      isPublished: true,
      modules: [
        {
          title: 'Foundations of AI & Python for ML',
          order: 0,
          lessons: [],
          quiz: {
            title: 'AI & ML Foundations Quiz',
            passingScore: 70,
            questions: [
              {
                questionText: 'Which type of Machine Learning uses labeled input-output training pairs?',
                options: ['Unsupervised Learning', 'Supervised Learning', 'Clustering', 'Dimensionality Reduction'],
                correctOptionIndex: 1,
                explanation: 'Supervised learning trains on labeled pairs (X, y) to predict outcomes on new inputs.',
              },
              {
                questionText: 'Why must feature scaling fit parameters ONLY on the training split?',
                options: [
                  'To make Python run faster',
                  'To prevent data leakage from the validation/test sets',
                  'Because test sets cannot contain numbers',
                  'To double the dataset size',
                ],
                correctOptionIndex: 1,
                explanation: 'Fitting scalers on the full dataset leaks test distribution statistics into training.',
              },
              {
                questionText: 'Which Python library provides vectorized N-dimensional numerical arrays?',
                options: ['Flask', 'NumPy', 'BeautifulSoup', 'Tkinter'],
                correctOptionIndex: 1,
                explanation: 'NumPy is the foundational numerical computing library providing fast ndarray operations.',
              },
              {
                questionText: 'What happens when a model memorizes training noise and performs poorly on new data?',
                options: ['Underfitting', 'Overfitting', 'Normalization', 'Convergence'],
                correctOptionIndex: 1,
                explanation: 'Overfitting occurs when a model captures noise in the training set rather than generalizable patterns.',
              },
            ],
          },
        },
        {
          title: 'Supervised & Unsupervised Algorithms',
          order: 1,
          lessons: [],
          quiz: {
            title: 'ML Algorithms & Metrics Quiz',
            passingScore: 75,
            questions: [
              {
                questionText: 'Which metric should you prioritize in medical screening when missing a positive case is very costly?',
                options: ['Recall', 'R-Squared', 'Silhouette Score', 'Mean Squared Error'],
                correctOptionIndex: 0,
                explanation: 'High recall minimizes false negatives so actual positive cases are not missed.',
              },
              {
                questionText: 'Which algorithm is an unsupervised method for grouping unlabeled data into K clusters?',
                options: ['Logistic Regression', 'Random Forest', 'K-Means', 'Linear Regression'],
                correctOptionIndex: 2,
                explanation: 'K-Means iteratively assigns unlabeled points to K cluster centroids.',
              },
              {
                questionText: 'How does Gradient Boosting (e.g., XGBoost) improve predictions?',
                options: [
                  'By training independent trees in isolation only',
                  'By training trees sequentially to correct prior residual errors',
                  'By removing all non-linear features',
                  'By dropping the target variable',
                ],
                correctOptionIndex: 1,
                explanation: 'Boosting builds weak learners sequentially, each focusing on errors from previous trees.',
              },
              {
                questionText: 'What does PCA (Principal Component Analysis) primarily accomplish?',
                options: [
                  'Increases label count',
                  'Reduces dimensionality while preserving maximum variance',
                  'Converts images to MP4 video',
                  'Encrypts database passwords',
                ],
                correctOptionIndex: 1,
                explanation: 'PCA projects high-dimensional features onto orthogonal principal components.',
              },
            ],
          },
        },
        {
          title: 'Neural Networks, LLMs & RAG Architecture',
          order: 2,
          lessons: [],
          quiz: {
            title: 'Deep Learning & RAG Quiz',
            passingScore: 70,
            questions: [
              {
                questionText: 'What is the main purpose of Retrieval-Augmented Generation (RAG)?',
                options: [
                  'Reduce image file sizes on disk',
                  'Ground LLM responses in retrieved domain-specific documents',
                  'Replace CSS stylesheets with AI',
                  'Eliminate the need for databases',
                ],
                correctOptionIndex: 1,
                explanation: 'RAG retrieves relevant source chunks and provides them as context so the LLM gives accurate, grounded answers.',
              },
              {
                questionText: 'Which similarity metric is commonly used to compare dense text embedding vectors?',
                options: ['Cosine Similarity', 'Bubble Sort', 'HTTP Status', 'Pixel Resolution'],
                correctOptionIndex: 0,
                explanation: 'Cosine similarity measures the angle between embedding vectors to quantify semantic similarity.',
              },
              {
                questionText: 'Why do neural networks use non-linear activation functions like ReLU?',
                options: [
                  'Without non-linearity, stacked layers collapse into a single linear function',
                  'To delete weights during inference',
                  'To convert JSON to XML',
                  'To slow down backpropagation',
                ],
                correctOptionIndex: 0,
                explanation: 'Non-linear activations allow multi-layer networks to approximate complex, non-linear decision boundaries.',
              },
              {
                questionText: 'Why is overlapping chunking used when indexing course PDFs?',
                options: [
                  'To ensure sentences split at boundaries keep their surrounding context',
                  'To corrupt duplicate paragraphs',
                  'To prevent PDF downloads',
                  'To double the LLM temperature',
                ],
                correctOptionIndex: 0,
                explanation: 'Chunk overlap preserves context across split boundaries so retrieval does not cut ideas in half.',
              },
            ],
          },
        },
      ],
    },

    {
      title: 'Data Analytics & Visualization Mastery',
      description:
        'Turn raw business data into actionable insights — learn SQL analytics, Pandas data wrangling, statistics, A/B testing, and executive dashboard storytelling.',
      isPublished: true,
      modules: [
        {
          title: 'Data Wrangling with SQL & Pandas',
          order: 0,
          lessons: [],
          quiz: {
            title: 'SQL & Data Wrangling Quiz',
            passingScore: 70,
            questions: [
              {
                questionText: 'Which SQL JOIN keeps all rows from the left table even when there is no match in the right table?',
                options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'NATURAL DELETE'],
                correctOptionIndex: 1,
                explanation: 'LEFT JOIN retains every row from the left table and fills unmatched right columns with NULL.',
              },
              {
                questionText: 'Which SQL clause filters groups AFTER GROUP BY aggregation has occurred?',
                options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'],
                correctOptionIndex: 1,
                explanation: 'WHERE filters individual rows before grouping; HAVING filters aggregated groups.',
              },
              {
                questionText: 'Which Pandas method displays column data types and non-null counts?',
                options: ['df.info()', 'df.plot()', 'df.to_json()', 'df.sort_index()'],
                correctOptionIndex: 0,
                explanation: 'df.info() prints column names, non-null counts, dtypes, and memory usage.',
              },
              {
                questionText: 'What distinguishes SQL window functions from regular GROUP BY aggregations?',
                options: [
                  'Window functions delete duplicate rows automatically',
                  'Window functions compute aggregates across related rows without collapsing individual rows',
                  'Window functions only work on strings',
                  'Window functions require NoSQL databases',
                ],
                correctOptionIndex: 1,
                explanation: 'Window functions (OVER (...)) preserve each row while computing running totals, ranks, or moving averages.',
              },
            ],
          },
        },
        {
          title: 'Exploratory Data Analysis & Dashboards',
          order: 1,
          lessons: [],
          quiz: {
            title: 'EDA & Visualization Quiz',
            passingScore: 70,
            questions: [
              {
                questionText: 'Which measure of center is most resistant to extreme outliers in salary or housing price data?',
                options: ['Mean', 'Median', 'Range', 'Sum'],
                correctOptionIndex: 1,
                explanation: 'The median depends on rank order rather than magnitude, so extreme outliers do not skew it.',
              },
              {
                questionText: 'Which chart type is best suited for showing monthly revenue trends over 24 months?',
                options: ['Pie Chart', 'Line Chart', 'Scatter Plot', 'Word Cloud'],
                correctOptionIndex: 1,
                explanation: 'Line charts clearly depict continuous trends and seasonality over time.',
              },
              {
                questionText: 'What does a strong correlation between two variables prove?',
                options: [
                  'Direct causation',
                  'A statistical association, which does not by itself prove causation',
                  'Zero confounding variables exist',
                  'The dataset has no missing values',
                ],
                correctOptionIndex: 1,
                explanation: 'Correlation indicates association; establishing causation requires controlled experiments or causal inference.',
              },
              {
                questionText: 'Which plot is ideal for detecting outliers and comparing quartiles across groups?',
                options: ['Box Plot', 'Pie Chart', 'Radar Chart', 'Donut Chart'],
                correctOptionIndex: 0,
                explanation: 'Box plots visualize median, IQR (Q1-Q3), whiskers, and outlier points.',
              },
            ],
          },
        },
      ],
    },

    {
      title: 'Graphic Design & Brand Identity',
      description:
        'Design stunning brand visuals, social creatives, and modern UI systems — master visual hierarchy, typography, color psychology, and Figma Auto Layout.',
      isPublished: true,
      modules: [
        {
          title: 'Design Principles, Typography & Color Theory',
          order: 0,
          lessons: [],
          quiz: {
            title: 'Design Principles & Color Quiz',
            passingScore: 70,
            questions: [
              {
                questionText: 'In the 60-30-10 color rule, what should the 10% accent color primarily be used for?',
                options: [
                  'Every paragraph of body text',
                  'Key focal points like primary buttons, badges, and highlights',
                  'Page margins only',
                  'Export file compression',
                ],
                correctOptionIndex: 1,
                explanation: 'Reserving the bold accent color for 10% of the canvas keeps calls-to-action unmistakable.',
              },
              {
                questionText: 'What is the minimum WCAG AA contrast ratio recommended for normal body text?',
                options: ['1.5:1', '2.0:1', '4.5:1', '10.0:1'],
                correctOptionIndex: 2,
                explanation: 'WCAG AA specifies at least 4.5:1 contrast for standard body text.',
              },
              {
                questionText: 'How many font families should a typical brand or UI system limit itself to?',
                options: ['1 to 2 complementary families', 'At least 6 different decorative fonts', '12 fonts per page', 'Only monospace fonts'],
                correctOptionIndex: 0,
                explanation: 'Using 1-2 well-paired typefaces keeps layouts cohesive and avoids visual clutter.',
              },
              {
                questionText: 'Which design principle uses intentional empty space to reduce cognitive load and group related elements?',
                options: ['Distortion', 'Whitespace (Negative Space)', 'Saturation', 'Rasterization'],
                correctOptionIndex: 1,
                explanation: 'Generous whitespace improves scannability, focus, and perceived visual polish.',
              },
            ],
          },
        },
        {
          title: 'UI Systems & Vector Design in Figma',
          order: 1,
          lessons: [],
          quiz: {
            title: 'Figma & Vector Design Quiz',
            passingScore: 70,
            questions: [
              {
                questionText: 'Which file format scales infinitely without losing sharpness, making it ideal for logos and icons?',
                options: ['JPG', 'SVG (Vector)', 'BMP', 'GIF'],
                correctOptionIndex: 1,
                explanation: 'SVG uses mathematical paths rather than fixed pixels, keeping edges crisp at any zoom.',
              },
              {
                questionText: 'What does Figma Auto Layout accomplish for UI components?',
                options: [
                  'Automatically adjusts spacing and alignment as text or child elements resize',
                  'Converts vector shapes into MP4 video',
                  'Deletes unused layers randomly',
                  'Locks frame sizes so text overflows',
                ],
                correctOptionIndex: 0,
                explanation: 'Auto Layout enables dynamic, responsive components similar to CSS Flexbox.',
              },
              {
                questionText: 'Why do design teams use Component Variants in Figma?',
                options: [
                  'To bundle states (Default, Hover, Disabled) under one reusable master component',
                  'To export RAW camera photos',
                  'To avoid using colors',
                  'To disable responsive constraints',
                ],
                correctOptionIndex: 0,
                explanation: 'Variants keep related states organized and easy to swap across screens.',
              },
              {
                questionText: 'What spacing base unit is most widely used in modern UI grid systems?',
                options: ['8-point (8px) grid', '13-point prime grid', '37-point grid', '100-point grid'],
                correctOptionIndex: 0,
                explanation: 'An 8px grid (8, 16, 24, 32...) scales cleanly across standard screen densities.',
              },
            ],
          },
        },
      ],
    },

    {
      title: 'Professional Video Editing & Motion Graphics',
      description:
        'Master cinematic storytelling, rhythm and pacing, J/L cuts, keyframe motion graphics, color grading with scopes, audio mastering, and web export specs.',
      isPublished: true,
      modules: [
        {
          title: 'Storytelling, Cuts & Timeline Workflow',
          order: 0,
          lessons: [],
          quiz: {
            title: 'Editing Cuts & Workflow Quiz',
            passingScore: 70,
            questions: [
              {
                questionText: 'In a J-Cut, what happens at the edit point between two clips?',
                options: [
                  'The audio from the NEXT clip starts playing before the video cuts to it',
                  'The video fades completely to black for 5 seconds',
                  'All audio tracks are muted',
                  'The frame rate doubles',
                ],
                correctOptionIndex: 0,
                explanation: 'A J-Cut (audio lead) introduces incoming audio prior to the visual cut for smoother transitions.',
              },
              {
                questionText: 'What is the difference between A-Roll and B-Roll footage?',
                options: [
                  'A-Roll is primary narrative/interview footage; B-Roll is supplemental visual coverage',
                  'A-Roll is audio only; B-Roll is black-and-white only',
                  'A-Roll is exported at 4K; B-Roll is always 240p',
                  'They are identical terms',
                ],
                correctOptionIndex: 0,
                explanation: 'A-Roll carries the main story/speaker while B-Roll illustrates and covers edits visually.',
              },
              {
                questionText: 'Which stage of editing focuses on establishing the raw story sequence before polishing transitions?',
                options: ['Color Grading', 'Assembly / Rough Cut', 'Final Mastering', 'Audio Ducking'],
                correctOptionIndex: 1,
                explanation: 'Editors build the narrative structure first in Assembly/Rough Cut before fine polish.',
              },
              {
                questionText: 'According to Walter Murch’s Rule of Six, what is the single most important reason to make a cut?',
                options: ['Emotion', 'Strict 3D continuity', 'Using flashy transitions', 'Matching file sizes'],
                correctOptionIndex: 0,
                explanation: 'Emotion accounts for 51% of a cut’s effectiveness — audience feeling outweighs minor continuity shifts.',
              },
            ],
          },
        },
        {
          title: 'Color Grading, Audio Mixing & Export Specs',
          order: 1,
          lessons: [],
          quiz: {
            title: 'Color Grading & Mastering Quiz',
            passingScore: 70,
            questions: [
              {
                questionText: 'Which step should ALWAYS be performed first before applying creative color looks or LUTs?',
                options: [
                  'Primary Color Correction (exposure, contrast, white balance)',
                  'Exporting to GIF',
                  'Deleting audio tracks',
                  'Applying heavy film grain',
                ],
                correctOptionIndex: 0,
                explanation: 'Color correction normalizes exposure and white balance across shots before creative grading.',
              },
              {
                questionText: 'What level should primary spoken dialogue typically peak around in a balanced web video mix?',
                options: ['0 dB to +6 dB (clipping)', '-12 dB to -6 dB', '-50 dB', '-80 dB'],
                correctOptionIndex: 1,
                explanation: 'Keeping dialogue between -12 dB and -6 dB preserves clear headroom without distortion.',
              },
              {
                questionText: 'Which container and video codec combination gives the broadest web and mobile browser compatibility?',
                options: ['MP4 with H.264', 'AVI uncompressed', 'MKV with ProRes 4444', 'PSD'],
                correctOptionIndex: 0,
                explanation: 'MP4 (H.264 + AAC) plays natively in virtually every browser and mobile device.',
              },
              {
                questionText: 'Which scope visualizes image brightness (luminance) from left to right across the frame?',
                options: ['Luma Waveform', 'Audio Spectrogram', 'Timeline Marker', 'Keyframes Panel'],
                correctOptionIndex: 0,
                explanation: 'The Luma Waveform plots brightness values (0-100 IRE) corresponding to horizontal positions.',
              },
            ],
          },
        },
      ],
    },
  ];
}

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB:', mongoose.connection.host);

  const admin = await User.findOne({ role: 'admin' });
  if (!admin) {
    throw new Error('No admin user found! Run utils/seedAdmin.js first.');
  }

  const specs = getCourseSeedSpecs();

  for (const spec of specs) {
    let course = await Course.findOne({ title: spec.title });
    if (!course) {
      course = await Course.create({
        title: spec.title,
        description: spec.description,
        isPublished: spec.isPublished,
        createdBy: admin._id,
        modules: [],
      });
      console.log(`+ Created course: "${course.title}"`);
    } else {
      console.log(`~ Found course: "${course.title}"`);
    }

    for (const modSpec of spec.modules) {
      let mod = course.modules.find(
        (m) => m.title.toLowerCase() === modSpec.title.toLowerCase()
      );
      if (!mod) {
        course.modules.push({
          title: modSpec.title,
          order: modSpec.order,
          lessons: modSpec.lessons,
        });
        await course.save();
        mod = course.modules[course.modules.length - 1];
        console.log(`  + Added module: "${mod.title}"`);
      }

      // Quizzes removed for now (create manually via Admin CourseEditor when ready)
    }
  }

  console.log('Done seeding courses and modules (no sample lessons or quizzes).');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
