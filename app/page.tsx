"use client";
import { useEffect } from "react";
export default function Home() {
  useEffect(() => {
    const script = document.createElement("script");
    script.type = "module";
    script.src = "/main.js";
    document.body.append(script);
  }, []);
  return <main id="root" />;
}
