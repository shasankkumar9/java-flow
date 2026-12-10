"use client";
import BankPage from "./BankPage";
import { course, lessons } from "./java/build";

export default function Page() {
  return (
    <BankPage course={course} lessons={lessons} section="/" prefix="jcf" title="Watch your code run."
      lede="Java, Spring Boot, microservices and system design, shown step by step, then Java interview questions with answers and follow-ups." />
  );
}
