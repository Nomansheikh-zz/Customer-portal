<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\SlackMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;

class SlackChannelSphereyProFeedback extends Notification
{
    use Queueable;
    public $data;
    /**
     * Create a new notification instance.
     *
     * @return void
     */
    public function __construct($data)
    {
        //
        $this->data = $data;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @param  mixed  $notifiable
     * @return array
     */
    public function via($notifiable)
    {
        return ['slack'];
    }

    public function toSlack($notifiable)
    {

        $job_number = $this->data[0]['job_number'];
        $jobId = $this->data[0]['job_id'];
        $url = config('app.spherey_sp_web_url').'job-view/'.$jobId;
        $feedback = $this->data[0]['customer_name']." gave ".$this->data[0]['rating']." star rating to the technician ".$this->data[0]['tech_first_name'].$this->data[0]['tech_last_name'];
        $comment=$this->data[0]['review'];
        $feedbackReasons = $this->data[0]['feedback_reasons'];
        $appearenceRating = isset($this->data[0]['appearence_rating']) ? $this->data[0]['appearence_rating']: 0.0;
        $serviceRating = isset($this->data[0]['service_rating']) ? $this->data[0]['service_rating']: 0.0;

        $slackData = [
            "Feedback"=> $feedback,
            ""=>"",
            "Reason" => $feedbackReasons,
            "Review"=>$comment,
            "Review has been submitted via App/Web platform"=>'🌐 Web',
        ];

        if (empty($appearenceRating) || $appearenceRating == "0.0") {
            $slackData['Service Rating'] = $serviceRating;
        }

        return (new SlackMessage)
            ->content('A new job feedback has been received')
            ->attachment(function ($attachment) use ($job_number,$url,$feedback,$comment, $feedbackReasons, $slackData) {
                $attachment->title(' Job #'.$job_number, $url)
                    ->fields($slackData);

            });
    }

}
