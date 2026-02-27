"use client";

import { useEffect, useState, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { fetchApi } from "@/lib/api";
import { Check, Copy, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

const USERNAME_MIN = 3;
const USERNAME_MAX = 30;
const USERNAME_REGEX = /^[a-z0-9_-]+$/;

type UsernameSalonFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  disabled?: boolean;
  /** When editing, pass salon ID to exclude from availability check */
  excludeSalonId?: string;
  /** Base URL for profile link preview (e.g. window.location.origin) */
  baseUrl?: string;
};

async function checkUsernameAvailable(
  username: string,
  excludeSalonId?: string
): Promise<boolean> {
  if (username.length < USERNAME_MIN || username.length > USERNAME_MAX) return false;
  if (!USERNAME_REGEX.test(username)) return false;
  const params = excludeSalonId ? `?excludeSalonId=${excludeSalonId}` : "";
  const res = await fetchApi(`/api/v1/salons/check-username/${encodeURIComponent(username)}${params}`);
  if (!res.ok) return false;
  const data = (await res.json()) as { available?: boolean };
  return data.available === true;
}

export function UsernameSalonField({
  value,
  onChange,
  onBlur,
  error,
  disabled,
  excludeSalonId,
  baseUrl,
}: UsernameSalonFieldProps) {
  const [checking, setChecking] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);

  const normalized = value.toLowerCase().trim();
  const isValidFormat =
    normalized.length >= USERNAME_MIN &&
    normalized.length <= USERNAME_MAX &&
    USERNAME_REGEX.test(normalized);

  const checkAvailability = useCallback(async () => {
    if (!isValidFormat) {
      setAvailable(null);
      return;
    }
    setChecking(true);
    setAvailable(null);
    try {
      const ok = await checkUsernameAvailable(normalized, excludeSalonId);
      setAvailable(ok);
    } catch {
      setAvailable(null);
    } finally {
      setChecking(false);
    }
  }, [normalized, excludeSalonId, isValidFormat]);

  useEffect(() => {
    if (!isValidFormat) {
      setAvailable(null);
      return;
    }
    const t = setTimeout(checkAvailability, 400);
    return () => clearTimeout(t);
  }, [normalized, isValidFormat, checkAvailability]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "");
    onChange(raw);
  };

  const handleCopyLink = async () => {
    const url = `${baseUrl || (typeof window !== "undefined" ? window.location.origin : "")}/${normalized}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const charCount = value.length;
  const charCountOk = charCount >= USERNAME_MIN && charCount <= USERNAME_MAX;

  return (
    <div className="space-y-2">
      <div className="relative flex items-center">
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-zinc-500 dark:text-zinc-400">
          @
        </span>
        <Input
          value={value}
          onChange={handleInputChange}
          onBlur={onBlur}
          disabled={disabled}
          dir="ltr"
          className={cn(
            "pr-8 pl-12 font-mono text-base",
            available === true && "border-emerald-500 dark:border-emerald-600",
            available === false && "border-red-500 dark:border-red-600"
          )}
          placeholder="barbershop"
          maxLength={USERNAME_MAX}
        />
        <div className="absolute left-3 flex items-center gap-1">
          {checking && <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />}
          {!checking && available === true && (
            <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
          )}
          {!checking && available === false && (
            <X className="h-4 w-4 text-red-600 dark:text-red-400" />
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 text-xs">
          <span
            className={cn(
              "tabular-nums",
              charCountOk ? "text-zinc-500 dark:text-zinc-400" : "text-amber-600 dark:text-amber-400"
            )}
          >
            {charCount}/{USERNAME_MAX}
          </span>
          {available === true && (
            <span className="text-emerald-600 dark:text-emerald-400">✓ در دسترس است</span>
          )}
          {available === false && (
            <span className="text-red-600 dark:text-red-400">این آدرس قبلاً استفاده شده</span>
          )}
        </div>
        {available === true && normalized && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 gap-1 text-xs"
            onClick={handleCopyLink}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" />
                کپی شد
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                کپی لینک
              </>
            )}
          </Button>
        )}
      </div>
      {baseUrl && normalized && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400" dir="ltr">
          {baseUrl}/{normalized}
        </p>
      )}
      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
