import { useState, useEffect } from 'react';
import type { DraftState } from '../types';

const DRAFT_KEY = 'corpforge_draft';

export const useDraft = () => {
  const [draft, setDraftState] = useState<DraftState | null>(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      return raw ? (JSON.parse(raw) as DraftState) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (draft) {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } else {
      localStorage.removeItem(DRAFT_KEY);
    }
  }, [draft]);

  const saveDraft = (data: Partial<DraftState>) =>
    setDraftState((prev) => ({ ...prev, ...data }));

  const clearDraft = () => setDraftState(null);

  return { draft, saveDraft, clearDraft };
};
