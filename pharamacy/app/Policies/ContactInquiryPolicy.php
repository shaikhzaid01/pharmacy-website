<?php

namespace App\Policies;

use App\Models\ContactInquiry;
use App\Models\User;
use App\Policies\Concerns\AuthorizesAdminTeam;

class ContactInquiryPolicy
{
    use AuthorizesAdminTeam;

    public function viewAny(User $user): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function view(User $user, ContactInquiry $contactInquiry): bool
    {
        return $this->canViewAdminResource($user);
    }

    public function update(User $user, ContactInquiry $contactInquiry): bool
    {
        return $this->canManageAdminResource($user);
    }

    public function delete(User $user, ContactInquiry $contactInquiry): bool
    {
        return $this->canManageAdminResource($user);
    }
}
