<?php

namespace App\Services;

use App\Models\Category;

/**
 * Central place that maps a transaction label to a spending category.
 *
 * Rules are matched in order against the uppercased label, and the first
 * substring hit wins. Ordering therefore matters: more specific patterns
 * must be listed before broader ones (e.g. "SNAPCHAT STREAK" before
 * "SNAPCHAT", "DISCORD GIFTS" before "DISCORD").
 *
 * The salary sender patterns are intentionally NOT handled here; they live
 * in ImportTransactions::SALARY_PATTERNS because they also drive FIFO
 * allocation across salary months.
 */
class TransactionCategorizer
{
    /**
     * Categories the app expects to exist, created on demand with a default
     * icon (the icon name must exist in resources/js/lib/icons.ts).
     */
    public const CATEGORY_DEFINITIONS = [
        'Subscriptions' => 'CreditCard',
        'Donations' => 'Gift',
        'Gaming' => 'Gamepad2',
        'Social & Apps' => 'Smartphone',
        'Shopping' => 'ShoppingCart',
        'Streaming' => 'Music',
        'Cloud & Dev' => 'Server',
        'Phone' => 'Smartphone',
        'Bank Fees' => 'Building2',
        'Transfers' => 'Banknote',
    ];

    /**
     * Ordered "label substring (uppercase)" => "category name" rules.
     * First match wins, so keep the list ordered from most to least specific.
     */
    public const RULES = [
        // Streaming-platform spend: gifts/bits are donations, everything
        // else that says Twitch is a channel subscription.
        'BITS/GIFTS' => 'Donations',
        'TWITCH GIFTS' => 'Donations',
        'TWITCH' => 'Subscriptions',

        // Recurring digital subscriptions.
        'SPOTIFY' => 'Subscriptions',
        'SNAPCHAT STREAK' => 'Social & Apps',
        'SNAPCHAT' => 'Subscriptions',
        'PATREON' => 'Subscriptions',
        'NAMECHEAP' => 'Subscriptions',
        'SD MAID' => 'Subscriptions',
        'T3 CHAT' => 'Subscriptions',
        'Z.AI' => 'Subscriptions',
        'BPAY GLOBAL' => 'Subscriptions',

        // Social apps / in-app purchases.
        'TIKTOK' => 'Social & Apps',

        // Games, in-game currency, cosmetics and game marketplaces.
        'HYPIXEL' => 'Gaming',
        'LUNAR' => 'Gaming',
        'HYTALE' => 'Gaming',
        'MINECRAFT' => 'Gaming',
        'MINEPLEX' => 'Gaming',
        'MINEMEN' => 'Gaming',
        'ENEBA' => 'Gaming',
        'TEBEX' => 'Gaming',
        'STEAM' => 'Gaming',
        'LILITH' => 'Gaming',
        'G2G' => 'Gaming',

        // Shopping / marketplaces.
        'DISCORD GIFTS' => 'Shopping',
        'DISCORD' => 'Subscriptions',
        'VINTED' => 'Shopping',
        'AMAZON' => 'Shopping',
        'MACONFIG' => 'Shopping',

        // Cloud, AI and developer tooling.
        'CURSOR' => 'Cloud & Dev',
        'CHATGPT' => 'Cloud & Dev',
        'OPENCODE' => 'Cloud & Dev',
        'OPENROUTER' => 'Cloud & Dev',
        'COMMANDCODE' => 'Cloud & Dev',
        'ALIBABA CLOUD' => 'Cloud & Dev',
        'DEEPSEEK' => 'Cloud & Dev',
        'XIAOMI' => 'Cloud & Dev',
        'NANONOBLE' => 'Cloud & Dev',
        'ANOMALY' => 'Cloud & Dev',
        'REFACTORIZING' => 'Cloud & Dev',
        'GOOGLE PROTOCOL' => 'Cloud & Dev',

        // Mobile / telecom top-ups.
        'CIHMOBILEBILLING' => 'Phone',
        'RECHARGE' => 'Phone',

        // Bank charges.
        'FRAIS' => 'Bank Fees',
        'COMMISSION' => 'Bank Fees',

        // Outgoing bank transfers.
        'VIREMENT EMIS' => 'Transfers',
        'VIREMENT INSTANTANE EMIS' => 'Transfers',
        'PAYPAL K.DOE' => 'Transfers',
    ];

    /**
     * Create every expected category if missing.
     *
     * @return array<string,int> category name => id
     */
    public function ensureCategories(): array
    {
        $map = [];
        foreach (self::CATEGORY_DEFINITIONS as $name => $icon) {
            $map[$name] = Category::firstOrCreate(
                ['name' => $name],
                ['icon' => $icon]
            )->id;
        }

        return $map;
    }

    /**
     * Resolve a label to a category name, or null when nothing matches.
     */
    public function match(string $label): ?string
    {
        $upper = mb_strtoupper($label);
        foreach (self::RULES as $needle => $category) {
            if (str_contains($upper, mb_strtoupper($needle))) {
                return $category;
            }
        }

        return null;
    }
}
