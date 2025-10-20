<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class FeedbackRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\Rule|array|string>
     */
    public function rules(): array
    {
        return [
            'id' => 'required|exists:spherey_pro_job_feedbacks,id',
            'service_rating' => 'required|integer|min:1|between: 1,5',
            'behaviour_rating' => 'required|integer|min:1|between: 1,5',
            'feedback' => 'sometimes|array',
            'feedback.*' => 'sometimes|exists:feedback_options,id',
            'review' => 'nullable|string',
        ];
    }

    protected function withValidator($validator)
    {
        $validator->sometimes('feedback', 'required', function ($input) {
            return $input->service_rating <= 3; // Make feedback required when service_rating <= 3
        });

        $validator->sometimes('review', 'required', function ($input) {
            // Make review required when service_rating > 3 or feedback contains 1
            return $input->service_rating > 3 || $input->service_rating < 1 || (is_array($input->feedback) && in_array(1, $input->feedback));
        });
    }

    public function messages(): array
    {
        return [
            'service_rating.required' => 'The service rating is required.',
            'behaviour_rating.required' => 'The behaviour rating is required.',
            'feedback.required' => 'The Feedback Options is required.',
            'feedback.*.exists' => 'One or more selected feedback options are invalid.',
            'review.required' => 'The Feedback is required.',
            // Add more messages if needed
        ];
    }
}
