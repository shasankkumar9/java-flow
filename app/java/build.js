import { course as lessonTracks } from "../lessons";
import { toQuestion, withQuestions } from "../bank";
import { TRACKS, ITEMS, FIGS } from "./all";

// The Java page: lessons first, then the interview questions.
export const { course, lessons } = withQuestions(lessonTracks, TRACKS, ITEMS.map((it) => toQuestion(it, FIGS[it.id])));
