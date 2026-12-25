import type { ExpressionKind } from "@/types/expression";
import { EXPRESSIONS_1 } from "./parts/expressions-1";
import { EXPRESSIONS_2 } from "./parts/expressions-2";
import { EXPRESSIONS_3 } from "./parts/expressions-3";
import { IDIOMS_1 } from "./parts/idioms-1";
import { IDIOMS_2 } from "./parts/idioms-2";
import { IDIOMS_3 } from "./parts/idioms-3";
import type { Tuple } from "./parts/types";

/**
 * Data transcribed from the study sheets in public/re_expressions_image:
 *  - 1.jpg–7.jpg  : 70 IELTS high-impact expressions (7 categories of 10)
 *  - 8.jpg–12.jpg : 100 essential IELTS idioms (10 categories of 10)
 */
export interface ExpressionSeed {
  kind: ExpressionKind;
  position: number;
  category: string;
  categoryBn: string;
  phrase: string;
  meaning: string;
  example: string;
  image: string;
}

const IMAGE_DIR = "/re_expressions_image";

/** Every category holds exactly 10 items, in sheet order. */
const CATEGORY_SIZE = 10;

const EXPRESSION_CATEGORIES: Array<[name: string, nameBn: string]> = [
  ["Expressing Opinions & Perspectives", "মতামত ও দৃষ্টিভঙ্গি"],
  ["Agreement, Disagreement & Contrast", "দ্বিমত ও বৈপরীত্য"],
  ["Cause, Effect & Explanations", "কারণ ও ফলাফল"],
  ["Advanced Linking & Cohesion", "সংযোগকারী শব্দগুচ্ছ"],
  ["Emphasizing & Highlighting Points", "গুরুত্ব আরোপ করা"],
  ["Highlighting Problems & Challenges", "সমস্যা ও চ্যালেঞ্জ"],
  ["Solutions, Proposals & Fresh Starts", "সমাধান ও প্রস্তাবনা"],
];

const IDIOM_CATEGORIES: Array<[name: string, nameBn: string]> = [
  ["Feelings & Emotions", "অনুভূতি ও আবেগ"],
  ["Effort, Success & Hard Work", "প্রচেষ্টা ও সফলতা"],
  ["Time & Speed", "সময় ও গতি"],
  ["Money & Wealth", "টাকাপয়সা ও অর্থনীতি"],
  ["Communication & Conversation", "কথা ও আলোচনা"],
  ["Problems & Challenges", "সমস্যা ও চ্যালেঞ্জ"],
  ["Decision Making & Knowledge", "সিদ্ধান্ত ও জ্ঞান"],
  ["Relationships & People", "সম্পর্ক ও ব্যক্তিত্ব"],
  ["Health & Life", "স্বাস্থ্য ও জীবন"],
  ["Surprises & Luck", "আকস্মিকতা ও ভাগ্য"],
];

/** [last item number shown on the image, file name] */
const EXPRESSION_IMAGES: Array<[number, string]> = [
  [7, "1.jpg"],
  [17, "2.jpg"],
  [28, "3.jpg"],
  [39, "4.jpg"],
  [50, "5.jpg"],
  [60, "6.jpg"],
  [70, "7.jpg"],
];

const IDIOM_IMAGES: Array<[number, string]> = [
  [20, "8.jpg"],
  [41, "9.jpg"],
  [62, "10.jpg"],
  [84, "11.jpg"],
  [100, "12.jpg"],
];

function imageFor(position: number, table: Array<[number, string]>): string {
  const match = table.find(([last]) => position <= last);
  if (!match) throw new Error(`No source image configured for item ${position}`);
  return `${IMAGE_DIR}/${match[1]}`;
}

function build(
  kind: ExpressionKind,
  tuples: Tuple[],
  categories: Array<[string, string]>,
  images: Array<[number, string]>,
): ExpressionSeed[] {
  if (tuples.length !== categories.length * CATEGORY_SIZE) {
    throw new Error(`${kind}: expected ${categories.length * CATEGORY_SIZE} items but found ${tuples.length}`);
  }
  return tuples.map(([phrase, meaning, example], index) => {
    const position = index + 1;
    const [category, categoryBn] = categories[Math.floor(index / CATEGORY_SIZE)];
    return { kind, position, category, categoryBn, phrase, meaning, example, image: imageFor(position, images) };
  });
}

export const EXPRESSION_SEEDS: ExpressionSeed[] = [
  ...build("expression", [...EXPRESSIONS_1, ...EXPRESSIONS_2, ...EXPRESSIONS_3], EXPRESSION_CATEGORIES, EXPRESSION_IMAGES),
  ...build("idiom", [...IDIOMS_1, ...IDIOMS_2, ...IDIOMS_3], IDIOM_CATEGORIES, IDIOM_IMAGES),
];
