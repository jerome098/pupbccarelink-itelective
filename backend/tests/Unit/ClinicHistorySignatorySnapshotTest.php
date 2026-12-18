<?php

namespace Tests\Unit;

use App\Services\ClinicHistory;
use PHPUnit\Framework\TestCase;

class ClinicHistorySignatorySnapshotTest extends TestCase
{
    public function test_nurse_info_exposes_attending_signatory_snapshot(): void
    {
        $item = (object) [
            'attending_nurse_name' => 'Nurse Sample',
            'attending_nurse_role' => 'Campus Nurse',
            'attending_nurse_license_number' => '1234567',
            'attending_nurse_esignature_type' => 'text',
            'attending_nurse_esignature_data' => 'Nurse Sample',
            'nurse' => null,
        ];
        $method = new \ReflectionMethod(ClinicHistory::class, 'nurseInfo');
        $method->setAccessible(true);

        $nurse = $method->invoke(new ClinicHistory(), $item);

        $this->assertSame('Nurse Sample', $nurse['full_name']);
        $this->assertSame('Campus Nurse', $nurse['role_title']);
        $this->assertSame('1234567', $nurse['license_number']);
        $this->assertSame('text', $nurse['esignature_type']);
        $this->assertSame('Nurse Sample', $nurse['esignature_data']);
    }

    public function test_nurse_info_can_omit_signature_payload(): void
    {
        $item = (object) [
            'attending_nurse_name' => 'Nurse Sample',
            'attending_nurse_role' => 'Campus Nurse',
            'attending_nurse_license_number' => '1234567',
            'attending_nurse_esignature_type' => 'text',
            'attending_nurse_esignature_data' => 'Nurse Sample',
            'nurse' => null,
        ];
        $method = new \ReflectionMethod(ClinicHistory::class, 'nurseInfo');
        $method->setAccessible(true);

        $nurse = $method->invoke(new ClinicHistory(), $item, false);

        $this->assertNull($nurse['esignature_type']);
        $this->assertNull($nurse['esignature_data']);
    }
}
