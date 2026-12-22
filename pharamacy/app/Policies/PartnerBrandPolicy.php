<?php

namespace App\Policies;

use App\Models\PartnerBrand;
use App\Models\User;
use App\Policies\Concerns\AuthorizesAdminTeam;

class PartnerBrandPolicy
{
    use AuthorizesAdminTeam;

    public function viewAny(User $user): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function view(User $user, PartnerBrand $partnerBrand): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function create(User $user): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function update(User $user, PartnerBrand $partnerBrand): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function delete(User $user, PartnerBrand $partnerBrand): bool
    {
        return $this->canManageAdminResource($user);
    }
}
