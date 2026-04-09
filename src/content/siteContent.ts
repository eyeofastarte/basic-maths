/**
 * Central definitions for topic guides, year-level outlines, and SEO fields.
 * Used by routed pages and navigation.
 */

/** One maths topic article shown at `/topics/:slug`. */
export interface TopicDefinition {
  slug: string;
  title: string;
  /** Short label for nav (can match title). */
  navLabel: string;
  description: string;
  keywords: string;
  /** Main body paragraphs (plain text). */
  paragraphs: string[];
  /** Bullet list of key ideas or activities. */
  bulletPoints: string[];
}

/** Curriculum outline for a school year at `/years/:year`. */
export interface YearOutline {
  year: number;
  title: string;
  description: string;
  keywords: string;
  strands: string[];
}

/** Home page SEO copy. */
export const homeSeo = {
  title: "Free maths practice, tools, and guides for students",
  description:
    "Practice single-digit addition, use free calculators (scientific, graphing, fractions, percentages, units), and explore maths topics from number sense to calculus. Year 1–12 curriculum outlines (Australia-style progression).",
  keywords:
    "maths practice, online calculator, graphing calculator, fraction calculator, unit converter, addition practice, primary maths, secondary maths, curriculum, Australia maths",
} as const;

/** Ten topic guides covering major maths areas. */
export const TOPICS: readonly TopicDefinition[] = [
  {
    slug: "number-sense",
    navLabel: "Number sense",
    title: "Number sense and place value",
    description:
      "Build intuition for how numbers work: counting, comparing, grouping, and understanding place value from ones to millions.",
    keywords:
      "number sense, place value, comparing numbers, rounding, primary maths",
    paragraphs: [
      "Number sense is the foundation for every other topic in mathematics. It includes recognising numerals, understanding that the position of a digit changes its value, and estimating whether an answer is reasonable.",
      "Strong place-value understanding helps learners line up columns correctly for written arithmetic and make sense of decimals and larger whole numbers later on.",
    ],
    bulletPoints: [
      "Count forwards and backwards across tens and hundreds boundaries",
      "Compare and order whole numbers and simple decimals",
      "Round to the nearest 10, 100, or 1000 when estimating",
      "Use concrete materials (bundles of ten) before moving to symbols alone",
    ],
  },
  {
    slug: "addition-subtraction",
    navLabel: "Add & subtract",
    title: "Addition and subtraction",
    description:
      "Strategies for mental and written addition and subtraction, including regrouping, number lines, and inverse relationships.",
    keywords:
      "addition, subtraction, mental maths, regrouping, number line, inverse operations",
    paragraphs: [
      "Addition combines quantities; subtraction finds a difference or an unknown part. Teaching both together highlights that they undo each other, which supports checking answers.",
      "Moving from counting all to counting on, then to partitioning and compensating, builds flexible mental strategies before formal column algorithms.",
    ],
    bulletPoints: [
      "Bridge through ten (e.g. 28 + 6 = 28 + 2 + 4)",
      "Use inverse operations: subtraction checks addition",
      "Introduce standard algorithms after conceptual models are secure",
      "Apply context problems involving money and measurement",
    ],
  },
  {
    slug: "multiplication-division",
    navLabel: "Multiply & divide",
    title: "Multiplication and division",
    description:
      "Equal groups, arrays, factors, and efficient strategies for multiplying and dividing whole numbers and simple fractions.",
    keywords:
      "multiplication, division, times tables, factors, remainders, array model",
    paragraphs: [
      "Multiplication can be seen as repeated addition or as scaling; division partitions a total into equal groups or finds how many groups fit.",
      "Fluency with multiplication facts frees working memory for harder problems, but understanding the distributive property matters as much as recall.",
    ],
    bulletPoints: [
      "Relate × and ÷ through fact families and arrays",
      "Use doubling and halving for mental multiplication",
      "Interpret remainders in word problems (round up, discard, or fractional part)",
      "Extend to multi-digit multiplication and long division with place value",
    ],
  },
  {
    slug: "fractions-decimals-percent",
    navLabel: "Fractions & %",
    title: "Fractions, decimals, and percentages",
    description:
      "Part–whole relationships, equivalent fractions, operations with rational numbers, and links between fractions, decimals, and percent.",
    keywords:
      "fractions, decimals, percentages, equivalent fractions, rational numbers",
    paragraphs: [
      "Fractions describe parts of a whole or a measure. Decimals are another notation for tenths, hundredths, and so on; percentages are hundredths with a % symbol.",
      "Visual models (number lines, area models) reduce common misconceptions such as adding numerators and denominators blindly.",
    ],
    bulletPoints: [
      "Compare fractions using common denominators or benchmarks",
      "Convert between fractions, decimals, and percentages fluently",
      "Add and subtract fractions with unlike denominators carefully",
      "Solve percentage increase, decrease, and GST-style problems",
    ],
  },
  {
    slug: "measurement",
    navLabel: "Measurement",
    title: "Measurement (length, area, volume, time)",
    description:
      "Units, conversions, perimeter, area, volume, angles, and reading clocks and timetables.",
    keywords:
      "measurement, metric units, perimeter, area, volume, time, angles",
    paragraphs: [
      "Measurement connects maths to the physical world. Learners need both estimation skills and precise use of rulers, protractors, and scales.",
      "Understanding unit choice and conversion factors prevents errors when comparing lengths, areas (square units), and volumes (cubic units).",
    ],
    bulletPoints: [
      "Convert between mm, cm, m, and km using powers of ten",
      "Distinguish perimeter from area; use formulas with understanding",
      "Read 12- and 24-hour time; solve duration problems",
      "Measure and classify angles; use bearings in simple navigation tasks",
    ],
  },
  {
    slug: "geometry",
    navLabel: "Geometry",
    title: "Geometry and spatial reasoning",
    description:
      "2D and 3D shapes, symmetry, transformations, coordinates, and reasoning with properties of figures.",
    keywords:
      "geometry, shapes, symmetry, transformations, coordinates, angles, polygons",
    paragraphs: [
      "Geometry develops visualisation and logical reasoning. Classifying shapes by properties (parallel sides, angle sums) is more powerful than memorising names alone.",
      "Coordinates link algebra and geometry, preparing learners for graphs of functions in later years.",
    ],
    bulletPoints: [
      "Name and describe triangles, quadrilaterals, and common solids",
      "Identify lines of symmetry and perform reflections, rotations, translations",
      "Plot points in the first quadrant then all four quadrants",
      "Use Pythagoras’ theorem and similarity in right-angled contexts",
    ],
  },
  {
    slug: "algebra",
    navLabel: "Algebra",
    title: "Algebra and equations",
    description:
      "Patterns, variables, expressions, linear equations, and graphs — the language of generalisation.",
    keywords:
      "algebra, variables, linear equations, expressions, graphs, patterns",
    paragraphs: [
      "Algebra generalises arithmetic: unknowns are represented by letters, and laws like distributivity apply as they do with numbers.",
      "Solving equations balances two sides; graphing relationships shows how change in one quantity affects another.",
    ],
    bulletPoints: [
      "Continue and describe arithmetic and geometric patterns",
      "Simplify expressions and expand single brackets",
      "Solve linear equations and inequations in one variable",
      "Sketch linear graphs from rules and interpret gradient and intercept",
    ],
  },
  {
    slug: "data-probability",
    navLabel: "Data & chance",
    title: "Data and probability",
    description:
      "Collecting, displaying, and interpreting data; measures of centre and spread; basic probability and simulations.",
    keywords:
      "statistics, data, graphs, mean median mode, probability, chance",
    paragraphs: [
      "Statistical thinking supports decisions under uncertainty. Learners should ask where data came from and what question it answers.",
      "Probability links fractions and ratios to real-world risk and fairness (games, weather, sampling).",
    ],
    bulletPoints: [
      "Create and interpret bar charts, line graphs, dot plots, and histograms",
      "Compare mean, median, and mode for skewed and symmetric data",
      "Express probabilities as fractions, decimals, and percentages",
      "Use tree diagrams and tables for two-step experiments",
    ],
  },
  {
    slug: "financial-maths",
    navLabel: "Financial maths",
    title: "Financial mathematics",
    description:
      "Money, budgeting, simple and compound interest, depreciation, and consumer decisions.",
    keywords:
      "financial maths, interest, compound interest, budgeting, percentages, money",
    paragraphs: [
      "Financial literacy applies percentages, ratios, and sequences to everyday decisions: saving, borrowing, comparing prices, and understanding fees.",
      "Distinguishing simple from compound growth helps learners interpret loans, investments, and superannuation at a high level.",
    ],
    bulletPoints: [
      "Calculate percentage discounts and GST",
      "Use simple interest formula I = PRT",
      "Compare compound interest over different compounding periods",
      "Read payslips, bills, and basic loan statements critically",
    ],
  },
  {
    slug: "calculus-intro",
    navLabel: "Calculus intro",
    title: "Introduction to calculus",
    description:
      "Rates of change and accumulation: gradient of curves, basic derivatives, and area under simple graphs (senior secondary preview).",
    keywords:
      "calculus, derivative, rate of change, integration, limits, senior maths",
    paragraphs: [
      "Calculus studies how quantities change together. The derivative measures instantaneous rate of change; the integral accumulates small pieces.",
      "Intuitive introductions use motion graphs and secant lines approaching tangents before formal limit notation.",
    ],
    bulletPoints: [
      "Interpret gradient as speed or rate in applied contexts",
      "Differentiate polynomials and simple powers using rules",
      "Relate displacement, velocity, and acceleration graphically",
      "Estimate area under a curve with rectangles (Riemann idea)",
    ],
  },
] as const;

/** Map topic slug → definition for O(1) lookup in routes. */
export const TOPIC_BY_SLUG: ReadonlyMap<string, TopicDefinition> = new Map(
  TOPICS.map((t) => [t.slug, t])
);

/**
 * Year-level outlines (Years 1–12). Wording is generic and curriculum-aligned
 * in spirit; teachers should map to their jurisdiction’s official syllabus.
 */
export const YEAR_OUTLINES: readonly YearOutline[] = [
  {
    year: 1,
    title: "Year 1 mathematics — outline",
    description:
      "Early number, counting to 100, addition and subtraction within 20, halves, length and time, simple data.",
    keywords: "Year 1 maths, counting, addition, subtraction, early years",
    strands: [
      "Number: count, read, write, and order numbers to at least 100; one more/one less",
      "Operations: combine and separate with objects and drawings; introduce fact families within 10",
      "Fractions: recognise one half of shapes and small sets",
      "Measurement: compare length, mass, capacity using informal units",
      "Time: name days and months; read o’clock on analogue clocks",
      "Geometry: sort 2D shapes; describe position with everyday language",
      "Data: yes/no questions and simple tallies",
    ],
  },
  {
    year: 2,
    title: "Year 2 mathematics — outline",
    description:
      "Place value to hundreds, mental strategies, multiplication as repeated addition, money, and telling time to the quarter hour.",
    keywords: "Year 2 maths, place value, multiplication intro, money, time",
    strands: [
      "Number: partition two- and three-digit numbers; skip count by 2s, 5s, 10s",
      "Operations: fluent facts to 20; column addition without regrouping then with regrouping",
      "Fractions: quarters and thirds of shapes and lengths",
      "Measurement: measure with cm and m; read calendars",
      "Geometry: draw and describe features of common 2D shapes",
      "Data: picture graphs and simple tables",
    ],
  },
  {
    year: 3,
    title: "Year 3 mathematics — outline",
    description:
      "Four operations with larger numbers, introduction to formal multiplication, fractions on a number line, and perimeter.",
    keywords: "Year 3 maths, multiplication, fractions, perimeter",
    strands: [
      "Number: place value to thousands; compare and order four-digit numbers",
      "Operations: mental strategies; introduce grid or area model for ×; division as sharing",
      "Fractions: unit fractions; equivalence with diagrams",
      "Measurement: perimeter of rectangles; capacity in litres",
      "Geometry: parallel and perpendicular; symmetry",
      "Data: column graphs; mode",
    ],
  },
  {
    year: 4,
    title: "Year 4 mathematics — outline",
    description:
      "Times tables fluency, division with remainders, decimals to hundredths, angles, and area of rectangles.",
    keywords: "Year 4 maths, times tables, decimals, area, angles",
    strands: [
      "Number: extend place value; round to nearest 10, 100, 1000",
      "Operations: standard algorithms for multi-digit + and −; short multiplication",
      "Fractions and decimals: tenths and hundredths; add fractions with same denominator",
      "Measurement: area by counting squares; analogue/digital time to the minute",
      "Geometry: classify angles; coordinates in the first quadrant",
      "Data: interpret side-by-side graphs",
    ],
  },
  {
    year: 5,
    title: "Year 5 mathematics — outline",
    description:
      "Operations with larger whole numbers, ordering fractions, introduction to percentages, volume, and transformations.",
    keywords: "Year 5 maths, long multiplication, fractions, volume, percentages",
    strands: [
      "Number: factors and multiples; prime and composite introduction",
      "Operations: multiply and divide by powers of ten; long multiplication",
      "Fractions, decimals, %: compare; add/subtract related fractions",
      "Measurement: volume of rectangular prisms (cubic units)",
      "Geometry: translations and reflections on grids",
      "Data: mean; line graphs for change over time",
    ],
  },
  {
    year: 6,
    title: "Year 6 mathematics — outline",
    description:
      "Integers on a number line, operations with fractions, ratio thinking, nets of solids, and introductory algebra patterns.",
    keywords: "Year 6 maths, integers, ratio, algebra patterns, nets",
    strands: [
      "Number: negative integers in context (temperature, debt)",
      "Operations: multiply and divide fractions; order of operations",
      "Ratio and rate: simple ratios; speed as distance/time",
      "Algebra: describe rules from tables; use a letter for an unknown",
      "Geometry: nets; volume and surface area conceptually",
      "Data: range; misleading graph features",
    ],
  },
  {
    year: 7,
    title: "Year 7 mathematics — outline",
    description:
      "Consolidation of operations, percentages, introductory algebra, angle relationships, and probability experiments.",
    keywords: "Year 7 maths, percentages, algebra, probability, angles",
    strands: [
      "Number: index notation for whole numbers; HCF/LCM",
      "Operations: operations with negative numbers; fraction × and ÷",
      "Algebra: simplify expressions; solve one-step equations",
      "Geometry: angle sums for triangles and quadrilaterals; constructions with ruler and compass",
      "Measurement: circle terminology; area of composite shapes",
      "Data and chance: sample space; experimental vs theoretical probability",
    ],
  },
  {
    year: 8,
    title: "Year 8 mathematics — outline",
    description:
      "Linear relationships, index laws, Pythagoras’ theorem, scientific notation, and bivariate data.",
    keywords: "Year 8 maths, linear equations, Pythagoras, index laws",
    strands: [
      "Number: scientific notation; operations with powers",
      "Algebra: expand and factorise with a common factor; solve two-step equations",
      "Linear graphs: gradient-intercept form; interpret in context",
      "Geometry: Pythagoras in 2D; similarity scale factors",
      "Measurement: surface area and volume of prisms and cylinders",
      "Data: scatter plots and correlation (informal)",
    ],
  },
  {
    year: 9,
    title: "Year 9 mathematics — outline",
    description:
      "Quadratic patterns, linear and simultaneous equations, trigonometry in right triangles, and financial percentages.",
    keywords: "Year 9 maths, quadratics, trigonometry, simultaneous equations",
    strands: [
      "Number: rational and irrational introduction; exact surds (optional extension)",
      "Algebra: factorise quadratics; solve simple quadratic equations",
      "Functions: sketch parabolas from tables; interpret turning point",
      "Geometry: trigonometric ratios; bearings",
      "Measurement: arc length and sector area (intro)",
      "Data: two-way tables; Venn diagrams for events",
    ],
  },
  {
    year: 10,
    title: "Year 10 mathematics — outline",
    description:
      "Polynomial operations, quadratic graphs, exponential growth, trigonometry beyond one triangle, and two-variable statistics.",
    keywords: "Year 10 maths, quadratics, exponential, trigonometry, statistics",
    strands: [
      "Algebra: completing the square (intro); quadratic formula exposure",
      "Functions: compare linear, quadratic, and exponential models",
      "Geometry: sine and cosine rules (stream-dependent)",
      "Measurement: composite solids; error and tolerance (intro)",
      "Data: box plots; standard deviation as spread (intro)",
      "Financial maths: compound interest; depreciation",
    ],
  },
  {
    year: 11,
    title: "Year 11 mathematics — outline",
    description:
      "Senior pathways vary (General, Methods, Specialist). Typical core includes advanced functions, calculus basics, and deeper statistics.",
    keywords: "Year 11 maths, senior maths, functions, calculus intro",
    strands: [
      "Functions: polynomials, exponentials, logarithms, circular functions",
      "Calculus: limits intuition; differentiation rules; applications to motion and optimisation",
      "Probability: discrete random variables; binomial distribution (Methods)",
      "Geometry/Vectors: vector basics in Specialist streams",
      "Statistical inference: sampling distributions at introductory level (where offered)",
      "Exam technique: modelling tasks and calculator fluency",
    ],
  },
  {
    year: 12,
    title: "Year 12 mathematics — outline",
    description:
      "Final-year courses consolidate calculus, probability, and modelling. Content depends on General, Methods, or Specialist subjects.",
    keywords: "Year 12 maths, calculus, integration, probability, senior secondary",
    strands: [
      "Calculus: integration techniques; area between curves; related rates (stream-dependent)",
      "Functions: transformations; inverses; logarithmic scales",
      "Probability: continuous distributions; normal model; hypothesis testing intro",
      "Specialist topics: complex numbers, proof, mechanics, or further vectors",
      "Matrices and networks or discrete maths in some syllabi",
      "Capstone: unseen problem solving and communication of reasoning",
    ],
  },
] as const;
