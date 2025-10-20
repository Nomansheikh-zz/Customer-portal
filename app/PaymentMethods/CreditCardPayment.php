<?php

namespace App\PaymentMethods;

use Exception;

use App\Helpers\Helper;
use Checkout\CheckoutSdk;
use Checkout\Environment;
use Checkout\Common\Phone;
use Checkout\Common\Address;
use Checkout\Common\Currency;
use Checkout\CheckoutApiException;
use Checkout\Payments\RiskRequest;
use Illuminate\Support\Facades\Log;
use Checkout\Common\CustomerRequest;
use Illuminate\Support\Facades\Auth;
use Checkout\Payments\ThreeDsRequest;
use Illuminate\Support\Facades\Crypt;
use App\Contracts\PaymentMethodsContract;
use Checkout\CheckoutAuthorizationException;
use Checkout\Payments\Request\PaymentRequest;
use Checkout\Payments\Request\Source\RequestTokenSource;

class CreditCardPayment implements PaymentMethodsContract
{
    protected $public_key;
    protected $secret_key;
    protected $sandbox;
    protected $currency;
    protected $success_url;
    protected $fail_url;
    protected $success_response;
    protected $error_response;
    protected $checkoutSdk;

    public function __construct()
    {
        $this->secret_key = config('services.checkout.secret_key');
        $this->public_key = config('services.checkout.public_key');
        $this->sandbox = config('services.checkout.is_sandbox');
        $this->currency = config('services.checkout.currency');
        $this->checkoutSdk = CheckoutSdk::builder()->staticKeys()
            ->publicKey($this->public_key)
            ->secretKey($this->secret_key)
            ->environment($this->sandbox ? Environment::sandbox() : Environment::production()) // Change to production for live
            ->build();
    }
    public function pay($data) 
    {
        $auth_user = Auth::user();

        // $auth_user_phone_number = $auth_user->phone_number ? Helper::extractFromPhoneNumber($auth_user->phone_number) : null;
        // $phone = new Phone();
        // $phone->country_code = $auth_user_phone_number['country_code']??null;
        // $phone->number = $auth_user_phone_number['number']??null;

        // $address = new Address();
        // $address->address_line1 = $auth_user->customer->address??null;
        // $address->city = $auth_user->customer->city??null;
        // $address->state = null;
        // $address->zip = $auth_user->customer->zip_code??null;
        // $address->country = null;

        $customerRequest = new CustomerRequest();
        $customerRequest->email = $auth_user->email;
        $customerRequest->name = $auth_user->full_name;
        
        $requestCardSource = new RequestTokenSource();
        $requestCardSource->type = 'token';
        $requestCardSource->token = $data['token'];
        
        // Create payment request
        $paymentRequest = new PaymentRequest();
        $paymentRequest->source = $requestCardSource;
        // $paymentRequest->payment_type = 'Regular';
        $paymentRequest->description = "Payment for job #".$data['job']->job_number; 
        $paymentRequest->reference = 'Job #'.$data['job']->job_number;
        $paymentRequest->amount = (float) ($data['amount'] * 100);
        $paymentRequest->currency = Currency::$SAR;
        // $paymentRequest->capture = true;
        $paymentRequest->customer = $customerRequest;
        $paymentRequest->processing_channel_id = config('services.checkout.processing_channel_id');

        // Get IP Address
        if(!empty(request()->header('X-Forwarded-For')) && request()->header('X-Forwarded-For'))
        {
            $pip = request()->header('X-Forwarded-For');
            $pip = explode(',', $pip);
            $pip = $pip[0]??null;
            $pip = $pip ? trim($pip) : $pip;
        }elseif(!empty(request()->ip()) && request()->ip()){
            $pip = request()->ip();
        }
        $paymentRequest->payment_ip = $pip??null;

        if(isset($data['dsid']) && !empty($data['dsid'])){
            $riskRequest = new RiskRequest();
            $riskRequest->enabled = true;
            $riskRequest->device_session_id = $card_data['dsid']??null;
            $paymentRequest->risk = $riskRequest;
        }

        $paymentRequest->three_ds = new ThreeDsRequest();
        $paymentRequest->three_ds->enabled = true;

        $url_suffix = self::getUrlSuffix(['data' => ['job_id' => $data['job']->encoded_id]]);
        $paymentRequest->success_url = route('payment.success', [
            'paymentMethod' => 'checkoutcom',
            'paymentType' => 'job-payment',
            'encryptedData' => $url_suffix,
        ]);
        $paymentRequest->failure_url = route('payment.failed', [
            'paymentMethod' => 'checkoutcom',
            'paymentType' => 'job-payment',
            'encryptedData' => $url_suffix,
        ]);
        
        try {
            $response = $this->checkoutSdk->getPaymentsClient()->requestPayment($paymentRequest);
            $this->paymentResponse($response);
        } catch (CheckoutApiException $e) {
            // API error
            $this->onException($e);
        } catch (CheckoutAuthorizationException $e) {
            // Bad Invalid authorization
            $this->onException($e);
        }
        return $this;
    }

    public function onSuccess()
    {
        // return (array) $this->success_response;
        return Helper::objectToArray($this->success_response);
    }

    public function onError()
    {
        return Helper::objectToArray($this->error_response);
    }

    public function getUrlSuffix($data = [])
    {
        $user = Auth::user();
        $user_id = $user->customer_id??NULL;
        $email = $user->email;
        $suffix = '?user_id='.$user_id.'&email='.$email;

        if(isset($data['data'])){
            foreach($data['data'] as $key => $value){
                $suffix .= '&'.$key.'='.$value;
            }
        }

        $encrypted = Crypt::encryptString($suffix);
        return $encrypted;
    }

    protected function onException($e, $customMsg = false) {
        Log::error('onException', [
            'onException' => $e,
        ]);
        if($customMsg) {
            $this->error_response = $e;
        }elseif (isset($e->http_metadata)) {
            if( $e->http_metadata->getStatusCode() == 404 ) {
                $this->error_response = [
                    'status_code' => $e->http_metadata->getStatusCode(),
                    'status_message' => $e->http_metadata->getReasonPhrase(),
                    'code' => $e->getCode(),
                    'message' => $e->getMessage(),
                    'error_details' => $e->error_details,
                ];
            }else {
                $this->error_response = [
                    'status_code' => $e->http_metadata->getStatusCode(),
                    'status_message' => $e->http_metadata->getReasonPhrase(),
                    'code' => $e->getCode(),
                    'message' => $e->getMessage(),
                    'error_details' => $e->error_details,
                ];
            }
        }else {
            $this->error_response = [
                'status_code' => $e->getCode(),
                'status_message' => $e->getMessage(),
                'code' => $e->getCode(),
                'message' => $e->getMessage(),
                'error_details' => $e,
            ];
        }
    }

    protected function paymentResponse($response) {
        Log::info(['paymentResponse' => $response]);

        $response = Helper::arrayToObject($response);
        if (isset($response->response_code) && $response->response_code == 10000) {
            $this->success_response = $response;
        } elseif (isset($response->_links->redirect->href)) {
            $this->success_response = $response;
        } else {
            $e = [
                'status_code' => $response->http_metadata->getStatusCode(),
                'status_message' => $response->http_metadata->getReasonPhrase(),
                'code' => $response->response_code,
                'message' => $response->response_summary,
                'error_details' => $response,
            ];
            $this->onException($e, true);
        }
    }

    public function parseEncryptedData($request)
    {
        if(!empty($request)) {
            $encryptedData = $request->encryptedData;
            $data = Crypt::decryptString($encryptedData);
            $parts = parse_url($data);
            parse_str($parts['query'], $query);
            return $query;
        }else {
            return [];
        }
    }

    public function getPaymentDetails($request)
    {
        try {
            $paymentId = $request->input('cko-session-id');
            Log::debug('Payment ID', [$paymentId]);
            $response = $this->checkoutSdk->getPaymentsClient()->getPaymentDetails($paymentId);
            return $response;
        } catch (CheckoutApiException $e) {
            $this->onException($e);
            return $this->onError();
        } catch (Exception $e) {
            $this->onException($e);
            return $this->onError();
        }
    }
}