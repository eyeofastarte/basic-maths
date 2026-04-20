/**
 * @file trigContent.ts
 * @description Copy, SEO, and tool metadata for the `/trigonometry` hub.
 */

export interface TrigTool {
  slug: string;
  path: string;
  navLabel: string;
  title: string;
  tagline: string;
  description: string;
  keywords: string;
  teaser: string;
}

export const TRIG_TOOLS: readonly TrigTool[] = [
  {
    slug: "unit-circle",
    path: "/trigonometry/unit-circle",
    navLabel: "Unit circle",
    title: "Interactive unit circle",
    tagline: "Drag the angle; see sin, cos, tan on the sides.",
    description:
      "Drag the angle around the unit circle and watch sin θ, cos θ, and tan θ light up as side lengths. Radian and degree modes included.",
    keywords:
      "unit circle, sine cosine tangent, radians degrees, trig identities, interactive trigonometry",
    teaser:
      "Drag the angle and see sin, cos, and tan appear as side lengths on the unit circle.",
  },
  {
    slug: "right-triangle",
    path: "/trigonometry/right-triangle",
    navLabel: "Right triangle solver",
    title: "Right-triangle solver — SOHCAHTOA",
    tagline: "Type any two pieces, get the rest.",
    description:
      "Enter any two known values of a right-angled triangle (a side and a side, or a side and an angle) and the tool finishes it for you using SOHCAHTOA and Pythagoras.",
    keywords:
      "right triangle, sohcahtoa, pythagoras, trig ratios, angle finder, right-angled triangle calculator",
    teaser:
      "Give me any two of the three sides or an angle — I'll finish the triangle and show the working.",
  },
  {
    slug: "sine-cosine-rule",
    path: "/trigonometry/sine-cosine-rule",
    navLabel: "Sine and cosine rules",
    title: "Sine rule and cosine rule calculators",
    tagline: "Drag the triangle; see which rule applies.",
    description:
      "Drag vertices of any triangle; the app detects whether the sine or cosine rule solves the unknown for you and shows the worked solution.",
    keywords:
      "sine rule, cosine rule, law of sines, law of cosines, oblique triangle, non-right triangle",
    teaser:
      "Drag any triangle and see the sine rule or cosine rule spell itself out.",
  },
  {
    slug: "wave",
    path: "/trigonometry/wave",
    navLabel: "Wave explorer",
    title: "Wave explorer — y = A·sin(B(x − C)) + D",
    tagline: "A, B, C, D sliders — amplitude, period, phase, shift.",
    description:
      "Play with amplitude, period (via B), phase shift C and vertical shift D, and see how each parameter transforms a sine wave.",
    keywords:
      "sine wave, amplitude period phase shift, y equals A sin Bx, transformations of trig graphs",
    teaser:
      "Move A, B, C, D sliders and watch the sine wave stretch, squash, and shift in real time.",
  },
  {
    slug: "solve-drill",
    path: "/trigonometry/solve-drill",
    navLabel: "Solve-for-x drill",
    title: "Solve trigonometric equations drill",
    tagline: "sin x = ½ on [0, 2π] — all solutions, every time.",
    description:
      "A drill that asks you to solve basic trig equations over a given interval. All algebraically-valid answer sets are accepted using numerical matching.",
    keywords:
      "solve trig equations, sin cos tan equations, trig drill, solve sin x",
    teaser:
      "Solve sin x = ½ on [0, 2π] and similar — the drill checks full solution sets, not just one value.",
  },
];

export const TRIG_BY_SLUG: ReadonlyMap<string, TrigTool> = new Map(
  TRIG_TOOLS.map((t) => [t.slug, t])
);

export const trigHubSeo = {
  title: "Trigonometry learning tools — free interactive explorers",
  description:
    "A complete free trigonometry playground: interactive unit circle, right-triangle solver, sine and cosine rule calculators, wave explorer, and solve-for-x drill.",
  keywords:
    "trigonometry learning tool, interactive trigonometry, free trig, unit circle, sine rule, cosine rule, trigonometric equations",
} as const;
