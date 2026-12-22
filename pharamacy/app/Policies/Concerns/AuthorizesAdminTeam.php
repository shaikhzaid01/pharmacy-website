<?php

namespace App\Policies\Concerns;

use App\Enums\TeamRole;
use App\Models\User;

/**
 * Authorizes access to admin resources.
 *
 * This application runs in single-admin mode when users have no active team
 * (`currentTeam === null`). If multi-team support is enabled later, tighten
 * the null-team branch to deny access or check an explicit admin role/flag.
 */
trait AuthorizesAdminTeam
{
    protected function canViewAdminResource(User $user): bool
    {
        // Single-admin mode fallback when teams are not assigned.
        if ($user->currentTeam === null) {
            return true;
        }

        return $user->belongsToTeam($user->currentTeam);
    }

    protected function canManageAdminResource(User $user): bool
    {
        // Single-admin mode fallback when teams are not assigned.
        if ($user->currentTeam === null) {
            return true;
        }

        return $user->teamRole($user->currentTeam)?->isAtLeast(TeamRole::Admin) ?? false;
    }
}
