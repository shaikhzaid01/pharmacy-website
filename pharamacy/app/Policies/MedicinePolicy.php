<?php

namespace App\Policies;

use App\Models\Medicine;
use App\Models\User;
use App\Policies\Concerns\AuthorizesAdminTeam;

class MedicinePolicy
{
    use AuthorizesAdminTeam;

    public function viewAny(User $user): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function view(User $user, Medicine $medicine): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function create(User $user): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function update(User $user, Medicine $medicine): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function delete(User $user, Medicine $medicine): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function import(User $user): bool
    {
        return $this->canManageAdminResource($user);
    }
}
