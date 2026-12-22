<?php

namespace App\Policies;

use App\Models\MailSetting;
use App\Models\User;
use App\Policies\Concerns\AuthorizesAdminTeam;

class MailSettingPolicy
{
    use AuthorizesAdminTeam;

    public function viewAny(User $user): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function update(User $user, ?MailSetting $mailSetting = null): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function sendTest(User $user, ?MailSetting $mailSetting = null): bool
    {
        return $this->canManageAdminResource($user);
    }
}
