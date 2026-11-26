import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import type { DashboardProps } from '@/lib/types';
import { formatMoney, formatMoneyInteger } from '@/lib/format';
import { useModals } from '@/contexts/ModalContext';
import { AppLayout } from '@/components/AppLayout';
import { IncomeExpenseChart } from '@/components/IncomeExpenseChart';
import { CategoryPieChart } from '@/components/CategoryPieChart';
import { SalaryMonthsTable } from '@/components/SalaryMonthsTable';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

export default function DashboardIndex() {
    const { months, toDateExpected, toDatePaid, toDateRemaining, toDateLabel, pendingMonth, years, currentBalance, monthlyChart, categoryChart } = usePage<DashboardProps>().props;
    const modals = useModals();

    const [status, setStatus] = useState('all-statuses');
    const [year, setYear] = useState('all-years');
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');

    const hasFilters = (status && status !== 'all-statuses') || (year && year !== 'all-years') || from || to;

    function applyFilters() {
        const params: Record<string, string> = {};
        if (status && status !== 'all-statuses') params.status = status;
        if (year && year !== 'all-years') params.year = year;
        if (from) params.from = from;
        if (to) params.to = to;
        router.get('/', params, { preserveState: true });
    }

    function clearFilters() {
        setStatus('all-statuses');
        setYear('all-years');
        setFrom('');
        setTo('');
        router.get('/');
    }

    const collectedPct = toDateExpected > 0 ? Math.round((toDatePaid / toDateExpected) * 100) : 0;
    const balanceHealthy = currentBalance >= 0;
    const owed = toDateRemaining > 0.005;

    return (
        <>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Overview</h1>
                    <p className="text-sm text-muted-foreground mt-0.5">Salary balance and month-by-month progress</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" render={<Link href="/transactions" />}>View Transactions</Button>
                    <Button onClick={() => modals.openTransaction()}>
                        <Plus className="w-4 h-4" />
                        New Transaction
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <Card className="lg:col-span-2">
                    <CardContent>
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">Current Balance</p>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${balanceHealthy ? 'bg-emerald-600/10 text-emerald-600' : 'bg-red-500/10 text-red-600'}`}>
                                {balanceHealthy ? 'Healthy' : 'Negative'}
                            </span>
                        </div>
                        <p className="font-mono text-4xl lg:text-5xl font-light tracking-tight mb-2">
                            {formatMoney(Math.abs(currentBalance))}
                        </p>
                        <p className="text-sm text-muted-foreground">Updated {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="flex flex-col">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-semibold tracking-wider uppercase text-muted-foreground">What the boss owes you</p>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${owed ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400' : 'bg-emerald-600/10 text-emerald-600 dark:text-emerald-400'}`}>
                                {owed ? 'Behind' : 'All caught up'}
                            </span>
                        </div>
                        <p className={`font-mono text-4xl font-light tracking-tight mb-2 ${owed ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                            {formatMoneyInteger(toDateRemaining)}
                        </p>
                        <p className="text-sm text-muted-foreground mb-4">Unpaid salary due through {toDateLabel}</p>
                        <div className="mt-auto">
                            <div className="flex items-center justify-between text-xs font-mono text-muted-foreground dark:text-slate-400 mb-1.5">
                                <span>{collectedPct}% collected</span>
                                <span>{formatMoneyInteger(toDatePaid)} / {formatMoneyInteger(toDateExpected)}</span>
                            </div>
                            <div className="h-2 bg-muted rounded-full overflow-hidden">
                                <div
                                    className="h-full rounded-full bg-primary transition-all duration-700"
                                    style={{ width: `${Math.min(100, collectedPct)}%` }}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {pendingMonth && (
            <Card className="mb-8">
                <CardContent className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary dark:text-primary flex items-center justify-center shrink-0">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                        </div>
                        <div>
                            <p className="text-xs font-semibold tracking-wider uppercase text-muted-foreground dark:text-slate-400">Next salary</p>
                            <p className="text-sm text-muted-foreground dark:text-slate-400">For {pendingMonth.label} — your boss pays each month in the following month</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-6 font-mono text-sm">
                        <div className="text-right">
                            <p className="text-xs uppercase tracking-wider text-muted-foreground dark:text-slate-400">Amount</p>
                            <p className="text-foreground dark:text-white font-semibold">{formatMoneyInteger(pendingMonth.expected)}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs uppercase tracking-wider text-muted-foreground dark:text-slate-400">Expected by</p>
                            <p className="text-foreground dark:text-white font-semibold">{pendingMonth.due_label}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <IncomeExpenseChart data={monthlyChart} />
                <CategoryPieChart data={categoryChart} />
            </div>

            <div className="bg-card dark:bg-card rounded-xl border border-border dark:border-border shadow-sm overflow-hidden">
                <div className="px-6 py-5 border-b border-border dark:border-border bg-muted/50">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <h2 className="text-lg font-semibold text-foreground">Salary Months</h2>
                            <p className="text-sm text-muted-foreground mt-0.5">Each month has a total to be paid — salary payments fill the oldest month first, fully or partially</p>
                        </div>
                        <div className="flex flex-wrap items-end gap-3">
                            <Select
                                value={status}
                                onValueChange={setStatus}
                                items={{
                                    'all-statuses': 'All statuses',
                                    'paid': 'Paid',
                                    'partial': 'Partial',
                                    'unpaid': 'Unpaid',
                                    'awaiting': 'Awaiting payment',
                                    'upcoming': 'Upcoming',
                                    'overpaid': 'Overpaid',
                                }}
                            >
                                <SelectTrigger className="h-9 text-xs w-[130px]">
                                    <SelectValue placeholder="All statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all-statuses">All statuses</SelectItem>
                                    <SelectItem value="paid">Paid</SelectItem>
                                    <SelectItem value="partial">Partial</SelectItem>
                                    <SelectItem value="unpaid">Unpaid</SelectItem>
                                    <SelectItem value="awaiting">Awaiting payment</SelectItem>
                                    <SelectItem value="upcoming">Upcoming</SelectItem>
                                    <SelectItem value="overpaid">Overpaid</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select
                                value={year}
                                onValueChange={setYear}
                                items={{
                                    'all-years': 'All years',
                                    ...Object.fromEntries((years ?? []).map((y) => [y, y])),
                                }}
                            >
                                <SelectTrigger className="h-9 text-xs w-[120px]">
                                    <SelectValue placeholder="All years" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all-years">All years</SelectItem>
                                    {(years ?? []).map((y) => (
                                        <SelectItem key={y} value={y}>{y}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Input
                                type="month"
                                value={from}
                                onChange={(e) => setFrom(e.target.value)}
                                title="From month"
                                className="h-9 text-xs font-mono w-[150px]"
                            />
                            <span className="text-muted-foreground text-xs pb-2">–</span>
                            <Input
                                type="month"
                                value={to}
                                onChange={(e) => setTo(e.target.value)}
                                title="To month"
                                className="h-9 text-xs font-mono w-[150px]"
                            />
                            <Button size="sm" onClick={applyFilters} className="h-9 text-xs px-4">
                                Apply
                            </Button>
                            {hasFilters && (
                                <Button variant="ghost" size="sm" onClick={clearFilters} className="h-9 text-xs">
                                    Clear
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                <SalaryMonthsTable months={months} />
            </div>
        </>
    );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
(DashboardIndex as any).layout = (page: React.ReactNode) => <AppLayout>{page}</AppLayout>;
