import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, TrendingUp, Wallet, Calculator, ArrowUpRight, Loader2 } from "lucide-react";
import { AddIncomeDialog } from "@/components/AddIncomeDialog";
import { EditIncomeDialog, IncomeData } from "@/components/EditIncomeDialog";
import { DeleteConfirmDialog } from "@/components/DeleteConfirmDialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useNotificationContext } from "@/contexts/NotificationContext";
import { format } from "date-fns";
import { incomeApi, IncomeInput } from "@/lib/api";

export default function Income() {
  const { toast } = useToast();
  const { notifyIncomeAdded } = useNotificationContext();
  const [incomeData, setIncomeData] = useState<IncomeData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingData, setEditingData] = useState<IncomeData | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Fetch income data
  useEffect(() => {
    fetchIncomeData();
  }, []);

  const fetchIncomeData = async () => {
    try {
      setIsLoading(true);
      const response = await incomeApi.getAll();
      setIncomeData(response.incomes || []);
    } catch (error) {
      console.error("Error fetching income data:", error);
      toast({
        title: "Gagal memuat data",
        description: "Tidak dapat memuat data pemasukan",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const totalIncome = incomeData.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const highestIncome = incomeData.length > 0 ? Math.max(...incomeData.map(i => Number(i.amount) || 0)) : 0;
  const highestIncomeItem = incomeData.find(i => Number(i.amount) === highestIncome);

  const formatCurrency = (amount: number) => {
    const safeAmount = Number(amount) || 0;
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(safeAmount);
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      "Pekerjaan": "bg-blue-500/10 text-blue-600 border-blue-200",
      "Freelance": "bg-purple-500/10 text-purple-600 border-purple-200",
      "Bonus": "bg-amber-500/10 text-amber-600 border-amber-200",
      "Investasi": "bg-emerald-500/10 text-emerald-600 border-emerald-200",
    };
    return colors[category] || "bg-muted text-muted-foreground";
  };

  const handleAddIncome = async (data: { date: Date; source: string; category: string; amount: string }) => {
    try {
      setIsSubmitting(true);
      const incomeInput: IncomeInput = {
        date: format(data.date, "yyyy-MM-dd"),
        source: data.source,
        category: data.category,
        amount: Number(data.amount),
      };
      
      const response = await incomeApi.create(incomeInput);
      setIncomeData([response.income, ...incomeData]);
      
      // Send browser notification
      notifyIncomeAdded(data.source, Number(data.amount));
      
      toast({
        title: "Berhasil",
        description: "Pemasukan berhasil ditambahkan",
      });
    } catch (error) {
      console.error("Error adding income:", error);
      toast({
        title: "Gagal",
        description: "Tidak dapat menambahkan pemasukan",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (item: IncomeData) => {
    setEditingData(item);
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async (updatedData: IncomeData) => {
    try {
      setIsSubmitting(true);
      const incomeInput: Partial<IncomeInput> = {
        date: updatedData.date,
        source: updatedData.source,
        category: updatedData.category,
        amount: updatedData.amount,
      };
      
      const response = await incomeApi.update(updatedData.id, incomeInput);
      setIncomeData(incomeData.map(item =>
        item.id === updatedData.id ? response.income : item
      ));
      
      toast({
        title: "Berhasil",
        description: "Pemasukan berhasil diperbarui",
      });
    } catch (error) {
      console.error("Error updating income:", error);
      toast({
        title: "Gagal",
        description: "Tidak dapat memperbarui pemasukan",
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
        const deletedItem = incomeData.find(item => item.id === deletingId);
        
        await incomeApi.delete(deletingId);
        setIncomeData(incomeData.filter(item => item.id !== deletingId));
        
        toast({
          title: "Pemasukan berhasil dihapus",
          description: deletedItem ? `${deletedItem.source} telah dihapus` : undefined,
        });
      } catch (error) {
        console.error("Error deleting income:", error);
        toast({
          title: "Gagal",
          description: "Tidak dapat menghapus pemasukan",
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
      title: "Total Pemasukan",
      value: formatCurrency(totalIncome),
      subtitle: "Bulan ini",
      icon: TrendingUp,
      color: "success",
      change: "+12.5%",
    },
    {
      title: "Jumlah Transaksi",
      value: incomeData.length.toString(),
      subtitle: "Transaksi tercatat",
      icon: Wallet,
      color: "primary",
      change: `${incomeData.length} item`,
    },
    {
      title: "Rata-rata",
      value: incomeData.length > 0 ? formatCurrency(totalIncome / incomeData.length) : formatCurrency(0),
      subtitle: "Per transaksi",
      icon: Calculator,
      color: "primary",
      change: "per item",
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
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/10">
              <TrendingUp className="h-5 w-5 text-success" />
            </div>
            Pemasukan
          </h2>
          <p className="text-muted-foreground mt-1">Kelola dan pantau semua sumber pendapatan Anda</p>
        </div>
        <AddIncomeDialog
          trigger={
            <Button className="w-full gap-2 sm:w-auto bg-success hover:bg-success/90" disabled={isSubmitting}>
              <Plus className="h-4 w-4" />
              Tambah Pemasukan
            </Button>
          }
          onSubmit={handleAddIncome}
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
                stat.color === "success" ? "text-success" : "text-foreground"
              }`}>
                {stat.value}
              </div>
              <div className="mt-1 flex items-center gap-1">
                <ArrowUpRight className="h-3 w-3 text-success" />
                <p className="text-xs text-muted-foreground">
                  {stat.subtitle}
                </p>
              </div>
            </CardContent>
            {/* Decorative gradient */}
            <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-10 ${
              stat.color === "success" ? "bg-success" : "bg-primary"
            }`} />
          </Card>
        ))}
      </div>

      {/* Highlight Card for Mobile */}
      {highestIncomeItem && (
        <Card className="bg-gradient-to-br from-success/10 to-success/5 border-success/20 lg:hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-success">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-xs font-medium">Pemasukan Terbesar</span>
                </div>
                <p className="mt-2 text-xl font-bold text-foreground">{formatCurrency(highestIncome)}</p>
                <p className="text-sm text-muted-foreground">{highestIncomeItem.source}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success/10">
                <TrendingUp className="h-6 w-6 text-success" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {incomeData.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
              <TrendingUp className="h-8 w-8 text-success" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">Belum ada pemasukan</h3>
            <p className="mt-2 text-sm text-muted-foreground text-center">
              Mulai catat pemasukan Anda dengan menambahkan data baru
            </p>
            <AddIncomeDialog
              trigger={
                <Button className="mt-4 gap-2 bg-success hover:bg-success/90">
                  <Plus className="h-4 w-4" />
                  Tambah Pemasukan Pertama
                </Button>
              }
              onSubmit={handleAddIncome}
            />
          </CardContent>
        </Card>
      )}

      {/* Desktop Table View */}
      {incomeData.length > 0 && (
        <Card className="hidden md:block">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Wallet className="h-5 w-5 text-primary" />
              Daftar Pemasukan
            </CardTitle>
            <span className="text-sm text-muted-foreground">
              {incomeData.length} transaksi
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Sumber</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead className="text-right">Jumlah</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {incomeData.map((item) => (
                  <TableRow key={item.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="font-medium">
                      {new Date(item.date).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-success/10 flex items-center justify-center">
                          <TrendingUp className="h-4 w-4 text-success" />
                        </div>
                        {item.source}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getCategoryColor(item.category)} border`}>
                        {item.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-success">
                      +{formatCurrency(item.amount)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 hover:bg-primary/10 hover:text-primary"
                          onClick={() => handleEdit(item)}
                          disabled={isSubmitting}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 hover:bg-destructive/10 text-destructive"
                          onClick={() => handleDeleteClick(item.id)}
                          disabled={isSubmitting}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Mobile Card View */}
      {incomeData.length > 0 && (
        <div className="space-y-3 md:hidden">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Wallet className="h-5 w-5 text-primary" />
              Daftar Pemasukan
            </h3>
            <span className="text-sm text-muted-foreground">{incomeData.length} item</span>
          </div>
          {incomeData.map((item) => (
            <Card key={item.id} className="overflow-hidden transition-all hover:shadow-md">
              <CardContent className="p-0">
                <div className="flex items-center gap-3 p-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-success/10">
                    <TrendingUp className="h-6 w-6 text-success" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{item.source}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className={`${getCategoryColor(item.category)} border text-xs`}>
                        {item.category}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(item.date).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => handleEdit(item)}
                      disabled={isSubmitting}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-destructive"
                      onClick={() => handleDeleteClick(item.id)}
                      disabled={isSubmitting}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="bg-success/5 px-4 py-3 border-t border-success/10">
                  <p className="text-lg font-bold text-success">+{formatCurrency(item.amount)}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Summary Card */}
      {incomeData.length > 0 && (
        <Card className="bg-gradient-to-br from-success/10 via-success/5 to-transparent border-success/20">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success/20">
                  <TrendingUp className="h-6 w-6 text-success" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Semua Pemasukan</p>
                  <p className="text-2xl font-bold text-success">{formatCurrency(totalIncome)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      <EditIncomeDialog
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
        title="Hapus Pemasukan"
        description="Apakah Anda yakin ingin menghapus data pemasukan ini?"
      />
    </div>
  );
}
