import { BookOpen } from "lucide-react";

import { DocuMindForm } from "@/components/documind-form";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="flex w-full max-w-lg flex-col items-center text-center">
        <div className="mb-5 flex size-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/80 text-zinc-200 shadow-sm">
          <BookOpen className="size-5" aria-hidden="true" />
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
          DocuMind
        </h1>

        <p className="mt-2.5 text-sm text-zinc-400 sm:text-base">
          Turn documentation into AI-ready knowledge.
        </p>

        <div className="mt-8 w-full">
          <DocuMindForm />
        </div>
      </div>
    </main>
  );
}
