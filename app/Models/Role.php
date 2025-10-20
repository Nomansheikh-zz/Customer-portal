<?php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Role extends Model
{
    const Administrator = 1;
    const Technician = 3;
    const Customer = 4;
    const CUSTOMER_MEMBER = 12;
    const CUSTOMER_MEMBER_SLUG = 'customer_member';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'description',
    ];

    public function users()

    {
        return $this->belongsToMany(User::class)->withTimestamps();
    }
}
