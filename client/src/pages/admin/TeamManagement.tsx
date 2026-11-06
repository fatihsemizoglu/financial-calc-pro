import { useState } from 'react';
import {
  Users,
  Plus,
  Pencil,
  Trash2,
  MessageCircle,
  Linkedin,
  Twitter,
  Instagram,
  Github,
  Mail,
  Globe,
  CheckCircle2,
  XCircle,
  ArrowUpDown,
  ExternalLink,
} from 'lucide-react';
import {
  useAdminTeamMembers,
  useCreateTeamMember,
  useUpdateTeamMember,
  useDeleteTeamMember,
} from '@/lib/apiQueries';
import type { TeamMember } from '@/lib/api';
import { formatWhatsAppUrl } from '@/components/team/TeamSection';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';

interface FormState {
  name: string;
  title: string;
  bio: string;
  specialties: string; // Comma-separated in the form
  photoUrl: string;
  whatsapp: string;
  linkedin: string;
  twitter: string;
  instagram: string;
  github: string;
  email: string;
  website: string;
  sortOrder: number;
  isActive: boolean;
}

const EMPTY_FORM: FormState = {
  name: '',
  title: '',
  bio: '',
  specialties: '',
  photoUrl: '',
  whatsapp: '',
  linkedin: '',
  twitter: '',
  instagram: '',
  github: '',
  email: '',
  website: '',
  sortOrder: 1,
  isActive: true,
};

export default function AdminTeamManagement() {
  const { toast } = useToast();
  const { data: members, isLoading } = useAdminTeamMembers();

  const createMutation = useCreateTeamMember();
  const updateMutation = useUpdateTeamMember();
  const deleteMutation = useDeleteTeamMember();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const openCreateDialog = () => {
    setEditingMember(null);
    const nextSort =
      members && members.length > 0 ? Math.max(...members.map((m) => m.sortOrder || 0)) + 1 : 1;
    setForm({
      ...EMPTY_FORM,
      sortOrder: nextSort,
    });
    setDialogOpen(true);
  };

  const openEditDialog = (member: TeamMember) => {
    setEditingMember(member);
    setForm({
      name: member.name || '',
      title: member.title || '',
      bio: member.bio || '',
      specialties: Array.isArray(member.specialties) ? member.specialties.join(', ') : '',
      photoUrl: member.photoUrl || '',
      whatsapp: member.whatsapp || '',
      linkedin: member.socialLinks?.linkedin || '',
      twitter: member.socialLinks?.twitter || '',
      instagram: member.socialLinks?.instagram || '',
      github: member.socialLinks?.github || '',
      email: member.socialLinks?.email || '',
      website: member.socialLinks?.website || '',
      sortOrder: member.sortOrder ?? 1,
      isActive: member.isActive !== false,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name.trim() || !form.title.trim()) {
      toast({
        title: 'Eksik Alan',
        description: 'Ad Soyad ve Unvan alanları zorunludur.',
        variant: 'destructive',
      });
      return;
    }

    // Split specialties by comma
    const specialtiesArray = form.specialties
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const socialLinks: Record<string, string | null> = {};
    if (form.linkedin.trim()) socialLinks.linkedin = form.linkedin.trim();
    if (form.twitter.trim()) socialLinks.twitter = form.twitter.trim();
    if (form.instagram.trim()) socialLinks.instagram = form.instagram.trim();
    if (form.github.trim()) socialLinks.github = form.github.trim();
    if (form.email.trim()) socialLinks.email = form.email.trim();
    if (form.website.trim()) socialLinks.website = form.website.trim();

    const payload = {
      name: form.name.trim(),
      title: form.title.trim(),
      bio: form.bio.trim() || null,
      specialties: specialtiesArray,
      photoUrl: form.photoUrl.trim() || null,
      whatsapp: form.whatsapp.trim() || null,
      socialLinks,
      sortOrder: Number(form.sortOrder) || 1,
      isActive: form.isActive,
    };

    try {
      if (editingMember) {
        await updateMutation.mutateAsync({
          id: editingMember.id,
          data: payload,
        });
        toast({
          title: 'Güncellendi',
          description: `${form.name} bilgileri başarıyla güncellendi.`,
        });
      } else {
        await createMutation.mutateAsync(payload);
        toast({
          title: 'Eklendi',
          description: `${form.name} ekibe başarıyla eklendi.`,
        });
      }
      setDialogOpen(false);
    } catch (err: any) {
      toast({
        title: 'Hata',
        description: err?.message || 'İşlem sırasında bir hata oluştu.',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast({
        title: 'Silindi',
        description: 'Ekip üyesi başarıyla silindi.',
      });
      setDeleteConfirmId(null);
    } catch (err: any) {
      toast({
        title: 'Hata',
        description: err?.message || 'Silme işlemi başarısız oldu.',
        variant: 'destructive',
      });
    }
  };

  const handleToggleActive = async (member: TeamMember) => {
    try {
      await updateMutation.mutateAsync({
        id: member.id,
        data: { isActive: !member.isActive },
      });
      toast({
        title: member.isActive ? 'Pasife Alındı' : 'Aktif Edildi',
        description: `${member.name} durumu güncellendi.`,
      });
    } catch (err: any) {
      toast({
        title: 'Hata',
        description: err?.message || 'Durum güncellenemedi.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon={Users}
        title="Ekibimiz"
        description="Sitede gösterilen ekip üyelerini, uzmanlık alanlarını, sosyal medya hesaplarını ve WhatsApp iletişim butonlarını buradan yönetebilirsiniz."
        actions={
          <Button onClick={openCreateDialog} className="gap-2">
            <Plus className="w-4 h-4" />
            Yeni Ekip Üyesi Ekle
          </Button>
        }
      />

      {/* Ekip Üyeleri Listesi */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-12 text-slate-500">Yükleniyor...</div>
        ) : !members || members.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12 text-slate-500">
              Henüz kayıtlı bir ekip üyesi bulunmuyor.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {members.map((member) => {
              const whatsAppUrl = member.whatsapp
                ? formatWhatsAppUrl(member.whatsapp, member.name)
                : null;

              return (
                <Card
                  key={member.id}
                  className={`overflow-hidden border transition-all ${
                    member.isActive
                      ? 'border-slate-200 bg-white'
                      : 'border-slate-200 bg-slate-50/60 opacity-75'
                  }`}
                >
                  <CardContent className="p-5 flex flex-col justify-between h-full">
                    <div>
                      {/* Üst Kısım: Fotoğraf, İsim, Durum */}
                      <div className="flex items-start gap-4 mb-4">
                        <div className="relative w-16 h-16 rounded-full overflow-hidden bg-slate-100 border-2 border-slate-200 shrink-0 flex items-center justify-center">
                          {member.photoUrl ? (
                            <img
                              src={member.photoUrl}
                              alt={member.name}
                              className="w-full h-full object-cover object-top"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <span className="text-sm font-bold text-slate-500">
                              {member.name.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1">
                            <h3 className="text-base font-bold text-slate-900 truncate">
                              {member.name}
                            </h3>
                            <Badge
                              variant={member.isActive ? 'default' : 'secondary'}
                              className="text-[10px] px-2 py-0 shrink-0"
                            >
                              {member.isActive ? (
                                <span className="flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                  Aktif
                                </span>
                              ) : (
                                <span className="flex items-center gap-1">
                                  <XCircle className="w-3 h-3 text-slate-400" />
                                  Pasif
                                </span>
                              )}
                            </Badge>
                          </div>
                          <p className="text-xs font-medium text-blue-600 truncate mt-0.5">
                            {member.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400">
                            <span className="flex items-center gap-1">
                              <ArrowUpDown className="w-3 h-3" />
                              Sıra: {member.sortOrder}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Uzmanlık Alanları Rozetleri */}
                      {member.specialties && member.specialties.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {member.specialties.map((spec: string, i: number) => (
                            <Badge
                              key={i}
                              variant="outline"
                              className="text-[11px] bg-slate-50 text-slate-700 font-normal rounded-md px-2 py-0"
                            >
                              {spec}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {/* Biyografi */}
                      {member.bio && (
                        <p className="text-xs text-slate-600 line-clamp-2 mb-3 leading-relaxed">
                          {member.bio}
                        </p>
                      )}

                      {/* WhatsApp ve Sosyal Medya İkonları */}
                      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                        {whatsAppUrl ? (
                          <a
                            href={whatsAppUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-medium transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>{member.whatsapp}</span>
                            <ExternalLink className="w-3 h-3 opacity-60" />
                          </a>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">WhatsApp yok</span>
                        )}

                        <div className="flex items-center gap-1 ml-auto text-slate-400">
                          {member.socialLinks?.linkedin && (
                            <Linkedin className="w-3.5 h-3.5 text-blue-600" />
                          )}
                          {member.socialLinks?.twitter && (
                            <Twitter className="w-3.5 h-3.5 text-slate-800" />
                          )}
                          {member.socialLinks?.instagram && (
                            <Instagram className="w-3.5 h-3.5 text-pink-600" />
                          )}
                          {member.socialLinks?.github && (
                            <Github className="w-3.5 h-3.5 text-slate-900" />
                          )}
                          {member.socialLinks?.email && (
                            <Mail className="w-3.5 h-3.5 text-amber-600" />
                          )}
                          {member.socialLinks?.website && (
                            <Globe className="w-3.5 h-3.5 text-emerald-600" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Aksiyon Butonları */}
                    <div className="flex items-center justify-between pt-4 mt-3 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={member.isActive}
                          onCheckedChange={() => handleToggleActive(member)}
                          id={`toggle-${member.id}`}
                        />
                        <Label
                          htmlFor={`toggle-${member.id}`}
                          className="text-xs text-slate-500 cursor-pointer"
                        >
                          {member.isActive ? 'Yayında' : 'Gizli'}
                        </Label>
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDialog(member)}
                          className="h-8 px-2 text-slate-600 hover:text-blue-600"
                        >
                          <Pencil className="w-3.5 h-3.5 mr-1" />
                          Düzenle
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteConfirmId(member.id)}
                          className="h-8 px-2 text-slate-600 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Ekleme / Düzenleme Modalı */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingMember ? 'Ekip Üyesini Düzenle' : 'Yeni Ekip Üyesi Ekle'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            {/* Temel Bilgiler */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="member-name">
                  Ad Soyad <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="member-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Örn: Fatih Semizoğlu"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="member-title">
                  Unvan / Pozisyon <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="member-title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Örn: Kurucu & Baş Finansal Analist"
                  required
                />
              </div>
            </div>

            {/* Fotoğraf ve WhatsApp */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="member-photo">Fotoğraf URL</Label>
                <Input
                  id="member-photo"
                  type="url"
                  value={form.photoUrl}
                  onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                  placeholder="https://... (veya boş bırakılabilir)"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="member-whatsapp">WhatsApp İletişim Numarası</Label>
                <Input
                  id="member-whatsapp"
                  value={form.whatsapp}
                  onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                  placeholder="Örn: +905550000001 veya 0555 123 45 67"
                />
                <p className="text-[11px] text-slate-500">
                  Resmin altında ziyaretçilerin doğrudan tek tıkla mesaj atabileceği WhatsApp butonu
                  oluşturur.
                </p>
              </div>
            </div>

            {/* Uzmanlık Alanları */}
            <div className="space-y-1.5">
              <Label htmlFor="member-specialties">
                Uzmanlık Alanları (Virgülle ayırarak yazın)
              </Label>
              <Input
                id="member-specialties"
                value={form.specialties}
                onChange={(e) => setForm({ ...form, specialties: e.target.value })}
                placeholder="Örn: Vergi Hukuku, SGK Mevzuatı, Bordro & Maaş, Yatırım Analizi"
              />
              <p className="text-[11px] text-slate-500">
                Kartın üzerinde fotoğrafın hemen altına etiketler halinde basılır ve sayfada
                filtrelemede kullanılır.
              </p>
            </div>

            {/* Biyografi */}
            <div className="space-y-1.5">
              <Label htmlFor="member-bio">Biyografi / Kısa Açıklama</Label>
              <Textarea
                id="member-bio"
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Deneyim, uzmanlık geçmişi ve odaklandığı konular hakkında kısa açıklama..."
              />
            </div>

            {/* Sosyal Medya Linkleri */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <Label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Sosyal Medya ve İletişim Hesapları
              </Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="social-linkedin" className="text-xs text-slate-500">
                    LinkedIn URL
                  </Label>
                  <Input
                    id="social-linkedin"
                    type="url"
                    value={form.linkedin}
                    onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                    placeholder="https://linkedin.com/in/..."
                    className="text-xs h-9"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="social-twitter" className="text-xs text-slate-500">
                    X (Twitter) URL
                  </Label>
                  <Input
                    id="social-twitter"
                    type="url"
                    value={form.twitter}
                    onChange={(e) => setForm({ ...form, twitter: e.target.value })}
                    placeholder="https://x.com/..."
                    className="text-xs h-9"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="social-instagram" className="text-xs text-slate-500">
                    Instagram URL
                  </Label>
                  <Input
                    id="social-instagram"
                    type="url"
                    value={form.instagram}
                    onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                    placeholder="https://instagram.com/..."
                    className="text-xs h-9"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="social-github" className="text-xs text-slate-500">
                    GitHub URL
                  </Label>
                  <Input
                    id="social-github"
                    type="url"
                    value={form.github}
                    onChange={(e) => setForm({ ...form, github: e.target.value })}
                    placeholder="https://github.com/..."
                    className="text-xs h-9"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="social-email" className="text-xs text-slate-500">
                    İletişim E-Posta
                  </Label>
                  <Input
                    id="social-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="ornek@financialcalcpro.com"
                    className="text-xs h-9"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="social-website" className="text-xs text-slate-500">
                    Kişisel Web Sitesi / Blog
                  </Label>
                  <Input
                    id="social-website"
                    type="url"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                    placeholder="https://..."
                    className="text-xs h-9"
                  />
                </div>
              </div>
            </div>

            {/* Sıralama ve Aktiflik */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <div className="flex items-center gap-3">
                <Label htmlFor="member-sort" className="text-xs text-slate-600">
                  Görüntüleme Sırası:
                </Label>
                <Input
                  id="member-sort"
                  type="number"
                  min={1}
                  max={999}
                  value={form.sortOrder}
                  onChange={(e) => setForm({ ...form, sortOrder: parseInt(e.target.value) || 1 })}
                  className="w-20 h-9 text-xs"
                />
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  id="form-active"
                  checked={form.isActive}
                  onCheckedChange={(checked) => setForm({ ...form, isActive: checked })}
                />
                <Label htmlFor="form-active" className="text-xs cursor-pointer">
                  {form.isActive ? 'Yayında Göster' : 'Taslak (Gizli)'}
                </Label>
              </div>
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                İptal
              </Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingMember ? 'Değişiklikleri Kaydet' : 'Ekip Üyesini Ekle'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Silme Onay Modalı */}
      <Dialog
        open={deleteConfirmId !== null}
        onOpenChange={(open) => !open && setDeleteConfirmId(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ekip Üyesini Sil</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-600">
            Bu ekip üyesini silmek istediğinize emin misiniz? Bu işlem geri alınamaz.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>
              Vazgeç
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
              disabled={deleteMutation.isPending}
            >
              Sil
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
