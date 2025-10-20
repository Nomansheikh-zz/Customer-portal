<?php

use App\Http\Controllers\Api\CustomerMemberController;
use App\Http\Controllers\Api\RestaurantController;
use Inertia\Inertia;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\JobController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Auth\PasswordController;
use App\Http\Controllers\Auth\NewPasswordController;
use App\Http\Controllers\Auth\VerifyEmailController;
use App\Http\Controllers\Auth\RegisteredUserController;
use App\Http\Controllers\Auth\PasswordResetLinkController;
use App\Http\Controllers\Auth\ConfirmablePasswordController;
use App\Http\Controllers\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Auth\EmailVerificationPromptController;
use App\Http\Controllers\Auth\EmailVerificationNotificationController;
use App\Http\Controllers\Auth\PaymentController;

Route::middleware('guest')->group(function () {
    Route::get('register', [RegisteredUserController::class, 'create'])
                ->name('register');

    Route::post('register', [RegisteredUserController::class, 'store']);

    Route::get('login', [AuthenticatedSessionController::class, 'create'])
                ->name('login');

    Route::post('login', [AuthenticatedSessionController::class, 'store']);

    Route::get('forgot-password', [PasswordResetLinkController::class, 'create'])
                ->name('password.request');

    Route::post('forgot-password', [PasswordResetLinkController::class, 'store'])
                ->name('password.email');

    Route::get('reset-password/{token}', [NewPasswordController::class, 'create'])
                ->name('password.reset');

    Route::post('reset-password', [NewPasswordController::class, 'store'])
                ->name('password.store');
    //Route::resource('jobs', JobController::class);
});

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('verify-email', EmailVerificationPromptController::class)
                ->name('verification.notice');

    Route::get('verify-email/{id}/{hash}', VerifyEmailController::class)
                ->middleware(['signed', 'throttle:6,1'])
                ->name('verification.verify');

    Route::post('email/verification-notification', [EmailVerificationNotificationController::class, 'store'])
                ->middleware('throttle:6,1')
                ->name('verification.send');

    Route::get('confirm-password', [ConfirmablePasswordController::class, 'show'])
                ->name('password.confirm');

    Route::post('confirm-password', [ConfirmablePasswordController::class, 'store']);

    Route::put('password', [PasswordController::class, 'update'])->name('password.update');

    Route::post('logout', [AuthenticatedSessionController::class, 'destroy'])
                ->name('logout');


    // jobs
    Route::get('/job-detail/{jobId}', [JobController::class, 'jobDetail'])->middleware(['hasPermission:view-jobs'])->name('jobs.details');
    Route::patch('/job-detail/{jobId}/update', [JobController::class, 'update'])->middleware(['hasPermission:view-jobs'])->name('jobs.update');
    Route::get('/add-job', [JobController::class, 'create'])->middleware(['hasPermission:create-jobs'])->name('jobs.create');
    Route::get('/review-job', [JobController::class, 'review'])->name('jobs.review');
    // feedback update
    Route::patch('/job-feedback/update/{id}', [JobController::class, 'updateJobFeedback'])->name('job-feedback.update');
    // download ax invoice
    Route::get('/download-ax-invoice/{id}', [JobController::class, 'downloadAxInvoice'])->name('ax-invoice.download');
    //invoice
    Route::get('invoice/list', [InvoiceController::class, 'index'])->name('invoice.list');

    // Payment Routes
    Route::post('/payment/process', [PaymentController::class, 'paymentProcess'])->name('payment.process');
    /** Payment Callbacks */
    Route::get('/payment/success/{paymentMethod}/{paymentType}/{encryptedData}', [PaymentController::class, 'paymentSuccess'])->name('payment.success');
    Route::get('/payment/fail/{paymentMethod}/{paymentType}/{encryptedData}', [PaymentController::class, 'paymentFailed'])->name('payment.failed');
    // Payment Routes
    // restaurants/branches management
    Route::get('/restaurant-branch', [RestaurantController::class, 'index'])->middleware(['hasPermission:view-equipments|add-equipments|update-equipments'])->name('restaurant-branches');

     // Manage team Permission
     Route::get('/manage-team', [CustomerMemberController::class, 'index'])->middleware(['role:Customer'])->name('manageteampermissions.manageteam');
     Route::get('/manage-permission', [CustomerMemberController::class, 'mangePermission'])->middleware(['role:Customer'])->name('manageteampermissions.setpermission');
     Route::get('/edit-permission/{user_id}', [CustomerMemberController::class, 'editPermission'])->middleware(['role:Customer'])->name('manageteampermissions.editpermission');
});

