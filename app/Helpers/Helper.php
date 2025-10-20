<?php

namespace App\Helpers;


use stdClass;
use App\Models\Region;
use App\Models\TimeZone;
use App\Models\ServiceProvider;
use App\Models\RegionConfiguration;

class Helper
{
    public static function getTimeZoneByServiceProviderId($id = null) {

        $default_time_zone = TimeZone::DEFAULT_TIME_ZONE;

        if(empty($id)) {
            $id = ServiceProvider::where('is_raqtan', 1)->value('id');
        }

        $serviceProvider = ServiceProvider::find($id);

        if ($serviceProvider && !empty($serviceProvider->country_id)) {
            $region = \DB::table('regions')->where('country_id', $serviceProvider->country_id)->first();

            if ($region && !empty($region->time_zone_id)) {
                $time_zone = \DB::table('time_zones')->where('id', $region->time_zone_id)->first();

                if ($time_zone) {
                    return $time_zone->name;
                }
            }
        }

        return $default_time_zone;
    }

    public static function getConfigurationByServiceProviderId($id = null) {if (empty($id)) {
        return (object) [
            'id' => null,
            'region_id' => null,
            'vat_percentage' => config('app.vat_percentage'),
            'vat' => config('app.vat'),
            'currency' => 'SAR',
            'currency_ar' => 'ريال',
        ];
    }

        $country_id = ServiceProvider::where('id', '=', $id)->value('country_id');

        if ($country_id) {
            $region = Region::where('country_id', '=', $country_id)->first();

            $region_id = !empty($region) ? $region->id : null;

            if (!empty($region_id)) {
                $region_configuration = RegionConfiguration::where('region_id', '=', $region_id)->first();

                return !empty($region_configuration) ? (object) [
                    'id' => $region_configuration->id,
                    'region_id' => $region_configuration->region_id,
                    'vat_percentage' => $region_configuration->vat_percentage,
                    'vat' => $region_configuration->vat,
                    'currency' => $region_configuration->currency,
                    'currency_ar' => $region_configuration->currency_ar
                ] : (object) [
                    'id' => null,
                    'region_id' => null,
                    'vat_percentage' => config('app.vat_percentage'),
                    'vat' => config('app.vat'),
                    'currency' => 'SAR',
                    'currency_ar' => 'ريال',
                ];
            }
        }

        return (object) [
            'id' => null,
            'region_id' => null,
            'vat_percentage' => config('app.vat_percentage'),
            'vat' => config('app.vat'),
            'currency' => 'SAR',
            'currency_ar' => 'ريال',
        ];
    }
    public static function hashid_decode($str)
    {
        if (config('app.hashid.encrypt') == false) {
            return $str;
        }
        $decode = app('Hashids')->decode($str);
        return (int) reset($decode);
    }
    public static function hashid_encode($id)
    {
        if (config('app.hashid.encrypt') == false) {
            return $id;
        }
        return app('Hashids')
            ->encode($id);
    }

    public static function getFileUrl($url,$fileSystem = 's3'){
        $currentFileSystem = config('filesystems.default');
        if ($currentFileSystem == 'local' || $currentFileSystem == 'public') {
            return \URL::to('storage/files/'.$url);
        } else if($currentFileSystem == 'rackspace'){
            if (config('app.is_secure')) {
                $storageUrl = config('filesystems.disks.rackspace.secure_url').$url;
            } else {
                $storageUrl = config('filesystems.disks.rackspace.public_url').$url;
            }
            return $storageUrl;
        } else {
            if($fileSystem == 'public'){
                $storageUrl = \Storage::disk('public')->url($url);
            }else{
                $storageUrl = \Storage::url($url);
            }
            $storageUrl = str_replace('%40','@',$storageUrl);
            return $storageUrl;
        }
    }

    public static function getCdnUrl($path = null) 
    {
        $url = config('app.cdn_url');
        
        if($path){
            $url = trim($url, '/') . DIRECTORY_SEPARATOR . trim($path, '/');
        }
        
        return $url;
    }

    public static function objectToArray(&$object){
        return @json_decode(json_encode($object), true);
    }

    public static function arrayToObject(&$array)
    {
        // Create new stdClass object
        $object = new stdClass();

        // Use loop to convert array into
        // stdClass object
        if (count($array) > 0) {
            foreach ($array as $key => $value) {
                if (is_array($value)) {
                    $value = self::arrayToObject($value);
                }
                $object->$key = $value;
            }
        }
        return $object;
    }
}
