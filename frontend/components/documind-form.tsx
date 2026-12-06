"use client";

import * as React from "react";
import { AlertCircle, Globe, Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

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

function parseUrls(rawInput: string): string[] {
  const tokens = rawInput
    .split(/[\s,]+/)
    .map((token) => token.trim())
    .filter(Boolean);

  return Array.from(new Set(tokens));
}

export function DocuMindForm() {
  const [urlsInput, setUrlsInput] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [isRunning, setIsRunning] = React.useState(false);
  const timersRef = React.useRef<ReturnType<typeof setTimeout>[]>([]);

  React.useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
    };
  }, []);

  const runPipeline = (urls: string[]) => {
    setError(null);
    setIsRunning(true);

    console.log("Submitted URLs:", urls);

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

  const validateAndSubmit = () => {
    if (isRunning) return;

    const urls = parseUrls(urlsInput);
    if (urls.length === 0) {
      setError("Please enter at least one valid HTTP or HTTPS URL.");
      return;
    }

    const invalidUrls = urls.filter((url) => !isValidHttpUrl(url));
    if (invalidUrls.length > 0) {
      setError(
        invalidUrls.length === 1
          ? `Invalid URL: ${invalidUrls[0]}. Only HTTP/HTTPS URLs are supported.`
          : `Found ${invalidUrls.length} invalid URLs (e.g., ${invalidUrls[0]}). Only HTTP/HTTPS URLs are supported.`
      );
      return;
    }

    runPipeline(urls);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    validateAndSubmit();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      validateAndSubmit();
    }
  };

  const parsedCount = React.useMemo(() => parseUrls(urlsInput).length, [urlsInput]);

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full max-w-lg space-y-3"
    >
      <div className="space-y-2.5">
        <div className="relative">
          <Globe
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-3.5 size-4 text-zinc-500"
          />
          <Textarea
            name="urls"
            rows={3}
            value={urlsInput}
            onChange={(e) => {
              setUrlsInput(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={handleKeyDown}
            placeholder="https://docs.example.com"
            aria-label="Documentation URLs"
            aria-invalid={Boolean(error)}
            disabled={isRunning}
            className="min-h-[96px] resize-y border-zinc-800 bg-zinc-900/70 py-2.5 pl-9 pr-3 font-mono text-sm leading-relaxed text-zinc-100 placeholder:text-zinc-500 focus-visible:border-zinc-600 focus-visible:ring-zinc-700/50"
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-left text-xs text-zinc-500">
            Enter one or more URLs separated by new lines, commas, or spaces
            {parsedCount > 0 ? ` (${parsedCount} detected)` : ""}.
          </p>

          <Button
            type="submit"
            disabled={isRunning}
            className="h-10 w-full shrink-0 cursor-pointer bg-zinc-100 px-5 text-sm font-medium text-zinc-950 hover:bg-zinc-200 disabled:cursor-not-allowed sm:w-auto"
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
