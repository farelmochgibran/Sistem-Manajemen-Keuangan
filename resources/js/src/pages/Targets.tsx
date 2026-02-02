import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, Target, Trophy, TrendingUp, Calendar, PiggyBank, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { AddTargetDialog } from "@/components/AddTargetDialog";
import { EditTargetDialog, TargetData } from "@/components/EditTargetDialog";
import { DeleteConfirmDialog } from "@/components/DeleteConfirmDialog";
import { useToast } from "@/hooks/use-toast";
import { useNotificationContext } from "@/contexts/NotificationContext";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { targetApi, TargetInput } from "@/lib/api";

export default function Targets() {
  const { toast } = useToast();
  const { notifyTargetProgress, notifyTargetAchieved, checkDeadlines } = useNotificationContext();
  const [targets, setTargets] = useState<TargetData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingData, setEditingData] = useState<TargetData | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Fetch target data
  useEffect(() => {
    fetchTargetData();
  }, []);

  // Check deadlines when targets are loaded
  useEffect(() => {
    if (targets.length > 0) {
      // Transform targets to deadline info format and check
      const deadlineInfos = targets
        .filter(t => t.notificationEnabled && (Number(t.currentAmount) || 0) < (Number(t.targetAmount) || 1)) // Only check non-achieved targets with notifications enabled
        .map(t => ({
          id: t.id,
          name: t.name,
          deadline: t.deadline,
          daysLeft: Math.ceil((new Date(t.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)),
        }));
      
      checkDeadlines(deadlineInfos);
    }
  }, [targets, checkDeadlines]);

  const fetchTargetData = async () => {
    try {
      setIsLoading(true);
      const response = await targetApi.getAll();
      // Map API response to component format
      const mappedData = (response.targets || []).map((item: any) => ({
        id: item.id,
        name: item.name,
        targetAmount: item.target_amount,
        currentAmount: item.current_amount,
        deadline: item.deadline,
        category: item.category,
        notificationEnabled: item.notification_enabled,
      }));
      setTargets(mappedData);
    } catch (error) {
      console.error("Error fetching target data:", error);
      toast({
        title: "Gagal memuat data",
        description: "Tidak dapat memuat data target",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    const safeAmount = Number(amount) || 0;
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(safeAmount);
  };

  const calculateProgress = (current: number, target: number) => {
    const safeCurrent = Number(current) || 0;
    const safeTarget = Number(target) || 1;
    return Math.min((safeCurrent / safeTarget) * 100, 100);
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      "Keamanan": "bg-emerald-500/10 text-emerald-600 border-emerald-200",
      "Hiburan": "bg-pink-500/10 text-pink-600 border-pink-200",
      "Investasi": "bg-blue-500/10 text-blue-600 border-blue-200",
      "Aset": "bg-purple-500/10 text-purple-600 border-purple-200",
    };
    return colors[category] || "bg-muted text-muted-foreground";
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 75) return "bg-emerald-500";
    if (progress >= 50) return "bg-blue-500";
    if (progress >= 25) return "bg-amber-500";
    return "bg-muted-foreground";
  };

  const totalTargetAmount = targets.reduce((sum, item) => sum + (Number(item.targetAmount) || 0), 0);
  const totalCurrentAmount = targets.reduce((sum, item) => sum + (Number(item.currentAmount) || 0), 0);
  const achievedTargets = targets.filter((t) => (Number(t.currentAmount) || 0) >= (Number(t.targetAmount) || 0)).length;
  const overallProgress = totalTargetAmount > 0 ? (totalCurrentAmount / totalTargetAmount) * 100 : 0;

  const handleAddTarget = async (data: {
    name: string;
    category: string;
    targetAmount: string;
    currentAmount: string;
    deadline: Date;
    notificationEnabled: boolean;
  }) => {
    try {
      setIsSubmitting(true);
      const targetInput: TargetInput = {
        name: data.name,
        category: data.category,
        target_amount: Number(data.targetAmount),
        current_amount: Number(data.currentAmount),
        deadline: format(data.deadline, "yyyy-MM-dd"),
        notification_enabled: data.notificationEnabled,
      };
      
      const response = await targetApi.create(targetInput);
      const newTarget: TargetData = {
        id: response.target.id,
        name: response.target.name,
        targetAmount: response.target.target_amount,
        currentAmount: response.target.current_amount,
        deadline: response.target.deadline,
        category: response.target.category,
        notificationEnabled: response.target.notification_enabled,
      };
      setTargets([...targets, newTarget]);
      
      toast({
        title: "Berhasil",
        description: "Target berhasil ditambahkan",
      });
    } catch (error) {
      console.error("Error adding target:", error);
      toast({
        title: "Gagal",
        description: "Tidak dapat menambahkan target",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (item: TargetData) => {
    setEditingData(item);
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async (updatedData: TargetData) => {
    try {
      setIsSubmitting(true);
      
      // Get the old data to compare
      const oldTarget = targets.find(t => t.id === updatedData.id);
      
      const targetInput: Partial<TargetInput> = {
        name: updatedData.name,
        category: updatedData.category,
        target_amount: updatedData.targetAmount,
        current_amount: updatedData.currentAmount,
        deadline: updatedData.deadline,
        notification_enabled: updatedData.notificationEnabled,
      };
      
      const response = await targetApi.update(updatedData.id, targetInput);
      const updated: TargetData = {
        id: response.target.id,
        name: response.target.name,
        targetAmount: response.target.target_amount,
        currentAmount: response.target.current_amount,
        deadline: response.target.deadline,
        category: response.target.category,
        notificationEnabled: response.target.notification_enabled,
      };
      setTargets(targets.map(item =>
        item.id === updatedData.id ? updated : item
      ));
      
      // Check for target achievement or progress notifications
      const newProgress = calculateProgress(updated.currentAmount, updated.targetAmount);
      const oldProgress = oldTarget ? calculateProgress(oldTarget.currentAmount, oldTarget.targetAmount) : 0;
      
      if (newProgress >= 100 && oldProgress < 100) {
        // Target just achieved!
        notifyTargetAchieved(updated.name);
      } else if (newProgress >= 75 && oldProgress < 75) {
        // Target is 75%+ progress
        notifyTargetProgress(updated.name, newProgress);
      }
      
      toast({
        title: "Berhasil",
        description: "Target berhasil diperbarui",
      });
    } catch (error) {
      console.error("Error updating target:", error);
      toast({
        title: "Gagal",
        description: "Tidak dapat memperbarui target",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteClick = (id: number) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (deletingId) {
      try {
        setIsSubmitting(true);
        const deletedItem = targets.find(item => item.id === deletingId);
        
        await targetApi.delete(deletingId);
        setTargets(targets.filter(item => item.id !== deletingId));
        
        toast({
          title: "Target berhasil dihapus",
          description: deletedItem ? `${deletedItem.name} telah dihapus` : undefined,
        });
      } catch (error) {
        console.error("Error deleting target:", error);
        toast({
          title: "Gagal",
          description: "Tidak dapat menghapus target",
          variant: "destructive",
        });
      } finally {
        setIsSubmitting(false);
      }
    }
    setDeleteDialogOpen(false);
    setDeletingId(null);
  };

  const stats = [
    {
      title: "Total Target",
      value: formatCurrency(totalTargetAmount),
      subtitle: `Terkumpul: ${formatCurrency(totalCurrentAmount)}`,
      icon: Target,
      color: "primary",
    },
    {
      title: "Target Tercapai",
      value: `${achievedTargets} dari ${targets.length}`,
      subtitle: `${targets.length > 0 ? Math.round((achievedTargets / targets.length) * 100) : 0}% selesai`,
      icon: Trophy,
      color: "success",
    },
    {
      title: "Progress Keseluruhan",
      value: `${Math.round(overallProgress)}%`,
      subtitle: "Menuju target",
      icon: TrendingUp,
      color: "primary",
      showProgress: true,
    },
  ];

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <Target className="h-5 w-5 text-primary" />
            </div>
            Target Keuangan
          </h2>
          <p className="text-muted-foreground mt-1">Tetapkan dan lacak target keuangan Anda</p>
        </div>
        <AddTargetDialog
          trigger={
            <Button className="w-full gap-2 sm:w-auto" disabled={isSubmitting}>
              <Plus className="h-4 w-4" />
              Tambah Target
            </Button>
          }
          onSubmit={handleAddTarget}
        />
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full ${
                stat.color === "success" ? "bg-success/10" : "bg-primary/10"
              }`}>
                <stat.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${
                  stat.color === "success" ? "text-success" : "text-primary"
                }`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className={`text-lg sm:text-2xl font-bold ${
                stat.color === "success" ? "text-success" : "text-primary"
              }`}>
                {stat.value}
              </div>
              {stat.showProgress ? (
                <Progress value={overallProgress} className="mt-2 h-2" />
              ) : (
                <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
              )}
            </CardContent>
            {/* Decorative gradient */}
            <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-10 ${
              stat.color === "success" ? "bg-success" : "bg-primary"
            }`} />
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {targets.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Target className="h-8 w-8 text-primary" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">Belum ada target</h3>
            <p className="mt-2 text-sm text-muted-foreground text-center">
              Mulai tetapkan target keuangan Anda dengan menambahkan data baru
            </p>
            <AddTargetDialog
              trigger={
                <Button className="mt-4 gap-2">
                  <Plus className="h-4 w-4" />
                  Tambah Target Pertama
                </Button>
              }
              onSubmit={handleAddTarget}
            />
          </CardContent>
        </Card>
      )}

      {/* Target Cards Grid */}
      {targets.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {targets.map((target) => {
            const progress = calculateProgress(target.currentAmount, target.targetAmount);
            const isAchieved = progress >= 100;
            const daysLeft = Math.ceil((new Date(target.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));

            return (
              <Card key={target.id} className="overflow-hidden transition-all hover:shadow-lg">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-12 w-12 items-center justify-center rounded-full ${
                        isAchieved ? "bg-success/10" : "bg-primary/10"
                      }`}>
                        {isAchieved ? (
                          <Trophy className="h-6 w-6 text-success" />
                        ) : (
                          <Target className="h-6 w-6 text-primary" />
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-base font-semibold">{target.name}</CardTitle>
                        <Badge className={`${getCategoryColor(target.category)} border mt-1`}>
                          {target.category}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 hover:bg-primary/10"
                        onClick={() => handleEdit(target)}
                        disabled={isSubmitting}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 hover:bg-destructive/10 text-destructive"
                        onClick={() => handleDeleteClick(target.id)}
                        disabled={isSubmitting}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Progress Section */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Progress</span>
                      <span className={`font-bold px-2 py-0.5 rounded-full text-xs ${
                        isAchieved ? "bg-success/10 text-success" :
                        progress >= 75 ? "bg-emerald-500/10 text-emerald-600" :
                        progress >= 50 ? "bg-blue-500/10 text-blue-600" :
                        progress >= 25 ? "bg-amber-500/10 text-amber-600" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {Math.round(progress)}%
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full transition-all duration-500 rounded-full ${getProgressColor(progress)}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>

                  {/* Amount Section */}
                  <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div>
                      <p className="text-xs text-muted-foreground">Terkumpul</p>
                      <p className="text-lg font-bold text-foreground">
                        {formatCurrency(target.currentAmount)}
                      </p>
                    </div>
                    <div className="h-10 w-px bg-border" />
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Target</p>
                      <p className="text-lg font-bold text-primary">
                        {formatCurrency(target.targetAmount)}
                      </p>
                    </div>
                  </div>

                  {/* Deadline Section */}
                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span className="text-sm">Deadline</span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-foreground">
                        {new Date(target.deadline).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                      <p className={`text-xs ${
                        daysLeft < 30 ? "text-destructive" :
                        daysLeft < 90 ? "text-amber-600" :
                        "text-muted-foreground"
                      }`}>
                        {daysLeft > 0 ? `${daysLeft} hari lagi` : "Sudah lewat"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Summary Card */}
      {targets.length > 0 && (
        <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border-primary/20">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/20">
                  <PiggyBank className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Terkumpul</p>
                  <p className="text-2xl font-bold text-primary">{formatCurrency(totalCurrentAmount)}</p>
                </div>
              </div>
              <div className="text-right sm:text-left">
                <p className="text-sm font-medium text-muted-foreground">Sisa Target</p>
                <p className="text-xl font-bold text-foreground">
                  {formatCurrency(totalTargetAmount - totalCurrentAmount)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      <EditTargetDialog
        data={editingData}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSubmit={handleEditSubmit}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        title="Hapus Target"
        description="Apakah Anda yakin ingin menghapus target keuangan ini?"
      />
    </div>
  );
}
