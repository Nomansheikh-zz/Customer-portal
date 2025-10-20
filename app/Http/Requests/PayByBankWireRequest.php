<?php

namespace App\Http\Requests;

use App\Models\User;
use App\Rules\ExistHashedRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PayByBankWireRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\Rule|array|string>
     */
    public function rules(): array
    {
        return [
            'job_id' => ['required',new ExistHashedRule('jobs', 'The job does not exist.')],
            'file' => 'required|mimes:jpeg,jpeg,png,pdf,PDF,doc|max:5120',
        /*    'bank_transfer_reference' => 'nullable',*/
            'user_id' => ['required',new ExistHashedRule('users', 'The user does not exist.')],
            'access_token' => ['required'],
        ];
    }


    public function messages(): array
    {
        return [
            'job_id.required'       => 'Please enter valid job id',
            'file.mimes'       => 'File must be an image or pdf format',
            // Add more messages if needed
        ];
    }
}
