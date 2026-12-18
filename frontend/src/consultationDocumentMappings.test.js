import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');

test('reschedule imports the Sunday predicate it calls', () => {
  const appointments = read('./pages/Admin/Appointments/NurseAppointments.jsx');

  assert.ok(
    /import \{[^}]*isClinicSunday[^}]*\} from '\.\.\/\.\.\/\.\.\/utils\/appointmentDate'/.test(appointments),
    'NurseAppointments must import isClinicSunday from appointmentDate'
  );
});

test('consultation preview uses the same trimmed allergy fallback as save', () => {
  const consultation = read('./pages/Admin/Consultation/ConsultationVisit.jsx');

  assert.ok(
    /allergy:\s*form\.allergy\?\.trim\(\)\s*\|\|\s*health\?\.allergy_details\?\.trim\(\)\s*\|\|\s*''/.test(consultation),
    'Preview allergy must use trimmed typed/profile fallback'
  );
});

test('attending nurse profile includes signature and license data for documents', () => {
  const controller = read('../../backend/app/Http/Controllers/Api/Nurse/ConsultationController.php');
  const documents = read('./pages/Admin/Students/StudentDocuments.jsx');
  const recordDocuments = read('./pages/Student/HealthRecords/recordDocuments.js');

  assert.ok(/'license_number'\s*=>\s*\$profile->license_number/.test(controller), 'Nurse response must expose staff license number');
  assert.ok(/'esignature_data'\s*=>\s*\$profile->esignature_data/.test(controller), 'Nurse response must expose staff signature data');
  assert.ok(/staffLicense:\s*item\.nurse\?\.license_number/.test(documents), 'Historical record must use saved staff license');
  assert.ok(/staffSignature:\s*item\.nurse\?\.esignature_data/.test(documents), 'Historical record must use saved staff signature');
  assert.ok(/preserveStaffSignature:\s*true/.test(documents), 'Historical record must preserve its snapshot');
  assert.ok(/record\.preserveStaffSignature\s*\?/.test(recordDocuments), 'Historical signature must not be replaced by the current selection');
});

test('historical consultation print includes the saved allergy', () => {
  const history = read('../../backend/app/Services/ClinicHistory.php');
  const documents = read('./pages/Admin/Students/StudentDocuments.jsx');

  assert.ok(/'allergy'\s*=>\s*\$item->allergy/.test(history), 'Clinic history must return the saved allergy');
  assert.ok(/allergy:\s*item\.allergy\s*\|\|\s*''/.test(documents), 'Historical print record must carry the saved allergy');
});

test('signature save and remove update the local cache from their responses', () => {
  const signaturePad = read('./components/NurseEsignaturePad.jsx');

  assert.ok(/saveNurseEsignatureCache\(updated\.data \? \{ type: updated\.type, data: updated\.data \} : null\)/.test(signaturePad), 'Save must cache the successful response');
  assert.ok(/saveNurseEsignatureCache\(null\)/.test(signaturePad), 'Remove must clear the local cache');
});
