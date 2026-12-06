import { useEffect, useRef, useState } from "react";
import {
  choices,
  numberBlocks,
  packPages,
  parseCloze,
  roman,
  truths,
  type Block,
  type PaperSettings,
  type ReadingText,
} from "@/lib/paper";
import { readingRows, visibleLineNumber, type ReadingRow } from "@/lib/reading";

function Check({ correct }: { correct: boolean }) {
  return <span className={`exam-check${correct ? " correct" : ""}`}>{correct ? "✓" : ""}</span>;
}
export function Question({
  block,
  number,
  teacher,
}: {
  block: Block;
  number: number;
  teacher: boolean;
}) {
  if (block.type === "section") return <div className="paper-section">{block.text}</div>;
  const [clozePrompt, ...clozeBody] = block.text.split("\n");
  return (
    <div className="paper-question">
      <div className="question-prompt">
        <span className="question-number">{number}.</span>
        <span className="question-copy">
          {block.type === "cloze"
            ? clozeBody.length
              ? clozePrompt
              : "Complete the summary below."
            : block.text}
        </span>
        {block.marks > 0 && (
          <span className="question-marks">
            ({block.marks} {block.marks === 1 ? "mark" : "marks"})
          </span>
        )}
      </div>
      {block.type === "short" && (
        <div className="answer-lines">
          {Array.from({ length: block.lines }, (_, i) => (
            <div className="answer-line" key={i}>
              {teacher && i === 0 ? <span className="model-answer">{block.answer}</span> : "\u00a0"}
            </div>
          ))}
        </div>
      )}
      {block.type === "mc" && (
        <div className="mc-content">
          <div className="mc-options">
            {block.options.map((option, i) => (
              <div className="mc-option" key={i}>
                <span>{choices[i]}.</span>
                <span>{option}</span>
              </div>
            ))}
          </div>
          <div className="mc-grid">
            {choices.map((choice) => (
              <div key={choice}>
                {choice}
                <br />
                <Check correct={teacher && block.correct === choice} />
              </div>
            ))}
          </div>
        </div>
      )}
      {block.type === "tf" && (
        <table className="truth-table">
          <thead>
            <tr>
              <th></th>
              {truths.map((t) => (
                <th key={t}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.statements.map((statement, i) => (
              <tr key={statement.id}>
                <td>
                  <span className="statement-number">({roman(i + 1)})</span>
                  {statement.text}
                </td>
                {truths.map((t) => (
                  <td key={t}>
                    <Check correct={teacher && statement.answer === t} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {block.type === "cloze" && (
        <div className="cloze-paragraph">
          {parseCloze(clozeBody.length ? clozeBody.join("\n") : block.text).map((part, i) =>
            part.answer ? (
              <span className="cloze-blank" key={i}>
                ({roman(part.number)}){" "}
                <span className={`cloze-answer${teacher ? " model-answer" : ""}`}>
                  {teacher ? part.text : "\u00a0"}
                </span>
              </span>
            ) : (
              <span key={i}>{part.text}</span>
            ),
          )}
        </div>
      )}
    </div>
  );
}
function Footer({
  settings,
  page,
  reading,
}: {
  settings: PaperSettings;
  page: number;
  reading: boolean;
}) {
  return (
    <footer className="paper-footer">
      {!reading && (
        <div className="footer-warning">Answers written in the margins will not be marked.</div>
      )}
      <div className="footer-row">
        <span>
          {settings.code}-{page}
        </span>
        <span>{page}</span>
        <span>{reading ? "Reading Passages" : ""}</span>
      </div>
    </footer>
  );
}
function Header({ settings, marks }: { settings: PaperSettings; marks: number }) {
  return (
    <header className="paper-header">
      <div className="paper-titles">
        <div className="exam-title">{settings.title}</div>
        <div>ENGLISH LANGUAGE</div>
        <div>PAPER 1 PART {settings.part}</div>
        <div className="book-title">QUESTION-ANSWER BOOK</div>
        <div className="subtitle">
          {settings.part === "A"
            ? "COMPULSORY"
            : settings.part === "B1"
              ? "EASY SECTION"
              : "DIFFICULT SECTION"}
        </div>
      </div>
      <div className="part-badge">
        <strong>{settings.part}</strong>
        <div>({marks} marks)</div>
      </div>
      <div className="paper-instruction">{settings.instruction}</div>
    </header>
  );
}
function ReadingLine({ row }: { row: ReadingRow }) {
  if (row.kind === "heading")
    return (
      <div className="reading-headline">
        <div className="reading-text-label">Text {row.textNumber}</div>
        {row.title}
      </div>
    );
  if (row.kind === "gap") return <div className="reading-gap" />;
  return (
    <div className="reading-line">
      <span className="reading-line-number">{visibleLineNumber(row.line)}</span>
      <span>{row.text}</span>
    </div>
  );
}
export function PaperPreview({
  blocks,
  texts,
  settings,
  teacher,
  reading,
  onPageCount,
}: {
  blocks: Block[];
  texts: ReadingText[];
  settings: PaperSettings;
  teacher: boolean;
  reading: boolean;
  onPageCount: (n: number) => void;
}) {
  const measured = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<number[][]>([blocks.map((_, i) => i)]);
  const [rows, setRows] = useState<ReadingRow[]>(() => readingRows(texts, (s) => s.length * 6.7));
  const numbered = numberBlocks(blocks);
  const marks = blocks.reduce((sum, b) => sum + b.marks, 0);
  useEffect(() => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (context) {
      context.font = '15px "Times New Roman"';
      setRows(readingRows(texts, (s) => context.measureText(s).width));
    }
  }, [texts]);
  useEffect(() => {
    const element = measured.current;
    if (!element) return;
    const update = () => {
      const heights = Array.from(element.children).map(
        (child) => child.getBoundingClientRect().height + (reading ? 0 : 24),
      );
      setPages(packPages(heights, reading ? 866 : 680, 900));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [blocks, teacher, reading, rows]);
  useEffect(() => onPageCount(pages.length), [pages.length, onPageCount]);
  return (
    <>
      <div className="paper-measure" ref={measured} aria-hidden="true">
        {reading
          ? rows.map((row, i) => (
              <div key={i}>
                <ReadingLine row={row} />
              </div>
            ))
          : numbered.map(({ block, number }) => (
              <div key={block.id}>
                <Question block={block} number={number} teacher={teacher} />
              </div>
            ))}
      </div>
      <div className="paper-stack">
        {pages.map((indices, pageIndex) => (
          <article
            className="paper-page"
            aria-label={`Paper page ${pageIndex + 1}`}
            key={pageIndex}
          >
            {reading ? (
              pageIndex === 0 && (
                <div className="reading-header">
                  {settings.title} · ENGLISH LANGUAGE
                  <br />
                  PAPER 1 · READING PASSAGES
                </div>
              )
            ) : (
              <>
                {pageIndex === 0 && <Header settings={settings} marks={marks} />}
                <div className="margin-warning left">
                  Answers written in the margins will not be marked.
                </div>
                <div className="margin-warning right">
                  Answers written in the margins will not be marked.
                </div>
              </>
            )}
            {indices.map((index) => {
              if (reading) {
                const row = rows[index];
                return row ? <ReadingLine key={index} row={row} /> : null;
              }
              const item = numbered[index];
              return item ? <Question key={item.block.id} {...item} teacher={teacher} /> : null;
            })}
            {!reading && pageIndex === pages.length - 1 && (
              <div className="end-part">END OF PART {settings.part}</div>
            )}
            <Footer settings={settings} page={pageIndex + 1} reading={reading} />
          </article>
        ))}
      </div>
    </>
  );
}
