require('dotenv').config();
const path = require('path');
const fs = require('fs');
const os = require('os');
const mongoose = require('mongoose');
const cloudinary = require('../config/cloudinary');
const Course = require('../models/Course');
const { buildRichPdf } = require('./richPdfBuilder');

const TMP_DIR = path.join(os.tmpdir(), 'elearning-rich-pdfs');

async function makeAndUploadPdf(slug, doc) {
  fs.mkdirSync(TMP_DIR, { recursive: true });
  const tmpPath = path.join(TMP_DIR, `${slug}.pdf`);
  const { pageCount } = buildRichPdf(tmpPath, doc);
  if (pageCount < 3 || pageCount > 4) {
    console.warn(`⚠️  ${slug}.pdf has ${pageCount} pages (target 3-4 pages)`);
  } else {
    console.log(`  📄 Generated ${slug}.pdf (${pageCount} pages)`);
  }

  const res = await cloudinary.uploader.upload(tmpPath, {
    public_id: `elearning/${slug}.pdf`,
    resource_type: 'raw',
    overwrite: true,
  });

  try {
    fs.unlinkSync(tmpPath);
  } catch {}

  return { url: res.secure_url, pageCount };
}

function pdfBlocks(courseTag, title, subtitle, analogy, sections, codeBlock, takeaways) {
  const blocks = [
    { type: 'callout', title: 'Lesson Overview & Intuition', text: analogy },
  ];
  sections.forEach((sec) => blocks.push({ type: 'section', ...sec }));
  if (codeBlock) blocks.push({ type: 'code', ...codeBlock });

  // Add a dedicated Real-World Industry Application & Common Mistakes section to every guide
  blocks.push({
    type: 'section',
    heading: `${sections.length + 1}. Industry Best Practices & Common Pitfalls`,
    paragraphs: [
      `When applying ${title} in real client or production projects, consistency and verification matter more than memorizing isolated shortcuts. Top practitioners build repeatable checklists, test edge cases early, and document assumptions clearly for teammates.`,
      'Before moving to the next lesson, review the common pitfalls below and compare them against your own workflow so your deliverables look polished and hold up under stakeholder review.',
    ],
    bullets: [
      'Pitfall 1 — Skipping fundamentals: Rushing straight into advanced polish without locking structure, schema, or hierarchy causes rework later.',
      'Pitfall 2 — Unverified outputs: Always inspect results across edge cases, real screen sizes, or secondary metrics before final handoff.',
      'Best Practice — Version and organize work: Use clear naming conventions, modular reusable patterns, and clean backups at every milestone.',
    ],
  });

  if (takeaways) blocks.push({ type: 'takeaways', ...takeaways });
  return { courseTag, title, subtitle, blocks };
}

function getCourseBlueprints() {
  return [
    // ═══════════════════════════════════════════════════════════════════════════
    // COURSE 3: DATA ANALYTICS & VISUALIZATION MASTERY
    // ═══════════════════════════════════════════════════════════════════════════
    {
      courseTitle: 'Data Analytics & Visualization Mastery',
      modules: [
        {
          title: 'Data Wrangling with SQL & Pandas',
          order: 0,
          lessons: [
            {
              type: 'pdf',
              slug: 'da-m1-sql-joins-windows',
              title: 'SQL Querying, Joins & Window Functions',
              pdf: pdfBlocks(
                'Data Analytics & Visualization Mastery',
                'SQL Querying, Joins & Window Functions',
                'Module 1 · Lesson 1 — Relational Analytics from Scratch',
                'Think of relational tables like separate sheets in a company workbook: Customers live on one sheet, Orders on another, and Products on a third. SQL is the precision toolkit that filters, joins, and summarizes millions of rows in milliseconds without ever corrupting the source records.',
                [
                  {
                    heading: '1. Execution Order vs Writing Order in SQL',
                    paragraphs: [
                      'Many analysts write SELECT first and assume SQL runs top-to-bottom. In reality, the database engine evaluates FROM and JOIN first to assemble rows, applies WHERE to filter raw rows, groups them via GROUP BY, filters groups using HAVING, computes SELECT expressions, and sorts with ORDER BY last.',
                      'Understanding execution order immediately explains why column aliases created in SELECT cannot be referenced inside WHERE—the WHERE filter has already finished before SELECT runs!',
                    ],
                    bullets: [
                      'FROM / JOIN: Identify source tables and match rows using primary and foreign keys.',
                      'WHERE: Filter individual rows before grouping (e.g., status = "completed").',
                      'GROUP BY / HAVING: Collapse rows into buckets and discard buckets below threshold.',
                      'SELECT / ORDER BY / LIMIT: Project final columns, sort outputs, and cap row count.',
                    ],
                  },
                  {
                    heading: '2. Choosing the Right JOIN Without Losing Data',
                    paragraphs: [
                      'An INNER JOIN keeps only rows that match on both sides—great when every valid order must reference a known customer, but dangerous if you want to spot customers who never placed an order.',
                      'A LEFT JOIN preserves every row from the left table and fills unmatched columns from the right table with NULL. Always verify row counts before and after joining to detect accidental many-to-many multiplication.',
                    ],
                    bullets: [
                      'Use INNER JOIN for strict intersections where orphaned records should be excluded.',
                      'Use LEFT JOIN to audit gaps (e.g., "products with zero sales this quarter").',
                      'Check uniqueness of the join key on at least one side before aggregating revenue.',
                    ],
                  },
                  {
                    heading: '3. Analytical Window Functions (OVER)',
                    paragraphs: [
                      'Unlike GROUP BY, which collapses multiple rows into one summary row per group, window functions compute rankings, running totals, and period-over-period comparisons while keeping every detail row intact.',
                      'Combining PARTITION BY with ORDER BY inside OVER() lets you compute each customer running spend, top-3 products per category, or month-over-month growth in a single readable query.',
                    ],
                    bullets: [
                      'ROW_NUMBER() / DENSE_RANK(): Rank items cleanly within each category partition.',
                      'SUM(revenue) OVER (PARTITION BY region ORDER BY month): Running cumulative revenue.',
                      'LAG(revenue) OVER (ORDER BY month): Pull previous month revenue for MoM % growth.',
                    ],
                  },
                  {
                    heading: '4. Common Pitfalls & Query Performance',
                    paragraphs: [
                      'Avoid SELECT * in production analytics pipelines—selecting only needed columns cuts I/O and protects dashboards from schema drift. Filter date ranges early in CTEs (WITH clauses) before joining large fact tables.',
                    ],
                  },
                ],
                {
                  title: 'Example: Monthly Regional Revenue + MoM Growth with CTE & Window Functions',
                  lines: [
                    'WITH monthly_rev AS (',
                    '  SELECT region,',
                    "         DATE_TRUNC('month', order_date) AS month,",
                    '         SUM(total_amount) AS revenue',
                    '  FROM orders',
                    "  WHERE status = 'completed' AND order_date >= '2026-01-01'",
                    '  GROUP BY 1, 2',
                    ')',
                    'SELECT region, month, revenue,',
                    '       LAG(revenue) OVER (PARTITION BY region ORDER BY month) AS prev_rev,',
                    '       SUM(revenue) OVER (PARTITION BY region ORDER BY month) AS ytd_rev',
                    'FROM monthly_rev;',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'SQL evaluates FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY.',
                    'Always verify join cardinality so a many-to-many join does not double-count revenue.',
                    'Practice: Write a query ranking the top 3 highest-revenue products within each category using DENSE_RANK().',
                  ],
                }
              ),
            },
            {
              type: 'pdf',
              slug: 'da-m1-pandas-cleaning',
              title: 'Cleaning & Transforming Data with Pandas',
              pdf: pdfBlocks(
                'Data Analytics & Visualization Mastery',
                'Cleaning & Transforming Data with Pandas',
                'Module 1 · Lesson 2 — Turning Messy Exports into Reliable Datasets',
                'Real business data is rarely textbook clean: dates arrive in mixed formats, customer names carry trailing spaces, duplicate webhook events inflate totals, and numeric prices arrive as strings with currency symbols. Pandas gives you reproducible, code-first pipelines to audit and clean every flaw.',
                [
                  {
                    heading: '1. First-Pass Data Health Audit',
                    paragraphs: [
                      'Never jump straight into charts without auditing schema health. Every dataset inspection should verify row counts, column data types, null percentages, and duplicate primary keys.',
                      'Running df.info(), df.isna().mean(), and df.describe(include="all") reveals 90% of structural issues in under ten seconds.',
                    ],
                    bullets: [
                      'Check dtypes: numeric columns stored as object/string indicate dirty symbols like "$" or "N/A".',
                      'Check uniqueness: df["order_id"].duplicated().sum() exposes double-counted records.',
                      'Check impossible values: negative quantities, future birthdates, or timestamps before launch.',
                    ],
                  },
                  {
                    heading: '2. Handling Missing Values Strategically',
                    paragraphs: [
                      'Blindly calling df.dropna() can wipe out half your dataset or introduce selection bias if missingness is non-random. Always ask WHY a value is missing before deciding whether to drop, impute, or flag it.',
                    ],
                    bullets: [
                      'Numeric skewed columns (income, order value): impute with median or group median.',
                      'Categorical attributes (country, referral_source): fill with explicit "Unknown" category.',
                      'Critical identifiers (user_id, transaction_id): quarantine or drop after logging count.',
                    ],
                  },
                  {
                    heading: '3. String Normalization, Dates & Type Casting',
                    paragraphs: [
                      'Standardize string categories with .str.strip().str.lower() so "India", "india ", and "INDIA" merge into one clean group. Parse timestamps explicitly using pd.to_datetime(..., errors="coerce") so malformed dates become NaT rather than crashing the script.',
                    ],
                  },
                  {
                    heading: '4. Vectorized Feature Engineering & GroupBy Aggregation',
                    paragraphs: [
                      'Avoid Python for-loops over DataFrame rows—vectorized Pandas operations execute in compiled C/NumPy loops 50-100x faster. Use .assign(), np.where(), and .groupby().agg() to derive net margin, cohort month, and customer lifetime value cleanly.',
                    ],
                  },
                ],
                {
                  title: 'Production Data Cleaning Pipeline in Pandas',
                  lines: [
                    'import pandas as pd',
                    "df = pd.read_csv('raw_orders.csv')",
                    "df = df.drop_duplicates(subset=['order_id']).copy()",
                    "df['region'] = df['region'].fillna('Unknown').str.strip().str.title()",
                    "df['amount'] = pd.to_numeric(df['amount'].astype(str).str.replace('$', ''), errors='coerce')",
                    "df['amount'] = df['amount'].fillna(df['amount'].median())",
                    "df['order_date'] = pd.to_datetime(df['order_date'], errors='coerce')",
                    "summary = df.groupby('region', as_index=False).agg(orders=('order_id','count'), rev=('amount','sum'))",
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Audit dtypes, nulls, and duplicates before any downstream chart or model.',
                    'Prefer vectorized operations and method chaining over row-by-row iterrows() loops.',
                    'Practice: Take a CSV with mixed date formats and duplicate rows, clean it into a reproducible script, and log rows dropped.',
                  ],
                }
              ),
            },
            {
              type: 'text',
              title: 'SQL & Pandas Production Cheat Sheet',
              content: `SQL & PANDAS PRODUCTION CHEAT SHEET
==================================================

1. SQL QUICK PATTERNS
- Deduplicate latest record per user:
  WITH ranked AS (
    SELECT *, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY updated_at DESC) AS rn
    FROM users
  )
  SELECT * FROM ranked WHERE rn = 1;

- Safe division without ZeroDivisionError:
  ROUND(clicks * 100.0 / NULLIF(impressions, 0), 2) AS ctr_pct

2. PANDAS QUICK PATTERNS
- Audit missing % per column:
  (df.isna().mean() * 100).round(2).sort_values(ascending=False)

- Extract cohort month:
  df['cohort_month'] = df['created_at'].dt.to_period('M').astype(str)

- Named aggregations:
  df.groupby('segment').agg(
    customers=('user_id', 'nunique'),
    avg_order=('amount', 'mean'),
    total_rev=('amount', 'sum')
  )

3. GOLDEN RULE
Never overwrite raw source files. Read from raw/, apply deterministic transformations, and write clean outputs to processed/.`,
            },
          ],
        },
        {
          title: 'Exploratory Data Analysis & Dashboards',
          order: 1,
          lessons: [
            {
              type: 'pdf',
              slug: 'da-m2-stats-ab-testing',
              title: 'Descriptive Statistics, Outliers & A/B Testing',
              pdf: pdfBlocks(
                'Data Analytics & Visualization Mastery',
                'Descriptive Statistics, Outliers & A/B Testing',
                'Module 2 · Lesson 1 — Making Statistically Sound Product Decisions',
                'Averages can lie: if 9 users spend $10 and 1 enterprise client spends $10,000, the mean spend is $1,009—a number nobody actually pays! Sound statistics help you describe reality truthfully and prove whether a product change genuinely moved the needle.',
                [
                  {
                    heading: '1. Center & Spread: Mean vs Median, SD vs IQR',
                    paragraphs: [
                      'Always pair a measure of center with a measure of spread. For symmetric distributions, Mean and Standard Deviation work well. For skewed metrics like session duration, order value, or income, always report the Median and Interquartile Range (IQR = Q3 - Q1).',
                      'Reporting only the average hides extreme variance and often misleads stakeholders about typical customer behavior.',
                    ],
                    bullets: [
                      'P50 (Median): 50th percentile—half of observations fall below this value.',
                      'P90 / P99: Essential for latency and SLA monitoring where tail experience matters.',
                      'IQR Rule for Outliers: Flag values below Q1 - 1.5*IQR or above Q3 + 1.5*IQR for inspection.',
                    ],
                  },
                  {
                    heading: '2. Handling Outliers Responsibly',
                    paragraphs: [
                      'An outlier is not automatically an error. A $50,000 B2B order might be your most valuable customer, whereas an age of 999 is clearly a data entry bug. Investigate outliers before capping (winsorizing) or excluding them.',
                    ],
                  },
                  {
                    heading: '3. Correlation vs Causation',
                    paragraphs: [
                      'Pearson r measures linear correlation (-1 to +1), while Spearman rank correlation captures monotonic relationships even with skew. Neither proves causation: ice cream sales and drowning incidents correlate strongly because summer heat drives both (confounding variable).',
                    ],
                  },
                  {
                    heading: '4. Designing Reliable A/B Tests',
                    paragraphs: [
                      'Randomized A/B testing isolates causal impact by splitting users randomly into Control (A) and Treatment (B). Define your primary success metric, minimum detectable effect, and sample size BEFORE launching—never peek early and stop the test as soon as p < 0.05.',
                    ],
                    bullets: [
                      'Null Hypothesis (H0): Variant B produces the same conversion rate as Variant A.',
                      'p-value < 0.05: Strong evidence against H0, assuming proper sample size & randomization.',
                      'Guardrail Metrics: Monitor page load time and bounce rate alongside conversion.',
                    ],
                  },
                ],
                {
                  title: 'Quick Python Outlier & Two-Sample Z/T Test Check',
                  lines: [
                    'import numpy as np',
                    'q1, q3 = np.percentile(orders, [25, 75])',
                    'iqr = q3 - q1',
                    'upper_fence = q3 + 1.5 * iqr',
                    "print(f'Median: {np.median(orders):.2f}, IQR: {iqr:.2f}, Upper Fence: {upper_fence:.2f}')",
                    '',
                    'from scipy import stats',
                    't_stat, p_val = stats.ttest_ind(group_b, group_a, equal_var=False)',
                    "print(f'p-value: {p_val:.4f} -> Significant: {p_val < 0.05}')",
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Use Median + IQR for skewed business metrics and check P95/P99 for performance data.',
                    'Separate data bugs from genuine high-value outliers before filtering.',
                    'Practice: Calculate median, IQR, and run an A/B significance test on two sample conversion arrays.',
                  ],
                }
              ),
            },
            {
              type: 'pdf',
              slug: 'da-m2-kpi-dashboards',
              title: 'Designing Executive KPI Dashboards',
              pdf: pdfBlocks(
                'Data Analytics & Visualization Mastery',
                'Designing Executive KPI Dashboards',
                'Module 2 · Lesson 2 — Visual Hierarchy & Decision-Driven BI',
                'A great dashboard answers a stakeholder’s biggest question within 5 seconds—without requiring a 10-minute tour. A cluttered dashboard crammed with 18 rainbow pie charts creates confusion instead of clarity.',
                [
                  {
                    heading: '1. Start with Decisions, Not Charts',
                    paragraphs: [
                      'Before opening Power BI, Tableau, or Metabase, interview stakeholders to list the top 3 decisions they make weekly. Every KPI card and chart on the canvas must directly inform one of those decisions.',
                    ],
                    bullets: [
                      'Executive View: High-level North Star KPIs, trend vs target, and regional breakdown.',
                      'Operational View: Daily bottlenecks, SLA breaches, and actionable drill-down tables.',
                      'Always pair raw numbers with context: "+12.4% vs last month" beats "$42,000" alone.',
                    ],
                  },
                  {
                    heading: '2. Layout Grid & Pre-Attentive Attributes',
                    paragraphs: [
                      'Readers scan screens in an F-pattern or Z-pattern starting at the top-left. Place headline KPI cards across the top row, primary trend charts in the middle, and granular breakdown tables at the bottom.',
                      'Use muted grays for baseline data and reserve bright accent colors strictly for alerts, targets, or the focal series.',
                    ],
                  },
                  {
                    heading: '3. Avoiding Common Visualization Traps',
                    paragraphs: [
                      'Never use 3D charts, dual Y-axes with mismatched scales, or pie charts with more than 4 slices. Always start bar chart axes at zero so visual bar lengths stay proportional to actual values.',
                    ],
                    bullets: [
                      'Truncated bar axes exaggerate tiny 2% differences into looking like 300% jumps.',
                      'Replace 10-slice pie charts with sorted horizontal bar charts for instant comparison.',
                      'Format large numbers cleanly ($1.42M instead of $1,423,891.22).',
                    ],
                  },
                  {
                    heading: '4. Interactivity, Filters & Documentation',
                    paragraphs: [
                      'Provide clear global filters (Date Range, Region, Product Line) at the top or left edge, display the "Data Last Refreshed" timestamp visibly, and add concise metric definitions in tooltips so everyone agrees on how Churn or Retention is calculated.',
                    ],
                  },
                ],
                {
                  title: 'Recommended 3-Row Executive Dashboard Wireframe',
                  lines: [
                    '+-------------------------------------------------------------------+',
                    '| [Filter: Last 90 Days v] [Region: All v]   Last Sync: Today 08:00 |',
                    '+-----------------+-----------------+-----------------+-------------+',
                    '| Revenue: $1.42M | Active: 18,420  | Retention: 84%  | NPS: +52    |',
                    '| (+11.2% MoM)    | (+6.4% MoM)     | (+1.8 pts)      | (Target 50) |',
                    '+-----------------------------------+-------------------------------+',
                    '| Daily Revenue Trend (Line Chart)  | Revenue by Category (H-Bar)   |',
                    '+-----------------------------------+-------------------------------+',
                    '| Top Performing Campaigns / Region Drill-Down Table                |',
                    '+-------------------------------------------------------------------+',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Every KPI card needs a comparison benchmark (prior period or target goal).',
                    'Follow top-left F-pattern hierarchy: KPIs -> Trends -> Detailed Tables.',
                    'Practice: Sketch a 3-row KPI dashboard wireframe for an online course platform.',
                  ],
                }
              ),
            },
            {
              type: 'text',
              title: 'Chart Selection & Storytelling Playbook',
              content: `CHART SELECTION & STORYTELLING PLAYBOOK
==================================================

1. PICKING THE RIGHT VISUALIZATION
- Change over time -> Line Chart (keep lines <= 4; label lines directly if possible).
- Ranking / Category comparison -> Sorted Horizontal Bar Chart.
- Distribution / Spread -> Histogram or Box Plot.
- Correlation between two continuous metrics -> Scatter Plot (+ trend line).
- Funnel / Drop-off stages -> Horizontal Funnel Bar Chart with conversion % between steps.

2. DATA STORYTELLING FORMULA (SO WHAT -> NOW WHAT)
- Observation: "Course completion dropped from 68% to 51% in Week 3."
- Diagnosis: "72% of drop-offs occurred right after Lesson 4, which lacks an interactive exercise."
- Recommendation: "Add a 5-minute guided walkthrough and short checkpoint before Lesson 4."

3. ACCESSIBILITY CHECK
Use colorblind-safe palettes (Okabe-Ito or Viridis) and pair color with text icons (+ / -) so red/green distinctions remain clear to all readers.`,
            },
          ],
        },
        {
          title: 'Business Intelligence & Reporting Automation',
          order: 2,
          lessons: [
            {
              type: 'pdf',
              slug: 'da-m3-star-schema-dax',
              title: 'Data Modeling, Star Schemas & DAX Basics',
              pdf: pdfBlocks(
                'Data Analytics & Visualization Mastery',
                'Data Modeling, Star Schemas & DAX Basics',
                'Module 3 · Lesson 1 — Structuring Warehouse Models for Fast BI',
                'Loading one giant 80-column flat CSV into a BI tool feels easy at first, until reports slow to a crawl and totals break across tables. Star schemas solve this cleanly by separating measurable events (Facts) from descriptive context (Dimensions).',
                [
                  {
                    heading: '1. Fact Tables vs Dimension Tables',
                    paragraphs: [
                      'Fact tables store numeric measurements of business events (orders, clicks, enrollments) alongside foreign keys and timestamps—they are narrow and very tall (millions of rows).',
                      'Dimension tables store descriptive attributes (Customers, Courses, Dates, Regions)—they are wider with text labels and much shorter, connected to facts via clean 1-to-Many relationships.',
                    ],
                    bullets: [
                      'Fact examples: fact_enrollments, fact_orders, fact_quiz_attempts.',
                      'Dimension examples: dim_students, dim_courses, dim_date (calendar table).',
                      'Avoid bi-directional filtering by default; keep filters flowing cleanly from Dimension -> Fact.',
                    ],
                  },
                  {
                    heading: '2. Why Every BI Model Needs a Dedicated Date Table',
                    paragraphs: [
                      'Never rely solely on raw transaction timestamps for time-intelligence comparisons. A dedicated dim_date table with continuous calendar dates lets you compute Year-to-Date (YTD), Quarter-over-Quarter, and Fiscal Period rollups reliably even on days with zero sales.',
                    ],
                  },
                  {
                    heading: '3. Explicit Measures & Filter Context (DAX / BI Formulas)',
                    paragraphs: [
                      'Write explicit reusable measures (e.g., Total Revenue = SUM(fact_orders[amount])) instead of dragging raw columns into visuals. Explicit measures respect filter context dynamically across any slice—country, month, or course category.',
                    ],
                  },
                  {
                    heading: '4. Avoiding Many-to-Many Ambiguity',
                    paragraphs: [
                      'If two fact tables share a dimension (e.g., Sales Targets and Actual Sales both filter by Month and Region), link BOTH fact tables to shared conformed dimensions rather than directly joining the two fact tables together.',
                    ],
                  },
                ],
                {
                  title: 'Core Star Schema & BI Measure Patterns',
                  lines: [
                    '          [dim_courses]       [dim_date]',
                    '               | 1               | 1',
                    '               v *               v *',
                    '  [dim_students] 1 ---> * [fact_enrollments]',
                    '',
                    '-- Reusable BI Measures (DAX style):',
                    'Total Enrollments := COUNTROWS(fact_enrollments)',
                    'Completed Lessons := SUM(fact_enrollments[lessons_done])',
                    'Completion Rate % := DIVIDE([Completed Lessons], SUM(fact_enrollments[total_lessons]), 0)',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Separate quantitative Fact tables from descriptive Dimension tables in a Star Schema.',
                    'Always connect multiple fact tables through shared Conformed Dimensions (like dim_date).',
                    'Practice: Design a 4-table star schema for tracking student course enrollments and quiz scores.',
                  ],
                }
              ),
            },
            {
              type: 'pdf',
              slug: 'da-m3-etl-data-quality',
              title: 'Automated ETL Pipelines & Data Quality Checks',
              pdf: pdfBlocks(
                'Data Analytics & Visualization Mastery',
                'Automated ETL Pipelines & Data Quality Checks',
                'Module 3 · Lesson 2 — Building Trustworthy Scheduled Pipelines',
                'Manually exporting CSVs every Monday morning does not scale and invites human copy-paste errors. Automated ETL (Extract, Transform, Load) pipelines paired with automated data quality gates guarantee your dashboards stay fresh and accurate while you sleep.',
                [
                  {
                    heading: '1. ETL vs ELT in Modern Analytics',
                    paragraphs: [
                      'Traditional ETL transforms raw data on an intermediate Python/Spark server before loading into a relational database. Modern cloud ELT loads raw extracts straight into the warehouse first and transforms them inside SQL (e.g., dbt models) where compute scales elastically.',
                    ],
                    bullets: [
                      'Extract: Pull incrementally via updated_at watermarks rather than reloading full history hourly.',
                      'Transform: Clean types, deduplicate keys, join dimensions, and build business-ready mart tables.',
                      'Load: Use idempotent UPSERT / MERGE patterns so re-running a failed job never creates duplicates.',
                    ],
                  },
                  {
                    heading: '2. Four Essential Automated Data Quality Tests',
                    paragraphs: [
                      'Treat analytics transformations like software: add automated assertions before exposing tables to executive dashboards.',
                    ],
                    bullets: [
                      'Not Null: Primary keys and critical timestamps must never be NULL.',
                      'Uniqueness: Primary keys (order_id, enrollment_id) must have zero duplicates.',
                      'Referential Integrity: Every foreign key in a fact table must exist in its parent dimension.',
                      'Freshness & Volume Anomaly: Alert if row count drops >30% compared to the 7-day rolling average.',
                    ],
                  },
                  {
                    heading: '3. Logging, Alerting & Idempotency',
                    paragraphs: [
                      'When an automated pipeline fails at 3 AM, clear logs and Slack/email alerts should tell the on-call analyst which step failed, how many rows processed, and allow safe one-click re-runs without side effects.',
                    ],
                  },
                ],
                {
                  title: 'Idempotent Pipeline & Quality Assertion Example (Python)',
                  lines: [
                    'def validate_mart(df):',
                    "    assert df['enrollment_id'].notna().all(), 'Null enrollment_id found!'",
                    "    assert df['enrollment_id'].is_unique, 'Duplicate enrollment_id found!'",
                    "    assert (df['progress_pct'].between(0, 100)).all(), 'Invalid progress %!'",
                    "    assert len(df) > 0, 'Empty dataset — aborting publish!'",
                    "    print(f'Quality checks passed for {len(df)} rows.')",
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Design pipelines to be incremental and idempotent so retries never duplicate data.',
                    'Gate dashboard refreshes behind Not-Null, Uniqueness, Integrity, and Freshness checks.',
                    'Practice: Write a 4-assertion Python validation function for an orders reporting table.',
                  ],
                }
              ),
            },
            {
              type: 'text',
              title: 'Stakeholder Presentation & KPI Review Checklist',
              content: `STAKEHOLDER PRESENTATION & KPI REVIEW CHECKLIST
==================================================

BEFORE SHARING ANY REPORT:
[ ] Do totals reconcile against the finance/source-of-truth ledger?
[ ] Are all date ranges, timezones (e.g., IST/UTC), and filters clearly labeled?
[ ] Are definitions for Active Users, Churn, and Conversion documented?
[ ] Have missing values or edge cases been verified?

DURING THE STAKEHOLDER WALKTHROUGH:
1. Lead with the 1-sentence Headline Insight ("Signups rose 18%, driven by organic search").
2. Show the supporting visual evidence with clear annotations.
3. Highlight risks or caveats transparently (e.g., "Data excludes last 4 hours of sync").
4. Close with 2 concrete, measurable next steps and an owner for each.`,
            },
          ],
        },
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // COURSE 4: GRAPHIC DESIGN & BRAND IDENTITY
    // ═══════════════════════════════════════════════════════════════════════════
    {
      courseTitle: 'Graphic Design & Brand Identity',
      modules: [
        {
          title: 'Design Principles, Typography & Color Theory',
          order: 0,
          lessons: [
            {
              type: 'pdf',
              slug: 'gd-m1-hierarchy-grids',
              title: 'Visual Hierarchy, Grids & Composition',
              pdf: pdfBlocks(
                'Graphic Design & Brand Identity',
                'Visual Hierarchy, Grids & Composition',
                'Module 1 · Lesson 1 — Directing Viewer Attention Intentionally',
                'Great design is not decoration—it is visual communication. If every element on a poster or web screen shouts at the same volume, the viewer reads nothing. Visual hierarchy and layout grids guide the eye effortlessly from headline to action.',
                [
                  {
                    heading: '1. The Five Levers of Visual Hierarchy',
                    paragraphs: [
                      'Designers control reading order through deliberate contrast across size, weight, color, proximity, and alignment. Changing just two levers—making a headline 2.5x larger than body text and giving it generous breathing room—instantly transforms a cluttered layout.',
                    ],
                    bullets: [
                      'Scale & Weight: Primary headlines lead clearly; captions stay light and compact.',
                      'Proximity (Gestalt): Group related labels close together and separate distinct sections.',
                      'Whitespace: Empty space is an active design tool that elevates clarity and premium feel.',
                    ],
                  },
                  {
                    heading: '2. Layout Grids & the 8-Point Spacing System',
                    paragraphs: [
                      'Professional posters, editorial spreads, and digital interfaces align cleanly to underlying column grids (typically 12 columns on desktop, 4 on mobile) and a consistent spacing scale built on multiples of 8px (8, 16, 24, 32, 48, 64).',
                      'Consistent alignment eliminates visual jitter and creates an immediate sense of craftsmanship even before adding color or imagery.',
                    ],
                  },
                  {
                    heading: '3. Balance: Symmetrical vs Asymmetrical Composition',
                    paragraphs: [
                      'Symmetrical layouts feel formal, stable, and ceremonial—great for invitations or luxury marks. Asymmetrical layouts balance a bold image on one side with crisp typography and whitespace on the other, creating modern editorial energy.',
                    ],
                  },
                  {
                    heading: '4. Focal Point & Eye Flow Audit',
                    paragraphs: [
                      'Use the "Squint Test": step back or blur your eyes while looking at your composition. You should immediately spot one clear primary focal point, followed by a secondary grouping, with zero competing clutter.',
                    ],
                  },
                ],
                {
                  title: '8-Point Spacing & Type Scale Reference',
                  lines: [
                    'Spacing Tokens:  xs=4px | sm=8px | md=16px | lg=24px | xl=32px | 2xl=48px',
                    'Desktop Grid:    12 columns | 24px gutter | 64px outer margin',
                    'Type Scale (1.25 Major Third):',
                    '  Caption:  12px   | Body: 16px (line-height 1.5)',
                    '  H3:       20px   | H2:   25px   | H1: 32-48px (bold)',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Establish clear primary, secondary, and tertiary levels before adding colors or effects.',
                    'Snap margins and element gaps to an 8px scale and a structured column grid.',
                    'Practice: Redesign a plain event flyer using only black, white, one font family, and strict hierarchy.',
                  ],
                }
              ),
            },
            {
              type: 'pdf',
              slug: 'gd-m1-color-typography',
              title: 'Color Psychology, Contrast & Typography Pairing',
              pdf: pdfBlocks(
                'Graphic Design & Brand Identity',
                'Color Psychology, Contrast & Typography Pairing',
                'Module 1 · Lesson 2 — Building Cohesive, Accessible Brand Palettes',
                'Color sets emotional tone in milliseconds, while typography gives a brand its speaking voice. Mastering color harmony, WCAG accessibility contrast, and disciplined font pairing separates amateur templates from memorable brand systems.',
                [
                  {
                    heading: '1. Color Psychology & The 60-30-10 Rule',
                    paragraphs: [
                      'Different hues evoke distinct cultural and emotional associations: deep blues project trust and engineering rigor, warm oranges signal creativity and momentum, emerald greens communicate growth, and high-contrast neutrals signal luxury.',
                      'Apply the 60-30-10 rule: 60% clean dominant background, 30% supporting surface or secondary brand tone, and 10% vivid accent reserved strictly for focal CTAs and badges.',
                    ],
                  },
                  {
                    heading: '2. Contrast & Accessibility (WCAG AA / AAA)',
                    paragraphs: [
                      'Low-contrast light-gray text on white backgrounds ruins readability on real screens and excludes users with visual impairments. Always verify contrast ratios programmatically.',
                    ],
                    bullets: [
                      'Normal body text (<18pt): Minimum 4.5:1 contrast ratio (WCAG AA).',
                      'Large headings (>=18pt bold or 24pt regular): Minimum 3.0:1 contrast ratio.',
                      'Never rely on color alone for status—pair red/green indicators with icons or labels.',
                    ],
                  },
                  {
                    heading: '3. Disciplined Typography Pairing',
                    paragraphs: [
                      'Stick to 1 or at most 2 font families per brand system. Pair an expressive Display or Serif heading font with a neutral, highly legible Sans-Serif body font (e.g., Outfit + Inter, or Playfair Display + Source Sans).',
                    ],
                    bullets: [
                      'Keep body line length between 50 and 75 characters for comfortable reading.',
                      'Set body line-height to 1.45-1.6, and tighten large headline line-height to 1.1-1.2.',
                      'Use negative letter-spacing (-0.02em) sparingly on oversized display headings.',
                    ],
                  },
                ],
                {
                  title: 'Example Accessible Dark & Light Brand Token Pairings',
                  lines: [
                    'Light Surface Theme:',
                    '  Canvas (60%): #F8FAFC  | Card (30%): #FFFFFF  | Accent (10%): #2563EB',
                    '  Text Primary: #0F172A (Contrast 16.5:1) | Muted: #475569 (7.5:1)',
                    '',
                    'Dark Surface Theme:',
                    '  Canvas (60%): #0B1120  | Card (30%): #1E293B  | Accent (10%): #38BDF8',
                    '  Text Primary: #F8FAFC (Contrast 15.8:1) | Muted: #94A3B8 (6.2:1)',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Reserve bold accent hues for 10% of the layout so important actions pop immediately.',
                    'Verify >= 4.5:1 contrast on all body copy and form labels.',
                    'Practice: Build a 5-swatch palette + 2-font pairing moodboard for a modern fintech or EdTech brand.',
                  ],
                }
              ),
            },
            {
              type: 'text',
              title: '60-30-10 Brand Color & Accessibility Checklist',
              content: `60-30-10 COLOR & ACCESSIBILITY CHECKLIST
==================================================

1. PALETTE BALANCE
[ ] 60% Neutral Background (clean light or deep dark canvas)
[ ] 30% Surface / Cards / Secondary Panels
[ ] 10% Accent Color (primary buttons, active links, key badges)

2. READABILITY & CONTRAST
[ ] Body text meets >= 4.5:1 contrast against its immediate background.
[ ] Input placeholders and table headers are clearly legible (avoid pale gray on white!).
[ ] Buttons have distinct hover, active, and disabled states.

3. TYPOGRAPHY POLISH
[ ] Maximum of 2 font families across the project.
[ ] Clear scale jump between H1, H2, H3, and Body text.
[ ] Body paragraphs capped around 65 characters wide for effortless scanning.`,
            },
          ],
        },
        {
          title: 'UI Systems & Vector Design in Figma',
          order: 1,
          lessons: [
            {
              type: 'pdf',
              slug: 'gd-m2-figma-autolayout',
              title: 'Figma Frames, Auto Layout & Responsive Grids',
              pdf: pdfBlocks(
                'Graphic Design & Brand Identity',
                'Figma Frames, Auto Layout & Responsive Grids',
                'Module 2 · Lesson 1 — Designing Responsive Layouts Like a Product Team',
                'Static artboards break the moment real copy replaces "Lorem ipsum". Figma Frames and Auto Layout behave just like CSS Flexbox, ensuring buttons, cards, and navigation bars adapt cleanly across desktop, tablet, and mobile screens.',
                [
                  {
                    heading: '1. Frames vs Groups in Figma',
                    paragraphs: [
                      'Groups are merely temporary selection folders with no independent layout rules. Frames are true containers capable of holding background fills, clipping overflow, defining layout grids, and applying Auto Layout.',
                      'Always use Frames (shortcut F) for screens, cards, navbars, and reusable UI blocks.',
                    ],
                  },
                  {
                    heading: '2. Mastering Auto Layout (Padding, Gap & Resizing)',
                    paragraphs: [
                      'Adding Auto Layout (Shift + A) lets you specify horizontal or vertical flow, inner padding, and exact spacing between children. Set resizing modes thoughtfully:',
                    ],
                    bullets: [
                      'Hug Contents: Ideal for buttons and tags that expand or shrink to match their label.',
                      'Fill Container: Essential for card text and input fields so they stretch cleanly inside responsive cards.',
                      'Fixed Width/Height: Reserve for avatars, icons, and sidebar columns.',
                    ],
                  },
                  {
                    heading: '3. Constraints & Responsive Breakpoint Testing',
                    paragraphs: [
                      'Set Layout Grids (e.g., 12-column desktop 1440px, 4-column mobile 375px) on top-level frames and verify resizing by dragging the frame edge horizontally before handing specs to engineers.',
                    ],
                  },
                  {
                    heading: '4. Clean Layer Naming & Handoff Hygiene',
                    paragraphs: [
                      'Rename frames semantically (CourseCard, Navbar, PrimaryButton) instead of leaving Frame 482. Engineers inspecting Dev Mode rely on clear structure and consistent spacing tokens.',
                    ],
                  },
                ],
                {
                  title: 'Auto Layout Card Anatomy Example',
                  lines: [
                    'CourseCard [Frame | Vertical Auto Layout | Fill #FFFFFF | Radius 12 | Gap 12]',
                    '  |-- Thumbnail [Fixed Height 170px | Fill Container Width | Image Fill]',
                    '  |-- ContentBody [Vertical Auto Layout | Padding 16 | Gap 8 | Fill Width]',
                    '  |     |-- CategoryBadge [Horizontal Auto Layout | Hug Width & Height]',
                    '  |     |-- CourseTitle [Text | Fill Container Width]',
                    '  |     |-- CourseDesc  [Text | Fill Container Width]',
                    '  |-- ActionBtn [Horizontal Auto Layout | Fill Width | Height 42px]',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Use Frames instead of Groups for every screen, card, and component container.',
                    'Combine Hug Contents (buttons/badges) with Fill Container (cards/text) for responsive UIs.',
                    'Practice: Build a responsive Course Card component in Figma that adapts cleanly from 320px to 460px.',
                  ],
                }
              ),
            },
            {
              type: 'pdf',
              slug: 'gd-m2-design-tokens-components',
              title: 'Design Tokens, Components & Variants',
              pdf: pdfBlocks(
                'Graphic Design & Brand Identity',
                'Design Tokens, Components & Variants',
                'Module 2 · Lesson 2 — Scaling Visual Systems Across 50+ Screens',
                'Updating a primary button color manually on 40 separate screens is painful and error-prone. Components and Design Tokens let you edit one master definition and propagate updates everywhere instantaneously.',
                [
                  {
                    heading: '1. Main Components & Reusable Instances',
                    paragraphs: [
                      'Turn recurring UI patterns (buttons, inputs, navbars, badges, modals) into Main Components (Ctrl+Alt+K). Place Instances across your designs so layout changes stay synced while letting each instance override text labels or icons.',
                    ],
                  },
                  {
                    heading: '2. Component Properties & Variants',
                    paragraphs: [
                      'Instead of creating 12 separate button components, combine them into one Button Component Set with Variants:',
                    ],
                    bullets: [
                      'Type: Primary, Secondary, Outline, Danger',
                      'Size: Small, Medium, Large',
                      'State: Default, Hover, Disabled, Loading',
                      'Boolean Props: showLeftIcon, showRightIcon for clean toggling.',
                    ],
                  },
                  {
                    heading: '3. Design Tokens & Variables',
                    paragraphs: [
                      'Store colors, spacing, and typography as named semantic variables (e.g., color/bg/surface, color/text/primary, color/accent/brand) rather than raw hex codes. Semantic tokens enable instant Dark/Light mode switching and effortless rebranding.',
                    ],
                  },
                ],
                {
                  title: 'Semantic Token Naming Convention',
                  lines: [
                    'Primitive Palette:   blue-600: #2563EB  |  slate-900: #0F172A  |  slate-50: #F8FAFC',
                    'Semantic Tokens:',
                    '  bg-canvas      -> {slate-50} (Light)  / {slate-950} (Dark)',
                    '  text-primary   -> {slate-900} (Light) / {slate-50} (Dark)',
                    '  action-primary -> {blue-600}',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Build a single master Component with Variants instead of duplicating disconnected frames.',
                    'Use semantic token names (text-primary, bg-surface) over raw hex values.',
                    'Practice: Create a Button Component Set with 3 variants (Primary, Outline, Danger) and 2 states.',
                  ],
                }
              ),
            },
            {
              type: 'text',
              title: 'Vector vs Raster Export Specifications',
              content: `VECTOR vs RASTER EXPORT SPECIFICATIONS
==================================================

1. VECTOR ASSETS (SVG / PDF)
- Use for: Logos, UI icons, geometric badges, charts, and line illustrations.
- Why: Infinite crispness on Retina/4K displays + tiny file sizes.
- Figma Export Tip: Outline strokes if needed, flatten unnecessary boolean groups, export as SVG.

2. RASTER ASSETS (PNG / WebP / JPG)
- Use for: Photography, 3D renders, complex gradients/textures, course cover thumbnails.
- Recommended Exports:
  * Web Course Thumbnails: 1200x675 px (16:9), WebP or PNG (< 300 KB).
  * Social Posts (Instagram/LinkedIn): 1080x1350 px (4:5 portrait) or 1200x627 px.
  * Print Posters / Flyers: 300 DPI, CMYK color profile, 3mm bleed margin, PDF/X-1a.`,
            },
          ],
        },
        {
          title: 'Brand Identity Systems & Portfolio Case Studies',
          order: 2,
          lessons: [
            {
              type: 'pdf',
              slug: 'gd-m3-logo-brand-guidelines',
              title: 'Logo Construction, Wordmarks & Brand Guidelines',
              pdf: pdfBlocks(
                'Graphic Design & Brand Identity',
                'Logo Construction, Wordmarks & Brand Guidelines',
                'Module 3 · Lesson 1 — Crafting Timeless Marks & Brand Books',
                'A logo is not a brand—it is the signature on the brand’s story. A strong mark works equally well at 16px in a browser favicon, embroidered on a shirt, or displayed on a highway billboard.',
                [
                  {
                    heading: '1. Types of Brand Marks',
                    paragraphs: [
                      'Choose a logo category aligned with the company stage and memorability goals:',
                    ],
                    bullets: [
                      'Wordmark: Stylized typography (Google, Stripe)—strong when the brand name is distinctive.',
                      'Lettermark / Monogram: Initials (IBM, NASA)—great for long multi-word names.',
                      'Pictorial / Abstract Mark: Iconic symbol (Apple, Slack)—scalable across app icons and avatars.',
                      'Combination Mark: Symbol paired with wordmark—versatile for growing startups.',
                    ],
                  },
                  {
                    heading: '2. Simplicity, Scalability & Black-and-White First',
                    paragraphs: [
                      'Always sketch and refine your logo in pure black and white first. If a mark relies on drop shadows, complex gradients, or thin 1px hairlines to look good, it will fail at small favicon sizes and single-color print.',
                    ],
                  },
                  {
                    heading: '3. Writing a Professional Brand Guidelines Document',
                    paragraphs: [
                      'Deliverables for any real brand identity project should include a concise Brand Book covering logo clear-space rules, minimum sizes, misuse examples ("do not stretch or recolor"), official color values (HEX, RGB, CMYK), typography hierarchy, and imagery direction.',
                    ],
                  },
                ],
                {
                  title: 'Brand Guidelines Checklist (Standard Client Deliverable)',
                  lines: [
                    '01. Brand Mission & Voice Summary',
                    '02. Primary Logo, Horizontal Lockup, & Standalone Icon',
                    '03. Clear Space (e.g., 1x height of icon) & Minimum Size (24px digital)',
                    '04. Logo Misuse Rules (No stretching, no low-contrast backgrounds)',
                    '05. Color Palette (HEX / RGB / CMYK) & Typography Hierarchy',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Design logos in pure monochrome first to prove the silhouette works at any size.',
                    'Package every brand identity project with clear-space, palette, and typography rules.',
                    'Practice: Design a combination mark + 1-page Brand Guidelines sheet for a fictional AI startup.',
                  ],
                }
              ),
            },
            {
              type: 'pdf',
              slug: 'gd-m3-packaging-print-social',
              title: 'Packaging, Print Prep & Social Media Systems',
              pdf: pdfBlocks(
                'Graphic Design & Brand Identity',
                'Packaging, Print Prep & Social Media Systems',
                'Module 3 · Lesson 2 — Extending Brands Across Physical & Digital Touchpoints',
                'Once the logo and colors exist, the real test begins: keeping a brand unmistakable across an Instagram carousel, a YouTube thumbnail, a product box, and a conference banner without making every piece look identical.',
                [
                  {
                    heading: '1. Modular Social Media Design Systems',
                    paragraphs: [
                      'Build reusable template families rather than designing one-off posts from scratch. Define 4 core post archetypes—Announcement, Educational Carousel, Quote/Testimonial, and Product Feature—sharing consistent header badges, margins, and typography.',
                      'Plan safe margins across Instagram (4:5 portrait 1080x1350), LinkedIn (1200x627), and YouTube Thumbnails (1280x720) so automated platform crops or timestamps never cover critical headlines.',
                    ],
                    bullets: [
                      'Carousels: Place a visual continuation cue (arrow or progress indicator) across slide edges.',
                      'Thumbnails: Keep text to 2-4 high-contrast words paired with an expressive focal subject.',
                      'Series Consistency: Lock header badge placement and grid columns across every template.',
                    ],
                  },
                  {
                    heading: '2. Print Production Essentials (CMYK, Bleed & Safe Zone)',
                    paragraphs: [
                      'Screens emit RGB light; printers deposit CMYK ink. Converting bright neon RGB greens straight to print produces dull muddy tones unless calibrated early.',
                    ],
                    bullets: [
                      'Resolution: Always design print files at 300 DPI at physical dimensions.',
                      'Bleed (3mm / 0.125 in): Extend background colors past the trim edge to prevent white slivers.',
                      'Safe Margin: Keep vital text and logos at least 5-8mm inside the cut line.',
                    ],
                  },
                  {
                    heading: '3. Packaging Die-Lines, Folds & Tactile Finishes',
                    paragraphs: [
                      'When designing physical boxes, labels, or sleeves, request the vendor die-line PDF first and place cut lines, crease folds, and glue flaps on a locked non-printing layer above your artwork.',
                      'Specify special finishes like spot UV gloss, foil stamping, or matte lamination as clean spot-color vector layers so print shops separate plates accurately.',
                    ],
                  },
                  {
                    heading: '4. Presenting Concepts with Realistic Mockups',
                    paragraphs: [
                      'Clients struggle to visualize flat rectangles. Present brand identities applied to realistic business cards, mobile app screens, packaging sleeves, and storefront signage to communicate real-world impact clearly.',
                    ],
                  },
                ],
                {
                  title: 'Digital vs Print Pre-Flight Check',
                  lines: [
                    'DIGITAL: RGB / sRGB | 72-144 DPI | Export @1x / @2x PNG, WebP, SVG',
                    'PRINT:   CMYK       | 300 DPI    | 3mm Bleed + Crop Marks | Outlined Fonts | PDF/X',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Create reusable template families for social media so brand consistency scales fast.',
                    'Set CMYK, 300 DPI, and 3mm bleed from day one on every physical print project.',
                    'Practice: Build a 3-slide educational carousel template using a shared grid and accent palette.',
                  ],
                }
              ),
            },
            {
              type: 'text',
              title: 'Client Brand Handoff & Portfolio Guide',
              content: `CLIENT BRAND HANDOFF & PORTFOLIO GUIDE
==================================================

1. CLEAN CLIENT DELIVERY FOLDER STRUCTURE
/Brand_Name_Delivery
  /01_Logos
    /SVG (Primary_Dark, Primary_Light, Icon_Only)
    /PNG (@1x, @2x transparent backgrounds)
  /02_Typography (Font license links & weights)
  /03_Brand_Guidelines.pdf
  /04_Social_Templates (Figma / Canva links)

2. WRITING A PORTFOLIO CASE STUDY THAT WINS INTERVIEWS
Do not just drop 6 pretty screenshots. Tell a 4-part story:
- Problem: What did the client or user struggle with?
- Research & Exploration: Show 2-3 early sketches or rejected directions and WHY you pivoted.
- Solution: Present the final system (logo grid, tokens, UI screens, real mockups).
- Outcome: Share measurable results (e.g., "+35% landing page clarity score" or faster campaign production).`,
            },
          ],
        },
      ],
    },

    // ═══════════════════════════════════════════════════════════════════════════
    // COURSE 5: PROFESSIONAL VIDEO EDITING & MOTION GRAPHICS
    // ═══════════════════════════════════════════════════════════════════════════
    {
      courseTitle: 'Professional Video Editing & Motion Graphics',
      modules: [
        {
          title: 'Storytelling, Cuts & Timeline Workflow',
          order: 0,
          lessons: [
            {
              type: 'pdf',
              slug: 've-m1-workflow-roughcut',
              title: 'Media Organization, Assembly & Rough Cut Mastery',
              pdf: pdfBlocks(
                'Professional Video Editing & Motion Graphics',
                'Media Organization, Assembly & Rough Cut Mastery',
                'Module 1 · Lesson 1 — Building Fast, Chaos-Free Edit Timelines',
                'Amateurs drag raw camera clips straight onto a messy timeline and waste hours hunting for takes. Professional editors spend the first 15 minutes organizing bins, syncing audio, and building a clean story spine—making the actual edit 3x faster.',
                [
                  {
                    heading: '1. Folder & Bin Architecture Before Importing',
                    paragraphs: [
                      'Mirrored disk folders and NLE (Premiere Pro / DaVinci Resolve) bins prevent broken media links when collaborating or archiving projects.',
                    ],
                    bullets: [
                      '01_A_ROLL: Main talking-head interviews, narration, or narrative scenes.',
                      '02_B_ROLL: Supporting cutaways, screen recordings, environment shots.',
                      '03_AUDIO: Voiceovers, music beds, risers, whooshes, and room tone.',
                      '04_GRAPHICS: Brand logos, lower-thirds, overlays, LUTs.',
                    ],
                  },
                  {
                    heading: '2. Proxies & Smooth Timeline Playback',
                    paragraphs: [
                      'Editing raw 4K 10-bit H.265 footage directly often stutters even on strong laptops. Generate lightweight ProRes Proxy or DNxHR LB proxy files on ingest for butter-smooth scrubbing while exporting cleanly from full-resolution originals.',
                    ],
                  },
                  {
                    heading: '3. The Three-Stage Edit Pass',
                    paragraphs: [
                      'Never color grade or add fancy motion transitions before locking your story. Separate editing into three disciplined passes:',
                    ],
                    bullets: [
                      'Pass 1 — Radio / Assembly Cut: Assemble A-Roll narrative so the story makes sense eyes-closed.',
                      'Pass 2 — Rough Cut: Trim filler words ("um", dead pauses) and stack B-Roll visuals.',
                      'Pass 3 — Fine Cut: Frame-accurate trims, audio fades, color, and motion graphics.',
                    ],
                  },
                ],
                {
                  title: 'Clean Multi-Track Timeline Layout',
                  lines: [
                    'V4: Adjustment Layer (Global Color Grade / Sharpening)',
                    'V3: Motion Graphics / Titles / Lower-Thirds',
                    'V2: B-Roll Cutaways & Screen Recordings',
                    'V1: Primary A-Roll Camera',
                    '-------------------------------------------------------',
                    'A1: Clean Spoken Dialogue (-12 to -6 dB)',
                    'A2: Sound Effects (SFX Transitions, Whooshes)',
                    'A3: Background Music Bed (-24 to -18 dB under dialogue)',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Always lock the audio-first Assembly Cut before polishing visuals or effects.',
                    'Separate A-Roll, B-Roll, Graphics, Dialogue, SFX, and Music onto dedicated tracks.',
                    'Practice: Organize a sample shoot into 4 bins and build a 60-second A-Roll radio cut.',
                  ],
                }
              ),
            },
            {
              type: 'pdf',
              slug: 've-m1-pacing-jl-cuts',
              title: 'Pacing, Rhythm, J-Cuts, L-Cuts & Match Cuts',
              pdf: pdfBlocks(
                'Professional Video Editing & Motion Graphics',
                'Pacing, Rhythm, J-Cuts, L-Cuts & Match Cuts',
                'Module 1 · Lesson 2 — Invisible Cuts That Keep Viewers Hooked',
                'You know an edit is bad when you notice every single cut. Great editing feels effortless—audio bridges scenes smoothly, B-roll arrives right when curiosity peaks, and cuts land naturally on breath or musical beats.',
                [
                  {
                    heading: '1. J-Cuts & L-Cuts (Split Edits)',
                    paragraphs: [
                      'Hard-cutting video and audio at the exact same frame feels abrupt and robotic. Split edits separate the audio edit point from the video edit point to mimic natural human attention:',
                    ],
                    bullets: [
                      'J-Cut (Audio Lead): Incoming scene audio starts 0.5-1.5s BEFORE the visual cuts to it.',
                      'L-Cut (Audio Trail): Current speaker dialogue continues over the incoming B-Roll shot.',
                      'Always add a brief 3-5 frame crossfade (Constant Power) on dialogue edits to remove clicks.',
                    ],
                  },
                  {
                    heading: '2. Walter Murch’s Rule of Six',
                    paragraphs: [
                      'Legendary editor Walter Murch ranked why a cut works in strict priority: Emotion (51%), Story (23%), Rhythm (10%), Eye-Trace (7%), 2D Plane (5%), and 3D Continuity (4%). Never sacrifice emotional momentum just to preserve minor continuity.',
                    ],
                  },
                  {
                    heading: '3. Match Cuts, Cutting on Action & Retention Pacing',
                    paragraphs: [
                      'Cutting mid-movement (e.g., as a hand reaches for a laptop or a door swings open) hides the cut completely because the viewer eye tracks the motion across the seam.',
                      'For online tutorials and YouTube, introduce subtle visual shifts every 4-8 seconds—alternating between camera, full-screen demo, punch-in 115% scale, and text callouts.',
                    ],
                  },
                ],
                {
                  title: 'J-Cut vs L-Cut Timeline Visualization',
                  lines: [
                    'J-CUT (Audio leads into Clip B):',
                    '  Video: [-------- Clip A --------][-------- Clip B --------]',
                    '  Audio: [---- Clip A ----][------------ Clip B ------------]',
                    '',
                    'L-CUT (Audio from Clip A trails under B-Roll Clip B):',
                    '  Video: [---- Clip A ----][------------ Clip B ------------]',
                    '  Audio: [-------- Clip A --------][-------- Clip B --------]',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Use J-Cuts and L-Cuts to smooth scene transitions instead of relying on flashy wipes.',
                    'Cut on movement and musical downbeats to make transitions feel invisible.',
                    'Practice: Take a 2-clip dialogue/B-roll sequence and convert straight cuts into J/L split edits.',
                  ],
                }
              ),
            },
            {
              type: 'text',
              title: 'Timeline Bin Structure & Shortcut Reference',
              content: `ESSENTIAL EDITING SHORTCUTS & HABITS
==================================================

1. CORE TIMELINE SHORTCUTS (PREMIERE / RESOLVE)
- J / K / L: Rewind / Pause / Fast-Forward (press L twice for 2x playback!).
- I / O: Set In and Out points on source clips before inserting.
- Q / W: Ripple Trim Previous / Next Edit to Playhead (huge time-saver!).
- C / B: Razor / Blade tool for splitting clips.
- V / A: Selection tool back to default.

2. AUDIO CROSSFADE HABIT
Apply a 4-frame Constant Power audio transition at EVERY dialogue cut so ambient room noise never "pops" abruptly.

3. FIRST 5 SECONDS HOOK RULE
Remove throat-clearing intros ("Hey guys welcome back..."). Start immediately with the problem, visual outcome, or compelling question.`,
            },
          ],
        },
        {
          title: 'Color Grading, Audio Mixing & Export Specs',
          order: 1,
          lessons: [
            {
              type: 'pdf',
              slug: 've-m2-color-correction-grading',
              title: 'Primary Color Correction, Scopes & Creative Grading',
              pdf: pdfBlocks(
                'Professional Video Editing & Motion Graphics',
                'Primary Color Correction, Scopes & Creative Grading',
                'Module 2 · Lesson 1 — Making Multi-Camera Footage Look Cinematic',
                'Human eyes adapt automatically to bright rooms or warm lamps, fooling you into judging color inaccurately on an uncalibrated laptop screen. Video scopes (Waveform, Parade, Vectorscope) tell you the objective truth about brightness and skin tones.',
                [
                  {
                    heading: '1. Color Correction First, Color Grading Second',
                    paragraphs: [
                      'Never slap a creative LUT onto raw footage right away. First perform Primary Color Correction so every shot in the sequence shares consistent exposure, contrast, and neutral white balance. Only then apply Color Grading to set emotional mood.',
                    ],
                    bullets: [
                      'White Balance: Fix warm orange or cool blue color casts using Temperature & Tint.',
                      'Exposure & Contrast: Set black point cleanly near 5-10 IRE and highlights below 95-100 IRE.',
                      'Shot Matching: Match A-cam and B-cam skin tones side-by-side before creative looks.',
                    ],
                  },
                  {
                    heading: '2. Reading the Three Essential Video Scopes',
                    paragraphs: [
                      'Scopes let you grade accurately in any lighting environment:',
                    ],
                    bullets: [
                      'Luma Waveform: Shows brightness (0 = pure black, 100 = clipped white) left-to-right across the frame.',
                      'RGB Parade: Displays Red, Green, and Blue channels separately—equal heights on white walls mean balanced white balance.',
                      'Vectorscope (Skin Tone Line): Regardless of ethnicity, human skin tones naturally align along the 10:30 o’clock flesh-tone line!',
                    ],
                  },
                  {
                    heading: '3. Subtle Creative Grading with Curves & LUTs',
                    paragraphs: [
                      'Apply a gentle S-curve for rich contrast, pull LUT intensity back to 30-50% instead of 100% so skin stays natural, and add subtle cool shadows vs warm highlights for depth.',
                    ],
                  },
                ],
                {
                  title: 'Recommended Node / Adjustment Order (DaVinci & Premiere)',
                  lines: [
                    '1. Color Space Transform (Log -> Rec.709 if shot in Log)',
                    '2. Primary Exposure & Contrast (Lift / Gamma / Gain)',
                    '3. White Balance & Saturation Balance',
                    '4. Skin Tone Isolation / Qualifier Check on Vectorscope',
                    '5. Creative Look / LUT at 35% Opacity + Subtle Vignette',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Always correct exposure and white balance using Scopes before applying creative LUTs.',
                    'Check the Vectorscope flesh-tone line so people never turn green or overly magenta.',
                    'Practice: Balance two differently lit shots to match exposure on the RGB Parade.',
                  ],
                }
              ),
            },
            {
              type: 'pdf',
              slug: 've-m2-audio-mixing-export',
              title: 'Dialogue Cleanup, Loudness & Sound Design',
              pdf: pdfBlocks(
                'Professional Video Editing & Motion Graphics',
                'Dialogue Cleanup, Loudness & Sound Design',
                'Module 2 · Lesson 2 — Studio-Clean Audio & Delivery Standards',
                'Viewers will forgive slightly grainy 720p video, but they close a video within 5 seconds if dialogue is echoey, clipping, or drowned out by loud background music. Clean audio mixing accounts for half of perceived video quality.',
                [
                  {
                    heading: '1. Four-Step Dialogue Cleanup Chain',
                    paragraphs: [
                      'Process spoken voice in a predictable order from cleanup to polish:',
                    ],
                    bullets: [
                      'High-Pass Filter (80-100 Hz): Removes AC hum, desk bumps, and wind rumble without thinning voice.',
                      'Noise Reduction / De-Reverb: Gently tame room echo and fan hiss (avoid metallic over-processing).',
                      'Parametric EQ: Slight dip around 300-400 Hz for muddiness; gentle +2 dB air boost around 4-6 kHz.',
                      'Compressor + Limiter: Evens out quiet vs loud phrases and caps peaks cleanly at -1.0 dB.',
                    ],
                  },
                  {
                    heading: '2. Target Loudness & Music Ducking',
                    paragraphs: [
                      'Keep spoken dialogue averaging -12 dB to -6 dB on your meter, and tuck background music down around -26 dB to -20 dB whenever someone speaks (auto-ducking or keyframes). Aim for -14 LUFS integrated loudness for YouTube and web platforms.',
                    ],
                  },
                  {
                    heading: '3. Sound Design & Export Specifications',
                    paragraphs: [
                      'Layer subtle room tone under silent gaps, soft whooshes on lower-thirds, and verify the final export file in a standalone media player before publishing.',
                    ],
                  },
                ],
                {
                  title: 'Web & Mobile Delivery Export Preset',
                  lines: [
                    'Container / Format: MP4 (.mp4)',
                    'Video Codec:        H.264 (High Profile, VBR 2-Pass)',
                    'Resolution / FPS:   1920x1080 @ 24/30/60 fps (match source!)',
                    'Target Bitrate:     12-18 Mbps (1080p) | 35-45 Mbps (4K)',
                    'Audio:              AAC-LC | 48 kHz | 320 kbps | -14 LUFS / -1.0 dB True Peak',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Apply High-Pass Filter -> EQ -> Compression -> -1 dB Limiter on every dialogue track.',
                    'Duck music down to -24 dB under speech and hit -14 LUFS for YouTube/web.',
                    'Practice: Export a 30-second sequence in H.264 MP4 and inspect audio peaks with zero clipping.',
                  ],
                }
              ),
            },
            {
              type: 'text',
              title: 'YouTube, Reels & Broadcast Export Settings',
              content: `QUICK EXPORT REFERENCE BY PLATFORM
==================================================

1. YOUTUBE / E-LEARNING COURSES (16:9 LANDSCAPE)
- Resolution: 1920x1080 (Full HD) or 3840x2160 (4K)
- Codec: MP4 H.264, 15-20 Mbps (1080p), 40 Mbps (4K)
- Audio: AAC 48kHz 320kbps, Integrated Loudness -14 LUFS

2. REELS / SHORTS / TIKTOK (9:16 VERTICAL)
- Resolution: 1080x1920
- Frame Rate: 30 or 60 fps
- Safe Zone: Keep captions and graphics out of bottom 250px and right 150px UI overlay areas!

3. PRE-DELIVERY QC WATCH-THROUGH
Always watch your exported MP4 from 0:00 to the end before uploading: check for black flash frames, abrupt audio cuts, spelling in titles, and sync drift.`,
            },
          ],
        },
        {
          title: 'Keyframe Motion Graphics & Visual Polish',
          order: 2,
          lessons: [
            {
              type: 'pdf',
              slug: 've-m3-keyframes-easing',
              title: 'Keyframe Easing, Speed Ramps & Lower Thirds',
              pdf: pdfBlocks(
                'Professional Video Editing & Motion Graphics',
                'Keyframe Easing, Speed Ramps & Lower Thirds',
                'Module 3 · Lesson 1 — Making Motion Feel Natural and Snappy',
                'Linear keyframes move objects at robotic constant speed from start to stop—like an elevator with no acceleration. Adding Bezier easing curves gives titles, zoom-ins, and speed ramps lifelike momentum.',
                [
                  {
                    heading: '1. Linear vs Ease-In / Ease-Out Bezier Curves',
                    paragraphs: [
                      'In physical reality, objects accelerate smoothly and settle softly into place. Replace rigid linear keyframes with Easy Ease, and pull speed-graph handles inward for snappy UI-style entrances that glide smoothly to rest.',
                      'Always examine the Speed Graph rather than relying solely on default Easy Ease presets. Steep peaks in the middle or start of the curve create crisp editorial motion, whereas flat plateaus keep movements gentle.',
                    ],
                    bullets: [
                      'Ease Out (Fast Start -> Soft Stop): Ideal for incoming titles, cards, and UI callouts.',
                      'Ease In (Slow Start -> Fast Exit): Ideal for elements flying off screen.',
                      'Motion Blur: Enable 180-degree shutter motion blur on fast slides for realism.',
                    ],
                  },
                  {
                    heading: '2. Clean Lower-Thirds & Callout Typography',
                    paragraphs: [
                      'Lower-thirds introduce speakers, tools, or key terms without blocking faces. Use high-contrast minimal shapes, crisp sans-serif type, animate in over 10-15 frames, hold 3-4 seconds, and animate out cleanly.',
                      'Stagger supporting sub-labels by 3-4 frames behind the main name bar so the graphic feels layered and intentional rather than appearing as a single stiff block.',
                    ],
                  },
                  {
                    heading: '3. Optical Flow Speed Ramps & Frame Blending',
                    paragraphs: [
                      'Speed ramping smoothly transitions B-roll from 100% real-time into 400% fast-forward and back to 40% slow motion across a subject action—use Optical Flow interpolation when slowing 60fps clips down cleanly.',
                    ],
                    bullets: [
                      'Match motion direction across speed-ramp cuts for exhilarating travel or product transitions.',
                      'Ramp smoothly over 10-15 frames using Bezier time-remapping curves rather than abrupt jumps.',
                    ],
                  },
                ],
                {
                  title: 'Snappy 15-Frame Title Entrance Recipe',
                  lines: [
                    'Frame 00:  Position Y = +40px | Opacity = 0%   | Scale = 95%',
                    'Frame 15:  Position Y =   0px | Opacity = 100% | Scale = 100%',
                    'Curve:     Bezier Ease-Out (75% incoming influence on Frame 15)',
                    'Duration:  Hold 3.5 seconds -> Reverse 10-frame Ease-In exit',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Never leave animated graphics on robotic linear keyframes—always shape the speed graph.',
                    'Keep lower-thirds concise, high-contrast, and aligned cleanly to safe margins.',
                    'Practice: Animate a speaker lower-third with a 15-frame Ease-Out slide + subtle motion blur.',
                  ],
                }
              ),
            },
            {
              type: 'pdf',
              slug: 've-m3-masking-greenscreen',
              title: 'Masking, Green Screen & Title Animation',
              pdf: pdfBlocks(
                'Professional Video Editing & Motion Graphics',
                'Masking, Green Screen & Title Animation',
                'Module 3 · Lesson 2 — Compositing Layers Like a Post-Production Pro',
                'Compositing combines multiple visual layers into one seamless frame—whether placing a tutor cleanly over slides using chroma key, revealing text behind a passing object with masks, or highlighting software UI buttons.',
                [
                  {
                    heading: '1. Clean Chroma Key (Green Screen) Workflow',
                    paragraphs: [
                      'A great green screen key starts on set: light the green backdrop evenly without wrinkles or green spill bouncing onto the subject’s hair and shoulders. Keep the subject at least 6 feet in front of the screen.',
                    ],
                    bullets: [
                      'Crop edges first with a Garbage Matte so light stands and walls disappear before keying.',
                      'Sample mid-tone green near the subject and adjust Matte Cleanup (Clip Black / Clip White) viewing the Alpha Channel.',
                      'Enable Spill Suppression to neutralize green reflections on hair and glasses.',
                    ],
                  },
                  {
                    heading: '2. Track Mattes, Rotoscoping & Masked Title Reveals',
                    paragraphs: [
                      'Animated rectangular masks let text slide cleanly out of an invisible edge ("wipe reveal") instead of fading awkwardly across the middle of the frame. Feather masks slightly (5-15px) when blending live-action B-roll or brightening faces.',
                      'When placing bold titles behind a moving person without a green screen, use AI Object Mask / Roto Brush and refine edge contrast over problem frames such as hair or moving hands.',
                    ],
                  },
                  {
                    heading: '3. Planar Tracking & Screen Replacement',
                    paragraphs: [
                      'Replacing a phone or laptop screen in handheld footage requires 4-corner Planar Tracking rather than simple point tracking so perspective tilts and rotation follow the bezel accurately. Add subtle glass glare over the replaced screen for realism.',
                    ],
                  },
                  {
                    heading: '4. Screen Recording Highlights & Cursor Zooms',
                    paragraphs: [
                      'For educational software tutorials, scale keyframed regions smoothly to 135-150% around active UI panels and dim surrounding areas with a darkened masked overlay so students immediately spot every click.',
                    ],
                  },
                ],
                {
                  title: 'Alpha Channel Green Screen Checklist',
                  lines: [
                    '1. Garbage Matte -> Remove everything outside the green backdrop',
                    '2. Ultra Key / 3D Keyer -> Pick color + view Alpha Matte mode',
                    '3. Clip Black = pure #000000 background | Clip White = solid #FFFFFF subject',
                    '4. Spill Suppression -> Remove green edge fringe + add 1px edge feather',
                  ],
                },
                {
                  title: 'Key Takeaways & Practice Exercise',
                  items: [
                    'Always inspect the black-and-white Alpha Matte when tuning a green screen key.',
                    'Use animated masks and subtle spotlight overlays to guide student attention in tutorials.',
                    'Practice: Build a masked text reveal where a title slides smoothly out from behind a vertical divider bar.',
                  ],
                }
              ),
            },
            {
              type: 'text',
              title: 'Motion Graphics Quality & Delivery Checklist',
              content: `MOTION GRAPHICS QUALITY & DELIVERY CHECKLIST
==================================================

1. TYPOGRAPHY & LEGIBILITY
[ ] Can every on-screen title be read aloud twice before disappearing?
[ ] Does text sit cleanly inside Title Safe margins with strong background contrast (or subtle dark scrim)?

2. MOTION DISCIPLINE
[ ] Are all keyframes eased smoothly (no sudden linear stops)?
[ ] Do graphics support the lesson rather than distracting from the speaker?
[ ] Are reusable Motion Graphics Templates (.mogrt / Fusion Macros) saved for recurring series branding?

3. FINAL RENDER CHECK
[ ] Rendered at source frame rate with zero dropped frames, no black gaps between clips, and crisp audio sync.`,
            },
          ],
        },
      ],
    },
  ];
}

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB:', mongoose.connection.host);

  const blueprints = getCourseBlueprints();

  for (const bp of blueprints) {
    const course = await Course.findOne({ title: bp.courseTitle });
    if (!course) {
      console.error(`❌ Course not found: "${bp.courseTitle}" — skipping.`);
      continue;
    }

    console.log(`\n📚 Updating "${course.title}" (${course._id})...`);

    for (const modSpec of bp.modules) {
      const builtLessons = [];
      for (let i = 0; i < modSpec.lessons.length; i++) {
        const lSpec = modSpec.lessons[i];
        if (lSpec.type === 'pdf') {
          const { url } = await makeAndUploadPdf(lSpec.slug, lSpec.pdf);
          builtLessons.push({
            title: lSpec.title,
            type: 'pdf',
            content: url,
            duration: 0,
            order: i,
          });
        } else {
          builtLessons.push({
            title: lSpec.title,
            type: 'text',
            content: lSpec.content,
            duration: 0,
            order: i,
          });
        }
      }

      const existingMod = course.modules.find(
        (m) => m.title.toLowerCase() === modSpec.title.toLowerCase()
      );

      if (existingMod) {
        existingMod.order = modSpec.order;
        if (existingMod.lessons.length === 0) {
          existingMod.lessons = builtLessons;
          console.log(`  ✓ Populated existing empty module "${existingMod.title}" with ${builtLessons.length} lessons.`);
        } else {
          // Update PDF URLs to the newly uploaded versions if titles match
          let updatedUrls = 0;
          for (const bl of builtLessons) {
            const match = existingMod.lessons.find((l) => l.title === bl.title && l.type === 'pdf');
            if (match) {
              match.content = bl.content;
              updatedUrls++;
            }
          }
          console.log(`  ↻ Updated ${updatedUrls} PDF URLs in module "${existingMod.title}".`);
        }
      } else {
        course.modules.push({
          title: modSpec.title,
          order: modSpec.order,
          lessons: builtLessons,
        });
        console.log(`  + Added new module "${modSpec.title}" with ${builtLessons.length} lessons.`);
      }
    }

    await course.save();
  }

  // Verify final summary across ALL 5 courses
  const allCourses = await Course.find().sort({ createdAt: 1 });
  console.log('\n════════ FINAL COURSE SUMMARY ════════');
  for (const c of allCourses) {
    const totalLessons = c.modules.reduce((sum, m) => sum + m.lessons.length, 0);
    console.log(`• ${c.title}: ${c.modules.length} modules, ${totalLessons} lessons`);
  }

  process.exit(0);
}

run().catch((err) => {
  console.error('Failed:', err);
  process.exit(1);
});
