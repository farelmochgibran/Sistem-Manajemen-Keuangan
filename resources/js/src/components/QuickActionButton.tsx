import { Plus, TrendingUp, TrendingDown, Target, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AddIncomeDialog } from "./AddIncomeDialog";
import { AddExpenseDialog } from "./AddExpenseDialog";
import { AddTargetDialog } from "./AddTargetDialog";
import { useState } from "react";
import { incomeApi, expenseApi, targetApi } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { useNotificationContext } from "@/contexts/NotificationContext";
import { format } from "date-fns";

interface QuickActionButtonProps {
  onDataAdded?: () => void;
}

export function QuickActionButton({ onDataAdded }: QuickActionButtonProps) {
  const [incomeOpen, setIncomeOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [targetOpen, setTargetOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { notifyIncomeAdded, notifyExpenseAdded } = useNotificationContext();

  const handleAddIncome = async (data: {
    date: Date;
    source: string;
    category: string;
    amount: string;
  }) => {
    try {
      setIsSubmitting(true);
      await incomeApi.create({
        date: format(data.date, "yyyy-MM-dd"),
        source: data.source,
        category: data.category,
        amount: Number(data.amount),
      });
      
      // Send browser notification
      notifyIncomeAdded(data.source, Number(data.amount));
      
      toast({
        title: "Berhasil",
        description: `Pemasukan "${data.source}" sebesar Rp ${Number(data.amount).toLocaleString("id-ID")} berhasil ditambahkan`,
      });
      
      setIncomeOpen(false);
      onDataAdded?.();
    } catch (error) {
      console.error("Error adding income:", error);
      toast({
        title: "Gagal",
        description: "Tidak dapat menambahkan pemasukan. Silakan coba lagi.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddExpense = async (data: {
    date: Date;
    description: string;
    category: string;
    amount: string;
  }) => {
    try {
      setIsSubmitting(true);
      await expenseApi.create({
        date: format(data.date, "yyyy-MM-dd"),
        description: data.description,
        category: data.category,
        amount: Number(data.amount),
      });
      
      // Send browser notification
      notifyExpenseAdded(data.description, Number(data.amount));
      
      toast({
        title: "Berhasil",
        description: `Pengeluaran "${data.description}" sebesar Rp ${Number(data.amount).toLocaleString("id-ID")} berhasil ditambahkan`,
      });
      
      setExpenseOpen(false);
      onDataAdded?.();
    } catch (error) {
      console.error("Error adding expense:", error);
      toast({
        title: "Gagal",
        description: "Tidak dapat menambahkan pengeluaran. Silakan coba lagi.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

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
      await targetApi.create({
        name: data.name,
        category: data.category,
        target_amount: Number(data.targetAmount),
        current_amount: Number(data.currentAmount),
        deadline: format(data.deadline, "yyyy-MM-dd"),
        notification_enabled: data.notificationEnabled,
      });
      
      toast({
        title: "Berhasil",
        description: `Target "${data.name}" dengan target Rp ${Number(data.targetAmount).toLocaleString("id-ID")} berhasil ditambahkan`,
      });
      
      setTargetOpen(false);
      onDataAdded?.();
    } catch (error) {
      console.error("Error adding target:", error);
      toast({
        title: "Gagal",
        description: "Tidak dapat menambahkan target. Silakan coba lagi.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button className="gap-2" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Tambah
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem
            onClick={() => setIncomeOpen(true)}
            className="gap-3 cursor-pointer"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-success/10">
              <TrendingUp className="h-4 w-4 text-success" />
            </div>
            <span>Pemasukan</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setExpenseOpen(true)}
            className="gap-3 cursor-pointer"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/10">
              <TrendingDown className="h-4 w-4 text-destructive" />
            </div>
            <span>Pengeluaran</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setTargetOpen(true)}
            className="gap-3 cursor-pointer"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
              <Target className="h-4 w-4 text-primary" />
            </div>
            <span>Target</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AddIncomeDialog
        open={incomeOpen}
        onOpenChange={setIncomeOpen}
        onSubmit={handleAddIncome}
      />
      <AddExpenseDialog
        open={expenseOpen}
        onOpenChange={setExpenseOpen}
        onSubmit={handleAddExpense}
      />
      <AddTargetDialog
        open={targetOpen}
        onOpenChange={setTargetOpen}
        onSubmit={handleAddTarget}
      />
    </>
  );
}
