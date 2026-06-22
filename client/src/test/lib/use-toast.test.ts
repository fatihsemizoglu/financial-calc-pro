import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { reducer } from '../../hooks/use-toast';
import type { Action, State, ToasterToast } from '../../hooks/use-toast';

const makeToast = (overrides: Partial<ToasterToast> = {}): ToasterToast => ({
  id: '1',
  title: 'Test',
  description: 'Test description',
  open: true,
  ...overrides,
});

const makeState = (toasts: ToasterToast[] = []): State => ({ toasts });

describe('use-toast reducer', () => {
  describe('ADD_TOAST', () => {
    it('should add a toast to empty state', () => {
      const toast = makeToast({ id: 'new' });
      const action: Action = { type: 'ADD_TOAST', toast };
      const state = reducer(makeState(), action);
      expect(state.toasts).toHaveLength(1);
      expect(state.toasts[0]?.id).toBe('new');
    });

    it('should replace oldest toast when limit exceeded', () => {
      const old = makeToast({ id: 'old' });
      const newToast = makeToast({ id: 'new' });
      const state = reducer(makeState([old]), {
        type: 'ADD_TOAST',
        toast: newToast,
      });
      // Limit is 1
      expect(state.toasts).toHaveLength(1);
      expect(state.toasts[0]?.id).toBe('new');
    });

    it('should not add duplicate toast by id', () => {
      const toast = makeToast({ id: 'same' });
      const state1 = reducer(makeState(), { type: 'ADD_TOAST', toast });
      const state2 = reducer(state1, { type: 'ADD_TOAST', toast });
      expect(state2.toasts).toHaveLength(1);
    });
  });

  describe('UPDATE_TOAST', () => {
    it('should update specific toast by id', () => {
      const toast = makeToast({ id: '1', title: 'Original' });
      const state = reducer(makeState([toast]), {
        type: 'UPDATE_TOAST',
        toast: { id: '1', title: 'Updated' },
      });
      expect(state.toasts[0]?.title).toBe('Updated');
    });

    it('should return same state if id not found', () => {
      const toast = makeToast({ id: '1' });
      const state = reducer(makeState([toast]), {
        type: 'UPDATE_TOAST',
        toast: { id: 'nonexistent', title: 'X' },
      });
      expect(state.toasts[0]?.id).toBe('1');
    });
  });

  describe('DISMISS_TOAST', () => {
    it('should set open: false for specific toast', () => {
      const toast = makeToast({ id: '1', open: true });
      const state = reducer(makeState([toast]), {
        type: 'DISMISS_TOAST',
        toastId: '1',
      });
      expect(state.toasts[0]?.open).toBe(false);
    });

    it('should dismiss all toasts when toastId undefined', () => {
      const toasts = [makeToast({ id: '1' }), makeToast({ id: '2' })];
      const state = reducer(makeState(toasts), { type: 'DISMISS_TOAST' });
      expect(state.toasts.every((t) => t.open === false)).toBe(true);
    });
  });

  describe('REMOVE_TOAST', () => {
    it('should remove specific toast by id', () => {
      const toasts = [makeToast({ id: '1' }), makeToast({ id: '2' })];
      const state = reducer(makeState(toasts), {
        type: 'REMOVE_TOAST',
        toastId: '1',
      });
      expect(state.toasts).toHaveLength(1);
      expect(state.toasts[0]?.id).toBe('2');
    });

    it('should clear all toasts when toastId undefined', () => {
      const toasts = [makeToast({ id: '1' }), makeToast({ id: '2' })];
      const state = reducer(makeState(toasts), { type: 'REMOVE_TOAST' });
      expect(state.toasts).toHaveLength(0);
    });
  });
});
