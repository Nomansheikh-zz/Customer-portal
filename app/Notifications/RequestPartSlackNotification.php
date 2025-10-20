<?php

namespace App\Notifications;

#use NotificationChannels\Slack\SlackMessage;
use App\Models\Job;
use App\Helpers\Helper;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\SlackMessage;
use NotificationChannels\Slack\SlackWebhookChannel;


class RequestPartSlackNotification extends Notification
{
    public $input;

    // Constructor to pass message to the notification
    public function __construct($input)
    {
//        $this->input = $input['message'];
        $this->input = $input;
    }

    // Determine the channels to send the notification to
    public function via($notifiable)
    {
        return ['slack'];
    }

    // Slack notification content
    public function toSlack($notifiable)
    {
        $input      = $this->input;
        $jobNumber = $input->job_number;
        $file_url = (isset($input->file_path) && !empty($input->file_path)) ? Helper::getCdnUrl($input->file_path) : null;
        $techName = $input->technician_full_name;
        $schdeduleDate = $input->started_at_converted;
        $slackJobData = [
            'Technician Name' => $techName,
            'Schedule Date' => $schdeduleDate,
            'Branch Name' => $input->branch,
            'Region' => $input->region_title,
            'Customer Name' => $input->company_title,
            'Contact Person Email' => $input->user->email,
            'Status' => $input->job_status,
            'Created At' => $input->created_at_converted,
            'Message' => $input->message
        ];


        if (!empty($slackJobData)) {
            return (new SlackMessage)
                ->content('Customer message to operation team related to request part.')
                ->attachment(function ($attachment) use ($slackJobData, $jobNumber, $file_url) {
                    $attachment->title('Job Number : '.$jobNumber)
                        ->fields($slackJobData);
                    if($file_url){
                        $attachment->action('View Attachment', $file_url);
                    }
                    return $attachment;
                });
        }
    }

//    public function toSlack($notifiable)
//    {
//        return (new SlackMessage)
//            ->content('ahah');  // Slack message content
//    }
}
