"use client";

import * as React from "react";
import { Calendar } from "lucide-react";
import { cn } from "@/renderer/lib/utils";
import { Button } from "@/renderer/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/renderer/components/ui/popover";
import { DayPicker } from "react-day-picker";
import { format } from "date-fns";

interface DatePickerProps {
  value?: Date | string;
  onChange?: (date: Date | undefined) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

export function DatePicker({
  value,
  onChange,
  disabled,
  placeholder = "Select date",
  className,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  const handleChange = (date: Date | undefined) => {
    onChange?.(date);
    setOpen(false);
  };

  const formattedValue = React.useMemo(() => {
    if (!value) return "";
    if (typeof value === "string") return value;
    return format(value, "PPP");
  }, [value]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          type="button"
          className={cn(
            "w-[280px] justify-start text-left font-normal",
            !value && "text-zinc-500",
            className
          )}
          disabled={disabled}
        >
          <Calendar className="mr-2 h-4 w-4" />
          {formattedValue || placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <DayPicker
          mode="single"
          selected={typeof value === "string" ? new Date(value) : value}
          onSelect={handleChange}
          numberOfMonths={1}
          className="p-3"
        />
      </PopoverContent>
    </Popover>
  );
}
