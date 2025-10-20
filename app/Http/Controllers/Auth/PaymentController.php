<?php
namespace App\Http\Controllers\Auth;

use Exception;
use App\Models\Job;
use App\Helpers\Helper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Auth;
use App\PaymentMethods\PaymentMethodFactory;
use App\Repositories\JobRepository;

class PaymentController extends Controller
{
    public function paymentProcess(Request $request) 
    {
        $_return = $this->prepareErrorData();
        // Validate incoming request
        $request->validate([
            'job_id' => 'required|string',
            'token' => 'required|string',
            'amount' => 'required|numeric',
        ]);

        // Job exist check
        $job_id = Helper::hashid_decode($request->job_id);
        try {
            $job = Job::where('id', $job_id)->FilterByCustomer(Auth::user()->customer_id)->firstOrFail();
        } catch (Exception $ex) {
            return response()->json($this->prepareErrorData(false, 'Invalid data passed!'), 404);
        }

        $payment = new PaymentMethodFactory();
        $payment_module = 'checkoutcom';
        $payment_details = [
            'job' => $job,
            'token' => $request->token,
            'amount' => $request->amount,
        ];
        $response = $payment->initializePayment($payment_module)->pay($payment_details);

        $response = [
            'success' => $response->onSuccess(),
            'error' => $response->onError()
        ];
        Log::info($response);

        if (isset($response['success']['_links']->redirect->href)) {
            $url = $response['success']['_links']->redirect->href;
            $_return['redirect'] = $url;
        }elseif (isset($response['success']['_links']['redirect']['href'])) {
            $url = $response['success']['_links']['redirect']['href'];
            $_return['redirect'] = $url;
        }elseif (!empty($response['error'])) {
            return response()->json($this->prepareErrorData(false, $response['error']['message']), 403);
        }
        
        return response()->json(array_merge($_return, $response['success']));
    }

    public function prepareErrorData($success = true, $message = '')
    {
        return [
            'success' => $success,
            'message' => $message,
        ];
    }

    public function paymentSuccess(Request $request)
    {
        Log::debug('PaymentController@paymentSuccess');
        $data = $this->extractCreditCardPaymentDetails(request: $request);
        if ($request->paymentType == 'job-payment') {
            if(isset($data['params']['job_id'])){
                $job_id = Helper::hashid_decode($data['params']['job_id']);
                try {
                    $job = Job::with('jobType')->where('id', $job_id)->FilterByCustomer(Auth::user()->customer_id)->firstOrFail();
                } catch (Exception $ex) {
                    abort(404);
                }

                $apiData = [
                    'cko-session-id' => $request->input('cko-session-id'),
                    'userid' => Auth::user()->encoded_id,
                    'is_predefined' => 0,
                    'type' => 'verifyjob',
                    'job_id' => $job->encoded_id,
                ];

                $resp = app(JobRepository::class)->updateJobAfterPaymentSuccess($apiData, $job->jobType->is_predefined);
                if(
                    isset($resp['response']['code']) 
                    && $resp['response']['code'] == '200' 
                    && isset($resp['response']['data']['is_paid']) 
                    && $resp['response']['data']['is_paid']
                ){
                    return redirect()->route('jobs.details', $job->encoded_id)->with('success_message', $resp['response']['messages'][0]??'Thank you for payment');
                }else {
                    return redirect()->route('jobs.details', $job->encoded_id)->with('error_message', 'Payment Failed!');
                }
                return redirect()->route('jobs.details', $job->encoded_id);
            }
        }
        abort(404);
    }

    public function paymentFailed(Request $request)
    {
        Log::debug('PaymentController@paymentFailed');
        $data = $this->extractCreditCardPaymentDetails($request);
        if ($request->paymentType == 'job-payment') {
            if(isset($data['params']['job_id'])){
                $job_id = Helper::hashid_decode($data['params']['job_id']);
                try {
                    $job = Job::with('jobType')->where('id', $job_id)->FilterByCustomer(Auth::user()->customer_id)->firstOrFail();
                } catch (Exception $ex) {
                    abort(404);
                }

                $apiData = [
                    'cko-session-id' => $request->input('cko-session-id'),
                    'type' => 'verifyjob',
                    'userid' => Auth::user()->encoded_id,
                    'job_id' => $job->encoded_id,
                ];

                $resp = app(JobRepository::class)->updateJobAfterPaymentFailed($apiData, $job->jobType->is_predefined);
                
                if (!empty($data['payment_details']) && isset($data['payment_details']['status']) && $data['payment_details']['status']  === 'Declined') {
                    $message = __('payment_errors.'.$data['payment_details']['actions'][0]['response_code']??'default');
                }

                return redirect()->route('jobs.details', $job->encoded_id)->with('error_message', $message??'Payment Failed!');
            }
        }
        abort(404);
    }

    public function extractCreditCardPaymentDetails($request)
    {
        $payment = new PaymentMethodFactory();
        $payment = $payment->initializePayment($request);
        $params = $payment->parseEncryptedData($request);
        $payment_details = $payment->getPaymentDetails($request);

        return [
            'params' => $params,
            'payment_details' => $payment_details,
        ];
    }
}
