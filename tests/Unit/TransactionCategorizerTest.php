<?php

namespace Tests\Unit;

use App\Services\TransactionCategorizer;
use PHPUnit\Framework\TestCase;

class TransactionCategorizerTest extends TestCase
{
    private TransactionCategorizer $categorizer;

    protected function setUp(): void
    {
        parent::setUp();
        $this->categorizer = new TransactionCategorizer;
    }

    /**
     * @dataProvider labels
     */
    public function test_it_maps_labels_to_categories(string $label, ?string $expected): void
    {
        $this->assertSame($expected, $this->categorizer->match($label));
    }

    public static function labels(): array
    {
        return [
            // Twitch subscriptions vs donations.
            ['Twitch - ohSuperr (Sub)', 'Subscriptions'],
            ['Twitch - bowshotted (Sub)', 'Subscriptions'],
            ['Twitch - Sub', 'Subscriptions'],
            ['TWITCH SUB - xtinnnnn', 'Subscriptions'],
            ['Twitch - Bits/Gifts', 'Donations'],

            // Social apps.
            ['TIKTOK LIVE QXSAKY VIA GOOGLE PAY', 'Social & Apps'],
            ['SNAPCHAT STREAK RESTORE', 'Social & Apps'],
            ['GOOGLE SNAPCHAT', 'Subscriptions'],

            // Gaming.
            ['Hypixel Gold', 'Gaming'],
            ['LUNAR CLIENT', 'Gaming'],
            ['LUNAR BLOW KISS EMOTE', 'Gaming'],
            ['Minecraft Dungeons II', 'Gaming'],
            ['MINEMEN PRO RANK', 'Gaming'],
            ['PAYPAL ENEBA', 'Gaming'],
            ['PAIEMENT INTERNET INTERNATIONAL CARTE3929 TEBEX.ORG', 'Gaming'],
            ['STEAM | LOSSLESS SCALING', 'Gaming'],

            // Subscriptions.
            ['GOOGLE SPOTIFY', 'Subscriptions'],
            ['STRIPE Z.AI', 'Subscriptions'],
            ['PAYPAL PATREON', 'Subscriptions'],
            ['Discord', 'Subscriptions'],
            ['DISCORD GIFTS', 'Shopping'],

            // Cloud & dev.
            ['CURSOR AI', 'Cloud & Dev'],
            ['GPAY Deepseek API', 'Cloud & Dev'],

            // Banking.
            ['FRAIS ANNUELS DOTATION E COM 73623929', 'Bank Fees'],
            ['VIREMENT EMIS EN FAVEUR DE ISCAE', 'Transfers'],
            ['RECHARGE INWI CIHMOBILEBILLING PAY', 'Phone'],

            // Unmatched labels stay null (salaries handled elsewhere).
            ['VIREMENT RECU DE MUSTAPHA JAAFARY', null],
            ['E-COM A L ETRANGER (*)', null],
        ];
    }
}
