export interface SlideDef {
  id: string;
  actIndex: number; // 0=Intro, 1=How Apps Work, 2=Uber System Design, 3=Build a Screen, 4=Build with AI
  actLabel: string;
  title: string;
  steps: number;
  notes: string;
  render: () => string;
  onEnter?: () => void;
  onStep?: (step: number) => void;
  onLeave?: () => void;
}
