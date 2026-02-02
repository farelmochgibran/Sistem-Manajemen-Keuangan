import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  name: z.string()
    .trim()
    .min(1, { message: "Nama target wajib diisi" })
    .max(100, { message: "Nama target maksimal 100 karakter" }),
  category: z.string()
    .min(1, { message: "Kategori wajib dipilih" }),
  targetAmount: z.string()
    .trim()
    .min(1, { message: "Target jumlah wajib diisi" })
    .refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
      message: "Target harus berupa angka positif",
    }),
  currentAmount: z.string()
    .trim()
    .min(1, { message: "Jumlah saat ini wajib diisi" })
    .refine((val) => !isNaN(Number(val)) && Number(val) >= 0, {
      message: "Jumlah harus berupa angka positif atau nol",
    }),
  deadline: z.date({
    required_error: "Tanggal target wajib diisi",
  }),
  notificationEnabled: z.boolean().default(true),
}).refine((data) => Number(data.currentAmount) <= Number(data.targetAmount), {
  message: "Jumlah saat ini tidak boleh lebih besar dari target",
  path: ["currentAmount"],
});

const categories = [
  "Keamanan",
  "Hiburan",
  "Investasi",
  "Aset",
  "Pendidikan",
  "Kesehatan",
  "Lainnya",
];

export interface TargetData {
  id: number;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  category: string;
  notificationEnabled?: boolean;
}

interface EditTargetDialogProps {
  data: TargetData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: TargetData) => void;
}

export function EditTargetDialog({ data, open, onOpenChange, onSubmit }: EditTargetDialogProps) {
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      category: "",
      targetAmount: "",
      currentAmount: "0",
      notificationEnabled: true,
    },
  });

  useEffect(() => {
    if (data) {
      form.reset({
        name: data.name,
        category: data.category,
        targetAmount: String(data.targetAmount),
        currentAmount: String(data.currentAmount),
        deadline: new Date(data.deadline),
        notificationEnabled: data.notificationEnabled ?? true,
      });
    }
  }, [data, form]);

  const handleSubmit = (values: z.infer<typeof formSchema>) => {
    if (!data) return;
    
    const progress = Math.round((Number(values.currentAmount) / Number(values.targetAmount)) * 100);
    
    onSubmit({
      id: data.id,
      name: values.name,
      category: values.category,
      targetAmount: Number(values.targetAmount),
      currentAmount: Number(values.currentAmount),
      deadline: format(values.deadline, "yyyy-MM-dd"),
      notificationEnabled: values.notificationEnabled,
    });
    
    toast({
      title: "Target berhasil diperbarui",
      description: `${values.name} - Target Rp ${Number(values.targetAmount).toLocaleString("id-ID")} (${progress}%)`,
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Target Keuangan</DialogTitle>
          <DialogDescription>
            Perbarui target keuangan Anda.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama Target</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Contoh: Dana Darurat"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Kategori</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih kategori" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="targetAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target (Rp)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="currentAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Saat Ini (Rp)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="deadline"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Tanggal Target</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pilih tanggal target</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date < new Date()}
                        initialFocus
                        className="pointer-events-auto"
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notificationEnabled"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border border-border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Notifikasi</FormLabel>
                    <FormDescription>
                      Aktifkan notifikasi untuk mengingatkan target ini
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => onOpenChange(false)}
              >
                Batal
              </Button>
              <Button type="submit" className="flex-1">
                Simpan
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
