"use client";

import * as React from "react";
import { AlertCircle, Globe, Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PIPELINE_STAGES = [
  "Starting documentation crawl...",
  "Discovering subpages...",
  "Extracting documentation...",
  "Generating embeddings...",
  "Building knowledge base...",
  "Generating agent skill...",
] as const;

const STAGE_DELAY_MS = 350;

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function DocuMindForm() {
  const [url, setUrl] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isRunning, setIsRunning] = React.useState(false);
  const timersRef = React.useRef<ReturnType<typeof setTimeout>[]>([]);

  React.useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isRunning) return;

    const trimmedUrl = url.trim();
    if (!isValidHttpUrl(trimmedUrl)) {
      setError("Please enter a valid HTTP or HTTPS URL.");
      return;
    }

    setError(null);
    setIsRunning(true);

    console.log("Submitted URL:", trimmedUrl);

    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    PIPELINE_STAGES.forEach((stage, index) => {
      const timer = setTimeout(() => {
        console.log(stage);
        if (index === PIPELINE_STAGES.length - 1) {
          setIsRunning(false);
        }
      }, (index + 1) * STAGE_DELAY_MS);

      timersRef.current.push(timer);
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full max-w-lg space-y-3"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <Globe
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500"
          />
          <Input
            type="url"
            name="url"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (error) setError(null);
            }}
            placeholder="https://docs.example.com"
            aria-label="Documentation URL"
            aria-invalid={Boolean(error)}
            disabled={isRunning}
            className="h-11 border-zinc-800 bg-zinc-900/70 pl-9 font-mono text-sm text-zinc-100 placeholder:text-zinc-500 focus-visible:border-zinc-600 focus-visible:ring-zinc-700/50"
          />
        </div>

        <Button
          type="submit"
          disabled={isRunning}
          className="h-11 shrink-0 cursor-pointer bg-zinc-100 px-5 text-sm font-medium text-zinc-950 hover:bg-zinc-200 disabled:cursor-not-allowed"
        >
          {isRunning ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>Generating...</span>
            </>
          ) : (
            <>
              <Sparkles className="size-4" aria-hidden="true" />
              <span>Generate Knowledge Base</span>
            </>
          )}
        </Button>
      </div>

      {error && (
        <p
          role="alert"
          className="flex items-center justify-center gap-1.5 text-xs text-red-400 sm:justify-start"
        >
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      )}
    </form>
  );
}
