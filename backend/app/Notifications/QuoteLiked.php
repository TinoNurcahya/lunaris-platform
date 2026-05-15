<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class QuoteLiked extends Notification
{
    use Queueable;

    public function __construct(public $user, public $quote) {}

    public function via($notifiable)
    {
        return ['database'];
    }

    public function toArray($notifiable)
    {
        return [
            'message' => "{$this->user->name} menyukai quote-mu.",
            'user_id' => $this->user->id,
            'quote_id' => $this->quote->id,
        ];
    }
}
