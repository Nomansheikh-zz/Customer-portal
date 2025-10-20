<?php
namespace App\Contracts;

interface PaymentMethodsContract {
    public function pay($data);
    
    public function onSuccess();
    
    public function onError();
}
