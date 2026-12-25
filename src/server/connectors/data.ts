import { CONNECTORS_1 } from "./parts/connectors-1";
import { CONNECTORS_2 } from "./parts/connectors-2";
import { CONNECTORS_3 } from "./parts/connectors-3";
import { CONNECTORS_4 } from "./parts/connectors-4";
import { CONNECTORS_5 } from "./parts/connectors-5";

/**
 * Data transcribed from the study sheets in public/ref_connectors_image (1.jpg–17.jpg):
 * 200 essential IELTS connectors in 10 categories.
 */
export interface ConnectorSeed {
  position: number;
  category: string;
  categoryBn: string;
  connector: string;
  meaning: string;
  example: string;
  image: string;
}

const IMAGE_DIR = "/ref_connectors_image";

/** [first item number, last item number, name, Bangla name] – exactly as printed on the sheets. */
const CATEGORIES: Array<[first: number, last: number, name: string, nameBn: string]> = [
  [1, 20, "Adding Information", "অতিরিক্ত তথ্য যোগ করা"],
  [21, 40, "Contrast & Opposition", "বৈপরিত্য বা বিপরীত অবস্থা প্রকাশ করা"],
  [41, 60, "Cause & Effect", "কারণ ও ফলাফল"],
  [61, 80, "Giving Examples", "উদাহরণ দেওয়া"],
  [81, 100, "Expressing Opinion", "মতামত প্রকাশ করা"],
  [101, 120, "Agreeing, Disagreeing & Concession", "একমত, দ্বিমত বা স্বীকৃতি প্রকাশ"],
  [121, 140, "Sequencing & Ordering Points", "ধারাবাহিকতা রক্ষা করা"],
  [141, 160, "Emphasizing Points", "গুরুত্বারোপ করা"],
  [161, 180, "Condition & Hypothesis", "শর্ত বা অনুমান প্রকাশ"],
  [181, 200, "Concluding & Summarizing", "উপসংহার বা সারসংক্ষেপ"],
];

/** [last item number shown on the image, file name] */
const IMAGES: Array<[number, string]> = [
  [9, "1.jpg"],
  [21, "2.jpg"],
  [35, "3.jpg"],
  [47, "4.jpg"],
  [60, "5.jpg"],
  [73, "6.jpg"],
  [84, "7.jpg"],
  [97, "8.jpg"],
  [108, "9.jpg"],
  [120, "10.jpg"],
  [133, "11.jpg"],
  [144, "12.jpg"],
  [157, "13.jpg"],
  [168, "14.jpg"],
  [180, "15.jpg"],
  [193, "16.jpg"],
  [200, "17.jpg"],
];

function imageFor(position: number): string {
  const match = IMAGES.find(([last]) => position <= last);
  if (!match) throw new Error(`No source image configured for connector ${position}`);
  return `${IMAGE_DIR}/${match[1]}`;
}

function categoryFor(position: number): [string, string] {
  const match = CATEGORIES.find(([first, last]) => position >= first && position <= last);
  if (!match) throw new Error(`No category configured for connector ${position}`);
  return [match[2], match[3]];
}

const ALL = [...CONNECTORS_1, ...CONNECTORS_2, ...CONNECTORS_3, ...CONNECTORS_4, ...CONNECTORS_5];
if (ALL.length !== 200) throw new Error(`connectors: expected 200 items but found ${ALL.length}`);

export const CONNECTOR_SEEDS: ConnectorSeed[] = ALL.map(([connector, meaning, example], index) => {
  const position = index + 1;
  const [category, categoryBn] = categoryFor(position);
  return { position, category, categoryBn, connector, meaning, example, image: imageFor(position) };
});
