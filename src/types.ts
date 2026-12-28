export interface OutlineSegment {
  type: 'text' | 'link';
  text: string;
  id?: string;
  kind?: 'question' | 'topic';
  red?: boolean;
  redSubstrings?: string[];
}

export interface OutlineBlock {
  kind: 'bullet_triangle' | 'bullet_check' | 'indent' | 'subnote';
  segments: OutlineSegment[];
}

export interface OutlineChapter {
  id: string;
  heading: string;
  subtitle: string;
  blocks: OutlineBlock[];
}

export interface VerbatimOutline {
  docTitle: string;
  docSubtitle: string;
  docLead: string;
  chapters: OutlineChapter[];
}

export interface FormulaChip {
  label: string;
  latex: string;
}

export interface TargetNote {
  directAnswer: string;
  examKeyFormulas: FormulaChip[];
  scoringChecklist: string[];
}

export interface SlideNote {
  slideHeadline: string;
  outlineLink: string;
  deepWalkthrough: string[];
  examTip: string;
}

export interface SlideItemMeta {
  slideId: string;
  sourceType: 'pptx' | 'teacher_pdf' | 'supplement_pdf';
  sourceBadge: string;
  deckSlug: string;
  deckFile: string;
  deckName: string;
  pageNum: number;
  chapterId: string;
  imgRel: string;
  width: number;
  height: number;
  note: SlideNote;
}

export interface TargetSlideRef {
  slideId: string;
  questionIds: string[];
}

export interface OutlineTarget {
  id: string;
  kind: 'question' | 'topic';
  orderIndex: number;
  chapterHeading: string;
  chapterId: string;
  shortTitle: string;
  verbatimText: string;
  note: TargetNote;
  slides: TargetSlideRef[];
}

export interface PracticeOption {
  key: string;
  text: string;
}

export interface TextbookAnchor {
  corpusId: string;
  chapter: string;
  section: string;
  page: string;
  fullText: string;
  highlight: string;
  marginNote: string;
  priorityTag?: string;
  focusTag?: string;
}

export interface PracticeQuestion {
  id: string;
  paperId: number;
  paperTitle: string;
  paperCategory: string;
  num: number;
  type: string;
  score: string;
  chapterId: string;
  sourceLabel: string;
  stemMarkdown: string;
  options: PracticeOption[];
  answerKeys?: string[];
  answerMarkdown: string;
  hasDiagram: boolean;
  anchors: TextbookAnchor[];
}

export interface SprintDataset {
  meta: {
    version: string;
    generatedAt: string;
    totalQuestionsInOutline: number;
    totalTopicsInOutline: number;
    totalTargets: number;
    totalUniqueSlides: number;
    totalSlideCards: number;
    totalPracticeQuestions: number;
    totalSourceDecks: number;
  };
  outline: VerbatimOutline;
  targetOrder: string[];
  targets: Record<string, OutlineTarget>;
  slides: Record<string, SlideItemMeta>;
  questions: Record<string, PracticeQuestion>;
}

export interface SprintProgressState {
  version: 2;
  checkedSlides: Record<string, boolean>;
  masteredTargets: Record<string, boolean>;
  selectedOptions: Record<string, string[]>;
  submittedQuestions: Record<string, boolean>;
  scratchNotes: Record<string, string>;
  openAnswers: Record<string, boolean>;
  answerOpen: boolean;
  lastView: 'outline' | 'studio';
  lastTargetId?: string;
  lastSlideIndex?: number;
  lastQuestionId?: string;
  outlineScrollY?: number;
  studioScrollY?: number;
  updatedAt: number;
}
