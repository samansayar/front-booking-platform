"use client";

import { useState } from "react";
import { Star, Loader2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useAuthStore } from "@/lib/store/auth-store";
import { useCreateReviewMutation } from "@/lib/queries/salons";

type ReviewFormProps = {
  salonId: string | undefined;
};

function StarSelector({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hover, setHover] = useState(0);

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          className="transition-transform hover:scale-110"
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(i)}
        >
          <Star
            className={`size-7 ${
              (hover || value) >= i
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-muted-foreground/40"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export function ReviewForm({ salonId }: ReviewFormProps) {
  const token = useAuthStore((s) => s.token);
  const mutation = useCreateReviewMutation(salonId);
  const [rate, setRate] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!token) {
    return (
      <Card className="mb-4" dir="rtl">
        <CardContent className="flex items-center justify-between py-3">
          <p className="text-sm text-muted-foreground">
            برای ثبت نظر ابتدا وارد شوید
          </p>
          <Button asChild size="sm" variant="outline">
            <Link href="/auth">ورود</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (submitted) {
    return (
      <Card className="mb-4" dir="rtl">
        <CardContent className="py-4 text-center">
          <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
            نظر شما با موفقیت ثبت شد. متشکریم!
          </p>
        </CardContent>
      </Card>
    );
  }

  const handleSubmit = () => {
    if (rate === 0) {
      toast.error("لطفاً امتیاز را انتخاب کنید");
      return;
    }
    mutation.mutate(
      { rate, comment: comment.trim() || undefined },
      {
        onSuccess: () => {
          setSubmitted(true);
          toast.success("نظر شما ثبت شد");
        },
        onError: (err) => {
          const error = err as Error & { status?: number };
          if (error.status === 400) {
            toast.error("شما قبلاً برای این سالن نظر ثبت کرده‌اید");
            setSubmitted(true);
          } else {
            toast.error(error.message || "خطا در ثبت نظر");
          }
        },
      }
    );
  };

  return (
    <Card className="mb-4" dir="rtl">
      <CardHeader className="pb-2">
        <p className="text-sm font-medium text-foreground">ثبت نظر</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <p className="mb-1 text-xs text-muted-foreground">امتیاز شما</p>
          <StarSelector value={rate} onChange={setRate} />
        </div>
        <Textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="نظر خود را بنویسید (اختیاری)..."
          rows={3}
          className="resize-none"
        />
        <Button
          onClick={handleSubmit}
          disabled={mutation.isPending || rate === 0}
          size="sm"
          className="w-full"
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="ml-1 size-4 animate-spin" />
              در حال ثبت...
            </>
          ) : (
            "ارسال نظر"
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
