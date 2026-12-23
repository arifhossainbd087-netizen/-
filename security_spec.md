# Security Specification & Threat Model

## Data Invariants
1. **Admin Authorization**: Only authenticated users whose email or UID exists in the `/admins` collection or whose verified email matches the bootstrapped super admin (`arifislam9696@gmail.com`) can access administrative collections.
2. **Private Student Isolation**: The `/students` collection contains sensitive family data (guardian mobile, full home address, mother's name, blood group, date of birth) and can NEVER be read or listed by unauthenticated or non-admin users.
3. **Public Directory Sanitization**: The `/publicStudents` collection contains only non-sensitive directory data (`fullName`, `studentId`, `classOrDepartment`, `photoUrl`, `status`, `isHifzCompleted`) approved by the administrator.
4. **Admission Inquiries**: Anyone (prospective students/guardians) can submit an inquiry to `/admissionInquiries`, but cannot read, list, update, or delete other people's inquiries. Only admins can read, review, and delete inquiries.
5. **Verified Hifz Graduates**: Only administrators can create or publish verified Hifz graduates to `/hifzGraduates`. Public visitors have read-only access.
6. **Notices & Gallery**: Public visitors have read-only access to published notices and gallery images. Only administrators can create, update, or delete notices and images.
7. **Audit & Activity Logs**: Only administrators can create and read audit logs in `/activityLogs`. Deletions are forbidden.

## The Dirty Dozen Payloads (Designed to Fail)
1. **Unauthenticated Student Read**: `GET /students/MDR-2024-001` with `request.auth == null` -> `PERMISSION_DENIED`
2. **Unauthenticated Student List**: `LIST /students` with `request.auth == null` -> `PERMISSION_DENIED`
3. **Public Inquiry Snoop**: `GET /admissionInquiries/inq123` with regular user/guest -> `PERMISSION_DENIED`
4. **Public Inquiry List**: `LIST /admissionInquiries` with regular user/guest -> `PERMISSION_DENIED`
5. **Self-Promotion to Admin**: `POST /admins/attacker_uid` with payload `{"role": "superadmin"}` without existing admin credentials -> `PERMISSION_DENIED`
6. **Fake Graduate Publication**: `POST /hifzGraduates/fake1` with guest auth -> `PERMISSION_DENIED`
7. **Notice Defacement**: `POST /notices/not1` or `DELETE /notices/not1` without admin credentials -> `PERMISSION_DENIED`
8. **Malicious Giant Payload in Inquiry**: `POST /admissionInquiries` with a 10MB message string -> `PERMISSION_DENIED` (violates `.size() <= 2000`)
9. **Student ID Poisoning**: Document ID with illegal characters or excessive length -> `PERMISSION_DENIED` (violates `isValidId`)
10. **Shadow Update on Student**: Updating student status while injecting shadow field `superAdminOverride: true` -> `PERMISSION_DENIED`
11. **Direct Settings Tampering**: Overwriting madrasa phone/bank details without admin verification -> `PERMISSION_DENIED`
12. **Audit Log Erasure**: `DELETE /activityLogs/log1` even by authenticated admin -> `PERMISSION_DENIED`
