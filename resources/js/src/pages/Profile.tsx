import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { User, Mail, LogOut, Loader2, Camera, Trash2, Bell, BellOff, BellRing } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNotificationContext } from "@/contexts/NotificationContext";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { authApi } from "@/lib/api";

export default function Profile() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Password fields
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  
  // Avatar upload
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // Update local state when user changes
  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleSave = async () => {
    try {
      setIsSubmitting(true);
      await authApi.updateProfile(name, email);
      
      // Refresh user data
      if (refreshUser) {
        await refreshUser();
      }
      
      toast({
        title: "Profil berhasil diperbarui",
        description: "Perubahan telah disimpan",
      });
    } catch (error: any) {
      console.error("Error updating profile:", error);
      toast({
        title: "Gagal memperbarui profil",
        description: error.message || "Tidak dapat menyimpan perubahan",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChangePassword = async () => {
    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({
        title: "Lengkapi semua field",
        description: "Mohon isi semua field password",
        variant: "destructive",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: "Password tidak cocok",
        description: "Password baru dan konfirmasi password harus sama",
        variant: "destructive",
      });
      return;
    }

    if (newPassword.length < 8) {
      toast({
        title: "Password terlalu pendek",
        description: "Password minimal 8 karakter",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsChangingPassword(true);
      await authApi.updatePassword(currentPassword, newPassword, confirmPassword);
      
      // Clear password fields
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      
      toast({
        title: "Password berhasil diubah",
        description: "Password Anda telah diperbarui",
      });
    } catch (error: any) {
      console.error("Error changing password:", error);
      toast({
        title: "Gagal mengubah password",
        description: error.message || "Password saat ini mungkin salah",
        variant: "destructive",
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: "Berhasil logout",
        description: "Sampai jumpa kembali!",
      });
      navigate("/");
    } catch (error) {
      console.error("Error logging out:", error);
      // Still navigate even if logout fails on server
      navigate("/");
    }
  };

  const handleCancel = () => {
    // Reset to original values
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      toast({
        title: "Tipe file tidak valid",
        description: "Mohon pilih file gambar (JPEG, PNG, GIF, atau WebP)",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "Ukuran file terlalu besar",
        description: "Maksimal ukuran file adalah 2MB",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsUploadingAvatar(true);
      await authApi.updateAvatar(file);
      
      // Refresh user data
      if (refreshUser) {
        await refreshUser();
      }
      
      toast({
        title: "Foto profil berhasil diubah",
        description: "Foto profil Anda telah diperbarui",
      });
    } catch (error: any) {
      console.error("Error uploading avatar:", error);
      toast({
        title: "Gagal mengupload foto",
        description: error.message || "Tidak dapat mengupload foto profil",
        variant: "destructive",
      });
    } finally {
      setIsUploadingAvatar(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDeleteAvatar = async () => {
    if (!user?.avatar_url) return;

    try {
      setIsUploadingAvatar(true);
      await authApi.deleteAvatar();
      
      // Refresh user data
      if (refreshUser) {
        await refreshUser();
      }
      
      toast({
        title: "Foto profil dihapus",
        description: "Foto profil Anda telah dihapus",
      });
    } catch (error: any) {
      console.error("Error deleting avatar:", error);
      toast({
        title: "Gagal menghapus foto",
        description: error.message || "Tidak dapat menghapus foto profil",
        variant: "destructive",
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Profil Pengguna</h2>
          <p className="text-muted-foreground">Kelola informasi akun Anda</p>
        </div>
        <Button variant="destructive" className="gap-2" onClick={handleLogout}>
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Foto Profil</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-4">
            <div className="relative">
              <Avatar className="h-32 w-32">
                {user?.avatar_url && (
                  <AvatarImage src={user.avatar_url} alt={user.name} />
                )}
                <AvatarFallback className="bg-primary text-4xl text-primary-foreground">
                  {user ? getInitials(user.name) : "U"}
                </AvatarFallback>
              </Avatar>
              {isUploadingAvatar && (
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50">
                  <Loader2 className="h-8 w-8 animate-spin text-white" />
                </div>
              )}
            </div>
            <div className="text-center">
              <p className="font-semibold text-foreground">{user?.name || "Pengguna"}</p>
              <p className="text-sm text-muted-foreground">{user?.email || "user@email.com"}</p>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarChange}
              accept="image/jpeg,image/png,image/jpg,image/gif,image/webp"
              className="hidden"
            />
            <div className="flex w-full gap-2">
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                onClick={handleAvatarClick}
                disabled={isUploadingAvatar}
              >
                <Camera className="mr-2 h-4 w-4" />
                Ubah Foto
              </Button>
              {user?.avatar_url && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDeleteAvatar}
                  disabled={isUploadingAvatar}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Informasi Pribadi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fullName">Nama Lengkap</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="fullName"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="pl-9"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9"
                    disabled={isSubmitting}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={handleCancel} disabled={isSubmitting}>
                Batal
              </Button>
              <Button onClick={handleSave} disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  "Simpan Perubahan"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ubah Password</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Password Saat Ini</Label>
              <Input 
                id="currentPassword" 
                type="password" 
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                disabled={isChangingPassword}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword">Password Baru</Label>
              <Input 
                id="newPassword" 
                type="password" 
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={isChangingPassword}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Konfirmasi Password</Label>
              <Input 
                id="confirmPassword" 
                type="password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isChangingPassword}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button onClick={handleChangePassword} disabled={isChangingPassword}>
              {isChangingPassword ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Mengubah...
                </>
              ) : (
                "Ubah Password"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <NotificationSettings />
    </div>
  );
}

function NotificationSettings() {
  const { permission, isSupported, isEnabled, requestPermission } = useNotificationContext();
  const [isRequesting, setIsRequesting] = useState(false);

  const handleEnableNotifications = async () => {
    setIsRequesting(true);
    await requestPermission();
    setIsRequesting(false);
  };

  const getStatusIcon = () => {
    if (!isSupported) return <BellOff className="h-5 w-5 text-muted-foreground" />;
    if (permission === 'granted' && isEnabled) return <BellRing className="h-5 w-5 text-green-500" />;
    if (permission === 'denied') return <BellOff className="h-5 w-5 text-destructive" />;
    return <Bell className="h-5 w-5 text-muted-foreground" />;
  };

  const getStatusText = () => {
    if (!isSupported) return "Browser tidak mendukung notifikasi";
    if (permission === 'granted' && isEnabled) return "Notifikasi aktif";
    if (permission === 'denied') return "Notifikasi diblokir";
    return "Notifikasi belum diaktifkan";
  };

  const getStatusDescription = () => {
    if (!isSupported) {
      return "Browser Anda tidak mendukung fitur notifikasi push. Coba gunakan browser lain seperti Chrome atau Firefox.";
    }
    if (permission === 'granted' && isEnabled) {
      return "Anda akan menerima notifikasi saat ada pemasukan baru, pengeluaran tercatat, atau target keuangan tercapai.";
    }
    if (permission === 'denied') {
      return "Anda telah memblokir notifikasi dari aplikasi ini. Untuk mengaktifkan, buka pengaturan browser Anda dan izinkan notifikasi untuk situs ini.";
    }
    return "Aktifkan notifikasi untuk mendapatkan pemberitahuan tentang aktivitas keuangan penting Anda.";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {getStatusIcon()}
          Pengaturan Notifikasi
        </CardTitle>
        <CardDescription>{getStatusText()}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          {getStatusDescription()}
        </p>

        <div className="flex items-center justify-between rounded-lg border p-4">
          <div className="space-y-0.5">
            <Label className="text-base">Notifikasi Browser</Label>
            <p className="text-sm text-muted-foreground">
              Terima notifikasi push untuk aktivitas penting
            </p>
          </div>
          <div>
            {permission === 'granted' && isEnabled ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-green-600 font-medium">Aktif</span>
                <Switch checked={true} disabled />
              </div>
            ) : permission === 'denied' ? (
              <Button variant="outline" size="sm" disabled>
                <BellOff className="mr-2 h-4 w-4" />
                Diblokir
              </Button>
            ) : (
              <Button
                onClick={handleEnableNotifications}
                disabled={isRequesting || !isSupported}
              >
                {isRequesting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Meminta izin...
                  </>
                ) : (
                  <>
                    <Bell className="mr-2 h-4 w-4" />
                    Aktifkan
                  </>
                )}
              </Button>
            )}
          </div>
        </div>

        {permission === 'granted' && isEnabled && (
          <div className="rounded-lg bg-green-50 dark:bg-green-950 p-4 text-sm text-green-700 dark:text-green-300">
            <p className="font-medium">Notifikasi yang akan Anda terima:</p>
            <ul className="mt-2 list-disc list-inside space-y-1">
              <li>Pemasukan baru ditambahkan</li>
              <li>Pengeluaran tercatat</li>
              <li>Target keuangan hampir tercapai (75%+)</li>
              <li>Target keuangan tercapai</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
