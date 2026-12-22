<?php

namespace App\Services;

use App\Enums\InquiryStatus;
use App\Exceptions\ServiceException;
use App\Models\ContactInquiry;
use App\Repositories\InquiryRepository;
use App\Repositories\SiteContentRepository;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class InquiryService
{
    public function __construct(
        protected InquiryRepository $repository,
        protected SiteContentRepository $contents,
        protected DynamicMailService $mailService,
    ) {}

    /**
     * @return array{
     *     inquiries: LengthAwarePaginator<int, ContactInquiry>,
     *     counts: array{all: int, new: int, read: int, replied: int, archived: int}
     * }
     */
    public function listForAdmin(?string $status = null, ?string $search = null, int $perPage = 20): array
    {
        $statusEnum = $status !== null ? InquiryStatus::tryFrom($status) : null;

        return [
            'inquiries' => $this->repository->paginateFiltered(
                status: $statusEnum,
                search: $search !== null ? trim($search) : null,
                perPage: $perPage,
            ),
            'counts' => $this->repository->statusCounts(),
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array{inquiry: ContactInquiry, message: string}
     */
    public function submitPublicInquiry(array $data): array
    {
        try {
            $inquiry = $this->repository->create($data + ['status' => InquiryStatus::New->value]);

            $this->mailService->notifyForInquiry($inquiry);

            $message = $this->contents->getValue('contact_form_success');

            return [
                'inquiry' => $inquiry,
                'message' => ($message !== null && $message !== '')
                    ? $message
                    : 'Thank you. Your inquiry has been recorded for the duty pharmacist.',
            ];
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to submit inquiry.', 500, $e);
        }
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(ContactInquiry $inquiry, array $data): ContactInquiry
    {
        if (($data['status'] ?? null) !== InquiryStatus::New->value && $inquiry->read_at === null) {
            $data['read_at'] = now();
        }

        try {
            return $this->repository->updateModel($inquiry, $data);
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to update inquiry.', 500, $e);
        }
    }

    public function delete(ContactInquiry $inquiry): void
    {
        try {
            $this->repository->deleteModel($inquiry);
        } catch (\Throwable $e) {
            report($e);
            throw new ServiceException('Failed to delete inquiry.', 500, $e);
        }
    }
}
