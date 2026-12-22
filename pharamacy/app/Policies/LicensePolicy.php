<?php

namespace App\Policies;

use App\Models\License;
use App\Models\User;
use App\Policies\Concerns\AuthorizesAdminTeam;

class LicensePolicy
{
    use AuthorizesAdminTeam;

    public function viewAny(User $user): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function view(User $user, License $license): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function create(User $user): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function update(User $user, License $license): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function delete(User $user, License $license): bool
    {
        return $this->canManageAdminResource($user);
    }
}
