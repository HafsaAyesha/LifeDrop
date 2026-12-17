# Account request review

LifeLine records a pending request with an internal user ID, request type, and timestamp. The account request record contains no copy of the phone, email, password, verification evidence, or free-text notes. Duplicate submissions leave the existing timestamp intact.

## Password reset

A visitor supplies the mobile number used to sign in. A syntactically valid request receives the same HTTP 202 response whether an active account exists or not. An eligible account gets a pending record. The response confirms neither account existence nor message delivery.

The pilot needs an approved offline identity verification procedure and a trusted admin queue before operators can fulfill requests. The eventual operator should verify the requester through that procedure, then authorize a one-time reset or a unique temporary password that forces a password change at the next login. Record who authorized the action and when without recording credentials or verification evidence in the account request. The current release records requests only.

## Account deletion

Only a signed-in account can request its own deletion or read its pending status. An authorized administrator must verify and review the request. Submission never suspends an account, deletes records, or changes identifiers.

The current user record is the only implemented account model containing direct identifiers. It holds the normalized phone, optional email, and password hash. The request record links to the user by ID. Future donor profiles, eligibility checks, donations, blood requests, contact requests, notifications, reports, and audit records require data review before any deletion tool is enabled.

Before enabling deletion or anonymization, approve which records have a specific retention purpose, how long they are retained, and which identifiers must be removed. The authorized process must then revoke access, remove direct identifiers and credentials from the account, check linked records and logs for identifiers, and remove or irreversibly anonymize unnecessary copies. Preserve only records covered by the approved policy and record the reviewer, decision, timestamp, and outcome without copying personal identifiers into the audit entry. Requests remain pending while this policy and the administrative process are unresolved.
