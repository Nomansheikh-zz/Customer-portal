<?php

namespace App\Rules;

use App\Helpers\Helper;
use App\Models\PwoSchedule;
use Illuminate\Contracts\Validation\Rule;

class ExistHashedRule implements Rule
{
    protected $table;  // To store the table name
    protected $message; // To store the custom error message
    /**
     * Create a new rule instance.
     *
     * @return void
     */
    public function __construct(string $table, string $message = null)
    {
        $this->table = $table;
        $this->message = $message;
    }
    /**
     * Determine if the validation rule passes.
     *
     * @param  string  $attribute
     * @param  mixed  $value
     * @return bool
     */
    public function passes($attribute, $value)
    {

        $id = Helper::hashid_decode($value);

        return \DB::table($this->table)->where('id', $id)->exists();

    }

    /**
     * Get the validation error message.
     *
     * @return string
     */
    public function message()
    {
        // Return the custom message or a default one if none provided
        return $this->message ?? __('The selected :attribute is invalid.');
    }
}
