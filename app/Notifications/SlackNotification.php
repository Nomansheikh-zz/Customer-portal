<?php
namespace App\Notifications;
use Illuminate\Support\Facades\Http;
use Illuminate\Notifications\Notification;

class SlackNotification extends Notification
{
    protected $message;

    public function __construct($message)
    {
        $this->message = $message;
    }

    public function via($notifiable)
    {
        return ['slack'];
    }

    public function toSlack($notifiable)
    {
        $webhookUrl = env('SLACK_WEBHOOK_URL');

        // Send POST request to Slack Webhook URL
        Http::post($webhookUrl, [
            'text' => $this->message,
        ]);
    }
}
