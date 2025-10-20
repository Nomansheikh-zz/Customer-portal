<?php

namespace App\Http\Requests;

use App\Models\TechnicianPwoOperation;

class RefreshTokenRequest extends BaseAPIRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\Rule|array|string>
     */
    public function rules(): array
    {
        return [
            'refresh_token' => 'required'
        ];
    }
}
