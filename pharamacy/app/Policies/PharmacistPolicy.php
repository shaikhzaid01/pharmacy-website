<?php

namespace App\Policies;

use App\Models\Pharmacist;
use App\Models\User;
use App\Policies\Concerns\AuthorizesAdminTeam;

class PharmacistPolicy
{
    use AuthorizesAdminTeam;

    public function viewAny(User $user): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function view(User $user, Pharmacist $pharmacist): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function create(User $user): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function update(User $user, Pharmacist $pharmacist): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function delete(User $user, Pharmacist $pharmacist): bool
    {
        return $this->canManageAdminResource($user);
    }
}
