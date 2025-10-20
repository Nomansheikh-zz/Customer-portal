<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Helpers\Helper;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Notification;
use App\Notifications\RequestPartSlackNotification;
use App\Notifications\SlackChannelSphereyProFeedback;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;
    protected $slackChannels= [];
    protected $slack_url = null;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
    ];

    protected $appends = ['encoded_id'];

    public function __construct()
    {
        $this->slackChannels['model_request_part_slack'] = config('services.slack.model_request_part_slack');
        $this->slackChannels['spherey_job_feed_back'] = config('services.slack.spherey_job_feed_back');
    }

    public function technician()
    {
        return $this->hasOne(Technician::class);
    }

    public function role()
    {
        return $this->hasOneThrough(
            Role::class,
            UserRole::class,
            'user_id', // Foreign key on user_roles table
            'id',      // Foreign key on roles table
            'id',      // Local key on users table
            'role_id'  // Local key on user_roles table
        );
    }

    public function roles()
    {
        return $this->belongsToMany(Role::class, 'user_roles');
    }

    public function user_permissions()
    {
        return $this->hasMany(UserPermission::class, 'user_id', 'id');
    }

    public function userRole()
    {
        return $this->hasOne(UserRole::class);

    }
    public function isAdmin(){
        return Role::Customer;
    }

    public function authorizeRoles($roles)

    {
        if ($this->hasAnyRole($roles)) {
            return true;
        }
        abort(401, 'This action is unauthorized.');
    }
    public function hasAnyRole($roles)
    {
        if (is_array($roles)) {
            foreach ($roles as $role) {
                if ($this->hasRole($role)) {
                    return true;
                }
            }
        } else {
            if ($this->hasRole($roles)) {
                return true;
            }
        }
        return false;
    }
    public function hasRole($role)
    {
        if ($this->roles()->where('title', $role)->first()) {
            return true;
        }
        return false;
    }

    public function setSlackChannel($name){
        if(isset($this->slackChannels[$name])){
            $this->setSlackUrl($this->slackChannels[$name]);
        }
        return $this;
    }

    public function setSlackUrl($url){
        $this->slack_url = $url;

        return $this;
    }

    public function SendRequestPartSlackNotification($data)
    {
        $message = 'Hello, this is a test Slack notification from Laravel!';

        // Send the notification to Slack
        /*Notification::route('slack', env('SLACK_WEBHOOK_URL'))
            ->notify(new RequestPartSlackNotification($message));*/
        try {
            Notification::route('slack', env('REQUEST_PART_SLACK_WEBHOOK_URL'))
                ->notify(new RequestPartSlackNotification($message));
        } catch (\Exception $e) {
            dd($e->getMessage());

        }
    }
    public function sphereyJobFeedbackNotification($data)
    {
        try {
            if(!empty($data)){
                Notification::route('slack', $this->slackChannels['spherey_job_feed_back'])
                    ->notify(new SlackChannelSphereyProFeedback ($data));
            }
        } catch (\Exception $e) {

        }
    }

    public function getFullNameAttribute()
    {
        return $this->first_name.' '.$this->last_name;
    }

    public function getEncodedIdAttribute()
    {
        return Helper::hashid_encode($this->id);
    }
}
