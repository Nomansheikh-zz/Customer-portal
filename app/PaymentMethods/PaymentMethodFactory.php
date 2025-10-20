<?php

namespace App\PaymentMethods;
use App\PaymentMethods\CreditCardPayment;
use Exception;

class PaymentMethodFactory
{
    public static function initializePayment($method)
    {
        $method = !empty($method->paymentMethod)? $method->paymentMethod: $method;
        if($method == config('app.payment_module.checkoutcom')) {
            return new CreditCardPayment();
        } 
        // elseif ($method == config('constants.payment_module.codfee')) {
        //     return new CashOnDeliveryMethod();
        // } elseif ($method == config('constants.payment_module.ps_wirepayment')) {
        //     return new BankTransferMethod();
        // } elseif ($method == config('constants.payment_module.applepay')) {
        //     return new ApplePay();
        // } elseif ($method == config('constants.payment_module.nochargepayment')) {
        //     return new NoChargePaymentMethod();
        // }

        throw new Exception('Unsupported payment method.');
    }

}
