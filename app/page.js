"use client";
import Player from "./Player";
import Home from "./Home";
import { course, lessons } from "./lessons";

// The player knows nothing about Java: the course, its landing page and its storage namespace are passed in here.
export default function Page() {
  return (
    <Player course={course} lessons={lessons} brand="Java Code Flow" unit="lessons" prefix="jcf" figureLabel="Memory diagram"
      renderHome={(p) => <Home {...p} />} slots={{ headerLinks: <nav className="top-links" aria-label="Sections"><a className="top-link" href="/interview">Interview prep</a></nav> }} />
  );
}
