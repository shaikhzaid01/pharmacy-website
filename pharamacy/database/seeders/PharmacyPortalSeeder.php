<?php

namespace Database\Seeders;

use App\Http\Controllers\PublicPharmacyController;
use App\Models\License;
use App\Models\MailSetting;
use App\Models\Medicine;
use App\Models\Pharmacist;
use App\Models\PharmacySetting;
use App\Models\SiteContent;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class PharmacyPortalSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@pharmacy.local'],
            [
                'name' => 'Pharmacist Admin',
                'password' => Hash::make('Admin@1234'),
                'email_verified_at' => now(),
            ]
        );

        $setting = PharmacySetting::updateOrCreate(
            ['id' => 1],
            [
                'pharmacy_name' => 'Sample Care Pharmacy',
                'pharmacy_type' => 'retail',
                'about' => 'A licensed retail medical store committed to regulatory transparency, genuine medicines, and qualified pharmacist supervision.',
                'address_line_1' => 'Ground Floor, Shop No. 12, Main Market Road',
                'address_line_2' => 'Near City Hospital Gate',
                'district_state' => 'Lucknow, Uttar Pradesh',
                'pin_code' => '226001',
                'business_hours' => 'Mon–Sat: 8:00 AM – 10:00 PM | Sun: 9:00 AM – 2:00 PM',
                'phone' => '9876543210',
                'whatsapp_number' => '9876543210',
                'email' => 'contact@samplecarepharmacy.in',
                'show_purchase_rate' => false,
                'cold_chain_certified' => true,
                'is_published' => true,
                'stock_last_updated_at' => now(),
                'info_last_updated_at' => now(),
                'theme_preset' => 'clinical-teal',
                'color_primary' => '#0D9488',
                'color_secondary' => '#0F172A',
                'color_accent' => '#14B8A6',
                'color_background' => '#F8FAFC',
                'color_surface' => '#FFFFFF',
                'color_text' => '#0F172A',
                'grievance_officer_name' => 'Dr. A. K. Verma',
                'grievance_officer_email' => 'grievance@samplecarepharmacy.in',
                'grievance_officer_phone' => '9876543210',
                'grievance_officer_address' => 'Ground Floor, Shop No. 12, Main Market Road, Lucknow, UP - 226001',
                'privacy_policy_content' => 'This website is a regulatory transparency and live medicine stock lookup portal. We do not collect personal health data or process online orders.',
                'terms_content' => 'Medicine availability and MRP are updated periodically. Prescription medicines are dispensed strictly against a valid medical prescription.',
                'seo_title' => 'Sample Care Pharmacy | License, Pharmacist & Live Medicine Stock',
                'seo_description' => 'Official regulatory transparency portal for Sample Care Pharmacy. Verify drug licenses, registered pharmacists, and live medicine stock availability.',
                'seo_keywords' => 'pharmacy, medical store, drug license, registered pharmacist, medicine stock, UP FSDA',
            ]
        );

        if ($setting->section_toggles === null) {
            $setting->update([
                'section_toggles' => PublicPharmacyController::DEFAULT_SECTION_TOGGLES,
            ]);
        }

        MailSetting::firstOrCreate(
            ['id' => 1],
            [
                'enabled' => false,
                'port' => 587,
                'encryption' => 'tls',
                'from_name' => 'Sample Care Pharmacy',
            ]
        );

        $contents = [
            // Header & Footer
            ['key' => 'nav_home', 'group' => 'nav', 'label' => 'Nav: Home', 'value' => 'Home'],
            ['key' => 'nav_licenses', 'group' => 'nav', 'label' => 'Nav: License Details', 'value' => 'License Details'],
            ['key' => 'nav_pharmacists', 'group' => 'nav', 'label' => 'Nav: Registered Pharmacists', 'value' => 'Registered Pharmacists'],
            ['key' => 'nav_medicines', 'group' => 'nav', 'label' => 'Nav: Medicines', 'value' => 'Medicines'],
            ['key' => 'nav_contact', 'group' => 'nav', 'label' => 'Nav: Contact', 'value' => 'Contact'],
            ['key' => 'header_stock_cta', 'group' => 'nav', 'label' => 'Header Quick Stock Button', 'value' => 'Stock Lookup'],
            ['key' => 'footer_quick_links_title', 'group' => 'footer', 'label' => 'Footer: Quick Links Heading', 'value' => 'Quick Links'],
            ['key' => 'footer_license_title', 'group' => 'footer', 'label' => 'Footer: License Summary Heading', 'value' => 'License Summary'],
            ['key' => 'footer_contact_title', 'group' => 'footer', 'label' => 'Footer: Contact Heading', 'value' => 'Premises & Hours'],
            ['key' => 'footer_legal_privacy', 'group' => 'footer', 'label' => 'Footer: Privacy Link Label', 'value' => 'Privacy Policy'],
            ['key' => 'footer_legal_terms', 'group' => 'footer', 'label' => 'Footer: Terms Link Label', 'value' => 'Terms & Conditions'],
            ['key' => 'footer_disclaimer', 'group' => 'footer', 'label' => 'Footer Regulatory Disclaimer', 'value' => 'Information displayed on this website is maintained by the pharmacy. Visitors may contact the pharmacy or relevant licensing authority for further verification.'],

            // Home Page
            ['key' => 'hero_badge_prefix', 'group' => 'hero', 'label' => 'Hero Verified Badge Prefix', 'value' => 'FSDA Verified Pharmacy'],
            ['key' => 'hero_headline_suffix', 'group' => 'hero', 'label' => 'Hero Headline Suffix', 'value' => 'License & Registered Pharmacist Information'],
            ['key' => 'hero_lead', 'group' => 'hero', 'label' => 'Hero Lead Paragraph', 'value' => 'Explore our official drug license records, registered pharmacist credentials, and live medicine stock availability for complete regulatory transparency.'],
            ['key' => 'hero_search_placeholder', 'group' => 'hero', 'label' => 'Hero Stock Search Placeholder', 'value' => 'Search medicine, brand, or generic...'],
            ['key' => 'hero_search_button', 'group' => 'hero', 'label' => 'Hero Search Button Label', 'value' => 'Check Stock'],
            ['key' => 'hero_cta_primary', 'group' => 'hero', 'label' => 'Hero Primary Link Label', 'value' => 'View License Details'],
            ['key' => 'hero_cta_secondary', 'group' => 'hero', 'label' => 'Hero Secondary Link Label', 'value' => 'View Pharmacist Details'],
            ['key' => 'trust_dock_license_label', 'group' => 'hero', 'label' => 'Trust Dock: Primary License Label', 'value' => 'Primary Drug License'],
            ['key' => 'trust_dock_compliance_code', 'group' => 'hero', 'label' => 'Trust Dock: Compliance Reference', 'value' => 'FSDA/OC/2026-27/3208'],
            ['key' => 'trust_dock_pharmacists_label', 'group' => 'hero', 'label' => 'Trust Dock: Pharmacists Label', 'value' => 'Pharmacists on Duty'],
            ['key' => 'trust_dock_stock_label', 'group' => 'hero', 'label' => 'Trust Dock: Stock Card Title', 'value' => 'Live Stock'],
            ['key' => 'trust_dock_stock_cta', 'group' => 'hero', 'label' => 'Trust Dock: Stock Card Link', 'value' => 'Browse inventory'],
            ['key' => 'home_stock_title', 'group' => 'hero', 'label' => 'Home: Stock Highlights Heading', 'value' => 'Live Medicine Stock Highlights'],
            ['key' => 'home_stock_subtitle', 'group' => 'hero', 'label' => 'Home: Stock Highlights Subtitle', 'value' => 'Real-time counter availability and MRP for frequently requested medicines.'],
            ['key' => 'home_stock_cta', 'group' => 'hero', 'label' => 'Home: View All Stock Button', 'value' => 'View Full Inventory'],

            // License Details Page
            ['key' => 'license_section_title', 'group' => 'license', 'label' => 'License Section Title', 'value' => 'Pharmacy License Details'],
            ['key' => 'license_section_subtitle', 'group' => 'license', 'label' => 'License Section Subtitle', 'value' => 'Official drug license information for our licensed premises.'],
            ['key' => 'license_empty_text', 'group' => 'license', 'label' => 'License Empty State Text', 'value' => 'License details are currently being updated.'],

            // Registered Pharmacists Page
            ['key' => 'pharmacist_section_title', 'group' => 'pharmacist', 'label' => 'Pharmacist Section Title', 'value' => 'Registered Pharmacists Appointed at Our Pharmacy'],
            ['key' => 'pharmacist_section_subtitle', 'group' => 'pharmacist', 'label' => 'Pharmacist Section Subtitle', 'value' => 'Only pharmacists whose appointment is currently active are listed on this page.'],
            ['key' => 'pharmacist_status_badge', 'group' => 'pharmacist', 'label' => 'Pharmacist Active Badge Label', 'value' => 'Currently Appointed'],
            ['key' => 'pharmacist_empty_text', 'group' => 'pharmacist', 'label' => 'Pharmacist Empty State Text', 'value' => 'No registered pharmacist records are currently published.'],

            // Medicines Page
            ['key' => 'medicines_page_title', 'group' => 'medicines', 'label' => 'Medicines Page Title', 'value' => 'Medicines & Live Stock'],
            ['key' => 'medicines_search_placeholder', 'group' => 'medicines', 'label' => 'Medicines Search Placeholder', 'value' => 'Search by medicine, brand, generic name, or manufacturer...'],
            ['key' => 'medicines_search_button', 'group' => 'medicines', 'label' => 'Medicines Search Button', 'value' => 'Search'],
            ['key' => 'medicines_empty_text', 'group' => 'medicines', 'label' => 'Medicines Empty State Text', 'value' => 'No medicines found matching your search. Try a different term or clear filters.'],
            ['key' => 'medicines_disclaimer', 'group' => 'medicines', 'label' => 'Medicines Page Disclaimer', 'value' => 'Stock and prices are updated regularly. Prescription medicines require a valid medical prescription at the counter.'],

            // Contact Us Page
            ['key' => 'contact_section_title', 'group' => 'contact', 'label' => 'Contact Page Heading', 'value' => 'Contact & Premises Information'],
            ['key' => 'contact_section_subtitle', 'group' => 'contact', 'label' => 'Contact Page Subtitle', 'value' => 'Visit our licensed premises during business hours or send an inquiry for stock and regulatory verification.'],
            ['key' => 'contact_premises_title', 'group' => 'contact', 'label' => 'Contact: Premises Card Title', 'value' => 'Licensed Premises'],
            ['key' => 'contact_hours_title', 'group' => 'contact', 'label' => 'Contact: Hours & Direct Card Title', 'value' => 'Business Hours & Direct Contact'],
            ['key' => 'contact_form_title', 'group' => 'contact', 'label' => 'Contact: Inquiry Form Title', 'value' => 'Send a Store Inquiry'],
            ['key' => 'contact_form_subtitle', 'group' => 'contact', 'label' => 'Contact: Inquiry Form Subtitle', 'value' => 'Questions about medicine availability, prescription verification, or store hours.'],
            ['key' => 'contact_form_submit', 'group' => 'contact', 'label' => 'Contact: Submit Button Label', 'value' => 'Send Inquiry'],
            ['key' => 'contact_form_success', 'group' => 'contact', 'label' => 'Contact: Inquiry Success Message', 'value' => 'Thank you. Your inquiry has been recorded for the duty pharmacist.'],

            // Privacy & Terms Page
            ['key' => 'legal_privacy_title', 'group' => 'legal', 'label' => 'Privacy Policy Page Title', 'value' => 'Privacy Policy'],
            ['key' => 'legal_terms_title', 'group' => 'legal', 'label' => 'Terms & Conditions Page Title', 'value' => 'Terms & Conditions'],
            ['key' => 'legal_grievance_title', 'group' => 'legal', 'label' => 'Grievance Officer Card Title', 'value' => 'Grievance Redressal Officer'],

            // Home: Guarantees Section
            ['key' => 'guarantees_title', 'group' => 'home', 'label' => 'Guarantees Section Title', 'value' => 'Our Clinical & Regulatory Guarantees'],
            ['key' => 'guarantees_subtitle', 'group' => 'home', 'label' => 'Guarantees Section Subtitle', 'value' => 'Every medicine dispensed from our counter adheres to strict FSDA storage, sourcing, and supervision standards.'],
            ['key' => 'guarantee_1_title', 'group' => 'home', 'label' => 'Guarantee 1 Title', 'value' => '100% Genuine Sourcing'],
            ['key' => 'guarantee_1_desc', 'group' => 'home', 'label' => 'Guarantee 1 Description', 'value' => 'Procured exclusively from authorized pharmaceutical distributors with verifiable batch and GST invoices.'],
            ['key' => 'guarantee_2_title', 'group' => 'home', 'label' => 'Guarantee 2 Title', 'value' => 'Cold-Chain Monitored'],
            ['key' => 'guarantee_2_desc', 'group' => 'home', 'label' => 'Guarantee 2 Description', 'value' => 'Temperature-sensitive insulins and vaccines stored in calibrated 2°C–8°C medical refrigerators.'],
            ['key' => 'guarantee_3_title', 'group' => 'home', 'label' => 'Guarantee 3 Title', 'value' => 'Pharmacist-Supervised'],
            ['key' => 'guarantee_3_desc', 'group' => 'home', 'label' => 'Guarantee 3 Description', 'value' => 'All Schedule H/H1 prescriptions are verified and dispensed under a registered pharmacist on duty.'],
            ['key' => 'guarantee_4_title', 'group' => 'home', 'label' => 'Guarantee 4 Title', 'value' => 'Zero-Substitution Policy'],
            ['key' => 'guarantee_4_desc', 'group' => 'home', 'label' => 'Guarantee 4 Description', 'value' => 'We never substitute prescribed brands without explicit physician or patient consent.'],

            // Home: How It Works Section
            ['key' => 'steps_title', 'group' => 'home', 'label' => 'How It Works Title', 'value' => 'How to Verify & Reserve Medicines'],
            ['key' => 'steps_subtitle', 'group' => 'home', 'label' => 'How It Works Subtitle', 'value' => 'Check real-time counter availability before visiting our licensed premises.'],
            ['key' => 'step_1_title', 'group' => 'home', 'label' => 'Step 1 Title', 'value' => 'Search Live Stock'],
            ['key' => 'step_1_desc', 'group' => 'home', 'label' => 'Step 1 Description', 'value' => 'Look up medicine availability, MRP, and schedule requirements in our live inventory.'],
            ['key' => 'step_2_title', 'group' => 'home', 'label' => 'Step 2 Title', 'value' => 'Send Counter Inquiry'],
            ['key' => 'step_2_desc', 'group' => 'home', 'label' => 'Step 2 Description', 'value' => 'Request a temporary hold or ask our duty pharmacist about dosage forms and pack sizes.'],
            ['key' => 'step_3_title', 'group' => 'home', 'label' => 'Step 3 Title', 'value' => 'Collect at Counter'],
            ['key' => 'step_3_desc', 'group' => 'home', 'label' => 'Step 3 Description', 'value' => 'Visit the pharmacy with a valid prescription (where required) for verified dispensing.'],

            // Home: FAQ Section
            ['key' => 'faq_title', 'group' => 'home', 'label' => 'FAQ Section Title', 'value' => 'Frequently Asked Questions'],
            ['key' => 'faq_subtitle', 'group' => 'home', 'label' => 'FAQ Section Subtitle', 'value' => 'Common questions about prescriptions, drug licenses, and counter stock.'],
            ['key' => 'faq_1_q', 'group' => 'home', 'label' => 'FAQ 1 Question', 'value' => 'Do you accept digital or WhatsApp prescriptions?'],
            ['key' => 'faq_1_a', 'group' => 'home', 'label' => 'FAQ 1 Answer', 'value' => 'For Schedule H, H1, and X medicines, an original or valid signed medical prescription must be presented at the counter at the time of dispensing as per Drugs & Cosmetics Rules.'],
            ['key' => 'faq_2_q', 'group' => 'home', 'label' => 'FAQ 2 Question', 'value' => 'How often is the live medicine stock updated?'],
            ['key' => 'faq_2_a', 'group' => 'home', 'label' => 'FAQ 2 Answer', 'value' => 'Our inventory is updated regularly by the duty pharmacist. For critical or low-stock items, please send a quick inquiry before visiting.'],
            ['key' => 'faq_3_q', 'group' => 'home', 'label' => 'FAQ 3 Question', 'value' => 'How can I verify your pharmacy drug licenses?'],
            ['key' => 'faq_3_a', 'group' => 'home', 'label' => 'FAQ 3 Answer', 'value' => 'All active Form 20 and Form 21 drug licenses, issuing authorities, and validity dates are published on our License Details page and can be verified via the QR code.'],
            ['key' => 'faq_4_q', 'group' => 'home', 'label' => 'FAQ 4 Question', 'value' => 'Are cold-chain medicines like insulin stored safely?'],
            ['key' => 'faq_4_a', 'group' => 'home', 'label' => 'FAQ 4 Answer', 'value' => 'Yes. Our premises maintain dedicated 2°C–8°C refrigeration with backup power for insulins, biologics, and temperature-sensitive formulations.'],

            // License Page Enhancements
            ['key' => 'license_print_btn', 'group' => 'license', 'label' => 'License Print Button Label', 'value' => 'Print Verification Certificate'],
            ['key' => 'license_qr_title', 'group' => 'license', 'label' => 'License QR Card Title', 'value' => 'Scan to Verify Official License'],
            ['key' => 'license_qr_subtitle', 'group' => 'license', 'label' => 'License QR Card Subtitle', 'value' => 'Scan this QR code with any smartphone camera to open this official license verification page.'],
            ['key' => 'license_fsda_note', 'group' => 'license', 'label' => 'License FSDA Compliance Note', 'value' => 'All drug licenses displayed above are issued under the Drugs and Cosmetics Act, 1940 and Rules, 1945.'],

            // Pharmacist Page Enhancements
            ['key' => 'pharmacist_council_note', 'group' => 'pharmacist', 'label' => 'Pharmacist Council Verification Note', 'value' => 'Registration numbers can be independently verified with the respective State Pharmacy Council register.'],

            // Medicines Page Enhancements
            ['key' => 'medicines_reserve_btn', 'group' => 'medicines', 'label' => 'Medicines Reserve/Inquire Button', 'value' => 'Inquire'],
            ['key' => 'medicines_reserve_title', 'group' => 'medicines', 'label' => 'Medicines Inquiry Modal Title', 'value' => 'Inquire / Request Stock Hold'],
        ];

        foreach ($contents as $item) {
            SiteContent::firstOrCreate(['key' => $item['key']], $item);
        }

        License::updateOrCreate(
            ['license_number' => 'UP-LKO-20-2026-0001'],
            [
                'title' => 'Primary Retail Drug License',
                'license_type' => 'Form 20',
                'holder_name' => 'Sample License Holder',
                'issuing_authority' => 'Food Safety and Drug Administration, Uttar Pradesh',
                'issue_date' => '2026-01-15',
                'expiry_date' => '2031-01-14',
                'is_primary' => true,
                'is_active' => true,
            ]
        );

        License::updateOrCreate(
            ['license_number' => 'UP-LKO-21-2026-0002'],
            [
                'title' => 'Schedule C & C1 Drug License',
                'license_type' => 'Form 21',
                'holder_name' => 'Sample License Holder',
                'issuing_authority' => 'Food Safety and Drug Administration, Uttar Pradesh',
                'issue_date' => '2026-01-15',
                'expiry_date' => '2031-01-14',
                'is_primary' => false,
                'is_active' => true,
            ]
        );

        Pharmacist::updateOrCreate(
            ['registration_number' => 'UPPC/2024/001234'],
            [
                'full_name' => 'Priya Sharma',
                'qualification' => 'B.Pharma',
                'specialization' => 'Clinical Dispensing & Chronic Care Counseling',
                'experience_years' => 6,
                'duty_schedule' => 'Mon–Sat: 9:00 AM – 6:00 PM',
                'registration_authority' => 'Uttar Pradesh Pharmacy Council',
                'status' => 'currently_appointed',
            ]
        );

        $medicines = [
            ['name' => 'Paracetamol 500mg Tab', 'brand_name' => 'Calpol 500', 'generic_name' => 'Paracetamol', 'manufacturer' => 'GSK', 'category' => 'Analgesic & Antipyretic', 'dosage_form' => 'Tablet', 'pack_size' => '15 Tablets / Strip', 'schedule_type' => 'OTC', 'availability' => 'in_stock', 'quantity' => 120, 'mrp' => 30.50, 'purchase_rate' => 21.00],
            ['name' => 'Amoxicillin 500mg Cap', 'brand_name' => 'Mox 500', 'generic_name' => 'Amoxicillin', 'manufacturer' => 'Sun Pharma', 'category' => 'Antibiotic', 'dosage_form' => 'Capsule', 'pack_size' => '10 Capsules / Strip', 'schedule_type' => 'Schedule H1', 'availability' => 'in_stock', 'quantity' => 85, 'mrp' => 110.00, 'purchase_rate' => 78.00],
            ['name' => 'Azithromycin 500mg Tab', 'brand_name' => 'Azithral 500', 'generic_name' => 'Azithromycin', 'manufacturer' => 'Alembic', 'category' => 'Antibiotic', 'dosage_form' => 'Tablet', 'pack_size' => '5 Tablets / Strip', 'schedule_type' => 'Schedule H1', 'availability' => 'in_stock', 'quantity' => 60, 'mrp' => 119.00, 'purchase_rate' => 84.50],
            ['name' => 'Pantoprazole 40mg Tab', 'brand_name' => 'Pan 40', 'generic_name' => 'Pantoprazole', 'manufacturer' => 'Alkem', 'category' => 'Gastrointestinal', 'dosage_form' => 'Tablet', 'pack_size' => '15 Tablets / Strip', 'schedule_type' => 'Schedule H', 'availability' => 'in_stock', 'quantity' => 150, 'mrp' => 155.00, 'purchase_rate' => 105.00],
            ['name' => 'Cetirizine 10mg Tab', 'brand_name' => 'Okacet', 'generic_name' => 'Cetirizine', 'manufacturer' => 'Cipla', 'category' => 'Antihistamine', 'dosage_form' => 'Tablet', 'pack_size' => '10 Tablets / Strip', 'schedule_type' => 'OTC', 'availability' => 'low_stock', 'quantity' => 12, 'mrp' => 22.00, 'purchase_rate' => 14.00],
            ['name' => 'Metformin 500mg SR Tab', 'brand_name' => 'Glycomet 500 SR', 'generic_name' => 'Metformin', 'manufacturer' => 'USV', 'category' => 'Diabetes Care', 'dosage_form' => 'SR Tablet', 'pack_size' => '20 Tablets / Strip', 'schedule_type' => 'Schedule H', 'availability' => 'in_stock', 'quantity' => 95, 'mrp' => 48.00, 'purchase_rate' => 33.00],
            ['name' => 'Atorvastatin 10mg Tab', 'brand_name' => 'Atorva 10', 'generic_name' => 'Atorvastatin', 'manufacturer' => 'Zydus', 'category' => 'Cardiac Care', 'dosage_form' => 'Tablet', 'pack_size' => '15 Tablets / Strip', 'schedule_type' => 'Schedule H', 'availability' => 'in_stock', 'quantity' => 70, 'mrp' => 92.00, 'purchase_rate' => 64.00],
            ['name' => 'ORS Powder 21.8g Sachet', 'brand_name' => 'Electral', 'generic_name' => 'Oral Rehydration Salts', 'manufacturer' => 'FDC', 'category' => 'Electrolytes', 'dosage_form' => 'Powder Sachet', 'pack_size' => '21.8g Sachet', 'schedule_type' => 'OTC', 'availability' => 'in_stock', 'quantity' => 200, 'mrp' => 22.50, 'purchase_rate' => 15.50],
            ['name' => 'Cough Syrup 100ml Syp', 'brand_name' => 'Benadryl', 'generic_name' => 'Diphenhydramine', 'manufacturer' => 'Kenvue', 'category' => 'Respiratory', 'dosage_form' => 'Syrup', 'pack_size' => '100ml Bottle', 'schedule_type' => 'OTC', 'availability' => 'low_stock', 'quantity' => 8, 'mrp' => 129.00, 'purchase_rate' => 92.00],
            ['name' => 'Insulin Glargine 100IU Inj', 'brand_name' => 'Lantus', 'generic_name' => 'Insulin Glargine', 'manufacturer' => 'Sanofi', 'category' => 'Diabetes Care', 'dosage_form' => 'Injection Pen', 'pack_size' => '3ml Cartridge', 'schedule_type' => 'Schedule H', 'availability' => 'out_of_stock', 'quantity' => 0, 'mrp' => 645.00, 'purchase_rate' => 510.00],
            ['name' => 'Telmisartan 40mg Tab', 'brand_name' => 'Telma 40', 'generic_name' => 'Telmisartan', 'manufacturer' => 'Glenmark', 'category' => 'Cardiac Care', 'dosage_form' => 'Tablet', 'pack_size' => '15 Tablets / Strip', 'schedule_type' => 'Schedule H', 'availability' => 'in_stock', 'quantity' => 110, 'mrp' => 185.00, 'purchase_rate' => 132.00],
            ['name' => 'Amlodipine 5mg Tab', 'brand_name' => 'Amlokind 5', 'generic_name' => 'Amlodipine', 'manufacturer' => 'Mankind', 'category' => 'Cardiac Care', 'dosage_form' => 'Tablet', 'pack_size' => '15 Tablets / Strip', 'schedule_type' => 'Schedule H', 'availability' => 'in_stock', 'quantity' => 140, 'mrp' => 36.00, 'purchase_rate' => 24.00],
            ['name' => 'Montelukast + Levocetirizine Tab', 'brand_name' => 'Montair LC', 'generic_name' => 'Montelukast / Levocetirizine', 'manufacturer' => 'Cipla', 'category' => 'Respiratory', 'dosage_form' => 'Tablet', 'pack_size' => '15 Tablets / Strip', 'schedule_type' => 'Schedule H', 'availability' => 'in_stock', 'quantity' => 75, 'mrp' => 248.00, 'purchase_rate' => 176.00],
            ['name' => 'Omeprazole 20mg Cap', 'brand_name' => 'Omez 20', 'generic_name' => 'Omeprazole', 'manufacturer' => 'Dr. Reddy\'s', 'category' => 'Gastrointestinal', 'dosage_form' => 'Capsule', 'pack_size' => '20 Capsules / Strip', 'schedule_type' => 'Schedule H', 'availability' => 'in_stock', 'quantity' => 130, 'mrp' => 62.00, 'purchase_rate' => 42.00],
            ['name' => 'Ibuprofen 400mg Tab', 'brand_name' => 'Brufen 400', 'generic_name' => 'Ibuprofen', 'manufacturer' => 'Abbott', 'category' => 'Analgesic & Antipyretic', 'dosage_form' => 'Tablet', 'pack_size' => '15 Tablets / Strip', 'schedule_type' => 'OTC', 'availability' => 'in_stock', 'quantity' => 90, 'mrp' => 28.00, 'purchase_rate' => 19.00],
            ['name' => 'Vitamin D3 60000 IU Cap', 'brand_name' => 'Uprise-D3 60K', 'generic_name' => 'Cholecalciferol', 'manufacturer' => 'Alkem', 'category' => 'Vitamins & Supplements', 'dosage_form' => 'Softgel Capsule', 'pack_size' => '8 Capsules / Strip', 'schedule_type' => 'OTC', 'availability' => 'in_stock', 'quantity' => 54, 'mrp' => 295.00, 'purchase_rate' => 210.00],
            ['name' => 'Calcium + Vitamin D3 Tab', 'brand_name' => 'Shelcal 500', 'generic_name' => 'Calcium Carbonate / Vit D3', 'manufacturer' => 'Torrent', 'category' => 'Vitamins & Supplements', 'dosage_form' => 'Tablet', 'pack_size' => '15 Tablets / Strip', 'schedule_type' => 'OTC', 'availability' => 'in_stock', 'quantity' => 115, 'mrp' => 144.00, 'purchase_rate' => 102.00],
            ['name' => 'B-Complex + Vitamin C Cap', 'brand_name' => 'Becosules', 'generic_name' => 'Multivitamin', 'manufacturer' => 'Pfizer', 'category' => 'Vitamins & Supplements', 'dosage_form' => 'Capsule', 'pack_size' => '20 Capsules / Strip', 'schedule_type' => 'OTC', 'availability' => 'in_stock', 'quantity' => 180, 'mrp' => 54.00, 'purchase_rate' => 38.00],
            ['name' => 'Salbutamol 100mcg Inhaler', 'brand_name' => 'Asthalin', 'generic_name' => 'Salbutamol', 'manufacturer' => 'Cipla', 'category' => 'Respiratory', 'dosage_form' => 'MDI Inhaler', 'pack_size' => '200 Metered Doses', 'schedule_type' => 'Schedule H', 'availability' => 'in_stock', 'quantity' => 28, 'mrp' => 168.00, 'purchase_rate' => 122.00],
            ['name' => 'Cefixime 200mg Tab', 'brand_name' => 'Taxim-O 200', 'generic_name' => 'Cefixime', 'manufacturer' => 'Alkem', 'category' => 'Antibiotic', 'dosage_form' => 'Tablet', 'pack_size' => '10 Tablets / Strip', 'schedule_type' => 'Schedule H1', 'availability' => 'in_stock', 'quantity' => 65, 'mrp' => 109.00, 'purchase_rate' => 76.00],
            ['name' => 'Glimepiride 2mg Tab', 'brand_name' => 'Amaryl 2mg', 'generic_name' => 'Glimepiride', 'manufacturer' => 'Sanofi', 'category' => 'Diabetes Care', 'dosage_form' => 'Tablet', 'pack_size' => '30 Tablets / Strip', 'schedule_type' => 'Schedule H', 'availability' => 'in_stock', 'quantity' => 45, 'mrp' => 312.00, 'purchase_rate' => 225.00],
            ['name' => 'Rosuvastatin 10mg Tab', 'brand_name' => 'Rozavel 10', 'generic_name' => 'Rosuvastatin', 'manufacturer' => 'Sun Pharma', 'category' => 'Cardiac Care', 'dosage_form' => 'Tablet', 'pack_size' => '10 Tablets / Strip', 'schedule_type' => 'Schedule H', 'availability' => 'low_stock', 'quantity' => 10, 'mrp' => 195.00, 'purchase_rate' => 140.00],
            ['name' => 'Domperidone + Rabeprazole Cap', 'brand_name' => 'Razo-D', 'generic_name' => 'Rabeprazole / Domperidone', 'manufacturer' => 'Dr. Reddy\'s', 'category' => 'Gastrointestinal', 'dosage_form' => 'SR Capsule', 'pack_size' => '15 Capsules / Strip', 'schedule_type' => 'Schedule H', 'availability' => 'in_stock', 'quantity' => 88, 'mrp' => 218.00, 'purchase_rate' => 155.00],
            ['name' => 'Fexofenadine 120mg Tab', 'brand_name' => 'Allegra 120', 'generic_name' => 'Fexofenadine', 'manufacturer' => 'Sanofi', 'category' => 'Antihistamine', 'dosage_form' => 'Tablet', 'pack_size' => '10 Tablets / Strip', 'schedule_type' => 'Schedule H', 'availability' => 'in_stock', 'quantity' => 52, 'mrp' => 210.00, 'purchase_rate' => 148.00],
            ['name' => 'Diclofenac Gel 30g Tube', 'brand_name' => 'Volini 30g', 'generic_name' => 'Diclofenac Diethylamine', 'manufacturer' => 'Sun Pharma', 'category' => 'Analgesic & Antipyretic', 'dosage_form' => 'Topical Gel', 'pack_size' => '30g Tube', 'schedule_type' => 'OTC', 'availability' => 'in_stock', 'quantity' => 40, 'mrp' => 135.00, 'purchase_rate' => 96.00],
        ];

        foreach ($medicines as $med) {
            Medicine::updateOrCreate(['name' => $med['name']], $med);
        }
    }
}
