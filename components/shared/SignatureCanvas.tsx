"use client";

import * as React from "react";
import SignaturePad from "signature_pad";
import { Button } from "@/components/ui/button";

type Props = {
  value: string;
  onChange: (dataUrl: string) => void;
  label?: string;
};

export function SignatureCanvas({ value, onChange, label = "Signatur" }: Props) {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const padRef = React.useRef<SignaturePad | null>(null);
  const [dirty, setDirty] = React.useState(Boolean(value));

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * ratio;
      canvas.height = rect.height * ratio;
      const ctx = canvas.getContext("2d");
      ctx?.scale(ratio, ratio);
      padRef.current?.clear();
    };

    const pad = new SignaturePad(canvas, {
      penColor: "#000",
      backgroundColor: "rgba(0,0,0,0)",
    });
    padRef.current = pad;
    resize();

    pad.addEventListener("endStroke", () => {
      const dataUrl = pad.toDataURL("image/png");
      setDirty(!pad.isEmpty());
      onChange(dataUrl);
    });

    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("resize", resize);
      pad.off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clear = () => {
    padRef.current?.clear();
    setDirty(false);
    onChange("");
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{label}</span>
        <Button type="button" variant="ghost" size="sm" onClick={clear}>
          Rensa
        </Button>
      </div>
      <div className="relative h-44 w-full overflow-hidden rounded-lg border border-border bg-white">
        <canvas ref={canvasRef} className="h-full w-full touch-none" />
        {!dirty ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
            Skriv din signatur här
          </div>
        ) : null}
      </div>
    </div>
  );
}
