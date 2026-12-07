"use client";
import Player from "./Player";
import Home from "./Home";
import { course, lessons } from "./lessons";

export default function Page() {
  return (
    <Player course={course} lessons={lessons} section="/" prefix="jcf" figureLabel="Diagram"
      renderHome={(p) => <Home {...p} course={course} lessons={lessons} title="Watch your code run."
        lede="Java, Spring Boot, microservices and system design, shown step by step: what the code does and how the pieces talk to each other." />} />
  );
}
