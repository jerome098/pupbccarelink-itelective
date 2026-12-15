import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');

test('medicine batch expiry cannot precede its batch date in the UI and API', () => {
  const restock = read('./pages/Admin/Medicine/MedicineActionModals.jsx');
  const medicine = read('./pages/Admin/Medicine/MedicineFormModal.jsx');
  const controller = read('../../backend/app/Http/Controllers/Api/Nurse/MedicineController.php');

  assert.ok(/expiry_date\s*<\s*\(batch\.batch_date\s*\|\|\s*today\)/.test(restock), 'restock UI compares expiry with the batch date');
  assert.ok(/expiryBeforeBatchDate[\s\S]*disabled=\{!valid \|\| expiryBeforeBatchDate \|\| saving\}/.test(restock), 'restock submit disables invalid dates');
  assert.ok(/Expiry date cannot be earlier than the batch date\./.test(restock), 'restock UI explains the invalid date');
  assert.ok(/expiry_date\s*<\s*today/.test(medicine), 'initial stock compares expiry with its default batch date');
  assert.ok(/Carbon::parse\(\$validated\['expiry_date'\]\)[\s\S]*\$validated\['batch_date'\]/.test(controller), 'medicine creation validates the date pair');
  assert.ok(/Carbon::parse\(\$data\['expiry_date'\]\)[\s\S]*\$data\['batch_date'\]/.test(controller), 'restock API validates the date pair');
});

test('consultations persist the typed allergy or the student health-profile allergy', () => {
  const consultation = read('./pages/Admin/Consultation/ConsultationVisit.jsx');
  const controller = read('../../backend/app/Http/Controllers/Api/Nurse/ConsultationController.php');
  const documents = read('./pages/Student/HealthRecords/recordDocuments.js');
  const template = read('../public/templates/print/consultation-form.html');

  assert.ok(/allergy:\s*form\.allergy\?\.trim\(\)\s*\|\|\s*health\?\.allergy_details\?\.trim\(\)\s*\|\|\s*null/.test(consultation), 'consultation save uses typed then profile allergy');
  assert.ok(/trim\(\(string\) \(\$data\['allergy'\] \?\? ''\)\)/.test(controller), 'backend trims blank allergy to null');
  assert.ok(/allergy:\s*record\.allergy\s*\|\|\s*''/.test(documents), 'document data uses saved consultation allergy');
  assert.ok(/ALLERGIES:<\/span><span class="value">\{\{allergy\}\}/.test(template), 'print template renders saved allergy');
});

test('nurse rescheduling blocks holidays and reports the clinic closure reason', () => {
  const appointments = read('./pages/Admin/Appointments/NurseAppointments.jsx');
  const appointmentDates = read('./utils/appointmentDate.js');

  assert.ok(/clinicClosedReason/.test(appointments), 'calendar uses the shared closure reason');
  assert.ok(/title=\{!bypass \? closedReason \|\| undefined : undefined\}/.test(appointments), 'calendar title describes closed dates');
  assert.ok(/aria-label=\{[\s\S]*closedReason/.test(appointments), 'calendar accessible label describes closed dates');
  assert.ok(/const closedReason = clinicClosedReason\(rescheduleForm\.appointment_date\);[\s\S]*if \(!nurseTimeGuardBypassed && closedReason\)/.test(appointments), 'reschedule handler rejects closed dates');
  assert.ok(/const clinicClosedReason = \(value\) =>/.test(appointmentDates), 'shared utility defines clinic closure reason');
  assert.ok(/\(Holiday\)\. Please choose another date\./.test(appointmentDates), 'holiday message identifies the closure');
});

test('nurse tablet sidebar follows the student tablet sizing and hamburger treatment', () => {
  const nurseLayout = read('./layouts/NurseLayout/NurseLayout-for-Tablet-View.jsx');
  const nurseCss = read('./layouts/NurseLayout/NurseLayout-for-Tablet-View.css');
  const studentCss = read('./layouts/StudentLayout/StudentLayout-for-Tablet-View.css');
  const studentBaseCss = read('./layouts/StudentLayout/StudentLayout-for-Desktop-View.css');

  assert.ok(/className="nurse-header-icon nurse-sidebar-toggle shrink-0"/.test(nurseLayout), 'nurse header toggle uses its tablet style');
  assert.ok(/--np-sidebar:198px/.test(nurseCss), 'nurse sidebar expanded width matches student standard');
  assert.ok(/width:38px;height:40px/.test(nurseCss), 'nurse hamburger dimensions match student header icon');
  assert.ok(/width:38px;height:40px/.test(studentBaseCss), 'student header icon defines the shared standard');
  assert.ok(/\.student-sidebar\.is-collapsed \{ width:76px; \}/.test(studentCss), 'student tablet sidebar folded width is 76px');
});
