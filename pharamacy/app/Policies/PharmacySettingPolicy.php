<?php

namespace App\Policies;

use App\Models\PharmacySetting;
use App\Models\User;
use App\Policies\Concerns\AuthorizesAdminTeam;

class PharmacySettingPolicy
{
    use AuthorizesAdminTeam;

    public function viewAny(User $user): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function view(User $user, PharmacySetting $pharmacySetting): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function update(User $user, ?PharmacySetting $pharmacySetting = null): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function publish(User $user, ?PharmacySetting $pharmacySetting = null): bool
    {
        return $this->canManageAdminResource($user);
    }
}
