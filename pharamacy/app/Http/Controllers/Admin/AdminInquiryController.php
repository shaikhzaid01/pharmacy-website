<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactInquiry;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminInquiryController extends Controller
{
    public function index(Request $request): Response
    {
        $query = ContactInquiry::query();

        if ($status = $request->string('status')->toString()) {
            if (in_array($status, ['new', 'read', 'replied', 'archived'], true)) {
                $query->where('status', $status);
            }
        }

        if ($search = $request->string('q')->trim()->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('contact_info', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%")
                    ->orWhere('medicine_name', 'like', "%{$search}%");
            });
        }

        return Inertia::render('Admin/Inquiries', [
            'inquiries' => $query->orderByDesc('created_at')->paginate(20)->withQueryString(),
            'filters' => $request->only(['status', 'q']),
            'counts' => [
                'all' => ContactInquiry::count(),
                'new' => ContactInquiry::where('status', 'new')->count(),
                'read' => ContactInquiry::where('status', 'read')->count(),
                'replied' => ContactInquiry::where('status', 'replied')->count(),
                'archived' => ContactInquiry::where('status', 'archived')->count(),
            ],
        ]);
    }

    public function update(Request $request, ContactInquiry $inquiry): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:new,read,replied,archived'],
            'admin_notes' => ['nullable', 'string', 'max:2000'],
        ]);

        if ($validated['status'] !== 'new' && $inquiry->read_at === null) {
            $validated['read_at'] = now();
        }

        $inquiry->update($validated);

        return back()->with('success', 'Inquiry updated.');
    }

    public function destroy(ContactInquiry $inquiry): RedirectResponse
    {
        $inquiry->delete();

        return back()->with('success', 'Inquiry deleted.');
    }
}
