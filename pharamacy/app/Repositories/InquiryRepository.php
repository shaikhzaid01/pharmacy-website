<?php

namespace App\Repositories;

use App\Enums\InquiryStatus;
use App\Models\ContactInquiry;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

/**
 * @extends BaseRepository<ContactInquiry>
 */
class InquiryRepository extends BaseRepository
{
    protected function model(): string
    {
        return ContactInquiry::class;
    }

    /**
     * @return LengthAwarePaginator<int, ContactInquiry>
     */
    public function paginateFiltered(
        ?InquiryStatus $status = null,
        ?string $search = null,
        int $perPage = 20,
    ): LengthAwarePaginator {
        return $this->query()
            ->when($status !== null, fn ($q) => $q->where('status', $status->value))
            ->when($search !== null && $search !== '', function ($q) use ($search): void {
                $escaped = $this->escapeLike($search);
                $q->where(function ($sub) use ($escaped): void {
                    $sub->where('name', 'like', "%{$escaped}%")
                        ->orWhere('contact_info', 'like', "%{$escaped}%")
                        ->orWhere('subject', 'like', "%{$escaped}%")
                        ->orWhere('medicine_name', 'like', "%{$escaped}%");
                });
            })
            ->orderByDesc('created_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * @return array{all: int, new: int, read: int, replied: int, archived: int}
     */
    public function statusCounts(): array
    {
        return [
            'all' => $this->count(),
            'new' => $this->countByStatus(InquiryStatus::New),
            'read' => $this->countByStatus(InquiryStatus::Read),
            'replied' => $this->countByStatus(InquiryStatus::Replied),
            'archived' => $this->countByStatus(InquiryStatus::Archived),
        ];
    }

    public function countByStatus(InquiryStatus $status): int
    {
        return $this->query()
            ->where('status', $status->value)
            ->count();
    }
}
