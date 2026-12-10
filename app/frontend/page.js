"use client";
import BankPage from "../BankPage";
import { course, lessons } from "./build";

export default function FrontendPage() {
  return (
    <BankPage course={course} lessons={lessons} section="/frontend" prefix="jif" title="Frontend, step by step."
      lede="HTML, CSS, JavaScript and React as animated lessons, then interview questions with answers and follow-ups." />
  );
}
