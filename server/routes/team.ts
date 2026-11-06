import { type Express, type Request, type Response } from 'express';
import { asyncHandler } from '../lib/error-handler.js';
import { logger } from '../lib/logger.js';
import { apiCache } from '../lib/cache-manager.js';
import { getSupabase, runWithServiceRole } from '../database.js';
import { requireAuth, requireRole } from '../lib/authMiddleware.js';
import { logActivity } from '../lib/activityLogger.js';
import { insertTeamMemberSchema, updateTeamMemberSchema, type TeamMember } from '@shared/schema';

/**
 * Team Management Routes (Ekibimiz Bölümü & Yönetimi).
 *
 * Public: GET /api/team
 * Admin:  GET/POST /api/admin/team, PUT/DELETE /api/admin/team/:id
 */

const CACHE_KEY_PUBLIC_TEAM = 'team:public:all';

interface TeamMemberRow {
  id: string;
  name: string;
  title: string;
  bio: string | null;
  specialties: string[] | null;
  photo_url: string | null;
  whatsapp: string | null;
  social_links: Record<string, string | null> | null;
  sort_order: number;
  is_active: boolean;
  created_at: string | null;
  updated_at: string | null;
}

export const DEFAULT_TEAM_MEMBERS: TeamMember[] = [
  {
    id: '11111111-1111-4111-a111-111111111111',
    name: 'Fatih Semizoğlu',
    title: 'Kurucu & Baş Finansal Analist',
    bio: "10 yılı aşkın finans, vergi mevzuatı ve yazılım mimarisi tecrübesiyle FinancialCalcPro'nun kurucusu. Karmaşık vergi algoritmaları ve finansal modelleme üzerine odaklanmaktadır.",
    specialties: ['Vergi Hukuku', 'Finansal Modelleme', 'Yatırım Analizi', 'Sistem Mimarisi'],
    photoUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    whatsapp: '+905550000001',
    socialLinks: {
      linkedin: 'https://linkedin.com',
      twitter: 'https://x.com',
      github: 'https://github.com',
      email: 'fatih@financialcalcpro.com',
    },
    sortOrder: 1,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '22222222-2222-4222-a222-222222222222',
    name: 'Ahmet Yılmaz',
    title: 'Kıdemli Muhasebe & SGK Uzmanı (SMMM)',
    bio: 'Bordro, kıdem/ihbar tazminatları, asgari işçilik ve SGK teşvikleri konusunda uzman serbest muhasebeci mali müşavir.',
    specialties: ['Bordro & Maaş', 'SGK Mevzuatı', 'Kıdem & İhbar', 'İş Hukuku'],
    photoUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    whatsapp: '+905550000002',
    socialLinks: {
      linkedin: 'https://linkedin.com',
      email: 'ahmet@financialcalcpro.com',
    },
    sortOrder: 2,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '33333333-3333-4333-a333-333333333333',
    name: 'Zeynep Kaya',
    title: 'Bankacılık & Kredi Danışmanı',
    bio: 'Konut, ticari ve taşıt kredileri ile bileşik faiz amortisman tabloları konusunda uzman bankacılık geçmişli analist.',
    specialties: ['Konut Kredisi', 'Bileşik Faiz', 'Mevduat Getirisi', 'Nakit Akışı'],
    photoUrl:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    whatsapp: '+905550000003',
    socialLinks: {
      linkedin: 'https://linkedin.com',
      twitter: 'https://x.com',
      email: 'zeynep@financialcalcpro.com',
    },
    sortOrder: 3,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '44444444-4444-4444-a444-444444444444',
    name: 'Mehmet Demir',
    title: 'Yazılım Mühendisi & Veri Analisti',
    bio: 'TCMB EVDS ve TÜİK makroekonomik verilerinin anlık entegrasyonu, endeks algoritmaları ve veri görselleştirme uzmanı.',
    specialties: [
      'TCMB EVDS Entegrasyonu',
      'Enflasyon Endeksleri',
      'Veri Analitiği',
      'API Mimarisi',
    ],
    photoUrl:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    whatsapp: '+905550000004',
    socialLinks: {
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
      email: 'mehmet@financialcalcpro.com',
    },
    sortOrder: 4,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

function mapRow(row: TeamMemberRow): TeamMember {
  return {
    id: row.id,
    name: row.name,
    title: row.title,
    bio: row.bio ?? null,
    specialties: Array.isArray(row.specialties) ? row.specialties : [],
    photoUrl: row.photo_url ?? null,
    whatsapp: row.whatsapp ?? null,
    socialLinks: (row.social_links as Record<string, string | null>) ?? {},
    sortOrder: typeof row.sort_order === 'number' ? row.sort_order : 100,
    isActive: row.is_active !== false,
    createdAt: row.created_at ?? new Date().toISOString(),
    updatedAt: row.updated_at ?? null,
  };
}

async function fetchActiveTeamMembers(): Promise<TeamMember[]> {
  try {
    const { data, error } = await runWithServiceRole(() => getSupabase())
      .from('team_members')
      .select('*')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      logger.warn(
        '[Team] Failed to fetch team members from DB, falling back to defaults:',
        error.message,
      );
      return DEFAULT_TEAM_MEMBERS;
    }

    if (!data || data.length === 0) {
      return DEFAULT_TEAM_MEMBERS;
    }

    return (data as TeamMemberRow[]).map(mapRow);
  } catch (err) {
    logger.warn('[Team] Exception fetching team members, falling back to defaults:', err);
    return DEFAULT_TEAM_MEMBERS;
  }
}

async function fetchAllTeamMembersAdmin(): Promise<TeamMember[]> {
  try {
    const { data, error } = await runWithServiceRole(() => getSupabase())
      .from('team_members')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (error) {
      logger.warn('[TeamAdmin] Failed to fetch team members from DB:', error.message);
      return DEFAULT_TEAM_MEMBERS;
    }

    if (!data || data.length === 0) {
      return DEFAULT_TEAM_MEMBERS;
    }

    return (data as TeamMemberRow[]).map(mapRow);
  } catch (err) {
    logger.warn('[TeamAdmin] Exception fetching all team members:', err);
    return DEFAULT_TEAM_MEMBERS;
  }
}

export function registerTeamRoutes(app: Express): void {
  // Public: List active team members
  app.get(
    '/api/team',
    asyncHandler(async (_req: Request, res: Response) => {
      const cached = apiCache.get(CACHE_KEY_PUBLIC_TEAM) as TeamMember[] | null;
      if (cached) {
        return res.json({ members: cached });
      }

      const members = await fetchActiveTeamMembers();
      apiCache.set(CACHE_KEY_PUBLIC_TEAM, members);
      return res.json({ members });
    }),
  );

  // Admin: List all team members (active and passive)
  app.get(
    '/api/admin/team',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (_req: Request, res: Response) => {
      const members = await fetchAllTeamMembersAdmin();
      return res.json({ members });
    }),
  );

  // Admin: Create new team member
  app.post(
    '/api/admin/team',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const parsed = insertTeamMemberSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Geçersiz veri',
          details: parsed.error.format(),
        });
      }

      const {
        name,
        title,
        bio,
        specialties,
        photoUrl,
        whatsapp,
        socialLinks,
        sortOrder,
        isActive,
      } = parsed.data;

      const insertRow = {
        name,
        title,
        bio: bio || null,
        specialties: specialties || [],
        photo_url: photoUrl || null,
        whatsapp: whatsapp || null,
        social_links: socialLinks || {},
        sort_order: sortOrder ?? 100,
        is_active: isActive !== false,
      };

      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('team_members')
        .insert(insertRow)
        .select('*')
        .single();

      if (error) {
        logger.error('[TeamAdmin] Failed to create team member:', error);
        return res.status(500).json({ error: 'Ekip üyesi oluşturulamadı: ' + error.message });
      }

      apiCache.delete(CACHE_KEY_PUBLIC_TEAM);

      const created = mapRow(data as TeamMemberRow);

      logActivity({
        req,
        userId: (req as any).user?.userId ?? (req as any).user?.id ?? null,
        username: (req as any).user?.username ?? null,
        action: 'create',
        entityType: 'team_member',
        entityId: created.id,
        entityName: created.name,
        details: {
          memberId: created.id,
          name: created.name,
          title: created.title,
        },
      });

      return res.status(201).json({ member: created });
    }),
  );

  // Admin: Update team member
  app.put(
    '/api/admin/team/:id',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const id = req.params['id'];
      if (!id) {
        return res.status(400).json({ error: 'ID parametresi zorunludur' });
      }

      const parsed = updateTeamMemberSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: 'Geçersiz veri',
          details: parsed.error.format(),
        });
      }

      const patch: Record<string, unknown> = {};
      if (parsed.data.name !== undefined) patch['name'] = parsed.data.name;
      if (parsed.data.title !== undefined) patch['title'] = parsed.data.title;
      if (parsed.data.bio !== undefined) patch['bio'] = parsed.data.bio || null;
      if (parsed.data.specialties !== undefined) patch['specialties'] = parsed.data.specialties;
      if (parsed.data.photoUrl !== undefined) patch['photo_url'] = parsed.data.photoUrl || null;
      if (parsed.data.whatsapp !== undefined) patch['whatsapp'] = parsed.data.whatsapp || null;
      if (parsed.data.socialLinks !== undefined) patch['social_links'] = parsed.data.socialLinks;
      if (parsed.data.sortOrder !== undefined) patch['sort_order'] = parsed.data.sortOrder;
      if (parsed.data.isActive !== undefined) patch['is_active'] = parsed.data.isActive;

      const { data, error } = await runWithServiceRole(() => getSupabase())
        .from('team_members')
        .update(patch)
        .eq('id', id)
        .select('*')
        .single();

      if (error) {
        logger.error('[TeamAdmin] Failed to update team member:', error);
        return res.status(500).json({ error: 'Ekip üyesi güncellenemedi: ' + error.message });
      }

      apiCache.delete(CACHE_KEY_PUBLIC_TEAM);

      const updated = mapRow(data as TeamMemberRow);

      logActivity({
        req,
        userId: (req as any).user?.userId ?? (req as any).user?.id ?? null,
        username: (req as any).user?.username ?? null,
        action: 'update',
        entityType: 'team_member',
        entityId: updated.id,
        entityName: updated.name,
        details: {
          memberId: updated.id,
          name: updated.name,
        },
      });

      return res.json({ member: updated });
    }),
  );

  // Admin: Delete team member
  app.delete(
    '/api/admin/team/:id',
    requireAuth,
    requireRole('admin', 'editor'),
    asyncHandler(async (req: Request, res: Response) => {
      const id = req.params['id'];
      if (!id) {
        return res.status(400).json({ error: 'ID parametresi zorunludur' });
      }

      const { error } = await runWithServiceRole(() => getSupabase())
        .from('team_members')
        .delete()
        .eq('id', id);

      if (error) {
        logger.error('[TeamAdmin] Failed to delete team member:', error);
        return res.status(500).json({ error: 'Ekip üyesi silinemedi: ' + error.message });
      }

      apiCache.delete(CACHE_KEY_PUBLIC_TEAM);

      logActivity({
        req,
        userId: (req as any).user?.userId ?? (req as any).user?.id ?? null,
        username: (req as any).user?.username ?? null,
        action: 'delete',
        entityType: 'team_member',
        entityId: id,
        details: { memberId: id },
      });

      return res.json({ success: true, message: 'Ekip üyesi silindi' });
    }),
  );
}
