import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../lib/supabase-pool', () => ({
  default: {
    getInstance: vi.fn(() => ({
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          limit: vi.fn(() => ({
            then: vi.fn(),
          })),
        })),
      })),
    })),
    testConnection: vi.fn(),
  },
}));

import {
  getSupabase,
  runWithServiceRole,
  runWithSupabase,
  createSupabaseClient,
} from '../database';
import type { SupabaseClient } from '@supabase/supabase-js';

describe('database RLS context', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('getSupabase should throw when no context is set', () => {
    expect(() => getSupabase()).toThrow('No request-scoped Supabase client found');
  });

  it('runWithSupabase should provide a context for getSupabase', () => {
    const mockClient = { from: vi.fn() } as unknown as SupabaseClient;
    runWithSupabase(mockClient, () => {
      const client = getSupabase();
      expect(client).toBe(mockClient);
    });
  });

  it('runWithServiceRole should provide a service-role context for getSupabase', () => {
    runWithServiceRole(() => {
      const client = getSupabase();
      expect(client).toBeDefined();
      expect(typeof client.from).toBe('function');
    });
  });

  it('getSupabase should return the correct scoped client in nested contexts', () => {
    const rlsClient = { from: vi.fn().mockReturnValue('rls') } as unknown as SupabaseClient;

    runWithSupabase(rlsClient, () => {
      const outer = getSupabase();
      expect(outer).toBe(rlsClient);

      runWithServiceRole(() => {
        const inner = getSupabase();
        expect(inner).not.toBe(rlsClient);
        expect(inner).toBeDefined();
      });

      const afterInner = getSupabase();
      expect(afterInner).toBe(rlsClient);
    });
  });
});

describe('createSupabaseClient', () => {
  it('should create a client with anon key when no token provided', () => {
    process.env.SUPABASE_URL = 'https://test.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'test-anon-key';
    const client = createSupabaseClient();
    expect(client).toBeDefined();
    expect(typeof client.from).toBe('function');
  });

  it('should create a client with auth token when provided', () => {
    process.env.SUPABASE_URL = 'https://test.supabase.co';
    process.env.SUPABASE_ANON_KEY = 'test-anon-key';
    const client = createSupabaseClient('test-token');
    expect(client).toBeDefined();
    expect(typeof client.from).toBe('function');
  });

  it('should throw when credentials are missing', () => {
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_ANON_KEY;
    expect(() => createSupabaseClient()).toThrow('Missing SUPABASE_URL or SUPABASE_ANON_KEY');
  });
});
