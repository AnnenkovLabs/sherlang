import type { ReactNode, CSSProperties, ReactElement } from 'react';
import type { DetectOptions, Prompt, Result, Candidate, LayoutObservation } from './index';

export interface UseSherlang {
  status: 'idle' | 'detecting' | 'ready' | 'error';
  error: unknown;
  result: Result | null;
  language: string | null;
  confidence: number;
  prompt: Prompt | null;
  candidates: Candidate[];
  choose(lang: string, opts?: { remember?: boolean }): void;
  dismiss(): void;
  reset(): void;
  feedTyped(obs: LayoutObservation[]): void;
}

export function useSherlang(options?: DetectOptions & { observeKeyboard?: boolean; onChoose?: (lang: string) => void }): UseSherlang;
export function LanguagePrompt(props: {
  prompt: Prompt | null;
  onChoose?: (tag: string, meta: { remember: boolean }) => void;
  onDismiss?: () => void;
  all?: Candidate[];
  render?: (api: { prompt: Prompt; pick: (tag: string) => void; remember: boolean; setRemember: (v: boolean) => void; all: Candidate[] }) => ReactElement | null;
  className?: string;
  style?: CSSProperties;
}): ReactElement | null;
export function SherlangProvider(props: DetectOptions & { children?: ReactNode; prompt?: boolean }): ReactElement;
export function useLanguage(): UseSherlang;
