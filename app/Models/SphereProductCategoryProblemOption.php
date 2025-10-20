<?php

namespace App\Models;

use App\Helpers\Helper;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;


class SphereProductCategoryProblemOption extends Model
{

//protected $connection = 'tenant';
    use SoftDeletes;

    const ACTIVE = 'ACTIVE';
    const INACTIVE = 'INACTIVE';

    protected $with = ['child'];
    protected $appends = ['id_encoded','parent_id_encoded'];

    public function child() {
        return $this->hasMany(self::class, 'parent_id', 'id')->where('status',$this::ACTIVE);
    }

    public function getIdEncodedAttribute() {
        return Helper::hashid_encode($this->id);
    }

    public function getParentIdEncodedAttribute() {
        return !empty($this->parent_id)?Helper::hashid_encode($this->parent_id):null;
    }

    public function getParentTree($id, $again=null, $tree = []){
        $record = SphereProductCategoryProblemOption::where('id', $id)->first(['id', 'parent_id', 'title_en']);

        if($record) {

            $tree[] = $record->title_en;

            if (!empty($record->parent_id)) {
                return $this->getParentTree($record->parent_id, true, $tree);
            }
        }

        return array_reverse($tree);
    }
}
