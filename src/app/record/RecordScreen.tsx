"use client";

import { useEffect } from "react";
import { SCENES, Screen, useScene } from "@/components/PhoneDemo";

export default function RecordScreen() {
  const { i, phase } = useScene(SCENES.length);
  useEffect(() => {
    (window as unknown as { __t0: number }).__t0 = Date.now();
  }, []);
  return (
    <div className="fixed inset-0 bg-white">
      <Screen key={i} s={SCENES[i]} phase={phase} chrome={false} />
    </div>
  );
}
