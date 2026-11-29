export type PageId =
  | 'splash'
  | 'dashboard'
  | 'objectives'
  | 'apperception'
  | 'materials'
  | 'lab3d'
  | 'missions'
  | 'evaluation'
  | 'results';

export type ComponentCategory = 'Input' | 'Process' | 'Output' | 'Storage';

export type HardwareComponentId =
  | 'keyboard'
  | 'mouse'
  | 'microphone'
  | 'motherboard'
  | 'cpu'
  | 'ram'
  | 'gpu'
  | 'ssd'
  | 'hdd'
  | 'monitor'
  | 'printer'
  | 'speaker';

export interface HardwareComponentInfo {
  id: HardwareComponentId;
  name: string;
  englishName: string;
  category: ComponentCategory;
  shortDesc: string;
  functions: string[];
  characteristics: string[];
  dailyExamples: string[];
  careTip: string;
  cameraPreset: {
    position: [number, number, number];
    target: [number, number, number];
  };
  accentHex: string;
}

export interface LearningObjective {
  id: number;
  code: string;
  title: string;
  description: string;
  stemFocus: 'Science' | 'Technology' | 'Engineering' | 'Mathematics';
  targetActivity: string;
  linkedPage: PageId;
}

export interface ApperceptionPrompt {
  id: string;
  scenarioTitle: string;
  scenarioStory: string;
  question: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
}

export interface MaterialModule {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  durationLabel: string;
  focusComponent: HardwareComponentId;
  explodeRecommended: boolean;
  summary: string;
  keyPoints: {
    heading: string;
    detail: string;
    example: string;
  }[];
  miniCheck: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface Mission1Item {
  id: HardwareComponentId;
  name: string;
  clue: string;
  category: ComponentCategory;
}

export interface Mission2Pair {
  id: string;
  componentName: string;
  componentId: HardwareComponentId;
  roleDescription: string;
  slotLabel: string;
}

export interface Mission3Scenario {
  id: string;
  title: string;
  story: string;
  correctSequence: ComponentCategory[];
  stepDescriptions: Record<ComponentCategory, string>;
  explanation: string;
}

export interface Mission4Case {
  id: string;
  title: string;
  symptom: string;
  context: string;
  options: {
    id: string;
    action: string;
    isCorrect: boolean;
    explanation: string;
  }[];
  hint: string;
}

export interface EvaluationQuestion {
  id: string;
  number: number;
  type: 'multiple-choice' | 'case-analysis' | 'component-role';
  topic: string;
  objectiveRef: number;
  question: string;
  scenario?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface BadgeInfo {
  id: string;
  title: string;
  description: string;
  criteria: string;
  color: string;
}

export type IPOSFlowType = 'idle' | 'typing' | 'audio' | 'saving';

export type CameraViewPreset = 'overview' | 'internals' | 'input' | 'output';

export interface StudentProgress {
  studentName: string;
  avatarId: string;
  visitedPages: PageId[];
  apperceptionDone: boolean;
  materialsRead: string[];
  inspectedComponents: HardwareComponentId[];
  missionScores: {
    mission1: number | null;
    mission2: number | null;
    mission3: number | null;
    mission4: number | null;
  };
  evaluationAnswers: Record<string, number>;
  evaluationSubmitted: boolean;
  reflectionNote: string;
  reflectionHabits: string[];
}
