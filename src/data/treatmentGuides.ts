export interface TreatmentGuide {
  productId: 'aziderm-10' | 'tretin-0025';
  name: string;
  sessionLabel: string;
  amountSummary: string;
  purpose: string[];
  howMuch: string[];
  whereToApply: string[];
  avoidAreas?: string[];
  applicationSteps: string[];
  extraTip?: string;
}

export const APPLICATION_GUIDANCE_DISCLAIMER =
  "The quantities below are general application guidance, not a replacement for your dermatologist's instructions. Follow any different quantity or application area specified by your dermatologist.";

export const TREATMENT_GUIDES: Record<
  'aziderm-10' | 'tretin-0025',
  TreatmentGuide
> = {
  'aziderm-10': {
    productId: 'aziderm-10',
    name: 'Aziderm 10% Gel',
    sessionLabel: 'Morning treatment · Mon, Wed, Fri',
    amountSummary: 'Thin film',
    purpose: [
      'Helps reduce pigmentation.',
      'Helps fade post-acne marks.',
      'Helps improve uneven skin tone.',
    ],
    howMuch: [
      'If treating your entire face, start with approximately a pea-sized amount.',
      'If treating only dark spots, use a smaller amount and spread a thin film over the affected areas.',
      'Avoid applying a thick layer.',
    ],
    whereToApply: [
      'Forehead – if pigmentation is present.',
      'Cheeks – particularly acne marks.',
      'Chin – if pigmentation is present.',
      'Around the mouth – only if prescribed; avoid lips and mouth corners.',
      'Nose – avoid nostrils and irritated creases.',
    ],
    applicationSteps: [
      'Wash with Joy Skin Fruits Face Wash.',
      'Pat your face dry.',
      'Apply Aziderm 10% Gel.',
      'Let it settle and dry.',
      "Apply Pond's Hydra Miracle Gel.",
      'Apply The Derma Co SPF 50.',
    ],
  },
  'tretin-0025': {
    productId: 'tretin-0025',
    name: 'Tretin 0.025%',
    sessionLabel: 'Night treatment · Mon, Thu',
    amountSummary: '1 pea',
    purpose: [
      'Helps improve uneven pigmentation.',
      'Promotes skin-cell turnover.',
      'Helps improve skin texture.',
    ],
    howMuch: [
      'One pea-sized amount for the entire face.',
      'Not one pea-sized amount per cheek.',
      'The cream should form a very thin layer and should not remain visibly thick on the skin.',
    ],
    whereToApply: [
      'Divide the face into five areas: Forehead, Left cheek, Right cheek, Chin, and Nose area (only if your dermatologist has instructed you to treat it).',
      'Spread the cream gently over the prescribed treatment area.',
    ],
    avoidAreas: [
      'Eyelids and under-eye area.',
      'Corners of the eyes.',
      'Corners of the nose and nostrils.',
      'Lips and corners of the mouth.',
      'Broken, irritated, or sunburned skin.',
    ],
    applicationSteps: [
      'Wash your face with Joy Skin Fruits Face Wash.',
      'Pat dry gently.',
      'Wait 20–30 minutes until your skin is completely dry.',
      'Apply a pea-sized amount of Tretin and spread a thin layer gently.',
      'Wash your hands.',
      "Apply Pond's Hydra Miracle Gel.",
    ],
    extraTip:
      'The moisturizer sandwich method can help reduce irritation: moisturizer, tretinoin, then moisturizer again.',
  },
};

export const IMPORTANT_TREATMENT_INSTRUCTIONS: string[] = [
  "Don't increase the frequency without your dermatologist's approval.",
  "Don't apply extra cream to stubborn dark spots.",
  'Avoid combining these treatments with your salicylic acid products or D-Tan mask for now.',
  "Use SPF 50 every morning, including days when you don't apply treatments.",
  'If you experience significant burning, swelling, redness or peeling, stop and contact your dermatologist.',
  'Avoid tretinoin during pregnancy or when trying to conceive.',
];
