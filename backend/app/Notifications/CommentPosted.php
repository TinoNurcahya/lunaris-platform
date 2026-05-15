<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class CommentPosted extends Notification
{
    use Queueable;

    public function __construct(public $user, public $quote, public $comment) {}

    public function via($notifiable)
    {
        return ['database'];
    }

    public function toArray($notifiable)
    {
        return [
            'message' => "{$this->user->name} mengomentari quote-mu.",
            'user_id' => $this->user->id,
            'quote_id' => $this->quote->id,
            'comment_id' => $this->comment->id,
        ];
    }
}
