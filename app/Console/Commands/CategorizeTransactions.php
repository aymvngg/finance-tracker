<?php

namespace App\Console\Commands;

use App\Models\Transaction;
use App\Services\TransactionCategorizer;
use Illuminate\Console\Command;

class CategorizeTransactions extends Command
{
    protected $signature = 'transactions:categorize {--dry-run : Show what would change without saving}';

    protected $description = 'Re-evaluate every transaction label against the categorizer rules and assign the matching category. Creates any missing categories. Leaves transactions whose label matches no rule untouched.';

    public function __construct(private readonly TransactionCategorizer $categorizer)
    {
        parent::__construct();
    }

    public function handle(): int
    {
        $dryRun = (bool) $this->option('dry-run');

        $map = $this->categorizer->ensureCategories();
        $this->info('Categories: '.implode(', ', array_keys($map)));

        $changed = 0;
        $unchanged = 0;
        $unmatched = 0;

        Transaction::orderBy('paid_at')->chunkById(200, function ($transactions) use ($map, $dryRun, &$changed, &$unchanged, &$unmatched) {
            foreach ($transactions as $tx) {
                $categoryName = $this->categorizer->match($tx->label);

                if ($categoryName === null) {
                    $unmatched++;
                    continue;
                }

                $targetId = $map[$categoryName];
                if ($tx->category_id === $targetId) {
                    $unchanged++;
                    continue;
                }

                $from = $tx->category?->name ?? 'none';
                if (! $dryRun) {
                    $tx->category_id = $targetId;
                    $tx->save();
                }

                $changed++;
                $this->line(sprintf(
                    '  %s %s  %-12s  %s',
                    $dryRun ? '[dry]' : '  ->',
                    $tx->paid_at->format('Y-m-d'),
                    $from.' -> '.$categoryName,
                    $tx->label
                ));
            }
        });

        $this->info("Changed:   {$changed}");
        $this->info("Unchanged: {$unchanged}");
        $this->info("Unmatched: {$unmatched}");

        if ($dryRun) {
            $this->warn('Dry run: no changes were saved.');
        }

        return self::SUCCESS;
    }
}
