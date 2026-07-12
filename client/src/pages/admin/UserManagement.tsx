import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { User, InsertUser } from '@shared/schema';
import { UserHeader } from './user-management/UserHeader';
import { UserStats } from './user-management/UserStats';
import { UserList } from './user-management/UserList';
import { UserForm } from './user-management/UserForm';
import { ChangePasswordDialog } from './user-management/ChangePasswordDialog';

export default function UserManagement() {
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [formData, setFormData] = useState<InsertUser>({
    username: '',
    password: '',
    email: '',
    role: 'user',
    isActive: true,
  });
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [passwordTarget, setPasswordTarget] = useState<User | null>(null);

  const { data: users, isLoading } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertUser) => {
      return apiRequest('POST', '/api/admin/users', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({ title: 'Kullanıcı oluşturuldu' });
      resetForm();
    },
    onError: () => {
      toast({ title: 'Hata', description: 'Kullanıcı oluşturulamadı', variant: 'destructive' });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertUser> }) => {
      return apiRequest('PATCH', `/api/admin/users/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({ title: 'Kullanıcı güncellendi' });
      resetForm();
    },
    onError: () => {
      toast({ title: 'Hata', description: 'Kullanıcı güncellenemedi', variant: 'destructive' });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/admin/users/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/users'] });
      toast({ title: 'Kullanıcı silindi' });
    },
    onError: () => {
      toast({ title: 'Hata', description: 'Kullanıcı silinemedi', variant: 'destructive' });
    },
  });

  const resetForm = () => {
    setFormData({
      username: '',
      password: '',
      email: '',
      role: 'user',
      isActive: true,
    });
    setEditingUser(null);
    setDialogOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      // Don't send password if empty during edit
      const { password, ...updateData } = formData;
      if (password) {
        updateMutation.mutate({ id: editingUser.id, data: { ...updateData, password } });
      } else {
        updateMutation.mutate({ id: editingUser.id, data: updateData });
      }
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      password: '',
      email: user.email || '',
      role: user.role || 'user',
      isActive: user.isActive !== false,
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Bu kullanıcıyı silmek istediğinizden emin misiniz?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleChangePassword = (user: User) => {
    setPasswordTarget(user);
    setPasswordDialogOpen(true);
  };

  const closePasswordDialog = () => {
    setPasswordDialogOpen(false);
    setPasswordTarget(null);
  };

  const filteredUsers = users?.filter((user) => {
    const matchesSearch =
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    const matchesStatus =
      filterStatus === 'all' ||
      (filterStatus === 'active' && user.isActive) ||
      (filterStatus === 'inactive' && !user.isActive);
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Calculate stats
  const stats = {
    total: users?.length || 0,
    active: users?.filter((u) => u.isActive !== false).length || 0,
    inactive: users?.filter((u) => u.isActive === false).length || 0,
    admins: users?.filter((u) => u.role === 'admin').length || 0,
  };

  return (
    <div className="space-y-8">
      <UserHeader
        userCount={stats.total}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filterRole={filterRole}
        onFilterRoleChange={setFilterRole}
        filterStatus={filterStatus}
        onFilterStatusChange={setFilterStatus}
        onAddUser={() => setDialogOpen(true)}
      />

      <UserStats stats={stats} />

      <UserList
        users={filteredUsers}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onChangePassword={handleChangePassword}
      />

      <UserForm
        dialogOpen={dialogOpen}
        setDialogOpen={setDialogOpen}
        editingUser={editingUser}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleSubmit}
        onReset={resetForm}
      />

      <ChangePasswordDialog
        open={passwordDialogOpen}
        onOpenChange={(open) => (open ? setPasswordDialogOpen(true) : closePasswordDialog())}
        mode="adminReset"
        targetUser={passwordTarget}
      />
    </div>
  );
}
