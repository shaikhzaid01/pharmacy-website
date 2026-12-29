<?php

namespace App\Services;

use App\Exceptions\BusinessRuleViolationException;
use Illuminate\Http\UploadedFile;
use SimpleXMLElement;
use ZipArchive;

/**
 * Lightweight reader for CSV, TSV, and XLSX spreadsheets.
 * Uses only PHP built-in extensions (ZipArchive + SimpleXML) with zero external packages.
 */
class SpreadsheetReader
{
    /**
     * Maximum number of rows allowed in a single import preview/read.
     */
    private const MAX_XLSX_ROWS = 50000;

    /**
     * Zip-bomb defenses for XLSX archives.
     */
    private const MAX_ZIP_ENTRIES = 100;

    private const MAX_UNCOMPRESSED_XML_BYTES = 26214400; // 25 MB per XML entry

    private const MAX_TOTAL_UNCOMPRESSED_BYTES = 52428800; // 50 MB total

    /**
     * Read headers and rows from a CSV/TXT or XLSX upload.
     *
     * @return array{
     *     headers: list<string>,
     *     rows: list<list<string>>,
     *     total_rows: int,
     * }
     */
    public function read(UploadedFile $file, ?int $limitRows = null): array
    {
        $path = $file->getRealPath();

        if ($path === false || ! is_readable($path)) {
            throw new BusinessRuleViolationException('Unable to locate uploaded file.');
        }

        return $this->readFromPath($path, strtolower($file->getClientOriginalExtension()), $limitRows);
    }

    /**
     * Read headers and rows from a local file path (used by queued import jobs).
     *
     * @return array{
     *     headers: list<string>,
     *     rows: list<list<string>>,
     *     total_rows: int,
     * }
     */
    public function readFromPath(string $path, string $extension, ?int $limitRows = null): array
    {
        if (! is_readable($path)) {
            throw new BusinessRuleViolationException('Unable to locate uploaded file.');
        }

        $extension = strtolower($extension);

        if ($extension === 'xlsx') {
            return $this->readXlsx($path, $limitRows);
        }

        if ($this->isFixedWidthReport($path)) {
            return $this->readFixedWidthReport($path, $limitRows);
        }

        return $this->readCsv($path, $limitRows);
    }

    /**
     * Detect fixed-width pharmacy print reports (e.g. MediVision / Marg .txt reports)
     * that contain dashed divider lines and repeated headers like "Product  Unit  Company  Qty  Value".
     */
    private function isFixedWidthReport(string $path): bool
    {
        $handle = fopen($path, 'r');
        if ($handle === false) {
            return false;
        }

        try {
            $hasDivider = false;
            $hasColumnHeader = false;
            $lineCount = 0;

            while (($line = fgets($handle)) !== false && $lineCount < 40) {
                $lineCount++;
                $trimmed = trim((string) preg_replace('/^\xEF\xBB\xBF/', '', $line));

                if ($trimmed === '') {
                    continue;
                }

                if (preg_match('/^-{20,}$/', $trimmed) === 1 || preg_match('/^={20,}$/', $trimmed) === 1) {
                    $hasDivider = true;
                }

                if (
                    preg_match('/\s{2,}/', $trimmed) === 1
                    && preg_match('/\b(product|item|particulars|medicine)\b/i', $trimmed) === 1
                    && preg_match('/\b(qty|quantity|stock|value|mrp|rate)\b/i', $trimmed) === 1
                ) {
                    $hasColumnHeader = true;
                }

                if ($hasDivider && $hasColumnHeader) {
                    return true;
                }
            }

            return false;
        } finally {
            fclose($handle);
        }
    }

    /**
     * Parse fixed-width multi-page pharmacy stock print reports (.txt).
     * Automatically skips page headers, footers, dashed separators, Page Total,
     * Running Total, and "Continued..." lines.
     *
     * @return array{
     *     headers: list<string>,
     *     rows: list<list<string>>,
     *     total_rows: int,
     * }
     */
    private function readFixedWidthReport(string $path, ?int $limitRows = null): array
    {
        $rawContent = file_get_contents($path);
        if ($rawContent === false || trim($rawContent) === '') {
            throw new BusinessRuleViolationException('Uploaded text report is empty.');
        }

        // Remove UTF-8 BOM and normalize line endings (also handle form-feed page breaks).
        $rawContent = (string) preg_replace('/^\xEF\xBB\xBF/', '', $rawContent);
        $rawContent = str_replace(["\r\n", "\r", "\f"], "\n", $rawContent);
        $lines = explode("\n", $rawContent);

        $headers = null;
        $columnStarts = [];
        $rows = [];
        $totalRows = 0;

        foreach ($lines as $rawLine) {
            // Strip ASCII control characters (except tab) that dot-matrix reports emit (e.g. ESC).
            $line = (string) preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/', '', $rawLine);
            $trimmed = trim($line);

            if ($trimmed === '') {
                continue;
            }

            // Skip divider lines
            if (preg_match('/^[-=]{10,}$/', $trimmed) === 1) {
                continue;
            }

            // Skip known report metadata / footer lines
            if (
                preg_match('/^(page\s+total|running\s+total|grand\s+total|total\s*:|continued\.{0,3}|current\s+closing\s+stock)/i', $trimmed) === 1
                || preg_match('/^page\s+no\.?\s*\d+/i', $trimmed) === 1
                || preg_match('/page\s+no\.?\s*\d+\s*$/i', $trimmed) === 1
            ) {
                continue;
            }

            // Detect header line (and ignore repeated headers on subsequent pages).
            // Data rows end with numeric Qty/Value columns, whereas header lines do not.
            if (
                preg_match('/\b(product|item|particulars|medicine)\b/i', $trimmed) === 1
                && preg_match('/\b(qty|quantity|stock|value|mrp|rate)\b/i', $trimmed) === 1
                && preg_match('/\s{2,}/', $trimmed) === 1
                && preg_match('/-?\d[\d,]*(?:\.\d+)?\s+-?\d[\d,]*(?:\.\d+)?\s*$/', $trimmed) !== 1
            ) {
                if ($headers === null) {
                    $detected = $this->detectFixedWidthColumns($line);
                    $headers = $detected['headers'];
                    $columnStarts = $detected['starts'];
                }

                continue;
            }

            // Skip store header lines before the first column header row is seen
            if ($headers === null) {
                continue;
            }

            // Skip standalone numeric grand-total lines (like "969117.40")
            if (preg_match('/^\d[\d,]*\.?\d*$/', $trimmed) === 1) {
                continue;
            }

            // Skip lines that look like a store address or date line
            if (preg_match('/(closing\s+stock|\b\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b)/i', $trimmed) === 1) {
                continue;
            }

            $parsed = $this->sliceFixedWidthRow($line, $columnStarts, count($headers));

            if ($this->isEmptyRow($parsed) || trim($parsed[0]) === '') {
                continue;
            }

            $totalRows++;

            if ($limitRows === null || count($rows) < $limitRows) {
                $rows[] = $parsed;
            }
        }

        if ($headers === null || $totalRows === 0) {
            throw new BusinessRuleViolationException('Could not find any stock rows in this text report.');
        }

        return [
            'headers' => $headers,
            'rows' => $rows,
            'total_rows' => $totalRows,
        ];
    }

    /**
     * Find header names and their starting character offsets from a fixed-width header line.
     *
     * @return array{headers: list<string>, starts: list<int>}
     */
    private function detectFixedWidthColumns(string $headerLine): array
    {
        $headers = [];
        $starts = [];

        if (preg_match_all('/\S+(?:\s\S+)*/', $headerLine, $matches, PREG_OFFSET_CAPTURE) !== false) {
            foreach ($matches[0] as [$label, $offset]) {
                $headers[] = trim($label);
                $starts[] = $offset;
            }
        }

        return [
            'headers' => $headers,
            'starts' => $starts,
        ];
    }

    /**
     * Extract column values from a fixed-width data row using header column positions.
     * Handles slight leading-space shifts (e.g. 1 extra leading space on page 1 rows)
     * and keeps right-aligned numeric columns (Qty / Value) intact.
     *
     * @param  list<int>  $starts
     * @return list<string>
     */
    private function sliceFixedWidthRow(string $line, array $starts, int $colCount): array
    {
        if ($colCount === 5 && preg_match('/^\s*(.+?)\s{2,}(.+?)\s{2,}(.+?)\s+(-?\d[\d,]*(?:\.\d+)?)\s+(-?\d[\d,]*(?:\.\d+)?)\s*$/', rtrim($line), $m) === 1) {
            return [
                trim($m[1]),
                trim($m[2]),
                trim($m[3]),
                trim($m[4]),
                trim($m[5]),
            ];
        }

        $row = [];
        for ($i = 0; $i < $colCount; $i++) {
            $start = $starts[$i];
            $nextStart = $starts[$i + 1] ?? null;

            if ($nextStart === null) {
                $value = substr($line, $start);
            } else {
                $length = max(0, $nextStart - $start);
                $value = substr($line, $start, $length);
            }

            $row[] = trim($value);
        }

        return $this->padRow($row, $colCount);
    }

    /**
     * @return array{
     *     headers: list<string>,
     *     rows: list<list<string>>,
     *     total_rows: int,
     * }
     */
    private function readCsv(string $path, ?int $limitRows = null): array
    {
        $handle = fopen($path, 'r');

        if ($handle === false) {
            throw new BusinessRuleViolationException('Unable to open uploaded CSV file.');
        }

        try {
            $firstLine = fgets($handle);

            if ($firstLine === false || trim((string) preg_replace('/^\xEF\xBB\xBF/', '', $firstLine)) === '') {
                throw new BusinessRuleViolationException('CSV file is empty.');
            }

            $delimiter = $this->detectDelimiter($firstLine);
            rewind($handle);

            $header = fgetcsv($handle, 0, $delimiter);

            if ($header === false || $header === [null]) {
                throw new BusinessRuleViolationException('CSV file is empty.');
            }

            $headers = array_values(array_map(
                static fn (?string $col): string => trim((string) preg_replace('/^\xEF\xBB\xBF/', '', (string) $col)),
                $header,
            ));

            if ($this->isEmptyRow($headers)) {
                throw new BusinessRuleViolationException('CSV file is empty.');
            }

            $rows = [];
            $totalRows = 0;

            while (($row = fgetcsv($handle, 0, $delimiter)) !== false) {
                if ($row === [null]) {
                    continue;
                }

                $cleanRow = array_values(array_map(
                    static fn (?string $value): string => trim((string) $value),
                    $row,
                ));

                if ($this->isEmptyRow($cleanRow)) {
                    continue;
                }

                $totalRows++;

                if ($limitRows === null || count($rows) < $limitRows) {
                    $rows[] = $this->padRow($cleanRow, count($headers));
                }
            }

            return [
                'headers' => $headers,
                'rows' => $rows,
                'total_rows' => $totalRows,
            ];
        } finally {
            fclose($handle);
        }
    }

    /**
     * @return array{
     *     headers: list<string>,
     *     rows: list<list<string>>,
     *     total_rows: int,
     * }
     */
    private function readXlsx(string $path, ?int $limitRows = null): array
    {
        if (! class_exists(ZipArchive::class)) {
            throw new BusinessRuleViolationException('XLSX reading is not supported on this server. Please upload a CSV file.');
        }

        $zip = new ZipArchive;
        if ($zip->open($path) !== true) {
            throw new BusinessRuleViolationException('Unable to open Excel (.xlsx) file. Please re-save it or upload as CSV.');
        }

        try {
            if ($zip->numFiles > self::MAX_ZIP_ENTRIES) {
                throw new BusinessRuleViolationException('Excel file contains too many internal entries and was rejected for safety.');
            }

            $totalBytes = 0;
            for ($i = 0; $i < $zip->numFiles; $i++) {
                $stat = $zip->statIndex($i);
                if (is_array($stat)) {
                    $entrySize = (int) ($stat['size'] ?? 0);
                    $totalBytes += $entrySize;

                    if ($entrySize > self::MAX_UNCOMPRESSED_XML_BYTES || $totalBytes > self::MAX_TOTAL_UNCOMPRESSED_BYTES) {
                        throw new BusinessRuleViolationException('Excel file expands beyond the safe size limit (25 MB per sheet / 50 MB total). Please split it or upload as CSV.');
                    }
                }
            }

            $sharedStrings = $this->loadSharedStrings($zip);
            $sheetPath = $this->resolveFirstSheetPath($zip);
            $sheetXml = $zip->getFromName($sheetPath);

            if ($sheetXml === false || trim($sheetXml) === '') {
                throw new BusinessRuleViolationException('Excel file does not contain a readable worksheet.');
            }

            $xml = $this->loadXmlSafely($sheetXml);
            if ($xml === null) {
                throw new BusinessRuleViolationException('Excel worksheet is corrupted or invalid.');
            }

            $sheetData = $xml->sheetData;
            if (! $sheetData) {
                throw new BusinessRuleViolationException('CSV file is empty.');
            }

            $headers = null;
            $rows = [];
            $totalRows = 0;
            $seenRows = 0;

            foreach ($sheetData->row as $rowNode) {
                $seenRows++;
                if ($seenRows > self::MAX_XLSX_ROWS) {
                    break;
                }

                $parsedRow = $this->parseXlsxRow($rowNode, $sharedStrings);

                if ($this->isEmptyRow($parsedRow)) {
                    continue;
                }

                if ($headers === null) {
                    $headers = $parsedRow;

                    continue;
                }

                $totalRows++;

                if ($limitRows === null || count($rows) < $limitRows) {
                    $rows[] = $this->padRow($parsedRow, count($headers));
                }
            }

            if ($headers === null || $this->isEmptyRow($headers)) {
                throw new BusinessRuleViolationException('Uploaded Excel file is empty.');
            }

            return [
                'headers' => $headers,
                'rows' => $rows,
                'total_rows' => $totalRows,
            ];
        } finally {
            $zip->close();
        }
    }

    /**
     * @return list<string>
     */
    private function loadSharedStrings(ZipArchive $zip): array
    {
        $content = $zip->getFromName('xl/sharedStrings.xml');
        if ($content === false || trim($content) === '') {
            return [];
        }

        $xml = $this->loadXmlSafely($content);
        if ($xml === null) {
            return [];
        }

        $strings = [];
        foreach ($xml->si as $si) {
            if (isset($si->t)) {
                $strings[] = trim((string) $si->t);
            } elseif (isset($si->r)) {
                $text = '';
                foreach ($si->r as $run) {
                    $text .= (string) $run->t;
                }
                $strings[] = trim($text);
            } else {
                $strings[] = '';
            }
        }

        return $strings;
    }

    private function resolveFirstSheetPath(ZipArchive $zip): string
    {
        if ($zip->locateName('xl/worksheets/sheet1.xml') !== false) {
            return 'xl/worksheets/sheet1.xml';
        }

        for ($i = 0; $i < $zip->numFiles; $i++) {
            $name = $zip->getNameIndex($i);
            if ($name !== false && preg_match('#^xl/worksheets/sheet\d+\.xml$#i', $name) === 1) {
                return $name;
            }
        }

        throw new BusinessRuleViolationException('Excel file does not contain any worksheet.');
    }

    /**
     * @param  list<string>  $sharedStrings
     * @return list<string>
     */
    private function parseXlsxRow(SimpleXMLElement $rowNode, array $sharedStrings): array
    {
        $cells = [];
        $maxIndex = -1;
        $fallbackIndex = 0;

        foreach ($rowNode->c as $cell) {
            $ref = (string) ($cell['r'] ?? '');
            $colIndex = $ref !== '' ? $this->columnLettersToIndex($ref) : $fallbackIndex;
            $fallbackIndex = $colIndex + 1;

            if ($colIndex > $maxIndex) {
                $maxIndex = $colIndex;
            }

            $type = (string) ($cell['t'] ?? '');
            $value = '';

            if ($type === 's') {
                $idx = (int) ((string) ($cell->v ?? -1));
                $value = $sharedStrings[$idx] ?? '';
            } elseif ($type === 'inlineStr') {
                if (isset($cell->is->t)) {
                    $value = (string) $cell->is->t;
                } elseif (isset($cell->is->r)) {
                    foreach ($cell->is->r as $run) {
                        $value .= (string) $run->t;
                    }
                }
            } elseif ($type === 'b') {
                $value = ((string) ($cell->v ?? '0')) === '1' ? 'true' : 'false';
            } else {
                $value = (string) ($cell->v ?? '');
            }

            $cells[$colIndex] = trim($value);
        }

        if ($maxIndex < 0) {
            return [];
        }

        $result = [];
        for ($i = 0; $i <= $maxIndex; $i++) {
            $result[] = $cells[$i] ?? '';
        }

        return $result;
    }

    private function columnLettersToIndex(string $cellRef): int
    {
        $letters = preg_replace('/[^A-Z]/i', '', strtoupper($cellRef)) ?? '';
        $index = 0;

        for ($i = 0, $len = strlen($letters); $i < $len; $i++) {
            $index = $index * 26 + (ord($letters[$i]) - ord('A') + 1);
        }

        return max(0, $index - 1);
    }

    private function detectDelimiter(string $line): string
    {
        $candidates = [',', ';', "\t"];
        $best = ',';
        $bestCount = -1;

        foreach ($candidates as $delimiter) {
            $count = substr_count($line, $delimiter);
            if ($count > $bestCount) {
                $bestCount = $count;
                $best = $delimiter;
            }
        }

        return $best;
    }

    private function loadXmlSafely(string $content): ?SimpleXMLElement
    {
        $previous = libxml_use_internal_errors(true);

        try {
            $xml = simplexml_load_string($content, SimpleXMLElement::class, LIBXML_NONET | LIBXML_NOCDATA);

            return $xml instanceof SimpleXMLElement ? $xml : null;
        } finally {
            libxml_clear_errors();
            libxml_use_internal_errors($previous);
        }
    }

    /**
     * @param  list<string>  $row
     */
    private function isEmptyRow(array $row): bool
    {
        foreach ($row as $cell) {
            if (trim($cell) !== '') {
                return false;
            }
        }

        return true;
    }

    /**
     * @param  list<string>  $row
     * @return list<string>
     */
    private function padRow(array $row, int $length): array
    {
        if (count($row) < $length) {
            return array_pad($row, $length, '');
        }

        return array_slice($row, 0, $length);
    }
}
