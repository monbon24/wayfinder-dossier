"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { formatUsd } from "@/lib/telemetry";
import { useAtlasStore } from "@/store/use-atlas-store";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export function FinancialSettingsModal() {
  const { financialSettings, updateFinancialSettings } = useAtlasStore();
  const [income, setIncome] = useState(
    String(financialSettings.monthlyIncomeCeilingUsd)
  );
  const [target, setTarget] = useState(
    String(financialSettings.targetMonthlySpendUsd)
  );

  const handleOpenChange = (open: boolean) => {
    if (open) {
      setIncome(String(financialSettings.monthlyIncomeCeilingUsd));
      setTarget(String(financialSettings.targetMonthlySpendUsd));
    }
  };

  return (
    <Dialog onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline">
          <SlidersHorizontal className="h-4 w-4 text-[#C9A96E]" />
          Parameters
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Financial Telemetry Parameters</DialogTitle>
          <p className="text-sm text-slate-400">
            Adjust your monthly pension ceiling and target average spend. All
            scenario math updates automatically without locking any destination.
          </p>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <label className="block space-y-1.5 text-sm">
            <span className="font-mono text-xs uppercase text-slate-300">
              Monthly Income Ceiling (USD)
            </span>
            <Input
              type="number"
              min={1000}
              step={100}
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              className="font-mono"
            />
          </label>

          <label className="block space-y-1.5 text-sm">
            <span className="font-mono text-xs uppercase text-slate-300">
              Target Monthly Spend Zone (USD)
            </span>
            <Input
              type="number"
              min={1000}
              step={100}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="font-mono"
            />
          </label>

          <div className="rounded-lg border border-white/10 bg-[#0A0E14] p-3 font-mono text-xs text-slate-300">
            Target Monthly Surplus:{" "}
            <strong className="text-[#34D399]">
              {formatUsd((Number(income) || 0) - (Number(target) || 0))}/mo
            </strong>
          </div>

          <div className="flex justify-end gap-2">
            <DialogClose asChild>
              <Button
                type="button"
                onClick={() =>
                  updateFinancialSettings({
                    monthlyIncomeCeilingUsd: Number(income) || 11500,
                    targetMonthlySpendUsd: Number(target) || 8000,
                  })
                }
              >
                Apply Parameters
              </Button>
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
