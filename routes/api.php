<?php

use App\Http\Controllers\Api\CustomerMemberController;
use App\Http\Controllers\Api\RestaurantController;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\JobController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\TestController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::middleware('auth:sanctum')->group(function () {

    Route::get('dashboard/reports', [DashboardController::class, 'dashboard_reports'])->name('api.dashboard.reports');

    // jobs
    Route::get('job/list', [JobController::class, 'list']);
    Route::get('jobs/export', [JobController::class, 'export'])->name('jobs.export');
    //invoice
    Route::get('invoice/list', [InvoiceController::class, 'list']);
    Route::post('/requestpart/slack', [JobController::class, 'sendRequestPartSlackNotification'])->name('requestpart.slack');
    Route::post('/pay-by-bank-wire', [JobController::class, 'sendRequestPayByBankWire'])->name('pay-by.bankwire');
    // restaurants/branches management
    Route::get('/restaurants', [RestaurantController::class, 'getRestaurants']);
    Route::get('/restaurants/{restaurantId}/branches', [RestaurantController::class, 'getBranchesByRestaurant']);
    Route::get('/countries', [RestaurantController::class, 'getCountries']);
    Route::get('/cities', [RestaurantController::class, 'getCities']);
    // customer team members
    Route::get('/customer-members', [CustomerMemberController::class, 'getMembers']);
    //permission group
    Route::get('/permission-groups/list',[CustomerMemberController::class, 'getPermissionGroups']);
    Route::get('/permission-groups/view',[CustomerMemberController::class, 'viewPermissionGroup']);
    // invite and create customer's member
    Route::post('/invite-customer-member', [CustomerMemberController::class, 'sendRequestInviteAndCreateCustomerMember'])->name('invite.customer.member');
    // invite and create customer's member
    Route::post('/update-customer-member', [CustomerMemberController::class, 'sendRequestUpdateCustomerMember'])->name('update.customer.member');

});
//Route::get('dashboard/report', [TechnicianPwoOperationController::class, 'report'])->name('dashboard.report');

