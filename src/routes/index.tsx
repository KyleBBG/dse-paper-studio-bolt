import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  BookOpen,
  Check,
  FileText,
  GraduationCap,
  Layers2,
  Printer,
  ScanEye,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Editor } from "@/components/studio/editor";
import { PaperPreview } from "@/components/studio/paper-preview";
import { initialBlocks, initialTexts, type PaperSettings } from "@/lib/paper";
export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "DSE Paper Studio — HKDSE English Reading Paper Editor" },
      {
        name: "description",
        content:
          "Create authentic HKDSE English Paper 1 reading passages and question-answer books with live A4 previews and teacher answer keys.",
      },
      { property: "og:title", content: "DSE Paper Studio — HKDSE English Paper 1" },
      {
        property: "og:description",
        content:
          "A focused workspace for creating, editing and printing authentic HKDSE reading papers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});
function Index() {
  const [blocks, setBlocks] = useState(initialBlocks);
  const [texts, setTexts] = useState(initialTexts);
  const [settings, setSettings] = useState<PaperSettings>({
    title: "HKDSE 2026",
    part: "A",
    code: "2026-DSE-ENG LANG 1-A",
    instruction: "Read Text 1 and answer questions 1–4.",
  });
  const [reading, setReading] = useState(false);
  const [teacher, setTeacher] = useState(false);
  const [pageCount, setPageCount] = useState(1);
  return (
    <main className="studio">
      <header className="app-header">
        <div className="brand">
          <div className="brand-symbol">
            <Layers2 size={23} strokeWidth={1.7} />
          </div>
          <div>
            <div className="brand-title">DSE Paper Studio</div>
            <div className="brand-caption">ENGLISH LANGUAGE · PAPER 1</div>
          </div>
        </div>
        <nav className="doc-tabs" aria-label="Document view">
          <Button
            variant="ghost"
            data-active={!reading}
            aria-pressed={!reading}
            onClick={() => setReading(false)}
          >
            <FileText />
            Question-Answer Book
          </Button>
          <Button
            variant="ghost"
            data-active={reading}
            aria-pressed={reading}
            onClick={() => setReading(true)}
          >
            <BookOpen />
            Reading Passages
          </Button>
        </nav>
        <div className="header-actions">
          <span className="session-note">
            <Check size={13} />
            Current session
          </span>
          <Button onClick={() => window.print()}>
            <Printer />
            Export / Print PDF
          </Button>
        </div>
      </header>
      <div className="workspace">
        <Editor {...{ blocks, setBlocks, texts, setTexts, settings, setSettings, reading }} />
        <section className="preview-panel" aria-label="Live paper preview">
          <div className="preview-toolbar">
            <div className="preview-title">
              <span className="live-dot" />
              Live preview
            </div>
            <div className="mode-tabs" role="group" aria-label="Preview mode">
              <Button
                variant="ghost"
                data-active={!teacher}
                aria-pressed={!teacher}
                onClick={() => setTeacher(false)}
              >
                <GraduationCap />
                Student Mode
              </Button>
              <Button
                variant="ghost"
                data-active={teacher}
                aria-pressed={teacher}
                onClick={() => setTeacher(true)}
              >
                <ShieldCheck />
                Teacher Answer Key
              </Button>
            </div>
          </div>
          <div className="preview-scroll">
            <div className="page-caption">
              <span>
                {reading ? "Reading passages" : "Question-answer book"}
                <span className="mx-2">/</span>Part {settings.part}
              </span>
              <span>A4 · 210 × 297 mm</span>
            </div>
            <PaperPreview
              {...{ blocks, texts, settings, teacher, reading }}
              onPageCount={setPageCount}
            />
          </div>
          <div className="preview-status">
            <span>
              <FileText size={12} />
              {pageCount} {pageCount === 1 ? "page" : "pages"}
              <span className="mx-1">·</span>A4 portrait
            </span>
            <span className={teacher ? "teacher-indicator" : ""}>
              <ScanEye size={12} />
              {teacher ? "Answer key visible" : "Student copy"}
              <span className="mx-1">·</span>Print ready
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}
