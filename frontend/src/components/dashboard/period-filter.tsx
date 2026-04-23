"use client";

interface PeriodOption {
    label: string;
    days: number;
}

const PERIODS: PeriodOption[] = [
    { label: "Hoje", days: 1 },
    { label: "7 dias", days: 7 },
    { label: "30 dias", days: 30 },
];

interface PeriodFilterProps {
    value: number;
    onChange: (days: number) => void;
}

export function PeriodFilter({ value, onChange }: PeriodFilterProps) {
    return (
        <div className="flex items-center gap-1 bg-slate-800 rounded-lg p-1">
            {PERIODS.map((opt) => (
                <button
                    key={opt.days}
                    onClick={() => onChange(opt.days)}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-all duration-150 ${
                        value === opt.days
                            ? "bg-blue-600 text-white shadow-sm"
                            : "text-slate-400 hover:text-slate-200 hover:bg-slate-700"
                    }`}
                >
                    {opt.label}
                </button>
            ))}
        </div>
    );
}
