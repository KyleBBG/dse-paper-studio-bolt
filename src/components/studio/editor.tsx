import {
  cloneElement,
  isValidElement,
  useId,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  GripVertical,
  ListChecks,
  ListPlus,
  Minus,
  Plus,
  Settings2,
  TextCursorInput,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  answerLines,
  choices,
  createBlock,
  labels,
  numberBlocks,
  truths,
  type Block,
  type BlockType,
  type Choice,
  type PaperSettings,
  type ReadingText,
  type Truth,
} from "@/lib/paper";
export function Field({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {isValidElement(children)
        ? cloneElement(children as ReactElement<{ id?: string }>, { id })
        : children}
    </div>
  );
}
const blockIcons: Record<BlockType, typeof AlignLeft> = {
  section: AlignLeft,
  short: AlignLeft,
  mc: ListChecks,
  tf: ListChecks,
  cloze: TextCursorInput,
};
export function Editor({
  blocks,
  setBlocks,
  texts,
  setTexts,
  settings,
  setSettings,
  reading,
}: {
  blocks: Block[];
  setBlocks: (b: Block[]) => void;
  texts: ReadingText[];
  setTexts: (t: ReadingText[]) => void;
  settings: PaperSettings;
  setSettings: (p: PaperSettings) => void;
  reading: boolean;
}) {
  const [details, setDetails] = useState(true);
  const [open, setOpen] = useState("q1");
  const [menu, setMenu] = useState(false);
  const update = (id: string, patch: Partial<Block>) =>
    setBlocks(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const reorder = (index: number, direction: number) => {
    const next = [...blocks];
    const current = next[index];
    const other = next[index + direction];
    if (!current || !other) return;
    next[index] = other;
    next[index + direction] = current;
    setBlocks(next);
  };
  const moveText = (index: number, direction: number) => {
    const next = [...texts];
    const current = next[index];
    const other = next[index + direction];
    if (!current || !other) return;
    next[index] = other;
    next[index + direction] = current;
    setTexts(next);
  };
  const add = (type: BlockType) => {
    const block = createBlock(type);
    setBlocks([...blocks, block]);
    setOpen(block.id);
    setMenu(false);
  };
  const changeText = (id: string, patch: Partial<ReadingText>) =>
    setTexts(texts.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  const questionCount = blocks.filter((b) => b.type !== "section").length;
  return (
    <aside className="editor-panel">
      <div className="editor-heading">
        <div className="eyebrow">
          <span className="live-dot" />
          Paper editor
        </div>
        <h1>{reading ? "Reading passages" : "Question-answer book"}</h1>
        <p>
          {reading
            ? `${texts.length} ${texts.length === 1 ? "text" : "texts"}`
            : `${questionCount} questions`}
          <span className="mx-2">·</span>Part {settings.part}
          {!reading && (
            <>
              <span className="mx-2">·</span>
              {blocks.reduce((n, b) => n + b.marks, 0)} marks
            </>
          )}
        </p>
      </div>
      <div className="editor-scroll">
        <Button
          variant="ghost"
          className="details-toggle"
          onClick={() => setDetails(!details)}
          aria-expanded={details}
        >
          <span className="flex items-center gap-2">
            <Settings2 size={14} />
            Paper details
          </span>
          {details ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </Button>
        {details && (
          <div className="details-fields">
            <div className="field-row">
              <Field label="Exam title">
                <Input
                  value={settings.title}
                  onChange={(e) => setSettings({ ...settings, title: e.target.value })}
                />
              </Field>
              <Field label="Part">
                <select
                  value={settings.part}
                  onChange={(e) => {
                    const part = e.target.value as PaperSettings["part"];
                    setSettings({
                      ...settings,
                      part,
                      code: settings.code.replace(/-(A|B1|B2)$/, `-${part}`),
                    });
                  }}
                >
                  <option>A</option>
                  <option>B1</option>
                  <option>B2</option>
                </select>
              </Field>
            </div>
            <Field label="Paper code">
              <Input
                value={settings.code}
                onChange={(e) => setSettings({ ...settings, code: e.target.value })}
              />
            </Field>
            {!reading && (
              <Field label="Instructions">
                <Textarea
                  rows={2}
                  value={settings.instruction}
                  onChange={(e) => setSettings({ ...settings, instruction: e.target.value })}
                />
              </Field>
            )}
          </div>
        )}
        <div className="blocks-label">
          <span>{reading ? "READING TEXTS" : "QUESTION BLOCKS"}</span>
          <span>{reading ? texts.length : blocks.length} blocks</span>
        </div>
        {reading
          ? texts.map((text, index) => (
              <div className="block-card is-open" key={text.id}>
                <div className="block-bar">
                  <GripVertical className="block-grip" size={14} />
                  <span className="question-chip">T{index + 1}</span>
                  <strong className="flex-1 text-xs">Text {index + 1}</strong>
                  <div className="block-actions">
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Move text up"
                      aria-label={`Move Text ${index + 1} up`}
                      disabled={index === 0}
                      onClick={() => moveText(index, -1)}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Move text down"
                      aria-label={`Move Text ${index + 1} down`}
                      disabled={index === texts.length - 1}
                      onClick={() => moveText(index, 1)}
                    >
                      <ArrowDown />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Delete text"
                      aria-label={`Delete Text ${index + 1}`}
                      onClick={() => setTexts(texts.filter((t) => t.id !== text.id))}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
                <div className="block-body">
                  <Field label="Headline">
                    <Input
                      value={text.title}
                      onChange={(e) => changeText(text.id, { title: e.target.value })}
                    />
                  </Field>
                  <Field label="Passage">
                    <Textarea
                      rows={15}
                      value={text.body}
                      onChange={(e) => changeText(text.id, { body: e.target.value })}
                    />
                  </Field>
                </div>
              </div>
            ))
          : numberBlocks(blocks).map(({ block, number }, index) => {
              const expanded = open === block.id;
              const Icon = blockIcons[block.type];
              return (
                <div className={`block-card${expanded ? " is-open" : ""}`} key={block.id}>
                  <div className="block-bar">
                    <GripVertical className="block-grip" size={14} />
                    <Button
                      variant="ghost"
                      className="block-expand"
                      onClick={() => setOpen(expanded ? "" : block.id)}
                      aria-expanded={expanded}
                      aria-label={`Edit ${block.type === "section" ? block.text : `question ${number}`}`}
                    >
                      <span className="question-chip">
                        {block.type === "section" ? <Icon size={12} /> : `Q${number}`}
                      </span>
                      <span className="block-kind">
                        {block.type === "section" ? block.text : labels[block.type]}
                      </span>
                    </Button>
                    <div className="block-actions">
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Move block up"
                        aria-label={`Move block ${index + 1} up`}
                        disabled={index === 0}
                        onClick={() => reorder(index, -1)}
                      >
                        <ArrowUp />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Move block down"
                        aria-label={`Move block ${index + 1} down`}
                        disabled={index === blocks.length - 1}
                        onClick={() => reorder(index, 1)}
                      >
                        <ArrowDown />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Delete block"
                        aria-label={`Delete block ${index + 1}`}
                        onClick={() => setBlocks(blocks.filter((b) => b.id !== block.id))}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-5 p-0"
                      title={expanded ? "Collapse block" : "Expand block"}
                      onClick={() => setOpen(expanded ? "" : block.id)}
                    >
                      {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </Button>
                  </div>
                  {expanded ? (
                    <div className="block-body">
                      <Field
                        label={
                          block.type === "section"
                            ? "Section title"
                            : block.type === "cloze"
                              ? "Question and summary"
                              : "Question"
                        }
                      >
                        {block.type === "section" ? (
                          <Input
                            value={block.text}
                            onChange={(e) => update(block.id, { text: e.target.value })}
                          />
                        ) : (
                          <Textarea
                            rows={block.type === "cloze" ? 6 : 3}
                            value={block.text}
                            onChange={(e) => update(block.id, { text: e.target.value })}
                          />
                        )}
                      </Field>
                      {block.type !== "section" && (
                        <div className="field-row">
                          <Field label="Marks">
                            <Input
                              type="number"
                              min={0}
                              max={100}
                              value={block.marks}
                              onChange={(e) =>
                                update(block.id, { marks: Math.max(0, Number(e.target.value)) })
                              }
                            />
                          </Field>
                          {block.type === "short" && (
                            <Field label="Answer lines">
                              <div className="stepper">
                                <Button
                                  variant="ghost"
                                  title="Fewer answer lines"
                                  aria-label="Fewer answer lines"
                                  disabled={block.lines === 1}
                                  onClick={() =>
                                    update(block.id, { lines: answerLines(block.lines - 1) })
                                  }
                                >
                                  <Minus size={12} />
                                </Button>
                                <span>{block.lines}</span>
                                <Button
                                  variant="ghost"
                                  title="More answer lines"
                                  aria-label="More answer lines"
                                  disabled={block.lines === 5}
                                  onClick={() =>
                                    update(block.id, { lines: answerLines(block.lines + 1) })
                                  }
                                >
                                  <Plus size={12} />
                                </Button>
                              </div>
                            </Field>
                          )}
                        </div>
                      )}
                      {block.type === "short" && (
                        <Field label="Model answer">
                          <Textarea
                            className="answer-field"
                            rows={2}
                            placeholder="Add a model answer…"
                            value={block.answer}
                            onChange={(e) => update(block.id, { answer: e.target.value })}
                          />
                        </Field>
                      )}
                      {block.type === "mc" && (
                        <>
                          <div className="options-editor">
                            {block.options.map((option, i) => (
                              <label className="option-field" key={i}>
                                <span className="option-letter">{choices[i]}</span>
                                <Input
                                  value={option}
                                  aria-label={`Option ${choices[i]}`}
                                  onChange={(e) =>
                                    update(block.id, {
                                      options: block.options.map((v, j) =>
                                        i === j ? e.target.value : v,
                                      ),
                                    })
                                  }
                                />
                              </label>
                            ))}
                          </div>
                          <Field label="Correct answer">
                            <select
                              className="answer-field"
                              value={block.correct}
                              onChange={(e) =>
                                update(block.id, { correct: e.target.value as Choice })
                              }
                            >
                              {choices.map((c) => (
                                <option key={c}>{c}</option>
                              ))}
                            </select>
                          </Field>
                        </>
                      )}
                      {block.type === "tf" && (
                        <>
                          <div className="field">
                            <span>Statements & answers</span>
                          </div>
                          {block.statements.map((s, i) => (
                            <div className="statement-editor" key={s.id}>
                              <Textarea
                                aria-label={`Statement ${i + 1}`}
                                value={s.text}
                                rows={2}
                                onChange={(e) =>
                                  update(block.id, {
                                    statements: block.statements.map((t) =>
                                      t.id === s.id ? { ...t, text: e.target.value } : t,
                                    ),
                                  })
                                }
                              />
                              <select
                                aria-label={`Answer to statement ${i + 1}`}
                                value={s.answer}
                                onChange={(e) =>
                                  update(block.id, {
                                    statements: block.statements.map((t) =>
                                      t.id === s.id ? { ...t, answer: e.target.value as Truth } : t,
                                    ),
                                  })
                                }
                              >
                                {truths.map((t) => (
                                  <option key={t}>{t}</option>
                                ))}
                              </select>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-6"
                                title="Delete statement"
                                onClick={() =>
                                  update(block.id, {
                                    statements: block.statements.filter((t) => t.id !== s.id),
                                  })
                                }
                              >
                                <Trash2 size={12} />
                              </Button>
                            </div>
                          ))}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              update(block.id, {
                                statements: [
                                  ...block.statements,
                                  { id: crypto.randomUUID(), text: "", answer: "T" },
                                ],
                              })
                            }
                          >
                            <Plus />
                            Add statement
                          </Button>
                        </>
                      )}
                      {block.type === "cloze" && (
                        <div className="flex items-center gap-2 text-xs text-primary">
                          <TextCursorInput size={13} />
                          <span>{parseAnswers(block.text)} model answers</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    block.type !== "section" && (
                      <div className="block-summary">{block.text.split("\n")[0]}</div>
                    )
                  )}
                </div>
              );
            })}
      </div>
      <div className="editor-bottom">
        {reading ? (
          <Button
            variant="outline"
            className="w-full"
            onClick={() =>
              setTexts([...texts, { id: crypto.randomUUID(), title: "Untitled passage", body: "" }])
            }
          >
            <Plus />
            Add reading text
          </Button>
        ) : (
          <div className="add-block">
            {menu && (
              <div className="add-menu">
                {(Object.keys(labels) as BlockType[]).map((type) => {
                  const Icon = blockIcons[type];
                  return (
                    <Button variant="ghost" key={type} onClick={() => add(type)}>
                      <Icon />
                      {labels[type]}
                    </Button>
                  );
                })}
              </div>
            )}
            <Button variant="outline" onClick={() => setMenu(!menu)} aria-expanded={menu}>
              <ListPlus />
              Add question block
              <ChevronDown />
            </Button>
          </div>
        )}
        <div className="editor-bottom-note">
          <Check className="mr-1 inline" size={11} />
          Changes appear in your preview
        </div>
      </div>
    </aside>
  );
}
function parseAnswers(text: string) {
  return (text.match(/\[[^\]]+\]/g) ?? []).length;
}
