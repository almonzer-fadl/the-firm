"use client";

import { FileText, ChevronRight } from "lucide-react";
import { useEffect, useState, useCallback } from "react";
import { fetchMemoryFiles, fetchMemoryFile } from "@/lib/gateway";
import { cn } from "@/lib/utils";

export default function MemoryPage() {
  const [files, setFiles] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [content, setContent] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void fetchMemoryFiles().then((f) => {
      setFiles(f);
      if (f.length > 0) {
        setSelected(f[0]);
      }
    });
  }, []);

  const loadFile = useCallback(async (filename: string) => {
    setSelected(filename);
    setLoading(true);
    const text = await fetchMemoryFile(filename);
    setContent(text);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (selected) {
      void loadFile(selected);
    }
  }, [selected, loadFile]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-mono text-2xl tracking-widest text-firm-ghost uppercase font-bold">
          Memory
        </h1>
        <p className="text-xs text-zinc-500 mt-1">Agent memory and context files</p>
      </div>

      <div className="flex gap-4 h-[calc(100vh-200px)]">
        {/* File Tree */}
        <div className="w-56 border border-zinc-800 rounded-lg bg-zinc-950 overflow-y-auto">
          <div className="px-3 py-2.5 border-b border-zinc-800">
            <p className="text-xs text-zinc-500 uppercase tracking-wider font-mono">Files</p>
          </div>
          <div className="py-1">
            {files.map((f) => (
              <button
                key={f}
                onClick={() => void loadFile(f)}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 text-xs transition-colors text-left",
                  selected === f
                    ? "bg-zinc-800 text-firm-ghost"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-300",
                )}
              >
                <FileText size={12} className="flex-shrink-0" />
                <span className="truncate font-mono">{f}</span>
                {selected === f && (
                  <ChevronRight size={10} className="ml-auto text-firm-platinum" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 border border-zinc-800 rounded-lg bg-zinc-950 overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-zinc-800 flex items-center gap-2">
            <FileText size={13} className="text-zinc-500" />
            <span className="text-xs font-mono text-zinc-400">
              {selected || "No file selected"}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {loading ? (
              <p className="text-xs text-zinc-600 animate-pulse">Loading...</p>
            ) : (
              <pre className="text-xs text-zinc-300 font-mono leading-relaxed whitespace-pre-wrap">
                {content || "No content."}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
