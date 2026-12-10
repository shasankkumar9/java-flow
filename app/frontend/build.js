import { webHtml, webCss, webFlex, webGrid, webJs, webArrays, webJson, webDom, webAsync } from "../tracks/web";
import { reactJsx, reactHooks, reactVdom, reactContext, reactRouter, reactRedux, reactMui, reactFetch } from "../tracks/react";
import { TRACKS } from "./schema";
import { ITEMS } from "./data";
import { FIGS } from "./figs";
import { toQuestion, withQuestions } from "../bank";

// The frontend page: lessons first, then the interview questions. Both run through the same Player.
const LESSONS = [
  { title: "Web fundamentals", modules: [
    { title: "HTML & CSS", lessons: [webHtml, webCss, webFlex, webGrid] },
    { title: "JavaScript", lessons: [webJs, webArrays, webJson, webDom, webAsync] },
  ] },
  { title: "React", modules: [
    { title: "Core", lessons: [reactJsx, reactHooks, reactVdom] },
    { title: "App architecture", lessons: [reactContext, reactRouter, reactRedux, reactMui, reactFetch] },
  ] },
];

export const { course, lessons } = withQuestions(LESSONS, TRACKS, ITEMS.map((it) => toQuestion(it, FIGS[it.id])));
