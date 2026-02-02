import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TrendingUp, TrendingDown, Target, Wallet, ArrowUpRight, ArrowDownRight, ChevronRight, Calendar, PiggyBank, Loader2 } from "lucide-react";
import { QuickActionButton } from "@/components/QuickActionButton";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { dashboardApi } from "@/lib/api";

interface DashboardData {
  stats: {
    total_income: number;
    monthly_income: number;
    total_expense: number;
    monthly_expense: number;
    balance: number;
    monthly_balance: number;
    total_targets: number;
    achieved_targets: number;
  };
  recent_transactions: Array<{
    id: number;
    name: string;
    category: string;
    amount: number;
    type: "income" | "expense";
    date: string;
  }>;
  top_targets: Array<{
    id: number;
    name: string;
    current: number;
    target: number;
    progress: number;
  }>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      const response = await dashboardApi.getSummary();
      setDashboardData(response);
      setError(null);
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError("Gagal memuat data dashboard");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDataAdded = () => {
    fetchDashboardData();
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Selamat Pagi";
    if (hour < 17) return "Selamat Siang";
    return "Selamat Malam";
  };

  const formatCurrency = (amount: number) => {
    const safeAmount = Number(amount) || 0;
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(safeAmount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getCurrentMonth = () => {
    return new Date().toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });
  };

  // Calculate stats from dashboard data
  const stats = dashboardData?.stats ? [
    {
      title: "Total Pemasukan",
      value: formatCurrency(dashboardData.stats.monthly_income),
      change: "+0%",
      icon: TrendingUp,
      trend: "up" as const,
      color: "success",
    },
    {
      title: "Total Pengeluaran",
      value: formatCurrency(dashboardData.stats.monthly_expense),
      change: "+0%",
      icon: TrendingDown,
      trend: "down" as const,
      color: "destructive",
    },
    {
      title: "Saldo Tersisa",
      value: formatCurrency(dashboardData.stats.balance),
      change: dashboardData.stats.balance >= 0 ? "+0%" : "-0%",
      icon: Wallet,
      trend: dashboardData.stats.balance >= 0 ? "up" as const : "down" as const,
      color: "primary",
    },
    {
      title: "Target Tercapai",
      value: `${dashboardData.stats.achieved_targets} dari ${dashboardData.stats.total_targets}`,
      change: dashboardData.stats.total_targets > 0 
        ? `${Math.round((dashboardData.stats.achieved_targets / dashboardData.stats.total_targets) * 100)}%` 
        : "0%",
      icon: Target,
      trend: "neutral" as const,
      color: "primary",
    },
  ] : [];

  // Get recent transactions from API response
  const recentTransactions = dashboardData?.recent_transactions || [];

  // Get target colors
  const getTargetColor = (index: number) => {
    const colors = ["bg-emerald-500", "bg-blue-500", "bg-purple-500", "bg-orange-500", "bg-pink-500"];
    return colors[index % colors.length];
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-96 flex-col items-center justify-center gap-4">
        <p className="text-destructive">{error}</p>
        <Button onClick={() => window.location.reload()}>Coba Lagi</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Greeting */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            {getGreeting()}, {user?.name?.split(" ")[0] || "Pengguna"}! 👋
          </h2>
          <p className="text-muted-foreground">Berikut ringkasan keuangan Anda bulan ini</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground sm:flex">
            <Calendar className="h-4 w-4" />
            <span>{getCurrentMonth()}</span>
          </div>
          <QuickActionButton onDataAdded={handleDataAdded} />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full ${
                stat.color === "success" ? "bg-success/10" :
                stat.color === "destructive" ? "bg-destructive/10" :
                "bg-primary/10"
              }`}>
                <stat.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${
                  stat.color === "success" ? "text-success" :
                  stat.color === "destructive" ? "text-destructive" :
                  "text-primary"
                }`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-lg sm:text-2xl font-bold text-foreground">{stat.value}</div>
              <div className="mt-1 flex items-center gap-1">
                {stat.trend === "up" ? (
                  <ArrowUpRight className="h-3 w-3 text-success" />
                ) : stat.trend === "down" ? (
                  <ArrowDownRight className="h-3 w-3 text-destructive" />
                ) : null}
                <p className={`text-xs ${
                  stat.trend === "up" ? "text-success" :
                  stat.trend === "down" ? "text-destructive" :
                  "text-muted-foreground"
                }`}>
                  {stat.change} <span className="hidden sm:inline">dari bulan lalu</span>
                </p>
              </div>
            </CardContent>
            {/* Decorative gradient */}
            <div className={`absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-10 ${
              stat.color === "success" ? "bg-success" :
              stat.color === "destructive" ? "bg-destructive" :
              "bg-primary"
            }`} />
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Recent Transactions */}
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Transaksi Terbaru</CardTitle>
            <Button 
              variant="ghost" 
              size="sm" 
              className="gap-1 text-xs"
              onClick={() => navigate("/income")}
            >
              Lihat Semua
              <ChevronRight className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {recentTransactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Wallet className="h-12 w-12 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">Belum ada transaksi</p>
                <p className="text-xs text-muted-foreground">Mulai catat pemasukan atau pengeluaran Anda</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recentTransactions.map((transaction) => (
                  <div
                    key={`${transaction.type}-${transaction.id}`}
                    className="flex items-center justify-between px-6 py-3 transition-colors hover:bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                        transaction.type === "income" ? "bg-success/10" : "bg-destructive/10"
                      }`}>
                        {transaction.type === "income" ? (
                          <TrendingUp className="h-5 w-5 text-success" />
                        ) : (
                          <TrendingDown className="h-5 w-5 text-destructive" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-foreground truncate">{transaction.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {transaction.category} • {formatDate(transaction.date)}
                        </p>
                      </div>
                    </div>
                    <span className={`font-semibold whitespace-nowrap ${
                      transaction.type === "income" ? "text-success" : "text-destructive"
                    }`}>
                      {transaction.type === "income" ? "+" : "-"}
                      {formatCurrency(transaction.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Financial Targets */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <PiggyBank className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">Target Keuangan</CardTitle>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="gap-1 text-xs"
              onClick={() => navigate("/targets")}
            >
              Lihat Semua
              <ChevronRight className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-6">
            {!dashboardData?.top_targets || dashboardData.top_targets.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Target className="h-12 w-12 text-muted-foreground/50" />
                <p className="mt-2 text-sm text-muted-foreground">Belum ada target</p>
                <p className="text-xs text-muted-foreground">Buat target keuangan Anda</p>
              </div>
            ) : (
              <>
                {dashboardData.top_targets.map((goal, index) => {
                  return (
                    <div key={goal.id} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-foreground">{goal.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatCurrency(goal.current)} dari {formatCurrency(goal.target)}
                          </p>
                        </div>
                        <span className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          goal.progress >= 75 ? "bg-success/10 text-success" :
                          goal.progress >= 50 ? "bg-primary/10 text-primary" :
                          "bg-muted text-muted-foreground"
                        }`}>
                          {goal.progress}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full transition-all duration-500 ${getTargetColor(index)}`}
                          style={{ width: `${goal.progress}%` }}
                        />
                      </div>
                    </div>
                  );
                })}

                {/* Summary Card */}
                <div className="rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">Total Terkumpul</p>
                      <p className="text-xl font-bold text-primary">
                        {formatCurrency(dashboardData.top_targets.reduce((sum, t) => sum + (Number(t.current) || 0), 0))}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-foreground">Total Target</p>
                      <p className="text-xl font-bold text-muted-foreground">
                        {formatCurrency(dashboardData.top_targets.reduce((sum, t) => sum + (Number(t.target) || 0), 0))}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Summary Cards for Mobile */}
      {dashboardData && recentTransactions.length > 0 && (
        <div className="grid gap-4 grid-cols-2 lg:hidden">
          <Card className="bg-gradient-to-br from-success/10 to-success/5 border-success/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-success">
                <TrendingUp className="h-4 w-4" />
                <span className="text-xs font-medium">Pemasukan Bulan Ini</span>
              </div>
              <p className="mt-2 text-lg font-bold text-foreground">
                {formatCurrency(dashboardData.stats.monthly_income)}
              </p>
              <p className="text-xs text-muted-foreground">
                Total: {formatCurrency(dashboardData.stats.total_income)}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-destructive/10 to-destructive/5 border-destructive/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-destructive">
                <TrendingDown className="h-4 w-4" />
                <span className="text-xs font-medium">Pengeluaran Bulan Ini</span>
              </div>
              <p className="mt-2 text-lg font-bold text-foreground">
                {formatCurrency(dashboardData.stats.monthly_expense)}
              </p>
              <p className="text-xs text-muted-foreground">
                Total: {formatCurrency(dashboardData.stats.total_expense)}
              </p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
