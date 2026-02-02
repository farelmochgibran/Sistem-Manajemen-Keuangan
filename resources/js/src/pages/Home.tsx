import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  ArrowRight, 
  Wallet, 
  TrendingUp, 
  Target, 
  Shield, 
  BarChart3, 
  Bell, 
  CheckCircle2, 
  Sparkles,
  Star,
  Users,
  Zap,
  PieChart,
  Clock,
  Gift
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export default function Home() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: Wallet,
      title: "Kelola Pemasukan & Pengeluaran",
      description: "Catat dan monitor semua transaksi keuangan Anda dengan mudah dan terorganisir.",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: Target,
      title: "Target Keuangan",
      description: "Tetapkan dan lacak target tabungan untuk mencapai tujuan finansial Anda.",
      color: "from-purple-500 to-pink-500",
    },
    {
      icon: BarChart3,
      title: "Visualisasi Data",
      description: "Lihat laporan keuangan dalam bentuk grafik yang mudah dipahami.",
      color: "from-orange-500 to-amber-500",
    },
    {
      icon: Bell,
      title: "Notifikasi Pintar",
      description: "Dapatkan pengingat dan notifikasi untuk membantu mencapai target Anda.",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: TrendingUp,
      title: "Analisis Keuangan",
      description: "Analisis pola pengeluaran dan pemasukan untuk keputusan finansial lebih baik.",
      color: "from-rose-500 to-red-500",
    },
    {
      icon: Shield,
      title: "Aman & Terpercaya",
      description: "Data keuangan Anda tersimpan dengan aman dan terenkripsi.",
      color: "from-indigo-500 to-violet-500",
    },
  ];

  const stats = [
    { value: "10K+", label: "Pengguna Aktif", icon: Users },
    { value: "50K+", label: "Transaksi Tercatat", icon: PieChart },
    { value: "85%", label: "Target Tercapai", icon: Target },
    { value: "4.8/5", label: "Rating Pengguna", icon: Star },
  ];

  const benefits = [
    { text: "Gratis selamanya", icon: Gift },
    { text: "Tanpa kartu kredit", icon: Shield },
    { text: "Setup 2 menit", icon: Clock },
    { text: "Data terenkripsi", icon: Zap },
  ];

  const testimonials = [
    {
      name: "Andi Pratama",
      role: "Mahasiswa",
      content: "FinanceApp membantu saya mengatur uang bulanan dengan lebih baik. Sangat mudah digunakan!",
      avatar: "AP",
    },
    {
      name: "Sari Dewi",
      role: "Karyawan Swasta",
      content: "Akhirnya bisa mencapai target tabungan berkat fitur tracking yang lengkap.",
      avatar: "SD",
    },
    {
      name: "Budi Santoso",
      role: "Freelancer",
      content: "Aplikasi terbaik untuk mengelola pendapatan tidak tetap. Highly recommended!",
      avatar: "BS",
    },
  ];

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate("/dashboard");
    } else {
      navigate("/auth");
    }
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-lg">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80 shadow-lg shadow-primary/25">
              <Wallet className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              FinanceApp
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            {isAuthenticated ? (
              <Button onClick={() => navigate("/dashboard")} className="gap-2 shadow-lg shadow-primary/25">
                Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <>
                <Button variant="ghost" onClick={() => navigate("/auth")} className="hidden sm:inline-flex">
                  Masuk
                </Button>
                <Button onClick={() => navigate("/auth")} className="shadow-lg shadow-primary/25">
                  <span className="hidden sm:inline">Daftar Gratis</span>
                  <span className="sm:hidden">Daftar</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-16 sm:py-20 lg:py-32">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-success/5" />
        <div className="absolute top-0 left-1/4 h-[500px] w-[500px] rounded-full bg-primary/10 blur-[100px] animate-pulse" />
        <div className="absolute bottom-0 right-1/4 h-[400px] w-[400px] rounded-full bg-success/10 blur-[100px] animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-accent/5 blur-[120px]" />
        
        <div className="container relative mx-auto px-4">
          <div className="mx-auto max-w-4xl text-center">
            {/* Badge */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-sm backdrop-blur-sm">
              <Sparkles className="h-4 w-4 text-primary animate-pulse" />
              <span className="text-foreground/80 font-medium">Platform #1 Manajemen Keuangan Pribadi</span>
            </div>
            
            {/* Headline */}
            <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-6xl">
              Kelola Keuangan dengan{" "}
              <span className="relative">
                <span className="bg-gradient-to-r from-primary via-primary to-success bg-clip-text text-transparent">
                  Lebih Cerdas
                </span>
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none">
                  <path d="M2 10C50 4 100 2 150 6C200 10 250 4 298 8" stroke="hsl(var(--primary))" strokeWidth="3" strokeLinecap="round" className="opacity-30"/>
                </svg>
              </span>
            </h1>
            
            <p className="mx-auto mb-8 max-w-2xl text-base sm:text-lg text-muted-foreground lg:text-xl">
              Platform manajemen keuangan modern untuk pelajar, mahasiswa, dan pekerja. 
              Catat, analisis, dan capai target finansial Anda dengan mudah.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
              <Button 
                size="lg" 
                className="group w-full sm:w-auto text-base px-8 shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 transition-all"
                onClick={handleGetStarted}
              >
                {isAuthenticated ? "Buka Dashboard" : "Mulai Gratis Sekarang"}
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>

            {/* Benefits Pills */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              {benefits.map((benefit, index) => (
                <div 
                  key={index} 
                  className="flex items-center gap-2 rounded-full bg-card border px-4 py-2 text-sm shadow-sm"
                >
                  <benefit.icon className="h-4 w-4 text-success" />
                  <span className="text-foreground/80">{benefit.text}</span>
                </div>
              ))}
            </div>

            {/* Hero Image / Dashboard Preview */}
            <div className="mt-12 sm:mt-16">
              <div className="relative mx-auto max-w-4xl">
                <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-success/20 to-primary/20 rounded-2xl blur-2xl opacity-50" />
                <div className="relative rounded-xl border-2 border-border bg-card p-2 shadow-2xl">
                  <div className="rounded-lg bg-muted/50 p-4 sm:p-6">
                    {/* Mock Dashboard */}
                    <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4 mb-4">
                      {[
                        { label: "Pemasukan", value: "Rp 15.5jt", color: "text-success" },
                        { label: "Pengeluaran", value: "Rp 8.7jt", color: "text-destructive" },
                        { label: "Saldo", value: "Rp 6.8jt", color: "text-primary" },
                        { label: "Target", value: "60%", color: "text-primary" },
                      ].map((stat, i) => (
                        <div key={i} className="rounded-lg bg-background p-3 sm:p-4 shadow-sm">
                          <p className="text-xs sm:text-sm text-muted-foreground">{stat.label}</p>
                          <p className={`text-lg sm:text-xl font-bold ${stat.color}`}>{stat.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="h-24 sm:h-32 rounded-lg bg-gradient-to-r from-primary/20 via-success/10 to-primary/20 flex items-center justify-center">
                      <BarChart3 className="h-12 w-12 sm:h-16 sm:w-16 text-primary/40" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-y bg-card/50 py-12 sm:py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 gap-6 sm:gap-8 lg:grid-cols-4">
            {stats.map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform group-hover:scale-110">
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 sm:py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="mb-12 sm:mb-16 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <Zap className="h-4 w-4" />
              Fitur Unggulan
            </div>
            <h2 className="mb-4 text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">
              Semua yang Anda Butuhkan
            </h2>
            <p className="mx-auto max-w-2xl text-muted-foreground">
              Fitur lengkap untuk mengelola keuangan pribadi dengan efektif dan efisien
            </p>
          </div>

          <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className="group relative overflow-hidden border-2 transition-all hover:border-primary/50 hover:shadow-xl hover:-translate-y-1"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
                <CardHeader className="relative">
                  <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.color} shadow-lg`}>
                    <feature.icon className="h-7 w-7 text-white" />
                  </div>
                  <CardTitle className="text-lg sm:text-xl">{feature.title}</CardTitle>
                  <CardDescription className="text-sm sm:text-base">
                    {feature.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y bg-muted/30 py-16 sm:py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="mb-12 sm:mb-16 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-success/10 px-4 py-1.5 text-sm font-medium text-success">
              <Clock className="h-4 w-4" />
              Mudah & Cepat
            </div>
            <h2 className="mb-4 text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">
              Mulai dalam 3 Langkah
            </h2>
            <p className="text-muted-foreground">
              Tidak perlu setup yang rumit, langsung gunakan dalam hitungan menit
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Daftar Akun",
                description: "Buat akun gratis dalam hitungan detik. Tanpa kartu kredit, tanpa biaya tersembunyi.",
                icon: Users,
              },
              {
                step: "02",
                title: "Catat Transaksi",
                description: "Masukkan pemasukan dan pengeluaran dengan antarmuka yang sederhana dan intuitif.",
                icon: Wallet,
              },
              {
                step: "03",
                title: "Pantau Progress",
                description: "Lihat laporan detail dan lacak progres menuju target keuangan Anda.",
                icon: TrendingUp,
              },
            ].map((item, index) => (
              <div key={index} className="relative text-center group">
                {/* Connector Line */}
                {index < 2 && (
                  <div className="hidden md:block absolute top-12 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
                )}
                
                <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center">
                  <div className="absolute inset-0 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors" />
                  <div className="absolute inset-2 rounded-full bg-background shadow-lg flex items-center justify-center">
                    <item.icon className="h-10 w-10 text-primary" />
                  </div>
                  <div className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground shadow-lg">
                    {item.step}
                  </div>
                </div>
                
                <h3 className="mb-2 text-xl font-semibold text-foreground">{item.title}</h3>
                <p className="text-muted-foreground text-sm sm:text-base">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="mb-12 sm:mb-16 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
              <Star className="h-4 w-4" />
              Testimoni
            </div>
            <h2 className="mb-4 text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground">
              Apa Kata Pengguna
            </h2>
            <p className="text-muted-foreground">
              Ribuan pengguna sudah merasakan manfaat FinanceApp
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="relative overflow-hidden">
                <CardContent className="pt-6">
                  {/* Quote */}
                  <div className="mb-4 flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                    ))}
                  </div>
                  <p className="mb-6 text-muted-foreground italic">"{testimonial.content}"</p>
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
                      {testimonial.avatar}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20 lg:py-32">
        <div className="container mx-auto px-4">
          <div className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-primary/80" />
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yIDItNCAyLTRzMiAyIDIgNC0yIDQtMiA0LTItMi0yLTR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
            
            <div className="relative px-6 py-12 sm:px-12 sm:py-16 lg:py-20 text-center">
              <h2 className="mb-4 text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-foreground">
                Siap Mengatur Keuangan?
              </h2>
              <p className="mb-8 text-lg text-primary-foreground/90 max-w-xl mx-auto">
                Bergabung dengan 10.000+ pengguna yang sudah mengelola keuangan dengan lebih baik
              </p>
              <Button 
                size="lg" 
                variant="secondary" 
                className="group text-base px-8 shadow-xl hover:shadow-2xl transition-all"
                onClick={handleGetStarted}
              >
                {isAuthenticated ? "Buka Dashboard" : "Daftar Gratis Sekarang"}
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card py-8 sm:py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/80 shadow-lg shadow-primary/25">
                <Wallet className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <span className="font-bold text-foreground">FinanceApp</span>
                <p className="text-xs text-muted-foreground">Kelola Keuangan Lebih Mudah</p>
              </div>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <span>© 2025 FinanceApp</span>
              <span className="hidden sm:inline">•</span>
              <span className="hidden sm:inline">Semua hak dilindungi</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
