import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

test('Health Profile enforces and clears the Other illness field', () => {
  const source = fs.readFileSync(new URL('./pages/Student/HealthProfile/HealthProfile.jsx', import.meta.url), 'utf8');

  assert.match(source, /form\.medical_history\.includes\('Others'\)[\s\S]*blank\(form\.other_medical_history\)/);
  assert.match(source, /condition === 'Others'[\s\S]*other_medical_history:\s*''/);
  assert.doesNotMatch(source, /\{\s*\.\.\.fromServer,\s*\.\.\.draft\.form/);
  assert.match(source, /if\s*\(!isFemale\)[\s\S]*payload/);
  assert.match(source, /payload\.other_medical_history/);

  const overview = fs.readFileSync(new URL('./pages/Student/Overview/Overview.jsx', import.meta.url), 'utf8');
  assert.match(overview, /item === 'Others'[\s\S]*other_medical_history/);
  assert.match(overview, /setHealthProfile\(healthResponse\.data\.data\)/);
});

test('Batch 1 document paths use staff license and API-confirmed signature state', () => {
  const consultation = fs.readFileSync(new URL('./pages/Admin/Consultation/ConsultationVisit.jsx', import.meta.url), 'utf8');
  const documentSignatory = fs.readFileSync(new URL('./services/documentSignatory.js', import.meta.url), 'utf8');
  const recordDocuments = fs.readFileSync(new URL('./pages/Student/HealthRecords/recordDocuments.js', import.meta.url), 'utf8');
  const template = fs.readFileSync(new URL('../public/templates/print/medical-certificate.html', import.meta.url), 'utf8');

  assert.match(consultation, /staffLicense:\s*nurse\?\.license_number\s*\|\|\s*''/);
  assert.match(recordDocuments, /staff_license:\s*record\.staffLicense\s*\|\|\s*''/);
  assert.match(template, /\{\{staff_license\}\}/);
  assert.match(documentSignatory, /hasOwnProperty\.call[\s\S]*esignature_data/);
});
