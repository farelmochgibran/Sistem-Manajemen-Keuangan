import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash2, TrendingDown, Receipt, Calculator, ArrowDownRight, Loader2 } from "lucide-react";
import { AddExpenseDialog } from "@/components/AddExpenseDialog";
import { EditExpenseDialog, ExpenseData } from "@/components/EditExpenseDialog";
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
import { expenseApi, ExpenseInput } from "@/lib/api";

export default function Expenses() {
  const { toast } = useToast();
  const { notifyExpenseAdded } = useNotificationContext();
  const [expenseData, setExpenseData] = useState<ExpenseData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingData, setEditingData] = useState<ExpenseData | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Fetch expense data
  useEffect(() => {
    fetchExpenseData();
  }, []);

  const fetchExpenseData = async () => {
    try {
      setIsLoading(true);
      const response = await expenseApi.getAll();
      setExpenseData(response.expenses || []);
    } catch (error) {
      console.error("Error fetching expense data:", error);
      toast({
        title: "Gagal memuat data",
        description: "Tidak dapat memuat data pengeluaran",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const totalExpense = expenseData.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const highestExpense = expenseData.length > 0 ? Math.max(...expenseData.map(i => Number(i.amount) || 0)) : 0;
  const highestExpenseItem = expenseData.find(i => Number(i.amount) === highestExpense);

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
      "Kebutuhan": "bg-blue-500/10 text-blue-600 border-blue-200",
      "Utilitas": "bg-amber-500/10 text-amber-600 border-amber-200",
      "Transport": "bg-purple-500/10 text-purple-600 border-purple-200",
      "Hiburan": "bg-pink-500/10 text-pink-600 border-pink-200",
    };
    return colors[category] || "bg-muted text-muted-foreground";
  };

  const handleAddExpense = async (data: { date: Date; description: string; category: string; amount: string }) => {
    try {
      setIsSubmitting(true);
      const expenseInput: ExpenseInput = {
        date: format(data.date, "yyyy-MM-dd"),
        description: data.description,
        category: data.category,
        amount: Number(data.amount),
      };
      
      const response = await expenseApi.create(expenseInput);
      setExpenseData([response.expense, ...expenseData]);
      
      // Send browser notification
      notifyExpenseAdded(data.description, Number(data.amount));
      
      toast({
        title: "Berhasil",
        description: "Pengeluaran berhasil ditambahkan",
      });
    } catch (error) {
      console.error("Error adding expense:", error);
      toast({
        title: "Gagal",
        description: "Tidak dapat menambahkan pengeluaran",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (item: ExpenseData) => {
    setEditingData(item);
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async (updatedData: ExpenseData) => {
    try {
      setIsSubmitting(true);
      const expenseInput: Partial<ExpenseInput> = {
        date: updatedData.date,
        description: updatedData.description,
        category: updatedData.category,
        amount: updatedData.amount,
      };
      
      const response = await expenseApi.update(updatedData.id, expenseInput);
      setExpenseData(expenseData.map(item =>
        item.id === updatedData.id ? response.expense : item
      ));
      
      toast({
        title: "Berhasil",
        description: "Pengeluaran berhasil diperbarui",
      });
    } catch (error) {
      console.error("Error updating expense:", error);
      toast({
        title: "Gagal",
        description: "Tidak dapat memperbarui pengeluaran",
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
        const deletedItem = expenseData.find(item => item.id === deletingId);
        
        await expenseApi.delete(deletingId);
        setExpenseData(expenseData.filter(item => item.id !== deletingId));
        
        toast({
          title: "Pengeluaran berhasil dihapus",
          description: deletedItem ? `${deletedItem.description} telah dihapus` : undefined,
        });
      } catch (error) {
        console.error("Error deleting expense:", error);
        toast({
          title: "Gagal",
          description: "Tidak dapat menghapus pengeluaran",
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
      title: "Total Pengeluaran",
      value: formatCurrency(totalExpense),
      subtitle: "Bulan ini",
      icon: TrendingDown,
      color: "destructive",
      change: "+4.3%",
    },
    {
      title: "Jumlah Transaksi",
      value: expenseData.length.toString(),
      subtitle: "Transaksi tercatat",
      icon: Receipt,
      color: "primary",
      change: `${expenseData.length} item`,
    },
    {
      title: "Rata-rata",
      value: expenseData.length > 0 ? formatCurrency(totalExpense / expenseData.length) : formatCurrency(0),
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
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
              <TrendingDown className="h-5 w-5 text-destructive" />
            </div>
            Pengeluaran
          </h2>
          <p className="text-muted-foreground mt-1">Kelola dan pantau semua pengeluaran Anda</p>
        </div>
        <AddExpenseDialog
          trigger={
            <Button className="w-full gap-2 sm:w-auto" variant="destructive" disabled={isSubmitting}>
              <Plus className="h-4 w-4" />
              Tambah Pengeluaran
            </Button>
          }
          onSubmit={handleAddExpense}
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
                stat.color === "destructive" ? "bg-destructive/10" : "bg-primary/10"
              }`}>
                <stat.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${
                  stat.color === "destructive" ? "text-destructive" : "text-primary"
                }`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className={`text-lg sm:text-2xl font-bold ${
                stat.color === "destructive" ? "text-destructive" : "text-foreground"
              }`}>
                {stat.value}
              </div>
              <div className="mt-1 flex items-center gap-1">
                <ArrowDownRight className="h-3 w-3 text-destructive" />
                <p className="text-xs text-muted-foreground">
                  {stat.subtitle}
                </p>
              </div>
            </CardContent>
            {/* Decorative gradient */}
            <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-10 ${
              stat.color === "destructive" ? "bg-destructive" : "bg-primary"
            }`} />
          </Card>
        ))}
      </div>

      {/* Highlight Card for Mobile */}
      {highestExpenseItem && (
        <Card className="bg-gradient-to-br from-destructive/10 to-destructive/5 border-destructive/20 lg:hidden">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 text-destructive">
                  <TrendingDown className="h-4 w-4" />
                  <span className="text-xs font-medium">Pengeluaran Terbesar</span>
                </div>
                <p className="mt-2 text-xl font-bold text-foreground">{formatCurrency(highestExpense)}</p>
                <p className="text-sm text-muted-foreground">{highestExpenseItem.description}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
                <TrendingDown className="h-6 w-6 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {expenseData.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
              <TrendingDown className="h-8 w-8 text-destructive" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">Belum ada pengeluaran</h3>
            <p className="mt-2 text-sm text-muted-foreground text-center">
              Mulai catat pengeluaran Anda dengan menambahkan data baru
            </p>
            <AddExpenseDialog
              trigger={
                <Button className="mt-4 gap-2" variant="destructive">
                  <Plus className="h-4 w-4" />
                  Tambah Pengeluaran Pertama
                </Button>
              }
              onSubmit={handleAddExpense}
            />
          </CardContent>
        </Card>
      )}

      {/* Desktop Table View */}
      {expenseData.length > 0 && (
        <Card className="hidden md:block">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Receipt className="h-5 w-5 text-primary" />
              Daftar Pengeluaran
            </CardTitle>
            <span className="text-sm text-muted-foreground">
              {expenseData.length} transaksi
            </span>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Deskripsi</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead className="text-right">Jumlah</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenseData.map((item) => (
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
                        <div className="h-8 w-8 rounded-full bg-destructive/10 flex items-center justify-center">
                          <TrendingDown className="h-4 w-4 text-destructive" />
                        </div>
                        {item.description}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${getCategoryColor(item.category)} border`}>
                        {item.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-destructive">
                      -{formatCurrency(item.amount)}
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
      {expenseData.length > 0 && (
        <div className="space-y-3 md:hidden">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Receipt className="h-5 w-5 text-primary" />
              Daftar Pengeluaran
            </h3>
            <span className="text-sm text-muted-foreground">{expenseData.length} item</span>
          </div>
          {expenseData.map((item) => (
            <Card key={item.id} className="overflow-hidden transition-all hover:shadow-md">
              <CardContent className="p-0">
                <div className="flex items-center gap-3 p-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-destructive/10">
                    <TrendingDown className="h-6 w-6 text-destructive" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{item.description}</p>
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
                <div className="bg-destructive/5 px-4 py-3 border-t border-destructive/10">
                  <p className="text-lg font-bold text-destructive">-{formatCurrency(item.amount)}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Summary Card */}
      {expenseData.length > 0 && (
        <Card className="bg-gradient-to-br from-destructive/10 via-destructive/5 to-transparent border-destructive/20">
          <CardContent className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/20">
                  <TrendingDown className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Semua Pengeluaran</p>
                  <p className="text-2xl font-bold text-destructive">{formatCurrency(totalExpense)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      <EditExpenseDialog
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
        title="Hapus Pengeluaran"
        description="Apakah Anda yakin ingin menghapus data pengeluaran ini?"
      />
    </div>
  );
}
