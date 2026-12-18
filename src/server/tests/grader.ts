import type { AnswerMap, AnswerValue, MatchPairReview, QuestionReview, TestResult } from "@/types/test";
import { norm } from "./choice-builders";
import type { StoredChoiceQuestion, StoredFillBlankQuestion, StoredMatchQuestion, StoredQuestion } from "./types";

type Verdict =
  | { status: "correct" }
  | { status: "incorrect" | "unanswered"; review: Omit<QuestionReview, "questionId" | "number" | "type" | "prompt"> };

const isText = (value: AnswerValue | undefined): value is string => typeof value === "string";
const isMap = (value: AnswerValue | undefined): value is Record<string, string> =>
  typeof value === "object" && value !== null;

function gradeChoice(q: StoredChoiceQuestion, answer: AnswerValue | undefined): Verdict {
  const selected = isText(answer) && answer.trim() ? answer : null;
  if (selected === null) {
    return {
      status: "unanswered",
      review: {
        status: "unanswered",
        selectedAnswer: null,
        correctAnswer: q.correct,
        whyWrong: null,
        whyCorrect: q.whyCorrect,
      },
    };
  }
  if (selected === q.correct) return { status: "correct" };
  return {
    status: "incorrect",
    review: {
      status: "incorrect",
      selectedAnswer: selected,
      correctAnswer: q.correct,
      whyWrong: q.optionNotes[selected] ?? `"${selected}" does not match "${q.word}".`,
      whyCorrect: q.whyCorrect,
    },
  };
}

function gradeFillBlank(q: StoredFillBlankQuestion, answer: AnswerValue | undefined): Verdict {
  const typed = isText(answer) ? answer.trim() : "";
  if (!typed) {
    return {
      status: "unanswered",
      review: {
        status: "unanswered",
        selectedAnswer: null,
        correctAnswer: q.answer,
        whyWrong: null,
        whyCorrect: q.whyCorrect,
      },
    };
  }
  if (norm(typed) === norm(q.answer)) return { status: "correct" };

  const sameFirstLetter = typed[0]?.toLowerCase() === q.answer[0]?.toLowerCase();
  const isSynonym = q.synonyms.some((s) => norm(s) === norm(typed));
  const whyWrong = isSynonym
    ? `"${typed}" has a similar meaning, but the clues ask for the exact word "${q.answer}".`
    : sameFirstLetter && typed.length === q.answer.length
      ? `"${typed}" has the right shape, but the spelling is not correct. Check each letter.`
      : `"${typed}" does not match the clues (meaning: ${q.clues.meaning}).`;

  return {
    status: "incorrect",
    review: {
      status: "incorrect",
      selectedAnswer: typed,
      correctAnswer: q.answer,
      whyWrong,
      whyCorrect: q.whyCorrect,
    },
  };
}

function gradeMatch(q: StoredMatchQuestion, answer: AnswerValue | undefined): Verdict {
  const chosen = isMap(answer) ? answer : {};
  const pairs: MatchPairReview[] = q.pairs.map((pair) => {
    const selected = chosen[pair.word]?.trim() || null;
    return { word: pair.word, selected, correct: pair.meaning, isCorrect: selected === pair.meaning };
  });
  const correctAnswer = q.pairs.map((p) => `${p.word} → ${p.meaning}`).join("  |  ");

  if (pairs.every((p) => p.isCorrect)) return { status: "correct" };

  const anySelected = pairs.some((p) => p.selected !== null);
  const wrongPairs = pairs.filter((p) => !p.isCorrect);
  const selectedAnswer = anySelected ? pairs.map((p) => `${p.word} → ${p.selected ?? "(blank)"}`).join("  |  ") : null;
  const status = anySelected ? "incorrect" : "unanswered";

  return {
    status,
    review: {
      status,
      selectedAnswer,
      correctAnswer,
      whyWrong: anySelected
        ? `${pairs.length - wrongPairs.length} of ${pairs.length} pairs were right. Fix: ${wrongPairs
            .map((p) =>
              p.selected
                ? `"${p.word}" does not mean "${p.selected}"`
                : `"${p.word}" was left without a meaning`,
            )
            .join("; ")}.`
        : null,
      whyCorrect: q.whyCorrect,
      pairs,
    },
  };
}

function gradeQuestion(q: StoredQuestion, answer: AnswerValue | undefined): Verdict {
  switch (q.type) {
    case "fill_blank":
      return gradeFillBlank(q, answer);
    case "match":
      return gradeMatch(q, answer);
    default:
      return gradeChoice(q, answer);
  }
}

export interface GradeInput {
  sessionId: string;
  questions: StoredQuestion[];
  answers: AnswerMap;
  timeTakenSeconds: number;
  durationSeconds: number;
}

/** Pure, deterministic scoring against the trusted stored answers. 1 point per question. */
export function gradeTest(input: GradeInput): TestResult {
  const reviews: QuestionReview[] = [];
  let correct = 0;
  let unanswered = 0;

  input.questions.forEach((question, index) => {
    const verdict = gradeQuestion(question, input.answers[question.id]);
    if (verdict.status === "correct") {
      correct += 1;
      return;
    }
    if (verdict.status === "unanswered") unanswered += 1;
    reviews.push({
      questionId: question.id,
      number: index + 1,
      type: question.type,
      prompt: question.prompt,
      ...verdict.review,
    });
  });

  const total = input.questions.length;
  const incorrect = total - correct - unanswered;
  return {
    sessionId: input.sessionId,
    totalQuestions: total,
    correct,
    incorrect,
    unanswered,
    accuracy: total === 0 ? 0 : Math.round((correct / total) * 1000) / 10,
    score: correct,
    maxScore: total,
    timeTakenSeconds: input.timeTakenSeconds,
    durationSeconds: input.durationSeconds,
    reviews,
  };
}
